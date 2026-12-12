import { expect, test } from "bun:test"
import { FootprintPad, SxClass, Via, parseKicadPcb } from "lib/sexpr"
import {
  parseToPrimitiveSExpr,
  type PrimitiveSExpr,
} from "lib/sexpr/parseToPrimitiveSExpr"

const getPadstack = (source: string): PrimitiveSExpr => {
  const [root] = parseToPrimitiveSExpr(source)
  if (!Array.isArray(root)) throw new Error("Missing root")
  const stack = root.find(
    (child) => Array.isArray(child) && child[0] === "padstack",
  )
  if (!stack) throw new Error("Missing padstack")
  return stack
}

const padStacks = [
  `(padstack
    (mode custom)
    (layer "F.Cu" (shape rect) (size 1.5 1.2))
    (layer "In1.Cu" (shape oval) (size 1 0.8) (offset -0.1 0.2))
    (layer "B.Cu" (shape roundrect) (size 2 1.5) (roundrect_rratio 0.25) (chamfer_ratio 0.1) (chamfer top_left bottom_right))
  )`,
  `(padstack
    (mode front_inner_back)
    (layer "Inner" (shape trapezoid) (size 1 1.2) (offset 0.1 -0.2) (rect_delta 0.2 -0.1))
    (layer "B.Cu" (shape circle) (size 1.8 1.8))
  )`,
  `(padstack
    (mode custom)
    (layer "In2.Cu" (shape custom) (size 1 1)
      (thermal_bridge_width 0.15) (thermal_gap 0.2) (thermal_bridge_angle 45)
      (zone_connect 2) (clearance 0.12)
      (tenting (front no) (back none))
      (options (clearance outline) (anchor rect))
      (primitives (gr_poly (pts (xy -1 -1) (xy 1 -1) (xy 0 1)) (width 0) (fill yes))))
  )`,
]

for (const [index, stack] of padStacks.entries()) {
  test(`retains per-layer pad geometry and options (${index + 1})`, () => {
    const source = `(pad "7" thru_hole circle (at 4 -2 90) (size 2 2) (drill 0.6) (layers "*.Cu" "*.Mask") ${stack} (net 3 "SIGNAL"))`
    const [pad] = SxClass.parse(source)
    expect(pad).toBeInstanceOf(FootprintPad)
    const serialized = pad!.getString()
    expect(getPadstack(serialized)).toEqual(getPadstack(source))
    expect((SxClass.parse(serialized)[0] as FootprintPad).net?.name).toBe(
      "SIGNAL",
    )
  })
}

for (const mode of ["custom", "front_inner_back"]) {
  test(`retains one-number via diameters (${mode})`, () => {
    const layer = mode === "custom" ? "In1.Cu" : "Inner"
    const source = `(via (at 3 4) (size 0.8) (drill 0.3) (layers "F.Cu" "B.Cu")
      (padstack (mode ${mode}) (layer "${layer}" (size 0.6)) (layer "B.Cu" (size 1)))
      (net 4))`
    const [via] = SxClass.parse(source)
    expect(via).toBeInstanceOf(Via)
    expect(getPadstack(via!.getString())).toEqual(getPadstack(source))
    expect(SxClass.parse(via!.getString())[0]!.getString()).toBe(
      via!.getString(),
    )
  })
}

test("writes base custom geometry before the padstack overrides", () => {
  const [pad] = SxClass.parse(`(pad "1" thru_hole custom
    (size 2 2) (drill 0.8) (layers "*.Cu")
    (options (clearance outline) (anchor rect))
    (primitives (gr_circle (center 0 0) (end 1 0) (width 0) (fill yes)))
    (padstack (mode custom)
      (layer "F.Cu" (shape custom) (size 2 2) (options (anchor circle)))))`)
  const [root] = parseToPrimitiveSExpr(pad!.getString())
  if (!Array.isArray(root)) throw new Error("Missing pad")
  expect(
    root
      .filter(Array.isArray)
      .map((child) => child[0])
      .slice(-3),
  ).toEqual(["options", "primitives", "padstack"])
})

for (const field of [
  "thermal_bridge_width",
  "thermal_gap",
  "thermal_bridge_angle",
  "clearance",
  "zone_connect",
  "roundrect_rratio",
  "chamfer_ratio",
]) {
  test(`requires one numeric value for per-layer ${field}`, () => {
    for (const value of ["", "bad", "1 2", "1 (unexpected 2)"]) {
      expect(() =>
        SxClass.parse(
          `(padstack (mode custom) (layer "F.Cu" (${field} ${value})))`,
        ),
      ).toThrow()
    }
  })
}

test("reads padstacks through the public board parser", () => {
  const board = parseKicadPcb(`(kicad_pcb (version 20241229) (generator "test")
    (footprint "Synthetic" (layer "F.Cu") (at 10 20)
      (pad "1" thru_hole circle (size 2 2) (drill 0.8) (layers "*.Cu") ${padStacks[0]})))`)
  const serialized = board.getString()
  expect(serialized).toContain("(padstack")
  expect(parseKicadPcb(serialized).getString()).toBe(serialized)
})

test("ordinary pads and vias retain their existing size syntax", () => {
  const source = `(pad "1" thru_hole circle (size 2 1) (drill 0.5) (layers "*.Cu"))`
  expect(SxClass.parse(source)[0]!.getString()).toContain("(size 2 1)")
  expect(
    SxClass.parse("(via (size 0.8) (drill 0.3))")[0]!.getString(),
  ).toContain("(size 0.8)")
})

const invalidStacks = [
  `(padstack ())`,
  `(padstack (mode normal))`,
  `(padstack (mode custom extra))`,
  `(padstack (mode custom) (mode custom))`,
  `(padstack (mode custom) (layer "Inner" (size 1 1)))`,
  `(padstack (mode custom) (layer "F.Cu") (layer "F.Cu"))`,
  `(padstack (mode custom) bare_flag)`,
  `(padstack (mode custom) (size 1 1))`,
  `(padstack (mode custom) (layer))`,
  `(padstack (mode custom) (layer ""))`,
  `(padstack (mode custom) (layer "F.Cu" flag))`,
  `(padstack (mode custom) (layer "F.Cu" (shape triangle)))`,
  `(padstack (mode custom) (layer "F.Cu" (shape rect extra)))`,
  `(padstack (mode custom) (layer "F.Cu" (shape rect) (shape circle)))`,
  `(padstack (mode custom) (layer "F.Cu" (net 1 "WRONG")))`,
  `(padstack (mode custom) (layer "F.Cu" (size)))`,
  `(padstack (mode custom) (layer "F.Cu" (size 1 2 3)))`,
  `(padstack (mode custom) (layer "F.Cu" (size missing 1)))`,
  `(padstack (mode custom) (layer "F.Cu" (offset 1)))`,
  `(padstack (mode custom) (layer "F.Cu" (offset 1 2 3)))`,
  `(padstack (mode custom) (layer "F.Cu" (rect_delta 1 2 3)))`,
  `(padstack (mode custom) (layer "F.Cu" (tenting (front invalid))))`,
  `(padstack (mode custom) (layer "F.Cu" (tenting (front yes extra))))`,
  `(padstack (mode custom) (layer "F.Cu" (tenting (front yes) (front no))))`,
]

for (const [index, stack] of invalidStacks.entries()) {
  test(`rejects unsupported or ambiguous padstack syntax (${index + 1})`, () => {
    expect(() => SxClass.parse(stack)).toThrow()
  })
}

for (const parent of ["pad", "via"]) {
  const header = parent === "pad" ? `pad "1" thru_hole circle` : "via"
  const invalidGeometry = parent === "pad" ? "(size 1)" : "(size 1 1)"
  test(`${parent} enforces its own padstack size syntax`, () => {
    expect(() =>
      SxClass.parse(
        `(${header} (padstack (mode custom) (layer "F.Cu" ${invalidGeometry})))`,
      ),
    ).toThrow()
  })
  test(`${parent} rejects duplicate padstacks`, () => {
    expect(() =>
      SxClass.parse(
        `(${header} (padstack (mode custom)) (padstack (mode custom)))`,
      ),
    ).toThrow()
  })
}

test("via padstacks do not accept pad-only shape or offset fields", () => {
  for (const geometry of ["(shape rect)", "(offset 1 2)", "(clearance 0.1)"]) {
    expect(() =>
      SxClass.parse(
        `(via (padstack (mode custom) (layer "F.Cu" ${geometry})))`,
      ),
    ).toThrow()
  }
})
