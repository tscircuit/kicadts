import { SxPrimitiveNumber } from "../base-classes/SxPrimitiveNumber"
import { SxClass } from "../base-classes/SxClass"

/**
 * Width of a pad's thermal relief spokes, under the name KiCad 7 and later
 * write. Older files use `thermal_width` (`PadThermalWidth`) for the same value.
 */
export class PadThermalBridgeWidth extends SxPrimitiveNumber {
  static override token = "thermal_bridge_width"
  static override parentToken = "pad"
  token = "thermal_bridge_width"
}
SxClass.register(PadThermalBridgeWidth)
