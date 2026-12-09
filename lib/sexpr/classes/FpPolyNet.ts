import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { toNumberValue } from "../utils/toNumberValue"

export class FpPolyNet extends SxClass {
  static override token = "net"
  static override parentToken = "fp_poly"
  override token = "net"

  constructor(public id: number) {
    super()
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): FpPolyNet {
    const id = toNumberValue(primitiveSexprs[0])
    if (id === undefined) {
      throw new Error("fp_poly net requires a numeric id")
    }
    return new FpPolyNet(id)
  }

  override getChildren(): SxClass[] {
    return []
  }

  override getString(): string {
    return `(net ${this.id})`
  }
}
SxClass.register(FpPolyNet)
