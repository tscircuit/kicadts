import { expect, test } from "bun:test"
import {
  KicadSch,
  KicadSymbolLib,
  SchematicRectangle,
  SxClass,
  SymbolRectangle,
} from "lib/sexpr"

// Rounded rectangle from KiCad 10's Auxiliary_Items library.
const libWithRoundedRectangle = `(kicad_symbol_lib
  (version 20251024)
  (generator "kicad_symbol_editor")
  (generator_version "10.0")
  (symbol "Rounded"
    (symbol "Rounded_0_1"
      (rectangle
        (start -5.715 9.525)
        (end -2.54 1.27)
        (radius 0.254)
        (stroke
          (width 0.254)
          (type default)
        )
        (fill
          (type outline)
        )
      )
    )
  )
)`

test("symbol rectangles keep their corner radius", () => {
  const [lib] = SxClass.parse(libWithRoundedRectangle)
  expect(lib).toBeInstanceOf(KicadSymbolLib)

  const unit = (lib as KicadSymbolLib).symbols[0]!.subSymbols[0]!
  const rectangle = unit.rectangles[0]!
  expect(rectangle).toBeInstanceOf(SymbolRectangle)
  expect(rectangle.radius).toBe(0.254)

  expect(rectangle.getString()).toMatchInlineSnapshot(`
    "(rectangle
      (start -5.715 9.525)
      (end -2.54 1.27)
      (radius 0.254)
      (stroke
        (width 0.254)
        (type default)
      )
      (fill
        (type outline)
      )
    )"
  `)

  rectangle.radius = undefined
  expect(rectangle.getString()).not.toContain("radius")
})

test("schematic rectangles keep their corner radius", () => {
  const [parsed] = SxClass.parse(`
    (kicad_sch
      (version 20251024)
      (generator "eeschema")
      (uuid 01234567-89ab-cdef-0123-456789abcdef)
      (paper "A4")
      (rectangle
        (start 134.62 35.814)
        (end 132.08 38.354)
        (radius 1.27)
        (stroke (width 0) (type default))
        (fill (type none))
        (uuid 040e42d7-787e-4aba-984f-3ca88a39a07a)
      )
    )
  `)
  expect(parsed).toBeInstanceOf(KicadSch)

  const rectangle = (parsed as KicadSch).rectangles[0]!
  expect(rectangle).toBeInstanceOf(SchematicRectangle)
  expect(rectangle.radius).toBe(1.27)

  const lines = rectangle.getString().split("\n")
  expect(lines.slice(1, 4)).toEqual([
    "  (start 134.62 35.814)",
    "  (end 132.08 38.354)",
    "  (radius 1.27)",
  ])

  const fresh = new SchematicRectangle({
    start: { x: 0, y: 0 },
    end: { x: 10, y: 5 },
    radius: 0.5,
  })
  expect(fresh.radius).toBe(0.5)
  expect(fresh.getString()).toContain("(radius 0.5)")
})
