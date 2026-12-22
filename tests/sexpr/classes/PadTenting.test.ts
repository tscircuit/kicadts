import { expect, test } from "bun:test"
import { FootprintPad, PadTenting, SxClass } from "lib/sexpr"

// Pad from KiCad's cm5_minima demo board (format 20250513, after KiCad 9).
const tentedPad = `(pad "1" smd roundrect
  (at -1.1375 -0.95 180)
  (size 1.325 0.6)
  (layers "F.Cu" "F.Mask" "F.Paste")
  (roundrect_rratio 0.25)
  (net 6 "HDMI_+5V")
  (pinfunction "VOUT")
  (pintype "power_out")
  (tenting
    (front none)
    (back none)
  )
  (uuid "dd74e593-27c7-42cc-9918-2a36259c2f73")
)`

test("pads keep their tenting", () => {
  const [pad] = SxClass.parse(tentedPad)
  expect(pad).toBeInstanceOf(FootprintPad)

  const tenting = (pad as FootprintPad).tenting
  expect(tenting).toBeInstanceOf(PadTenting)
  expect(tenting?.front).toBe("none")
  expect(tenting?.back).toBe("none")

  const text = (pad as FootprintPad).getString()
  const tentingBlock =
    "  (tenting\n    (front none)\n    (back none)\n  )\n  (uuid dd74e593-27c7-42cc-9918-2a36259c2f73)"
  expect(text).toContain(tentingBlock)
  expect(text.indexOf("(pintype")).toBeLessThan(text.indexOf(tentingBlock))

  const [reparsed] = SxClass.parse(text)
  expect((reparsed as FootprintPad).tenting?.front).toBe("none")
})

// KiCad 9 writes (tenting none) on the pads of CERN's C500V4P footprint and
// (tenting front back) on those of MTG270_500_NPTH_8FCVIAS_BOTSM.
test("pads keep the list of tented sides KiCad 9 writes", () => {
  for (const sides of [["front", "back"], ["front"], ["back"], ["none"]]) {
    const list = `(tenting ${sides.join(" ")})`
    const [pad] = SxClass.parse(
      `(pad "1" smd rect (at 0 0) (size 1 1) (layers "F.Cu" "F.Mask") ${list})`,
    )
    expect((pad as FootprintPad).tenting?.sides).toEqual(sides)
    expect((pad as FootprintPad).getString()).toContain(`  ${list}\n`)
  }
})

test("pad tenting can be set per side", () => {
  const pad = new FootprintPad({
    number: "1",
    padType: "thru_hole",
    shape: "circle",
    tenting: new PadTenting({ front: "yes", back: "no" }),
  })
  expect(pad.getString()).toContain(
    "(tenting\n    (front yes)\n    (back no)\n  )",
  )

  pad.tenting!.back = undefined
  expect(pad.getString()).toContain("(tenting\n    (front yes)\n  )")

  pad.tenting = undefined
  expect(pad.getString()).not.toContain("tenting")
})
