import { expect, test } from "bun:test"
import { Bus, BusEntry, KicadSch, parseKicadSch } from "lib/sexpr"
import {
  parseToPrimitiveSExpr,
  type PrimitiveSExpr,
} from "lib/sexpr/parseToPrimitiveSExpr"

type Expression = PrimitiveSExpr[]
type BusSchematic = KicadSch & { buses: Bus[]; busEntries: BusEntry[] }

// Source: https://github.com/OLIMEX/ESP32-POE/blob/deb38a377d50eadb04ddc7118a17a5ae58b1ee53/HARDWARE/ESP32-PoE-hardware-revision-M2/ESP32-PoE_Rev_M2.kicad_sch
async function originalBusGeometry() {
  const source = await Bun.file(
    new URL(
      "../../assets/olimex-esp32-poe/ESP32-PoE_Rev_M2.kicad_sch",
      import.meta.url,
    ),
  ).text()
  const [root] = parseToPrimitiveSExpr(source)
  if (!Array.isArray(root)) throw new Error("Expected schematic expression")
  return root.filter(
    (child): child is Expression =>
      Array.isArray(child) && ["bus", "bus_entry"].includes(String(child[0])),
  )
}

function child(expression: Expression, token: string): Expression {
  const result = expression.find(
    (item) => Array.isArray(item) && item[0] === token,
  )
  if (!Array.isArray(result)) throw new Error(`Missing ${token}`)
  return result
}

// A focused geometry snapshot, not a replacement for KiCad's schematic renderer.
// Both the source primitives and the parser's round-trip output use this view.
function renderGeometry(expressions: Expression[], error?: string): string {
  const number = (value: number) => Number(value.toFixed(4))
  const paths: string[] = []
  const points: Array<[number, number]> = []
  for (const expression of expressions) {
    let vertices: Array<[number, number]>
    if (expression[0] === "bus_entry") {
      const [, x, y] = child(expression, "at") as [string, number, number]
      const [, dx, dy] = child(expression, "size") as [string, number, number]
      vertices = [
        [x, y],
        [x + dx, y + dy],
      ]
    } else {
      vertices = child(expression, "pts")
        .slice(1)
        .map((point) => {
          const [, x, y] = point as [string, number, number]
          return [x, y]
        })
    }
    points.push(...vertices)
    const d = vertices
      .map(([x, y], index) => `${index ? "L" : "M"} ${number(x)} ${number(y)}`)
      .join(" ")
    paths.push(
      `    <path d="${d}" stroke-width="${expression[0] === "bus" ? 0.6 : 0.3}"/>`,
    )
  }
  const minX = Math.min(...points.map(([x]) => x)) - 5
  const minY = Math.min(...points.map(([, y]) => y)) - 5
  const width = Math.max(...points.map(([x]) => x)) - minX + 5
  const height = Math.max(...points.map(([, y]) => y)) - minY + 5
  const content = error
    ? `  <text x="24" y="130" fill="#b42318" font-size="16">${error.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</text>`
    : [
        `  <svg x="20" y="80" width="1060" height="600" viewBox="${number(minX)} ${number(minY)} ${number(width)} ${number(height)}">`,
        `    <g fill="none" stroke="#1f6feb" stroke-linecap="round" stroke-linejoin="round">`,
        ...paths,
        "    </g>",
        "  </svg>",
      ].join("\n")
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="700" viewBox="0 0 1100 700">',
    '  <rect width="1100" height="700" fill="white"/>',
    '  <g font-family="monospace" fill="#182230">',
    '  <text x="24" y="32" font-size="22">OLIMEX ESP32-PoE Rev M2: bus geometry</text>',
    `  <text x="24" y="60" font-size="16">${error ? "Import failed" : "44 bus entries / 50 bus segments"}</text>`,
    content,
    "  </g>",
    "</svg>",
    "",
  ].join("\n")
}

async function matchSvgSnapshot(name: string, svg: string) {
  const path = new URL(`./__snapshots__/${name}.snap.svg`, import.meta.url)
  const file = Bun.file(path)
  if (
    !(await file.exists()) ||
    process.argv.includes("-u") ||
    process.argv.includes("--update-snapshots") ||
    process.env.BUN_UPDATE_SNAPSHOTS
  ) {
    await Bun.write(path, svg)
    return
  }
  expect(svg).toBe(await Bun.file(path).text())
}

test("Olimex fixture retains all original buses and entry directions", async () => {
  const geometry = await originalBusGeometry()
  expect(geometry.filter((item) => item[0] === "bus_entry")).toHaveLength(44)
  expect(geometry.filter((item) => item[0] === "bus")).toHaveLength(50)
  const entryWidths = geometry
    .filter((item) => item[0] === "bus_entry")
    .map((item) => child(item, "size")[1])
  expect(entryWidths).toContain(2.54)
  expect(entryWidths).toContain(-2.54)
  await matchSvgSnapshot("olimex-buses-source", renderGeometry(geometry))
})

test.failing("Olimex buses and bus entries parse and round-trip without geometry loss", async () => {
  const geometry = await originalBusGeometry()
  let schematic: BusSchematic | undefined
  let failure: unknown
  try {
    // Preserve the original bus expressions verbatim while isolating unrelated
    // label-property and image features from this parser regression.
    schematic = KicadSch.fromSexprPrimitives(geometry) as BusSchematic
  } catch (error) {
    failure = error
  }
  const [serialized] = schematic
    ? parseToPrimitiveSExpr(schematic.getString())
    : []
  const actual = Array.isArray(serialized)
    ? (serialized.slice(1) as Expression[])
    : []
  await matchSvgSnapshot(
    "olimex-buses-roundtrip",
    renderGeometry(
      actual,
      failure instanceof Error ? failure.message : undefined,
    ),
  )
  expect(failure).toBeUndefined()
  expect(actual).toEqual(geometry)
  expect(schematic!.busEntries).toHaveLength(44)
  expect(schematic!.buses).toHaveLength(50)
  expect(parseKicadSch(schematic!.getString()).getString()).toBe(
    schematic!.getString(),
  )

  const params = {
    version: 20230121,
    buses: schematic!.buses,
    busEntries: schematic!.busEntries,
  }
  const constructed = new KicadSch(params) as BusSchematic
  params.buses.length = 0
  params.busEntries.length = 0
  constructed.buses.length = 0
  constructed.busEntries.length = 0
  expect(constructed.buses).toHaveLength(50)
  expect(constructed.busEntries).toHaveLength(44)
  expect(
    constructed.getChildren().filter((item) => item.token === "bus"),
  ).toHaveLength(50)
  expect(
    constructed.getChildren().filter((item) => item.token === "bus_entry"),
  ).toHaveLength(44)
})
