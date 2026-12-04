import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Stroke } from "./Stroke"
import {
  SymbolCircleCenter,
  SymbolCircleFill,
  SymbolCircleRadius,
} from "./Symbol"
import { Uuid } from "./Uuid"

const SUPPORTED_TOKENS = new Set([
  "center",
  "radius",
  "stroke",
  "fill",
  "uuid",
  "locked",
])

export interface SchematicCirclePoint {
  x: number
  y: number
}

export interface SchematicCircleConstructorParams {
  center?: SymbolCircleCenter | SchematicCirclePoint
  radius?: SymbolCircleRadius | number
  stroke?: Stroke
  fill?: SymbolCircleFill
  uuid?: string | Uuid
  locked?: boolean
}

export class SchematicCircleLocked extends SxClass {
  static override token = "locked"
  static override parentToken = "circle"
  override token = "locked"

  value: boolean

  constructor(value = true) {
    super()
    this.value = value
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): SchematicCircleLocked {
    if (primitiveSexprs.length === 0) {
      return new SchematicCircleLocked(true)
    }
    const [valuePrimitive] = primitiveSexprs
    if (typeof valuePrimitive === "boolean") {
      return new SchematicCircleLocked(valuePrimitive)
    }
    if (valuePrimitive === "yes" || valuePrimitive === "true") {
      return new SchematicCircleLocked(true)
    }
    if (valuePrimitive === "no" || valuePrimitive === "false") {
      return new SchematicCircleLocked(false)
    }
    throw new Error("locked expects a boolean value")
  }

  override getChildren(): SxClass[] {
    return []
  }

  override getString(): string {
    return `(locked ${this.value ? "yes" : "no"})`
  }
}
SxClass.register(SchematicCircleLocked)

export class SchematicCircle extends SxClass {
  static override token = "circle"
  static override parentToken = "kicad_sch"
  override token = "circle"

  private _sxCenter?: SymbolCircleCenter
  private _sxRadius?: SymbolCircleRadius
  private _sxStroke?: Stroke
  private _sxFill?: SymbolCircleFill
  private _sxUuid?: Uuid
  private _sxLocked?: SchematicCircleLocked

  constructor(params: SchematicCircleConstructorParams = {}) {
    super()
    if (params.center !== undefined) this.center = params.center
    if (params.radius !== undefined) this.radius = params.radius
    if (params.stroke !== undefined) this.stroke = params.stroke
    if (params.fill !== undefined) this.fill = params.fill
    if (params.uuid !== undefined) this.uuid = params.uuid
    if (params.locked !== undefined) this.locked = params.locked
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): SchematicCircle {
    const circle = new SchematicCircle()
    const structuredPrimitives: PrimitiveSExpr[] = []
    let bareLocked = false

    for (const primitive of primitiveSexprs) {
      if (primitive === "locked") {
        bareLocked = true
        continue
      }
      if (!Array.isArray(primitive)) {
        throw new Error(
          `circle encountered unexpected primitive child: ${JSON.stringify(primitive)}`,
        )
      }
      structuredPrimitives.push(primitive)
    }

    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(structuredPrimitives, this.token)

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(`circle encountered unsupported child token "${token}"`)
      }
      if (entries.length > 1) {
        throw new Error(
          `circle does not support repeated child token "${token}"`,
        )
      }
    }

    const unsupportedTokens = Object.keys(propertyMap).filter(
      (token) => !SUPPORTED_TOKENS.has(token),
    )
    if (unsupportedTokens.length > 0) {
      throw new Error(
        `Unsupported child tokens inside circle expression: ${unsupportedTokens.join(", ")}`,
      )
    }

    circle._sxCenter = propertyMap.center as SymbolCircleCenter | undefined
    circle._sxRadius = propertyMap.radius as SymbolCircleRadius | undefined
    circle._sxStroke = propertyMap.stroke as Stroke | undefined
    circle._sxFill = propertyMap.fill as SymbolCircleFill | undefined
    circle._sxUuid = propertyMap.uuid as Uuid | undefined
    const locked = propertyMap.locked as SchematicCircleLocked | undefined
    if (locked?.value) {
      circle._sxLocked = locked
    } else if (bareLocked) {
      circle._sxLocked = new SchematicCircleLocked(true)
    }

    return circle
  }

  get center(): SymbolCircleCenter | undefined {
    return this._sxCenter
  }

  set center(value: SymbolCircleCenter | SchematicCirclePoint | undefined) {
    if (value === undefined) {
      this._sxCenter = undefined
      return
    }
    this._sxCenter =
      value instanceof SymbolCircleCenter
        ? value
        : new SymbolCircleCenter(value.x, value.y)
  }

  get radius(): number | undefined {
    return this._sxRadius?.value
  }

  set radius(value: SymbolCircleRadius | number | undefined) {
    if (value === undefined) {
      this._sxRadius = undefined
      return
    }
    this._sxRadius =
      value instanceof SymbolCircleRadius
        ? value
        : new SymbolCircleRadius(value)
  }

  get stroke(): Stroke | undefined {
    return this._sxStroke
  }

  set stroke(value: Stroke | undefined) {
    this._sxStroke = value
  }

  get fill(): SymbolCircleFill | undefined {
    return this._sxFill
  }

  set fill(value: SymbolCircleFill | undefined) {
    this._sxFill = value
  }

  get uuid(): Uuid | undefined {
    return this._sxUuid
  }

  set uuid(value: Uuid | string | undefined) {
    if (value === undefined) {
      this._sxUuid = undefined
      return
    }
    this._sxUuid = value instanceof Uuid ? value : new Uuid(value)
  }

  get locked(): boolean {
    return this._sxLocked?.value ?? false
  }

  set locked(value: boolean) {
    this._sxLocked = value ? new SchematicCircleLocked(true) : undefined
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxCenter) children.push(this._sxCenter)
    if (this._sxRadius) children.push(this._sxRadius)
    if (this._sxStroke) children.push(this._sxStroke)
    if (this._sxFill) children.push(this._sxFill)
    if (this._sxUuid) children.push(this._sxUuid)
    if (this._sxLocked) children.push(this._sxLocked)
    return children
  }
}
SxClass.register(SchematicCircle)
