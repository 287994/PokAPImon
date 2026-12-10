export class CreateUserDTO{
    //atributos publicos que el controlador pueda leerlos
    public readonly name: string;
    public readonly contrasenia: string;

    private constructor(name: string,/* email: string,*/ contrasenia: string){
        this.name = name;
        // this.email = email;
        this.contrasenia = contrasenia;
    }

    //Recibe unknown porque no se conoce el contenido
    public static create(obj: unknown): CreateUserDTO{
        if (!obj) {
            throw new Error('user cannot be empty');
        }
        if (typeof obj !== 'object') {
            throw new Error('user must be an object');
        }

        //Extrae las propiedades
        const { name,/* email,*/ contrasenia } = obj as Record<string, unknown>;

        if (!name || typeof name !== 'string' || !name.trim()){
            throw new Error('name is required');
        }


        if (!contrasenia || typeof contrasenia !== 'string' || !contrasenia.trim()){
            throw new Error('contrasenia is required');
        }

        // if (
        //     !email ||
        //     typeof email !== 'string' ||
        //     !email.trim() ||
        //     !/^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(
        //         email.trim()
        //     )
        // )
        // {
        //     throw new Error('email is required');
        // }

        //Devuelve el objeto limpio
        return new CreateUserDTO(name.trim(), /*email.trim(),*/ contrasenia.trim());
    }
}