import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveNumber } from "../base-classes/SxPrimitiveNumber"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export function registerNumericProperties(parent: string, names: string[]) {
  for (const name of names) {
    class NumericProperty extends SxPrimitiveNumber {
      static override parentToken = parent
      static override token = name
      token = name
      static override fromSexprPrimitives(args: PrimitiveSExpr[]) {
        if (args.length !== 1 || typeof args[0] !== "number")
          throw Error(`${parent} ${name} requires one number`)
        return new NumericProperty(args[0])
      }
    }
    SxClass.register(NumericProperty)
  }
}
