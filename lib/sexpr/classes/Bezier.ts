import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Pts } from "./Pts"
import { Stroke } from "./Stroke"
import { Uuid } from "./Uuid"
import { Xy } from "./Xy"

const SUPPORTED_TOKENS_KICAD_SCH = new Set([
  "pts",
  "stroke",
  "fill",
  "uuid",
  "locked",
])
const SUPPORTED_TOKENS_SYMBOL = new Set(["pts", "stroke", "fill"])

// Forward declaration for SymbolBezierFill to avoid circular dependency
export interface SymbolBezierFillLike extends SxClass {
  type?: string
}

export interface BezierConstructorParams {
  points?: Pts | Xy[] | Array<{ x: number; y: number }>
  stroke?: Stroke
  fill?: SymbolBezierFillLike
  uuid?: string | Uuid
  locked?: boolean
}

export class SchematicBezierLocked extends SxClass {
  static override token = "locked"
  static override parentToken = "bezier"
  override token = "locked"

  value: boolean

  constructor(value = true) {
    super()
    this.value = value
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): SchematicBezierLocked {
    if (primitiveSexprs.length === 0) {
      return new SchematicBezierLocked(true)
    }
    const [valuePrimitive] = primitiveSexprs
    if (typeof valuePrimitive === "boolean") {
      return new SchematicBezierLocked(valuePrimitive)
    }
    if (valuePrimitive === "yes" || valuePrimitive === "true") {
      return new SchematicBezierLocked(true)
    }
    if (valuePrimitive === "no" || valuePrimitive === "false") {
      return new SchematicBezierLocked(false)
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
SxClass.register(SchematicBezierLocked)

/**
 * Base Bezier class used in both kicad_sch and symbol contexts.
 * - When parent is "kicad_sch": supports pts, stroke, fill, uuid, locked
 * - When parent is "symbol": supports pts, stroke, fill
 */
export class Bezier extends SxClass {
  static override token = "bezier"
  override token = "bezier"

  private _sxPts?: Pts
  private _sxStroke?: Stroke
  private _sxFill?: SymbolBezierFillLike
  private _sxUuid?: Uuid
  private _sxLocked?: SchematicBezierLocked

  constructor(params: BezierConstructorParams = {}) {
    super()
    if (params.points !== undefined) this.points = params.points
    if (params.stroke !== undefined) this.stroke = params.stroke
    if (params.fill !== undefined) this.fill = params.fill
    if (params.uuid !== undefined) this.uuid = params.uuid
    if (params.locked !== undefined) this.locked = params.locked
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): Bezier {
    const bezier = new (this as unknown as new () => Bezier)()
    const structuredPrimitives: PrimitiveSExpr[] = []
    let bareLocked = false

    const supportedTokens =
      this.parentToken === "symbol"
        ? SUPPORTED_TOKENS_SYMBOL
        : SUPPORTED_TOKENS_KICAD_SCH

    for (const primitive of primitiveSexprs) {
      if (primitive === "locked" && supportedTokens.has("locked")) {
        bareLocked = true
        continue
      }
      if (!Array.isArray(primitive)) {
        throw new Error(
          `bezier encountered unexpected primitive child: ${JSON.stringify(primitive)}`,
        )
      }
      structuredPrimitives.push(primitive)
    }

    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(structuredPrimitives, this.token)

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!supportedTokens.has(token)) {
        throw new Error(
          `Unsupported child tokens inside bezier expression: ${token}`,
        )
      }
      if (entries.length > 1) {
        throw new Error(
          `bezier does not support repeated child tokens: ${token}`,
        )
      }
    }

    const unsupportedTokens = Object.keys(propertyMap).filter(
      (token) => !supportedTokens.has(token),
    )
    if (unsupportedTokens.length > 0) {
      throw new Error(
        `Unsupported child tokens inside bezier expression: ${unsupportedTokens.join(", ")}`,
      )
    }

    bezier._sxPts =
      (arrayPropertyMap.pts?.[0] as Pts | undefined) ??
      (propertyMap.pts as Pts | undefined)
    bezier._sxStroke = propertyMap.stroke as Stroke | undefined
    bezier._sxFill = propertyMap.fill
    bezier._sxUuid = propertyMap.uuid as Uuid | undefined
    const locked = propertyMap.locked as SchematicBezierLocked | undefined
    if (locked?.value) {
      bezier._sxLocked = locked
    } else if (bareLocked) {
      bezier._sxLocked = new SchematicBezierLocked(true)
    }

    return bezier
  }

  get points(): Pts | undefined {
    return this._sxPts
  }

  set points(value: Pts | Xy[] | Array<{ x: number; y: number }> | undefined) {
    if (value === undefined) {
      this._sxPts = undefined
      return
    }
    if (value instanceof Pts) {
      this._sxPts = value
      return
    }
    if (Array.isArray(value) && value.every((point) => point instanceof Xy)) {
      this._sxPts = new Pts(value as Xy[])
      return
    }
    this._sxPts = new Pts(value.map(({ x, y }) => new Xy(x, y)))
  }

  get stroke(): Stroke | undefined {
    return this._sxStroke
  }

  set stroke(value: Stroke | undefined) {
    this._sxStroke = value
  }

  get fill(): SymbolBezierFillLike | undefined {
    return this._sxFill
  }

  set fill(value: SymbolBezierFillLike | undefined) {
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
    this._sxLocked = value ? new SchematicBezierLocked(true) : undefined
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxPts) children.push(this._sxPts)
    if (this._sxStroke) children.push(this._sxStroke)
    if (this._sxFill) children.push(this._sxFill)
    if (this._sxUuid) children.push(this._sxUuid)
    if (this._sxLocked) children.push(this._sxLocked)
    return children
  }
}

SxClass.register(Bezier)

export class SchematicBezier extends Bezier {
  static override parentToken = "kicad_sch"
}
SxClass.register(SchematicBezier)

export class SymbolBezier extends Bezier {
  static override parentToken = "symbol"
}
SxClass.register(SymbolBezier)
