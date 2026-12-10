import type {Request, Response} from 'express'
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

    public async createUser(req:Request,res:Response){
        let dto: CreateUserDTO;
        try {
            dto = CreateUserDTO.create(req.body);
        } catch (error) {
            return res.status(400).json({error: error instanceof Error ? error.message : "datos invalidos"});
        }
        try {
            const { name, contrasenia } = dto as unknown as { name: string; contrasenia: string };
            const existente = await User.findOne({ where: { name } });
            if (existente) return res.status(409).json({error: "ese nombre de usuario ya existe"});

            const user = await User.create({ name, contrasenia: hashPassword(contrasenia) });
            return res.status(201).json({ message:"usuario creado correctamente", idUser: user.get("idUser"), name: user.get("name") })

        } catch (error) {
            console.error(error);
            return res.status(500).json({error:"internal server error"});
        }
    }

    public async login(req:Request,res:Response){
        try {
            const { name, contrasenia } = (req.body ?? {}) as Record<string, unknown>;
            if (typeof name !== "string" || typeof contrasenia !== "string" || !name.trim() || !contrasenia) {
                return res.status(400).json({error: "usuario y contraseña son obligatorios"});
            }

            const user = await User.findOne({ where: { name: name.trim() } });
            const guardada = user?.get("contrasenia") as string | undefined;
            const verificacion = guardada ? verifyPassword(contrasenia.trim(), guardada) : { ok: false, needsUpgrade: false };
            if (!user || !verificacion.ok) return res.status(401).json({error: "usuario o contraseña incorrectos"});

            if (verificacion.needsUpgrade) await user.update({ contrasenia: hashPassword(contrasenia.trim()) });
            return res.status(200).json({ idUser: user.get("idUser"), name: user.get("name") });

        } catch (error) {
            console.error(error);
            return res.status(500).json({error:"internal server error"});
        }
    }
}
