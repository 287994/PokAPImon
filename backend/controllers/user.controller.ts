import type {Request, Response} from 'express'
import bcrypt from 'bcryptjs';  //libreria para generar y verificar hashes
import {User} from "../models";
import { CreateUserDTO } from "../dtos/User/CreateUserDTO";
import { ResponseUserDTO } from "../dtos/User/ResponseUserDTO";
import { hashPassword, verifyPassword } from "../services/password";

export class UserController{
    
    constructor(){};

    public async getUserByID(req:Request, res:Response) {
        try {
            const id=Number(req.params.id);
            if (isNaN(id))return res.status(400).json({message: "ID invalido"});

            const user = await User.findByPk(id);
            if(!user)return res.status(404).json({message: "usuario no encontrado"});

            const plainText = user.get({plain:true}) as {
                idUser:number;
                name:string;
                email:string;
            }
            
            return res.status(200).json({plainText});

        } catch (error) {
            return res.status(500).json({message: "internal server error"});
        }
    }

    public async getMostScored(req:Request,res:Response){
        try {
            const users=await User.findAll({
                order:[["puntaje","DESC"]],
                limit: 10,
            }); 
            return res.status(200).json(users.map(u=>ResponseUserDTO.create(u)));
        
        } catch (error) {
            return res.status(500).json({message: "internal server error"});
        }
    }

    public async login(req:Request,res:Response){
        try {
            const { name, contrasenia } = req.body;
            if (typeof name !== "string" || typeof contrasenia !== "string" || !name.trim() || !contrasenia) {
                return res.status(400).json({error: "usuario y contraseña son obligatorios"});
            }

            const user = await User.findOne({ where: {name} });

            if (!user) return res.status(401).json({error: "usuario incorrectos"});
            
            const passwordValida = await bcrypt.compare(contrasenia, user.contrasenia);
            
            if(!passwordValida) return res.status(401).json({message: "contrasenia incorrecta"});

            

          

            //Compara la contraseña escrita con el hash guardado ('user.contrasenia').
            //bcrypt extrae el salt del hash almacenado y encripta la entrada con ese mismo salt
            //y devuelve true si ambos resultados coinciden


            //Si es valido devuelve los datos publicos del usuario
            return res.status(200).json({ idUser: user.idUser, name: user.name });
        } catch (error) {
            console.error(error);
            return res.status(500).json({error:"internal server error"});
        }
    }

    public async createUser(req:Request,res:Response){
        try{
            //Valida y limpia los datos usando el DTO
            //Se usa un try/catch interno para devolver 400 si el cliente mando los datos mal
            //en lugar de seguir con el catch general que devuelve 500
            let dto: CreateUserDTO;
            try{
                dto = CreateUserDTO.create(req.body);
            }catch(error){
                return res.status(400).json({
                    message: error instanceof Error ? error.message : "datos invalidos",
                });
            }

            //Consulta si ya existe un usuario con ese mismo nombre
            const existente = await User.findOne({ where: { name: dto.name } });
            if(existente){
                return res.status(409).json({ message: "el nombre de usuario ya existe" });
            }

            //Encripta la contraseña con un salt round de 10
            //Genera una cadena aleatoria (salt) + 2^10 (1,024) rondas de procesamiento
            const hashedPassword = await bcrypt.hash(dto.contrasenia, 10);

            //Guarda el usuario en postgre sustituyendo la clave original por el hash
            await User.create({
                name: dto.name,
                contrasenia: hashedPassword,
            });

            return res.status(201).json({ message: "usuario creado correctamente" });
        }catch(error){
            console.error(error);
            return res.status(500).json({ message: "internal server error" });
        }
    }
}
