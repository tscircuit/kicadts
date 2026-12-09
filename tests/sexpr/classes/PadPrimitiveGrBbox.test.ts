import { expect, test } from "bun:test"
import {
  Footprint,
  PadPrimitiveGrBbox,
  PadPrimitiveGrPoly,
  PadPrimitiveGrRect,
  parseKicadSexpr,
} from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

// Custom pad from KiCad's qa/data/pcbnew/padstacks.kicad_pcb (KiCad 8),
// shortened to its first two primitives.
const footprintWithBbox = `(footprint "Padstacks"
  (layer "F.Cu")
  (pad "1" smd custom
    (at 0 0 90)
    (size 2 2)
    (layers "F.Cu" "F.Mask")
    (options
      (clearance outline)
      (anchor circle)
    )
    (primitives
      (gr_bbox
        (start -5.08 -4.1275)
        (end -3.175 -0.9525)
        (fill no)
      )
      (gr_poly
        (pts
          (xy -2.54 -2.54) (xy 0 -2.54) (xy 0 0) (xy -5.08 0) (xy -5.08 -5.08) (xy -2.54 -5.08)
        )
        (width 0.2)
        (fill yes)
      )
    )
  )
)`

// Custom pad from KiCad's qa/data/pcbnew/issue14559.kicad_pcb (KiCad 7), which
// still wrote a width and "fill none" for the number box.
const footprintWithKicad7Bbox = `(footprint "Wago"
  (layer "F.Cu")
  (pad "1" smd custom (at 0.6 0 270) (size 4.6 2) (layers "F.Cu" "F.Mask")
    (options (clearance outline) (anchor rect))
    (primitives
      (gr_poly
        (pts
          (xy -4.6 -0.8)
          (xy -2.3 -0.8)
          (xy -2.3 0.8)
          (xy -4.6 0.8)
        )
        (width 0) (fill yes))
      (gr_bbox (start -0.8 -0.8) (end 0.8 0.8) (width 0.000001) (fill none))
    ))
)`

function padGraphics(source: string) {
  const [footprint] = parseKicadSexpr(source)
  expect(footprint).toBeInstanceOf(Footprint)
  return (footprint as Footprint).fpPads[0]!.primitives!.graphics
}

test("custom pad gr_bbox parses as a number box, not a rectangle", () => {
  const graphics = padGraphics(footprintWithBbox)
  expect(graphics).toHaveLength(2)

  const [bbox, poly] = graphics
  expect(bbox).toBeInstanceOf(PadPrimitiveGrBbox)
  expect(bbox).not.toBeInstanceOf(PadPrimitiveGrRect)
  expect(poly).toBeInstanceOf(PadPrimitiveGrPoly)

  const box = bbox as PadPrimitiveGrBbox
  expect(box.start?.toObject()).toEqual({ x: -5.08, y: -4.1275 })
  expect(box.end?.toObject()).toEqual({ x: -3.175, y: -0.9525 })
  expect(box.width).toBeUndefined()
  expect(box.fill).toBe(false)

  expect(parseToPrimitiveSExpr(box.getString())).toEqual(
    parseToPrimitiveSExpr(`(gr_bbox
      (start -5.08 -4.1275)
      (end -3.175 -0.9525)
      (fill no)
    )`),
  )
})

test("custom pad gr_bbox from KiCad 7 keeps its width", () => {
  const [, bbox] = padGraphics(footprintWithKicad7Bbox)
  expect(bbox).toBeInstanceOf(PadPrimitiveGrBbox)

  const box = bbox as PadPrimitiveGrBbox
  expect(box.start?.toObject()).toEqual({ x: -0.8, y: -0.8 })
  expect(box.end?.toObject()).toEqual({ x: 0.8, y: 0.8 })
  expect(box.width).toBe(0.000001)
  expect(box.fill).toBe(false)
})

test("custom pad gr_bbox survives a footprint round trip", () => {
  const [footprint] = parseKicadSexpr(footprintWithBbox)
  const graphics = padGraphics((footprint as Footprint).getString())
  expect(graphics[0]).toBeInstanceOf(PadPrimitiveGrBbox)
  expect((graphics[0] as PadPrimitiveGrBbox).end?.toObject()).toEqual({
    x: -3.175,
    y: -0.9525,
  })
})

test("custom pad gr_bbox requires start and end", () => {
  expect(() =>
    parseKicadSexpr(footprintWithBbox.replace("(end -3.175 -0.9525)", "")),
  ).toThrow("pad primitive gr_bbox requires an end child token")
})
