const usuarioGuardado =
    sessionStorage.getItem("usuario");

if (!usuarioGuardado) {

    window.location.href =
        "index.html";
}

const usuario =
    JSON.parse(usuarioGuardado);

const passwordForm =
    document.getElementById(
        "passwordForm"
    );

const passwordMessage =
    document.getElementById(
        "passwordMessage"
    );

const passwordButton =
    document.getElementById(
        "passwordButton"
    );

passwordForm.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();

        passwordMessage.classList.add(
            "d-none"
        );

        const passwordActual =
            document.getElementById(
                "passwordActual"
            ).value;

        const nuevaPassword =
            document.getElementById(
                "nuevaPassword"
            ).value;

        const confirmarPassword =
            document.getElementById(
                "confirmarPassword"
            ).value;

        if (
            nuevaPassword !==
            confirmarPassword
        ) {

            mostrarMensaje(
                "Las nuevas contraseñas no coinciden.",
                "danger"
            );

            return;
        }

        passwordButton.disabled = true;

        passwordButton.textContent =
            "Actualizando...";

        try {

            await apiRequest(
                `/usuarios/${usuario.idUsuario}/password`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        passwordActual,
                        nuevaPassword
                    })
                }
            );

            usuario.primerIngreso =
                false;

            sessionStorage.setItem(
                "usuario",
                JSON.stringify(usuario)
            );

            mostrarMensaje(
                "Contraseña actualizada correctamente.",
                "success"
            );

            setTimeout(() => {

                window.location.href =
                    "dashboard.html";

            }, 1200);

        } catch (error) {

            mostrarMensaje(
                error.message,
                "danger"
            );

        } finally {

            passwordButton.disabled =
                false;

            passwordButton.textContent =
                "Cambiar contraseña";
        }
    }
);

function mostrarMensaje(
    mensaje,
    tipo
) {

    passwordMessage.textContent =
        mensaje;

    passwordMessage.className =
        `alert alert-${tipo}`;

    passwordMessage.classList.remove(
        "d-none"
    );
}
