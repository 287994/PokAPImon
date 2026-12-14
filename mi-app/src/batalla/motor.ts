import type { Accion, Clima, Entrenadores, Estado, EstadSubible, Interfaz, ItemMenu, Lado, Mochila, MovimientoActivo, Pantalla, Pokemon, Tipo } from './tipos'
import { MOVS } from './datos'
import type { Escenario } from './escenario'
import { danio, efectividad, movimientoEfectivo, multEtapa, nombre, velocidad } from './calculo'
import { dormir } from './utiles'
import { AUDIO, cargarSpritePokemon, urlIconoObjeto, urlIconoPokemon } from './recursos'
import { detenerMusica, gritar, iniciarMusica, reproducir } from './sonido'
import { OBJETOS_BATALLA, categoriaObjeto, descripcionObjeto } from './objetosBatalla'
import { OBJETOS_EQUIPABLES } from './objetosEquipables'
import { esObjetoElegido } from './objetosEquipables'
import {
    bayaEstadoLista, bayaLista, curaCampana, curaRestos, etapaCritObjeto, extiendeClima, extiendePantalla, garraRapida, hayDado,
    lodoNegro, multDrenaje, multPrecisionObjeto, objetoDe, orbeEstado, probAmedrentarObjeto, probBandaFoco, retrocesoVidaEsfera, tieneObjeto,
} from './objetos'
import { type AccionRed, type ConexionPVP, crearRng } from '../services/pvpService'

const POR_PAGINA = 4
const VOLVER: unique symbol = Symbol('volver')
const SIGUIENTE: unique symbol = Symbol('siguiente')
const NOMBRE_ESTAD: Record<EstadSubible, string> = { a: 'ataque', d: 'defensa', x: 'ataque especial', y: 'defensa especial', s: 'velocidad', p: 'precisión', e: 'evasión' }
const INMUNE: Record<Estado, Tipo[]> = { quemar: ['Fuego'], paralizar: ['Eléctrico'], envenenar: ['Veneno', 'Acero'], toxico: ['Veneno', 'Acero'], dormir: [], congelar: ['Hielo'] }
const MENSAJE_ESTADO: Record<Estado, (n: string) => string> = {
    quemar: n => `¡${n} se quemó!`, paralizar: n => `¡${n} está paralizado! ¡Quizás no pueda moverse!`, envenenar: n => `¡${n} fue envenenado!`,
    toxico: n => `¡${n} fue gravemente envenenado!`, dormir: n => `¡${n} se durmió!`, congelar: n => `¡${n} fue congelado!`,
}
const MENSAJE_CLIMA: Record<Clima, string> = {
    sol: '¡El sol brilla intensamente!', lluvia: '¡Comenzó a llover!', arena: '¡Se desató una tormenta de arena!', granizo: '¡Comenzó a granizar!', nieve: '¡Comenzó a nevar!',
}
const FIN_CLIMA: Record<Clima, string> = {
    sol: '¡El sol vuelve a ser normal!', lluvia: '¡Dejó de llover!', arena: '¡La tormenta de arena amainó!', granizo: '¡Dejó de granizar!', nieve: '¡Dejó de nevar!',
}
const CURA_OBJETO: Record<string, Estado[]> = { envenenado: ['envenenar', 'toxico'], quemado: ['quemar'], congelado: ['congelar'], dormido: ['dormir'], paralizado: ['paralizar'] }
const POLVOS = ['sleep-powder', 'stun-spore', 'poison-powder', 'spore', 'cotton-spore']
const CLIMA_CURA = ['morning-sun', 'synthesis', 'moonlight']
const otro = (l: Lado): Lado => (l === 'p' ? 'e' : 'p')
const limitar = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))

interface Bando { puas: number; rocas: boolean; veneno: number; red: boolean; reflejo: number; luz: number; velo: number; viento: number }
const bandoNuevo = (): Bando => ({ puas: 0, rocas: false, veneno: 0, red: false, reflejo: 0, luz: 0, velo: 0, viento: 0 })

export async function jugarCombate(ui: Interfaz, esc: Escenario, equipos: Record<Lado, Pokemon[]>, jugadores: Entrenadores, mochilas: Record<Lado, Mochila>, opcionesPVP?: { pvp?: ConexionPVP; onSalir?: () => void }) {
    const mochila = mochilas.p
    const act: Record<Lado, Pokemon> = { p: equipos.p[0], e: equipos.e[0] }
    const campo = { clima: undefined as Clima | undefined, climaT: 0, espacio: 0, lados: { p: bandoNuevo(), e: bandoNuevo() } }
    const pend = {} as Record<Lado, Accion>
    let terminado = false
    let ganador: Lado = 'p'
    const pvp = opcionesPVP?.pvp
    // Generador aleatorio activo: en modo IA es Math.random; en PVP se reemplaza cada turno con la semilla del Host
    let rng: () => number = Math.random
    const azar = (n: number) => Math.floor(rng() * n)

    const dec = (t: string, e?: number) => ui.decir(t, e)
    const forcejeo = (): MovimientoActivo => ({ ...MOVS.struggle, cur: 1 })
    const velEfectiva = (m: Pokemon) => velocidad(m) * (campo.lados[m.lado].viento > 0 ? 2 : 1)
    const suelo = (m: Pokemon) => !m.t.includes('Volador') && !tieneObjeto(m, 'globo')

    async function vidaA(m: Pokemon, a: number) {
        const de = m.hp
        m.hp = Math.max(0, Math.min(m.st.hp, a))
        if (act[m.lado] !== m) return
        const t0 = performance.now(), D = Math.min(1000, 250 + Math.abs(de - m.hp) * 70)
        await new Promise<void>(r => {
            const paso = (t: number) => {
                const k = Math.min(1, (t - t0) / D)
                ui.pintarVida(m, de + (m.hp - de) * k)
                if (k < 1) requestAnimationFrame(paso); else r()
            }
            requestAnimationFrame(paso)
        })
    }

    function reiniciarVolatiles(m: Pokemon) {
        m.et = { a: 0, d: 0, x: 0, y: 0, s: 0, p: 0, e: 0 }
        m.cargando = undefined; m.recargando = false; m.invulnerable = false; m.bloqueado = undefined
        m.protegido = false; m.aguanta = false; m.protecciones = 0; m.semilla = false; m.atrapado = 0
        m.enfocado = false; m.amedrentado = false; m.confuso = 0; m.golpeado = undefined; m.movio = false; m.turnos = 0
        if (m.estado === 'toxico') m.toxico = 1
    }

    function curarEstado(m: Pokemon) {
        m.estado = undefined; m.dormido = 0; m.toxico = 0
        ui.fijarEstado(m)
    }

    async function cambiarEtapa(m: Pokemon, e: EstadSubible, delta: number, nom: string = NOMBRE_ESTAD[e]) {
        const sube = delta > 0, art = nom.startsWith('ataque') ? 'El' : 'La'
        if (sube ? m.et[e] >= 6 : m.et[e] <= -6) { await dec(`¡${art} ${nom} de ${nombre(m)} no puede ${sube ? 'subir' : 'bajar'} más!`); return }
        await esc.bajaEstadistica(m.lado, e, sube)
        m.et[e] = limitar(m.et[e] + delta, -6, 6)
        await dec(`¡${art} ${nom} de ${nombre(m)} ${sube ? 'subió' : 'bajó'}${Math.abs(delta) > 1 ? ' mucho' : ''}!`)
    }

    async function aplicarCambios(m: Pokemon, lista: [EstadSubible, number][]) {
        for (const [e, n] of lista) if (m.hp > 0) await cambiarEtapa(m, e, n)
    }

    async function comprobarBaya(m: Pokemon) {
        const b = bayaLista(m)
        if (!b) return
        const nom = objetoDe(m)?.n ?? ''
        m.obj = undefined
        await dec(`¡${nombre(m)} comió su ${nom}!`, 400)
        if ('cura' in b) { await vidaA(m, m.hp + b.cura); await dec(`¡${nombre(m)} recuperó PS!`) }
        else await cambiarEtapa(m, b.estad, 1)
    }

    async function probarBayaEstado(m: Pokemon) {
        if (m.hp <= 0 || !bayaEstadoLista(m, !!m.confuso)) return
        const nom = objetoDe(m)?.n ?? ''
        m.obj = undefined
        await dec(`¡${nombre(m)} comió su ${nom}!`, 400)
        const todo = tieneObjeto(m, 'bayaEstado')
        if (todo && (todo.cura === 'confusion' || todo.cura === 'todos') && m.confuso) m.confuso = 0
        if (!todo || todo.cura !== 'confusion') curarEstado(m)
        await dec(`¡${nombre(m)} se curó!`)
    }

    async function darEstado(m: Pokemon, e: Estado, aviso = false) {
        if (m.hp <= 0) return false
        if (m.estado || INMUNE[e].some(t => m.t.includes(t)) || (e === 'congelar' && campo.clima === 'sol')) {
            if (aviso) await dec(m.estado ? '¡Pero falló!' : `No afecta a ${nombre(m)}…`)
            return false
        }
        m.estado = e
        if (e === 'dormir') m.dormido = 2 + azar(3)
        if (e === 'toxico') m.toxico = 1
        ui.fijarEstado(m)
        await dec(MENSAJE_ESTADO[e](nombre(m)), 400)
        await probarBayaEstado(m)
        return true
    }

    async function confundir(m: Pokemon, aviso = false) {
        if (m.hp <= 0 || m.confuso) { if (aviso) await dec('¡Pero falló!'); return false }
        m.confuso = 2 + azar(4)
        await dec(`¡${nombre(m)} está confuso!`, 400)
        await probarBayaEstado(m)
        return true
    }

    async function enviar(m: Pokemon, frase: string) {
        act[m.lado] = m
        reiniciarVolatiles(m)
        ui.fijarActivo(m)
        const anim = await cargarSpritePokemon(m.id, m.lado === 'p' ? 'espalda' : 'frente')
        await esc.cargarSprite(m.lado, anim)
        await Promise.all([esc.lanzarPokebola(m), ui.decir(frase, 100)])
        await esc.mostrarHud(m.lado)
    }

    async function entrarEnCampo(m: Pokemon) {
        const b = campo.lados[m.lado]
        if (suelo(m) && b.puas) {
            await vidaA(m, m.hp - Math.max(1, Math.floor(m.st.hp / [8, 6, 4][b.puas - 1])))
            await dec(`¡${nombre(m)} fue herido por las púas!`, 400)
        }
        if (b.rocas && m.hp > 0) {
            await vidaA(m, m.hp - Math.max(1, Math.floor(m.st.hp * efectividad('Roca', m.t) / 8)))
            await dec(`¡Las piedras puntiagudas hirieron a ${nombre(m)}!`, 400)
        }
        if (b.veneno && suelo(m) && m.hp > 0) {
            if (m.t.includes('Veneno')) { b.veneno = 0; await dec(`¡${nombre(m)} absorbió las púas tóxicas!`, 400) }
            else await darEstado(m, b.veneno > 1 ? 'toxico' : 'envenenar')
        }
        if (b.red && suelo(m) && m.hp > 0) { await dec(`¡${nombre(m)} quedó atrapado en la red viscosa!`, 400); await cambiarEtapa(m, 's', -1) }
    }

    async function cambiarA(lado: Lado, i: number) {
        const sale = act[lado], entra = equipos[lado][i]
        await dec(lado === 'p' ? `¡Vuelve, ${sale.n}!` : `¡${jugadores.e} retiró a ${sale.n}!`, 300)
        await esc.retirar(lado)
        reiniciarVolatiles(sale)
        await enviar(entra, lado === 'p' ? `¡Adelante, ${entra.n}!` : `¡${jugadores.e} envió a ${entra.n}!`)
        await entrarEnCampo(entra)
    }

    async function cambioPorMovimiento(lado: Lado, aleatorio: boolean) {
        const cands = equipos[lado].map((_, i) => i).filter(i => equipos[lado][i].hp > 0 && equipos[lado][i] !== act[lado])
        if (!cands.length) return
        let i = cands[azar(cands.length)]
        if (!aleatorio) {
            if (lado === 'p') {
                ui.fijarMensaje('¿Qué Pokémon enviarás?')
                i = (await elegirMiembro(m => m.hp > 0 && m !== act.p, false, '¿Qué Pokémon enviarás?')) ?? i
                // En PVP avisamos al rival qué Pokémon elegimos meter al relevo
                pvp?.enviarCambioForzado(i)
            } else if (pvp) {
                // En PVP esperamos a que el rival elija su relevo en su pantalla
                ui.fijarMensaje(`Esperando a que ${jugadores.e} elija Pokémon...`)
                i = await pvp.esperarCambioForzado()
            }
        }
        await cambiarA(lado, i)
    }

    function apuntaRival(m: MovimientoActivo) {
        return !!(m.p || m.st || m.estado || m.confunde || m.cambios?.rival || m.semilla || m.arrastra || m.atrapa || m.fijo)
    }

    function acierta(a: Pokemon, d: Pokemon, m: MovimientoActivo) {
        if (m.ko) return rng() < .3
        if (!m.pre) return true
        let pr = m.pre
        if (m.id === 'thunder' || m.id === 'hurricane') { if (campo.clima === 'lluvia') return true; if (campo.clima === 'sol') pr = 50 }
        if (m.id === 'blizzard' && (campo.clima === 'granizo' || campo.clima === 'nieve')) return true
        const et = limitar(a.et.p - d.et.e, -6, 6)
        return rng() * 100 < pr * (et >= 0 ? (3 + et) / 3 : 3 / (3 - et)) * multPrecisionObjeto(a, d)
    }

    function danioFijo(a: Pokemon, d: Pokemon, m: MovimientoActivo) {
        switch (m.fijo) {
            case 'nivel': return a.nivel
            case 'psywave': return Math.max(1, Math.floor(a.nivel * (.5 + rng())))
            case 'mitad': return Math.max(1, Math.floor(d.hp / 2))
            case 'igualar': return d.hp > a.hp ? d.hp - a.hp : 0
            case 'x2a': return a.golpeado?.k === 'a' ? a.golpeado.v * 2 : 0
            case 'x2x': return a.golpeado?.k === 'x' ? a.golpeado.v * 2 : 0
            case 'x1.5': return a.golpeado ? Math.floor(a.golpeado.v * 1.5) : 0
            case 'sacrificio': return a.hp
            default: return typeof m.fijo === 'number' ? m.fijo : 0
        }
    }

    async function puedeActuar(a: Pokemon, m: MovimientoActivo) {
        const n = nombre(a)
        if (a.recargando) { a.recargando = false; await dec(`¡${n} debe recargar energía!`); return false }
        if (a.estado === 'dormir') {
            a.dormido = (a.dormido ?? 1) - 1
            if (a.dormido > 0 && m.id !== 'sleep-talk' && m.id !== 'snore') { await dec(`¡${n} está profundamente dormido!`); return false }
            if (a.dormido <= 0) { curarEstado(a); await dec(`¡${n} se despertó!`) }
        }
        if (a.estado === 'congelar') {
            if (m.t === 'Fuego' || rng() < .2) { curarEstado(a); await dec(`¡${n} se descongeló!`) }
            else { await dec(`¡${n} está congelado!`); return false }
        }
        if (a.amedrentado) { a.amedrentado = false; await dec(`¡${n} retrocedió y no pudo moverse!`); return false }
        if (a.confuso) {
            a.confuso--
            if (a.confuso <= 0) await dec(`¡${n} ya no está confuso!`)
            else {
                await dec(`¡${n} está confuso!`, 400)
                if (rng() < 1 / 3) {
                    const base = Math.floor(Math.floor(Math.floor(2 * a.nivel / 5 + 2) * 40 * a.st.a * multEtapa(a.et.a) / (a.st.d * multEtapa(a.et.d))) / 50) + 2
                    await dec('¡Está tan confuso que se hirió a sí mismo!', 300)
                    await Promise.all([esc.parpadeo(a.lado), vidaA(a, a.hp - Math.max(1, Math.floor(base * (.85 + Math.random() * .15))))])
                    return false
                }
            }
        }
        if (a.estado === 'paralizar' && rng() < .25) { await dec(`¡${n} está paralizado! ¡No puede moverse!`); return false }
        return true
    }

    async function golpeSecundario(a: Pokemon, d: Pokemon, m: MovimientoActivo, e: number) {
        if (d.hp > 0) {
            if (m.estado && Math.random() * 100 < m.estado[1]) await darEstado(d, m.estado[0])
            if (m.confunde && Math.random() * 100 < m.confunde) await confundir(d)
            const am = (m.amedrenta ?? 0) / 100 + probAmedrentarObjeto(a)
            if (am > 0 && !d.movio && Math.random() < am) d.amedrentado = true
            if (m.cambios?.rival && Math.random() * 100 < (m.cambios.prob ?? 100)) await aplicarCambios(d, m.cambios.rival)
            if (m.atrapa && !d.atrapado) { d.atrapado = 4 + azar(2); await dec(`¡${nombre(d)} quedó atrapado!`, 400) }
            if (m.variable === 'knock-off' && d.obj) { await dec(`¡${nombre(a)} derribó ${objetoDe(d)?.n} de ${nombre(d)}!`); d.obj = undefined }
            if (tieneObjeto(d, 'politica') && e > 1) {
                const nom = objetoDe(d)?.n; d.obj = undefined
                await dec(`¡${nom} de ${nombre(d)} se activó!`, 300)
                await aplicarCambios(d, [['a', 2], ['x', 2]])
            }
        }
        if (a.hp > 0 && m.cambios?.yo && Math.random() * 100 < (m.cambios.prob ?? 100)) await aplicarCambios(a, m.cambios.yo)
    }

    async function usarMovimiento(a: Pokemon, d: Pokemon, m: MovimientoActivo) {
        const segunda = a.cargando === m
        if (segunda) { a.cargando = undefined; a.invulnerable = false }
        else {
            m.cur--
            if (!m.proteccion) a.protecciones = 0
            if (esObjetoElegido(a.obj) && !a.bloqueado && m.id !== 'struggle') a.bloqueado = m
        }
        await dec(`¡${nombre(a)} usó ${m.n}!`, 250)
        if (!segunda && m.carga) {
            const sol = (m.id === 'solar-beam' || m.id === 'solar-blade') && campo.clima === 'sol'
            const lluvia = m.id === 'electro-shot' && campo.clima === 'lluvia'
            if (tieneObjeto(a, 'hierbaUnica')) { await dec(`¡${nombre(a)} usó ${objetoDe(a)?.n} para cargar al instante!`); a.obj = undefined }
            else if (!sol && !lluvia) {
                await dec(m.carga.mensaje, 400)
                a.cargando = m; a.invulnerable = !!m.invulnerable
                return
            }
        }
        if (m.proteccion) {
            const ok = !a.protecciones || rng() < 1 / 3 ** a.protecciones
            if (!ok) { a.protecciones = 0; await dec('¡Pero falló!'); return }
            a.protecciones = (a.protecciones ?? 0) + 1
            if (m.proteccion === 'proteger') a.protegido = true; else a.aguanta = true
            await dec(m.proteccion === 'proteger' ? `¡${nombre(a)} se está protegiendo!` : `¡${nombre(a)} se prepara para aguantar!`)
            return
        }
        if (m.primerTurno && (a.turnos ?? 0) > 0) { await dec('¡Pero falló!'); return }
        if (m.golpeBajo) {
            const q = pend[d.lado]
            if (d.movio || !q || q.k !== 'm' || !q.m.p) { await dec('¡Pero falló!'); return }
        }
        if (m.id === 'struggle') await esc.animacion('tackle', a.lado, d.lado)
        else await esc.animacion(m.fx, a.lado, d.lado)
        const rival = apuntaRival(m)
        if (rival) {
            if (d.protegido) { await dec(`¡${nombre(d)} se protegió del ataque!`); return }
            if (d.invulnerable || !acierta(a, d, m)) {
                await dec(`¡El ataque de ${nombre(a)} falló!`)
                if (m.retroceso) { await vidaA(a, a.hp - Math.max(1, Math.floor(a.st.hp / 2))); await dec(`¡${nombre(a)} se hirió por el choque!`) }
                return
            }
            if ((m.id === 'thunder-wave' && d.t.includes('Tierra')) || (POLVOS.includes(m.id!) && d.t.includes('Planta'))) { await dec(`No afecta a ${nombre(d)}…`); return }
        }
        if (m.p) await golpear(a, d, m)
        else await efectoEstado(a, d, m)
    }

    async function golpear(a: Pokemon, d: Pokemon, m: MovimientoActivo) {
        const mv = movimientoEfectivo(m, campo.clima)
        const lado = campo.lados[d.lado]
        const ctx = { clima: campo.clima, reflejo: lado.reflejo > 0, luz: lado.luz > 0, velo: lado.velo > 0, critEtapa: (m.critico ?? 0) + etapaCritObjeto(a) + (a.enfocado ? 2 : 0), rng }
        if (m.ko) {
            if (efectividad(mv.t, d.t) === 0) { await dec(`No afecta a ${nombre(d)}…`); return }
            await Promise.all([esc.parpadeo(d.lado), vidaA(d, 0)])
            await dec('¡Es un KO de un golpe!', 600)
            return
        }
        let golpes = 1
        if (m.golpes) {
            const [lo, hi] = m.golpes
            if (lo === hi) golpes = lo
            else if (lo === 2 && hi === 5) { const r = rng(); golpes = hayDado(a) ? 4 + azar(2) : r < .35 ? 2 : r < .7 ? 3 : r < .85 ? 4 : 5 }
            else golpes = lo + azar(hi - lo + 1)
        }
        const avisos: string[] = []
        let total = 0, hechos = 0, hubo = false, critico = false, mejor = 1
        for (let i = 1; i <= golpes && d.hp > 0; i++) {
            let v: number, crit = false, e = efectividad(mv.t, d.t), gastaA = false, gastaD = false
            if (m.fijo !== undefined) {
                v = danioFijo(a, d, m)
                if (e === 0 || !v) { if (i === 1) await dec(v ? `No afecta a ${nombre(d)}…` : '¡Pero falló!'); return }
                e = 1
            } else {
                const r = danio(a, d, mv, { ...ctx, golpe: i })
                if (!r.v) { if (i === 1) await dec(`No afecta a ${nombre(d)}…`); return }
                v = r.v; crit = r.crit; e = r.e; gastaA = r.gastaA; gastaD = r.gastaD
            }
            if (v >= d.hp) {
                const foco = tieneObjeto(d, 'bandaFoco') && rng() < probBandaFoco(d)
                if (d.aguanta) { v = d.hp - 1; avisos.push(`¡${nombre(d)} aguantó el golpe!`) }
                else if (foco) { v = d.hp - 1; avisos.push(`¡${nombre(d)} aguantó con su ${objetoDe(d)?.n}!`); if (d.obj === 'focus-sash') d.obj = undefined }
            }
            if (gastaD) { avisos.push(`¡${objetoDe(d)?.n} redujo el daño que recibió ${nombre(d)}!`); d.obj = undefined }
            if (gastaA) { avisos.push(`¡${objetoDe(a)?.n} potenció el movimiento de ${nombre(a)}!`); a.obj = undefined }
            if (e > 1 && i === 1) void esc.temblor()
            await Promise.all([esc.parpadeo(d.lado), vidaA(d, d.hp - v)])
            d.golpeado = { k: m.c === 'x' ? 'x' : 'a', v }
            total += v; hechos++; hubo = true; critico ||= crit; mejor = e
            if (d.obj === 'air-balloon') { d.obj = undefined; await dec(`¡El globo de ${nombre(d)} explotó!`, 300) }
        }
        if (!hubo) return
        if (golpes > 1 && hechos > 1) await dec(`¡Golpeó ${hechos} veces!`, 400)
        if (critico) await dec('¡Un golpe crítico!', 400)
        if (mejor > 1) await dec('¡Es súper eficaz!', 500)
        else if (mejor < 1) await dec('No es muy eficaz…', 500)
        for (const t of avisos) await dec(t, 500)
        if (m.ret || m.id === 'struggle') {
            const rec = m.id === 'struggle' ? Math.max(1, Math.floor(a.st.hp / 4)) : Math.max(1, Math.floor(total * (m.ret ?? 0)))
            await vidaA(a, a.hp - rec); await dec(`¡${nombre(a)} se hirió por el retroceso!`, 400)
        }
        if (m.drena && a.hp > 0) {
            const cura = Math.max(1, Math.floor(total * m.drena * multDrenaje(a)))
            await vidaA(a, a.hp + cura); await dec(`¡${nombre(d)} fue drenado!`, 400)
        }
        const rv = retrocesoVidaEsfera(a)
        if (rv && a.hp > 0) { await vidaA(a, a.hp - rv); await dec(`¡${nombre(a)} perdió PS por ${objetoDe(a)?.n}!`) }
        const cm = curaCampana(a, total)
        if (cm) { await vidaA(a, a.hp + cm); await dec(`¡${nombre(a)} recuperó PS con ${objetoDe(a)?.n}!`) }
        await golpeSecundario(a, d, m, mejor)
        if (m.recarga) a.recargando = true
        if (m.suicida) { await vidaA(a, 0) }
        await comprobarBaya(d)
        await comprobarBaya(a)
        if (m.arrastra && d.hp > 0 && a.hp > 0) { await dec(`¡${nombre(d)} fue arrastrado!`); await cambioPorMovimiento(d.lado, true) }
        else if (m.cambia && a.hp > 0 && d.hp > 0) await cambioPorMovimiento(a.lado, false)
    }

    async function efectoEstado(a: Pokemon, d: Pokemon, m: MovimientoActivo) {
        const ladoA = campo.lados[a.lado], ladoD = campo.lados[otro(a.lado)]
        const falla = () => dec('¡Pero falló!')
        if (m.descanso) {
            if (a.hp >= a.st.hp || a.estado === 'dormir') return falla()
            a.estado = undefined
            await vidaA(a, a.st.hp)
            a.estado = 'dormir'; a.dormido = 3; ui.fijarEstado(a)
            await dec(`¡${nombre(a)} se durmió y recuperó la salud!`)
            return
        }
        if (m.cura) {
            if (a.hp >= a.st.hp) return falla()
            const f = CLIMA_CURA.includes(m.id!) ? (campo.clima === 'sol' ? 2 / 3 : campo.clima ? 1 / 4 : m.cura) : m.cura
            reproducir(AUDIO.sonidoCurar, 1)
            await vidaA(a, a.hp + Math.max(1, Math.floor(a.st.hp * f)))
            await dec(`¡${nombre(a)} recuperó PS!`)
            return
        }
        if (m.clima) {
            if (campo.clima === m.clima) return falla()
            campo.clima = m.clima; campo.climaT = extiendeClima(a, m.clima) ? 8 : 5
            await dec(MENSAJE_CLIMA[m.clima], 500)
            return
        }
        if (m.peligro) {
            const b = ladoD
            if (m.peligro === 'puas') { if (b.puas >= 3) return falla(); b.puas++; await dec('¡Se esparcieron púas alrededor del equipo rival!') }
            else if (m.peligro === 'rocas') { if (b.rocas) return falla(); b.rocas = true; await dec('¡Hay piedras puntiagudas flotando alrededor del rival!') }
            else if (m.peligro === 'veneno') { if (b.veneno >= 2) return falla(); b.veneno++; await dec('¡Se esparcieron púas tóxicas alrededor del equipo rival!') }
            else { if (b.red) return falla(); b.red = true; await dec('¡Se tendió una red viscosa alrededor del rival!') }
            return
        }
        if (m.pantalla) {
            const p: Pantalla = m.pantalla
            if (ladoA[p] > 0 || (p === 'velo' && campo.clima !== 'granizo' && campo.clima !== 'nieve')) return falla()
            ladoA[p] = extiendePantalla(a) ? 8 : 5
            await dec(p === 'reflejo' ? '¡Reflejo protege al equipo del daño físico!' : p === 'luz' ? '¡Pantalla de Luz protege al equipo del daño especial!' : '¡Velo Aurora protege al equipo!')
            return
        }
        if (m.espacio) {
            if (campo.espacio > 0) { campo.espacio = 0; await dec('¡Se restablecieron las dimensiones!') }
            else { campo.espacio = 5; await dec(`¡${nombre(a)} distorsionó las dimensiones!`) }
            return
        }
        if (m.viento) {
            if (ladoA.viento > 0) return falla()
            ladoA.viento = 4
            await dec('¡Empezó a soplar un viento afín!')
            return
        }
        if (m.semilla) {
            if (d.semilla || d.t.includes('Planta')) return falla()
            d.semilla = true
            await dec(`¡${nombre(d)} fue infectado con drenadoras!`)
            return
        }
        if (m.enfoque) {
            if (a.enfocado) return falla()
            a.enfocado = true
            await dec(`¡${nombre(a)} se está concentrando!`)
            return
        }
        if (m.niebla) {
            for (const x of [a, d]) x.et = { a: 0, d: 0, x: 0, y: 0, s: 0, p: 0, e: 0 }
            await dec('¡Se disiparon los cambios de características!')
            return
        }
        if (m.curaEquipo) {
            for (const x of equipos[a.lado]) if (x.hp > 0 && x.estado) curarEstado(x)
            await dec('¡Los problemas de estado del equipo se curaron!')
            return
        }
        if (m.pierdePS) {
            const costo = Math.floor(a.st.hp * m.pierdePS)
            if (a.hp <= costo || (m.id === 'belly-drum' && a.et.a >= 6)) return falla()
            await vidaA(a, a.hp - costo)
            await dec(`¡${nombre(a)} recortó sus PS!`, 300)
        }
        if (m.arrastra) {
            if (d.hp <= 0) return
            await dec(`¡${nombre(d)} fue arrastrado!`)
            await cambioPorMovimiento(d.lado, true)
            return
        }
        let hizo = false
        if (m.estado && Math.random() * 100 < m.estado[1]) hizo = await darEstado(d, m.estado[0], true)
        if (m.confunde) hizo = (await confundir(d, true)) || hizo
        if (m.st) { const [s, nom, n = 1] = m.st; await cambiarEtapa(d, s, -n, nom) }
        if (m.su) { const [s, nom, n = 1] = m.su; await cambiarEtapa(a, s, n, nom) }
        if (m.cambios && Math.random() * 100 < (m.cambios.prob ?? 100)) {
            if (m.cambios.yo) await aplicarCambios(a, m.cambios.yo)
            if (m.cambios.rival) await aplicarCambios(d, m.cambios.rival)
        }
        if (m.suicida && a.hp > 0) await vidaA(a, 0)
        if (m.cambia && a.hp > 0) await cambioPorMovimiento(a.lado, false)
        void hizo
    }

    const cumple = (m: Pokemon, cura: string) => (cura === 'todos' ? !!m.estado || !!m.confuso : cura === 'confuso' ? !!m.confuso : !!m.estado && (CURA_OBJETO[cura] ?? []).includes(m.estado))

    async function usarObjeto(lado: Lado, a: Extract<Accion, { k: 'o' }>) {
        const o = OBJETOS_BATALLA[a.obj], ef = o.efecto, equipo = equipos[lado], activo = act[lado]
        mochilas[lado][a.obj]--
        await dec(lado === 'p' ? `¡Usaste ${o.n}!` : `¡${jugadores.e} usó ${o.n}!`, 300)
        if (ef.k === 'curar' || ef.k === 'curarTodo') {
            const m = equipo[a.i ?? 0]
            const cura = Math.min(ef.k === 'curar' ? ef.ps : m.st.hp, m.st.hp - m.hp)
            reproducir(AUDIO.sonidoCurar, 1)
            await vidaA(m, m.hp + cura)
            if (a.obj === 'full-restore') { curarEstado(m); m.confuso = 0 }
            await dec(`¡${nombre(m)} recuperó ${cura} PS!`)
        } else if (ef.k === 'revivir') {
            const m = equipo[a.i ?? 0]
            m.hp = Math.max(1, Math.floor(m.st.hp * ef.fr))
            reproducir(AUDIO.sonidoCurar, 1)
            await dec(`¡${nombre(m)} revivió!`)
        } else if (ef.k === 'estado') {
            const m = equipo[a.i ?? 0]
            if (ef.cura !== 'confuso' && m.estado) curarEstado(m)
            if (ef.cura === 'todos' || ef.cura === 'confuso') m.confuso = 0
            reproducir(AUDIO.sonidoCurar, 1)
            await dec(`¡${nombre(m)} se curó!`)
        } else if (ef.k === 'subir') {
            await cambiarEtapa(activo, ef.e, ef.n)
        } else if (ef.k === 'pp') {
            const lista = a.i === undefined ? activo.mov : [activo.mov[a.i]]
            reproducir(AUDIO.sonidoCurar, 1)
            for (const mv of lista) mv.cur = Math.min(mv.pp, mv.cur + (ef.n || mv.pp))
            await dec('¡Se restauraron los PP!')
        }
    }

    async function ejecutar(lado: Lado, a: Accion) {
        if (a.k === 'c') { await cambiarA(lado, a.i); return }
        if (a.k === 'o') { await usarObjeto(lado, a); return }
        const m = act[lado]
        m.movio = true
        if (!(await puedeActuar(m, a.m))) return
        await usarMovimiento(m, act[otro(lado)], a.m)
    }

    function puntuar(E: Pokemon, P: Pokemon, m: MovimientoActivo) {
        if (m.primerTurno && (E.turnos ?? 0) > 0) return 0
        if (m.p) {
            const mv = movimientoEfectivo(m, campo.clima), e = efectividad(mv.t, P.t)
            if (e === 0) return .1
            const s = (m.fijo ? 40 : m.p) * e * (E.t.includes(mv.t) ? 1.5 : 1) * (m.pre ? m.pre / 100 : 1) * (m.recarga ? .6 : 1) * (m.golpeBajo ? .5 : 1)
            return Math.max(1, s)
        }
        if (m.estado) return !P.estado && !INMUNE[m.estado[0]].some(t => P.t.includes(t)) ? 45 : 0
        if (m.confunde) return P.confuso ? 0 : 25
        if (m.cura || m.descanso) return E.hp < E.st.hp * .5 ? 80 : 0
        if (m.clima) return campo.clima === m.clima ? 0 : 25
        if (m.peligro) return 25
        if (m.pantalla) return campo.lados[E.lado][m.pantalla] > 0 ? 0 : 25
        if (m.semilla) return P.semilla || P.t.includes('Planta') ? 0 : 25
        if (m.cambios?.yo || m.su) return Object.values(E.et).reduce((x, y) => x + y, 0) < 3 ? 30 : 5
        if (m.cambios?.rival || m.st) return 15
        return 8
    }

    function elegirObjetoRival(): Accion | null {
        const E = act.e, bolsa = mochilas.e
        const tiene = Object.keys(bolsa).filter(k => bolsa[k] > 0 && OBJETOS_BATALLA[k] && ['curar', 'curarTodo', 'estado', 'revivir', 'subir', 'pp'].includes(OBJETOS_BATALLA[k].efecto.k) && utilizable(k, 'e'))
        if (!tiene.length) return null
        const faltan = E.st.hp - E.hp
        if (E.hp < E.st.hp * .4 && Math.random() < .7) {
            const cura = tiene.filter(k => ['curar', 'curarTodo'].includes(OBJETOS_BATALLA[k].efecto.k)).map(k => {
                const ef = OBJETOS_BATALLA[k].efecto
                return { k, v: ef.k === 'curar' ? ef.ps : E.st.hp }
            }).sort((x, y) => x.v - y.v)
            const bueno = cura.find(x => x.v >= faltan * .6) ?? cura[cura.length - 1]
            if (bueno && faltan > 0) return { k: 'o', obj: bueno.k, i: equipos.e.indexOf(E) }
        }
        if (Math.random() < .5) {
            const k = tiene.find(c => OBJETOS_BATALLA[c].efecto.k === 'estado' && cumple(E, (OBJETOS_BATALLA[c].efecto as { cura: string }).cura))
            if (k && (E.estado || E.confuso)) return { k: 'o', obj: k, i: equipos.e.indexOf(E) }
        }
        if (Math.random() < .3) {
            const k = tiene.find(c => OBJETOS_BATALLA[c].efecto.k === 'revivir')
            if (k) return { k: 'o', obj: k, i: equipos.e.findIndex(m => m.hp <= 0) }
        }
        if ((E.turnos ?? 0) <= 2 && Math.random() < .3) {
            const k = tiene.find(c => OBJETOS_BATALLA[c].efecto.k === 'subir')
            if (k) return { k: 'o', obj: k }
        }
        const sinPP = E.mov.findIndex(m => m.cur === 0)
        if (sinPP >= 0) {
            const k = tiene.find(c => OBJETOS_BATALLA[c].efecto.k === 'pp')
            if (k) return { k: 'o', obj: k, i: OBJETOS_BATALLA[k].efecto.k === 'pp' && (OBJETOS_BATALLA[k].efecto as { todos?: boolean }).todos ? undefined : sinPP }
        }
        return null
    }

    function elegirAccionRival(): Accion {
        const E = act.e
        if (!E.cargando && !E.recargando) {
            const o = elegirObjetoRival()
            if (o) return o
        }
        return { k: 'm', m: elegirRival() }
    }

    function elegirRival(): MovimientoActivo {
        const E = act.e, P = act.p
        if (E.cargando) return E.cargando
        if (E.recargando) return E.mov[0]
        if (E.bloqueado && E.bloqueado.cur > 0) return E.bloqueado
        const d = E.mov.filter(m => m.cur > 0)
        if (!d.length) return forcejeo()
        const w = d.map(m => puntuar(E, P, m))
        if (Math.random() < .6) return d[w.indexOf(Math.max(...w))]
        let r = Math.random() * w.reduce((x, y) => x + y, 0)
        for (let i = 0; i < d.length; i++) { r -= w[i]; if (r < 0) return d[i] }
        return d[0]
    }

    async function elegirPaginado<V>(items: ItemMenu<V>[], conVolver: boolean): Promise<V | null> {
        const paginas = Math.max(1, Math.ceil(items.length / POR_PAGINA))
        let pag = 0
        for (; ;) {
            const opciones: ItemMenu<V | typeof VOLVER | typeof SIGUIENTE>[] = [
                ...items.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA),
                ...(paginas > 1 ? [{ titulo: 'Más ▸', ventana: 1, v: SIGUIENTE } as ItemMenu<typeof SIGUIENTE>] : []),
                ...(conVolver ? [{ titulo: '← Volver', ventana: 1, v: VOLVER } as ItemMenu<typeof VOLVER>] : []),
            ]
            const r = await ui.elegir(opciones)
            if (r === VOLVER) return null
            if (r === SIGUIENTE) { pag = (pag + 1) % paginas; continue }
            return r as V
        }
    }

    async function elegirMiembro(permitido: (m: Pokemon) => boolean, conVolver: boolean, mensaje = 'Elige un Pokémon.') {
        const tarjetas = await Promise.all(equipos.p.map(async (m, i) => {
            const o = m.obj ? OBJETOS_EQUIPABLES[m.obj] : undefined
            return {
                v: i, n: m.n, nivel: m.nivel, hp: m.hp, max: m.st.hp, estado: m.estado, actual: m === act.p, off: !permitido(m),
                icono: (await urlIconoPokemon(m.id)) ?? undefined,
                objeto: o && m.obj ? { n: o.n, icono: (await urlIconoObjeto(m.obj)) ?? undefined } : undefined,
            }
        }))
        return ui.elegirEquipo(tarjetas, { mensaje, cancelar: conVolver })
    }

    const utilizable = (k: string, lado: Lado = 'p') => {
        const ef = OBJETOS_BATALLA[k].efecto, equipo = equipos[lado], activo = act[lado]
        if (ef.k === 'curar' || ef.k === 'curarTodo') return equipo.some(m => m.hp > 0 && (m.hp < m.st.hp || (k === 'full-restore' && (m.estado || m.confuso))))
        if (ef.k === 'revivir') return equipo.some(m => m.hp <= 0)
        if (ef.k === 'estado') return equipo.some(m => m.hp > 0 && cumple(m, ef.cura))
        if (ef.k === 'subir') return activo.et[ef.e] < 6
        if (ef.k === 'pp') return activo.mov.some(m => m.cur < m.pp)
        return true
    }

    async function menuMochila(): Promise<Accion | null> {
        const claves = Object.keys(mochila).filter(k => mochila[k] > 0 && OBJETOS_BATALLA[k])
        if (!claves.length) { reproducir(AUDIO.sonidoError); await dec('¡No tienes objetos!', 500); return null }
        const filas = await Promise.all(claves.map(async c => ({
            v: c, n: OBJETOS_BATALLA[c].n, cant: mochila[c], off: !utilizable(c), icono: (await urlIconoObjeto(c)) ?? undefined,
            descripcion: descripcionObjeto(c, OBJETOS_BATALLA[c]), categoria: categoriaObjeto(OBJETOS_BATALLA[c]),
        })))
        const k = await ui.elegirMochila(filas)
        if (k === null) return null
        const ef = OBJETOS_BATALLA[k].efecto
        if (ef.k === 'curar' || ef.k === 'curarTodo') {
            const i = await elegirMiembro(m => m.hp > 0 && (m.hp < m.st.hp || (k === 'full-restore' && !!(m.estado || m.confuso))), true, `¿A qué Pokémon se lo das?`)
            return i === null ? null : { k: 'o', obj: k, i }
        }
        if (ef.k === 'revivir') {
            const i = await elegirMiembro(m => m.hp <= 0, true, '¿A qué Pokémon revives?')
            return i === null ? null : { k: 'o', obj: k, i }
        }
        if (ef.k === 'estado') {
            const i = await elegirMiembro(m => m.hp > 0 && cumple(m, ef.cura), true, '¿A qué Pokémon se lo das?')
            return i === null ? null : { k: 'o', obj: k, i }
        }
        if (ef.k === 'pp' && !ef.todos) {
            const i = await elegirPaginado<number>(act.p.mov.map((m, i) => ({ titulo: m.n, ventana: 1, tipo: m.t, pp: [m.cur, m.pp] as [number, number], v: i, off: m.cur >= m.pp })), true)
            return i === null ? null : { k: 'o', obj: k, i }
        }
        return { k: 'o', obj: k }
    }

    async function menuJugador(): Promise<Accion> {
        for (; ;) {
            const P = act.p
            if (P.cargando) return { k: 'm', m: P.cargando }
            if (P.recargando) return { k: 'm', m: P.mov[0] }
            ui.fijarMensaje(`¿Qué hará ${P.n}?`)
            const c = await ui.elegir<'l' | 'm' | 'p' | 'h'>([
                { titulo: 'LUCHAR', ventana: 2, v: 'l' }, { titulo: 'MOCHILA', ventana: 6, v: 'm' }, { titulo: 'POKÉMON', ventana: 3, v: 'p' }, { titulo: 'HUIR', ventana: 4, v: 'h' },
            ])
            if (c === 'l') {
                if (!P.mov.some(x => x.cur > 0)) return { k: 'm', m: forcejeo() }
                const fijo = P.bloqueado && P.bloqueado.cur > 0 ? P.bloqueado : undefined
                const ventanaMovimiento = (x: MovimientoActivo) => {
                    if (!x.p) return 1
                    const mv = movimientoEfectivo(x, campo.clima)
                    const e = mv.t === 'Tierra' && act.e.obj === 'air-balloon' ? 0 : efectividad(mv.t, act.e.t)
                    return e === 0 ? 16 : e > 1 ? 3 : e < 1 ? 2 : 1
                }
                const i = await ui.elegir<number>([
                    ...P.mov.map((x, i) => ({ titulo: x.n, ventana: ventanaMovimiento(x), tipo: x.t, pp: [x.cur, x.pp] as [number, number], v: i, off: !x.cur || (!!fijo && x !== fijo) })),
                    { titulo: '← Volver', ventana: 1, v: -1 },
                ])
                if (i >= 0) return { k: 'm', m: P.mov[i] }
            } else if (c === 'm') {
                const a = await menuMochila()
                if (a) return a
            } else if (c === 'p') {
                if (P.atrapado && !tieneObjeto(P, 'muda')) { reproducir(AUDIO.sonidoError); await dec(`¡${P.n} está atrapado y no puede salir!`, 600); continue }
                const i = await elegirMiembro(m => m.hp > 0 && m !== P, true, '¿A qué Pokémon cambias?')
                if (i !== null) return { k: 'c', i }
            } else { reproducir(AUDIO.sonidoError); await dec('¡No puedes huir de un combate contra un entrenador!', 600) }
        }
    }

    async function perdida(m: Pokemon, v: number, texto: string) {
        if (m.hp <= 0) return
        await vidaA(m, m.hp - Math.max(1, v))
        await dec(texto, 350)
    }

    async function finDeTurno() {
        const vivos = (['p', 'e'] as Lado[]).map(l => act[l])
        if (campo.clima === 'arena' || campo.clima === 'granizo') {
            for (const m of vivos) {
                const inmune = campo.clima === 'arena' ? ['Roca', 'Tierra', 'Acero'] : ['Hielo']
                if (m.hp > 0 && !m.t.some(t => inmune.includes(t))) await perdida(m, Math.floor(m.st.hp / 16), campo.clima === 'arena' ? `¡La tormenta de arena golpea a ${nombre(m)}!` : `¡El granizo golpea a ${nombre(m)}!`)
            }
        }
        for (const m of vivos) {
            if (m.hp <= 0) continue
            const c = curaRestos(m)
            if (c) { await vidaA(m, m.hp + c); await dec(`¡${nombre(m)} recuperó PS gracias a ${objetoDe(m)?.n}!`, 400) }
            if (lodoNegro(m)) {
                if (m.t.includes('Veneno')) { if (m.hp < m.st.hp) { await vidaA(m, m.hp + Math.max(1, Math.floor(m.st.hp / 16))); await dec(`¡${nombre(m)} recuperó PS con ${objetoDe(m)?.n}!`, 350) } }
                else await perdida(m, Math.floor(m.st.hp / 8), `¡${objetoDe(m)?.n} dañó a ${nombre(m)}!`)
            }
            if (m.estado === 'quemar') await perdida(m, Math.floor(m.st.hp / 16), `¡${nombre(m)} sufre quemaduras!`)
            else if (m.estado === 'envenenar') await perdida(m, Math.floor(m.st.hp / 8), `¡${nombre(m)} sufre por el veneno!`)
            else if (m.estado === 'toxico') { const n = Math.min(15, m.toxico ?? 1); m.toxico = n + 1; await perdida(m, Math.floor(m.st.hp * n / 16), `¡${nombre(m)} sufre por el veneno!`) }
            if (m.semilla && m.hp > 0) {
                const r = act[otro(m.lado)], v = Math.max(1, Math.floor(m.st.hp / 8))
                await perdida(m, v, `¡Las drenadoras absorben PS de ${nombre(m)}!`)
                if (r.hp > 0) await vidaA(r, r.hp + v)
            }
            if (m.atrapado && m.hp > 0) {
                await perdida(m, Math.floor(m.st.hp / 8), `¡${nombre(m)} sufre por estar atrapado!`)
                if (--m.atrapado <= 0) await dec(`¡${nombre(m)} se liberó!`, 300)
            }
            if (tieneObjeto(m, 'toxiestrella') && m.hp > 0) await perdida(m, Math.floor(m.st.hp / 8), `¡${objetoDe(m)?.n} dañó a ${nombre(m)}!`)
            const orbe = orbeEstado(m)
            if (orbe && !m.estado && m.hp > 0) { await dec(`¡${objetoDe(m)?.n} de ${nombre(m)} se activó!`, 300); await darEstado(m, orbe) }
            if (tieneObjeto(m, 'hierbaBlanca') && Object.values(m.et).some(x => x < 0)) {
                await dec(`¡${nombre(m)} usó ${objetoDe(m)?.n} y restauró sus características!`, 400)
                for (const k of Object.keys(m.et) as EstadSubible[]) if (m.et[k] < 0) m.et[k] = 0
                m.obj = undefined
            }
            await comprobarBaya(m)
            if (m.hp > 0 && tieneObjeto(m, 'bayaPP')) {
                const v = m.mov.find(x => x.cur === 0)
                if (v) { v.cur = Math.min(v.pp, 10); await dec(`¡${nombre(m)} restauró PP de ${v.n} con ${objetoDe(m)?.n}!`, 400); m.obj = undefined }
            }
        }
        for (const l of ['p', 'e'] as Lado[]) {
            const b = campo.lados[l]
            for (const k of ['reflejo', 'luz', 'velo', 'viento'] as const) {
                if (b[k] > 0 && --b[k] === 0) await dec(k === 'viento' ? '¡El viento afín cesó!' : `¡Se acabó el efecto de ${k === 'reflejo' ? 'Reflejo' : k === 'luz' ? 'Pantalla de Luz' : 'Velo Aurora'}!`, 350)
            }
        }
        if (campo.espacio > 0 && --campo.espacio === 0) await dec('¡Se restablecieron las dimensiones!', 350)
        if (campo.clima && --campo.climaT <= 0) { await dec(FIN_CLIMA[campo.clima], 350); campo.clima = undefined }
        for (const m of vivos) { m.protegido = false; m.aguanta = false; m.amedrentado = false; m.movio = false; m.golpeado = undefined; m.turnos = (m.turnos ?? 0) + 1 }
    }

    async function resolverDesmayos() {
        for (const l of ['e', 'p'] as Lado[]) {
            const m = act[l]
            if (m.hp > 0) continue
            void gritar(m.id, .75)
            await esc.desmayar(l)
            esc.ocultarHud(l)
            reiniciarVolatiles(m)
            m.estado = undefined
            await dec(`¡${nombre(m)} se debilitó!`)
        }
        if (equipos.e.every(m => m.hp <= 0)) {
            iniciarMusica(AUDIO.musicaVictoria, false)
            await dec(`¡${jugadores.p} ganó el combate!`, 900)
            ganador = 'p'; terminado = true
            return
        }
        if (equipos.p.every(m => m.hp <= 0)) {
            await dec(`¡${jugadores.e} ganó el combate!`, 800)
            ganador = 'e'; terminado = true
            detenerMusica()
            return
        }
        // Elección de reemplazos cuando uno o ambos Pokémon activos se debilitan
        let indiceRival: number | null = null
        let indicePropio: number | null = null

        if (pvp) {
            // Si ambos cayeron el mismo turno (ej. retroceso o tormenta), elegimos en paralelo para evitar bloqueos
            await Promise.all([
                (async () => {
                    if (act.p.hp <= 0) {
                        ui.fijarMensaje('¿Qué Pokémon enviarás?')
                        indicePropio = (await elegirMiembro(m => m.hp > 0, false, '¿Qué Pokémon enviarás?')) ?? equipos.p.findIndex(m => m.hp > 0)
                        pvp.enviarCambioForzado(indicePropio)
                    }
                })(),
                (async () => {
                    if (act.e.hp <= 0) {
                        ui.fijarMensaje(`Esperando a que ${jugadores.e} envíe un Pokémon...`)
                        indiceRival = await pvp.esperarCambioForzado()
                    }
                })(),
            ])
        } else {
            if (act.e.hp <= 0) indiceRival = equipos.e.findIndex(m => m.hp > 0)
            if (act.p.hp <= 0) {
                ui.fijarMensaje('¿Qué Pokémon enviarás?')
                indicePropio = (await elegirMiembro(m => m.hp > 0, false, '¿Qué Pokémon enviarás?')) ?? equipos.p.findIndex(m => m.hp > 0)
            }
        }

        if (indiceRival !== null && equipos.e[indiceRival]) {
            const n = equipos.e[indiceRival]
            await enviar(n, `¡${jugadores.e} envió a ${n.n}!`)
            await entrarEnCampo(n)
        }
        if (indicePropio !== null && equipos.p[indicePropio]) {
            const n = equipos.p[indicePropio]
            await enviar(n, `¡Adelante, ${n.n}!`)
            await entrarEnCampo(n)
        }
    }

    async function ronda(accion: Accion) {
        pend.p = accion

        if (pvp){
            // Serializa nuestra acción local a JSON para enviarla por WebRTC
            const accionLocal: AccionRed =
                accion.k === 'c'
                    ? { k: 'c', i: accion.i }
                    : accion.k === 'o'
                        ? { k: 'o', obj: accion.obj, i: accion.i }
                        : { k: 'm', idx: act.p.mov.indexOf(accion.m) }

            const semillaHost = pvp.enviarTurno(accionLocal)
            ui.fijarMensaje(`Esperando jugada de ${jugadores.e}...`)
            const red = await pvp.esperarTurnoRival()
            if (terminado) return

            // Inicializa el generador aleatorio determinista con la semilla del Host para este turno
            const semillaTurno = pvp.esHost ? (semillaHost ?? 12345) : (red.semilla ?? 12345)
            rng = crearRng(semillaTurno)

            // Reconstruye la acción recibida del rival sobre su Pokémon activo (act.e)
            if (red.accion.k === 'c') {
                pend.e = { k: 'c', i: red.accion.i }
            } else if (red.accion.k === 'o') {
                pend.e = { k: 'o', obj: red.accion.obj, i: red.accion.i }
            } else if (act.e.cargando) {
                pend.e = { k: 'm', m: act.e.cargando }
            } else if (red.accion.idx < 0) {
                pend.e = { k: 'm', m: forcejeo() }
            } else {
                pend.e = { k: 'm', m: act.e.mov[red.accion.idx] ?? act.e.mov[0] }
            }
        } else {
            pend.e = elegirAccionRival()
        }

        const prioridad = (a: Accion) => (a.k === 'c' ? 10 : a.k === 'o' ? 9 : (a.m.prio ?? 0))
        // Orden canónico (Host primero) para que ambos navegadores consuman rng() en idéntico orden en empates
        const ordenLados: Lado[] = pvp && !pvp.esHost ? ['e', 'p'] : ['p', 'e']
        const cola = ordenLados.map(l => ({ lado: l, a: pend[l], por: act[l], pri: prioridad(pend[l]), vel: velEfectiva(act[l]), rapido: garraRapida(act[l]) ? 1 : 0 }))
        cola.sort((x, y) => y.pri - x.pri || y.rapido - x.rapido || (campo.espacio > 0 ? x.vel - y.vel : y.vel - x.vel) || rng() - .5)

        for (const x of cola) {
            if (act.p.hp <= 0 || act.e.hp <= 0 || terminado) break
            if (x.a.k === 'm' && act[x.lado] !== x.por) continue
            await ejecutar(x.lado, x.a)
        }
        if (terminado) return
        await finDeTurno()
        await resolverDesmayos()
    }

    esc.mostrarBandejas({ p: equipos.p.length, e: equipos.e.length })
    await dec(`¡${jugadores.e} quiere combatir!`, 500)
    await enviar(act.e, `¡${jugadores.e} envió a ${act.e.n}!`)
    await enviar(act.p, `¡${jugadores.p} envió a ${act.p.n}!`)
    await dormir(300)
    while (!terminado) await ronda(await menuJugador())
    ui.fijarMensaje(`¡Ganó ${ganador === 'p' ? jugadores.p : jugadores.e}!`)
    if (pvp) {
        await ui.elegir([{ titulo: 'Salir al menú', ventana: 2, v: 1 }])
        opcionesPVP.onSalir?.()
    } else {
        await ui.elegir([{ titulo: 'Revancha', ventana: 2, v: 1 }])
    }

    // Si el rival cierra su pestaña o pierde internet durante el combate, avisamos y cerramos la partida
    pvp?.onDesconexion(() => {
        if (!terminado) {
            terminado = true
            ui.fijarMensaje(`¡${jugadores.e} se desconectó del combate!`)
        }
    })
}