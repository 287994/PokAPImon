import type { MiembroEquipo } from '../batalla/tipos';
import axios from "axios";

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

const api = axios.create({baseURL: 'http://localhost:3000/api/equipos'}); 
// const STORAGE_KEY = 'pokapimon_equipos_local';

// function leerLocal(idUser: string): EquipoGuardado[] {
//     try {
//         const raw = localStorage.getItem(STORAGE_KEY);
//         const todos: EquipoGuardado[] = raw ? JSON.parse(raw) : [];
//         return todos.filter((e) => e.idUser === idUser);
//     } catch {
//         return [];
//     }
// }

// function guardarLocal(todos: EquipoGuardado[]) {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
// }

export async function obtenerEquiposUsuario(idUser: number): Promise<EquipoGuardado[]> {
    try {
        const {data} = await api.get(`/${idUser}`);
        return data;
    } catch {
        return [];
    }
}

export async function crearEquipo(payload: PayloadEquipo): Promise<EquipoGuardado> {
        const { data } = await api.post('/',payload)
        return data
}

export async function actualizarEquipo(idEquipo: number, payload: PayloadEquipo): Promise<EquipoGuardado> {
    const { data } = await api.put(`/${idEquipo}`, payload);
    return data;
}

export const aMiembros = (equipo: EquipoGuardado): MiembroEquipo[] =>
    equipo.pokemones.map((p) => ({ id: p.especie, movs: p.movs, objeto: p.objeto ?? undefined }))

