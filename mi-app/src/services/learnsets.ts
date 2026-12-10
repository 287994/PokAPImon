import { MOVS, especieDe } from '../batalla/datos';
import { movimientosPorDefecto } from '../batalla/pokedex';

export interface Aprendibles {
    movs: string[];
    origen: 'pokeapi' | 'cache' | 'aproximado';
}

const POKEAPI = 'https://pokeapi.co/api/v2/pokemon';
const CLAVE_CACHE = 'pokapimon_learnsets_v1';

const enMemoria = new Map<number, Promise<Aprendibles>>();

function leerCache(): Record<string, string[]> {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_CACHE) ?? '{}');
    } catch {
        return {};
    }
}

function guardarCache(id: number, movs: string[]) {
    try {
        const todo = leerCache();
        todo[String(id)] = movs;
        localStorage.setItem(CLAVE_CACHE, JSON.stringify(todo));
    } catch {
        /* sin espacio en localStorage: se vuelve a pedir la próxima vez */
    }
}

function ordenar(movs: string[]) {
    return [...new Set(movs)].filter((m) => MOVS[m]).sort((a, b) => MOVS[a].n.localeCompare(MOVS[b].n, 'es'));
}

function aproximar(id: number): string[] {
    const e = especieDe(id);
    return ordenar(
        Object.entries(MOVS)
            .filter(([, m]) => m.t === 'Normal' || e.t.includes(m.t))
            .map(([k]) => k)
    );
}

async function pedir(id: number): Promise<Aprendibles> {
    const guardado = leerCache()[String(id)];
    if (guardado?.length) return { movs: ordenar(guardado), origen: 'cache' };
    try {
        const res = await fetch(`${POKEAPI}/${id}`);
        if (!res.ok) throw new Error(`PokeAPI respondió ${res.status}`);
        const datos = (await res.json()) as { moves: { move: { name: string } }[] };
        const movs = ordenar(datos.moves.map((m) => m.move.name));
        if (!movs.length) throw new Error('PokeAPI no devolvió movimientos');
        guardarCache(id, movs);
        return { movs, origen: 'pokeapi' };
    } catch {
        return { movs: aproximar(id), origen: 'aproximado' };
    }
}

export function obtenerMovimientosAprendibles(id: number): Promise<Aprendibles> {
    let p = enMemoria.get(id);
    if (!p) {
        p = pedir(id);
        enMemoria.set(id, p);
    }
    return p;
}

const puntuar = (id: number, clave: string) => {
    const m = MOVS[clave];
    const stab = especieDe(id).t.includes(m.t) ? 1.5 : 1;
    const fiable = m.pre ? m.pre / 100 : 1;
    const lento = m.carga || m.recarga ? 0.6 : 1;
    return (m.fijo ? 40 : (m.p ?? 0)) * stab * fiable * lento;
};

const utilidad = (clave: string) => {
    const m = MOVS[clave];
    if (m.cura) return 5;
    if (m.proteccion === 'proteger') return 4;
    if (m.cambios?.yo?.length && !m.cambios.rival) return 3;
    if (m.estado && m.estado[1] >= 75) return 2;
    return 0;
};

export function movimientosSugeridos(id: number, aprendibles: string[], cantidad = 4): string[] {
    const ataques = aprendibles.filter((k) => MOVS[k].p && !MOVS[k].suicida && !MOVS[k].ko).sort((a, b) => puntuar(id, b) - puntuar(id, a));
    const elegidos: string[] = [];
    const tipos = new Set<string>();
    for (const k of ataques) {
        if (elegidos.length >= 3) break;
        if (!tipos.has(MOVS[k].t)) {
            elegidos.push(k);
            tipos.add(MOVS[k].t);
        }
    }
    for (const k of ataques) if (elegidos.length < 3 && !elegidos.includes(k)) elegidos.push(k);
    const apoyo = aprendibles.filter((k) => utilidad(k) > 0).sort((a, b) => utilidad(b) - utilidad(a))[0];
    if (apoyo) elegidos.push(apoyo);
    for (const k of ataques) if (elegidos.length < cantidad && !elegidos.includes(k)) elegidos.push(k);
    if (!elegidos.length) {
        for (const k of movimientosPorDefecto(especieDe(id))) if (aprendibles.includes(k)) elegidos.push(k);
    }
    return elegidos.slice(0, cantidad);
}
