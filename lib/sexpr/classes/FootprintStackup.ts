import { SxClass } from "../base-classes/SxClass"
import { Stackup } from "./Setup/Stackup"

export class FootprintStackup extends Stackup {
  static override parentToken = "footprint"
}
SxClass.register(FootprintStackup)
