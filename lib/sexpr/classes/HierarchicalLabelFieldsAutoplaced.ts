import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

// Hierarchical labels use a presence-only marker, unlike the legacy boolean
// representation accepted by the existing registrations under other parents.
export class HierarchicalLabelFieldsAutoplaced extends SxClass {
  static override token = "fields_autoplaced"
  static override parentToken = "hierarchical_label"
  override token = "fields_autoplaced"

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): HierarchicalLabelFieldsAutoplaced {
    if (primitives.length !== 0) {
      throw new Error(
        "hierarchical label fields_autoplaced does not accept arguments",
      )
    }
    return new HierarchicalLabelFieldsAutoplaced()
  }

  override getString(): string {
    return "(fields_autoplaced)"
  }
}
SxClass.register(HierarchicalLabelFieldsAutoplaced)
