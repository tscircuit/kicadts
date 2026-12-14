import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveBoolean } from "../base-classes/SxPrimitiveBoolean"

export class RuleAreaLocked extends SxPrimitiveBoolean {
  static override token = "locked"
  static override parentToken = "rule_area"
  override token = "locked"
}
SxClass.register(RuleAreaLocked)
