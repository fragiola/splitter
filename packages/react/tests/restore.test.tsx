import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
    createSplitterModel,
    createSplitterRef,
    Splitter,
    type SplitterModel,
    type SplitterRef,
} from "../src";
import { parts, stubOrientedRects } from "./helpers";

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

function Mail(props: { model: SplitterModel; splitterRef: SplitterRef }) {
    return (
        <Splitter.Group
            id="mail"
            model={props.model}
            splitterRef={props.splitterRef}
        >
            <Splitter.Panel
                id="folders"
                defaultSize="20%"
                groupResizeBehavior="preserve-pixel-size"
            />
            <Splitter.Separator />
            <Splitter.Panel
                id="list"
                defaultSize="30%"
                groupResizeBehavior="preserve-pixel-size"
            />
            <Splitter.Separator />
            <Splitter.Panel id="message" />
        </Splitter.Group>
    );
}

describe("a separator's orientation before the engine binds it", () => {
    it("renders aria-orientation and data-orientation from its first render", () => {
        const first: Array<string | undefined> = [];
        const html = renderToString(
            <>
                <Splitter.Group id="h">
                    <Splitter.Panel id="a" />
                    <Splitter.Separator
                        className={(state) => {
                            first.push(state.orientation);
                            return undefined;
                        }}
                    />
                    <Splitter.Panel id="b" />
                </Splitter.Group>
                <Splitter.Group id="v" orientation="vertical">
                    <Splitter.Panel id="c" />
                    <Splitter.Separator />
                    <Splitter.Panel id="d" />
                </Splitter.Group>
            </>,
        );
        expect(first).toEqual(["vertical"]);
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

    it("a restored layout with preserve-pixel-size panels keeps its saved sizes", () => {
        stubOrientedRects();
        const model = createSplitterModel(saved);
        const ref = createSplitterRef();
        const { container } = render(<Mail model={model} splitterRef={ref} />);
        expect(
            parts(container, "separator").map((s) => s.dataset.orientation),
        ).toEqual(["vertical", "vertical"]);
        // the size observer fires once the separators are laid out
        act(() => {
            ref.current?.engine.run("measure", {});
        });
        expect(model.get("layout-by", { groupId: "mail" })).toEqual({
            folders: 23.754,
            list: 31.792,
            message: 44.454,
        });
        // a real group resize still keeps the pixel-preserved panels' pixels
        stubOrientedRects(1990);
        act(() => {
            ref.current?.engine.run("measure", {});
        });
        const layout = model.get("layout-by", { groupId: "mail" });
        expect(layout?.folders).toBeCloseTo((23.754 * 980) / 1970, 2);
    });
});
