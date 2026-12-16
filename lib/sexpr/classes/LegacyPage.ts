import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Paper } from "./Paper"

// Pre-v6 PCBs use page for the modern paper declaration.
export class LegacyPage extends Paper {
  static override token = "page"
  static override parentToken = "kicad_pcb"
  static override fromSexprPrimitives(args: PrimitiveSExpr[]): Paper {
    if (typeof args[0] !== "string" || args.some(Array.isArray))
      throw Error("page requires a paper size")
    return Paper.fromSexprPrimitives(args)
  }
}
SxClass.register(LegacyPage)
