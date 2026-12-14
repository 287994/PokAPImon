import {client} from "../conf/axios";


export async function getAllPokemons() {
    try {
        const data = await client.get(`/$`);
        return data;
    } catch {
        return [];
    }
}


export const iniciarSesion = async (name: string, contrasenia: string) => {
    try {
        const response = await client.post<{ idUser: number, name: string }>('/usuarios/login', { name, contrasenia });
        if (response.status !== 200) {
            return null;
        }
        return response.data;
    } catch (error) {
        console.log(error);
        return null;
    }
}
