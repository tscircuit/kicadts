import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toNumberValue } from "../utils/toNumberValue"

export interface PadstackOffsetParams {
  x: number
  y: number
}

export class PadstackOffset extends SxClass {
  static override token = "offset"
  static override parentToken = "layer"
  token = "offset"
  x: number
  y: number

  constructor({ x, y }: PadstackOffsetParams) {
    super()
    this.x = x
    this.y = y
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PadstackOffset {
    const x = toNumberValue(primitives[0])
    const y = toNumberValue(primitives[1])
    if (
      primitives.length !== 2 ||
      x === undefined ||
      y === undefined ||
      !Number.isFinite(x) ||
      !Number.isFinite(y)
    )
      throw new Error("padstack layer offset requires two finite coordinates")
    return new PadstackOffset({ x, y })
  }

  override getString(): string {
    return `(offset ${this.x} ${this.y})`
  }
}
SxClass.register(PadstackOffset)
