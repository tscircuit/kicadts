import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export class LegacyTrackStatus extends SxClass {
  static override token = "status"
  token = "status"
  constructor(public value: string) {
    super()
  }

  static override fromSexprPrimitives(args: PrimitiveSExpr[]) {
    const [value] = args
    if (
      args.length !== 1 ||
      (typeof value !== "number" && typeof value !== "string") ||
      !/^[0-9a-f]+$/i.test(String(value))
    )
      throw Error("status requires a hexadecimal mask")
    return new LegacyTrackStatus(String(value))
  }

  override getString() {
    return `(status ${this.value})`
  }
}
SxClass.register(LegacyTrackStatus, "segment")
SxClass.register(LegacyTrackStatus, "via")
