import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveBoolean } from "../base-classes/SxPrimitiveBoolean"

export class FpTextBoxBorder extends SxPrimitiveBoolean {
  static override token = "border"
  static override parentToken = "fp_text_box"
  override token = "border"
}
SxClass.register(FpTextBoxBorder)
