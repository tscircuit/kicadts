import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { GrLineEnd } from "./GrLineEnd"
import { GrLineStart } from "./GrLineStart"
import { Width } from "./Width"

const SUPPORTED_TOKENS = new Set(["start", "end", "width"])

/**
 * A thermal spoke template inside a custom pad's `primitives`. KiCad reads it
 * like a `gr_line` but marks it as a proxy item: it sets the direction of a
 * thermal spoke and is not part of the pad's shape, so it is kept apart from
 * `PadPrimitiveGrLine`.
 */
export class PadPrimitiveGrVector extends SxClass {
  static override token = "gr_vector"
  static override parentToken = "primitives"
  override token = "gr_vector"

  private _sxStart?: GrLineStart
  private _sxEnd?: GrLineEnd
  private _sxWidth?: Width

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PadPrimitiveGrVector {
    const vector = new PadPrimitiveGrVector()

    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitiveSexprs, "gr_line")

    for (const token of Object.keys(propertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad primitive gr_vector encountered unsupported child token "${token}"`,
        )
      }
    }

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SUPPORTED_TOKENS.has(token)) {
        throw new Error(
          `pad primitive gr_vector encountered unsupported child token "${token}"`,
        )
      }
      if (entries.length > 1) {
        throw new Error(
          `pad primitive gr_vector does not support repeated "${token}" tokens`,
        )
      }
    }

    vector._sxStart = propertyMap.start as GrLineStart | undefined
    vector._sxEnd = propertyMap.end as GrLineEnd | undefined
    vector._sxWidth = propertyMap.width as Width | undefined

    if (!vector._sxStart) {
      throw new Error("pad primitive gr_vector requires a start child token")
    }
    if (!vector._sxEnd) {
      throw new Error("pad primitive gr_vector requires an end child token")
    }

    return vector
  }

  get start(): GrLineStart | undefined {
    return this._sxStart
  }

  set start(value: GrLineStart | { x: number; y: number } | undefined) {
    if (value === undefined || value instanceof GrLineStart) {
      this._sxStart = value
      return
    }
    this._sxStart = new GrLineStart(value.x, value.y)
  }

  get end(): GrLineEnd | undefined {
    return this._sxEnd
  }

  set end(value: GrLineEnd | { x: number; y: number } | undefined) {
    if (value === undefined || value instanceof GrLineEnd) {
      this._sxEnd = value
      return
    }
    this._sxEnd = new GrLineEnd(value.x, value.y)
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

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxStart) children.push(this._sxStart)
    if (this._sxEnd) children.push(this._sxEnd)
    if (this._sxWidth) children.push(this._sxWidth)
    return children
  }

  override getString(): string {
    const lines = ["(gr_vector"]
    for (const child of this.getChildren()) {
      lines.push(child.getStringIndented())
    }
    lines.push(")")
    return lines.join("\n")
  }
}
SxClass.register(PadPrimitiveGrVector)
