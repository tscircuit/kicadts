import { expect, test } from "bun:test"
import { Property, SxClass } from "lib/sexpr"

test("footprint property with a KiCad 7 tstamp parses and serializes", () => {
  const [property] = SxClass.parse(`
    (property "Reference" "J1" (at 4.33 -4.56 0) (layer "F.SilkS") (tstamp 0c00ba27-d563-4fc2-96b6-5f3b2e948ea4)
      (effects (font (size 1 1) (thickness 0.15)))
    )
  `)

  expect(property).toBeInstanceOf(Property)
  const prop = property as Property
  expect(prop.tstamp?.value).toBe("0c00ba27-d563-4fc2-96b6-5f3b2e948ea4")
  expect(prop.getString()).toContain(
    "(tstamp 0c00ba27-d563-4fc2-96b6-5f3b2e948ea4)",
  )
})

test("footprint property with a KiCad 7 bare hide flag parses as hidden", () => {
  const [property] = SxClass.parse(`
    (property "Datasheet" "" (at 0 0 0 unlocked) (layer "F.Fab") hide (tstamp 45bc5e42-5e2f-474a-a285-a6a811642141)
      (effects (font (size 1.27 1.27)))
    )
  `)

  const prop = property as Property
  expect(prop.hidden).toBe(true)
  expect(prop.getString()).toContain("(hide yes)")
})
