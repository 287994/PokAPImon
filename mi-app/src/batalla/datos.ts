import type { Tipo } from './tipos'

export const VENTANA_TIPO: Record<Tipo, number> = { Normal: 1, Planta: 3, Fuego: 2, Agua: 4, Hielo: 5, Eléctrico: 6, Lucha: 7, Veneno: 8, Tierra: 9, Volador: 10, Psíquico: 11, Bicho: 12, Roca: 13, Fantasma: 14, Dragón: 15, Siniestro: 16, Acero: 17, Hada: 18 }
export const TIPO_FILA: Record<Tipo, number> = { Normal: 13, Planta: 10, Fuego: 7, Agua: 18, Hielo: 12, Eléctrico: 4, Lucha: 6, Veneno: 14, Tierra: 11, Volador: 8, Psíquico: 15, Bicho: 1, Roca: 16, Fantasma: 9, Dragón: 3, Siniestro: 2, Acero: 17, Hada: 5 }

export const VENTAJAS: Partial<Record<Tipo, Partial<Record<Tipo, number>>>> = {
    Normal:    { Roca: .5, Acero: .5, Fantasma: 0 },
    Fuego:     { Planta: 2, Hielo: 2, Bicho: 2, Acero: 2, Fuego: .5, Agua: .5, Roca: .5, Dragón: .5 },
    Agua:      { Fuego: 2, Tierra: 2, Roca: 2, Agua: .5, Planta: .5, Dragón: .5 },
    Eléctrico: { Agua: 2, Volador: 2, Eléctrico: .5, Planta: .5, Dragón: .5, Tierra: 0 },
    Planta:    { Agua: 2, Tierra: 2, Roca: 2, Fuego: .5, Planta: .5, Veneno: .5, Volador: .5, Bicho: .5, Dragón: .5, Acero: .5 },
    Hielo:     { Planta: 2, Tierra: 2, Volador: 2, Dragón: 2, Fuego: .5, Agua: .5, Hielo: .5, Acero: .5 },
    Lucha:     { Normal: 2, Hielo: 2, Roca: 2, Siniestro: 2, Acero: 2, Veneno: .5, Volador: .5, Psíquico: .5, Bicho: .5, Hada: .5, Fantasma: 0 },
    Veneno:    { Planta: 2, Hada: 2, Veneno: .5, Tierra: .5, Roca: .5, Fantasma: .5, Acero: 0 },
    Tierra:    { Fuego: 2, Eléctrico: 2, Veneno: 2, Roca: 2, Acero: 2, Planta: .5, Bicho: .5, Volador: 0 },
    Volador:   { Planta: 2, Lucha: 2, Bicho: 2, Eléctrico: .5, Roca: .5, Acero: .5 },
    Psíquico:  { Lucha: 2, Veneno: 2, Psíquico: .5, Acero: .5, Siniestro: 0 },
    Bicho:     { Planta: 2, Psíquico: 2, Siniestro: 2, Fuego: .5, Lucha: .5, Veneno: .5, Volador: .5, Fantasma: .5, Acero: .5, Hada: .5 },
    Roca:      { Fuego: 2, Hielo: 2, Volador: 2, Bicho: 2, Lucha: .5, Tierra: .5, Acero: .5 },
    Fantasma:  { Psíquico: 2, Fantasma: 2, Siniestro: .5, Normal: 0 },
    Dragón:    { Dragón: 2, Acero: .5, Hada: 0 },
    Siniestro: { Psíquico: 2, Fantasma: 2, Lucha: .5, Siniestro: .5, Hada: .5 },
    Acero:     { Hielo: 2, Roca: 2, Hada: 2, Fuego: .5, Agua: .5, Eléctrico: .5, Acero: .5 },
    Hada:      { Lucha: 2, Dragón: 2, Siniestro: 2, Fuego: .5, Veneno: .5, Acero: .5 }
}

export { MOVS } from './movimientos'
export { POKEDEX, especieDe } from './pokedex'