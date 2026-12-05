document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formAccesibilidad");
    const checkContraste = document.getElementById("altoContraste");
    const checkAnimaciones = document.getElementById("sinAnimaciones");
    const btnRestablecer = document.getElementById("btnRestablecer");
    const mensaje = document.getElementById("mensajeAccesibilidad");

    function mostrarEnFormulario(preferencias) {
        formulario.querySelector(`input[name="tamanoLetra"][value="${preferencias.tamanoLetra}"]`).checked = true;
        checkContraste.checked = preferencias.altoContraste;
        checkAnimaciones.checked = preferencias.sinAnimaciones;
    }

    function leerFormulario() {
        return {
            tamanoLetra: formulario.querySelector('input[name="tamanoLetra"]:checked').value,
            altoContraste: checkContraste.checked,
            sinAnimaciones: checkAnimaciones.checked
        };
    }

    function actualizar(preferencias, texto) {
        aplicarPreferencias(preferencias);
        if (guardarPreferencias(preferencias)) {
            mostrarExito(mensaje, texto);
        } else {
            mensaje.textContent = "Se han aplicado, pero no se han podido guardar para la próxima visita.";
        }
    }

    formulario.addEventListener("change", () => {
        actualizar(leerFormulario(), "Preferencias guardadas.");
    });

    btnRestablecer.addEventListener("click", () => {
        mostrarEnFormulario(preferenciasPorDefecto);
        actualizar({ ...preferenciasPorDefecto }, "Se han restablecido las preferencias.");
    });

    mostrarEnFormulario(leerPreferencias());
});
