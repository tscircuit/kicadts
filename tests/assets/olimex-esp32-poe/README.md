# Olimex ESP32-PoE Rev M2 regression fixture

`ESP32-PoE_Rev_M2.kicad_sch` is the unmodified Olimex schematic from:

https://github.com/OLIMEX/ESP32-POE/blob/deb38a377d50eadb04ddc7118a17a5ae58b1ee53/HARDWARE/ESP32-PoE-hardware-revision-M2/ESP32-PoE_Rev_M2.kicad_sch

SHA-256: `d0804d05f8c9162df2ee2a03413409a8446c506aa6336f2967a72dc6525d1f0d`.

The hardware is licensed under Apache-2.0; the upstream license is included.

The bus regression extracts all 44 original `bus_entry` and 50 `bus` expressions without modifying their coordinates, stroke settings, or UUIDs. It deliberately isolates those expressions from unrelated unsupported schematic features. The SVG snapshots compare the original bus geometry with the parser's serialized geometry; they do not claim to render the complete schematic.
