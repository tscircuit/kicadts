import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

const shapes = [
  "dot",
  "round",
  "diamond",
  "rectangle",
  "input",
  "output",
  "bidirectional",
  "tri_state",
  "passive",
] as const

export type NetclassShape = (typeof shapes)[number]

export class NetclassFlagShape extends SxClass {
  static override token = "shape"
  static override parentToken = "netclass_flag"
  override token = "shape"

  constructor(public value: NetclassShape) {
    super()
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): NetclassFlagShape {
    const value = shapes.find((shape) => shape === primitives[0])
    if (primitives.length !== 1 || value === undefined) {
      throw new Error("netclass_flag requires a valid shape")
    }
    return new NetclassFlagShape(value)
  }

  override getString(): string {
    return `(shape ${this.value})`
  }
}
SxClass.register(NetclassFlagShape)
