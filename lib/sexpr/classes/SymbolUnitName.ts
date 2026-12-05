import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"
import { toStringValue } from "../utils/toStringValue"

/**
 * The display name of one unit of a multi-unit library symbol, e.g. "NMOS" and
 * "PMOS" for the two halves of a dual MOSFET. It sits inside the unit's own
 * `(symbol "Name_1_1" ...)` block.
 */
export class SymbolUnitName extends SxPrimitiveString {
  static override token = "unit_name"
  static override parentToken = "symbol"
  override token = "unit_name"

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): SymbolUnitName {
    const value = toStringValue(primitiveSexprs[0])
    if (value === undefined) {
      throw new Error("unit_name expects a string value")
    }
    return new SymbolUnitName(value)
  }

  override getString(): string {
    return `(unit_name ${quoteSExprString(this.value)})`
  }
}
SxClass.register(SymbolUnitName)
