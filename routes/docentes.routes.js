import { Router } from "express";
import { listarDocentes } from "../services/docentes.service.js";
import { requiereLogin } from "../middlewares/auth.js";

const router = Router();

router.get("/", requiereLogin, async (req, res, next) => {
    try {
        const docentes = await listarDocentes();
        res.status(200).json(docentes);
    } catch (err) {
        next(err);
    }
});

export default router;
