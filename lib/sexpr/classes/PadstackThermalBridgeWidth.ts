import { SxClass } from "../base-classes/SxClass"
import { SxPrimitiveNumber } from "../base-classes/SxPrimitiveNumber"

export class PadstackThermalBridgeWidth extends SxPrimitiveNumber {
  static override token = "thermal_bridge_width"
  static override parentToken = "layer"
  token = "thermal_bridge_width"
}
SxClass.register(PadstackThermalBridgeWidth)
