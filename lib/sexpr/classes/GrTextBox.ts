import { SxClass } from "../base-classes/SxClass"
import { FpTextBox } from "./FpTextBox"

export class GrTextBox extends FpTextBox {
  static override token = "gr_text_box"
  override token = "gr_text_box"
}
SxClass.register(GrTextBox)
