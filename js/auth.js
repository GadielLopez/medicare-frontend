const loginForm =
    document.getElementById(
        "loginForm"
    );

const loginError =
    document.getElementById(
        "loginError"
    );

const loginButton =
    document.getElementById(
        "loginButton"
    );

const passwordInput =
    document.getElementById(
        "password"
    );

const togglePassword =
    document.getElementById(
        "togglePassword"
    );

/* =========================================
   MOSTRAR / OCULTAR PASSWORD
========================================= */

togglePassword.addEventListener(
    "click",
    () => {

        const mostrando =
            passwordInput.type ===
            "text";

        passwordInput.type =
            mostrando
                ? "password"
                : "text";

        togglePassword.textContent =
            mostrando
                ? "Mostrar"
                : "Ocultar";
    }
);

/* =========================================
   LOGIN
========================================= */

loginForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        loginError.classList.add(
            "d-none"
        );

        loginButton.disabled =
            true;

        loginButton.textContent =
            "Iniciando sesión...";

        const correo =
            document
                .getElementById(
                    "correo"
                )
                .value
                .trim();

        const password =
            passwordInput.value;

        try {

            const resultado =
                await apiRequest(
                    "/auth/login",
                    {
                        method:
                            "POST",

                        body:
                            JSON.stringify({
                                correo,
                                password
                            })
                    }
                );

            /*
             * A partir de ahora el backend
             * debe devolver un token.
             */
            if (
                    !resultado ||
                    !resultado.token
            ) {

                throw new Error(
                    "El servidor no devolvió una sesión válida."
                );
            }

            /*
             * Quitamos cualquier sesión vieja.
             */
            sessionStorage.clear();

            /*
             * Guardamos:
             *
             * idUsuario
             * nombre
             * apellido
             * correo
             * rol
             * primerIngreso
             * token
             */
            sessionStorage.setItem(
                "usuario",
                JSON.stringify(
                    resultado
                )
            );

            if (
                    resultado.primerIngreso
            ) {

                window.location.href =
                    "cambiar-password.html";

                return;
            }

            window.location.href =
                "dashboard.html";

        } catch (error) {

            loginError.textContent =
                error.message;

            loginError.classList.remove(
                "d-none"
            );

        } finally {

            loginButton.disabled =
                false;

            loginButton.textContent =
                "Iniciar sesión";
        }
    }
);