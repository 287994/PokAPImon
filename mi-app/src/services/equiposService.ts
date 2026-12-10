import type { MiembroEquipo } from '../batalla/tipos';

export interface PokemonEquipo {
    especie: number;
    movs: string[];
    objeto: string | null;
}

export interface EquipoGuardado {
    idEquipo: number;
    idUser: number;
    nombre: string;
    pokemones: PokemonEquipo[];
}

export type PayloadEquipo = Omit<EquipoGuardado, 'idEquipo'>;

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000';

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
    let res: Response;
    try {
        res = await fetch(`${API_URL}${ruta}`, {
            headers: { 'Content-Type': 'application/json' },
            ...opciones,
        });
    } catch {
        throw new Error('No se pudo conectar con el servidor');
    }
    const cuerpo = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
        const mensaje = (cuerpo as { error?: string } | null)?.error;
        throw new Error(mensaje ?? `Error del servidor (${res.status})`);
    }
    return cuerpo as T;
}

export const obtenerEquiposUsuario = (idUser: number) => pedir<EquipoGuardado[]>(`/equipos/usuario/${idUser}`);

export const crearEquipo = (payload: PayloadEquipo) =>
    pedir<EquipoGuardado>('/equipos', { method: 'POST', body: JSON.stringify(payload) });

export const actualizarEquipo = (idEquipo: number, payload: PayloadEquipo) =>
    pedir<EquipoGuardado>(`/equipos/${idEquipo}`, { method: 'PUT', body: JSON.stringify(payload) });

export const eliminarEquipo = (idEquipo: number) => pedir<null>(`/equipos/${idEquipo}`, { method: 'DELETE' });

export const aMiembros = (equipo: EquipoGuardado): MiembroEquipo[] =>
    equipo.pokemones.map((p) => ({ id: p.especie, movs: p.movs, objeto: p.objeto ?? undefined }));
