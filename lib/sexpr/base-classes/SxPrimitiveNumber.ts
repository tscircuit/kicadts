import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toNumberValue } from "../utils/toNumberValue"
import { SxClass } from "./SxClass"

export abstract class SxPrimitiveNumber extends SxClass {
  value: number

  constructor(v: number) {
    super()
    this.value = v
  }

  set(value: number) {
    this.value = value
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): SxPrimitiveNumber {
    const value = toNumberValue(primitiveSexprs[0])
    if (value === undefined) {
      throw new Error(
        `${this.token} expects a numeric value, received ${JSON.stringify(primitiveSexprs[0])}`,
      )
    }
    // @ts-ignore
    return new this(value)
  }

  override getString() {
    return `(${this.token} ${this.value})`
  }
}
