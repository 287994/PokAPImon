import axios from "axios";
export interface EquipoGuardado {
    idEquipo: number;
    Pk1: string;
    Pk2: string;
    Pk3: string;
    Pk4: string;
    Pk5: string;
    Pk6: string;
    idUser: string;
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

export async function obtenerEquiposUsuario(idUser: string): Promise<EquipoGuardado[]> {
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

