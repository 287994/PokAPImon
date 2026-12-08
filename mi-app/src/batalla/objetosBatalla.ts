import type { EstadSubible } from './tipos'

export type EfectoBatalla =
    | { k: 'curar'; ps: number }
    | { k: 'curarTodo' }
    | { k: 'revivir'; fr: number }
    | { k: 'subir'; e: EstadSubible; n: number }
    | { k: 'pp'; n: number; todos?: boolean }
    | { k: 'estado'; cura: string }

export interface ObjetoBatalla { n: string; efecto: EfectoBatalla }

type Fila = [string, string, EfectoBatalla]

const FILAS: Fila[] = [
    ['potion', 'Poción', { k: 'curar', ps: 20 }],
    ['super-potion', 'Superpoción', { k: 'curar', ps: 60 }],
    ['hyper-potion', 'Hiperpoción', { k: 'curar', ps: 120 }],
    ['max-potion', 'Máx. Poción', { k: 'curarTodo' }],
    ['full-restore', 'Restaurar Todo', { k: 'curarTodo' }],
    ['fresh-water', 'Agua Fresca', { k: 'curar', ps: 30 }],
    ['soda-pop', 'Refresco', { k: 'curar', ps: 50 }],
    ['lemonade', 'Limonada', { k: 'curar', ps: 70 }],
    ['moomoo-milk', 'Leche Mu-mu', { k: 'curar', ps: 100 }],
    ['berry-juice', 'Zumo de Baya', { k: 'curar', ps: 20 }],
    ['sweet-heart', 'Corazón Dulce', { k: 'curar', ps: 20 }],
    ['energy-powder', 'Polvo Energía', { k: 'curar', ps: 60 }],
    ['energy-root', 'Raíz Energía', { k: 'curar', ps: 120 }],
    ['revive', 'Revivir', { k: 'revivir', fr: 0.5 }],
    ['max-revive', 'Máx. Revivir', { k: 'revivir', fr: 1 }],
    ['revival-herb', 'Hierba Revivir', { k: 'revivir', fr: 1 }],
    ['heal-powder', 'Polvo Curación', { k: 'estado', cura: 'todos' }],
    ['antidote', 'Antídoto', { k: 'estado', cura: 'envenenado' }],
    ['burn-heal', 'Antiquemar', { k: 'estado', cura: 'quemado' }],
    ['ice-heal', 'Antihielo', { k: 'estado', cura: 'congelado' }],
    ['awakening', 'Despertar', { k: 'estado', cura: 'dormido' }],
    ['paralyze-heal', 'Antiparalizador', { k: 'estado', cura: 'paralizado' }],
    ['full-heal', 'Cura Total', { k: 'estado', cura: 'todos' }],
    ['lava-cookie', 'Galleta Lava', { k: 'estado', cura: 'todos' }],
    ['old-gateau', 'Barquillo Viejo', { k: 'estado', cura: 'todos' }],
    ['casteliacone', 'Cono Castelia', { k: 'estado', cura: 'todos' }],
    ['lumiose-galette', 'Galleta Luminalia', { k: 'estado', cura: 'todos' }],
    ['shalour-sable', 'Galleta Esquirla', { k: 'estado', cura: 'todos' }],
    ['big-malasada', 'Malasada Grande', { k: 'estado', cura: 'todos' }],
    ['pewter-crunchies', 'Crujiente Plateada', { k: 'estado', cura: 'todos' }],
    ['rage-candy-bar', 'Caramelo Furia', { k: 'estado', cura: 'todos' }],
    ['yellow-flute', 'Flauta Amarilla', { k: 'estado', cura: 'confuso' }],
    ['blue-flute', 'Flauta Azul', { k: 'estado', cura: 'dormido' }],
    ['poke-flute', 'Poké Flauta', { k: 'estado', cura: 'dormido' }],
    ['ether', 'Éter', { k: 'pp', n: 10 }],
    ['max-ether', 'Éter Máximo', { k: 'pp', n: 0 }],
    ['elixir', 'Elixir', { k: 'pp', n: 10, todos: true }],
    ['max-elixir', 'Elixir Máximo', { k: 'pp', n: 0, todos: true }],
    ['x-attack', 'Ataque X', { k: 'subir', e: 'a', n: 2 }],
    ['x-defense', 'Defensa X', { k: 'subir', e: 'd', n: 2 }],
    ['x-sp-atk', 'At. Esp. X', { k: 'subir', e: 'x', n: 2 }],
    ['x-sp-def', 'Def. Esp. X', { k: 'subir', e: 'y', n: 2 }],
    ['x-speed', 'Velocidad X', { k: 'subir', e: 's', n: 2 }],
    ['x-accuracy', 'Precisión X', { k: 'subir', e: 'p', n: 2 }],
]

export const OBJETOS_BATALLA: Record<string, ObjetoBatalla> = Object.fromEntries(
    FILAS.map(([id, n, efecto]) => [id, { n, efecto }]),
)

const NOMBRE_ESTAD: Record<EstadSubible, string> = { a: 'el Ataque', d: 'la Defensa', x: 'el Ataque Especial', y: 'la Defensa Especial', s: 'la Velocidad', p: 'la Precisión', e: 'la Evasión' }

export function categoriaObjeto(o: ObjetoBatalla) {
    const k = o.efecto.k
    return k === 'subir' ? 'Batalla' : 'Medicinas'
}

export function descripcionObjeto(clave: string, o: ObjetoBatalla) {
    const e = o.efecto
    switch (e.k) {
        case 'curar': return `Restaura ${e.ps} PS de un Pokémon.`
        case 'curarTodo': return clave === 'full-restore' ? 'Restaura todos los PS y cura todos los problemas de estado de un Pokémon.' : 'Restaura todos los PS de un Pokémon.'
        case 'revivir': return e.fr >= 1 ? 'Revive a un Pokémon debilitado y le restaura todos los PS.' : 'Revive a un Pokémon debilitado con la mitad de sus PS.'
        case 'estado': return e.cura === 'todos' ? 'Cura todos los problemas de estado de un Pokémon.' : `Cura a un Pokémon que está ${e.cura}.`
        case 'pp': return e.todos ? (e.n ? `Restaura ${e.n} PP de todos los movimientos de un Pokémon.` : 'Restaura todos los PP de todos los movimientos de un Pokémon.') : (e.n ? `Restaura ${e.n} PP de un movimiento.` : 'Restaura todos los PP de un movimiento.')
        case 'subir': return `Sube ${e.n} niveles ${NOMBRE_ESTAD[e.e]} del Pokémon durante el combate.`
    }
}
