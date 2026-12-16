import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { PcbGeneralThickness } from "./PcbGeneralThickness"
import { PcbGeneralLegacyTeardrops } from "./PcbGeneralLegacyTeardrops"
import { registerNumericProperties } from "./registerNumericProperties"

const counters = ["drawings", "tracks", "zones", "modules", "nets"]
registerNumericProperties("general", counters)
const SINGLE_TOKENS = new Set(["thickness", "legacy_teardrops", ...counters])

export class PcbGeneral extends SxClass {
  static override token = "general"
  static override parentToken = "kicad_pcb"
  token = "general"

  counters: SxClass[] = []
  private _sxThickness?: PcbGeneralThickness
  private _sxLegacyTeardrops?: PcbGeneralLegacyTeardrops

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): PcbGeneral {
    const general = new PcbGeneral()
    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitiveSexprs, this.token)

    for (const token of Object.keys(propertyMap)) {
      if (!SINGLE_TOKENS.has(token)) {
        throw new Error(
          `general encountered unsupported child token "${token}"`,
        )
      }
    }

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SINGLE_TOKENS.has(token)) {
        throw new Error(
          `general encountered unsupported child token "${token}"`,
        )
      }
      if (entries.length > 1) {
        throw new Error(`general encountered repeated child token "${token}"`)
      }
    }

    general._sxThickness =
      (arrayPropertyMap.thickness?.[0] as PcbGeneralThickness | undefined) ??
      (propertyMap.thickness as PcbGeneralThickness | undefined)
    general._sxLegacyTeardrops =
      (arrayPropertyMap.legacy_teardrops?.[0] as
        | PcbGeneralLegacyTeardrops
        | undefined) ??
      (propertyMap.legacy_teardrops as PcbGeneralLegacyTeardrops | undefined)

    general.counters = counters.flatMap((name) => arrayPropertyMap[name] ?? [])
    return general
  }

  get thickness(): number | undefined {
    return this._sxThickness?.value
  }

  set thickness(value: number | undefined) {
    this._sxThickness =
      value === undefined ? undefined : new PcbGeneralThickness(value)
  }

  get legacyTeardrops(): boolean | undefined {
    return this._sxLegacyTeardrops?.enabled
  }

  set legacyTeardrops(value: boolean | undefined) {
    if (value === undefined) {
      this._sxLegacyTeardrops = undefined
      return
    }
    this._sxLegacyTeardrops = new PcbGeneralLegacyTeardrops(value)
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxThickness) children.push(this._sxThickness)
    if (this._sxLegacyTeardrops) children.push(this._sxLegacyTeardrops)
    return [...children, ...this.counters]
  }
}
SxClass.register(PcbGeneral)
