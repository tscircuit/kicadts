import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Back } from "./Setup/Back"
import { Front } from "./Setup/Front"

const SUPPORTED_TOKENS = new Set(["front", "back"])

export interface PadTentingConstructorParams {
  front?: string
  back?: string
}

/**
 * Per-pad solder mask tenting (KiCad 9 and later), e.g.
 * `(tenting (front none) (back none))`. Each side is "yes", "no" or "none"
 * (use the board's setting).
 */
export class PadTenting extends SxClass {
  static override token = "tenting"
  static override parentToken = "pad"
  override token = "tenting"

  private _sxFront?: Front
  private _sxBack?: Back

  constructor(params: PadTentingConstructorParams = {}) {
    super()
    if (params.front !== undefined) this.front = params.front
    if (params.back !== undefined) this.back = params.back
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PadTenting {
    const tenting = new PadTenting()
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
}
SxClass.register(PadTenting)
