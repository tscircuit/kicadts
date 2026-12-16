import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"
import { LegacyAddNet } from "./LegacyAddNet"
import { registerNumericProperties } from "./registerNumericProperties"

const ruleNames = [
  "clearance",
  "trace_width",
  "via_dia",
  "via_drill",
  "uvia_dia",
  "uvia_drill",
  "diff_pair_width",
  "diff_pair_gap",
]
registerNumericProperties("net_class", ruleNames)

export class LegacyNetClass extends SxClass {
  static override token = "net_class"
  static override parentToken = "kicad_pcb"
  token = "net_class"
  rules: SxClass[] = []
  nets: LegacyAddNet[] = []

  constructor(
    public name: string,
    public description: string,
  ) {
    super()
  }

  static override fromSexprPrimitives([
    name,
    description,
    ...children
  ]: PrimitiveSExpr[]) {
    if (typeof name !== "string" || typeof description !== "string")
      throw Error("net_class requires a name and description")
    const netClass = new LegacyNetClass(name, description)
    for (const child of children) {
      const parsed = SxClass.parsePrimitiveSexpr(child, {
        parentToken: this.token,
      })
      if (parsed instanceof LegacyAddNet) netClass.nets.push(parsed)
      else if (parsed instanceof SxClass && ruleNames.includes(parsed.token))
        netClass.rules.push(parsed)
      else throw Error("Unexpected child in net_class")
    }
    return netClass
  }

  override getChildren() {
    return [...this.rules, ...this.nets]
  }
  override getString() {
    return [
      `(net_class ${quoteSExprString(this.name)} ${quoteSExprString(this.description)}`,
      ...this.getChildren().map((c) => c.getStringIndented()),
      ")",
    ].join("\n")
  }
}
SxClass.register(LegacyNetClass)
