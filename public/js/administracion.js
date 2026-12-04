document.addEventListener("DOMContentLoaded", () => {
    const avisoAdmin = document.getElementById("avisoAdmin");
    const panelAdmin = document.getElementById("panelAdmin");

    const formCurso = document.getElementById("formCurso");
    const tituloFormCurso = document.getElementById("tituloFormCurso");
    const btnGuardarCurso = document.getElementById("btnGuardarCurso");
    const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");
    const mensajeFormCurso = document.getElementById("mensajeFormCurso");

    const inputNombre = document.getElementById("nombre");
    const inputDescripcion = document.getElementById("descripcion");
    const inputInicio = document.getElementById("fecha_inicio");
    const inputFin = document.getElementById("fecha_fin");
    const inputHorario = document.getElementById("horario");
    const inputPlazas = document.getElementById("plazas");
    const selectDocente = document.getElementById("id_docente");
    const selectAula = document.getElementById("id_aula");
    const selectImagen = document.getElementById("imagen");
    const selectEstado = document.getElementById("estado");

    const tablaCursos = document.getElementById("tablaCursosAdmin");
    const mensajeCursos = document.getElementById("mensajeCursosAdmin");
    const tablaUsuarios = document.getElementById("tablaUsuarios");
    const mensajeUsuarios = document.getElementById("mensajeUsuarios");
    const tablaMatriculas = document.getElementById("tablaMatriculasAdmin");
    const mensajeMatriculas = document.getElementById("mensajeMatriculasAdmin");

    let cursos = [];
    let aulas = [];
    let idEditando = null;

    function crearCelda(texto, clase = "") {
        const celda = document.createElement("td");
        celda.className = clase;
        celda.textContent = texto ?? "-";
        return celda;
    }

    function crearCeldaEstado(texto, verde) {
        const celda = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = verde ? "badge bg-success" : "badge bg-secondary";
        badge.textContent = texto;
        celda.appendChild(badge);
        return celda;
    }

    function crearBoton(texto, clase, accion, id) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = clase;
        boton.textContent = texto;
        boton.dataset.accion = accion;
        boton.dataset.id = id;
        return boton;
    }

    function crearOpcion(valor, texto) {
        const opcion = document.createElement("option");
        opcion.value = valor;
        opcion.textContent = texto;
        return opcion;
    }

    async function cargarDesplegables() {
        try {
            const [docentes, listaAulas] = await Promise.all([
                peticionAPI("/api/docentes"),
                peticionAPI("/api/aulas")
            ]);
            aulas = listaAulas;

            selectDocente.textContent = "";
            selectDocente.appendChild(crearOpcion("", "Elige un docente"));
            docentes.forEach((d) => {
                const texto = d.activo ? `${d.nombre} - ${d.especialidad}` : `${d.nombre} (inactivo)`;
                selectDocente.appendChild(crearOpcion(d.id_docente, texto));
            });

            selectAula.textContent = "";
            selectAula.appendChild(crearOpcion("", "Elige un aula"));
            aulas.forEach((a) => {
                const texto = `${a.nombre} - capacidad ${a.capacidad}` + (a.estado === "activa" ? "" : " (inactiva)");
                selectAula.appendChild(crearOpcion(a.id_aula, texto));
            });
        } catch (error) {
            mostrarErrorAPI(mensajeFormCurso, error);
        }
    }

    function renderizarCursos() {
        tablaCursos.textContent = "";
        cursos.forEach((c) => {
            const fila = document.createElement("tr");
            const celdaAcciones = document.createElement("td");
            celdaAcciones.className = "text-center pe-4 text-nowrap";
            celdaAcciones.appendChild(crearBoton("Editar", "btn btn-curso btn-sm me-1", "editar", c.id_curso));
            celdaAcciones.appendChild(crearBoton("Eliminar", "btn btn-outline-danger btn-sm", "eliminar", c.id_curso));

            fila.appendChild(crearCelda(c.nombre, "ps-4 fw-bold"));
            fila.appendChild(crearCelda(c.docente));
            fila.appendChild(crearCelda(c.aula));
            fila.appendChild(crearCelda(`${formatearFecha(c.fecha_inicio)} - ${formatearFecha(c.fecha_fin)}`));
            fila.appendChild(crearCelda(`${c.plazas_libres} / ${c.plazas}`));
            fila.appendChild(crearCeldaEstado(c.estado === "activo" ? "Activo" : "Inactivo", c.estado === "activo"));
            fila.appendChild(celdaAcciones);
            tablaCursos.appendChild(fila);
        });
    }

    async function cargarCursos(textoExito = "") {
        try {
            cursos = await peticionAPI("/api/cursos");
            renderizarCursos();
            mensajeCursos.textContent = cursos.length === 0 ? "No hay cursos." : "";
            if (textoExito) mostrarExito(mensajeCursos, textoExito);
        } catch (error) {
            mostrarErrorAPI(mensajeCursos, error);
        }
    }

    function mostrarError(campo, idDivError, mensaje) {
        campo.classList.add("is-invalid");
        campo.setAttribute("aria-invalid", "true");
        document.getElementById(idDivError).textContent = mensaje;
    }

    function limpiarErrores() {
        formCurso.querySelectorAll(".is-invalid").forEach((campo) => {
            campo.classList.remove("is-invalid");
            campo.removeAttribute("aria-invalid");
        });
        formCurso.querySelectorAll(".invalid-feedback").forEach((div) => (div.textContent = ""));
    }

    function leerFormulario() {
        return {
            nombre: inputNombre.value.trim(),
            descripcion: inputDescripcion.value.trim() || null,
            fecha_inicio: inputInicio.value,
            fecha_fin: inputFin.value,
            horario: inputHorario.value.trim() || null,
            plazas: Number(inputPlazas.value),
            id_docente: Number(selectDocente.value),
            id_aula: Number(selectAula.value),
            imagen: selectImagen.value || null,
            estado: selectEstado.value
        };
    }

    function validarFormulario(datos) {
        limpiarErrores();
        let ok = true;

        if (datos.nombre.length === 0) {
            mostrarError(inputNombre, "error-nombre", "El nombre es obligatorio.");
            ok = false;
        }
        if (!datos.fecha_inicio) {
            mostrarError(inputInicio, "error-fecha_inicio", "Indica la fecha de inicio.");
            ok = false;
        }
        if (!datos.fecha_fin) {
            mostrarError(inputFin, "error-fecha_fin", "Indica la fecha de fin.");
            ok = false;
        } else if (datos.fecha_inicio && datos.fecha_fin < datos.fecha_inicio) {
            mostrarError(inputFin, "error-fecha_fin", "La fecha de fin no puede ser anterior a la de inicio.");
            ok = false;
        }
        if (!Number.isInteger(datos.plazas) || datos.plazas <= 0) {
            mostrarError(inputPlazas, "error-plazas", "Las plazas deben ser un número entero mayor que 0.");
            ok = false;
        }
        if (!datos.id_docente) {
            mostrarError(selectDocente, "error-id_docente", "Elige un docente.");
            ok = false;
        }
        if (!datos.id_aula) {
            mostrarError(selectAula, "error-id_aula", "Elige un aula.");
            ok = false;
        } else {
            const aula = aulas.find((a) => a.id_aula === datos.id_aula);
            if (aula && datos.plazas > aula.capacidad) {
                mostrarError(inputPlazas, "error-plazas", `Esa aula admite como máximo ${aula.capacidad} plazas.`);
                ok = false;
            }
        }

        if (!ok) formCurso.querySelector(".is-invalid").focus();
        return ok;
    }

    function empezarEdicion(curso) {
        limpiarErrores();
        mensajeFormCurso.textContent = "";
        idEditando = curso.id_curso;

        inputNombre.value = curso.nombre;
        inputDescripcion.value = curso.descripcion ?? "";
        inputInicio.value = curso.fecha_inicio;
        inputFin.value = curso.fecha_fin;
        inputHorario.value = curso.horario ?? "";
        inputPlazas.value = curso.plazas;
        selectDocente.value = curso.id_docente;
        selectAula.value = curso.id_aula;
        selectImagen.value = curso.imagen ?? "";
        selectEstado.value = curso.estado;

        tituloFormCurso.textContent = `Editar curso: ${curso.nombre}`;
        btnGuardarCurso.textContent = "Guardar cambios";
        btnCancelarEdicion.hidden = false;
        formCurso.scrollIntoView();
        inputNombre.focus();
    }

    function cancelarEdicion() {
        idEditando = null;
        formCurso.reset();
        limpiarErrores();
        tituloFormCurso.textContent = "Nuevo curso";
        btnGuardarCurso.textContent = "Crear curso";
        btnCancelarEdicion.hidden = true;
    }

    btnCancelarEdicion.addEventListener("click", () => {
        cancelarEdicion();
        mensajeFormCurso.textContent = "";
    });

    formCurso.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mensajeFormCurso.textContent = "";

        const datos = leerFormulario();
        if (!validarFormulario(datos)) return;

        btnGuardarCurso.disabled = true;
        try {
            if (idEditando === null) {
                await peticionAPI("/api/cursos", "POST", datos);
                mostrarExito(mensajeFormCurso, "Curso creado correctamente.");
            } else {
                await peticionAPI(`/api/cursos/${idEditando}`, "PUT", datos);
                mostrarExito(mensajeFormCurso, "Curso modificado correctamente.");
            }
            cancelarEdicion();
            await cargarCursos();
        } catch (error) {
            mostrarErrorAPI(mensajeFormCurso, error);
        } finally {
            btnGuardarCurso.disabled = false;
        }
    });

    tablaCursos.addEventListener("click", async (evento) => {
        const boton = evento.target.closest("button[data-accion]");
        if (!boton) return;
        const id = Number(boton.dataset.id);

        if (boton.dataset.accion === "editar") {
            const curso = cursos.find((c) => c.id_curso === id);
            if (curso) empezarEdicion(curso);
            return;
        }

        if (!confirm("¿Seguro que quieres eliminar este curso?")) return;
        boton.disabled = true;
        try {
            const resultado = await peticionAPI(`/api/cursos/${id}`, "DELETE");
            if (idEditando === id) cancelarEdicion();
            await cargarCursos(resultado ? resultado.mensaje : "Curso eliminado.");
        } catch (error) {
            mostrarErrorAPI(mensajeCursos, error);
            boton.disabled = false;
        }
    });

    async function cargarUsuarios() {
        try {
            const usuarios = await peticionAPI("/api/usuarios");
            tablaUsuarios.textContent = "";
            usuarios.forEach((u) => {
                const fila = document.createElement("tr");
                fila.appendChild(crearCelda(u.nombre, "ps-4 fw-bold"));
                fila.appendChild(crearCelda(u.email));
                fila.appendChild(crearCelda(u.rol === "admin" ? "Administrador" : "Alumno"));
                fila.appendChild(crearCelda(formatearFecha(u.fecha_registro)));
                fila.appendChild(crearCeldaEstado(u.activo ? "Activo" : "Inactivo", u.activo));
                tablaUsuarios.appendChild(fila);
            });
            mensajeUsuarios.textContent = usuarios.length === 0 ? "No hay usuarios." : "";
        } catch (error) {
            mostrarErrorAPI(mensajeUsuarios, error);
        }
    }

    async function cargarMatriculas(textoExito = "") {
        try {
            const matriculas = await peticionAPI("/api/matriculas");
            tablaMatriculas.textContent = "";
            matriculas.forEach((m) => {
                const activa = m.estado === "activa";
                const fila = document.createElement("tr");
                const celdaAccion = document.createElement("td");
                celdaAccion.className = "text-center pe-4";
                if (activa) {
                    celdaAccion.appendChild(crearBoton("Cancelar", "btn btn-outline-danger btn-sm", "cancelar", m.id_matricula));
                } else {
                    celdaAccion.textContent = "-";
                }

                fila.appendChild(crearCelda(m.alumno, "ps-4 fw-bold"));
                fila.appendChild(crearCelda(m.email));
                fila.appendChild(crearCelda(m.curso));
                fila.appendChild(crearCelda(formatearFecha(m.fecha_matricula)));
                fila.appendChild(crearCeldaEstado(activa ? "Activa" : "Cancelada", activa));
                fila.appendChild(celdaAccion);
                tablaMatriculas.appendChild(fila);
            });
            mensajeMatriculas.textContent = matriculas.length === 0 ? "No hay matrículas." : "";
            if (textoExito) mostrarExito(mensajeMatriculas, textoExito);
        } catch (error) {
            mostrarErrorAPI(mensajeMatriculas, error);
        }
    }

    tablaMatriculas.addEventListener("click", async (evento) => {
        const boton = evento.target.closest("button[data-accion]");
        if (!boton) return;

        boton.disabled = true;
        try {
            await peticionAPI(`/api/matriculas/${boton.dataset.id}`, "PATCH", { estado: "cancelada" });
            await Promise.all([cargarMatriculas("Matrícula cancelada."), cargarCursos()]);
        } catch (error) {
            mostrarErrorAPI(mensajeMatriculas, error);
            boton.disabled = false;
        }
    });

    async function iniciar() {
        let usuario = null;
        try {
            usuario = (await peticionAPI("/api/sesion")).usuario;
        } catch (error) {
            console.warn("No se pudo consultar la sesión:", error);
        }

        if (usuario?.rol !== "admin") {
            const alerta = document.createElement("div");
            alerta.className = "alert alert-warning";
            alerta.textContent = "Esta página es solo para administradores. ";
            if (!usuario) {
                const enlace = document.createElement("a");
                enlace.href = "login.html";
                enlace.className = "alert-link";
                enlace.textContent = "Iniciar sesión";
                alerta.appendChild(enlace);
            }
            avisoAdmin.appendChild(alerta);
            return;
        }

        panelAdmin.hidden = false;
        mensajeCursos.textContent = "Cargando cursos...";
        mensajeUsuarios.textContent = "Cargando usuarios...";
        mensajeMatriculas.textContent = "Cargando matrículas...";
        await Promise.all([cargarDesplegables(), cargarCursos(), cargarUsuarios(), cargarMatriculas()]);
    }

    iniciar();
});
