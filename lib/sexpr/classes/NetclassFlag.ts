import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { parseChildProperties } from "../utils/parseChildProperties"
import { quoteSExprString } from "../utils/quoteSExprString"
import { At, type AtInput } from "./At"
import { FieldsAutoplaced } from "./FieldsAutoplaced"
import { NetclassFlagLength } from "./NetclassFlagLength"
import { NetclassFlagLocked } from "./NetclassFlagLocked"
import { NetclassFlagShape, type NetclassShape } from "./NetclassFlagShape"
import { Property } from "./Property"
import { TextEffects } from "./TextEffects"
import { Uuid } from "./Uuid"

export interface NetclassFlagConstructorParams {
  value?: string
  length?: number | NetclassFlagLength
  shape?: NetclassShape | NetclassFlagShape
  at?: AtInput
  fieldsAutoplaced?: boolean | FieldsAutoplaced
  effects?: TextEffects
  uuid?: string | Uuid
  locked?: boolean | NetclassFlagLocked
  properties?: Property[]
}

export class NetclassFlag extends SxClass {
  static override token = "netclass_flag"
  static override parentToken = "kicad_sch"
  override token = "netclass_flag"

  value: string
  private _sxLength?: NetclassFlagLength
  private _sxShape?: NetclassFlagShape
  private _sxAt?: At
  private _sxFieldsAutoplaced?: FieldsAutoplaced
  effects?: TextEffects
  private _sxUuid?: Uuid
  private _sxLocked?: NetclassFlagLocked
  private _properties: Property[] = []

  constructor(params: NetclassFlagConstructorParams = {}) {
    super()
    this.value = params.value ?? ""
    this.length = params.length
    this.shape = params.shape
    this.at = params.at
    this.fieldsAutoplaced = params.fieldsAutoplaced
    this.effects = params.effects
    this.uuid = params.uuid
    this.locked = params.locked
    this.properties = params.properties ?? []
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): NetclassFlag {
    const [value, ...children] = primitives
    if (typeof value !== "string")
      throw new Error("netclass_flag expects a string value")

    const { propertyMap, arrayPropertyMap } = parseChildProperties(
      children,
      this.token,
      [
        "length",
        "shape",
        "at",
        "fields_autoplaced",
        "effects",
        "uuid",
        "locked",
        "property",
      ],
      ["property"],
    )
    return new NetclassFlag({
      value,
      length: propertyMap.length as NetclassFlagLength | undefined,
      shape: propertyMap.shape as NetclassFlagShape | undefined,
      at: propertyMap.at as At | undefined,
      fieldsAutoplaced: propertyMap.fields_autoplaced as
        | FieldsAutoplaced
        | undefined,
      effects: propertyMap.effects as TextEffects | undefined,
      uuid: propertyMap.uuid as Uuid | undefined,
      locked: propertyMap.locked as NetclassFlagLocked | undefined,
      properties: arrayPropertyMap.property as Property[] | undefined,
    })
  }

  get length(): number | undefined {
    return this._sxLength?.value
  }
  set length(value: number | NetclassFlagLength | undefined) {
    this._sxLength =
      typeof value === "number" ? new NetclassFlagLength(value) : value
  }

  get shape(): NetclassShape | undefined {
    return this._sxShape?.value
  }
  set shape(value: NetclassShape | NetclassFlagShape | undefined) {
    this._sxShape =
      typeof value === "string" ? new NetclassFlagShape(value) : value
  }

  get at(): At | undefined {
    return this._sxAt
  }
  set at(value: AtInput | undefined) {
    this._sxAt = value === undefined ? undefined : At.from(value)
  }

  get fieldsAutoplaced(): boolean | undefined {
    return this._sxFieldsAutoplaced?.value
  }
  set fieldsAutoplaced(value: boolean | FieldsAutoplaced | undefined) {
    this._sxFieldsAutoplaced =
      typeof value === "boolean" ? new FieldsAutoplaced(value) : value
  }

  get uuid(): Uuid | undefined {
    return this._sxUuid
  }
  set uuid(value: string | Uuid | undefined) {
    this._sxUuid = typeof value === "string" ? new Uuid(value) : value
  }

  get locked(): boolean | undefined {
    return this._sxLocked?.value
  }
  set locked(value: boolean | NetclassFlagLocked | undefined) {
    this._sxLocked =
      typeof value === "boolean" ? new NetclassFlagLocked(value) : value
  }

  get properties(): Property[] {
    return [...this._properties]
  }
  set properties(value: Property[]) {
    this._properties = [...value]
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxLength) children.push(this._sxLength)
    if (this._sxShape) children.push(this._sxShape)
    if (this._sxAt) children.push(this._sxAt)
    if (this._sxFieldsAutoplaced) children.push(this._sxFieldsAutoplaced)
    if (this.effects) children.push(this.effects)
    if (this._sxUuid) children.push(this._sxUuid)
    if (this._sxLocked) children.push(this._sxLocked)
    children.push(...this._properties)
    return children
  }

  override getString(): string {
    const lines = [`(netclass_flag ${quoteSExprString(this.value)}`]
    for (const child of this.getChildren())
      lines.push(child.getStringIndented())
    lines.push(")")
    return lines.join("\n")
  }
}
SxClass.register(NetclassFlag)
