import { expect, test } from "bun:test"
import {
  KicadPcb,
  Footprint,
  PcbConstraint,
  PcbConstraintMember,
  parseKicadMod,
  parseKicadPcb,
} from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

// Reduced from the structure used by demos/constraints/constraints.kicad_pcb.
// References can name the same item twice, or survive removal of the item.
const first = "10000000-0000-4000-8000-000000000001"
const second = "20000000-0000-4000-8000-000000000002"
const arc = `(constraint (type arc_angle) (uuid "${first}")
  (members (member "${second}" whole)) (value 180))`
const pair = `(constraint (type coincident) (uuid "${second}")
  (members (member "${first}" end) (member "${first}" start)))`

test("board constraints retain ordered references and optional values", () => {
  const source = `(kicad_pcb ${arc} ${pair})`
  const board = parseKicadPcb(source)
  expect(board.constraints).toHaveLength(2)
  expect(board.constraints[0]!.type).toBe("arc_angle")
  expect(board.constraints[0]!.value).toBe(180)
  expect(board.constraints[1]!.value).toBeUndefined()
  expect(board.constraints[1]!.members.map((m) => m.anchor)).toEqual([
    "end",
    "start",
  ])
  expect(parseToPrimitiveSExpr(board.getString())).toEqual(
    parseToPrimitiveSExpr(source),
  )
})

test("standalone and nested footprints own their own constraints", () => {
  const mod = `(footprint "Sample" (layer "F.Cu") ${pair})`
  const footprint = parseKicadMod(mod)
  expect(footprint.constraints[0]!.uuid?.value).toBe(second)
  const board = parseKicadPcb(`(kicad_pcb ${arc} ${mod})`)
  expect(board.constraints).toHaveLength(1)
  const copy = parseKicadPcb(board.getString())
  expect(copy.constraints[0]!.uuid?.value).toBe(first)
  expect(copy.footprints[0]!.constraints[0]!.members[1]!.anchor).toBe("start")
})

test("zero values, optional vertex indices and non-driving constraints survive edits", () => {
  const rule = new PcbConstraint({
    type: "fixed_length",
    uuid: first,
    members: [
      new PcbConstraintMember({ uuid: second, anchor: "vertex", index: 0 }),
      { uuid: second, anchor: "vertex" },
    ],
    value: 0,
    driving: false,
  })
  const footprint = new Footprint({
    libraryLink: "Test",
    layer: "F.Cu",
    constraints: [rule],
  })
  const board = new KicadPcb({ footprints: [footprint] })
  const written = board.getString()
  expect(written).toContain(`(member "${second}" vertex 0)`)
  expect(written).toContain(`(member "${second}" vertex)`)
  const copy = parseKicadPcb(written)
  const edited = copy.footprints[0]!.constraints[0]!
  expect(edited.value).toBe(0)
  expect(edited.driving).toBe(false)
  expect(edited.members[0]!.index).toBe(0)
  expect(edited.members[1]!.index).toBeUndefined()
  edited.members[1]!.index = 3
  edited.value = 2.125
  edited.driving = undefined
  const next = parseKicadPcb(copy.getString()).footprints[0]!.constraints[0]!
  expect(next.members[1]!.index).toBe(3)
  expect(next.value).toBe(2.125)
  expect(next.driving).toBeUndefined()
  expect(rule.members[1]!.index).toBeUndefined()
})

test("mixed groups and constraints keep separate members grammars", () => {
  const pcb = parseKicadPcb(`(kicad_pcb
    (group "pair" (uuid "${second}") (members "${first}"))
    (constraint (value 0.5) (driving yes)
      (members (member "${first}" radius)) (type fixed_radius)))`)
  expect(pcb.constraints[0]!.members[0]!.anchor).toBe("radius")
  expect(pcb.constraints[0]!.value).toBe(0.5)
  expect(pcb.constraints[0]!.driving).toBe(true)
  expect(pcb.getString()).toContain(`(members "${first}")`)
  expect(parseKicadPcb(pcb.getString()).getString()).toEqual(pcb.getString())
})

test("malformed constraints cannot be serialized as a different relation", () => {
  const type = "(type horizontal)"
  const members = `(members (member "${first}" start))`
  for (const child of [
    members,
    type,
    `${type} (members)`,
    `${type} ${members} ${members}`,
    `${type} ${type} ${members}`,
    `${type} (members "${first}")`,
    `${type} (members (member "${first}" vertex 1.5))`,
    `${type} (members (member "${first}" vertex 1 2))`,
    `${type} (members (member "${first}" end 0))`,
    `${type} (members (member "${first}" missing))`,
    `${type} ${members} (value 1e999)`,
    `${type} ${members} (value 1 2)`,
    `${type} ${members} (driving maybe)`,
    `${type} ${members} (width 2)`,
  ]) {
    expect(() => parseKicadPcb(`(kicad_pcb (constraint ${child}))`)).toThrow()
  }
  const vertex = new PcbConstraintMember({
    uuid: first,
    anchor: "vertex",
    index: 0,
  })
  vertex.anchor = "mid"
  expect(() => vertex.getString()).toThrow(/vertex/)
})
