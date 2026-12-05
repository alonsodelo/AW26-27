import "dotenv/config";
import mariadb from "mariadb";

export const pool = mariadb.createPool({ // export para usar en transaccion matriculas, cursos y para contraseñas
    bigIntAsNumber: true, // count* devuelve BigInt
    insertIdAsNumber: true,
    dateStrings: true, // mejor formato de fechas que el otro es un poco raro cuando se traduce a UTC cambia de dia
    host: process.env.DB_HOST, // || "localhost",
    user: process.env.DB_USER, // || "root",
    password: process.env.DB_PASSWORD, // || "",
    database: process.env.DB_NAME, // || "aw_practica",
    connectionLimit: 10
});

export async function query(sql, params = []) {
    let conn;
    try {
        conn = await pool.getConnection();
        return await conn.query(sql, params);
    } finally {
        if (conn) conn.release();
    }
}
