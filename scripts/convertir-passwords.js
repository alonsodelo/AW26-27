import { crearHash } from "../utils/password.js";
import { pool, query } from "../db/mariadb.js";

const FORMATO = /^[0-9a-f]{32}:[0-9a-f]{128}$/;

async function convertirPasswords() {
    try {
        const usuarios = await query("SELECT id_usuario, password FROM usuarios");

        let actualizados = 0;

        for(const usuario of usuarios){
            if(FORMATO.test(usuario.password))
                continue;

            const hashNuevo = crearHash(usuario.password);

            await query("UPDATE usuarios set password = ? WHERE id_usuario = ?", [hashNuevo, usuario.id_usuario]);
            actualizados++;
        }
        //console.log(`Contraseñas actualizadas: ${actualizados}`)
    } catch (err) {
        console.error("Error conviertiendo contraseñas: ", err);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

await convertirPasswords();