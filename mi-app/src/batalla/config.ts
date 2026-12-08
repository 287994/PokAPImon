import type { MiembroEquipo, Mochila } from './tipos'

export const EQUIPO_ALIADO: MiembroEquipo[] = [
    { id: 495, movs: ['tackle', 'leer', 'vine-whip', 'wrap'], objeto: 'leftovers' },
    { id: 6, objeto: 'charcoal' },
    { id: 9, objeto: 'sitrus-berry' },
    { id: 3 },
    { id: 282, objeto: 'oran-berry' },
    { id: 149, objeto: 'life-orb' },
]
export const EQUIPO_RIVAL: MiembroEquipo[] = [
    { id: 25, objeto: 'light-ball' },
    { id: 130 },
    { id: 94, objeto: 'focus-sash' },
    { id: 248 },
    { id: 445, objeto: 'choice-band' },
    { id: 376 },
]
export const MOCHILA_RIVAL: Mochila = { 'potion': 2, 'super-potion': 1, 'hyper-potion': 1, 'full-heal': 1, 'revive': 1, 'x-attack': 1, 'x-defense': 1 }
export const MOCHILA_ALIADO: Mochila = {
    'potion': 3, 'super-potion': 2, 'hyper-potion': 1, 'max-potion': 1, 'revive': 1, 'max-revive': 1,
    'ether': 2, 'elixir': 1, 'x-attack': 1, 'x-defense': 1, 'x-speed': 1,
}

/* Trae los nombres de los jugadores.*/
export const ENTRENADOR_1 = 'Entrenador 1' /* Jugador de abajo (Poketomon de espaldas). */
export const ENTRENADOR_2 = 'Entrenador 2' /* Jugador de arriba (Poketomon de frente). */

/* Para la barra de xp decorativa y que se vea como el juego de poketomon. */
export const EXP_ALIADO = 0.35
