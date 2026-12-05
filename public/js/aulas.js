document.addEventListener("DOMContentLoaded", () => {
    const tablaAulas = document.getElementById("tablaAulas");
    const mensajeAulas = document.getElementById("mensajeAulas");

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

    function renderizarAulas(aulas) {
        tablaAulas.textContent = "";

        aulas.forEach((aula) => {
            const fila = document.createElement("tr");

            const celdaEstado = document.createElement("td");
            celdaEstado.className = "text-center pe-4";
            const estado = document.createElement("span");
            estado.className = aula.estado === "activa" ? "badge badge-activo" : "badge bg-secondary";
            estado.textContent = aula.estado === "activa" ? "Activa" : "Inactiva";
            celdaEstado.appendChild(estado);

            fila.appendChild(crearCelda(aula.nombre, "ps-4 fw-bold"));
            fila.appendChild(crearCelda(aula.edificio));
            fila.appendChild(crearCelda(aula.planta));
            fila.appendChild(crearCelda(`${aula.capacidad} personas`));
            fila.appendChild(crearCelda(aula.equipamiento));
            fila.appendChild(crearCeldaCursos(aula.cursos));
            fila.appendChild(celdaEstado);

            tablaAulas.appendChild(fila);
        });
    }

    function mostrarAvisoLogin() {
        mensajeAulas.textContent = "";

        const alerta = document.createElement("div");
        alerta.className = "alert alert-warning";
        alerta.setAttribute("role", "alert");

        const texto = document.createElement("span");
        texto.textContent = "Debes iniciar sesión para ver las aulas. ";

        const enlace = document.createElement("a");
        enlace.href = "login.html";
        enlace.className = "alert-link";
        enlace.textContent = "Iniciar sesión";

        alerta.appendChild(texto);
        alerta.appendChild(enlace);
        mensajeAulas.appendChild(alerta);
    }

    async function cargarAulas() {
        mensajeAulas.textContent = "Cargando aulas...";
        try {
            const aulas = await peticionAPI("/api/aulas");
            mensajeAulas.textContent = aulas.length === 0 ? "No hay aulas registradas." : ""; 
            renderizarAulas(aulas);
        } catch (error) {
            if (error.estado === 401) {
                mostrarAvisoLogin();
            } else {
                mostrarErrorAPI(mensajeAulas, error);
            }
        }
    }

    cargarAulas();
});