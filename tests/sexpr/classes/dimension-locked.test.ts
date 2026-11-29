import { expect, test } from "bun:test"
import { Dimension, parseKicadPcb } from "lib/sexpr"

test("parses legacy bare locked flag and exposes dimension child accessors", () => {
  const pcb = parseKicadPcb(`
    (kicad_pcb
      (version 20221018)
      (generator pcbnew)
      (layers
        (0 "F.Cu" signal)
        (40 "Dwgs.User" user)
      )
      (dimension locked (type aligned) (layer "Dwgs.User") (uuid "c3040ab3-51b7-4163-9186-37ee7d9f88a9")
        (pts (xy 10 20) (xy 50 20))
        (height 5)
        (orientation 90)
        (leader_length 2.5)
        (format (prefix "") (suffix "mm") (units 2) (units_format 1) (precision 2))
        (style (thickness 0.15) (arrow_length 1.27) (text_position_mode 0))
      )
    )
  `)

  const dimension = pcb.otherChildren[0] as Dimension
  expect(dimension).toBeInstanceOf(Dimension)
  expect(dimension.locked?.value).toBe(true)
  expect(dimension.type?.value).toBe("aligned")
  expect(dimension.orientation?.value).toBe(90)
  expect(dimension.leaderLength?.value).toBe(2.5)
  expect(dimension.format?.getString()).toContain("(suffix mm)")
  expect(dimension.getString()).toContain("(locked yes)")

  expect(() =>
    parseKicadPcb(`
      (kicad_pcb
        (version 20221018)
        (generator pcbnew)
        (dimension locked (locked yes) (type aligned) (layer "Dwgs.User") (uuid "c3040ab3-51b7-4163-9186-37ee7d9f88a9")
          (pts (xy 10 20) (xy 50 20))
          (style (thickness 0.15) (arrow_length 1.27) (text_position_mode 0))
        )
      )
    `),
  ).toThrow('repeated child token "locked"')
})
