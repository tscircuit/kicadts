import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toNumberValue } from "../utils/toNumberValue"

export type AtInput =
  | At
  | [x: number, y: number, angle?: number]
  | { x: number; y: number; angle?: number; unlocked?: boolean }

export class At extends SxClass {
  static override token = "at"
  token = "at"

  constructor(
    args: [x: number, y: number, angle?: number],
    opts: { isTextSymbol?: boolean; unlocked?: boolean } = {},
  ) {
    super()
    this.x = args[0]
    this.y = args[1]
    this.angle = args[2]
    this.unlocked = opts.unlocked ?? false
    if (this.angle && opts.isTextSymbol) {
      this.angle *= 10
    }
  }

  x: number
  y: number
  angle?: number
  unlocked: boolean

  static from(
    input: AtInput,
    opts: { isTextSymbol?: boolean; unlocked?: boolean } = {},
  ): At {
    if (input instanceof At) {
      return input
    }
    if (Array.isArray(input)) {
      return new At(input, opts)
    }
    return new At([input.x, input.y, input.angle], {
      ...opts,
      unlocked: input.unlocked ?? opts.unlocked,
    })
  }

  static override fromSexprPrimitives(primitiveSexprs: PrimitiveSExpr[]): At {
    const [rawX, rawY, third, fourth] = primitiveSexprs
    const x = toNumberValue(rawX) ?? (rawX as number)
    const y = toNumberValue(rawY) ?? (rawY as number)
    let angle: number | undefined
    let unlocked = false

    if (third === "unlocked") {
      unlocked = true
    } else if (third !== undefined) {
      angle = toNumberValue(third) ?? (third as number)
    }

    if (fourth === "unlocked") {
      unlocked = true
    }

    return new At([x, y, angle], { unlocked })
  }

  override getString(): string {
    const parts: Array<string | number> = [this.x, this.y]
    if (this.angle !== undefined) {
      parts.push(this.angle)
    }
    if (this.unlocked) {
      parts.push("unlocked")
    }
    return `(at ${parts.join(" ")})`
  }
}
SxClass.register(At)
