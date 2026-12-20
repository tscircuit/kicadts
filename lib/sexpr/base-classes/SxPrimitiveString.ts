import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteIfNeeded } from "../utils/quoteSExprString"
import { toStringValue } from "../utils/toStringValue"
import { SxClass } from "./SxClass"

export abstract class SxPrimitiveString extends SxClass {
  value: string

  constructor(v: string) {
    super()
    this.value = v
  }

  set(value: string) {
    this.value = value
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): SxPrimitiveString {
    const value = toStringValue(primitiveSexprs[0]) ?? ""
    // @ts-ignore
    return new this(value)
  }

  override getString() {
    return `(${this.token} ${quoteIfNeeded(this.value)})`
  }
}
