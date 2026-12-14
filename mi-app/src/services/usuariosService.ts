import { client } from '../conf/axios';

export const registrarUsuario = async (name: string, contrasenia: string) => {
    try {
        const response = await client.post<{ message: string }>('/usuarios', { name, contrasenia });
        if (response.status !== 201) {
            return null;
        }
        return response.data;
    } catch (error) {
        console.log(error);
        return null;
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
