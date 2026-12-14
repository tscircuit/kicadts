import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveBoolean } from "../base-classes/SxPrimitiveBoolean"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { parseYesNo } from "../utils/parseYesNo"

export class PcbConstraintDriving extends SxPrimitiveBoolean {
  static override token = "driving"
  static override parentToken = "constraint"
  override token = "driving"

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PcbConstraintDriving {
    const value = parseYesNo(primitives[0])
    if (value === undefined || primitives.length !== 1) {
      throw new Error("constraint driving requires yes or no")
    }
    return new PcbConstraintDriving(value)
  }
}
SxClass.register(PcbConstraintDriving)
