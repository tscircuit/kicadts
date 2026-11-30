import { expect, test } from "bun:test"
import { parseKicadSch, type KicadSch, type SxClass } from "lib/sexpr"
import {
  parseToPrimitiveSExpr,
  type PrimitiveSExpr,
} from "lib/sexpr/parseToPrimitiveSExpr"
import { expectEqualPrimitiveSExpr } from "../../fixtures/expectEqualPrimitiveSExpr"

type Expression = PrimitiveSExpr[]
type ClockSchematic = KicadSch & {
  hierarchicalLabels: Array<
    SxClass & { value: string; shape: string; fieldsAutoplaced: boolean }
  >
}

// Source: https://github.com/greatscottgadgets/cynthion-hardware/blob/babfb2332e1cb94ea850381e27483d200ad8a1c9/clock_misc.kicad_sch
async function originalClock() {
  const source = await Bun.file(
    new URL("../../assets/cynthion/clock_misc.kicad_sch", import.meta.url),
  ).text()
  const [root] = parseToPrimitiveSExpr(source)
  if (!Array.isArray(root)) throw new Error("Expected schematic expression")
  return {
    source,
    children: root
      .slice(1)
      .filter((item): item is Expression => Array.isArray(item)),
  }
}

function child(expression: Expression, token: string): Expression {
  const result = expression.find(
    (item) => Array.isArray(item) && item[0] === token,
  )
  if (!Array.isArray(result)) throw new Error(`Missing ${token}`)
  return result
}

function connectedWire(wires: Expression[]): Expression {
  const result = wires.find((wire) =>
    child(wire, "pts").some(
      (point) =>
        Array.isArray(point) && point[1] === 93.98 && point[2] === 64.77,
    ),
  )
  if (!result) throw new Error("Missing CLOCK_60MHZ wire")
  return result
}

const escapeXml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")

// Focus on the hierarchical port and its original wire attachment, not a full
// schematic renderer. The source and serialized parser output share this view.
function renderPort(label?: Expression, wire?: Expression, error?: string) {
  const elements: string[] = []
  if (label && wire) {
    const [, x, y, angle] = child(label, "at") as [
      string,
      number,
      number,
      number,
    ]
    const point = (x: number, y: number) => [
      Number((120 + (x - 90) * 30).toFixed(4)),
      Number((130 + (y - 64.77) * 30).toFixed(4)),
    ]
    const [anchorX, anchorY] = point(x, y)
    const d = child(wire, "pts")
      .slice(1)
      .map((raw, index) => {
        const [, px, py] = raw as [string, number, number]
        return `${index ? "L" : "M"} ${point(px, py).join(" ")}`
      })
      .join(" ")
    elements.push(
      `  <path d="${d}" fill="none" stroke="#18794e" stroke-width="3"/>`,
    )
    elements.push(
      `  <circle cx="${anchorX}" cy="${anchorY}" r="5" fill="white" stroke="#1f6feb" stroke-width="2"/>`,
    )
    elements.push(
      `  <text x="${anchorX! + 14}" y="${anchorY! + 7}" font-size="22">${escapeXml(String(label[1]))}</text>`,
    )
    elements.push(
      `  <text x="24" y="215" font-size="16">shape=${child(label, "shape")[1]}; at=(${x}, ${y}); angle=${angle}</text>`,
    )
  } else {
    elements.push(
      `  <text x="24" y="130" font-size="16" fill="#b42318">${escapeXml(error ?? "Missing hierarchical port")}</text>`,
    )
  }
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="260" viewBox="0 0 1000 260">',
    '  <rect width="1000" height="260" fill="white"/>',
    '  <g font-family="monospace" fill="#182230">',
    '  <text x="24" y="32" font-size="22">Cynthion clock sheet: hierarchical port</text>',
    `  <text x="24" y="60" font-size="16">${error ? "Import failed" : "CLOCK_60MHZ and its original wire attachment"}</text>`,
    ...elements,
    "  </g>",
    "</svg>",
    "",
  ].join("\n")
}

async function matchSvgSnapshot(name: string, svg: string) {
  const path = new URL(`./__snapshots__/${name}.snap.svg`, import.meta.url)
  const file = Bun.file(path)
  if (!(await file.exists()) || process.env.BUN_UPDATE_SNAPSHOTS) {
    await Bun.write(path, svg)
    return
  }
  expect(svg).toBe(await Bun.file(path).text())
}

test("Cynthion clock fixture contains an output port attached to its clock wire", async () => {
  const { children } = await originalClock()
  const labels = children.filter((item) => item[0] === "hierarchical_label")
  expect(labels).toHaveLength(1)
  expect(labels[0]).toEqual([
    "hierarchical_label",
    "CLOCK_60MHZ",
    ["shape", "output"],
    ["at", 93.98, 64.77, 0],
    ["fields_autoplaced"],
    ["effects", ["font", ["size", 1.27, 1.27]], ["justify", "left"]],
    ["uuid", "a940119a-ef22-45bd-bd79-22ab2753425f"],
  ])
  const wires = children.filter((item) => item[0] === "wire")
  expect(wires).toHaveLength(31)
  expect(children.filter((item) => item[0] === "symbol")).toHaveLength(24)
  await matchSvgSnapshot(
    "cynthion-clock-source",
    renderPort(labels[0], connectedWire(wires)),
  )
})

test.failing("the complete Cynthion clock sheet preserves its hierarchical port on round-trip", async () => {
  const { source, children } = await originalClock()
  let schematic: ClockSchematic | undefined
  let failure: unknown
  try {
    schematic = parseKicadSch(source) as ClockSchematic
  } catch (error) {
    failure = error
  }
  const label = schematic?.hierarchicalLabels[0]
  const [serializedLabel] = label
    ? parseToPrimitiveSExpr(label.getString())
    : []
  const wires =
    schematic?.wires.map(
      (wire) => parseToPrimitiveSExpr(wire.getString())[0] as Expression,
    ) ?? []
  await matchSvgSnapshot(
    "cynthion-clock-roundtrip",
    renderPort(
      Array.isArray(serializedLabel) ? serializedLabel : undefined,
      schematic ? connectedWire(wires) : undefined,
      failure instanceof Error ? failure.message : undefined,
    ),
  )
  expect(failure).toBeUndefined()
  expect(schematic!.symbols).toHaveLength(24)
  expect(schematic!.wires).toHaveLength(31)
  expect(schematic!.hierarchicalLabels).toHaveLength(1)
  expect(label!.value).toBe("CLOCK_60MHZ")
  expect(label!.shape).toBe("output")
  expect(label!.fieldsAutoplaced).toBe(true)
  expectEqualPrimitiveSExpr(
    serializedLabel!,
    children.find((item) => item[0] === "hierarchical_label")!,
  )
  expectEqualPrimitiveSExpr(
    wires,
    children.filter((item) => item[0] === "wire"),
  )
  expect(parseKicadSch(schematic!.getString()).getString()).toBe(
    schematic!.getString(),
  )
})
