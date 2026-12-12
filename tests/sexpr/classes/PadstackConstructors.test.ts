import { expect, test } from "bun:test"
import {
  FootprintPad,
  Layer,
  PadSize,
  Padstack,
  PadstackLayer,
  PadstackOffset,
  PadstackSize,
  PadstackTenting,
  SxClass,
  Via,
} from "lib/sexpr"

test("constructs, edits and removes a padstack without changing the base pad", () => {
  const layer = new PadstackLayer({
    name: "In1.Cu",
    shape: "roundrect",
    size: { width: 1.2, height: 0.8 },
    offset: { x: 0.1, y: -0.2 },
    roundrectRatio: 0.2,
    chamferRatio: 0.1,
    thermalBridgeWidth: 0.12,
    thermalGap: 0.2,
    thermalBridgeAngle: 45,
    zoneConnect: 2,
    clearance: 0.15,
    tenting: new PadstackTenting({ front: "yes", back: "none" }),
  })
  const pad = new FootprintPad({
    number: "3",
    padType: "thru_hole",
    shape: "circle",
    size: [2, 2],
    padstack: new Padstack({ mode: "custom", layers: [layer] }),
  })
  const [parsed] = SxClass.parse(pad.getString())
  const restored = parsed as FootprintPad
  const restoredLayer = restored.padstack!.layers[0]!
  expect(restored.size).toBeInstanceOf(PadSize)
  expect(restored.size?.width).toBe(2)
  expect(restored.shape).toBe("circle")
  expect(restoredLayer.shape).toBe("roundrect")
  expect(restoredLayer.size).toBeInstanceOf(PadstackSize)
  expect(restoredLayer.size?.width).toBe(1.2)
  expect(restoredLayer.offset).toBeInstanceOf(PadstackOffset)
  expect(restoredLayer.offset?.y).toBe(-0.2)
  expect(restoredLayer.roundrectRatio).toBe(0.2)
  expect(restoredLayer.chamferRatio).toBe(0.1)
  expect(restoredLayer.thermalBridgeWidth).toBe(0.12)
  expect(restoredLayer.thermalGap).toBe(0.2)
  expect(restoredLayer.thermalBridgeAngle).toBe(45)
  expect(restoredLayer.zoneConnect).toBe(2)
  expect(restoredLayer.clearance).toBe(0.15)
  expect(restoredLayer.tenting?.front).toBe("yes")
  expect(restoredLayer.tenting?.back).toBe("none")
  restoredLayer.size!.width = 1.6
  restoredLayer.shape = "oval"
  restoredLayer.offset = undefined
  restoredLayer.tenting!.front = "no"
  expect(restored.getString()).toContain("(size 1.6 0.8)")
  expect(restored.getString()).toContain("(shape oval)")
  expect(restored.getString()).not.toContain("(offset")
  expect(restored.getString()).toContain("(front no)")
  restored.padstack = undefined
  expect(restored.getString()).not.toContain("padstack")
})

test("constructs a via padstack with one diameter per layer", () => {
  const via = new Via({
    size: 0.8,
    padstack: new Padstack({
      mode: "front_inner_back",
      layers: [new PadstackLayer({ name: "Inner", size: { width: 0.6 } })],
    }),
  })
  expect(via.getString()).toContain("(size 0.6)")
  const [restored] = SxClass.parse(via.getString())
  expect((restored as Via).padstack?.layers[0]?.size?.height).toBeUndefined()
  via.padstack = undefined
  expect(via.getString()).not.toContain("padstack")
})

test("padstack layer collections are copied at the API boundary", () => {
  const layers = [
    new PadstackLayer({ name: "F.Cu", size: { width: 1, height: 1 } }),
  ]
  const stack = new Padstack({ mode: "custom", layers })
  layers.length = 0
  expect(stack.layers).toHaveLength(1)
  stack.layers.length = 0
  expect(stack.layers).toHaveLength(1)
  stack.layers = []
  expect(stack.layers).toHaveLength(0)
})

test("ordinary layer, size and drill offset registrations remain independent", () => {
  expect(SxClass.parse(`(layer "F.Cu")`)[0]).toBeInstanceOf(Layer)
  const [pad] = SxClass.parse(
    `(pad "1" thru_hole circle (size 2 1) (drill 0.8 (offset 0.1 -0.2)))`,
  )
  expect((pad as FootprintPad).size).toBeInstanceOf(PadSize)
  expect((pad as FootprintPad).drill?.offset?.y).toBe(-0.2)
})

test("editing a stack cannot silently produce an invalid parent size or Inner mode", () => {
  const layer = new PadstackLayer({
    name: "Inner",
    size: { width: 1, height: 1 },
  })
  const stack = new Padstack({ mode: "front_inner_back", layers: [layer] })
  const pad = new FootprintPad({
    number: "1",
    padType: "thru_hole",
    shape: "circle",
    padstack: stack,
  })
  stack.mode = "custom"
  expect(() => pad.getString()).toThrow()
  stack.mode = "front_inner_back"
  layer.size!.height = undefined
  expect(() => pad.getString()).toThrow()
})

test("legacy per-layer tenting retains each specified face", () => {
  for (const [source, front, back] of [
    ["front back", "yes", "yes"],
    ["front", "yes", undefined],
    ["none", undefined, undefined],
    ["front none back", undefined, "yes"],
  ] as const) {
    const [parsed] = SxClass.parse(
      `(padstack (mode custom) (layer "F.Cu" (tenting ${source})))`,
    )
    const stack = parsed as Padstack
    expect(stack.layers[0]?.tenting?.front).toBe(front)
    expect(stack.layers[0]?.tenting?.back).toBe(back)
    expect(SxClass.parse(stack.getString())[0]!.getString()).toBe(
      stack.getString(),
    )
  }
})
