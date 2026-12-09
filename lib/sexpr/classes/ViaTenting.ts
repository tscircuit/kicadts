import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toStringValue } from "../utils/toStringValue"

/**
 * Via solder mask tenting. Older files list the tented sides,
 * `(tenting front back)`. KiCad 9 and later write a value per side,
 * `(tenting (front yes|no|none) (back yes|no|none))`.
 */
export class ViaTenting extends SxClass {
  static override token = "tenting"
  static override parentToken = "via"
  override token = "tenting"

  sides: string[]
  front?: string
  back?: string

  constructor(sides: string[] = []) {
    super()
    this.sides = sides
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): ViaTenting {
    const tenting = new ViaTenting()
    for (const primitive of primitiveSexprs) {
      if (Array.isArray(primitive)) {
        const [side, value] = primitive
        const sideValue = toStringValue(value)
        if ((side !== "front" && side !== "back") || sideValue === undefined) {
          throw new Error(
            `via tenting expects (front ...) or (back ...), received ${JSON.stringify(primitive)}`,
          )
        }
        tenting[side] = sideValue
        continue
      }
      const side = toStringValue(primitive)
      if (side === undefined) {
        throw new Error("via tenting expects side name strings")
      }
      tenting.sides.push(side)
    }
    return tenting
  }

  override getString(): string {
    if (this.front !== undefined || this.back !== undefined) {
      const parts: string[] = []
      if (this.front !== undefined) parts.push(`(front ${this.front})`)
      if (this.back !== undefined) parts.push(`(back ${this.back})`)
      return `(tenting ${parts.join(" ")})`
    }
    return this.sides.length > 0
      ? `(tenting ${this.sides.join(" ")})`
      : "(tenting)"
  }
}
SxClass.register(ViaTenting)
