import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { quoteSExprString } from "../utils/quoteSExprString"

const anchors = [
  "whole",
  "start",
  "end",
  "mid",
  "center",
  "radius",
  "vertex",
] as const
export type PcbConstraintAnchor = (typeof anchors)[number]

export interface PcbConstraintMemberParams {
  uuid: string
  anchor: PcbConstraintAnchor
  index?: number
}

export class PcbConstraintMember extends SxClass {
  static override token = "member"
  static override parentToken = "members"
  override token = "member"

  uuid: string
  anchor: PcbConstraintAnchor
  index?: number

  constructor(params: PcbConstraintMemberParams) {
    super()
    this.uuid = params.uuid
    this.anchor = params.anchor
    this.index = params.index
    this.validate()
  }

  private validate() {
    if (!this.uuid || !anchors.includes(this.anchor)) {
      throw new Error("constraint member requires an item UUID and anchor")
    }
    if (
      this.index !== undefined &&
      (this.anchor !== "vertex" || !Number.isSafeInteger(this.index))
    ) {
      throw new Error("only a vertex member can have an integer index")
    }
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PcbConstraintMember {
    const [uuid, token, index] = primitives
    const anchor = anchors.find((a) => a === token)
    if (
      primitives.length > 3 ||
      typeof uuid !== "string" ||
      !anchor ||
      (index !== undefined && typeof index !== "number")
    ) {
      throw new Error("invalid constraint member")
    }
    return new PcbConstraintMember({ uuid, anchor, index })
  }

  override getString(): string {
    this.validate()
    const suffix = this.index === undefined ? "" : ` ${this.index}`
    return `(member ${quoteSExprString(this.uuid)} ${this.anchor}${suffix})`
  }
}
SxClass.register(PcbConstraintMember)
