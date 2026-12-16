import { expect, test } from "bun:test"
import { GrTextBox, PcbTable, parseKicadPcb } from "lib/sexpr"

function roundTrip(children: string) {
  const pcb = parseKicadPcb(`(kicad_pcb ${children})`)
  const copy = parseKicadPcb(pcb.getString())
  expect(copy.getString()).toBe(pcb.getString())
  return copy
}

test("both lock syntaxes and solid circle fill survive serialization", () => {
  const pcb = roundTrip(`
    (gr_rect locked (start 1 2) (end 20 12) (layer "Edge.Cuts"))
    (gr_poly (pts (xy 0 0) (xy 4 0) (xy 4 4)) (locked yes) (layer "F.SilkS"))
    (gr_circle (center 5 5) (end 6 5) (layer "F.SilkS") (fill solid))
  `)
  expect(pcb.graphicRects[0]?.locked).toBe(true)
  expect(pcb.graphicPolys[0]?.locked).toBe(true)
  expect(pcb.graphicCircles[0]?.fill?.filled).toBe(true)
  expect(() =>
    parseKicadPcb(
      '(kicad_pcb (gr_rect locked (locked no) (start 0 0) (end 4 4) (layer "F.Cu")))',
    ),
  ).toThrow(/repeated/)
})

test("footprint stackups and property and graphic text caches preserve contours", () => {
  const cache =
    '(render_cache "A" 0 (polygon (pts (xy 0 0) (xy 4 0) (xy 4 4)) (pts (xy 1 1) (xy 3 1) (xy 3 3))))'
  const pcb = roundTrip(`
    (footprint "Demo" (layer "F.Cu")
      (property "Reference" "A" ${cache})
      (stackup (layer "F.Cu") (layer "B.Cu")))
    (gr_text "A" (at 1 2) (layer "F.SilkS") (effects (font (size 1 1))) ${cache})
  `)
  const fp = pcb.footprints[0]!
  expect(fp.stackup?.layers.map((l) => l.name)).toEqual(["F.Cu", "B.Cu"])
  expect(fp.properties[0]?.renderCache?.elements[0]?.contours).toHaveLength(2)
  expect(
    pcb.graphicTexts[0]?.renderCaches[0]?.polygons[0]?.contours,
  ).toHaveLength(2)
})

test("board text boxes retain their style and PCB table cells retain their bounds", () => {
  const pcb = roundTrip(`
    (gr_text_box "Note" (start 1 2) (end 4 6) (margins 1 2 3 4)
      (layer "Dwgs.User") (border yes) (knockout no))
    (table (column_count 1) (layer "Dwgs.User")
      (cells (table_cell "A" (start 1 3) (end 5 7) (layer "Dwgs.User"))))
  `)
  const box = pcb.otherChildren.find((c) => c instanceof GrTextBox)
  expect(box?.text).toBe("Note")
  expect(box?.margins?.right).toBe(3)
  expect(box?.border).toBe(true)
  expect(box?.knockout).toBe(false)
  const table = pcb.otherChildren.find((c) => c instanceof PcbTable)
  expect(table?.layer?.names).toEqual(["Dwgs.User"])
  expect(table?.cells[0]?.start?.x).toBe(1)
  expect(table?.cells[0]?.end?.y).toBe(7)
  expect(table?.cells[0]?.layer?.names).toEqual(["Dwgs.User"])
})
