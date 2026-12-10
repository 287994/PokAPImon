import {Router} from "express";
import {equipoController} from "../controllers/equipo.controller";
const controller=new equipoController();

export class equipoRoutes{
    static get Router():Router{
        const router = Router();
        router.get('/usuario/:idUser', controller.getEquiposByUser);
        router.get('/:idEquipo', controller.getEquipo);
        router.post('/', controller.createEquipo);
        router.put('/:idEquipo', controller.updateEquipo);
        router.delete('/:idEquipo', controller.deleteEquipo);
        return router;
    }
}
