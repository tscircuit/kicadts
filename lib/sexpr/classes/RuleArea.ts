import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { parseChildProperties } from "../utils/parseChildProperties"
import { Dnp } from "./Dnp"
import { ExcludeFromSim } from "./ExcludeFromSim"
import { InBom } from "./InBom"
import { OnBoard } from "./OnBoard"
import { RuleAreaLocked } from "./RuleAreaLocked"
import { RuleAreaPolyline } from "./RuleAreaPolyline"

export interface RuleAreaConstructorParams {
  polyline: RuleAreaPolyline
  locked?: boolean | RuleAreaLocked
  excludeFromSim?: boolean | ExcludeFromSim
  inBom?: boolean | InBom
  onBoard?: boolean | OnBoard
  dnp?: boolean | Dnp
}

export class RuleArea extends SxClass {
  static override token = "rule_area"
  static override parentToken = "kicad_sch"
  override token = "rule_area"

  private _sxLocked?: RuleAreaLocked
  private _sxExcludeFromSim?: ExcludeFromSim
  private _sxInBom?: InBom
  private _sxOnBoard?: OnBoard
  private _sxDnp?: Dnp
  polyline: RuleAreaPolyline

  constructor(params: RuleAreaConstructorParams) {
    super()
    this.locked = params.locked
    this.excludeFromSim = params.excludeFromSim
    this.inBom = params.inBom
    this.onBoard = params.onBoard
    this.dnp = params.dnp
    this.polyline = params.polyline
  }

  static override fromSexprPrimitives(primitives: PrimitiveSExpr[]): RuleArea {
    const { propertyMap } = parseChildProperties(primitives, this.token, [
      "locked",
      "exclude_from_sim",
      "in_bom",
      "on_board",
      "dnp",
      "polyline",
    ])
    if (!(propertyMap.polyline instanceof RuleAreaPolyline)) {
      throw new Error("rule_area requires a polyline")
    }
    return new RuleArea({
      locked: propertyMap.locked as RuleAreaLocked | undefined,
      excludeFromSim: propertyMap.exclude_from_sim as
        | ExcludeFromSim
        | undefined,
      inBom: propertyMap.in_bom as InBom | undefined,
      onBoard: propertyMap.on_board as OnBoard | undefined,
      dnp: propertyMap.dnp as Dnp | undefined,
      polyline: propertyMap.polyline,
    })
  }

  get locked(): boolean | undefined {
    return this._sxLocked?.value
  }
  set locked(value: boolean | RuleAreaLocked | undefined) {
    this._sxLocked =
      typeof value === "boolean" ? new RuleAreaLocked(value) : value
  }

  get excludeFromSim(): boolean | undefined {
    return this._sxExcludeFromSim?.value
  }
  set excludeFromSim(value: boolean | ExcludeFromSim | undefined) {
    this._sxExcludeFromSim =
      typeof value === "boolean" ? new ExcludeFromSim(value) : value
  }

  get inBom(): boolean | undefined {
    return this._sxInBom?.value
  }
  set inBom(value: boolean | InBom | undefined) {
    this._sxInBom = typeof value === "boolean" ? new InBom(value) : value
  }

  get onBoard(): boolean | undefined {
    return this._sxOnBoard?.value
  }
  set onBoard(value: boolean | OnBoard | undefined) {
    this._sxOnBoard = typeof value === "boolean" ? new OnBoard(value) : value
  }

  get dnp(): boolean | undefined {
    return this._sxDnp?.value
  }
  set dnp(value: boolean | Dnp | undefined) {
    this._sxDnp = typeof value === "boolean" ? new Dnp(value) : value
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxLocked) children.push(this._sxLocked)
    if (this._sxExcludeFromSim) children.push(this._sxExcludeFromSim)
    if (this._sxInBom) children.push(this._sxInBom)
    if (this._sxOnBoard) children.push(this._sxOnBoard)
    if (this._sxDnp) children.push(this._sxDnp)
    children.push(this.polyline)
    return children
  }
}
SxClass.register(RuleArea)
