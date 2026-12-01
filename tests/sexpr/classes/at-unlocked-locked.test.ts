import { expect, test } from "bun:test"
import { At, type FpText, parseKicadMod, parseKicadSexpr } from "lib/sexpr"

test("At parses unrotated unlocked and locked modifiers without corrupting angle", () => {
  const [unlockedAt] = parseKicadSexpr("(at 1.5 -2.5 unlocked)")
  expect(unlockedAt).toBeInstanceOf(At)
  const parsedUnlocked = unlockedAt as At
  expect(parsedUnlocked.x).toBe(1.5)
  expect(parsedUnlocked.y).toBe(-2.5)
  expect(parsedUnlocked.angle).toBeUndefined()
  expect(parsedUnlocked.unlocked).toBe(true)
  expect(parsedUnlocked.locked).toBeUndefined()
  expect(parsedUnlocked.getString()).toBe("(at 1.5 -2.5 unlocked)")

  const [lockedAt] = parseKicadSexpr("(at 3 4 locked)")
  expect(lockedAt).toBeInstanceOf(At)
  const parsedLocked = lockedAt as At
  expect(parsedLocked.x).toBe(3)
  expect(parsedLocked.y).toBe(4)
  expect(parsedLocked.angle).toBeUndefined()
  expect(parsedLocked.locked).toBe(true)
  expect(parsedLocked.unlocked).toBeUndefined()
  expect(parsedLocked.getString()).toBe("(at 3 4 locked)")
})

test("At parses and preserves angle together with unlocked and locked modifiers", () => {
  const [rotatedUnlocked] = parseKicadSexpr("(at 1.5 -2.5 90 unlocked)")
  expect(rotatedUnlocked).toBeInstanceOf(At)
  const parsedUnlocked = rotatedUnlocked as At
  expect(parsedUnlocked.x).toBe(1.5)
  expect(parsedUnlocked.y).toBe(-2.5)
  expect(parsedUnlocked.angle).toBe(90)
  expect(parsedUnlocked.unlocked).toBe(true)
  expect(parsedUnlocked.getString()).toBe("(at 1.5 -2.5 90 unlocked)")

  const [rotatedLocked] = parseKicadSexpr("(at 3 4 180 locked)")
  expect(rotatedLocked).toBeInstanceOf(At)
  const parsedLocked = rotatedLocked as At
  expect(parsedLocked.x).toBe(3)
  expect(parsedLocked.y).toBe(4)
  expect(parsedLocked.angle).toBe(180)
  expect(parsedLocked.locked).toBe(true)
  expect(parsedLocked.getString()).toBe("(at 3 4 180 locked)")
})

test("At.from supports unlocked and locked flags in object and options form", () => {
  const fromObject = At.from({ x: 10, y: 20, unlocked: true })
  expect(fromObject.angle).toBeUndefined()
  expect(fromObject.unlocked).toBe(true)
  expect(fromObject.getString()).toBe("(at 10 20 unlocked)")

  const fromTuple = At.from([10, 20, 45], { unlocked: true })
  expect(fromTuple.angle).toBe(45)
  expect(fromTuple.unlocked).toBe(true)
  expect(fromTuple.getString()).toBe("(at 10 20 45 unlocked)")

  const fromLockedObject = At.from({ x: 5, y: -5, angle: 90, locked: true })
  expect(fromLockedObject.angle).toBe(90)
  expect(fromLockedObject.locked).toBe(true)
  expect(fromLockedObject.getString()).toBe("(at 5 -5 90 locked)")
})

test("parseKicadMod preserves At angle and unlocked modifier on fp_text elements", () => {
  const footprint = parseKicadMod(`
    (footprint "R_0402"
      (layer "F.Cu")
      (fp_text reference "R1"
        (at 0 -1.5 unlocked)
        (layer "F.SilkS")
      )
      (fp_text value "10k"
        (at 0 1.5 90 unlocked)
        (layer "F.Fab")
      )
    )
  `)

  const fpTexts = footprint.fpTexts as FpText[]
  expect(fpTexts).toHaveLength(2)

  const refPos = fpTexts[0]?.position as At
  expect(refPos).toBeInstanceOf(At)
  expect(refPos.x).toBe(0)
  expect(refPos.y).toBe(-1.5)
  expect(refPos.angle).toBeUndefined()
  expect(refPos.unlocked).toBe(true)

  const valPos = fpTexts[1]?.position as At
  expect(valPos).toBeInstanceOf(At)
  expect(valPos.x).toBe(0)
  expect(valPos.y).toBe(1.5)
  expect(valPos.angle).toBe(90)
  expect(valPos.unlocked).toBe(true)

  const serialized = footprint.getString()
  expect(serialized).toContain("(at 0 -1.5 unlocked)")
  expect(serialized).toContain("(at 0 1.5 90 unlocked)")
})
