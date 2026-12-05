import { expect, test } from "bun:test"
import {
  KicadSymbolLib,
  SchematicSymbol,
  SxClass,
  SymbolUnitName,
} from "lib/sexpr"

// Named units, as in KiCad 10's Transistor_FET:Q_Dual_NMOS_PMOS_G1S2G2D2S1D1.
const dualMosfetLib = `(kicad_symbol_lib
  (version 20251024)
  (generator "kicad_symbol_editor")
  (generator_version "10.0")
  (symbol "Q_Dual_NMOS_PMOS"
    (in_bom yes)
    (on_board yes)
    (symbol "Q_Dual_NMOS_PMOS_1_1"
      (unit_name "NMOS")
      (pin input line
        (at -5.08 0 0)
        (length 2.54)
        (name "G1")
        (number "2")
      )
    )
    (symbol "Q_Dual_NMOS_PMOS_2_1"
      (unit_name "PMOS")
      (pin input line
        (at -5.08 0 0)
        (length 2.54)
        (name "G2")
        (number "4")
      )
    )
  )
)`

test("symbol units keep their unit_name", () => {
  const [lib] = SxClass.parse(dualMosfetLib)
  expect(lib).toBeInstanceOf(KicadSymbolLib)

  const [symbol] = (lib as KicadSymbolLib).symbols
  const [nmos, pmos] = symbol!.subSymbols
  expect(nmos!.unitName).toBe("NMOS")
  expect(pmos!.unitName).toBe("PMOS")
  expect(nmos!.pins).toHaveLength(1)

  const lines = nmos!.getString().split("\n")
  expect(lines[0]).toBe('(symbol "Q_Dual_NMOS_PMOS_1_1"')
  expect(lines[1]).toBe('  (unit_name "NMOS")')

  const [reparsed] = SxClass.parse((lib as KicadSymbolLib).getString())
  const units = (reparsed as KicadSymbolLib).symbols[0]!.subSymbols
  expect(units.map((unit) => unit.unitName)).toEqual(["NMOS", "PMOS"])
})

test("unit_name can be set and is always quoted", () => {
  const unit = new SchematicSymbol({ libraryId: "Q_1_1", unitName: "A" })
  expect(unit.unitName).toBe("A")
  expect(unit.getString()).toContain('(unit_name "A")')

  unit.unitName = new SymbolUnitName("Gate 2")
  expect(unit.getString()).toContain('(unit_name "Gate 2")')

  unit.unitName = undefined
  expect(unit.getString()).not.toContain("unit_name")
})
