import type { ClaseAtaque, Clima, Estado, EstadSubible, Pantalla, Tipo } from './tipos'

export type EfectoEquipable =
    | { k: 'restos'; fr: number }
    | { k: 'potencia'; mult: number; tipo?: Tipo[]; clase?: ClaseAtaque; especie?: number[]; una?: boolean }
    | { k: 'vidaEsfera' }
    | { k: 'experto' }
    | { k: 'bandaFoco'; prob?: number }
    | { k: 'baya'; umbral: number; ps?: number; fr?: number }
    | { k: 'bayaResistencia'; tipo: Tipo }
    | { k: 'bayaEstad'; e: EstadSubible }
    | { k: 'velocidad'; mult: number; especie?: number[] }
    | { k: 'critico' }
    | { k: 'bayaEstado'; cura: Estado[] | 'confusion' | 'todos' }
    | { k: 'bayaPP' }
    | { k: 'orbe'; estado: Estado }
    | { k: 'lodo' }
    | { k: 'campana' }
    | { k: 'amedrenta'; prob: number }
    | { k: 'politica' }
    | { k: 'hierbaBlanca' }
    | { k: 'hierbaUnica' }
    | { k: 'precision'; mult: number }
    | { k: 'evasion'; mult: number }
    | { k: 'raizGrande' }
    | { k: 'extiende'; clima?: Clima; pantalla?: Pantalla }
    | { k: 'globo' }
    | { k: 'dado' }
    | { k: 'toxiestrella' }
    | { k: 'muda' }
    | { k: 'garraRapida' }
    | { k: 'estadistica'; e: EstadSubible[]; mult: number; especie?: number[] }

export interface ObjetoEquipable { n: string; efecto: EfectoEquipable }

type Fila = [string, string, EfectoEquipable]

const potenciaTipo = (t: Tipo, mult = 1.2, una = false): EfectoEquipable => ({ k: 'potencia', mult, tipo: [t], ...(una ? { una } : {}) })

const GENERALES: Fila[] = [
    ['leftovers', 'Restos', { k: 'restos', fr: 0.0625 }],
    ['life-orb', 'Vidasfera', { k: 'vidaEsfera' }],
    ['choice-band', 'Cinta Elegida', { k: 'potencia', mult: 1.5, clase: 'a' }],
    ['choice-specs', 'Gafas Elegidas', { k: 'potencia', mult: 1.5, clase: 'x' }],
    ['choice-scarf', 'Pañuelo Elegido', { k: 'velocidad', mult: 1.5 }],
    ['muscle-band', 'Cinta Fuerte', { k: 'potencia', mult: 1.1, clase: 'a' }],
    ['wise-glasses', 'Gafas Especiales', { k: 'potencia', mult: 1.1, clase: 'x' }],
    ['expert-belt', 'Cinta Experto', { k: 'experto' }],
    ['focus-sash', 'Banda Focus', { k: 'bandaFoco' }],
    ['focus-band', 'Cinta Focus', { k: 'bandaFoco', prob: 0.1 }],
    ['assault-vest', 'Chaleco Asalto', { k: 'estadistica', e: ['y'], mult: 1.5 }],
    ['light-ball', 'Bola Luminosa', { k: 'estadistica', e: ['a', 'x'], mult: 2, especie: [25] }],
    ['thick-club', 'Hueso Grueso', { k: 'estadistica', e: ['a'], mult: 2, especie: [104, 105] }],
    ['metal-powder', 'Polvo Metálico', { k: 'estadistica', e: ['d'], mult: 2, especie: [132] }],
    ['quick-powder', 'Polvo Veloz', { k: 'velocidad', mult: 2, especie: [132] }],
    ['deep-sea-tooth', 'Diente Marino', { k: 'estadistica', e: ['x'], mult: 2, especie: [366] }],
    ['deep-sea-scale', 'Escama Marina', { k: 'estadistica', e: ['y'], mult: 2, especie: [366] }],
    ['soul-dew', 'Rocío Bondad', { k: 'estadistica', e: ['x', 'y'], mult: 1.5, especie: [380, 381] }],
    ['adamant-orb', 'Diamansfera', { k: 'potencia', mult: 1.2, tipo: ['Acero', 'Dragón'], especie: [483] }],
    ['lustrous-orb', 'Lustresfera', { k: 'potencia', mult: 1.2, tipo: ['Agua', 'Dragón'], especie: [484] }],
    ['griseous-orb', 'Griseosfera', { k: 'potencia', mult: 1.2, tipo: ['Fantasma', 'Dragón'], especie: [487] }],
    ['scope-lens', 'Periscopio', { k: 'critico' }],
    ['razor-claw', 'Garra Afilada', { k: 'critico' }],
    ['wide-lens', 'Lupa', { k: 'precision', mult: 1.1 }],
    ['quick-claw', 'Garra Rápida', { k: 'garraRapida' }],
    ['shell-bell', 'Campana Concha', { k: 'campana' }],
    ['black-sludge', 'Lodo Negro', { k: 'lodo' }],
    ['kings-rock', 'Roca del Rey', { k: 'amedrenta', prob: 0.1 }],
    ['razor-fang', 'Colmillo Agudo', { k: 'amedrenta', prob: 0.1 }],
    ['bright-powder', 'Polvo Brillo', { k: 'evasion', mult: 0.9 }],
    ['lax-incense', 'Incienso Suave', { k: 'evasion', mult: 0.9 }],
    ['weakness-policy', 'Seguro Debilidad', { k: 'politica' }],
    ['air-balloon', 'Globo Helio', { k: 'globo' }],
    ['toxic-orb', 'Toxiesfera', { k: 'orbe', estado: 'toxico' }],
    ['flame-orb', 'Llamasfera', { k: 'orbe', estado: 'quemar' }],
    ['iron-ball', 'Bola Férrea', { k: 'velocidad', mult: 0.5 }],
    ['lagging-tail', 'Cola Plúmbea', { k: 'velocidad', mult: 0.1 }],
    ['macho-brace', 'Brazal Firme', { k: 'velocidad', mult: 0.5 }],
    ['power-weight', 'Pesa Recia', { k: 'velocidad', mult: 0.5 }],
    ['power-bracer', 'Brazal Recio', { k: 'velocidad', mult: 0.5 }],
    ['power-belt', 'Cinturón Recio', { k: 'velocidad', mult: 0.5 }],
    ['power-lens', 'Lente Recia', { k: 'velocidad', mult: 0.5 }],
    ['power-band', 'Banda Recia', { k: 'velocidad', mult: 0.5 }],
    ['power-anklet', 'Franja Recia', { k: 'velocidad', mult: 0.5 }],
    ['light-clay', 'Arcilla Luz', { k: 'extiende', pantalla: 'reflejo' }],
    ['heat-rock', 'Roca Calor', { k: 'extiende', clima: 'sol' }],
    ['damp-rock', 'Roca Lluvia', { k: 'extiende', clima: 'lluvia' }],
    ['smooth-rock', 'Roca Suave', { k: 'extiende', clima: 'arena' }],
    ['icy-rock', 'Roca Helada', { k: 'extiende', clima: 'granizo' }],
    ['loaded-dice', 'Dado Trucado', { k: 'dado' }],
    ['shed-shell', 'Muda Concha', { k: 'muda' }],
    ['sticky-barb', 'Toxiestrella', { k: 'toxiestrella' }],
    ['big-root', 'Raíz Grande', { k: 'raizGrande' }],
    ['white-herb', 'Hierba Blanca', { k: 'hierbaBlanca' }],
    ['power-herb', 'Hierba Única', { k: 'hierbaUnica' }],
]

const POTENCIADORES: [string, string, Tipo][] = [
    ['silk-scarf', 'Pañuelo Seda', 'Normal'], ['charcoal', 'Carbón', 'Fuego'], ['mystic-water', 'Agua Mística', 'Agua'],
    ['magnet', 'Imán', 'Eléctrico'], ['miracle-seed', 'Semilla Milagro', 'Planta'], ['never-melt-ice', 'Antiderretir', 'Hielo'],
    ['black-belt', 'Cinturón Negro', 'Lucha'], ['poison-barb', 'Flecha Venenosa', 'Veneno'], ['soft-sand', 'Arena Fina', 'Tierra'],
    ['sharp-beak', 'Pico Afilado', 'Volador'], ['twisted-spoon', 'Cuchara Torcida', 'Psíquico'], ['silver-powder', 'Polvo Plata', 'Bicho'],
    ['hard-stone', 'Piedra Dura', 'Roca'], ['spell-tag', 'Hechizo', 'Fantasma'], ['dragon-fang', 'Colmillo Dragón', 'Dragón'],
    ['black-glasses', 'Gafas de Sol', 'Siniestro'], ['metal-coat', 'Revestimiento Metálico', 'Acero'], ['fairy-feather', 'Pluma Feérica', 'Hada'],
    ['flame-plate', 'Tabla Llama', 'Fuego'], ['splash-plate', 'Tabla Linfa', 'Agua'], ['zap-plate', 'Tabla Trueno', 'Eléctrico'],
    ['meadow-plate', 'Tabla Pradal', 'Planta'], ['icicle-plate', 'Tabla Helada', 'Hielo'], ['fist-plate', 'Tabla Puño', 'Lucha'],
    ['toxic-plate', 'Tabla Tóxica', 'Veneno'], ['earth-plate', 'Tabla Terrax', 'Tierra'], ['sky-plate', 'Tabla Cielo', 'Volador'],
    ['mind-plate', 'Tabla Mental', 'Psíquico'], ['insect-plate', 'Tabla Bicho', 'Bicho'], ['stone-plate', 'Tabla Pétrea', 'Roca'],
    ['spooky-plate', 'Tabla Sombra', 'Fantasma'], ['draco-plate', 'Tabla Draco', 'Dragón'], ['dread-plate', 'Tabla Oscura', 'Siniestro'],
    ['iron-plate', 'Tabla Hierro', 'Acero'], ['pixie-plate', 'Tabla Duende', 'Hada'], ['sea-incense', 'Incienso Marino', 'Agua'],
    ['wave-incense', 'Incienso Aqua', 'Agua'], ['rose-incense', 'Incienso Floral', 'Planta'], ['odd-incense', 'Incienso Raro', 'Psíquico'],
    ['rock-incense', 'Incienso Roca', 'Roca'],
]

const TIPOS: Tipo[] = ['Normal', 'Fuego', 'Agua', 'Eléctrico', 'Planta', 'Hielo', 'Lucha', 'Veneno', 'Tierra', 'Volador', 'Psíquico', 'Bicho', 'Roca', 'Fantasma', 'Dragón', 'Siniestro', 'Acero', 'Hada']
const TIPOS_EN = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy']

const GEMAS: Fila[] = TIPOS.map((t, i) => [`${TIPOS_EN[i]}-gem`, `Gema ${t}`, potenciaTipo(t, 1.3, true)])
const BAYAS_CURA: Fila[] = [
    ['oran-berry', 'Baya Oran', { k: 'baya', umbral: 0.5, ps: 10 }],
    ['sitrus-berry', 'Baya Sitrus', { k: 'baya', umbral: 0.5, fr: 0.25 }],
    ['figy-berry', 'Baya Figy', { k: 'baya', umbral: 0.25, fr: 1 / 3 }],
    ['wiki-berry', 'Baya Wiki', { k: 'baya', umbral: 0.25, fr: 1 / 3 }],
    ['mago-berry', 'Baya Mago', { k: 'baya', umbral: 0.25, fr: 1 / 3 }],
    ['aguav-berry', 'Baya Aguav', { k: 'baya', umbral: 0.25, fr: 1 / 3 }],
    ['iapapa-berry', 'Baya Iapapa', { k: 'baya', umbral: 0.25, fr: 1 / 3 }],
    ['berry-juice', 'Zumo de Baya', { k: 'baya', umbral: 0.5, ps: 20 }],
    ['liechi-berry', 'Baya Liechi', { k: 'bayaEstad', e: 'a' }],
    ['ganlon-berry', 'Baya Ganlon', { k: 'bayaEstad', e: 'd' }],
    ['salac-berry', 'Baya Salac', { k: 'bayaEstad', e: 's' }],
    ['petaya-berry', 'Baya Petaya', { k: 'bayaEstad', e: 'x' }],
    ['apicot-berry', 'Baya Apicot', { k: 'bayaEstad', e: 'y' }],
]

const BAYAS_ESTADO: Fila[] = [
    ['cheri-berry', 'Baya Cheri', { k: 'bayaEstado', cura: ['paralizar'] }],
    ['chesto-berry', 'Baya Chesto', { k: 'bayaEstado', cura: ['dormir'] }],
    ['pecha-berry', 'Baya Pecha', { k: 'bayaEstado', cura: ['envenenar', 'toxico'] }],
    ['rawst-berry', 'Baya Rawst', { k: 'bayaEstado', cura: ['quemar'] }],
    ['aspear-berry', 'Baya Aspear', { k: 'bayaEstado', cura: ['congelar'] }],
    ['leppa-berry', 'Baya Leppa', { k: 'bayaPP' }],
    ['persim-berry', 'Baya Persim', { k: 'bayaEstado', cura: 'confusion' }],
    ['lum-berry', 'Baya Lum', { k: 'bayaEstado', cura: 'todos' }],
]

const BAYAS_RESISTENCIA: [string, string, Tipo][] = [
    ['occa-berry', 'Baya Occa', 'Fuego'], ['passho-berry', 'Baya Passho', 'Agua'], ['wacan-berry', 'Baya Wacan', 'Eléctrico'],
    ['rindo-berry', 'Baya Rindo', 'Planta'], ['yache-berry', 'Baya Yache', 'Hielo'], ['chople-berry', 'Baya Chople', 'Lucha'],
    ['kebia-berry', 'Baya Kebia', 'Veneno'], ['shuca-berry', 'Baya Shuca', 'Tierra'], ['coba-berry', 'Baya Coba', 'Volador'],
    ['payapa-berry', 'Baya Payapa', 'Psíquico'], ['tanga-berry', 'Baya Tanga', 'Bicho'], ['charti-berry', 'Baya Charti', 'Roca'],
    ['kasib-berry', 'Baya Kasib', 'Fantasma'], ['haban-berry', 'Baya Haban', 'Dragón'], ['colbur-berry', 'Baya Colbur', 'Siniestro'],
    ['babiri-berry', 'Baya Babiri', 'Acero'], ['roseli-berry', 'Baya Roseli', 'Hada'], ['chilan-berry', 'Baya Chilan', 'Normal'],
]

const TODAS: Fila[] = [
    ...GENERALES,
    ...POTENCIADORES.map(([id, n, t]): Fila => [id, n, potenciaTipo(t)]),
    ...GEMAS,
    ...BAYAS_CURA,
    ...BAYAS_ESTADO,
    ...BAYAS_RESISTENCIA.map(([id, n, t]): Fila => [id, n, { k: 'bayaResistencia', tipo: t }]),
]

const ELECCION = ['choice-band', 'choice-specs', 'choice-scarf']

export const OBJETOS_EQUIPABLES: Record<string, ObjetoEquipable> = Object.fromEntries(
    TODAS.map(([id, n, efecto]) => [id, { n, efecto }]),
)

export const esObjetoElegido = (id?: string) => !!id && ELECCION.includes(id)

const normalizarObjeto = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')
const OBJETO_POR_NOMBRE = new Map(Object.entries(OBJETOS_EQUIPABLES).flatMap(([id, ob]) => [[normalizarObjeto(id), id], [normalizarObjeto(ob.n), id]] as [string, string][]))

export const claveDeObjeto = (texto: string): string | undefined => (OBJETOS_EQUIPABLES[texto] ? texto : OBJETO_POR_NOMBRE.get(normalizarObjeto(texto)))