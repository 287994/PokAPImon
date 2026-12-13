import type { Clima, ClaseAtaque, Lado, MiembroEquipo, Movimiento, Pokemon, Tipo } from './tipos'
import { MOVS, VENTAJAS, especieDe } from './datos'
import { claveDeMovimiento, sugerenciasMovimiento } from './movimientos'
import { claveDeObjeto } from './objetosEquipables'
import { movimientosPorDefecto } from './pokedex'
import { modificadorDanio, multEstadObjeto, multVelocidadObjeto } from './objetos'

export const NIVEL_POR_DEFECTO = 50
export const limitarNivel = (n: number) => Math.max(1, Math.min(100, Math.round(Number.isFinite(n) ? n : NIVEL_POR_DEFECTO)))

export class ErrorEquipo extends Error { }

export const multEtapa = (s: number) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s))
export const nombre = (m: Pokemon) => (m.lado === 'e' ? m.n + ' rival' : m.n)
export const efectividad = (t: Tipo, ts: Tipo[]) => ts.reduce((x, d) => x * (VENTAJAS[t]?.[d] ?? 1), 1)
export const velocidad = (m: Pokemon) => m.st.s * multEtapa(m.et.s) * multVelocidadObjeto(m) * (m.estado === 'paralizar' ? .5 : 1)

export function calcularStats(id: number, nivel: number) {
    const b = especieDe(id).b
    const f = (x: number, ps = false) => Math.floor((2 * x + 15) * nivel / 100) + (ps ? nivel + 10 : 5)
    return { hp: f(b[0], true), a: f(b[1]), d: f(b[2]), x: f(b[3]), y: f(b[4]), s: f(b[5]) }
}

export function crearPokemon(id: number, lado: Lado, miembro: Omit<MiembroEquipo, 'id'> = {}, nivel: number = NIVEL_POR_DEFECTO): Pokemon {
    const st = calcularStats(id, nivel), e = especieDe(id)
    const pedidos = (miembro.movs ?? movimientosPorDefecto(e)).slice(0, 4)
    const objeto = !miembro.objeto ? undefined : claveDeObjeto(miembro.objeto)
    if (miembro.objeto && !objeto) throw new ErrorEquipo(`El objeto "${miembro.objeto}" de ${e.n} no existe en objetosEquipables.ts`)
    return {
        id, n: e.n, nivel, t: e.t, st, hp: st.hp, et: { a: 0, d: 0, x: 0, y: 0, s: 0, p: 0, e: 0 }, lado, obj: objeto, turnos: 0,
        mov: pedidos.map(texto => {
            const clave = claveDeMovimiento(texto)
            if (!clave) {
                const s = sugerenciasMovimiento(texto)
                throw new ErrorEquipo(`El movimiento "${texto}" de ${e.n} no existe en movimientos.ts${s.length ? `. ¿Quisiste decir: ${s.join(', ')}?` : ''}`)
            }
            return { ...MOVS[clave], cur: MOVS[clave].pp }
        }),
    }
}

export const crearEquipo = (miembros: MiembroEquipo[], lado: Lado, nivel: number = NIVEL_POR_DEFECTO) => miembros.slice(0, 6).map(m => crearPokemon(m.id, lado, m, limitarNivel(nivel)))

export interface ContextoDanio { clima?: Clima; reflejo?: boolean; luz?: boolean; velo?: boolean; critEtapa?: number; golpe?: number; rng?: () => number }

const PROB_CRITICO = [1 / 24, 1 / 8, 1 / 2, 1]
const MAGNITUDES: [number, number][] = [[10, 5], [30, 10], [50, 20], [70, 30], [90, 20], [110, 10], [150, 5]]

export function movimientoEfectivo(m: Movimiento, clima?: Clima): Movimiento {
    if (m.variable !== 'weather-ball' || !clima) return m
    const t: Tipo = clima === 'sol' ? 'Fuego' : clima === 'lluvia' ? 'Agua' : clima === 'arena' ? 'Roca' : 'Hielo'
    return { ...m, t }
}

export function poderDe(a: Pokemon, d: Pokemon, m: Movimiento, ctx: ContextoDanio = {}) {
    const p = m.p ?? 0
    const ratio = (x: Pokemon) => x.hp / x.st.hp
    switch (m.variable) {
        case 'ps': return Math.max(1, Math.floor(150 * ratio(a)))
        case 'azote': { const r = Math.floor(48 * ratio(a)); return r < 2 ? 200 : r < 5 ? 150 : r < 10 ? 100 : r < 17 ? 80 : r < 33 ? 40 : 20 }
        case 'psRival': return Math.max(1, Math.floor(120 * ratio(d)))
        case 'facade': return a.estado ? 140 : 70
        case 'hex': return d.estado ? 130 : 65
        case 'venoshock': return d.estado === 'envenenar' || d.estado === 'toxico' ? 130 : 65
        case 'brine': return ratio(d) <= .5 ? 130 : 65
        case 'acrobatics': return a.obj ? 55 : 110
        case 'knock-off': return d.obj ? 97 : 65
        case 'payback': return d.movio ? 100 : 50
        case 'avalanche': case 'revenge': return a.golpeado ? 120 : 60
        case 'assurance': return d.golpeado ? 120 : 60
        case 'weather-ball': return ctx.clima ? 100 : 50
        case 'magnitude': {
            let r = Math.random() * 100
            for (const [v, w] of MAGNITUDES) { r -= w; if (r < 0) return v }
            return 70
        }
        case 'gyro-ball': return Math.min(150, 1 + Math.floor(25 * (d.st.s * multEtapa(d.et.s)) / (a.st.s * multEtapa(a.et.s))))
        case 'electro-ball': { const r = (a.st.s * multEtapa(a.et.s)) / (d.st.s * multEtapa(d.et.s)); return r >= 4 ? 150 : r >= 3 ? 120 : r >= 2 ? 80 : r >= 1 ? 60 : 40 }
        case 'stored-power': case 'power-trip': return 20 + 20 * Object.values(a.et).reduce((x, y) => x + Math.max(0, y), 0)
        case 'triple-kick': return 10 * (ctx.golpe ?? 1)
        case 'triple-axel': return 20 * (ctx.golpe ?? 1)
        default: return p
    }
}

export function danio(a: Pokemon, d: Pokemon, m: Movimiento, ctx: ContextoDanio = {}) {
    const rng = ctx.rng ?? Math.random // Usa el generador sincronizado en PVP o Math.random contra la IA
    const k = m.c as ClaseAtaque, dk = k === 'a' ? 'd' : 'y'
    const e = m.t === 'Tierra' && d.obj === 'air-balloon' ? 0 : efectividad(m.t, d.t)
    const crit = e > 0 && rng() < PROB_CRITICO[Math.min(3, ctx.critEtapa ?? 0)]
    const ea = crit ? Math.max(0, a.et[k]) : a.et[k], ed = crit ? Math.min(0, d.et[dk]) : d.et[dk]
    let D = d.st[dk] * multEtapa(ed) * multEstadObjeto(d, dk)
    if (ctx.clima === 'arena' && k === 'x' && d.t.includes('Roca')) D *= 1.5
    if (ctx.clima === 'nieve' && k === 'a' && d.t.includes('Hielo')) D *= 1.5
    const A = a.st[k] * multEtapa(ea) * multEstadObjeto(a, k)
    const poder = poderDe(a, d, m, ctx)
    const base = Math.floor(Math.floor(Math.floor(2 * a.nivel / 5 + 2) * poder * A / D) / 50) + 2
    const o = modificadorDanio(a, d, m)
    let extra = 1
    if (ctx.clima === 'lluvia') extra *= m.t === 'Agua' ? 1.5 : m.t === 'Fuego' ? .5 : 1
    if (ctx.clima === 'sol') extra *= m.t === 'Fuego' ? 1.5 : m.t === 'Agua' ? .5 : 1
    if (a.estado === 'quemar' && k === 'a' && m.variable !== 'facade') extra *= .5
    if (!crit && ((k === 'a' && ctx.reflejo) || (k === 'x' && ctx.luz) || ctx.velo)) extra *= .5
    if (m.variable === 'knock-off' && d.obj) extra *= 1.5
    const v = Math.floor(base * (crit ? 1.5 : 1) * (.85 + rng() * .15) * (a.t.includes(m.t) ? 1.5 : 1) * e * o.mult * extra)
    return { v: e ? Math.max(1, v) : 0, crit, e, gastaA: o.gastaA && !!e, gastaD: o.gastaD && !!e }
}
