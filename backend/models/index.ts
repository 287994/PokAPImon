import User from "./User";
import Equipo from "./Equipo";
import Pokemon from "./Pokemon";
import equipoPokemon from "./equipoPokemon";

User.hasMany(Equipo, { foreignKey: "idUser" });
Equipo.belongsTo(User, { foreignKey: "idUser" });

Equipo.hasMany(equipoPokemon, { foreignKey: "idEquipo", onDelete: "CASCADE" });
equipoPokemon.belongsTo(Equipo, { foreignKey: "idEquipo" });

Pokemon.hasMany(equipoPokemon, { foreignKey: "pokemonid", onDelete: "CASCADE" });
equipoPokemon.belongsTo(Pokemon, { foreignKey: "pokemonid" });

export {User,Equipo,Pokemon,equipoPokemon}
