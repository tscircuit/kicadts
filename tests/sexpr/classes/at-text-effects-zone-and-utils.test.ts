import { describe, expect, test } from "bun:test"
import { At, Segment, TextEffects, Zone, parseKicadSexpr } from "lib/sexpr"
import { parseYesNo } from "lib/sexpr/utils/parseYesNo"
import { toNumberValue } from "lib/sexpr/utils/toNumberValue"

describe("At unlocked flag, bare boolean tokens in TextEffects/SegmentLocked/Zone, and primitive utils", () => {
  test("At parses and round-trips trailing unlocked flag with or without angle", () => {
    const [noAngle] = parseKicadSexpr("(at 1.27 -2.54 unlocked)")
    expect(noAngle).toBeInstanceOf(At)
    const atNoAngle = noAngle as At
    expect(atNoAngle.x).toBe(1.27)
    expect(atNoAngle.y).toBe(-2.54)
    expect(atNoAngle.angle).toBeUndefined()
    expect(atNoAngle.unlocked).toBe(true)
    expect(atNoAngle.getString()).toBe("(at 1.27 -2.54 unlocked)")

    const [withAngle] = parseKicadSexpr("(at 1.27 -2.54 90 unlocked)")
    expect(withAngle).toBeInstanceOf(At)
    const atWithAngle = withAngle as At
    expect(atWithAngle.x).toBe(1.27)
    expect(atWithAngle.y).toBe(-2.54)
    expect(atWithAngle.angle).toBe(90)
    expect(atWithAngle.unlocked).toBe(true)
    expect(atWithAngle.getString()).toBe("(at 1.27 -2.54 90 unlocked)")
  })

  test("TextEffects treats bare (bold), (italic), and (hide) expressions as true", () => {
    const [parsed] = parseKicadSexpr(
      "(effects (font (size 1.27 1.27) (bold) (italic)) (hide))",
    )
    expect(parsed).toBeInstanceOf(TextEffects)
    const effects = parsed as TextEffects
    expect(effects.font.bold).toBe(true)
    expect(effects.font.italic).toBe(true)
    expect(effects.hiddenText).toBe(true)
  })

  test("Segment parses bare (locked) expression as locked=true", () => {
    const [parsed] = parseKicadSexpr(
      '(segment (start 0 0) (end 1 1) (width 0.25) (layer "F.Cu") (net 1) (locked))',
    )
    expect(parsed).toBeInstanceOf(Segment)
    expect((parsed as Segment).locked).toBe(true)
  })

  test("Zone parses bare locked token inside zone expression", () => {
    const [parsed] = parseKicadSexpr(
      '(zone locked (net 1) (net_name "GND") (layer "F.Cu"))',
    )
    expect(parsed).toBeInstanceOf(Zone)
    expect((parsed as Zone).locked).toBe(true)
  })

  test("toNumberValue rejects blank/non-finite inputs and parseYesNo is case-insensitive", () => {
    expect(toNumberValue("")).toBeUndefined()
    expect(toNumberValue("   ")).toBeUndefined()
    expect(toNumberValue("Infinity")).toBeUndefined()
    expect(toNumberValue(Number.NaN)).toBeUndefined()
    expect(toNumberValue(Number.POSITIVE_INFINITY)).toBeUndefined()
    expect(toNumberValue(" 42.5 ")).toBe(42.5)

    expect(parseYesNo("YES")).toBe(true)
    expect(parseYesNo("No")).toBe(false)
    expect(parseYesNo("TRUE")).toBe(true)
    expect(parseYesNo("False")).toBe(false)
  })
})
