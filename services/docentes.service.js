import { query } from "../db/mariadb.js";

export async function listarDocentes() {
    const [docentes, cursos] = await Promise.all([
        query("SELECT id_docente, nombre, email, especialidad, telefono, foto, activo FROM docentes"),
        query("SELECT id_curso, nombre, estado, id_docente FROM cursos ORDER BY nombre")
    ]);

    return docentes.map((docente) => ({
        ...docente,
        cursos: cursos.filter((curso) => curso.id_docente === docente.id_docente)
    }));
}
