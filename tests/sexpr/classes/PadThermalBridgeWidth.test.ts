import { expect, test } from "bun:test"
import { FootprintPad, PadThermalBridgeWidth, SxClass } from "lib/sexpr"

// Pad from KiCad's tiny_tapeout demo board (KiCad 9).
const padWithSpokeWidth = `(pad "1" smd roundrect
  (at 0 0)
  (size 0.2 0.2)
  (layers "F.Cu")
  (roundrect_rratio 0.25)
  (pinfunction "1")
  (pintype "passive")
  (thermal_bridge_width 0.2)
  (thermal_bridge_angle 45)
  (thermal_gap 0.001)
  (uuid "74facaa9-32b1-44b5-b5fe-65383df360c2")
)`

test("pads keep thermal_bridge_width", () => {
  const [pad] = SxClass.parse(padWithSpokeWidth)
  expect(pad).toBeInstanceOf(FootprintPad)

  const footprintPad = pad as FootprintPad
  expect(footprintPad.thermalBridgeWidth).toBe(0.2)
  expect(footprintPad.thermalBridgeAngle).toBe(45)
  expect(footprintPad.thermalGap).toBe(0.001)

  const text = footprintPad.getString()
  expect(text).toContain("  (thermal_bridge_width 0.2)\n")
  expect(text).not.toContain("(thermal_width")

  const [reparsed] = SxClass.parse(text)
  expect((reparsed as FootprintPad).thermalBridgeWidth).toBe(0.2)
})

test("thermal_bridge_width can be set and cleared", () => {
  const pad = new FootprintPad({
    number: "1",
    padType: "smd",
    shape: "rect",
    thermalBridgeWidth: 0.5,
  })
  expect(pad.getString()).toContain("(thermal_bridge_width 0.5)")

  pad.thermalBridgeWidth = new PadThermalBridgeWidth(0.25)
  expect(pad.thermalBridgeWidth).toBe(0.25)

  pad.thermalBridgeWidth = undefined
  expect(pad.getString()).not.toContain("thermal_bridge_width")
})
