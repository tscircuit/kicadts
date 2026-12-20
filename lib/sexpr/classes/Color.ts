import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toNumberValue } from "../utils/toNumberValue"

export type RGBAColor = { r: number; g: number; b: number; a: number }

export class Color extends SxClass {
  static override token = "color"
  token = "color"

  color: RGBAColor

  constructor(args: [r: number, g: number, b: number, a?: number]) {
    super()
    this.color = { r: args[0], g: args[1], b: args[2], a: args[3] ?? 1 }
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): Color {
    const r = toNumberValue(primitiveSexprs[0])
    const g = toNumberValue(primitiveSexprs[1])
    const b = toNumberValue(primitiveSexprs[2])
    if (r === undefined || g === undefined || b === undefined) {
      throw new Error(
        `color requires numeric r, g, b channels, received ${JSON.stringify(primitiveSexprs)}`,
      )
    }

    let a = 1
    if (primitiveSexprs.length >= 4 && primitiveSexprs[3] !== undefined) {
      const parsedAlpha = toNumberValue(primitiveSexprs[3])
      if (parsedAlpha === undefined) {
        throw new Error(
          `color alpha channel must be numeric, received ${JSON.stringify(primitiveSexprs[3])}`,
        )
      }
      a = parsedAlpha
    }

    return new Color([r, g, b, a])
  }

  override getString() {
    return `(color ${this.color.r} ${this.color.g} ${this.color.b} ${this.color.a})`
  }
}
SxClass.register(Color)
