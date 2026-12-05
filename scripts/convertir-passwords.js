import { crearHash } from "../utils/password.js";
import { pool, query } from "../db/mariadb.js";

const regexHash = /^[0-9a-f]{32}:[0-9a-f]{128}$/;

async function convertirPasswords() {
    try {
        const usuarios = await query("SELECT id_usuario, password FROM usuarios");

        let actualizados = 0;

        for (const usuario of usuarios) {
            if (regexHash.test(usuario.password))
                continue;

            const hashNuevo = crearHash(usuario.password);

            await query("UPDATE usuarios SET password = ? WHERE id_usuario = ?", [hashNuevo, usuario.id_usuario]);
            actualizados++;
        }
        console.log(`Contraseñas actualizadas: ${actualizados}`);
    } catch (err) {
        console.error("Error al convertir las contraseñas:", err);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

await convertirPasswords();
