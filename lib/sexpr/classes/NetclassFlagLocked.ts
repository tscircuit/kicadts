import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveBoolean } from "../base-classes/SxPrimitiveBoolean"

export class NetclassFlagLocked extends SxPrimitiveBoolean {
  static override token = "locked"
  static override parentToken = "netclass_flag"
  override token = "locked"
}
SxClass.register(NetclassFlagLocked)
