import { expect, test } from "bun:test"
import { Sheet, SheetProperty, SxClass } from "lib/sexpr"

test("SheetProperty reads and writes a property-level hide", () => {
  // Sheet from KiCad's demos/cm5_minima/CM5_MINIMA_3.kicad_sch (version 20250610)
  const [parsed] = SxClass.parse(`
    (sheet
      (at 77.47 130.175)
      (size 25.4 12.065)
      (uuid "23331233-7b48-43e1-9e62-b93026b1cf98")
      (property "Sheetname" "USB"
        (at 77.47 129.4634 0)
        (effects
          (font
            (size 1.27 1.27)
            (thickness 0.254)
            (bold yes)
          )
          (justify left bottom)
        )
      )
      (property "Sheetfile" "USB.kicad_sch"
        (at 77.47 142.8246 0)
        (hide yes)
        (effects
          (font
            (size 1.27 1.27)
          )
          (justify left top)
        )
      )
    )
  `)

  expect(parsed).toBeInstanceOf(Sheet)
  const [sheetName, sheetFile] = (parsed as Sheet).properties
  expect(sheetName!.hidden).toBeUndefined()
  expect(sheetFile!.hidden).toBe(true)

  expect(sheetFile!.getString()).toMatchInlineSnapshot(`
    "(property "Sheetfile" "USB.kicad_sch"
      (at 77.47 142.8246 0)
      (hide yes)
      (effects
        (font
          (size 1.27 1.27)
        )
        (justify left top)
      )
    )"
  `)
})

test("SheetProperty hidden can be set and cleared", () => {
  const property = new SheetProperty({
    key: "Sheetfile",
    value: "USB.kicad_sch",
    hidden: false,
  })
  expect(property.hidden).toBe(false)
  expect(property.getString()).toBe(
    `(property "Sheetfile" "USB.kicad_sch"\n  (hide no)\n)`,
  )

  property.hidden = true
  expect(property.hidden).toBe(true)
  expect(property.getString()).toBe(
    `(property "Sheetfile" "USB.kicad_sch"\n  (hide yes)\n)`,
  )

  property.hidden = undefined
  expect(property.hidden).toBeUndefined()
  expect(property.getString()).toBe(`(property "Sheetfile" "USB.kicad_sch")`)
})
