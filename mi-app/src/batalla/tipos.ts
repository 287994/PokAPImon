export type Lado = 'p' | 'e' /* p = jugador, e = enemigo */

export type Entrenadores = Record<Lado, string> 
export type Tipo = 'Normal' | 'Planta' | 'Fuego' | 'Agua' | 'Hielo' | 'Eléctrico' | 'Lucha' | 'Veneno' | 'Tierra' | 'Volador' | 'Psíquico' | 'Bicho' | 'Roca' | 'Fantasma' | 'Dragón' | 'Siniestro' | 'Acero' | 'Hada'
export type Clase = 'a' | 'x' | 's'
export type Estado = 'quemar' | 'paralizar' | 'envenenar' | 'toxico' | 'dormir' | 'congelar'
export type Clima = 'sol' | 'lluvia' | 'arena' | 'granizo' | 'nieve'
export type Peligro = 'puas' | 'rocas' | 'veneno' | 'red'
export type Pantalla = 'reflejo' | 'luz' | 'velo'
export type ClaseAtaque = 'a' | 'x'
export type EstadBajable = 'a' | 'd' | 'x' | 'y' | 's' | 'p' | 'e'
export type EstadSubible = 'a' | 'd' | 'x' | 'y' | 's' | 'p' | 'e'

export interface FotogramaAtlas {
    filename: string
    sourceSize: { w: number; h: number }
    spriteSourceSize: { x: number; y: number; w: number; h: number }
    frame: { x: number; y: number; w: number; h: number }
}
export interface Atlas { textures: { frames: FotogramaAtlas[] }[] }

export interface CeldaAnim {
    target: number
    x: number
    y: number
    focus?: number
    zoomX?: number
    zoomY?: number
    graphicFrame?: number
    opacity?: number
    angle?: number
    mirror?: boolean
    blendType?: number
    locked?: boolean
    visible?: boolean
}
export interface EventoAnim { eventType: string; opacity?: number; duration?: number; resourceName?: string; volume?: number }
export interface DatosAnim {
    graphic: string
    frames: CeldaAnim[][]
    frameTimedEvents?: Record<string, EventoAnim[]>
}

export interface Movimiento {
    n: string
    t: Tipo
    p?: number
    pre?: number
    c: Clase
    pp: number
    fx: string
    st?: [EstadBajable, string, number?]
    su?: [EstadSubible, string, number?]
    prio?: number
    golpes?: [number, number]
    ko?: boolean
    retroceso?:number
    carga?: { mensaje: string}
    critico?: number
    id?: string
    estado?: [Estado, number]
    confunde?: number
    amedrenta?: number
    drena?: number
    ret?: number
    cura?: number
    suicida?: boolean
    recarga?: boolean
    invulnerable?: boolean
    cambios?: { yo?: [EstadSubible, number][]; rival?: [EstadSubible, number][]; prob?: number }
    clima?: Clima
    peligro?: Peligro
    pantalla?: Pantalla
    proteccion?: 'proteger' | 'aguante'
    espacio?: boolean
    viento?: boolean
    fijo?: number | 'nivel' | 'mitad' | 'igualar' | 'psywave' | 'x2a' | 'x2x' | 'x1.5' | 'sacrificio'
    variable?: string
    primerTurno?: boolean
    golpeBajo?: boolean
    cambia?: boolean
    arrastra?: boolean
    semilla?: boolean
    atrapa?: boolean
    enfoque?: boolean
    niebla?: boolean
    curaEquipo?: boolean
    descanso?: boolean
    pierdePS?: number
}
export interface MovimientoActivo extends Movimiento {
    cur: number
}

export type EstadBase = [number, number, number, number, number, number]
export interface Especie {
    n: string
    t: Tipo[]
    b: EstadBase
    m: string[]
}

export interface Estadisticas { hp: number; a: number; d: number; x: number; y: number; s: number }
export interface Etapas { a: number; d: number; x: number; y: number; s: number; p: number; e: number }

export interface Pokemon {
    id: number
    n: string
    nivel: number
    t: Tipo[]
    st: Estadisticas
    hp: number
    et: Etapas
    mov: MovimientoActivo[]
    lado: Lado
    obj?: string
    estado?: Estado
    dormido?: number
    toxico?: number
    confuso?: number
    amedrentado?: boolean
    cargando?: MovimientoActivo
    recargando?: boolean
    invulnerable?: boolean
    bloqueado?: MovimientoActivo
    protegido?: boolean
    aguanta?: boolean
    protecciones?: number
    semilla?: boolean
    atrapado?: number
    enfocado?: boolean
    turnos?: number
    movio?: boolean
    golpeado?: { k: 'a' | 'x'; v: number }
    objetoOriginal?: string
}

export interface MiembroEquipo { id: number; movs?: string[]; objeto?: string }
export type Mochila = Record<string, number>
import type { ConexionPVP } from '../services/pvpService'

export interface PartidaCombate {
    equipoAliado: MiembroEquipo[]
    equipoRival: MiembroEquipo[]
    nivel: number
    mochilaAliado?: Mochila
    mochilaRival?: Mochila
    pvp?: ConexionPVP // Si viene definido, el motor usa la conexión P2P en lugar de la IA
    onSalir?: () => void // Callback para cerrar la sala y regresar al menú al terminar el PVP
}

export type Accion = { k: 'm'; m: MovimientoActivo } | { k: 'o'; obj: string; i?: number } | { k: 'c'; i: number }

export interface ItemMenu<V> {
    titulo: string
    ventana: number
    tipo?: Tipo
    pp?: [number, number]
    v: V
    off?: boolean
    icono?: string
}

export interface Interfaz {
    decir(texto: string, espera?: number): Promise<void>
    fijarMensaje(texto: string): void
    elegir<V>(items: ItemMenu<V>[]): Promise<V>
    pintarVida(m: Pokemon, valorPS: number): void
    fijarActivo(m: Pokemon): void
    fijarEstado(m: Pokemon): void
    elegirEquipo(tarjetas: TarjetaEquipo[], opciones: { mensaje: string; cancelar: boolean }): Promise<number | null>
    elegirMochila(filas: FilaMochila[]): Promise<string | null>
}

export interface TarjetaEquipo {
    v: number
    n: string
    nivel: number
    hp: number
    max: number
    estado?: Estado
    icono?: string
    objeto?: { n: string; icono?: string }
    actual: boolean
    off: boolean
}

export interface FilaMochila {
    v: string
    n: string
    cant: number
    icono?: string
    descripcion: string
    categoria: string
    off: boolean
}
