import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveBoolean } from "../base-classes/SxPrimitiveBoolean"

export class GrPolyLocked extends SxPrimitiveBoolean {
  static override token = "locked"
  static override parentToken = "gr_poly"
  override token = "locked"
}
SxClass.register(GrPolyLocked)
