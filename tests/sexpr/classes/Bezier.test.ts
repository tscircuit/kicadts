import { expect, test } from "bun:test"
import {
  Bezier,
  KicadSch,
  parseKicadSch,
  parseKicadSym,
  Pts,
  SchematicBezier,
  Stroke,
  SymbolBezier,
  SymbolBezierFill,
  Uuid,
  Xy,
} from "lib/sexpr"

test("SchematicBezier constructor serializes pts, stroke, fill, uuid, and locked", () => {
  const stroke = new Stroke()
  stroke.width = 0.254
  stroke.type = "default"

  const fill = new SymbolBezierFill()
  fill.type = "none"

  const bezier = new SchematicBezier({
    points: [
      { x: 10, y: 20 },
      { x: 15, y: 25 },
      { x: 20, y: 15 },
      { x: 25, y: 20 },
    ],
    stroke,
    fill,
    uuid: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    locked: true,
  })

  expect(bezier).toBeInstanceOf(Bezier)
  expect(bezier.points).toBeInstanceOf(Pts)
  expect(bezier.stroke).toBe(stroke)
  expect(bezier.fill).toBe(fill)
  expect(bezier.uuid).toBeInstanceOf(Uuid)
  expect(bezier.locked).toBe(true)

  expect(bezier.getString()).toMatchInlineSnapshot(`
    "(bezier
      (pts
        (xy 10 20)
        (xy 15 25)
        (xy 20 15)
        (xy 25 20)
      )
      (stroke
        (width 0.254)
        (type default)
      )
      (fill
        (type none)
      )
      (uuid aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee)
      (locked yes)
    )"
  `)
})

test("parseKicadSch parses and round-trips schematic bezier primitives", () => {
  const input = `
(kicad_sch
  (version 20231120)
  (generator "eeschema")
  (bezier
    (pts
      (xy 10 20)
      (xy 15 25)
      (xy 20 15)
      (xy 25 20)
    )
    (stroke
      (width 0.254)
      (type default)
    )
    (fill
      (type none)
    )
    (uuid "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee")
  )
)
`
  const sch = parseKicadSch(input)
  expect(sch).toBeInstanceOf(KicadSch)
  expect(sch.beziers).toHaveLength(1)

  const bezier = sch.beziers[0]!
  expect(bezier).toBeInstanceOf(SchematicBezier)
  expect(bezier.points?.points).toHaveLength(4)
  expect((bezier.points?.points[0] as Xy).x).toBe(10)
  expect((bezier.points?.points[3] as Xy).y).toBe(20)
  expect(bezier.stroke?.width).toBe(0.254)
  expect(bezier.fill?.type).toBe("none")
  expect(bezier.uuid?.value).toBe("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee")

  const roundTripped = parseKicadSch(sch.getString())
  expect(roundTripped.beziers).toHaveLength(1)
  expect(roundTripped.getString()).toBe(sch.getString())
})

test("parseKicadSym parses and round-trips symbol bezier primitives", () => {
  const input = `
(kicad_symbol_lib
  (version 20231120)
  (generator "kicad_symbol_editor")
  (symbol "Custom:Inductor"
    (symbol "Custom:Inductor_0_1"
      (bezier
        (pts
          (xy -2.54 0)
          (xy -2.54 1.27)
          (xy -1.27 1.27)
          (xy -1.27 0)
        )
        (stroke
          (width 0.254)
          (type default)
        )
        (fill
          (type background)
        )
      )
    )
  )
)
`
  const lib = parseKicadSym(input)
  const subSymbol = lib.symbols[0]?.subSymbols[0]
  expect(subSymbol?.beziers).toHaveLength(1)

  const bezier = subSymbol?.beziers[0]!
  expect(bezier).toBeInstanceOf(SymbolBezier)
  expect(bezier.points?.points).toHaveLength(4)
  expect(bezier.stroke?.width).toBe(0.254)
  expect(bezier.fill?.type).toBe("background")

  const roundTripped = parseKicadSym(lib.getString())
  expect(roundTripped.getString()).toBe(lib.getString())
})

test("parseKicadSch also parses symbol bezier inside lib_symbols", () => {
  const input = `
(kicad_sch
  (version 20231120)
  (generator "eeschema")
  (lib_symbols
    (symbol "Custom:Wave"
      (symbol "Custom:Wave_1_1"
        (bezier
          (pts
            (xy 0 0)
            (xy 1 2)
            (xy 2 -2)
            (xy 3 0)
          )
          (stroke (width 0) (type default))
          (fill (type none))
        )
      )
    )
  )
)
`
  const sch = parseKicadSch(input)
  const libSub = sch.libSymbols?.symbols[0]?.subSymbols[0]
  expect(libSub?.beziers).toHaveLength(1)
  expect(libSub?.beziers[0]).toBeInstanceOf(SymbolBezier)
  expect(parseKicadSch(sch.getString()).getString()).toBe(sch.getString())
})
