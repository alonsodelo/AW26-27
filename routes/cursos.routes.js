import { Router } from "express";
import { listarCursos, obtenerCurso, crearCurso, modificarCurso, eliminarCurso } from "../services/cursos.service.js";
import { requiereLogin, requiereAdmin } from "../middlewares/auth.js";
import { leerId } from "../utils/errores.js";

const router = Router();

router.get("/", async (req, res) => {
    try {
        const cursos = await listarCursos();
        res.status(200).json(cursos);
    } catch (err) {
        console.error("Error al consultar los cursos en BD:", err);
        res.status(500).json({ error: "Error del servidor al obtener los cursos" });
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        res.status(200).json(await obtenerCurso(leerId(req.params.id)));
    } catch (err) {
        next(err);
    }
});

router.post("/", requiereLogin, requiereAdmin, async (req, res, next) => {
    try {
        res.status(201).json(await crearCurso(req.body ?? {}));
    } catch (err) {
        next(err);
    }
});

router.put("/:id", requiereLogin, requiereAdmin, async (req, res, next) => {
    try {
        res.status(200).json(await modificarCurso(leerId(req.params.id), req.body ?? {}));
    } catch (err) {
        next(err);
    }
});

router.delete("/:id", requiereLogin, requiereAdmin, async (req, res, next) => {
    try {
        const { eliminado } = await eliminarCurso(leerId(req.params.id));
        if (eliminado) res.status(204).end();
        else res.status(200).json({ mensaje: "El curso tiene matrículas: se ha marcado como inactivo" });
    } catch (err) {
        next(err);
    }
});

export default router;
