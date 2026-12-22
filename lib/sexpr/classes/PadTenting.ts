import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toStringValue } from "../utils/toStringValue"
import { Back } from "./Setup/Back"
import { Front } from "./Setup/Front"

const SUPPORTED_TOKENS = new Set(["front", "back"])
const LISTED_SIDES = new Set(["front", "back", "none"])

export interface PadTentingConstructorParams {
  front?: string
  back?: string
  sides?: string[]
}

/**
 * Per-pad solder mask tenting. KiCad 10 writes a value per side, e.g.
 * `(tenting (front none) (back none))`: "yes", "no" or "none" (use the board's
 * setting). KiCad 9 lists the tented sides instead, `(tenting front back)` or
 * `(tenting none)`. That list is kept in `sides` and written back as it was
 * read, since KiCad 9 can't read the newer form.
 */
export class PadTenting extends SxClass {
  static override token = "tenting"
  static override parentToken = "pad"
  override token = "tenting"

  /** The sides as KiCad 9 lists them: "front", "back" or "none". */
  sides: string[] = []
  private _sxFront?: Front
  private _sxBack?: Back

  constructor(params: PadTentingConstructorParams = {}) {
    super()
    if (params.front !== undefined) this.front = params.front
    if (params.back !== undefined) this.back = params.back
    if (params.sides !== undefined) this.sides = params.sides
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PadTenting {
    const tenting = new PadTenting()
    for (const primitive of primitiveSexprs) {
      if (Array.isArray(primitive)) continue
      const side = toStringValue(primitive)
      if (side === undefined || !LISTED_SIDES.has(side)) {
        throw new Error(`pad tenting encountered unsupported side "${side}"`)
      }
      tenting.sides.push(side)
    }

    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitiveSexprs, this.token)

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad tenting encountered unsupported child token "${token}"`,
        )
      }
      if (entries.length > 1) {
        throw new Error(`pad tenting does not support repeated "${token}"`)
      }
    }

    tenting._sxFront = propertyMap.front as Front | undefined
    tenting._sxBack = propertyMap.back as Back | undefined
    return tenting
  }

  get front(): string | undefined {
    return this._sxFront?.value
  }

  set front(value: string | undefined) {
    this._sxFront = value === undefined ? undefined : new Front(value)
  }

  get back(): string | undefined {
    return this._sxBack?.value
  }

  set back(value: string | undefined) {
    this._sxBack = value === undefined ? undefined : new Back(value)
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxFront) children.push(this._sxFront)
    if (this._sxBack) children.push(this._sxBack)
    return children
  }

  override getString(): string {
    if (this.sides.length > 0 && this.getChildren().length === 0) {
      return `(tenting ${this.sides.join(" ")})`
    }
    return super.getString()
  }
}
SxClass.register(PadTenting)
