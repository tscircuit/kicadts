import { expect, test } from "bun:test"
import { Bus, BusEntry, SxClass } from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

function parse(source: string): SxClass {
  const [primitive] = parseToPrimitiveSExpr(source)
  return SxClass.parsePrimitiveSexpr(primitive!, {
    parentToken: "kicad_sch",
  }) as SxClass
}

test.failing("bus primitives accept singleton fields and preserve their values", () => {
  for (const width of [2.54, -2.54]) {
    const uuid =
      width > 0
        ? "11111111-1111-4111-8111-111111111111"
        : "22222222-2222-4222-8222-222222222222"
    const source = `(bus_entry (at 10 20) (size ${width} 2.54) (stroke (width 0.2) (type dash)) (uuid "${uuid}"))`
    const entry = parse(source) as BusEntry
    expect(entry).toBeInstanceOf(BusEntry)
    expect(entry.at).toMatchObject({ x: 10, y: 20 })
    expect(entry.size).toEqual({ x: width, y: 2.54 })
    expect(entry.stroke?.width).toBe(0.2)
    expect(entry.stroke?.type).toBe("dash")
    expect(entry.uuid?.value).toBe(uuid)
    expect(parseToPrimitiveSExpr(entry.getString())).toEqual(
      parseToPrimitiveSExpr(source),
    )
  }
  const source =
    '(bus (pts (xy 1 2) (xy 3 4)) (stroke (width 0.3) (type default)) (uuid "33333333-3333-4333-8333-333333333333"))'
  const bus = parse(source) as Bus
  expect(bus).toBeInstanceOf(Bus)
  expect(bus.points?.points).toEqual([
    expect.objectContaining({ x: 1, y: 2 }),
    expect.objectContaining({ x: 3, y: 4 }),
  ])
  expect(bus.stroke?.width).toBe(0.3)
  expect(bus.uuid?.value).toBe("33333333-3333-4333-8333-333333333333")
  expect(parseToPrimitiveSExpr(bus.getString())).toEqual(
    parseToPrimitiveSExpr(source),
  )
})

test("bus primitives continue to reject genuinely repeated singleton fields", () => {
  const cases = {
    bus_entry: [
      "(at 1 2)",
      "(size -2.54 2.54)",
      "(stroke (width 0) (type default))",
      '(uuid "entry")',
    ],
    bus: [
      "(pts (xy 1 2) (xy 3 4))",
      "(stroke (width 0) (type default))",
      '(uuid "bus")',
    ],
  }
  for (const [parent, fields] of Object.entries(cases)) {
    for (const field of fields) {
      const [expression] = parseToPrimitiveSExpr(field)
      if (!Array.isArray(expression))
        throw new Error("Expected field expression")
      const token = expression[0]
      expect(() => parse(`(${parent} ${field} ${field})`)).toThrow(
        `${parent} does not support repeated child tokens: ${token}`,
      )
    }
  }
  expect(() => parse('(bus_entry (size "invalid" 2.54))')).toThrow(
    "bus_entry size expects two numeric arguments",
  )
})
