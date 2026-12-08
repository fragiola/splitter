import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, it } from "vitest";
import {
    createSplitterModel,
    createSplitterRef,
    SPLITTER,
    type SplitterModel,
    type SplitterRef,
} from "../src/public-api";
import { parts, render, settle, stubOrientedRects } from "./helpers";

// A separator renders its orientation from its first render (#36): a separator styled by its
// orientation has its size at the engine's first measure, so a restored layout with
// preserve-pixel-size panels comes back exactly.

const saved = {
    version: 1 as const,
    groups: [
        {
            id: "mail",
            panels: [
                { id: "folders", size: 23.754 },
                { id: "list", size: 31.792 },
                { id: "message", size: 44.454 },
            ],
        },
    ],
};

@Component({
    selector: "test-orientations",
    imports: [SPLITTER],
    template: `
        <div splitterGroup id="h">
            <div splitterPanel id="a"></div>
            <div splitterSeparator></div>
            <div splitterPanel id="b"></div>
        </div>
        <div splitterGroup id="v" orientation="vertical">
            <div splitterPanel id="c"></div>
            <div splitterSeparator></div>
            <div splitterPanel id="d"></div>
        </div>
    `,
})
class Orientations {}

@Component({
    selector: "test-mail",
    imports: [SPLITTER],
    template: `
        <div splitterGroup id="mail" [model]="model()" [splitterRef]="splitterRef()">
            <div splitterPanel id="folders" defaultSize="20%" groupResizeBehavior="preserve-pixel-size"></div>
            <div splitterSeparator></div>
            <div splitterPanel id="list" defaultSize="30%" groupResizeBehavior="preserve-pixel-size"></div>
            <div splitterSeparator></div>
            <div splitterPanel id="message"></div>
        </div>
    `,
})
class Mail {
    readonly model = signal<SplitterModel | undefined>(undefined);
    readonly splitterRef = signal<SplitterRef | undefined>(undefined);
}

describe("a separator's orientation before the engine binds it", () => {
    it("renders aria-orientation and data-orientation from its first render", () => {
        const fixture = TestBed.createComponent(Orientations);
        const host = fixture.nativeElement as HTMLElement;
        // the attributes in the order they were written: the orientation comes before the path,
        // which the separator has only once the engine bound it
        const observer = new MutationObserver(() => {});
        observer.observe(host, {
            subtree: true,
            attributeFilter: [
                "aria-orientation",
                "data-orientation",
                "data-splitter-path",
            ],
        });
        fixture.detectChanges();
        const records = observer.takeRecords();
        observer.disconnect();
        const separators = parts(host, "separator");
        for (const separator of separators) {
            const written = records
                .filter(({ target }) => target === separator)
                .map(({ attributeName }) => attributeName);
            expect(written.indexOf("aria-orientation")).toBeGreaterThanOrEqual(
                0,
            );
            expect(written.indexOf("aria-orientation")).toBeLessThan(
                written.indexOf("data-splitter-path"),
            );
            expect(written.indexOf("data-orientation")).toBeLessThan(
                written.indexOf("data-splitter-path"),
            );
        }
        expect(
            separators.map((separator) => [
                separator.getAttribute("aria-orientation"),
                separator.dataset.orientation,
            ]),
        ).toEqual([
            ["vertical", "vertical"],
            ["horizontal", "horizontal"],
        ]);
    });

    it("a restored layout with preserve-pixel-size panels keeps its saved sizes", async () => {
        stubOrientedRects();
        const model = createSplitterModel(saved);
        const ref = createSplitterRef();
        const { container } = await render(Mail, (fixture) => {
            fixture.componentInstance.model.set(model);
            fixture.componentInstance.splitterRef.set(ref);
        });
        expect(
            parts(container, "separator").map((s) => s.dataset.orientation),
        ).toEqual(["vertical", "vertical"]);
        // the size observer fires once the separators are laid out
        ref.current?.engine.run("measure", {});
        await settle();
        expect(model.get("layout-by", { groupId: "mail" })).toEqual({
            folders: 23.754,
            list: 31.792,
            message: 44.454,
        });
        // a real group resize still keeps the pixel-preserved panels' pixels
        stubOrientedRects(1990);
        ref.current?.engine.run("measure", {});
        await settle();
        const layout = model.get("layout-by", { groupId: "mail" });
        expect(layout?.folders).toBeCloseTo((23.754 * 980) / 1970, 2);
    });
});
