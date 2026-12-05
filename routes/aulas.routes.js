import { Router } from "express";
import { listarAulas } from "../services/aulas.service.js";
import { requiereLogin } from "../middlewares/auth.js";

const router = Router();

router.get("/", requiereLogin, async (req, res, next) => {
    try {
        const aulas = await listarAulas();
        res.status(200).json(aulas);
    } catch (err) {
        next(err);
    }
});

export default router;
