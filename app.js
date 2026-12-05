import express from "express";
import path from "path"; // estos dos son nativos de node
import { fileURLToPath } from "url";
import session from "express-session";

import aulasRouter from "./routes/aulas.routes.js";
import cursosRouter from "./routes/cursos.routes.js";
import docentesRouter from "./routes/docentes.routes.js";
import matriculasRouter from "./routes/matriculas.routes.js";
import usuariosRouter from "./routes/usuarios.routes.js";
import authRouter from "./routes/auth.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url); // esto es para que funcione independientemente del OS
const __dirname = path.dirname(__filename); // nos interesa solo la direccion

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 1000 }
}));
app.use(express.json()); // traducir a json
app.use(express.urlencoded({ extended: true })); // formularios HTML
app.use(express.static(path.join(__dirname, "public"))); // navegador sabe donde esta public/

app.use("/api/aulas", aulasRouter); // rutas api rest
app.use("/api/cursos", cursosRouter);
app.use("/api/docentes", docentesRouter);
app.use("/api/matriculas", matriculasRouter);
app.use("/api/usuarios", usuariosRouter);
app.use("/api", authRouter);

app.use((req, res) => {
    res.status(404).json({ error: "Recurso o ruta no encontrada", details: [] });
});

app.use((err, req, res, next) => {
    if (err.estado)
        return res.status(err.estado).json({ error: err.message, details: err.details ?? [] });

    if (err.status === 400)
        return res.status(400).json({ error: "Petición inválida", details: [] });

    console.error("Error inesperado:", err);
    res.status(500).json({ error: "Error interno del servidor", details: [] });
});

app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
