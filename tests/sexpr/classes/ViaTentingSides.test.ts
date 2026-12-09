import { expect, test } from "bun:test"
import { SxClass, Via } from "lib/sexpr"

test("via tenting with KiCad 9 per-side values parses and serializes", () => {
  const [via] = SxClass.parse(`
    (via
      (at 101.6 76.2)
      (size 0.6)
      (drill 0.3)
      (layers "F.Cu" "B.Cu")
      (tenting
        (front none)
        (back yes)
      )
      (net 1)
      (uuid "0a3e5d2c-4b4f-4f0e-9c55-2f0a6f2b8c11")
    )
  `)

  const tenting = (via as Via).tenting
  expect(tenting?.front).toBe("none")
  expect(tenting?.back).toBe("yes")
  expect((via as Via).getString()).toContain(
    "(tenting (front none) (back yes))",
  )
})
