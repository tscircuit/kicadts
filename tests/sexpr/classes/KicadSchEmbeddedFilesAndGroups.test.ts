import { expect, test } from "bun:test"
import { parseKicadSch, parseKicadSym } from "lib/index"

test("parseKicadSch parses and round-trips embedded_files and groups", () => {
  const input = `(kicad_sch
  (version 20250114)
  (generator "eeschema")
  (generator_version "9.0")
  (uuid "11111111-1111-1111-1111-111111111111")
  (paper "A4")
  (lib_symbols)
  (embedded_fonts yes)
  (embedded_files
    (file
      (name "CustomFont.ttf")
      (type font)
      (data "AAAA")
      (checksum "0123456789ABCDEF0123456789ABCDEF")
    )
  )
  (group "PowerStage"
    (uuid "22222222-2222-2222-2222-222222222222")
    (members "33333333-3333-3333-3333-333333333333" "44444444-4444-4444-4444-444444444444")
  )
)`

  const sch = parseKicadSch(input)
  expect(sch.embeddedFonts?.enabled).toBe(true)
  expect(sch.embeddedFiles?.files).toHaveLength(1)
  expect(sch.embeddedFiles?.files[0]?.name).toBe("CustomFont.ttf")
  expect(sch.embeddedFiles?.files[0]?.type).toBe("font")
  expect(sch.groups).toHaveLength(1)
  expect(sch.groups[0]?.name).toBe("PowerStage")
  expect(sch.groups[0]?.members).toEqual([
    "33333333-3333-3333-3333-333333333333",
    "44444444-4444-4444-4444-444444444444",
  ])

  const reparsed = parseKicadSch(sch.getString())
  expect(reparsed.embeddedFiles?.files[0]?.name).toBe("CustomFont.ttf")
  expect(reparsed.groups[0]?.name).toBe("PowerStage")
  expect(reparsed.groups[0]?.members).toEqual([
    "33333333-3333-3333-3333-333333333333",
    "44444444-4444-4444-4444-444444444444",
  ])
})

test("parseKicadSymbolLib parses and round-trips embedded_fonts and embedded_files", () => {
  const input = `(kicad_symbol_lib
  (version 20241209)
  (generator "kicad_symbol_editor")
  (generator_version "9.0")
  (embedded_fonts no)
  (embedded_files
    (file
      (name "datasheet.pdf")
      (type other)
      (data "BBBB")
      (checksum "FEDCBA9876543210FEDCBA9876543210")
    )
  )
)`

  const lib = parseKicadSym(input)
  expect(lib.embeddedFonts?.enabled).toBe(false)
  expect(lib.embeddedFiles?.files).toHaveLength(1)
  expect(lib.embeddedFiles?.files[0]?.name).toBe("datasheet.pdf")

  const reparsed = parseKicadSym(lib.getString())
  expect(reparsed.embeddedFonts?.enabled).toBe(false)
  expect(reparsed.embeddedFiles?.files[0]?.name).toBe("datasheet.pdf")
})
