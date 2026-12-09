import { expect, test } from "bun:test"
import {
  Footprint,
  PadPrimitiveGrLine,
  PadPrimitiveGrPoly,
  PadPrimitiveGrVector,
  parseKicadSexpr,
} from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

// Custom pad from KiCad's qa/data/pcbnew/test_starved_thermal.kicad_pcb
// (KiCad 8), with the pad outline shortened: its gr_vector entries are the
// thermal spoke templates.
const footprintWithSpokeTemplates = `(footprint "C_0805_2012Metric_custom_spokes"
  (layer "F.Cu")
  (pad "1" smd custom
    (at -0.95 0)
    (size 1 1)
    (layers "F.Cu" "F.Paste" "F.Mask")
    (options
      (clearance outline)
      (anchor circle)
    )
    (primitives
      (gr_poly
        (pts
          (xy -0.5 -0.475) (xy -0.25 -0.725) (xy 0.25 -0.725) (xy 0.5 -0.475)
          (xy 0.5 0.475) (xy 0.25 0.725) (xy -0.25 0.725) (xy -0.5 0.475)
        )
        (width 0)
        (fill yes)
      )
      (gr_vector
        (start 0 0)
        (end 0 1.5)
      )
      (gr_vector
        (start 0 0)
        (end -1.55 0)
      )
      (gr_vector
        (start 0 0)
        (end 0 -1.5)
      )
    )
  )
)`

function padGraphics(source: string) {
  const [footprint] = parseKicadSexpr(source)
  expect(footprint).toBeInstanceOf(Footprint)
  return (footprint as Footprint).fpPads[0]!.primitives!.graphics
}

test("custom pad gr_vector parses as a spoke template, not a line", () => {
  const graphics = padGraphics(footprintWithSpokeTemplates)
  expect(graphics).toHaveLength(4)
  expect(graphics[0]).toBeInstanceOf(PadPrimitiveGrPoly)

  const vectors = graphics.slice(1) as PadPrimitiveGrVector[]
  for (const vector of vectors) {
    expect(vector).toBeInstanceOf(PadPrimitiveGrVector)
    expect(vector).not.toBeInstanceOf(PadPrimitiveGrLine)
    expect(vector.start?.toObject()).toEqual({ x: 0, y: 0 })
    expect(vector.width).toBeUndefined()
  }
  expect(vectors.map((vector) => vector.end?.toObject())).toEqual([
    { x: 0, y: 1.5 },
    { x: -1.55, y: 0 },
    { x: 0, y: -1.5 },
  ])

  expect(parseToPrimitiveSExpr(vectors[1]!.getString())).toEqual(
    parseToPrimitiveSExpr(`(gr_vector
      (start 0 0)
      (end -1.55 0)
    )`),
  )
})

test("custom pad gr_vector survives a footprint round trip", () => {
  const [footprint] = parseKicadSexpr(footprintWithSpokeTemplates)
  const graphics = padGraphics((footprint as Footprint).getString())
  expect(graphics.slice(1)).toHaveLength(3)
  for (const vector of graphics.slice(1)) {
    expect(vector).toBeInstanceOf(PadPrimitiveGrVector)
  }
})

test("custom pad gr_vector requires start and end", () => {
  expect(() =>
    parseKicadSexpr(
      footprintWithSpokeTemplates.replace(
        "(start 0 0)\n        (end 0 1.5)",
        "(end 0 1.5)",
      ),
    ),
  ).toThrow("pad primitive gr_vector requires a start child token")
})
