import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

// Matches ConstraintTypeToken in KiCad's pcbnew/constraints/pcb_constraint.cpp.
const kinds = [
  "coincident",
  "horizontal",
  "vertical",
  "parallel",
  "perpendicular",
  "collinear",
  "symmetric",
  "equal_length",
  "equal_radius",
  "point_on_line",
  "midpoint",
  "fixed_position",
  "fixed_length",
  "concentric",
  "fixed_radius",
  "angular_dimension",
  "tangent",
  "arc_angle",
  "undefined",
] as const
export type PcbConstraintKind = (typeof kinds)[number]

export class PcbConstraintType extends SxClass {
  static override token = "type"
  static override parentToken = "constraint"
  override token = "type"

  constructor(public value: PcbConstraintKind) {
    super()
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PcbConstraintType {
    const kind = kinds.find((k) => k === primitives[0])
    if (primitives.length !== 1 || !kind)
      throw new Error("invalid PCB constraint type")
    return new PcbConstraintType(kind)
  }

  override getString(): string {
    return `(type ${this.value})`
  }
}
SxClass.register(PcbConstraintType)
