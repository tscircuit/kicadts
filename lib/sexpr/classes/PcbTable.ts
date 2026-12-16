import { SxClass } from "../base-classes/SxClass"
import { SchematicTable } from "./SchematicTable"

export class PcbTable extends SchematicTable {
  static override parentToken = "kicad_pcb"
}
SxClass.register(PcbTable)
