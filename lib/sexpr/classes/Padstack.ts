import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { PadstackLayer } from "./PadstackLayer"
import { PadstackMode, type PadstackModeName } from "./PadstackMode"

export interface PadstackParams {
  mode?: PadstackModeName | PadstackMode
  layers?: PadstackLayer[]
}

export class Padstack extends SxClass {
  static override token = "padstack"
  token = "padstack"
  private _sxMode?: PadstackMode
  private _layers: PadstackLayer[] = []

  constructor(params: PadstackParams = {}) {
    super()
    this.mode = params.mode
    this.layers = params.layers ?? []
  }

  static override fromSexprPrimitives(primitives: PrimitiveSExpr[]): Padstack {
    if (primitives.some((child) => !Array.isArray(child) || child.length === 0))
      throw new Error("padstack requires mode and layer expressions")
    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitives, this.token)
    for (const [token, children] of Object.entries(arrayPropertyMap)) {
      if (token !== "mode" && token !== "layer")
        throw new Error(`Unsupported padstack child ${token}`)
      if (token === "mode" && children.length !== 1)
        throw new Error("Duplicate padstack mode")
    }
    const stack = new Padstack({
      mode: propertyMap.mode as PadstackMode | undefined,
      layers: (arrayPropertyMap.layer as PadstackLayer[] | undefined) ?? [],
    })
    stack.validateLayers()
    return stack
  }

  get mode(): PadstackModeName | undefined {
    return this._sxMode?.name
  }
  set mode(mode: PadstackModeName | PadstackMode | undefined) {
    this._sxMode = typeof mode === "string" ? new PadstackMode(mode) : mode
  }
  get layers(): PadstackLayer[] {
    return [...this._layers]
  }
  set layers(layers: PadstackLayer[]) {
    this._layers = [...layers]
  }

  private validateLayers(): void {
    const names = new Set<string>()
    for (const layer of this._layers) {
      if (names.has(layer.name))
        throw new Error(`Duplicate padstack layer ${layer.name}`)
      if (layer.name === "Inner" && this.mode !== "front_inner_back")
        throw new Error("Inner padstack layer requires front_inner_back mode")
      names.add(layer.name)
    }
  }

  validateFor(kind: "pad" | "via"): void {
    this.validateLayers()
    for (const layer of this._layers) layer.validateFor(kind)
  }

  override getChildren(): SxClass[] {
    this.validateLayers()
    return this._sxMode ? [this._sxMode, ...this._layers] : [...this._layers]
  }
}
SxClass.register(Padstack)
