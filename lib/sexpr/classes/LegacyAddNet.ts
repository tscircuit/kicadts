import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveString } from "../base-classes/SxPrimitiveString"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export class LegacyAddNet extends SxPrimitiveString {
  static override parentToken = "net_class"
  static override token = "add_net"
  token = "add_net"

  static override fromSexprPrimitives(args: PrimitiveSExpr[]) {
    if (
      args.length !== 1 ||
      (typeof args[0] !== "string" && typeof args[0] !== "number")
    )
      throw Error("add_net requires a net name")
    return new LegacyAddNet(String(args[0]))
  }
}
SxClass.register(LegacyAddNet)
