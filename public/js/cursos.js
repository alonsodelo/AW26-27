document.addEventListener("DOMContentLoaded", () => {
    let cursos = [];
    let usuario = null;
    let cursosMatriculado = [];

    const contenedorCursos = document.getElementById("contenedorCursos");
    const contadorCursos = document.getElementById("contadorCursos");
    const buscador = document.getElementById("buscadorCursos");
    const btnFiltroPlazas = document.getElementById("btnFiltroPlazas");
    const mensajeCursos = document.getElementById("mensajeCursos");

    let filtroPlazasActual = "todas";
    let textoBusqueda = "";
    try {
        filtroPlazasActual = localStorage.getItem("filtroPlazas") || "todas";
        textoBusqueda = sessionStorage.getItem("busqueda") ?? "";
    } catch (e) {
        console.warn("No se pudieron leer los filtros guardados:", e);
    }

    if (buscador) {
        buscador.value = textoBusqueda;
    }

    const etiquetasPlazas = {
        todas: "Todas",
        disponibles: "Con plazas",
        completos: "Completos"
    };
    if (btnFiltroPlazas) {
        btnFiltroPlazas.textContent = `${etiquetasPlazas[filtroPlazasActual] ?? "Todas"}`;
    }

    function mostrarError(mensaje) {
        contenedorCursos.textContent = "";
        if (contadorCursos) {
            contadorCursos.textContent = "0 cursos visibles";
        }

        const alerta = document.createElement("div");
        alerta.className = "alert alert-danger";
        alerta.setAttribute("role", "alert");
        alerta.textContent = mensaje;
        contenedorCursos.appendChild(alerta);
    }

    function crearAccionMatricula(curso, estaCompleto, estaInactivo) {
        if (usuario?.rol === "admin") return null;

        if (!usuario) {
            const enlace = document.createElement("a");
            enlace.href = "login.html";
            enlace.className = "btn btn-curso btn-sm";
            enlace.textContent = "Inicia sesión para matricularte";
            return enlace;
        }

        const yaMatriculado = cursosMatriculado.includes(curso.id_curso);
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn btn-curso btn-sm";
        boton.dataset.id = curso.id_curso;
        if (yaMatriculado) boton.textContent = "Ya matriculado";
        else if (estaInactivo) boton.textContent = "No disponible";
        else if (estaCompleto) boton.textContent = "Sin plazas";
        else boton.textContent = "Matricularse";
        boton.disabled = yaMatriculado || estaInactivo || estaCompleto;
        return boton;
    }

    function renderizarCursos(listaCursos) {
        contenedorCursos.textContent = "";
        if (contadorCursos) {
            contadorCursos.textContent = `${listaCursos.length} ${listaCursos.length === 1 ? "curso visible" : "cursos visibles"}`;
        }

        if (listaCursos.length === 0) {
            const avisoVacio = document.createElement("p");
            avisoVacio.className = "text-muted";
            avisoVacio.textContent = "No existe ningún curso que coincida con el filtro.";
            contenedorCursos.appendChild(avisoVacio);
            return;
        }

        listaCursos.forEach((curso) => {
            const estaCompleto = curso.plazas_libres <= 0;
            const estaInactivo = curso.estado !== "activo";

            const columna = document.createElement("div");
            columna.className = "col-md-6 col-lg-4";

            const tarjeta = document.createElement("div");
            tarjeta.className = estaCompleto
                ? "card h-100 border-danger curso-completo"
                : "card h-100";

            const imagen = document.createElement("img");
            imagen.src = curso.imagen ?? "img/logo-mini.png";
            imagen.alt = `Imagen del curso ${curso.nombre}`;
            imagen.className = "card-img-top";

            const cuerpo = document.createElement("div");
            cuerpo.className = "card-body d-flex flex-column";

            const titulo = document.createElement("h3");
            titulo.className = "card-title h5 tituloCursos";
            titulo.textContent = curso.nombre ?? "Curso sin título";

            if (estaCompleto) {
                const badgeCompleto = document.createElement("span");
                badgeCompleto.className = "badge bg-danger ms-2";
                badgeCompleto.textContent = "Completo";
                titulo.appendChild(badgeCompleto);
            }

            if (estaInactivo) {
                const badgeInactivo = document.createElement("span");
                badgeInactivo.className = "badge bg-secondary ms-2";
                badgeInactivo.textContent = "Inactivo";
                titulo.appendChild(badgeInactivo);
            }

            const infoEspecialidad = document.createElement("p");
            infoEspecialidad.className = "card-text mb-1";
            infoEspecialidad.textContent = `Área: ${curso.especialidad ?? "General"} · Docente: ${curso.docente ?? "Por asignar"}`;

            const infoAula = document.createElement("p");
            infoAula.className = "card-text mb-1";
            infoAula.textContent = `Aula: ${curso.aula ?? "Por asignar"} (${curso.edificio ?? "Centro"})`;

            const infoFechas = document.createElement("p");
            infoFechas.className = "card-text mb-1";
            infoFechas.textContent = `Del ${formatearFecha(curso.fecha_inicio)} al ${formatearFecha(curso.fecha_fin)}`;

            const infoHorario = document.createElement("p");
            infoHorario.className = "card-text mb-1";
            infoHorario.textContent = `Horario: ${curso.horario || "Por determinar"}`;

            const infoPlazas = document.createElement("p");
            infoPlazas.className = estaCompleto ? "card-text text-danger fw-bold mb-3" : "card-text mb-3";
            infoPlazas.textContent = `Plazas libres: ${curso.plazas_libres} de ${curso.plazas}`;

            const zonaBotones = document.createElement("div");
            zonaBotones.className = "mt-auto d-flex flex-wrap gap-2";

            const enlaceDetalle = document.createElement("a");
            enlaceDetalle.href = `detalle-curso.html?id=${curso.id_curso}`;
            enlaceDetalle.className = "btn btn-light btn-sm";
            enlaceDetalle.textContent = "Ver detalle";
            zonaBotones.appendChild(enlaceDetalle);

            const accion = crearAccionMatricula(curso, estaCompleto, estaInactivo);
            if (accion) {
                zonaBotones.appendChild(accion);
            }

            cuerpo.appendChild(titulo);
            cuerpo.appendChild(infoEspecialidad);
            cuerpo.appendChild(infoAula);
            cuerpo.appendChild(infoFechas);
            cuerpo.appendChild(infoHorario);
            cuerpo.appendChild(infoPlazas);
            cuerpo.appendChild(zonaBotones);

            tarjeta.appendChild(imagen);
            tarjeta.appendChild(cuerpo);
            columna.appendChild(tarjeta);
            contenedorCursos.appendChild(columna);
        });
    }

    function actualizarVista() {
        const cursosFiltrados = cursos.filter((curso) => {
            let ok = true;
            switch (filtroPlazasActual) {
                case "disponibles":
                    ok = curso.plazas_libres > 0;
                    break;
                case "completos":
                    ok = curso.plazas_libres <= 0;
                    break;
            }
            return ok && (curso.nombre ?? "").toLowerCase().includes(textoBusqueda);
        });

        renderizarCursos(cursosFiltrados);
    }

    async function cargarCursosDesdeAPI() {
        try {
            cursos = await peticionAPI("/api/cursos");
            if (usuario?.rol === "alumno") {
                const matriculas = await peticionAPI("/api/matriculas/mias");
                cursosMatriculado = matriculas.filter((m) => m.estado === "activa").map((m) => m.id_curso);
            }
            actualizarVista();
        } catch (error) {
            console.error("Error al cargar el catálogo:", error);
            mostrarError("No se pudo cargar el catálogo de cursos.");
        }
    }

    contenedorCursos.addEventListener("click", async (evento) => {
        const boton = evento.target.closest("button[data-id]");
        if (!boton) return;

        boton.disabled = true;
        try {
            const resultado = await peticionAPI("/api/matriculas", "POST", { id_curso: Number(boton.dataset.id) });
            mostrarExito(mensajeCursos, resultado.mensaje);
            await cargarCursosDesdeAPI();
        } catch (error) {
            mostrarErrorAPI(mensajeCursos, error);
            boton.disabled = false;
        }
    });

    let temporizador;
    if (buscador) {
        buscador.addEventListener("input", () => {
            textoBusqueda = buscador.value.trim().toLowerCase();
            try {
                sessionStorage.setItem("busqueda", textoBusqueda);
            } catch (e) {
                console.warn("No se pudo guardar la búsqueda:", e);
            }
            clearTimeout(temporizador);
            temporizador = setTimeout(() => {
                actualizarVista();
            }, 500);
        });
    }

    document.querySelectorAll("#menuPlazas .dropdown-item").forEach((option) => {
        option.addEventListener("click", () => {
            filtroPlazasActual = option.dataset.valor;
            try {
                localStorage.setItem("filtroPlazas", filtroPlazasActual);
            } catch (e) {
                console.warn("No se pudo guardar el filtro de plazas:", e);
            }
            if (btnFiltroPlazas) {
                btnFiltroPlazas.textContent = `Plazas: ${option.textContent}`;
            }
            actualizarVista();
        });
    });

    async function iniciar() {
        try {
            usuario = (await peticionAPI("/api/sesion")).usuario;
        } catch (error) {
            usuario = null;
        }
        await cargarCursosDesdeAPI();
    }

    iniciar();
});
