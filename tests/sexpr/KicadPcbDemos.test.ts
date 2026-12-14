import { expect, test } from "bun:test"
import { KicadPcb, SxClass } from "lib/sexpr"
import { parseToPrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"
import type { PrimitiveSExpr } from "lib/sexpr/parseToPrimitiveSExpr"

import { expectEqualPrimitiveSExpr } from "../fixtures/expectEqualPrimitiveSExpr"

const numericLike = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

const normalizePrimitive = (value: PrimitiveSExpr): PrimitiveSExpr => {
  if (Array.isArray(value)) {
    return value.map((item) => normalizePrimitive(item))
  }
  if (typeof value === "string" && numericLike.test(value)) {
    const parsed = Number(value)
    if (!Number.isNaN(parsed)) {
      return parsed
    }
  }
  return value
}

const demoPcbPaths = [
  "kicad-demos/demos/flat_hierarchy/flat_hierarchy.kicad_pcb",
  "kicad-demos/demos/custom_pads_test/custom_pads_test.kicad_pcb",
]

test.skip("kicad_pcb round-trips selected KiCad demo boards", async () => {
  for (const path of demoPcbPaths) {
    const original = await Bun.file(path).text()
    const classes = SxClass.parse(original)

    expect(classes).toHaveLength(1)
    expect(classes[0]).toBeInstanceOf(KicadPcb)

    const roundTrip = classes.map((instance) => instance.getString()).join("\n")

    const originalPrimitive = parseToPrimitiveSExpr(original).map((form) =>
      normalizePrimitive(form),
    )

    const roundTripPrimitive = parseToPrimitiveSExpr(roundTrip).map((form) =>
      normalizePrimitive(form),
    )

    expectEqualPrimitiveSExpr(roundTripPrimitive, originalPrimitive, { path })
  }
})

const demoPcbPaths2 = [
  "kicad-demos/demos/pic_programmer/pic_programmer.kicad_pcb",
]

test.skip("pic_programmer.kicad_pcb round-trip", async () => {
  for (const path of demoPcbPaths2) {
    const original = await Bun.file(path).text()
    const classes = SxClass.parse(original)

    expect(classes).toHaveLength(1)
    expect(classes[0]).toBeInstanceOf(KicadPcb)

    const roundTrip = classes.map((instance) => instance.getString()).join("\n")

    const originalPrimitive = parseToPrimitiveSExpr(original).map((form) =>
      normalizePrimitive(form),
    )

    const roundTripPrimitive = parseToPrimitiveSExpr(roundTrip).map((form) =>
      normalizePrimitive(form),
    )

    expectEqualPrimitiveSExpr(roundTripPrimitive, originalPrimitive, { path })
  }
})

test("constraint demo preserves all members in order through two write cycles", async () => {
  const path = "kicad-demos/demos/constraints/constraints.kicad_pcb"
  const original = await Bun.file(path).text()
  const constraints = (source: string) => {
    const [root] = parseToPrimitiveSExpr(source)
    if (!Array.isArray(root)) throw new Error("expected a board")
    return root.filter(
      (child) => Array.isArray(child) && child[0] === "constraint",
    )
  }
  const expected = constraints(original)
  expect(expected.length).toBeGreaterThan(0)
  let source = original
  for (let i = 0; i < 2; i++) {
    const [pcb] = SxClass.parse(source)
    if (!(pcb instanceof KicadPcb)) throw new Error("expected a KicadPcb")
    expect(pcb.constraints).toHaveLength(expected.length)
    source = pcb.getString()
    expect(constraints(source)).toEqual(expected)
  }
  expectEqualPrimitiveSExpr(
    parseToPrimitiveSExpr(source).map(normalizePrimitive),
    parseToPrimitiveSExpr(original).map(normalizePrimitive),
    { path },
  )
})
