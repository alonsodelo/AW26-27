document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formLogin");
    const contenedorResumen = document.getElementById("resumenLogin");

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        limpiarErrores();
        contenedorResumen.textContent = "";

        const inputEmail = document.getElementById("email")
        const inputPassword = document.getElementById("password")

        const email = inputEmail.value.trim();
        const password = inputPassword.value; 

        let ok = true;

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email === "") {
            mostrarError(inputEmail, "error-email", "El correo electrónico es obligatorio.");
            ok = false;
        } else if (!regexEmail.test(email)) {
            mostrarError(inputEmail, "error-email", "Introduce un correo electrónico con formato válido (ejemplo@dominio.com).");
            ok = false;
        }

        if (password === "") {
            mostrarError(inputPassword, "error-password", "Debes introducir una contraseña.");
            ok = false;
        } 

        if (!ok) {

            formulario.querySelector(".is-invalid").focus();

        }


        if (ok) {
            try { 
                await peticionAPI("/api/login", "POST", { email, password});
                mostrarMensajeExito(email);

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1200);
            } catch (err) {
                mostrarErrorAPI(contenedorResumen, err);
            }
        }
    });


    function mostrarError(inputElemento, idDivError, mensaje) {
        inputElemento.classList.add("is-invalid");
        inputElemento.setAttribute("aria-invalid", "true");
        const divError = document.getElementById(idDivError);
        divError.textContent = mensaje;
    }

    function limpiarErrores() {
        const campos = formulario.querySelectorAll(".is-invalid");
        campos.forEach((campo) => {
            campo.classList.remove("is-invalid");
            campo.removeAttribute("aria-invalid");
        });

        const mensajesError = formulario.querySelectorAll(".invalid-feedback");
        mensajesError.forEach((div) => (div.textContent = ""));
    }

    function mostrarMensajeExito(email) {
        const alerta = document.createElement("div");
        alerta.className = "alert alert-success";
        alerta.setAttribute("role", "alert");
        alerta.textContent = `Sesión iniciada como ${email}. Redirigiendo a Inicio...`;
        contenedorResumen.appendChild(alerta);
    }

});