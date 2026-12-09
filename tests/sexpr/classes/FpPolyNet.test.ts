import { FpPoly, FpPolyNet, SxClass } from "lib/sexpr"
import { expect, test } from "bun:test"

test("fp_poly net child parses and serializes", () => {
  const [poly] = SxClass.parse(`
    (fp_poly
      (pts (xy 1.522694 -1.08764) (xy 1.616957 -1.08764) (xy 1.711219 -1.0))
      (stroke (width 0) (type solid))
      (fill yes)
      (layer "F.SilkS")
      (net 110)
      (uuid "6a2f0b8e-58d4-4c8b-9a73-0c3a3d1f6e21")
    )
  `)

  expect(poly).toBeInstanceOf(FpPoly)
  const fpPoly = poly as FpPoly
  expect(fpPoly.net).toBeInstanceOf(FpPolyNet)
  expect(fpPoly.net?.id).toBe(110)
  expect(fpPoly.getString()).toContain("(net 110)")
})
