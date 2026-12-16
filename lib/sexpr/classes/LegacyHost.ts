import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteIfNeeded, quoteSExprString } from "../utils/quoteSExprString"

export class LegacyHost extends SxClass {
  static override token = "host"
  static override parentToken = "kicad_pcb"
  token = "host"

  constructor(
    public application: string,
    public version: string,
  ) {
    super()
  }

  static override fromSexprPrimitives(args: PrimitiveSExpr[]) {
    const [application, version] = args
    if (
      args.length !== 2 ||
      typeof application !== "string" ||
      typeof version !== "string"
    )
      throw Error("host requires an application and version")
    return new LegacyHost(application, version)
  }

  override getString() {
    return `(host ${quoteIfNeeded(this.application)} ${quoteSExprString(this.version)})`
  }
}
SxClass.register(LegacyHost)
