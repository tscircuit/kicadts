import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { parseChildProperties } from "../utils/parseChildProperties"
import { Polyline } from "./Polyline"
import { Pts } from "./Pts"
import { Stroke } from "./Stroke"
import type { SymbolPolylineFill } from "./Symbol"
import { Uuid } from "./Uuid"

// A rule boundary carries both a fill and its own UUID. Keep the normal
// schematic and library-symbol polyline grammars unchanged.
export class RuleAreaPolyline extends Polyline {
  static override parentToken = "rule_area"

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): RuleAreaPolyline {
    const { propertyMap } = parseChildProperties(primitives, this.token, [
      "pts",
      "stroke",
      "fill",
      "uuid",
    ])
    if (!(propertyMap.pts instanceof Pts)) {
      throw new Error("rule_area polyline requires pts")
    }
    return new RuleAreaPolyline({
      points: propertyMap.pts,
      stroke: propertyMap.stroke as Stroke | undefined,
      fill: propertyMap.fill as SymbolPolylineFill | undefined,
      uuid: propertyMap.uuid as Uuid | undefined,
    })
  }
}
SxClass.register(RuleAreaPolyline)
