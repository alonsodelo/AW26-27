import { query } from "../db/mariadb.js";

export async function listarAulas() {
    const [aulas, cursos] = await Promise.all([
        query(`SELECT id_aula, nombre, edificio, planta, capacidad, equipamiento, estado
               FROM aulas
               ORDER BY nombre`),
        query(`SELECT id_curso, nombre, estado, id_aula
               FROM cursos
               ORDER BY nombre`)
    ]);

    return aulas.map((aula) => ({
        ...aula,
        cursos: cursos.filter((curso) => curso.id_aula === aula.id_aula)
    }));
}
