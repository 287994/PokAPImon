import type {Request, Response} from 'express'
import {Equipo, equipoPokemon, Pokemon, User} from "../models";
import sequelizeConnection from "../conf/database.sequelize.connection";
import { SaveEquipoDTO } from "../dtos/Equipo/SaveEquipoDTO";
import { movimientosNoAprendibles } from "../services/learnset.service";

const sequelize = sequelizeConnection.getSequelize();

const INCLUDE_POKEMON = [{ model: equipoPokemon, include: [{ model: Pokemon }] }];

type EquipoCompleto = {
    idEquipo: number;
    idUser: number;
    nombre: string;
    EquipoPokemons?: { slot: number; Pokemon?: { especie: number; mov1: string; mov2: string | null; mov3: string | null; mov4: string | null; objeto: string | null } }[];
};

function formatear(equipo: unknown) {
    const e = (equipo as { get: (o: { plain: true }) => EquipoCompleto }).get({ plain: true });
    const filas = [...(e.EquipoPokemons ?? [])].sort((a, b) => a.slot - b.slot);
    return {
        idEquipo: e.idEquipo,
        idUser: e.idUser,
        nombre: e.nombre,
        pokemones: filas.flatMap((f) => {
            const p = f.Pokemon;
            if (!p) return [];
            return [{
                especie: p.especie,
                movs: [p.mov1, p.mov2, p.mov3, p.mov4].filter((m): m is string => typeof m === "string" && m.length > 0),
                objeto: p.objeto,
            }];
        }),
    };
}

async function validarLegalidad(dto: SaveEquipoDTO): Promise<string | null> {
    for (const [i, p] of dto.pokemones.entries()) {
        const ilegales = await movimientosNoAprendibles(p.especie, p.movs);
        if (ilegales.length) return `El Pokémon ${i + 1} no puede aprender: ${ilegales.join(", ")}`;
    }
    return null;
}

export class equipoController{

    constructor(){};

    public async getEquiposByUser(req:Request, res:Response) {
        try {
            const idUser = Number(req.params.idUser);
            if (!Number.isInteger(idUser)) return res.status(400).json({error: "ID invalido"});

            const user = await User.findByPk(idUser);
            if (!user) return res.status(404).json({error: "usuario no encontrado"});

            const equipos = await Equipo.findAll({
                where: { idUser },
                include: INCLUDE_POKEMON,
                order: [["idEquipo", "ASC"]],
            });
            return res.status(200).json(equipos.map(formatear));
        } catch (error) {
            console.error(error);
            return res.status(500).json({error: "internal server error"});
        }
    }

    public async getEquipo(req:Request, res:Response) {
        try {
            const idEquipo = Number(req.params.idEquipo);
            if (!Number.isInteger(idEquipo)) return res.status(400).json({error: "ID invalido"});

            const equipo = await Equipo.findByPk(idEquipo, { include: INCLUDE_POKEMON });
            if (!equipo) return res.status(404).json({error: "equipo no encontrado"});
            return res.status(200).json(formatear(equipo));
        } catch (error) {
            console.error(error);
            return res.status(500).json({error: "internal server error"});
        }
    }

    public async createEquipo(req:Request, res:Response) {
        let dto: SaveEquipoDTO;
        try {
            dto = SaveEquipoDTO.create(req.body);
        } catch (error) {
            return res.status(400).json({error: error instanceof Error ? error.message : "datos invalidos"});
        }
        try {
            const user = await User.findByPk(dto.idUser);
            if (!user) return res.status(404).json({error: "usuario no encontrado"});

            const ilegal = await validarLegalidad(dto);
            if (ilegal) return res.status(400).json({error: ilegal});

            const idEquipo = await sequelize.transaction(async (t) => {
                const equipo = await Equipo.create({ idUser: dto.idUser, nombre: dto.nombre }, { transaction: t });
                const id = equipo.get("idEquipo") as number;
                await guardarPokemones(id, dto, t);
                return id;
            });

            const completo = await Equipo.findByPk(idEquipo, { include: INCLUDE_POKEMON });
            return res.status(201).json(formatear(completo));
        } catch (error) {
            console.error(error);
            return res.status(500).json({error: "internal server error"});
        }
    }

    public async updateEquipo(req:Request, res:Response) {
        let dto: SaveEquipoDTO;
        const idEquipo = Number(req.params.idEquipo);
        if (!Number.isInteger(idEquipo)) return res.status(400).json({error: "ID invalido"});
        try {
            dto = SaveEquipoDTO.create(req.body);
        } catch (error) {
            return res.status(400).json({error: error instanceof Error ? error.message : "datos invalidos"});
        }
        try {
            const equipo = await Equipo.findByPk(idEquipo);
            if (!equipo) return res.status(404).json({error: "equipo no encontrado"});
            if (equipo.get("idUser") !== dto.idUser) return res.status(403).json({error: "este equipo no es tuyo"});

            const ilegal = await validarLegalidad(dto);
            if (ilegal) return res.status(400).json({error: ilegal});

            await sequelize.transaction(async (t) => {
                await borrarPokemones(idEquipo, t);
                await equipo.update({ nombre: dto.nombre }, { transaction: t });
                await guardarPokemones(idEquipo, dto, t);
            });

            const completo = await Equipo.findByPk(idEquipo, { include: INCLUDE_POKEMON });
            return res.status(200).json(formatear(completo));
        } catch (error) {
            console.error(error);
            return res.status(500).json({error: "internal server error"});
        }
    }

    public async deleteEquipo(req:Request, res:Response) {
        try {
            const idEquipo = Number(req.params.idEquipo);
            if (!Number.isInteger(idEquipo)) return res.status(400).json({error: "ID invalido"});

            const equipo = await Equipo.findByPk(idEquipo);
            if (!equipo) return res.status(404).json({error: "equipo no encontrado"});

            await sequelize.transaction(async (t) => {
                await borrarPokemones(idEquipo, t);
                await equipo.destroy({ transaction: t });
            });
            return res.status(204).send();
        } catch (error) {
            console.error(error);
            return res.status(500).json({error: "internal server error"});
        }
    }
}

type Transaccion = Parameters<Parameters<typeof sequelize.transaction>[0]>[0];

async function guardarPokemones(idEquipo: number, dto: SaveEquipoDTO, t: Transaccion) {
    for (const [i, p] of dto.pokemones.entries()) {
        const pokemon = await Pokemon.create({
            especie: p.especie,
            nombre: `Pokemon ${p.especie}`,
            mov1: p.movs[0],
            mov2: p.movs[1] ?? null,
            mov3: p.movs[2] ?? null,
            mov4: p.movs[3] ?? null,
            objeto: p.objeto,
        }, { transaction: t });
        await equipoPokemon.create({
            idEquipo,
            pokemonid: pokemon.get("pokemonid") as number,
            slot: i + 1,
        }, { transaction: t });
    }
}

async function borrarPokemones(idEquipo: number, t: Transaccion) {
    const filas = await equipoPokemon.findAll({ where: { idEquipo }, transaction: t });
    const ids = filas.map((f) => f.get("pokemonid") as number);
    await equipoPokemon.destroy({ where: { idEquipo }, transaction: t });
    if (ids.length) await Pokemon.destroy({ where: { pokemonid: ids }, transaction: t });
}
