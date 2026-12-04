import { expect, test } from "bun:test"
import {
  KicadSch,
  parseKicadSch,
  SchematicCircle,
  Stroke,
  SymbolCircleFill,
  Uuid,
} from "lib/sexpr"

test("SchematicCircle constructor serializes center, radius, stroke, fill, uuid, and locked", () => {
  const stroke = new Stroke()
  stroke.width = 0.254
  stroke.type = "solid"

  const fill = new SymbolCircleFill()
  fill.type = "background"

  const circle = new SchematicCircle({
    center: { x: 100.33, y: 50.8 },
    radius: 2.54,
    stroke,
    fill,
    uuid: "11111111-2222-3333-4444-555555555555",
    locked: true,
  })

  expect(circle.center?.x).toBe(100.33)
  expect(circle.center?.y).toBe(50.8)
  expect(circle.radius).toBe(2.54)
  expect(circle.stroke).toBe(stroke)
  expect(circle.fill).toBe(fill)
  expect(circle.uuid).toBeInstanceOf(Uuid)
  expect(circle.locked).toBe(true)

  expect(circle.getString()).toMatchInlineSnapshot(`
    "(circle
      (center 100.33 50.8)
      (radius 2.54)
      (stroke
        (width 0.254)
        (type solid)
      )
      (fill
        (type background)
      )
      (uuid 11111111-2222-3333-4444-555555555555)
      (locked yes)
    )"
  `)
})

test("parseKicadSch parses and round-trips schematic circle primitives", () => {
  const input = `
(kicad_sch
  (version 20231120)
  (generator "eeschema")
  (circle
    (center 100.33 50.8)
    (radius 2.54)
    (stroke
      (width 0.254)
      (type solid)
    )
    (fill
      (type color)
      (color 255 0 0 0.5)
    )
    (uuid "11111111-2222-3333-4444-555555555555")
  )
)
`
  const sch = parseKicadSch(input)
  expect(sch).toBeInstanceOf(KicadSch)
  expect(sch.circles).toHaveLength(1)

  const circle = sch.circles[0]!
  expect(circle).toBeInstanceOf(SchematicCircle)
  expect(circle.center?.toObject()).toEqual({ x: 100.33, y: 50.8 })
  expect(circle.radius).toBe(2.54)
  expect(circle.stroke?.width).toBe(0.254)
  expect(circle.stroke?.type).toBe("solid")
  expect(circle.fill?.type).toBe("color")
  expect(circle.fill?.color).toEqual({ r: 255, g: 0, b: 0, a: 0.5 })
  expect(circle.uuid?.value).toBe("11111111-2222-3333-4444-555555555555")

  const roundTripped = parseKicadSch(sch.getString())
  expect(roundTripped.circles).toHaveLength(1)
  expect(roundTripped.getString()).toBe(sch.getString())
})

test("parseKicadSch parses bare and explicit locked flags on schematic circles", () => {
  const input = `
(kicad_sch
  (circle
    (center 10 20)
    (radius 5)
    (stroke (width 0) (type default))
    (fill (type none))
    locked
    (uuid "22222222-2222-3333-4444-555555555555")
  )
)
`
  const sch = parseKicadSch(input)
  expect(sch.circles[0]?.locked).toBe(true)
})
