import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import {
  PcbConstraintMember,
  type PcbConstraintMemberParams,
} from "./PcbConstraintMember"

export class PcbConstraintMembers extends SxClass {
  static override token = "members"
  static override parentToken = "constraint"
  override token = "members"

  private readonly items: PcbConstraintMember[]

  constructor(members: PcbConstraintMemberParams[]) {
    super()
    if (members.length === 0)
      throw new Error("a constraint requires at least one member")
    this.items = members.map((member) =>
      member instanceof PcbConstraintMember
        ? member
        : new PcbConstraintMember(member),
    )
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PcbConstraintMembers {
    const members = primitives.map((primitive) => {
      const member = SxClass.parsePrimitiveSexpr(primitive, {
        parentToken: this.token,
      })
      if (!(member instanceof PcbConstraintMember)) {
        throw new Error("constraint members expects member expressions")
      }
      return member
    })
    return new PcbConstraintMembers(members)
  }

  override getChildren(): PcbConstraintMember[] {
    return [...this.items]
  }
}
SxClass.register(PcbConstraintMembers)
