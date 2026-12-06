// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { clientAxisSize, measureGroup } from "../../src/engine/measure";

/** An element with a client size and the layout size a browser reports for it (whole pixels). */
function box(client: number, layout = Math.round(client)): HTMLElement {
    const element = document.createElement("div");
    for (const name of ["offsetWidth", "offsetHeight"]) {
        Object.defineProperty(element, name, { value: layout });
    }
    element.getBoundingClientRect = () =>
        ({ width: client, height: client }) as DOMRect;
    return element;
}

describe("measureGroup", () => {
    it("sums the panels' fractional sizes, not their whole-pixel ones", () => {
        // 330.67 + 330.67 + 330.66 = 992; in whole pixels 331 + 331 + 331 = 993
        const panels = [box(330.67), box(330.67), box(330.66)];
        const measure = measureGroup("g", box(1000), panels, "horizontal");
        expect(measure.axisSize).toBeCloseTo(992, 6);
        expect(
            measureGroup("g", box(1000), panels, "vertical").axisSize,
        ).toBeCloseTo(992, 6);
    });

    it("measures the group itself when no panel is bound", () => {
        expect(measureGroup("g", box(640.5), [], "horizontal").axisSize).toBe(
            640.5,
        );
    });

    it("stays in layout pixels under a CSS zoom or a scale transform", () => {
        // a 1000px group at 150%: its client rect is 1500, the panels' 744 each
        const group = box(1500, 1000);
        const panels = [box(744, 496), box(744, 496)];
        expect(
            measureGroup("g", group, panels, "horizontal").axisSize,
        ).toBeCloseTo(992, 6);
        // the pointer's movement is still divided by the client size
        expect(clientAxisSize(group, panels, "horizontal")).toBe(1488);
    });

    it("takes a group's size within a pixel of its whole-pixel one as unscaled", () => {
        const group = box(1000.4);
        const panels = [box(496.2), box(496.2)];
        expect(measureGroup("g", group, panels, "horizontal").axisSize).toBe(
            992.4,
        );
    });

    it("never reports a negative axis", () => {
        expect(measureGroup("g", box(0), [], "horizontal").axisSize).toBe(0);
    });
});
