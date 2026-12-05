document.addEventListener("DOMContentLoaded", () => {
    const tablaDocentes = document.getElementById("tablaDocentes");
    const mensajeDocentes = document.getElementById("mensajeDocentes");

     function crearCelda(texto, clase = "") {
        const celda = document.createElement("td");
        celda.className = clase;
        celda.textContent = texto ?? "-";
        return celda;
    }

     function crearCeldaCursos(cursos) {
        const celda = document.createElement("td");

        if (cursos.length === 0) {
            const sinCursos = document.createElement("span");
            sinCursos.className = "text-muted";
            sinCursos.textContent = "Sin cursos";
            celda.appendChild(sinCursos);
            return celda;
        }

        const lista = document.createElement("ul");
        lista.className = "list-unstyled mb-0";
        cursos.forEach((curso) => {
            const elemento = document.createElement("li");
            elemento.textContent = curso.estado === "activo" ? curso.nombre : `${curso.nombre} (inactivo)`;
            lista.appendChild(elemento);
        });
        celda.appendChild(lista);
        return celda;
    }

    function renderizarDocentes(docentes) {
        tablaDocentes.textContent = "";

        docentes.forEach((docente) => {
            const fila = document.createElement("tr");

            const celdaFoto = document.createElement("td");
            celdaFoto.className = "ps-4";
            const foto = document.createElement("img");
            foto.src = docente.foto ?? "img/logo-mini.png"; // imagen por defecto si no tiene foto
            foto.alt = `Foto de ${docente.nombre}`;
            foto.className = "rounded-circle border";
            foto.width = 45;
            foto.height = 45;
            foto.style.objectFit = "cover";
            celdaFoto.appendChild(foto);

            const celdaEstado = document.createElement("td");
            celdaEstado.className = "text-center pe-4";
            const estado = document.createElement("span");
            estado.className = docente.activo ? "badge badge-activo" : "badge bg-secondary";
            estado.textContent = docente.activo ? "Activo" : "Inactivo";
            celdaEstado.appendChild(estado);

            fila.appendChild(celdaFoto);
            fila.appendChild(crearCelda(docente.nombre, "fw-bold"));
            fila.appendChild(crearCelda(docente.especialidad));
            fila.appendChild(crearCelda(docente.email));
            fila.appendChild(crearCelda(docente.telefono));
            fila.appendChild(crearCeldaCursos(docente.cursos));
            fila.appendChild(celdaEstado);

            tablaDocentes.appendChild(fila);
        });
    }

    function mostrarAvisoLogin() {
        mensajeDocentes.textContent = "";

        const alerta = document.createElement("div");
        alerta.className = "alert alert-warning";
        alerta.setAttribute("role", "alert");

        const texto = document.createElement("span");
        texto.textContent = "Debes iniciar sesión para ver los docentes. ";

        const enlace = document.createElement("a");
        enlace.href = "login.html";
        enlace.className = "alert-link";
        enlace.textContent = "Iniciar sesión";

        alerta.appendChild(texto);
        alerta.appendChild(enlace);
        mensajeDocentes.appendChild(alerta);
    }

    async function cargarDocentes() {
        mensajeDocentes.textContent = "Cargando docentes...";
        try {
            const docentes = await peticionAPI("/api/docentes");
            mensajeDocentes.textContent = docentes.length === 0 ? "No hay docentes registrados." : ""; 
            renderizarDocentes(docentes);
        } catch (error) {
            if (error.estado === 401) {
                mostrarAvisoLogin();
            } else {
                mostrarErrorAPI(mensajeDocentes, error);
            }
        }
    }

    cargarDocentes();
});