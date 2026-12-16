import { expect, test } from "bun:test"
import { LegacyNetClass, parseKicadPcb } from "lib/sexpr"

test("pre-v6 PCB metadata and net rules survive serialization", () => {
  const pcb = parseKicadPcb(`(kicad_pcb (version 20171130) (host pcbnew "5.1.0")
  (general (thickness 1.6) (drawings 1) (tracks 2) (zones 1) (modules 1) (nets 2))
  (page A4)
  (net_class "Power rails" "wide copper"
    (clearance 0.3) (trace_width 0.5) (via_dia 0.6) (via_drill 0.3)
    (uvia_dia 0.25) (uvia_drill 0.1) (add_net VCC) (add_net "VCC 2")))`)
  const roundTrip = parseKicadPcb(pcb.getString())
  expect(roundTrip.paper?.size).toBe("A4")
  expect(roundTrip.getString()).toContain('(host pcbnew "5.1.0")')
  expect(roundTrip.getString()).toContain("(drawings 1)")
  const rules = roundTrip.otherChildren.find((c) => c instanceof LegacyNetClass)
  expect(rules?.name).toBe("Power rails")
  expect(rules?.nets.map((n) => n.value)).toEqual(["VCC", "VCC 2"])
  expect(rules?.rules).toHaveLength(6)
})

test("legacy model positions, track flags, zone fills and dimensions retain their geometry", () => {
  const pcb = parseKicadPcb(`(kicad_pcb
   (module "Test:Header" (layer F.Cu) (at 10 20) (model "pin.wrl" (at (xyz 1 -0.5 0))))
   (segment (start 1 1) (end 2 1) (width 0.25) (layer F.Cu) (net 1) (status 10))
   (via (at 2 1) (size 0.6) (drill 0.3) (layers F.Cu B.Cu) (net 1) (status 20))
   (zone (layer F.Cu) (fill yes (arc_segments 16)))
   (dimension 2 (width 0.2) (layer Dwgs.User)
     (feature1 (pts (xy 1 1) (xy 1 3)))
     (feature2 (pts (xy 3 1) (xy 3 3)))
     (crossbar (pts (xy 1 2) (xy 3 2)))
     (arrow1a (pts (xy 1 2) (xy 1.5 2.1)))))`)
  const roundTrip = parseKicadPcb(pcb.getString())
  expect(roundTrip.footprints[0]?.models[0]?.offset).toEqual({
    x: 25.4,
    y: -12.7,
    z: 0,
  })
  expect(roundTrip.segments[0]?.status?.value).toBe("10")
  expect(roundTrip.vias[0]?.status?.value).toBe("20")
  expect(roundTrip.getString()).toContain("(arc_segments 16)")
  expect(roundTrip.getString()).toContain("(dimension 2\n")
  expect(roundTrip.getString()).toContain("(arrow1a")
})

test("malformed legacy fields do not bypass validation", () => {
  for (const child of [
    "(page (unknown))",
    "(via (status 10) (status 20))",
    "(general (tracks foo))",
    '(net_class Default "" (layer F.Cu))',
    "(dimension 2 (layer F.Cu))",
    "(segment (status 10 20))",
    "(zone (fill yes (arc_segments 1 2)))",
  ]) {
    expect(() => parseKicadPcb(`(kicad_pcb ${child})`)).toThrow()
  }
})
