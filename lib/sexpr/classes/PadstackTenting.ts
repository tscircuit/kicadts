import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Front } from "./Setup/Front"
import { Back } from "./Setup/Back"

export type PadstackTentingSetting = "yes" | "no" | "none"
export interface PadstackTentingParams {
  front?: PadstackTentingSetting
  back?: PadstackTentingSetting
}

export class PadstackTenting extends SxClass {
  static override token = "tenting"
  static override parentToken = "layer"
  token = "tenting"
  private _sxFront?: Front
  private _sxBack?: Back

  constructor({ front, back }: PadstackTentingParams = {}) {
    super()
    this.front = front
    this.back = back
  }

  static override fromSexprPrimitives(
    primitives: PrimitiveSExpr[],
  ): PadstackTenting {
    // KiCad also accepts the legacy list of tented faces here.
    if (primitives.every((child) => typeof child === "string")) {
      const tenting = new PadstackTenting()
      for (const face of primitives) {
        if (face === "front") tenting.front = "yes"
        else if (face === "back") tenting.back = "yes"
        else if (face === "none") {
          tenting.front = undefined
          tenting.back = undefined
        } else throw new Error("Invalid legacy padstack tenting face")
      }
      return tenting
    }
    if (primitives.some((child) => !Array.isArray(child) || child.length !== 2))
      throw new Error("padstack tenting requires per-face settings")
    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitives, this.token)
    for (const [token, children] of Object.entries(arrayPropertyMap)) {
      if ((token !== "front" && token !== "back") || children.length !== 1)
        throw new Error("padstack tenting accepts each face once")
    }
    const front = (propertyMap.front as Front | undefined)?.value
    const back = (propertyMap.back as Back | undefined)?.value
    if (
      (front !== undefined &&
        front !== "yes" &&
        front !== "no" &&
        front !== "none") ||
      (back !== undefined && back !== "yes" && back !== "no" && back !== "none")
    )
      throw new Error("padstack tenting faces must be yes, no or none")
    return new PadstackTenting({ front, back })
  }

  get front(): PadstackTentingSetting | undefined {
    return this._sxFront?.value as PadstackTentingSetting | undefined
  }
  set front(face: PadstackTentingSetting | undefined) {
    this._sxFront = face === undefined ? undefined : new Front(face)
  }
  get back(): PadstackTentingSetting | undefined {
    return this._sxBack?.value as PadstackTentingSetting | undefined
  }
  set back(face: PadstackTentingSetting | undefined) {
    this._sxBack = face === undefined ? undefined : new Back(face)
  }

  override getChildren(): SxClass[] {
    return [this._sxFront, this._sxBack].filter((child) => child !== undefined)
  }
}
SxClass.register(PadstackTenting)
