import type { ClaseAtaque, EstadSubible, Movimiento, Pokemon } from './tipos'
import type { EfectoEquipable, ObjetoEquipable } from './objetosEquipables'
import { OBJETOS_EQUIPABLES } from './objetosEquipables'
import type { Tipo } from './tipos'
import { VENTAJAS } from './datos'

const efectividad = (t: Tipo, ts: Tipo[]) => ts.reduce((x, d) => x * (VENTAJAS[t]?.[d] ?? 1), 1)

export const objetoDe = (m: Pokemon): ObjetoEquipable | undefined => (m.obj ? OBJETOS_EQUIPABLES[m.obj] : undefined)

const efectoDe = <K extends EfectoEquipable['k']>(m: Pokemon, k: K) => {
    const e = objetoDe(m)?.efecto
    return e && e.k === k ? (e as Extract<EfectoEquipable, { k: K }>) : undefined
}

const aplicaEspecie = (m: Pokemon, especie?: number[]) => !especie || especie.includes(m.id)

export function multEstadObjeto(m: Pokemon, e: EstadSubible) {
    const f = efectoDe(m, 'estadistica')
    return f && f.e.includes(e) && aplicaEspecie(m, f.especie) ? f.mult : 1
}

export function multVelocidadObjeto(m: Pokemon) {
    const v = efectoDe(m, 'velocidad')
    return v && aplicaEspecie(m, v.especie) ? v.mult : 1
}

export function modificadorDanio(a: Pokemon, d: Pokemon, mov: Movimiento) {
    const k = mov.c as ClaseAtaque
    let mult = 1, gastaA = false, gastaD = false
    const p = efectoDe(a, 'potencia')
    if (p && aplicaEspecie(a, p.especie) && (!p.tipo || p.tipo.includes(mov.t)) && (!p.clase || p.clase === k)) { mult *= p.mult; gastaA = !!p.una }
    if (efectoDe(a, 'vidaEsfera')) mult *= 1.3
    const e = mov.t === 'Tierra' && efectoDe(d, 'globo') ? 0 : efectividad(mov.t, d.t)
    if (efectoDe(a, 'experto') && e > 1) mult *= 1.2
    const r = efectoDe(d, 'bayaResistencia')
    if (r && r.tipo === mov.t && (e > 1 || r.tipo === 'Normal')) { mult *= 0.5; gastaD = true }
    return { mult, gastaA, gastaD }
}

export const retrocesoVidaEsfera = (a: Pokemon) => (efectoDe(a, 'vidaEsfera') ? Math.max(1, Math.floor(a.st.hp / 10)) : 0)
export const curaRestos = (m: Pokemon) => {
    const r = efectoDe(m, 'restos')
    return r && m.hp > 0 && m.hp < m.st.hp ? Math.max(1, Math.floor(m.st.hp * r.fr)) : 0
}
export const tieneBandaFoco = (m: Pokemon) => !!efectoDe(m, 'bandaFoco') && m.hp === m.st.hp

export function bayaLista(m: Pokemon): { cura: number } | { estad: EstadSubible } | null {
    if (m.hp <= 0) return null
    const b = efectoDe(m, 'baya')
    if (b && m.hp <= m.st.hp * b.umbral && m.hp < m.st.hp) return { cura: Math.min(m.st.hp - m.hp, b.ps ?? Math.floor(m.st.hp * (b.fr ?? 0))) }
    const s = efectoDe(m, 'bayaEstad')
    if (s && m.hp <= m.st.hp * 0.25) return { estad: s.e }
    return null
}

export const tieneObjeto = <K extends EfectoEquipable['k']>(m: Pokemon, k: K) => efectoDe(m, k)
export const etapaCritObjeto = (m: Pokemon) => (efectoDe(m, 'critico') ? 1 : 0)
export const multPrecisionObjeto = (a: Pokemon, d: Pokemon) => (efectoDe(a, 'precision')?.mult ?? 1) * (efectoDe(d, 'evasion')?.mult ?? 1)
export const probAmedrentarObjeto = (m: Pokemon) => efectoDe(m, 'amedrenta')?.prob ?? 0
export const probBandaFoco = (m: Pokemon) => {
    const b = efectoDe(m, 'bandaFoco')
    return b ? (b.prob ?? (m.hp === m.st.hp ? 1 : 0)) : 0
}
export const extiendeClima = (m: Pokemon, c: string) => efectoDe(m, 'extiende')?.clima === c
export const extiendePantalla = (m: Pokemon) => !!efectoDe(m, 'extiende')?.pantalla
export const curaCampana = (m: Pokemon, dano: number) => (efectoDe(m, 'campana') && m.hp > 0 && m.hp < m.st.hp ? Math.max(1, Math.floor(dano / 8)) : 0)
export const multDrenaje = (m: Pokemon) => (efectoDe(m, 'raizGrande') ? 1.3 : 1)
export const bayaEstadoLista = (m: Pokemon, confuso: boolean) => {
    const b = efectoDe(m, 'bayaEstado')
    if (!b) return false
    if (b.cura === 'confusion') return confuso
    if (b.cura === 'todos') return !!m.estado || confuso
    return !!m.estado && b.cura.includes(m.estado)
}
export const hayGlobo = (m: Pokemon) => !!efectoDe(m, 'globo')
export const hayDado = (m: Pokemon) => !!efectoDe(m, 'dado')
export const lodoNegro = (m: Pokemon) => !!efectoDe(m, 'lodo')
export const orbeEstado = (m: Pokemon) => efectoDe(m, 'orbe')?.estado
export const garraRapida = (m: Pokemon) => !!efectoDe(m, 'garraRapida') && Math.random() < .2
