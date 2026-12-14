import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveNumber } from "../base-classes/SxPrimitiveNumber"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export class PcbConstraintValue extends SxPrimitiveNumber {
  static override token = "value"
  static override parentToken = "constraint"
  override token = "value"

  constructor(value: number) {
    super(value)
    if (!Number.isFinite(value))
      throw new Error("constraint value must be finite")
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PcbConstraintValue {
    const [value] = primitives
    if (primitives.length !== 1 || typeof value !== "number") {
      throw new Error("constraint value requires one number")
    }
    return new PcbConstraintValue(value)
  }
}
SxClass.register(PcbConstraintValue)
