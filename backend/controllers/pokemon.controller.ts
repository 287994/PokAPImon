import type {Request, Response} from 'express'
import {Equipo, equipoPokemon, Pokemon, User} from "../models";
import sequelizeConnection from "../conf/database.sequelize.connection";
import { SaveEquipoDTO } from "../dtos/Equipo/SaveEquipoDTO";
import { movimientosNoAprendibles } from "../services/learnset.service";

const sequelize = sequelizeConnection.getSequelize();

export class pokemonController{
    constructor(){};
    
    public async getAllPokemons(_req:Request, res:Response) {
        try {
            const pokemons = await Pokemon.findAll();
            if(!pokemons)return res.status(404).json({message: "lista de pokemons vacia"});
            return res.status(200).json({pokemons});

        } catch (error) {
            return res.status(500).json({message: "internal server error"});
        }
    }
}
