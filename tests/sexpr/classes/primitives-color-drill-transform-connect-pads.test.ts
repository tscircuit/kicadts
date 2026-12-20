import { describe, expect, test } from "bun:test"
import { SxClass } from "lib/sexpr/base-classes/SxClass"
import { Color } from "lib/sexpr/classes/Color"
import { Dnp } from "lib/sexpr/classes/Dnp"
import {
  FootprintTransform,
  FootprintTransformRotate,
  FootprintTransformScale,
} from "lib/sexpr/classes/FootprintTransform"
import { JunctionDiameter } from "lib/sexpr/classes/Junction"
import { PadDrill } from "lib/sexpr/classes/PadDrill"
import { Uuid } from "lib/sexpr/classes/Uuid"
import { ZoneConnectPads } from "lib/sexpr/classes/ZoneConnectPads"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

describe("SxPrimitive base classes", () => {
  test("SxPrimitiveString handles empty and numeric primitives without crashing", () => {
    const empty = Uuid.fromSexprPrimitives([])
    expect(empty.value).toBe("")
    expect(empty.getString()).toBe('(uuid "")')

    const numeric = Uuid.fromSexprPrimitives([1234])
    expect(numeric.value).toBe("1234")
    expect(typeof numeric.value).toBe("string")
    expect(numeric.getString()).toBe("(uuid 1234)")
  })

  test("SxPrimitiveNumber parses numeric strings and rejects non-numeric input", () => {
    const parsed = JunctionDiameter.fromSexprPrimitives(["0.75"])
    expect(parsed.value).toBe(0.75)
    expect(typeof parsed.value).toBe("number")
    expect(parsed.getString()).toBe("(diameter 0.75)")

    expect(() =>
      JunctionDiameter.fromSexprPrimitives(["not-a-number"]),
    ).toThrow()
    expect(() => JunctionDiameter.fromSexprPrimitives([])).toThrow()
  })

  test("SxPrimitiveBoolean parses case-insensitive yes/true and numeric 1/0", () => {
    expect(Dnp.fromSexprPrimitives(["YES"]).value).toBe(true)
    expect(Dnp.fromSexprPrimitives([" True "]).value).toBe(true)
    expect(Dnp.fromSexprPrimitives(["1"]).value).toBe(true)
    expect(Dnp.fromSexprPrimitives([1]).value).toBe(true)
    expect(Dnp.fromSexprPrimitives([0]).value).toBe(false)
    expect(Dnp.fromSexprPrimitives(["NO"]).value).toBe(false)
  })
})

describe("Color", () => {
  test("defaults omitted alpha to 1 and coerces numeric strings", () => {
    const rgb = Color.fromSexprPrimitives([255, 128, 0])
    expect(rgb.color).toEqual({ r: 255, g: 128, b: 0, a: 1 })
    expect(rgb.getString()).toBe("(color 255 128 0 1)")

    const fromStrings = Color.fromSexprPrimitives(["10", "20", "30", "0.5"])
    expect(fromStrings.color).toEqual({ r: 10, g: 20, b: 30, a: 0.5 })
    expect(fromStrings.getString()).toBe("(color 10 20 30 0.5)")

    expect(() => Color.fromSexprPrimitives([255, 0])).toThrow()
    expect(() => Color.fromSexprPrimitives([255, 0, 0, "bad"])).toThrow()
  })
})

describe("PadDrill", () => {
  test("serializes empty drill without trailing space and preserves positional width", () => {
    const empty = new PadDrill({})
    expect(empty.getString()).toBe("(drill)")

    const ovalWithWidthOnly = new PadDrill({ oval: true, width: 1.2 })
    expect(ovalWithWidthOnly.getString()).toBe("(drill oval 0 1.2)")

    const [primitive] = parseToPrimitiveSExpr(ovalWithWidthOnly.getString())
    const reparsed = SxClass.parsePrimitiveSexpr(primitive!, {
      parentToken: "pad",
    })
    expect(reparsed).toBeInstanceOf(PadDrill)
    const parsedDrill = reparsed as PadDrill
    expect(parsedDrill.oval).toBe(true)
    expect(parsedDrill.diameter).toBe(0)
    expect(parsedDrill.width).toBe(1.2)
  })
})

describe("FootprintTransform", () => {
  test("toAt preserves rotation-only transforms and uniform scale sets both axes", () => {
    const rotateOnly = new FootprintTransform(
      undefined,
      new FootprintTransformRotate(90),
    )
    const at = rotateOnly.toAt()
    expect(at).toBeDefined()
    expect(at?.x).toBe(0)
    expect(at?.y).toBe(0)
    expect(at?.angle).toBe(90)

    const emptyTransform = new FootprintTransform()
    expect(emptyTransform.toAt()).toBeUndefined()

    const uniformScale = FootprintTransformScale.fromSexprPrimitives([2])
    expect(uniformScale.x).toBe(2)
    expect(uniformScale.y).toBe(2)
    expect(uniformScale.getString()).toBe("(scale 2 2)")
  })
})

describe("ZoneConnectPads", () => {
  test("preserves explicit mode when enabled is also provided and rejects duplicate modes", () => {
    const cp = new ZoneConnectPads({
      mode: "thru_hole_only",
      enabled: true,
      clearance: 0.3,
    })
    expect(cp.mode).toBe("thru_hole_only")
    expect(cp.enabled).toBe(true)
    expect(cp.getString()).toContain("(connect_pads thru_hole_only")

    expect(() => ZoneConnectPads.fromSexprPrimitives(["yes", "no"])).toThrow()
    expect(() =>
      ZoneConnectPads.fromSexprPrimitives(["yes", "thru_hole_only"]),
    ).toThrow()
  })
})
