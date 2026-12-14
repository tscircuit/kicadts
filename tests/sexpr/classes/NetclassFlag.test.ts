import { expect, test } from "bun:test"
import {
  KicadSch,
  NetclassFlag,
  NetclassFlagLength,
  NetclassFlagShape,
  Property,
  Pts,
  RuleArea,
  RuleAreaPolyline,
  Xy,
  parseKicadSch,
} from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

// Reduced cases for KiCad's erc_directive_label_not_connected and
// netlists/multinetclasses schematics. All values below are synthetic.
const flag = `(netclass_flag ""
  (length 2.54) (shape round) (at 10 20 0) (fields_autoplaced yes)
  (effects (font (size 1.27 1.27)) (justify left bottom))
  (uuid "a1111111-1111-1111-1111-111111111111")
  (property "Netclass" "Quiet bus" (at 10 17.46 0)
    (effects (font (size 1 1) (italic yes)) (justify left)))
  (property "Note" "A (pair)"))`

const outline = `(polyline
  (pts (xy 10 20) (xy 30 20) (xy 30 40) (xy 10 40))
  (stroke (width 0) (type dash))
  (fill (type none))
  (uuid "a2222222-2222-2222-2222-222222222222"))`

test("a directive preserves the empty label and every ordered field", () => {
  const source = `(kicad_sch ${flag})`
  const sch = parseKicadSch(source)
  const directive = sch.netclassFlags[0]!
  expect(directive.value).toBe("")
  expect(directive.length).toBe(2.54)
  expect(directive.shape).toBe("round")
  expect(directive.at?.angle).toBe(0)
  expect(directive.fieldsAutoplaced).toBe(true)
  expect(directive.properties.map((p) => p.value)).toEqual([
    "Quiet bus",
    "A (pair)",
  ])
  expect(parseToPrimitiveSExpr(sch.getString())).toEqual(
    parseToPrimitiveSExpr(source),
  )
})

test("a rule area keeps its fill and UUID on the same outline", () => {
  const source = `(kicad_sch (rule_area ${outline}))`
  const sch = parseKicadSch(source)
  const boundary = sch.ruleAreas[0]!.polyline
  expect(boundary.points?.points).toHaveLength(4)
  expect(boundary.fill?.type).toBe("none")
  expect(boundary.stroke?.type).toBe("dash")
  expect(boundary.uuid?.value).toBe("a2222222-2222-2222-2222-222222222222")
  expect(sch.polylines).toHaveLength(0)
  expect(parseToPrimitiveSExpr(sch.getString())).toEqual(
    parseToPrimitiveSExpr(source),
  )
})

test("net class fields and area options remain editable across multiple directives", () => {
  const directive = new NetclassFlag({
    value: 'bus "B"\\return',
    length: new NetclassFlagLength(0),
    shape: new NetclassFlagShape("diamond"),
    fieldsAutoplaced: false,
    locked: true,
    at: [5, 5, 180],
    properties: [new Property("Netclass", "Wide")],
  })
  const area = new RuleArea({
    polyline: new RuleAreaPolyline({
      points: new Pts([new Xy(5, 5), new Xy(5, 10), new Xy(15, 5)]),
    }),
    locked: false,
    inBom: true,
    onBoard: false,
    dnp: true,
    excludeFromSim: false,
  })
  const sch = parseKicadSch(`(kicad_sch (rule_area ${outline}) ${flag})`)
  const combined = new KicadSch({
    netclassFlags: [...sch.netclassFlags, directive],
    ruleAreas: [...sch.ruleAreas, area],
  })
  const copy = parseKicadSch(combined.getString())
  expect(copy.netclassFlags).toHaveLength(2)
  expect(copy.ruleAreas).toHaveLength(2)
  expect(copy.ruleAreas[0]!.dnp).toBeUndefined()
  expect(copy.ruleAreas[1]!.locked).toBe(false)
  expect(copy.ruleAreas[1]!.dnp).toBe(true)
  expect(copy.ruleAreas[1]!.onBoard).toBe(false)
  expect(copy.ruleAreas[1]!.inBom).toBe(true)
  expect(copy.ruleAreas[1]!.excludeFromSim).toBe(false)
  const item = copy.netclassFlags[1]!
  expect(item.value).toBe(directive.value)
  expect(item.locked).toBe(true)
  expect(item.length).toBe(0)
  expect(item.fieldsAutoplaced).toBe(false)
  expect(item.shape).toBe("diamond")
  expect(copy.getString()).toBe(combined.getString())

  item.shape = "rectangle"
  item.at = { x: 4, y: 6, angle: 270 }
  item.properties[0]!.value = "Fast"
  copy.ruleAreas[1]!.dnp = undefined
  const edited = parseKicadSch(copy.getString())
  expect(edited.netclassFlags[0]!.properties[0]!.value).toBe("Quiet bus")
  expect(edited.netclassFlags[1]!.properties[0]!.value).toBe("Fast")
  expect(edited.netclassFlags[1]!.shape).toBe("rectangle")
  expect(edited.netclassFlags[1]!.at?.angle).toBe(270)
  expect(edited.ruleAreas[1]!.dnp).toBeUndefined()
})

test("invalid directives fail instead of silently dropping data", () => {
  for (const child of [
    "(netclass_flag (at 1 2 0))",
    '(netclass_flag "" stray)',
    '(netclass_flag "" (shape dot) (shape rectangle))',
    '(netclass_flag "" (shape other))',
    '(netclass_flag "" (length invalid))',
    '(netclass_flag "" (length 1 2))',
    '(netclass_flag "" (paper "A4"))',
    "(rule_area)",
    "(rule_area (polyline (fill (type none))))",
    `(rule_area ${outline} ${outline})`,
    `(rule_area ${outline} (dnp no) (dnp yes))`,
    `(rule_area ${outline} (property "unexpected" "field"))`,
  ]) {
    expect(() => parseKicadSch(`(kicad_sch ${child})`)).toThrow()
  }
})

test("rule area fill support does not loosen ordinary schematic polylines", () => {
  expect(() => parseKicadSch(`(kicad_sch ${outline})`)).toThrow(/fill/)
  const mixed = parseKicadSch(`(kicad_sch (rule_area ${outline})
    (polyline (pts (xy 0 0) (xy 5 5)))
    (global_label "IN" (shape input) (at 0 0 0)) ${flag})`)
  expect(mixed.ruleAreas[0]!.polyline).toBeInstanceOf(RuleAreaPolyline)
  expect(mixed.polylines[0]!.fill).toBeUndefined()
  expect(mixed.globalLabels[0]!.shape).toBe("input")
  expect(mixed.netclassFlags[0]!.shape).toBe("round")
})
