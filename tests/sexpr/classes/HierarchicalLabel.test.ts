import { expect, test } from "bun:test"
import * as sexpr from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"
import { expectEqualPrimitiveSExpr } from "../../fixtures/expectEqualPrimitiveSExpr"

type Shape = "input" | "output" | "bidirectional" | "tri_state" | "passive"
interface Port extends sexpr.SxClass {
  value: string
  shape: Shape
  get at(): sexpr.At | undefined
  set at(value: sexpr.AtInput | undefined)
  effects?: sexpr.TextEffects
  get uuid(): sexpr.Uuid | undefined
  set uuid(value: sexpr.Uuid | string | undefined)
  fieldsAutoplaced: boolean
  properties: sexpr.Property[]
}
type Schematic = sexpr.KicadSch & { hierarchicalLabels: Port[] }
type Constructor = new (params?: {
  value?: string
  shape?: Shape
  at?: sexpr.AtInput
  effects?: sexpr.TextEffects
  uuid?: string | sexpr.Uuid
  fieldsAutoplaced?: boolean
  properties?: sexpr.Property[]
}) => Port
const parse = (source: string) => sexpr.parseKicadSch(source) as Schematic

test.failing("hierarchical labels preserve the five shapes, rotations, and text effects", () => {
  for (const shape of [
    "input",
    "output",
    "bidirectional",
    "tri_state",
    "passive",
  ] as const) {
    for (const angle of [0, 90, 180, 270]) {
      const source = `(kicad_sch (hierarchical_label "~{CLOCK}" (shape ${shape}) (at 10.16 20.32 ${angle})
        (fields_autoplaced) (effects (font (size 1.27 1.27)) (justify left))
        (uuid "11111111-1111-4111-8111-111111111111")
        (property "Netclass" "Clock") (property "Description" "Clock output")))`
      const schematic = parse(source)
      const [label] = schematic.hierarchicalLabels
      expect(label!.value).toBe("~{CLOCK}")
      expect(label!.shape).toBe(shape)
      expect(label!.at).toMatchObject({ x: 10.16, y: 20.32, angle })
      expect(label!.effects).toBeInstanceOf(sexpr.TextEffects)
      expect(label!.uuid?.value).toBe("11111111-1111-4111-8111-111111111111")
      expect(label!.fieldsAutoplaced).toBe(true)
      expect(label!.properties.map((property) => property.key)).toEqual([
        "Netclass",
        "Description",
      ])
      expectEqualPrimitiveSExpr(
        parseToPrimitiveSExpr(schematic.getString()),
        parseToPrimitiveSExpr(source),
      )
    }
  }
})

test.failing("hierarchical labels support public construction, editing, and copied collections", () => {
  const Label = (sexpr as unknown as { HierarchicalLabel: Constructor })
    .HierarchicalLabel
  expect(Label).toBeFunction()
  const properties = [new sexpr.Property("Netclass", "Clock")]
  const label = new Label({
    value: "CLK",
    shape: "output",
    at: [1, 2, 90],
    properties,
    fieldsAutoplaced: true,
  })
  properties.length = 0
  label.properties.length = 0
  expect(label.properties).toHaveLength(1)
  label.value = 'A "quoted"\\path\n~{RESET}'
  label.shape = "tri_state"
  label.at = { x: 3, y: 4, angle: 180 }
  label.uuid = "22222222-2222-4222-8222-222222222222"
  label.effects = new sexpr.TextEffects()
  label.fieldsAutoplaced = false
  const labels = [label]
  const params = { version: 20230121, hierarchicalLabels: labels }
  const SchematicClass = sexpr.KicadSch as unknown as new (
    input: typeof params,
  ) => Schematic
  const schematic = new SchematicClass(params)
  labels.length = 0
  schematic.hierarchicalLabels.length = 0
  expect(schematic.hierarchicalLabels).toHaveLength(1)
  const reparsed = parse(schematic.getString()).hierarchicalLabels[0]!
  expect(reparsed.value).toBe(label.value)
  expect(reparsed.shape).toBe("tri_state")
  expect(reparsed.at).toMatchObject({ x: 3, y: 4, angle: 180 })
  expect(reparsed.uuid?.value).toBe("22222222-2222-4222-8222-222222222222")
  expect(reparsed.fieldsAutoplaced).toBe(false)
  expect(reparsed.properties).toHaveLength(1)
  label.at = undefined
  label.uuid = undefined
  label.effects = undefined
  label.properties = []
  for (const value of ["", "0", "nil", "#t", "A B"]) {
    label.value = value
    expect(
      parse(`(kicad_sch ${label.getString()})`).hierarchicalLabels[0]!.value,
    ).toBe(value)
  }
  expect(new Label().shape).toBe("input")
})

test.failing("hierarchical labels register only under schematics and remain distinct from other labels", () => {
  const schematic =
    parse(`(kicad_sch (label "LOCAL") (global_label "GLOBAL" (shape passive))
    (hierarchical_label "FIRST" (shape input)) (hierarchical_label "SECOND" (shape output)))`)
  expect(schematic.labels.map((label) => label.value)).toEqual(["LOCAL"])
  expect(schematic.globalLabels.map((label) => label.value)).toEqual(["GLOBAL"])
  expect(schematic.hierarchicalLabels.map((label) => label.value)).toEqual([
    "FIRST",
    "SECOND",
  ])
  expect(schematic.hierarchicalLabels[0]).not.toBeInstanceOf(sexpr.GlobalLabel)
  expect(schematic.hierarchicalLabels[0]).not.toBeInstanceOf(sexpr.Label)
  const shape = sexpr.SxClass.parsePrimitiveSexpr(["shape", "output"], {
    parentToken: "hierarchical_label",
  })
  const ShapeClass = (
    sexpr as unknown as {
      HierarchicalLabelShape: new (value: Shape) => sexpr.SxClass
    }
  ).HierarchicalLabelShape
  expect(shape).toBeInstanceOf(ShapeClass)
  expect(() =>
    sexpr.SxClass.parsePrimitiveSexpr(["hierarchical_label", "CLK"], {
      parentToken: "symbol",
    }),
  ).toThrow(/not registered for parent/)
  expect(() =>
    sexpr.SxClass.parsePrimitiveSexpr(["shape", "input"], {
      parentToken: "symbol",
    }),
  ).toThrow()
})

test.failing("hierarchical labels reject malformed values, shapes, flags, and unsupported fields", () => {
  const cases = [
    ["(hierarchical_label)", /expects a string value/],
    ["(hierarchical_label 123)", /expects a string value/],
    ["(hierarchical_label #t)", /expects a string value/],
    ["(hierarchical_label nil)", /expects a string value/],
    ['(hierarchical_label "CLK" "extra")', /expects child expressions/],
    ['(hierarchical_label "CLK" ())', /expects child expressions/],
    [
      '(hierarchical_label "CLK" (shape invalid))',
      /Invalid hierarchical label shape/,
    ],
    ['(hierarchical_label "CLK" (shape))', /expects one shape name/],
    [
      '(hierarchical_label "CLK" (shape input output))',
      /expects one shape name/,
    ],
    [
      '(hierarchical_label "CLK" (fields_autoplaced yes))',
      /does not accept arguments/,
    ],
    [
      '(hierarchical_label "CLK" (stroke (width 0)))',
      /Unsupported child token/,
    ],
  ] as const
  for (const [source, message] of cases)
    expect(() => parse(`(kicad_sch ${source})`)).toThrow(message)
})

test.failing("hierarchical labels reject genuinely duplicated singleton fields", () => {
  for (const field of [
    "(shape input)",
    "(at 1 2 0)",
    "(effects (font (size 1 1)))",
    '(uuid "11111111-1111-4111-8111-111111111111")',
    "(fields_autoplaced)",
  ]) {
    expect(() =>
      parse(`(kicad_sch (hierarchical_label "CLK" ${field} ${field}))`),
    ).toThrow(/repeated child token/)
  }
})

test("existing local and global label registrations keep their flag behavior", () => {
  const schematic = sexpr.parseKicadSch(
    '(kicad_sch (label "LOCAL" (fields_autoplaced yes)) (global_label "GLOBAL" (shape output) (fields_autoplaced yes)))',
  )
  expect(schematic.labels[0]!.fieldsAutoplaced).toBe(true)
  expect(schematic.globalLabels[0]!.fieldsAutoplaced).toBe(true)
  expect(schematic.globalLabels[0]!.shape).toBe("output")
})
