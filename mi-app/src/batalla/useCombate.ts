import { useEffect, useMemo, useRef, useState } from 'react'
import type { Entrenadores, Estado, FilaMochila, Interfaz, ItemMenu, Lado, PartidaCombate, TarjetaEquipo } from './tipos'
import { MOCHILA_ALIADO, MOCHILA_RIVAL } from './config'
import { ErrorEquipo, crearEquipo } from './calculo'
import { crearEscenario } from './escenario'
import type { Elementos, Escenario } from './escenario'
import { jugarCombate } from './motor'
import { AUDIO, FaltaRecurso, cargarSpritePokemon } from './recursos'
import { detenerMusica, iniciarMusica, reproducir } from './sonido'
import { dormir } from './utiles'

class Cancelado extends Error { }

export function useCombate(entrenadores: Entrenadores, partida: PartidaCombate) {
    const escena = useRef<HTMLDivElement>(null)
    const efectos = useRef<HTMLDivElement>(null)
    const posJugador = useRef<HTMLDivElement>(null)
    const posRival = useRef<HTMLDivElement>(null)
    const sprJugador = useRef<HTMLImageElement>(null)
    const sprRival = useRef<HTMLImageElement>(null)
    const hudJugador = useRef<HTMLDivElement>(null)
    const hudRival = useRef<HTMLDivElement>(null)

    const [msg, setMsg] = useState({ t: 'Presiona el botón para comenzar.', n: Infinity, esp: false })
    const setMensaje = (t: string) => setMsg({ t, n: t.length, esp: false })
    const [menu, setMenu] = useState<ItemMenu<unknown>[]>([])
    const [seleccion, setSeleccion] = useState(true)
    const [vida, setVida] = useState({ p: 1, e: 1 })
    const [psTexto, setPsTexto] = useState('')
    const [activos, setActivos] = useState({ p: partida.equipoAliado[0]?.id ?? 0, e: partida.equipoRival[0]?.id ?? 0 })
    const [pantalla, setPantalla] = useState<{ k: 'equipo'; tarjetas: TarjetaEquipo[]; mensaje: string; cancelar: boolean } | { k: 'mochila'; filas: FilaMochila[] } | null>(null)
    const [estados, setEstados] = useState<Record<Lado, Estado | null>>({ p: null, e: null })

    const vivo = useRef(true)
    const ocupado = useRef(false)
    const saltar = useRef(false)
    const resolver = useRef<((v: unknown) => void) | null>(null)
    const escenario = useRef<Escenario | null>(null)
    const jugadores = useRef(entrenadores)
    const partidaActual = useRef(partida)

    useEffect(() => { jugadores.current = entrenadores; partidaActual.current = partida })

    useEffect(() => {
        vivo.current = true
        return () => { vivo.current = false; detenerMusica() }
    }, [])

    const ui = useMemo<Interfaz>(() => ({
        async decir(texto, espera = 700) {
            saltar.current = false
            setMsg({ t: texto, n: 0, esp: false })
            for (let i = 0; i < texto.length; i++) {
                if (saltar.current) break
                setMsg({ t: texto, n: i + 1, esp: false })
                await dormir(22)
                if (!vivo.current) throw new Cancelado()
            }
            setMsg({ t: texto, n: texto.length, esp: espera >= 400 })
            await dormir(espera)
            if (!vivo.current) throw new Cancelado()
        },
        fijarMensaje: (t) => setMsg({ t, n: t.length, esp: false }),
        elegir<V>(items: ItemMenu<V>[]) {
            return new Promise<V>(res => {
                resolver.current = v => res(v as V)
                setMenu(items as ItemMenu<unknown>[])
            })
        },
        elegirEquipo(tarjetas, opciones) {
            return new Promise<number | null>(res => {
                resolver.current = v => res(v as number | null)
                setPantalla({ k: 'equipo', tarjetas, ...opciones })
            })
        },
        elegirMochila(filas) {
            return new Promise<string | null>(res => {
                resolver.current = v => res(v as string | null)
                setPantalla({ k: 'mochila', filas })
            })
        },
        pintarVida(m, valor) {
            setVida(v => ({ ...v, [m.lado]: valor / m.st.hp }))
            if (m.lado === 'p') setPsTexto(`${Math.ceil(valor)} / ${m.st.hp}`)
        },
        fijarEstado(m) {
            setEstados(s => ({ ...s, [m.lado]: m.estado ?? null }))
        },
        fijarActivo(m) {
            setEstados(s => ({ ...s, [m.lado]: m.estado ?? null }))
            setActivos(a => ({ ...a, [m.lado]: m.id }))
            setVida(v => ({ ...v, [m.lado]: m.hp / m.st.hp }))
            if (m.lado === 'p') setPsTexto(`${m.hp} / ${m.st.hp}`)
        },
    }), [])

    const elegirOpcion = (v: unknown) => {
        reproducir(AUDIO.sonidoSeleccionar)
        setMenu([])
        setPantalla(null)
        resolver.current?.(v)
        resolver.current = null
    }

    const leerElementos = (): Elementos | null => {
        const e = escena.current, f = efectos.current
        const pj = posJugador.current, pr = posRival.current
        const sj = sprJugador.current, sr = sprRival.current
        const hj = hudJugador.current, hr = hudRival.current
        if (!e || !f || !pj || !pr || !sj || !sr || !hj || !hr) return null
        return { escena: e, efectos: f, pos: { p: pj, e: pr }, spr: { p: sj, e: sr }, hud: { p: hj, e: hr } }
    }

    async function empezar() {
        if (ocupado.current) return
        const el = leerElementos()
        if (!el) return
        ocupado.current = true
        reproducir(AUDIO.sonidoSeleccionar)
        iniciarMusica(AUDIO.musicaCombate)
        escenario.current ??= crearEscenario(el)
        const esc = escenario.current
        esc.reiniciar()
        setSeleccion(false)
        setVida({ p: 1, e: 1 })
        try {
            const par = partidaActual.current
            const eq = { p: crearEquipo(par.equipoAliado, 'p', par.nivel), e: crearEquipo(par.equipoRival, 'e', par.nivel) }
            setActivos({ p: eq.p[0].id, e: eq.e[0].id })
            setPsTexto(`${eq.p[0].hp} / ${eq.p[0].st.hp}`)
            await Promise.all([
                ...eq.p.map(m => cargarSpritePokemon(m.id, 'espalda')),
                ...eq.e.map(m => cargarSpritePokemon(m.id, 'frente')),
                esc.cargarRecursos([...eq.p, ...eq.e].flatMap(m => m.mov.map(x => x.fx))),
            ])
            await jugarCombate(ui, esc, eq, jugadores.current, { p: { ...(par.mochilaAliado ?? MOCHILA_ALIADO) }, e: { ...(par.mochilaRival ?? MOCHILA_RIVAL) } })
        } catch (err) {
            if (err instanceof FaltaRecurso || err instanceof ErrorEquipo) setMensaje(err.message)
            else if (!(err instanceof Cancelado)) console.error(err)
        } finally {
            ocupado.current = false
            detenerMusica()
            if (vivo.current) setSeleccion(true)
        }
    }

    return {
        refs: { escena, efectos, posJugador, posRival, sprJugador, sprRival, hudJugador, hudRival },
        mensaje: msg.t.slice(0, msg.n), mensajeCompleto: msg.t, esperando: msg.esp,
        menu, seleccion, vida, psTexto, activos, estados, pantalla, nivel: partida.nivel,
        empezar, elegirOpcion,
        saltarTexto: () => { saltar.current = true },
    }
}