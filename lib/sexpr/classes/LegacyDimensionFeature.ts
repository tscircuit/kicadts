import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Pts } from "./Pts"

export const featureNames = [
  "feature1",
  "feature2",
  "crossbar",
  "arrow1a",
  "arrow1b",
  "arrow2a",
  "arrow2b",
]

for (const name of featureNames) {
  class LegacyDimensionFeature extends SxClass {
    static override token = name
    static override parentToken = "dimension"
    token = name
    constructor(public points: Pts) {
      super()
    }
    static override fromSexprPrimitives(args: PrimitiveSExpr[]) {
      const points = SxClass.parsePrimitiveSexpr(args[0]!, {
        parentToken: name,
      })
      if (
        args.length !== 1 ||
        !(points instanceof Pts) ||
        points.points.length !== 2
      )
        throw Error(`${name} requires two points`)
      return new LegacyDimensionFeature(points)
    }
    override getChildren() {
      return [this.points]
    }
  }
  SxClass.register(LegacyDimensionFeature)
}
