import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"
import { toStringValue } from "../utils/toStringValue"
import { PadstackShape, type PadstackShapeName } from "./PadstackShape"
import { PadstackSize, type PadstackSizeParams } from "./PadstackSize"
import { PadstackOffset, type PadstackOffsetParams } from "./PadstackOffset"
import { PadRectDelta } from "./PadRectDelta"
import { PadRoundrectRratio } from "./PadRoundrectRratio"
import { PadChamferRatio } from "./PadChamferRatio"
import { PadChamfer } from "./PadChamfer"
import { PadstackThermalBridgeWidth } from "./PadstackThermalBridgeWidth"
import { PadThermalGap } from "./PadThermalGap"
import { PadThermalBridgeAngle } from "./PadThermalBridgeAngle"
import { PadZoneConnect } from "./PadZoneConnect"
import { PadClearance } from "./PadClearance"
import { PadstackTenting } from "./PadstackTenting"
import { PadOptions } from "./PadOptions"
import { PadPrimitives } from "./PadPrimitives"

const LAYER_TOKENS = new Set([
  "shape",
  "size",
  "offset",
  "thermal_bridge_width",
  "tenting",
])
const NUMERIC_TOKENS = new Set([
  "roundrect_rratio",
  "chamfer_ratio",
  "thermal_bridge_width",
  "thermal_gap",
  "thermal_bridge_angle",
  "zone_connect",
  "clearance",
])
const GEOMETRY_TOKENS = new Set([
  ...LAYER_TOKENS,
  ...NUMERIC_TOKENS,
  "rect_delta",
  "chamfer",
  "options",
  "primitives",
])

export interface PadstackLayerParams {
  name: string
  shape?: PadstackShapeName | PadstackShape
  size?: PadstackSizeParams | PadstackSize
  offset?: PadstackOffsetParams | PadstackOffset
  rectDelta?: PadRectDelta
  roundrectRatio?: number | PadRoundrectRratio
  chamferRatio?: number | PadChamferRatio
  chamfer?: PadChamfer
  thermalBridgeWidth?: number | PadstackThermalBridgeWidth
  thermalGap?: number | PadThermalGap
  thermalBridgeAngle?: number | PadThermalBridgeAngle
  zoneConnect?: number | PadZoneConnect
  clearance?: number | PadClearance
  tenting?: PadstackTenting
  options?: PadOptions
  primitives?: PadPrimitives
}

export class PadstackLayer extends SxClass {
  static override token = "layer"
  static override parentToken = "padstack"
  token = "layer"
  name: string
  private _sxShape?: PadstackShape
  private _sxSize?: PadstackSize
  private _sxOffset?: PadstackOffset
  private _sxRectDelta?: PadRectDelta
  private _sxRoundrectRatio?: PadRoundrectRratio
  private _sxChamferRatio?: PadChamferRatio
  private _sxChamfer?: PadChamfer
  private _sxThermalBridgeWidth?: PadstackThermalBridgeWidth
  private _sxThermalGap?: PadThermalGap
  private _sxThermalBridgeAngle?: PadThermalBridgeAngle
  private _sxZoneConnect?: PadZoneConnect
  private _sxClearance?: PadClearance
  private _sxTenting?: PadstackTenting
  private _sxOptions?: PadOptions
  private _sxPrimitives?: PadPrimitives

  constructor(params: PadstackLayerParams) {
    super()
    if (!params.name) throw new Error("padstack layer requires a nonempty name")
    this.name = params.name
    if (params.shape !== undefined) this.shape = params.shape
    if (params.size !== undefined) this.size = params.size
    if (params.offset !== undefined) this.offset = params.offset
    if (params.rectDelta !== undefined) this.rectDelta = params.rectDelta
    if (params.roundrectRatio !== undefined)
      this.roundrectRatio = params.roundrectRatio
    if (params.chamferRatio !== undefined)
      this.chamferRatio = params.chamferRatio
    if (params.chamfer !== undefined) this.chamfer = params.chamfer
    if (params.thermalBridgeWidth !== undefined)
      this.thermalBridgeWidth = params.thermalBridgeWidth
    if (params.thermalGap !== undefined) this.thermalGap = params.thermalGap
    if (params.thermalBridgeAngle !== undefined)
      this.thermalBridgeAngle = params.thermalBridgeAngle
    if (params.zoneConnect !== undefined) this.zoneConnect = params.zoneConnect
    if (params.clearance !== undefined) this.clearance = params.clearance
    if (params.tenting !== undefined) this.tenting = params.tenting
    if (params.options !== undefined) this.options = params.options
    if (params.primitives !== undefined) this.primitives = params.primitives
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PadstackLayer {
    const name = toStringValue(primitives[0])
    if (name === undefined) throw new Error("padstack layer requires a name")
    const local: PrimitiveSExpr[] = []
    const shared: PrimitiveSExpr[] = []
    const seen = new Set<string>()
    for (const child of primitives.slice(1)) {
      if (
        !Array.isArray(child) ||
        typeof child[0] !== "string" ||
        !GEOMETRY_TOKENS.has(child[0])
      )
        throw new Error("Unsupported padstack layer geometry")
      if (seen.has(child[0]))
        throw new Error(`Duplicate padstack layer ${child[0]}`)
      if (
        NUMERIC_TOKENS.has(child[0]) &&
        (child.length !== 2 || !Number.isFinite(child[1]))
      )
        throw new Error(`padstack layer ${child[0]} requires one number`)
      if (child[0] === "rect_delta" && child.length !== 3)
        throw new Error("padstack layer rect_delta requires two dimensions")
      seen.add(child[0])
      if (LAYER_TOKENS.has(child[0])) local.push(child)
      else shared.push(child)
    }
    // The remaining geometry has exactly the same grammar as an ordinary pad.
    const { propertyMap: localProperties } =
      SxClass.parsePrimitivesToClassProperties(local, this.token)
    const { propertyMap: padProperties } =
      SxClass.parsePrimitivesToClassProperties(shared, "pad")
    const properties = { ...padProperties, ...localProperties }
    return new PadstackLayer({
      name,
      shape: properties.shape as PadstackShape | undefined,
      size: properties.size as PadstackSize | undefined,
      offset: properties.offset as PadstackOffset | undefined,
      rectDelta: properties.rect_delta as PadRectDelta | undefined,
      roundrectRatio: properties.roundrect_rratio as
        | PadRoundrectRratio
        | undefined,
      chamferRatio: properties.chamfer_ratio as PadChamferRatio | undefined,
      chamfer: properties.chamfer as PadChamfer | undefined,
      thermalBridgeWidth: properties.thermal_bridge_width as
        | PadstackThermalBridgeWidth
        | undefined,
      thermalGap: properties.thermal_gap as PadThermalGap | undefined,
      thermalBridgeAngle: properties.thermal_bridge_angle as
        | PadThermalBridgeAngle
        | undefined,
      zoneConnect: properties.zone_connect as PadZoneConnect | undefined,
      clearance: properties.clearance as PadClearance | undefined,
      tenting: properties.tenting as PadstackTenting | undefined,
      options: properties.options as PadOptions | undefined,
      primitives: properties.primitives as PadPrimitives | undefined,
    })
  }

  validateFor(kind: "pad" | "via"): void {
    if (
      this.size &&
      (kind === "pad"
        ? this.size.height === undefined
        : this.size.height !== undefined)
    )
      throw new Error(
        `padstack ${kind} size requires ${kind === "pad" ? "width and height" : "one diameter"}`,
      )
    if (
      kind === "via" &&
      this.getChildren().some((child) => !(child instanceof PadstackSize))
    )
      throw new Error("Via padstack layers only support size")
  }

  get shape(): PadstackShapeName | undefined {
    return this._sxShape?.name
  }
  set shape(child: PadstackShapeName | PadstackShape | undefined) {
    this._sxShape = typeof child === "string" ? new PadstackShape(child) : child
  }

  get size(): PadstackSize | undefined {
    return this._sxSize
  }
  set size(child: PadstackSizeParams | PadstackSize | undefined) {
    this._sxSize =
      child instanceof PadstackSize
        ? child
        : child === undefined
          ? undefined
          : new PadstackSize(child)
  }

  get offset(): PadstackOffset | undefined {
    return this._sxOffset
  }
  set offset(child: PadstackOffsetParams | PadstackOffset | undefined) {
    this._sxOffset =
      child instanceof PadstackOffset
        ? child
        : child === undefined
          ? undefined
          : new PadstackOffset(child)
  }

  get rectDelta(): PadRectDelta | undefined {
    return this._sxRectDelta
  }
  set rectDelta(child: PadRectDelta | undefined) {
    this._sxRectDelta = child
  }

  get roundrectRatio(): number | undefined {
    return this._sxRoundrectRatio?.value
  }
  set roundrectRatio(child: number | PadRoundrectRratio | undefined) {
    this._sxRoundrectRatio =
      typeof child === "number" ? new PadRoundrectRratio(child) : child
  }

  get chamferRatio(): number | undefined {
    return this._sxChamferRatio?.value
  }
  set chamferRatio(child: number | PadChamferRatio | undefined) {
    this._sxChamferRatio =
      typeof child === "number" ? new PadChamferRatio(child) : child
  }

  get chamfer(): PadChamfer | undefined {
    return this._sxChamfer
  }
  set chamfer(child: PadChamfer | undefined) {
    this._sxChamfer = child
  }

  get thermalBridgeWidth(): number | undefined {
    return this._sxThermalBridgeWidth?.value
  }
  set thermalBridgeWidth(child:
    | number
    | PadstackThermalBridgeWidth
    | undefined) {
    this._sxThermalBridgeWidth =
      typeof child === "number" ? new PadstackThermalBridgeWidth(child) : child
  }

  get thermalGap(): number | undefined {
    return this._sxThermalGap?.value
  }
  set thermalGap(child: number | PadThermalGap | undefined) {
    this._sxThermalGap =
      typeof child === "number" ? new PadThermalGap(child) : child
  }

  get thermalBridgeAngle(): number | undefined {
    return this._sxThermalBridgeAngle?.value
  }
  set thermalBridgeAngle(child: number | PadThermalBridgeAngle | undefined) {
    this._sxThermalBridgeAngle =
      typeof child === "number" ? new PadThermalBridgeAngle(child) : child
  }

  get zoneConnect(): number | undefined {
    return this._sxZoneConnect?.value
  }
  set zoneConnect(child: number | PadZoneConnect | undefined) {
    this._sxZoneConnect =
      typeof child === "number" ? new PadZoneConnect(child) : child
  }

  get clearance(): number | undefined {
    return this._sxClearance?.value
  }
  set clearance(child: number | PadClearance | undefined) {
    this._sxClearance =
      typeof child === "number" ? new PadClearance(child) : child
  }

  get tenting(): PadstackTenting | undefined {
    return this._sxTenting
  }
  set tenting(child: PadstackTenting | undefined) {
    this._sxTenting = child
  }

  get options(): PadOptions | undefined {
    return this._sxOptions
  }
  set options(child: PadOptions | undefined) {
    this._sxOptions = child
  }

  get primitives(): PadPrimitives | undefined {
    return this._sxPrimitives
  }
  set primitives(child: PadPrimitives | undefined) {
    this._sxPrimitives = child
  }

  override getChildren(): SxClass[] {
    return [
      this._sxShape,
      this._sxSize,
      this._sxOffset,
      this._sxRectDelta,
      this._sxRoundrectRatio,
      this._sxChamferRatio,
      this._sxChamfer,
      this._sxThermalBridgeWidth,
      this._sxThermalGap,
      this._sxThermalBridgeAngle,
      this._sxZoneConnect,
      this._sxClearance,
      this._sxTenting,
      this._sxOptions,
      this._sxPrimitives,
    ].filter((child) => child !== undefined)
  }

  override getString(): string {
    return [
      `(layer ${quoteSExprString(this.name)}`,
      ...this.getChildren().map((child) => child.getStringIndented()),
      ")",
    ].join("\n")
  }
}
SxClass.register(PadstackLayer)
