import { describe, expect, it } from "vitest";
import { colourShades, resolveShade } from "./ColourMode";

describe("Colour choices", () => {
  it("offers seven light themes including two new choices", () => {
    expect(colourShades.filter((shade) => !shade.dark).map((shade) => shade.id)).toEqual(["paper", "petal", "lilac", "peach", "buttercream", "sky", "cherry"]);
  });
  it("offers seven soft dark themes including two new choices", () => {
    expect(colourShades.filter((shade) => shade.dark).map((shade) => shade.id)).toEqual(["rose", "evening-lilac", "mauve", "blue-hour", "cocoa", "midnight", "ocean"]);
  });
  it("falls back to lilac and restores each valid choice", () => {
    for (const shade of colourShades) expect(resolveShade(shade.id)).toBe(shade.id);
    expect(resolveShade("invalid")).toBe("lilac");
    expect(resolveShade(null)).toBe("lilac");
    expect(resolveShade("dark")).toBe("rose");
  });
  it("replaces saved green shades with their lilac equivalents", () => {
    expect(resolveShade("meadow")).toBe("lilac");
    expect(resolveShade("sage")).toBe("evening-lilac");
  });
});