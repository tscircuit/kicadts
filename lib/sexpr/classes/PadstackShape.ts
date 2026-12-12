import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"

const SHAPES = [
  "circle",
  "rect",
  "oval",
  "trapezoid",
  "roundrect",
  "custom",
] as const

export type PadstackShapeName = (typeof SHAPES)[number]

export class PadstackShape extends SxClass {
  static override token = "shape"
  static override parentToken = "layer"
  token = "shape"

  constructor(public name: PadstackShapeName) {
    super()
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PadstackShape {
    const name = SHAPES.find((shape) => shape === primitives[0])
    if (primitives.length !== 1 || name === undefined)
      throw new Error("Invalid padstack layer shape")
    return new PadstackShape(name)
  }

  override getString(): string {
    return `(shape ${this.name})`
  }
}
SxClass.register(PadstackShape)
