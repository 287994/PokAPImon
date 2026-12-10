import {Router} from "express";
import {UserController} from "../controllers/user.controller";
const userController=new UserController();

export class UserRoutes{
    static get Router():Router{
        const router = Router();
        router.post('/login', userController.login);
        router.get('/:id', userController.getUserByID);
        router.get('/', userController.getMostScored);
        router.post('/', userController.createUser);
        router.post('/login', userController.login);
        return router;
    }
}