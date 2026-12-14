import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveNumber } from "../base-classes/SxPrimitiveNumber"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export class NetclassFlagLength extends SxPrimitiveNumber {
  static override token = "length"
  static override parentToken = "netclass_flag"
  override token = "length"

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): NetclassFlagLength {
    const [length] = primitives
    if (
      primitives.length !== 1 ||
      typeof length !== "number" ||
      !Number.isFinite(length)
    ) {
      throw new Error("netclass_flag length requires a single finite number")
    }
    return new NetclassFlagLength(length)
  }
}
SxClass.register(NetclassFlagLength)
