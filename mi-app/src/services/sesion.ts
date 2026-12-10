export interface Usuario {
    idUser: number;
    name: string;
}

const CLAVE = 'pokapimon_sesion';

export function leerSesion(): Usuario | null {
    try {
        const u = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<Usuario> | null;
        return u && typeof u.idUser === 'number' && typeof u.name === 'string' ? { idUser: u.idUser, name: u.name } : null;
    } catch {
        return null;
    }
}

export const guardarSesion = (u: Usuario) => localStorage.setItem(CLAVE, JSON.stringify(u));
export const borrarSesion = () => localStorage.removeItem(CLAVE);
