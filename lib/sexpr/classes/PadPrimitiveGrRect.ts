import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { GrRectEnd, GrRectFill, GrRectStart } from "./GrRect"
import { Width } from "./Width"

const SUPPORTED_TOKENS = new Set(["start", "end", "width", "fill"])

export interface PadPrimitiveGrRectConstructorParams {
  start?: GrRectStart | { x: number; y: number }
  end?: GrRectEnd | { x: number; y: number }
  width?: Width | number
  fill?: GrRectFill | boolean
}

/**
 * A rectangle inside a custom pad's `primitives`. Unlike a board `gr_rect`, it
 * has no layer: it takes the pad's layers.
 */
export class PadPrimitiveGrRect extends SxClass {
  static override token = "gr_rect"
  static override parentToken = "primitives"
  override token = "gr_rect"

  private _sxStart?: GrRectStart
  private _sxEnd?: GrRectEnd
  private _sxWidth?: Width
  private _sxFill?: GrRectFill

  constructor(params: PadPrimitiveGrRectConstructorParams = {}) {
    super()
    if (params.start !== undefined) this.start = params.start
    if (params.end !== undefined) this.end = params.end
    if (params.width !== undefined) this.width = params.width
    if (params.fill !== undefined) this.fill = params.fill
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PadPrimitiveGrRect {
    const rect = new PadPrimitiveGrRect()

    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitiveSexprs, this.token)

    for (const token of Object.keys(propertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad primitive gr_rect encountered unsupported child token "${token}"`,
        )
      }
    }

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad primitive gr_rect encountered unsupported child token "${token}"`,
        )
      }
      if (entries.length > 1) {
        throw new Error(
          `pad primitive gr_rect does not support repeated "${token}" tokens`,
        )
      }
    }

    rect._sxStart = propertyMap.start as GrRectStart | undefined
    rect._sxEnd = propertyMap.end as GrRectEnd | undefined
    rect._sxWidth = propertyMap.width as Width | undefined
    rect._sxFill = propertyMap.fill as GrRectFill | undefined

    if (!rect._sxStart) {
      throw new Error("pad primitive gr_rect requires a start child token")
    }
    if (!rect._sxEnd) {
      throw new Error("pad primitive gr_rect requires an end child token")
    }

    return rect
  }

  get start(): GrRectStart | undefined {
    return this._sxStart
  }

  set start(value: GrRectStart | { x: number; y: number } | undefined) {
    if (value === undefined || value instanceof GrRectStart) {
      this._sxStart = value
      return
    }
    this._sxStart = new GrRectStart(value.x, value.y)
  }

  get end(): GrRectEnd | undefined {
    return this._sxEnd
  }

  set end(value: GrRectEnd | { x: number; y: number } | undefined) {
    if (value === undefined || value instanceof GrRectEnd) {
      this._sxEnd = value
      return
    }
    this._sxEnd = new GrRectEnd(value.x, value.y)
  }

  get width(): number | undefined {
    return this._sxWidth?.value
  }

  set width(value: Width | number | undefined) {
    if (value === undefined) {
      this._sxWidth = undefined
      return
    }
    this._sxWidth = value instanceof Width ? value : new Width(value)
  }

  get widthClass(): Width | undefined {
    return this._sxWidth
  }

  get fill(): boolean | undefined {
    return this._sxFill?.filled
  }

  set fill(value: GrRectFill | boolean | undefined) {
    if (value === undefined) {
      this._sxFill = undefined
      return
    }
    this._sxFill = value instanceof GrRectFill ? value : new GrRectFill(value)
  }

  get fillClass(): GrRectFill | undefined {
    return this._sxFill
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxStart) children.push(this._sxStart)
    if (this._sxEnd) children.push(this._sxEnd)
    if (this._sxWidth) children.push(this._sxWidth)
    if (this._sxFill) children.push(this._sxFill)
    return children
  }

  override getString(): string {
    const lines = ["(gr_rect"]
    for (const child of this.getChildren()) {
      lines.push(child.getStringIndented())
    }
    lines.push(")")
    return lines.join("\n")
  }
}
SxClass.register(PadPrimitiveGrRect)
