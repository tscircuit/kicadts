import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveBoolean } from "../base-classes/SxPrimitiveBoolean"

export class FpTextBoxKnockout extends SxPrimitiveBoolean {
  static override token = "knockout"
  static override parentToken = "fp_text_box"
  override token = "knockout"
}
SxClass.register(FpTextBoxKnockout)
