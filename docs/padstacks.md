# Per-layer padstacks

KiCad pads and vias can override copper geometry on individual layers. The
parser preserves these `padstack` blocks on `FootprintPad.padstack` and
`Via.padstack`. Ordinary pads and vias without a block keep their existing API
and serialization.

```ts
import { FootprintPad, Padstack, PadstackLayer, Via } from "kicadts"

const pad = new FootprintPad({
  number: "1",
  padType: "thru_hole",
  shape: "circle",
  size: [2, 2],
  padstack: new Padstack({
    mode: "custom",
    layers: [
      new PadstackLayer({
        name: "In1.Cu",
        shape: "oval",
        size: { width: 1.5, height: 1 },
        offset: { x: 0.1, y: 0 },
      }),
    ],
  }),
})

const via = new Via({
  size: 0.8,
  padstack: new Padstack({
    mode: "front_inner_back",
    layers: [new PadstackLayer({ name: "Inner", size: { width: 0.6 } })],
  }),
})
```

Dimensions are in millimeters. Pad sizes have both `width` and `height`. A via
layer has one diameter, represented by `width` with `height` omitted. The
serializer retains this distinction. `Inner` names the shared inner-layer
geometry in `front_inner_back` mode. `custom` uses individual copper-layer
names. Normal pads do not need a padstack block.

Layer properties include shape, size, offset, rectangle delta, round-rectangle
and chamfer options, thermal relief, zone connection, clearance, tenting,
custom-shape options, and the library's supported custom primitives. Tenting
retains `yes`, `no`, and `none` per face. The parser converts legacy lists of
tented faces to the per-face form and rejects unknown geometry.

The base `pad.shape` and `pad.size` remain separate from per-layer overrides.
Consumers inspecting geometry should read `pad.padstack.layers` when present.
You can edit layer objects directly. The API copies the `layers` array on
assignment and retrieval, so replace it to add or remove a layer. Assign `undefined` to
`pad.padstack` or `via.padstack` to remove the block. Serialization validates
the parent-specific geometry after edits.

The grammar follows KiCad's [padstack parser](https://github.com/KiCad/kicad-source-mirror/blob/10.0.8/pcbnew/pcb_io/kicad_sexpr/pcb_io_kicad_sexpr_parser.cpp#L6724)
and [via padstack parser](https://github.com/KiCad/kicad-source-mirror/blob/10.0.8/pcbnew/pcb_io/kicad_sexpr/pcb_io_kicad_sexpr_parser.cpp#L7883).
