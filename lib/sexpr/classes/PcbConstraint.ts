import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { PcbConstraintDriving } from "./PcbConstraintDriving"
import type {
  PcbConstraintMember,
  PcbConstraintMemberParams,
} from "./PcbConstraintMember"
import { PcbConstraintMembers } from "./PcbConstraintMembers"
import { PcbConstraintType, type PcbConstraintKind } from "./PcbConstraintType"
import { PcbConstraintValue } from "./PcbConstraintValue"
import { Uuid } from "./Uuid"

const supported = new Set(["type", "uuid", "members", "value", "driving"])

export interface PcbConstraintConstructorParams {
  type: PcbConstraintKind | PcbConstraintType
  uuid?: string | Uuid
  members: PcbConstraintMemberParams[] | PcbConstraintMembers
  value?: number | PcbConstraintValue
  driving?: boolean | PcbConstraintDriving
}

export class PcbConstraint extends SxClass {
  static override token = "constraint"
  override token = "constraint"
  private _sxType: PcbConstraintType
  private _sxUuid?: Uuid
  private _sxMembers: PcbConstraintMembers
  private _sxValue?: PcbConstraintValue
  private _sxDriving?: PcbConstraintDriving

  constructor(params: PcbConstraintConstructorParams) {
    super()
    this._sxType =
      typeof params.type === "string"
        ? new PcbConstraintType(params.type)
        : params.type
    this.uuid = params.uuid
    this._sxMembers = Array.isArray(params.members)
      ? new PcbConstraintMembers(params.members)
      : params.members
    this.value = params.value
    this.driving = params.driving
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PcbConstraint {
    for (const child of primitives) {
      if (
        !Array.isArray(child) ||
        typeof child[0] !== "string" ||
        !supported.has(child[0])
      ) {
        throw new Error("unsupported PCB constraint child")
      }
    }
    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitives, this.token)
    for (const [name, entries] of Object.entries(arrayPropertyMap)) {
      if (entries.length > 1)
        throw new Error(`repeated constraint child "${name}"`)
    }
    if (
      !(propertyMap.type instanceof PcbConstraintType) ||
      !(propertyMap.members instanceof PcbConstraintMembers)
    ) {
      throw new Error("a constraint requires type and members")
    }
    return new PcbConstraint({
      type: propertyMap.type,
      uuid: propertyMap.uuid as Uuid | undefined,
      members: propertyMap.members,
      value: propertyMap.value as PcbConstraintValue | undefined,
      driving: propertyMap.driving as PcbConstraintDriving | undefined,
    })
  }

  get type(): PcbConstraintKind {
    return this._sxType.value
  }
  set type(value: PcbConstraintKind) {
    this._sxType = new PcbConstraintType(value)
  }
  get uuid(): Uuid | undefined {
    return this._sxUuid
  }
  set uuid(value: string | Uuid | undefined) {
    this._sxUuid = typeof value === "string" ? new Uuid(value) : value
  }
  get members(): PcbConstraintMember[] {
    return this._sxMembers.getChildren()
  }
  set members(value: PcbConstraintMemberParams[]) {
    this._sxMembers = new PcbConstraintMembers(value)
  }
  // Keep the file's millimetres or degrees. No conversion to internal board units.
  get value(): number | undefined {
    return this._sxValue?.value
  }
  set value(value: number | PcbConstraintValue | undefined) {
    this._sxValue =
      typeof value === "number" ? new PcbConstraintValue(value) : value
  }
  get driving(): boolean | undefined {
    return this._sxDriving?.value
  }
  set driving(value: boolean | PcbConstraintDriving | undefined) {
    this._sxDriving =
      typeof value === "boolean" ? new PcbConstraintDriving(value) : value
  }

  override getChildren(): SxClass[] {
    const result: SxClass[] = [this._sxType]
    if (this._sxUuid) result.push(this._sxUuid)
    result.push(this._sxMembers)
    if (this._sxValue) result.push(this._sxValue)
    if (this._sxDriving) result.push(this._sxDriving)
    return result
  }
}
SxClass.register(PcbConstraint)
