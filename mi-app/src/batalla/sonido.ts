import { urlAudioAnim, urlGrito } from './recursos'

const VOLUMEN_MUSICA = 0.35
const VOLUMEN_EFECTOS = 0.7

let silenciado = false
let musica: HTMLAudioElement | null = null
const cache = new Map<string, HTMLAudioElement>()

const base = (url: string) => {
    let a = cache.get(url)
    if (!a) { a = new Audio(url); a.preload = 'auto'; cache.set(url, a) }
    return a
}

let contexto: AudioContext | null = null

export function reproducir(url: string | null | undefined, volumen = 1, velocidad = 1) {
    if (!url || silenciado) return
    const a = base(url).cloneNode() as HTMLAudioElement
    const nivel = Math.max(0, volumen * VOLUMEN_EFECTOS)
    a.volume = Math.min(1, nivel)
    a.playbackRate = velocidad
    a.preservesPitch = false
    if (nivel > 1) {
        try {
            contexto ??= new AudioContext()
            void contexto.resume()
            const ganancia = contexto.createGain()
            ganancia.gain.value = nivel
            contexto.createMediaElementSource(a).connect(ganancia).connect(contexto.destination)
        } catch { }
    }
    void a.play().catch(() => { })
}

export async function precargarAnim(nombre: string) {
    const url = await urlAudioAnim(nombre)
    if (url) base(url)
}

export async function sonidoAnim(nombre: string, volumen = 100) {
    reproducir(await urlAudioAnim(nombre), volumen / 100)
}

export async function gritar(id: number, velocidad = 1) {
    reproducir(await urlGrito(id), 1, velocidad)
}

export function iniciarMusica(url: string, repetir = true) {
    detenerMusica()
    musica = new Audio(url)
    musica.loop = repetir
    musica.volume = VOLUMEN_MUSICA
    if (!silenciado) void musica.play().catch(() => { })
}

export function detenerMusica() {
    musica?.pause()
    musica = null
}

export function fijarSilencio(valor: boolean) {
    silenciado = valor
    if (valor) musica?.pause()
    else void musica?.play().catch(() => { })
}