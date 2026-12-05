CENTRO DE FORMACIÓN - Práctica obligatoria Aplicaciones Web 2026/27
Grupo 28

Aplicación web para gestionar los cursos de un centro de formación: catálogo de
cursos, docentes, aulas, matrículas de alumnos y panel de administración.
Frontend en HTML, CSS (Bootstrap) y JavaScript con fetch; backend en Node.js con
Express y base de datos MariaDB.


REQUISITOS
----------
- Node.js 20.6 o superior (nosotros hemos usado la versión 24).
- XAMPP con MariaDB/MySQL (puerto 3306) y phpMyAdmin.
- Un navegador actualizado.


INSTALACIÓN
-----------
1. Arrancar MySQL desde el panel de control de XAMPP.

2. Crear la base de datos. En phpMyAdmin, pestaña "Importar", importar en este
   orden los dos scripts de la carpeta sql/:
      a) aw_practica.sql   (crea la base de datos aw_practica y las tablas)
      b) aw_datos.sql      (carga los datos de ejemplo)
   Cada script se importa una sola vez. Si la base de datos ya existía de antes,
   es mejor borrarla primero para no duplicar datos.

3. Copiar el archivo .env.example y llamar a la copia .env. Revisar los valores:
      PORT=3000
      DB_HOST=localhost
      DB_USER=root
      DB_PASSWORD=          (en XAMPP por defecto root no tiene contraseña)
      DB_NAME=aw_practica
      SESSION_SECRET=...    (poner cualquier texto largo y aleatorio)

4. Abrir una terminal en la carpeta del proyecto e instalar las dependencias:
      npm install

5. Convertir las contraseñas de los usuarios de ejemplo:
      npm run passwords
   El script aw_datos.sql guarda las contraseñas en texto claro y la aplicación
   trabaja con contraseñas cifradas (hash con sal), así que sin este paso los
   usuarios de ejemplo no pueden iniciar sesión. Se puede ejecutar más de una vez
   sin problema: solo modifica las que todavía no están cifradas.
   Si en algún momento se vuelve a importar aw_datos.sql, hay que repetir este paso.

6. Arrancar el servidor:
      npm start
   (o "npm run dev" para que se reinicie solo al guardar cambios)

7. Abrir en el navegador: http://localhost:3000


USUARIOS DE PRUEBA
------------------
Todos tienen la contraseña "Aula2026!"

   Administrador:  laura.mendez@cforma.test
   Alumno:         daniel.ruiz@cforma.test
   Alumno:         sergio.martin@cforma.test   (tiene una matrícula cancelada
                                                en el curso 1 para probar la
                                                reactivación)

También se puede crear una cuenta nueva desde "Registrarse"; las cuentas nuevas
siempre se crean con rol de alumno.


ESTRUCTURA DEL PROYECTO
-----------------------
app.js                  arranque del servidor, sesiones y gestión de errores
db/mariadb.js           conexión con MariaDB (pool de conexiones)
routes/                 rutas de la API REST (/api/...)
services/               consultas SQL y reglas de negocio
middlewares/auth.js     comprobación de sesión y de rol (alumno / admin)
utils/                  creación de errores y cifrado de contraseñas
scripts/                script para cifrar las contraseñas iniciales
sql/                    scripts oficiales de la base de datos (sin modificar)
public/                 páginas HTML, estilos, imágenes y JavaScript del cliente


POSIBLES PROBLEMAS
------------------
- "Error interno del servidor" al cargar los cursos: MySQL no está arrancado o
  los datos del .env no son correctos.
- No se puede iniciar sesión con los usuarios de prueba: falta el paso 5.
- El puerto 3000 está ocupado: cambiar PORT en el .env y usar ese puerto en la URL.
