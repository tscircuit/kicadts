import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toNumberValue } from "../utils/toNumberValue"

export interface PadstackSizeParams {
  width: number
  height?: number
}

/** Pads have width and height; vias store only their diameter. */
export class PadstackSize extends SxClass {
  static override token = "size"
  static override parentToken = "layer"
  token = "size"
  width: number
  height?: number

  constructor({ width, height }: PadstackSizeParams) {
    super()
    this.width = width
    this.height = height
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PadstackSize {
    const width = toNumberValue(primitives[0])
    const height =
      primitives.length === 2 ? toNumberValue(primitives[1]) : undefined
    if (
      (primitives.length !== 1 && primitives.length !== 2) ||
      width === undefined ||
      !Number.isFinite(width) ||
      (primitives.length === 2 &&
        (height === undefined || !Number.isFinite(height)))
    )
      throw new Error(
        "padstack layer size requires one or two finite dimensions",
      )
    return new PadstackSize({ width, height })
  }

  override getString(): string {
    return `(size ${this.width}${this.height === undefined ? "" : ` ${this.height}`})`
  }
}
SxClass.register(PadstackSize)
