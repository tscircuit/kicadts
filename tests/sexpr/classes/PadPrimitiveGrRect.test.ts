import { expect, test } from "bun:test"
import { Footprint, PadPrimitiveGrRect, parseKicadSexpr } from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

// Custom pad from KiCad's Fiducial_Cross_1.5mm_Mask2mm.
const footprintWithRectPrimitives = `(footprint "Fiducial_Cross"
  (layer "F.Cu")
  (pad "" smd custom
    (at 0 0)
    (size 0.25 0.25)
    (layers "F.Cu" "F.Mask")
    (options
      (clearance outline)
      (anchor circle)
    )
    (primitives
      (gr_rect
        (start -0.75 -0.125)
        (end 0.75 0.125)
        (width 0)
        (fill yes)
      )
      (gr_rect
        (start -0.125 -0.75)
        (end 0.125 0.75)
        (width 0)
        (fill yes)
      )
    )
  )
)`

test("custom pad gr_rect primitives parse without a layer", () => {
  const [footprint] = parseKicadSexpr(footprintWithRectPrimitives)
  expect(footprint).toBeInstanceOf(Footprint)

  const graphics = (footprint as Footprint).fpPads[0]!.primitives!.graphics
  expect(graphics).toHaveLength(2)

  const [horizontal, vertical] = graphics as PadPrimitiveGrRect[]
  expect(horizontal).toBeInstanceOf(PadPrimitiveGrRect)
  expect(horizontal!.start?.toObject()).toEqual({ x: -0.75, y: -0.125 })
  expect(horizontal!.end?.toObject()).toEqual({ x: 0.75, y: 0.125 })
  expect(horizontal!.width).toBe(0)
  expect(horizontal!.fill).toBe(true)
  expect(vertical!.start?.toObject()).toEqual({ x: -0.125, y: -0.75 })

  expect(parseToPrimitiveSExpr(horizontal!.getString())).toEqual(
    parseToPrimitiveSExpr(`(gr_rect
      (start -0.75 -0.125)
      (end 0.75 0.125)
      (width 0)
      (fill yes)
    )`),
  )
})

test("custom pad gr_rect primitives require start and end", () => {
  expect(() =>
    parseKicadSexpr(
      footprintWithRectPrimitives.replace("(start -0.75 -0.125)", ""),
    ),
  ).toThrow("pad primitive gr_rect requires a start child token")
})
