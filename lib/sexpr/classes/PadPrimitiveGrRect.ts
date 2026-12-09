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
 * A rectangle inside a custom pad's `primitives`, shared by `gr_rect` and
 * `gr_bbox`. Unlike a board `gr_rect`, it has no layer: it takes the pad's
 * layers. Its children are read with the board `gr_rect` classes.
 */
export abstract class PadPrimitiveRectShape extends SxClass {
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

  protected readChildren(primitiveSexprs: PrimitiveSExpr[]): this {
    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitiveSexprs, "gr_rect")

    for (const token of Object.keys(propertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad primitive ${this.token} encountered unsupported child token "${token}"`,
        )
      }
    }

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad primitive ${this.token} encountered unsupported child token "${token}"`,
        )
      }
      if (entries.length > 1) {
        throw new Error(
          `pad primitive ${this.token} does not support repeated "${token}" tokens`,
        )
      }
    }

    this._sxStart = propertyMap.start as GrRectStart | undefined
    this._sxEnd = propertyMap.end as GrRectEnd | undefined
    this._sxWidth = propertyMap.width as Width | undefined
    this._sxFill = propertyMap.fill as GrRectFill | undefined

    if (!this._sxStart) {
      throw new Error(
        `pad primitive ${this.token} requires a start child token`,
      )
    }
    if (!this._sxEnd) {
      throw new Error(`pad primitive ${this.token} requires an end child token`)
    }

    return this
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
    const lines = [`(${this.token}`]
    for (const child of this.getChildren()) {
      lines.push(child.getStringIndented())
    }
    lines.push(")")
    return lines.join("\n")
  }
}

/** A rectangle that is part of a custom pad's shape. */
export class PadPrimitiveGrRect extends PadPrimitiveRectShape {
  static override token = "gr_rect"
  static override parentToken = "primitives"
  override token = "gr_rect"

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PadPrimitiveGrRect {
    return new PadPrimitiveGrRect().readChildren(primitiveSexprs)
  }
}
SxClass.register(PadPrimitiveGrRect)

/**
 * The box KiCad fits the pad number into. KiCad reads it like a `gr_rect` but
 * marks it as a proxy item: it is not part of the pad's shape, so it is kept
 * apart from `PadPrimitiveGrRect`.
 */
export class PadPrimitiveGrBbox extends PadPrimitiveRectShape {
  static override token = "gr_bbox"
  static override parentToken = "primitives"
  override token = "gr_bbox"

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PadPrimitiveGrBbox {
    return new PadPrimitiveGrBbox().readChildren(primitiveSexprs)
  }
}
SxClass.register(PadPrimitiveGrBbox)
