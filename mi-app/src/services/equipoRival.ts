import type { MiembroEquipo } from '../batalla/tipos';
import { POKEDEX } from '../batalla/datos';
import { movimientosSugeridos, obtenerMovimientosAprendibles } from './learnsets';

const OBJETOS_RIVAL = ['leftovers', 'life-orb', 'sitrus-berry', 'oran-berry', 'focus-sash', 'choice-band', 'choice-specs', 'expert-belt', 'scope-lens', 'quick-claw'];

const azar = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

export async function generarEquipoRival(tamano = 6): Promise<MiembroEquipo[]> {
    const ids = Object.keys(POKEDEX).map(Number);
    const elegidos = new Set<number>();
    while (elegidos.size < Math.min(tamano, ids.length)) elegidos.add(azar(ids));
    return Promise.all(
        [...elegidos].map(async (id) => {
            const { movs } = await obtenerMovimientosAprendibles(id);
            return {
                id,
                movs: movimientosSugeridos(id, movs),
                objeto: Math.random() < 0.6 ? azar(OBJETOS_RIVAL) : undefined,
            };
        })
    );
}
