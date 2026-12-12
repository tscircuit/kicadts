import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

export type PadstackModeName = "front_inner_back" | "custom"

export class PadstackMode extends SxClass {
  static override token = "mode"
  static override parentToken = "padstack"
  token = "mode"

  constructor(public name: PadstackModeName) {
    super()
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PadstackMode {
    const [name] = primitives
    if (
      primitives.length !== 1 ||
      (name !== "custom" && name !== "front_inner_back")
    )
      throw new Error("padstack mode must be custom or front_inner_back")
    return new PadstackMode(name)
  }

  override getString(): string {
    return `(mode ${this.name})`
  }
}
SxClass.register(PadstackMode)
