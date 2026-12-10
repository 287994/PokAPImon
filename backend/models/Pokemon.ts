import { DataTypes, Model } from "sequelize";
import sequelizeConnection from "../conf/database.sequelize.connection";

const sequelize=sequelizeConnection.getSequelize();

interface IPokemon extends Model{
    pokemonid:number;
    especie:number;
    nombre:string;
    mov1:string;
    mov2:string | null;
    mov3:string | null;
    mov4:string | null;
    objeto:string | null;
}

const Pokemon=sequelize.define<IPokemon>(
    "Pokemon",
    {
        pokemonid:{
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        especie:{
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        nombre:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        mov1:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        mov2:{
            type: DataTypes.STRING,
            allowNull: true,
        },
        mov3:{
            type: DataTypes.STRING,
            allowNull: true,
        },
        mov4:{
            type: DataTypes.STRING,
            allowNull: true,
        },
        objeto:{
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
);

export default Pokemon
