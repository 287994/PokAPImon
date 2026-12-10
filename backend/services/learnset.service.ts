const POKEAPI = "https://pokeapi.co/api/v2/pokemon";

const cache = new Map<number, Promise<Set<string> | null>>();

async function pedir(especie: number): Promise<Set<string> | null> {
    try {
        const res = await fetch(`${POKEAPI}/${especie}`);
        if (!res.ok) return null;
        const datos = (await res.json()) as { moves: { move: { name: string } }[] };
        return new Set(datos.moves.map((m) => m.move.name));
    } catch {
        return null;
    }
}

export function obtenerLearnset(especie: number): Promise<Set<string> | null> {
    let p = cache.get(especie);
    if (!p) {
        p = pedir(especie);
        cache.set(especie, p);
        void p.then((r) => {
            if (r === null) cache.delete(especie);
        });
    }
    return p;
}

export async function movimientosNoAprendibles(especie: number, movs: string[]): Promise<string[]> {
    const learnset = await obtenerLearnset(especie);
    if (!learnset) return [];
    return movs.filter((m) => !learnset.has(m));
}
