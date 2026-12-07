import { DataTypes, Model } from "sequelize";
import sequelizeConnection from "../conf/database.sequelize.connection";

const sequelize=sequelizeConnection.getSequelize();

interface IEquipoPokemon extends Model{
    idEquipo:number;
    pokemonid:number;
    slot:number;
}

const equipoPokemon=sequelize.define<IEquipoPokemon>(
    "EquipoPokemon",
    {
        idEquipo:{
            type: DataTypes.INTEGER,
            references: {
                model: 'Equipos',
                key: 'idEquipo',
            }
        },
        pokemonid:{
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Pokemons',
                key: 'pokemonid',
            }
        },
        slot:{
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
);

export default equipoPokemon