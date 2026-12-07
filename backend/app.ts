import { Server } from "./server.ts";
import { AppRoutes } from "./routes/index.routes";
import sequelizeConnection from "./conf/database.sequelize.connection";
import dotenv from "dotenv";
dotenv.config();

const port = Number(process.env.PORT);
const origin = String(process.env.ORIGIN)

async function main() {
  try {
    await sequelizeConnection.connect();
    const server = new Server({ port, routes: AppRoutes.router, origin });
    server.start();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
}

main();