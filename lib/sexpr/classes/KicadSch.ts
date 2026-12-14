import { SxClass } from "../base-classes/SxClass"
import type { PrimitiveSExpr } from "../parseToPrimitiveSExpr"
import { Image } from "./Image"
import { Bus } from "./Bus"
import { BusAlias } from "./BusAlias"
import { BusEntry } from "./BusEntry"
import { KicadSchGenerator } from "./KicadSchGenerator"
import { KicadSchGeneratorVersion } from "./KicadSchGeneratorVersion"
import { KicadSchVersion } from "./KicadSchVersion"
import { LibSymbols } from "./LibSymbols"
import { Paper } from "./Paper"
import { Property } from "./Property"
import { Label } from "./Label"
import { GlobalLabel } from "./GlobalLabel"
import { NetclassFlag } from "./NetclassFlag"
import { RuleArea } from "./RuleArea"
import { SchematicSymbol } from "./Symbol"
import { SchematicText } from "./SchematicText"
import { Sheet } from "./Sheet"
import { EmbeddedFonts } from "./EmbeddedFonts"
import { SheetInstances } from "./SheetInstances"
import { TitleBlock } from "./TitleBlock"
import { Uuid } from "./Uuid"
import { Wire } from "./Wire"
import { Junction } from "./Junction"
import { NoConnect } from "./NoConnect"
import { Polyline } from "./Polyline"
import { SchematicArc } from "./SchematicArc"
import { SchematicRectangle } from "./SchematicRectangle"
import { SchematicTextBox } from "./SchematicTextBox"
import { SchematicTable } from "./SchematicTable"
import { LegacySymbolInstances } from "./LegacySymbolInstances"

const SINGLE_CHILD_TOKENS = new Set([
  "version",
  "generator",
  "generator_version",
  "uuid",
  "paper",
  "title_block",
  "lib_symbols",
  "embedded_fonts",
  "symbol_instances",
])

const MULTI_CHILD_TOKENS = new Set([
  "bus_alias",
  "property",
  "image",
  "sheet",
  "symbol",
  "text",
  "label",
  "global_label",
  "netclass_flag",
  "rule_area",
  "junction",
  "bus_entry",
  "bus",
  "wire",
  "no_connect",
  "sheet_instances",
  "arc",
  "polyline",
  "rectangle",
  "text_box",
  "table",
])

const SUPPORTED_CHILD_TOKENS = new Set([
  ...SINGLE_CHILD_TOKENS,
  ...MULTI_CHILD_TOKENS,
])

export interface KicadSchConstructorParams {
  busAliases?: BusAlias[]
  version?: number | KicadSchVersion
  generator?: string | KicadSchGenerator
  generatorVersion?: string | KicadSchGeneratorVersion
  uuid?: string | Uuid
  paper?: Paper
  titleBlock?: TitleBlock
  libSymbols?: LibSymbols
  sheetInstances?: SheetInstances | SheetInstances[]
  embeddedFonts?: EmbeddedFonts
  symbolInstances?: LegacySymbolInstances
  properties?: Property[]
  images?: Image[]
  sheets?: Sheet[]
  symbols?: SchematicSymbol[]
  texts?: SchematicText[]
  labels?: Label[]
  globalLabels?: GlobalLabel[]
  netclassFlags?: NetclassFlag[]
  ruleAreas?: RuleArea[]
  busEntries?: BusEntry[]
  buses?: Bus[]
  wires?: Wire[]
  junctions?: Junction[]
  noConnects?: NoConnect[]
  arcs?: SchematicArc[]
  polylines?: Polyline[]
  rectangles?: SchematicRectangle[]
  textBoxes?: SchematicTextBox[]
  tables?: SchematicTable[]
}

export class KicadSch extends SxClass {
  static override token = "kicad_sch"
  token = "kicad_sch"

  private _sxVersion?: KicadSchVersion
  private _sxGenerator?: KicadSchGenerator
  private _sxGeneratorVersion?: KicadSchGeneratorVersion
  private _sxUuid?: Uuid
  private _sxPaper?: Paper
  private _sxTitleBlock?: TitleBlock
  private _sxLibSymbols?: LibSymbols
  private _busAliases: BusAlias[] = []
  private _sheetInstances: SheetInstances[] = []
  private _sxEmbeddedFonts?: EmbeddedFonts
  private _sxSymbolInstances?: LegacySymbolInstances
  private _properties: Property[] = []
  private _images: Image[] = []
  private _sheets: Sheet[] = []
  private _symbols: SchematicSymbol[] = []
  private _texts: SchematicText[] = []
  private _labels: Label[] = []
  private _globalLabels: GlobalLabel[] = []
  private _netclassFlags: NetclassFlag[] = []
  private _ruleAreas: RuleArea[] = []
  private _busEntries: BusEntry[] = []
  private _buses: Bus[] = []
  private _wires: Wire[] = []
  private _junctions: Junction[] = []
  private _noConnects: NoConnect[] = []
  private _arcs: SchematicArc[] = []
  private _polylines: Polyline[] = []
  private _rectangles: SchematicRectangle[] = []
  private _textBoxes: SchematicTextBox[] = []
  private _tables: SchematicTable[] = []

  constructor(params: KicadSchConstructorParams = {}) {
    super()

    if (params.busAliases !== undefined) {
      this.busAliases = params.busAliases
    }

    if (params.version instanceof KicadSchVersion) {
      this._sxVersion = params.version
    } else if (params.version !== undefined) {
      this.version = params.version
    }

    if (params.generator instanceof KicadSchGenerator) {
      this._sxGenerator = params.generator
    } else if (params.generator !== undefined) {
      this.generator = params.generator
    }

    if (params.generatorVersion instanceof KicadSchGeneratorVersion) {
      this._sxGeneratorVersion = params.generatorVersion
    } else if (params.generatorVersion !== undefined) {
      this.generatorVersion = params.generatorVersion
    }

    if (params.uuid !== undefined) {
      this.uuid = params.uuid
    }

    if (params.paper !== undefined) {
      this.paper = params.paper
    }

    if (params.titleBlock !== undefined) {
      this.titleBlock = params.titleBlock
    }

    if (params.libSymbols !== undefined) {
      this.libSymbols = params.libSymbols
    }

    if (params.sheetInstances !== undefined) {
      this.sheetInstances = params.sheetInstances
    }

    if (params.embeddedFonts !== undefined) {
      this.embeddedFonts = params.embeddedFonts
    }

    if (params.symbolInstances !== undefined) {
      this.symbolInstances = params.symbolInstances
    }

    if (params.properties !== undefined) {
      this.properties = params.properties
    }

    if (params.images !== undefined) {
      this.images = params.images
    }

    if (params.sheets !== undefined) {
      this.sheets = params.sheets
    }

    if (params.symbols !== undefined) {
      this.symbols = params.symbols
    }

    if (params.texts !== undefined) {
      this.texts = params.texts
    }

    if (params.labels !== undefined) {
      this.labels = params.labels
    }

    if (params.globalLabels !== undefined) {
      this.globalLabels = params.globalLabels
    }

    if (params.netclassFlags !== undefined) {
      this.netclassFlags = params.netclassFlags
    }

    if (params.ruleAreas !== undefined) {
      this.ruleAreas = params.ruleAreas
    }

    if (params.busEntries !== undefined) {
      this.busEntries = params.busEntries
    }

    if (params.buses !== undefined) {
      this.buses = params.buses
    }

    if (params.wires !== undefined) {
      this.wires = params.wires
    }

    if (params.junctions !== undefined) {
      this.junctions = params.junctions
    }

    if (params.noConnects !== undefined) {
      this.noConnects = params.noConnects
    }

    if (params.arcs !== undefined) {
      this.arcs = params.arcs
    }

    if (params.polylines !== undefined) {
      this.polylines = params.polylines
    }

    if (params.rectangles !== undefined) {
      this.rectangles = params.rectangles
    }

    if (params.textBoxes !== undefined) {
      this.textBoxes = params.textBoxes
    }
    if (params.tables !== undefined) {
      this.tables = params.tables
    }
  }

  static override fromSexprPrimitives(
    primitiveSexprs: PrimitiveSExpr[],
  ): KicadSch {
    for (const primitive of primitiveSexprs) {
      if (!Array.isArray(primitive)) {
        throw new Error(
          `kicad_sch encountered unexpected primitive child: ${JSON.stringify(primitive)}`,
        )
      }
      if (primitive.length === 0 || typeof primitive[0] !== "string") {
        throw new Error(
          `kicad_sch encountered invalid child expression: ${JSON.stringify(primitive)}`,
        )
      }
    }

    const { propertyMap, arrayPropertyMap } =
      SxClass.parsePrimitivesToClassProperties(primitiveSexprs, this.token)

    for (const token of Object.keys(propertyMap)) {
      if (!SUPPORTED_CHILD_TOKENS.has(token)) {
        throw new Error(
          `kicad_sch encountered unsupported child token "${token}"`,
        )
      }
    }

    for (const [token, entries] of Object.entries(arrayPropertyMap)) {
      if (!SUPPORTED_CHILD_TOKENS.has(token)) {
        throw new Error(
          `kicad_sch encountered unsupported child token "${token}"`,
        )
      }
      if (!MULTI_CHILD_TOKENS.has(token) && entries.length > 1) {
        throw new Error(
          `kicad_sch does not support repeated child token "${token}"`,
        )
      }
    }

    return new KicadSch({
      busAliases: (arrayPropertyMap.bus_alias as BusAlias[]) ?? [],
      version: propertyMap.version as KicadSchVersion | undefined,
      generator: propertyMap.generator as KicadSchGenerator | undefined,
      generatorVersion: propertyMap.generator_version as
        | KicadSchGeneratorVersion
        | undefined,
      uuid: propertyMap.uuid as Uuid | undefined,
      paper: propertyMap.paper as Paper | undefined,
      titleBlock: propertyMap.title_block as TitleBlock | undefined,
      libSymbols: propertyMap.lib_symbols as LibSymbols | undefined,
      sheetInstances: arrayPropertyMap.sheet_instances as
        | SheetInstances[]
        | undefined,
      embeddedFonts: propertyMap.embedded_fonts as EmbeddedFonts | undefined,
      symbolInstances: propertyMap.symbol_instances as
        | LegacySymbolInstances
        | undefined,
      properties: (arrayPropertyMap.property as Property[]) ?? [],
      images: (arrayPropertyMap.image as Image[]) ?? [],
      sheets: (arrayPropertyMap.sheet as Sheet[]) ?? [],
      symbols: (arrayPropertyMap.symbol as SchematicSymbol[]) ?? [],
      texts: (arrayPropertyMap.text as SchematicText[]) ?? [],
      labels: (arrayPropertyMap.label as Label[]) ?? [],
      globalLabels: (arrayPropertyMap.global_label as GlobalLabel[]) ?? [],
      netclassFlags: (arrayPropertyMap.netclass_flag as NetclassFlag[]) ?? [],
      ruleAreas: (arrayPropertyMap.rule_area as RuleArea[]) ?? [],
      junctions: (arrayPropertyMap.junction as Junction[]) ?? [],
      busEntries: (arrayPropertyMap.bus_entry as BusEntry[]) ?? [],
      buses: (arrayPropertyMap.bus as Bus[]) ?? [],
      wires: (arrayPropertyMap.wire as Wire[]) ?? [],
      noConnects: (arrayPropertyMap.no_connect as NoConnect[]) ?? [],
      arcs: (arrayPropertyMap.arc as SchematicArc[]) ?? [],
      polylines: (arrayPropertyMap.polyline as Polyline[]) ?? [],
      rectangles: (arrayPropertyMap.rectangle as SchematicRectangle[]) ?? [],
      textBoxes: (arrayPropertyMap.text_box as SchematicTextBox[]) ?? [],
      tables: (arrayPropertyMap.table as SchematicTable[]) ?? [],
    })
  }

  get busAliases(): BusAlias[] {
    return [...this._busAliases]
  }

  set busAliases(value: BusAlias[]) {
    this._busAliases = [...value]
  }

  get version(): number | undefined {
    return this._sxVersion?.value
  }

  set version(value: number | undefined) {
    this._sxVersion =
      value === undefined ? undefined : new KicadSchVersion(value)
  }

  get generator(): string | undefined {
    return this._sxGenerator?.value
  }

  set generator(value: string | undefined) {
    this._sxGenerator =
      value === undefined ? undefined : new KicadSchGenerator(value)
  }

  get generatorVersion(): string | undefined {
    return this._sxGeneratorVersion?.value
  }

  set generatorVersion(value: string | undefined) {
    this._sxGeneratorVersion =
      value === undefined ? undefined : new KicadSchGeneratorVersion(value)
  }

  get uuid(): Uuid | undefined {
    return this._sxUuid
  }

  set uuid(value: Uuid | string | undefined) {
    if (value === undefined) {
      this._sxUuid = undefined
      return
    }
    this._sxUuid = value instanceof Uuid ? value : new Uuid(value)
  }

  get paper(): Paper | undefined {
    return this._sxPaper
  }

  set paper(value: Paper | undefined) {
    this._sxPaper = value
  }

  get titleBlock(): TitleBlock | undefined {
    return this._sxTitleBlock
  }

  set titleBlock(value: TitleBlock | undefined) {
    this._sxTitleBlock = value
  }

  get libSymbols(): LibSymbols | undefined {
    return this._sxLibSymbols
  }

  set libSymbols(value: LibSymbols | undefined) {
    this._sxLibSymbols = value
  }

  get sheetInstances(): SheetInstances[] {
    return [...this._sheetInstances]
  }

  set sheetInstances(value: SheetInstances | SheetInstances[] | undefined) {
    if (value === undefined) {
      this._sheetInstances = []
      return
    }
    this._sheetInstances = Array.isArray(value) ? [...value] : [value]
  }

  get embeddedFonts(): EmbeddedFonts | undefined {
    return this._sxEmbeddedFonts
  }

  get symbolInstances(): LegacySymbolInstances | undefined {
    return this._sxSymbolInstances
  }

  set symbolInstances(value: LegacySymbolInstances | undefined) {
    this._sxSymbolInstances = value
  }

  set embeddedFonts(value: EmbeddedFonts | undefined) {
    this._sxEmbeddedFonts = value
  }

  get properties(): Property[] {
    return [...this._properties]
  }

  set properties(value: Property[]) {
    this._properties = [...value]
  }

  get images(): Image[] {
    return [...this._images]
  }

  set images(value: Image[]) {
    this._images = [...value]
  }

  get sheets(): Sheet[] {
    return [...this._sheets]
  }

  set sheets(value: Sheet[]) {
    this._sheets = [...value]
  }

  get symbols(): SchematicSymbol[] {
    return [...this._symbols]
  }

  set symbols(value: SchematicSymbol[]) {
    this._symbols = [...value]
  }

  get texts(): SchematicText[] {
    return [...this._texts]
  }

  set texts(value: SchematicText[]) {
    this._texts = [...value]
  }

  get labels(): Label[] {
    return [...this._labels]
  }

  set labels(value: Label[]) {
    this._labels = [...value]
  }

  get globalLabels(): GlobalLabel[] {
    return [...this._globalLabels]
  }

  set globalLabels(value: GlobalLabel[]) {
    this._globalLabels = [...value]
  }

  get netclassFlags(): NetclassFlag[] {
    return [...this._netclassFlags]
  }

  set netclassFlags(value: NetclassFlag[]) {
    this._netclassFlags = [...value]
  }

  get ruleAreas(): RuleArea[] {
    return [...this._ruleAreas]
  }

  set ruleAreas(value: RuleArea[]) {
    this._ruleAreas = [...value]
  }

  get junctions(): Junction[] {
    return [...this._junctions]
  }

  set junctions(value: Junction[]) {
    this._junctions = [...value]
  }

  get busEntries(): BusEntry[] {
    return [...this._busEntries]
  }

  set busEntries(value: BusEntry[]) {
    this._busEntries = [...value]
  }

  get buses(): Bus[] {
    return [...this._buses]
  }

  set buses(value: Bus[]) {
    this._buses = [...value]
  }

  get wires(): Wire[] {
    return [...this._wires]
  }

  set wires(value: Wire[]) {
    this._wires = [...value]
  }

  get noConnects(): NoConnect[] {
    return [...this._noConnects]
  }

  set noConnects(value: NoConnect[]) {
    this._noConnects = [...value]
  }

  get arcs(): SchematicArc[] {
    return [...this._arcs]
  }

  set arcs(value: SchematicArc[]) {
    this._arcs = [...value]
  }

  get polylines(): Polyline[] {
    return [...this._polylines]
  }

  set polylines(value: Polyline[]) {
    this._polylines = [...value]
  }

  get rectangles(): SchematicRectangle[] {
    return [...this._rectangles]
  }

  set rectangles(value: SchematicRectangle[]) {
    this._rectangles = [...value]
  }

  get textBoxes(): SchematicTextBox[] {
    return [...this._textBoxes]
  }

  set textBoxes(value: SchematicTextBox[]) {
    this._textBoxes = [...value]
  }

  get tables(): SchematicTable[] {
    return [...this._tables]
  }

  set tables(value: SchematicTable[]) {
    this._tables = [...value]
  }

  override getChildren(): SxClass[] {
    const children: SxClass[] = []
    if (this._sxVersion) children.push(this._sxVersion)
    if (this._sxGenerator) children.push(this._sxGenerator)
    if (this._sxGeneratorVersion) children.push(this._sxGeneratorVersion)
    if (this._sxUuid) children.push(this._sxUuid)
    if (this._sxPaper) children.push(this._sxPaper)
    if (this._sxTitleBlock) children.push(this._sxTitleBlock)
    if (this._sxLibSymbols) children.push(this._sxLibSymbols)
    children.push(...this._busAliases)
    children.push(...this._sheetInstances)
    if (this._sxSymbolInstances) children.push(this._sxSymbolInstances)
    if (this._sxEmbeddedFonts) children.push(this._sxEmbeddedFonts)
    children.push(...this._properties)
    children.push(...this._images)
    children.push(...this._sheets)
    children.push(...this._symbols)
    children.push(...this._texts)
    children.push(...this._labels)
    children.push(...this._globalLabels)
    children.push(...this._netclassFlags)
    children.push(...this._ruleAreas)
    children.push(...this._junctions)
    children.push(...this._busEntries)
    children.push(...this._buses)
    children.push(...this._wires)
    children.push(...this._noConnects)
    children.push(...this._arcs)
    children.push(...this._polylines)
    children.push(...this._rectangles)
    children.push(...this._textBoxes)
    children.push(...this._tables)
    return children
  }
}
SxClass.register(KicadSch)
