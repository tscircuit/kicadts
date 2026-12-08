import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export type AtInput =
  | At
  | [x: number, y: number, angle?: number]
  | {
      x: number
      y: number
      angle?: number
      unlocked?: boolean
      locked?: boolean
    }

export interface AtOptions {
  isTextSymbol?: boolean
  unlocked?: boolean
  locked?: boolean
}

export class At extends SxClass {
  static override token = "at"
  token = "at"

  constructor(
    args: [x: number, y: number, angle?: number],
    opts: AtOptions = {},
  ) {
    super()
    this.x = args[0]
    this.y = args[1]
    this.angle = args[2]
    if (this.angle && opts.isTextSymbol) {
      this.angle *= 10
    }
    if (opts.unlocked !== undefined) {
      this.unlocked = opts.unlocked
    }
    if (opts.locked !== undefined) {
      this.locked = opts.locked
    }
  }

  x: number
  y: number
  angle?: number
  unlocked?: boolean
  locked?: boolean

  static from(input: AtInput, opts: AtOptions = {}): At {
    if (input instanceof At) {
      return input
    }
    if (Array.isArray(input)) {
      return new At(input, opts)
    }
    return new At([input.x, input.y, input.angle], {
      ...opts,
      unlocked: opts.unlocked ?? input.unlocked,
      locked: opts.locked ?? input.locked,
    })
  }

  static override fromSexprPrimitives(primitiveSexprs: PrimitiveSExpr[]): At {
    const [x, y, ...rest] = primitiveSexprs
    let angle: number | undefined
    let unlocked: boolean | undefined
    let locked: boolean | undefined

    for (const token of rest) {
      if (token === "unlocked") {
        unlocked = true
      } else if (token === "locked") {
        locked = true
      } else if (typeof token === "number" && Number.isFinite(token)) {
        angle = token
      }
    }

    return new At([x as number, y as number, angle], { unlocked, locked })
  }

  override getString(): string {
    const parts: Array<string | number> = [this.x, this.y]
    if (this.angle !== undefined) {
      parts.push(this.angle)
    }
    if (this.unlocked) {
      parts.push("unlocked")
    }
    if (this.locked) {
      parts.push("locked")
    }
    return `(at ${parts.join(" ")})`
  }
}
SxClass.register(At)
