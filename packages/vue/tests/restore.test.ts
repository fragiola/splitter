import { describe, expect, it } from "vitest";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
    createSplitterModel,
    createSplitterRef,
    Splitter,
    type SplitterModel,
    type SplitterRef,
} from "../src";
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

function mail(model: SplitterModel, splitterRef: SplitterRef) {
    return h(Splitter.Group, { id: "mail", model, splitterRef }, () => [
        h(Splitter.Panel, {
            id: "folders",
            defaultSize: "20%",
            groupResizeBehavior: "preserve-pixel-size",
        }),
        h(Splitter.Separator),
        h(Splitter.Panel, {
            id: "list",
            defaultSize: "30%",
            groupResizeBehavior: "preserve-pixel-size",
        }),
        h(Splitter.Separator),
        h(Splitter.Panel, { id: "message" }),
    ]);
}

describe("a separator's orientation before the engine binds it", () => {
    it("renders aria-orientation and data-orientation from its first render", async () => {
        const html = await renderToString(
            createSSRApp(
                defineComponent({
                    setup: () => () => [
                        h(Splitter.Group, { id: "h" }, () => [
                            h(Splitter.Panel, { id: "a" }),
                            h(Splitter.Separator),
                            h(Splitter.Panel, { id: "b" }),
                        ]),
                        h(
                            Splitter.Group,
                            { id: "v", orientation: "vertical" },
                            () => [
                                h(Splitter.Panel, { id: "c" }),
                                h(Splitter.Separator),
                                h(Splitter.Panel, { id: "d" }),
                            ],
                        ),
                    ],
                }),
            ),
        );
        const host = document.createElement("div");
        host.innerHTML = html;
        expect(
            parts(host, "separator").map((separator) => [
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
        const { container } = await render(() => mail(model, ref));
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
