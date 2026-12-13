import type { MiembroEquipo } from '../batalla/tipos';
import axios from 'axios';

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

// Se elimina '/api' porque index.routes.ts monta el router directamente en '/equipos'
const api = axios.create({ baseURL: 'http://localhost:3000/equipos' });

// Apunta a '/usuario/:idUser' para coincidir con router.get('/usuario/:idUser', controller.getEquiposByUser)
export async function obtenerEquiposUsuario(idUser: number): Promise<EquipoGuardado[]> {
    try {
        const { data } = await api.get(`/usuario/${idUser}`);
        return data;
    } catch {
        return [];
    }
}

// Apunta a POST '/equipos/' -> router.post('/', controller.createEquipo)
export async function crearEquipo(payload: PayloadEquipo): Promise<EquipoGuardado> {
    const { data } = await api.post('/', payload);
    return data;
}

// Apunta a PUT '/equipos/:idEquipo' -> router.put('/:idEquipo', controller.updateEquipo)
export async function actualizarEquipo(idEquipo: number, payload: PayloadEquipo): Promise<EquipoGuardado> {
    const { data } = await api.put(`/${idEquipo}`, payload);
    return data;
}

// Apunta a DELETE '/equipos/:idEquipo' -> router.delete('/:idEquipo', controller.deleteEquipo)
export async function eliminarEquipo(idEquipo: number): Promise<void> {
    await api.delete(`/${idEquipo}`);
}

export const aMiembros = (equipo: EquipoGuardado): MiembroEquipo[] =>
    equipo.pokemones.map((p) => ({ id: p.especie, movs: p.movs, objeto: p.objeto ?? undefined }));