const usuarioGuardado =
    sessionStorage.getItem("usuario");

if (!usuarioGuardado) {

    window.location.href =
        "index.html";
}

const usuario =
    JSON.parse(usuarioGuardado);

let clinicas = [];

const clinicModal =
    document.getElementById(
        "clinicModal"
    );

const clinicForm =
    document.getElementById(
        "clinicForm"
    );

const clinicGrid =
    document.getElementById(
        "clinicsGrid"
    );

/* =========================================
   USUARIO
========================================= */

document.getElementById(
    "userName"
).textContent =
    `${usuario.nombre} ${usuario.apellido}`;

document.getElementById(
    "userRole"
).textContent =
    formatearRol(usuario.rol);

document.getElementById(
    "userAvatar"
).textContent =
    obtenerIniciales(
        usuario.nombre,
        usuario.apellido
    );

document.getElementById(
    "logoutButton"
).addEventListener(
    "click",
    () => {

        sessionStorage.clear();

        window.location.href =
            "index.html";
    }
);

/* =========================================
   MODAL
========================================= */

document.getElementById(
    "newClinicButton"
).addEventListener(
    "click",
    () => {

        clinicForm.reset();

        document.getElementById(
            "clinicFormMessage"
        ).className =
            "alert d-none";

        clinicModal.classList.add(
            "show"
        );

        document.body.classList.add(
            "modal-open"
        );
    }
);

document.getElementById(
    "closeClinicModal"
).addEventListener(
    "click",
    cerrarModal
);

document.getElementById(
    "cancelClinicButton"
).addEventListener(
    "click",
    cerrarModal
);

clinicModal
    .querySelector(
        ".custom-modal-overlay"
    )
    .addEventListener(
        "click",
        cerrarModal
    );

function cerrarModal() {

    clinicModal.classList.remove(
        "show"
    );

    document.body.classList.remove(
        "modal-open"
    );
}

/* =========================================
   REGISTRAR
========================================= */

clinicForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const button =
            document.getElementById(
                "saveClinicButton"
            );

        const message =
            document.getElementById(
                "clinicFormMessage"
            );

        button.disabled = true;

        button.textContent =
            "Registrando...";

        try {

            await apiRequest(
                "/clinicas",
                {
                    method: "POST",

                    body:
                        JSON.stringify({

                            nombre:
                                document.getElementById(
                                    "clinicNombre"
                                ).value.trim(),

                            direccion:
                                document.getElementById(
                                    "clinicDireccion"
                                ).value.trim(),

                            telefono:
                                document.getElementById(
                                    "clinicTelefono"
                                ).value.trim()
                        })
                }
            );

            message.textContent =
                "Clínica registrada correctamente.";

            message.className =
                "alert alert-success";

            await cargarClinicas();

            setTimeout(
                cerrarModal,
                800
            );

        } catch (error) {

            message.textContent =
                error.message;

            message.className =
                "alert alert-danger";

        } finally {

            button.disabled =
                false;

            button.textContent =
                "Registrar clínica";
        }
    }
);

/* =========================================
   CARGAR
========================================= */

async function cargarClinicas() {

    try {

        clinicas =
            await apiRequest(
                "/clinicas"
            );

        mostrarClinicas(
            clinicas
        );

    } catch (error) {

        clinicGrid.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(error.message)}
            </div>
        `;
    }
}

/* =========================================
   MOSTRAR
========================================= */

function mostrarClinicas(
    lista
) {

    if (!lista.length) {

        clinicGrid.innerHTML = `
            <div
                class="content-card"
                style="grid-column:1/-1;"
            >
                No hay clínicas registradas.
            </div>
        `;

        return;
    }

    clinicGrid.innerHTML =
        lista
            .map(
                clinica => {

                    const activo =
                        clinica.activo !== false;

                    return `

                        <article class="clinic-card">

                            <div class="clinic-card-header">

                                <div class="clinic-symbol">
                                    CL
                                </div>

                                <span
                                    class="
                                        status-badge
                                        ${
                                            activo
                                                ? "status-active"
                                                : "status-inactive"
                                        }
                                    "
                                >
                                    ${
                                        activo
                                            ? "Activa"
                                            : "Inactiva"
                                    }
                                </span>

                            </div>

                            <h3>
                                ${escapeHTML(
                                    clinica.nombre
                                )}
                            </h3>

                            <div class="clinic-address">

                                ${escapeHTML(
                                    clinica.direccion
                                )}

                            </div>

                            <div class="clinic-phone">

                                ${
                                    clinica.telefono
                                        ? escapeHTML(
                                            clinica.telefono
                                        )
                                        : "Teléfono no registrado"
                                }

                            </div>

                            <div
                                style="
                                    margin-top:15px;
                                    padding-top:13px;
                                    border-top:1px solid #E4E7EC;
                                    display:flex;
                                    gap:7px;
                                    flex-wrap:wrap;
                                "
                            >

                                <button
                                    type="button"
                                    class="
                                        clinic-status-button
                                        ${
                                            activo
                                                ? "danger-button"
                                                : "table-action"
                                        }
                                    "
                                    data-id="${clinica.idClinica}"
                                    data-active="${activo}"
                                >
                                    ${
                                        activo
                                            ? "Desactivar"
                                            : "Activar"
                                    }
                                </button>

                                <button
                                    type="button"
                                    class="
                                        danger-outline-button
                                        clinic-delete-button
                                    "
                                    data-id="${clinica.idClinica}"
                                >
                                    Eliminar definitivamente
                                </button>

                            </div>

                        </article>
                    `;
                }
            )
            .join("");

    document
        .querySelectorAll(
            ".clinic-status-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        cambiarEstado(
                            Number(
                                button.dataset.id
                            ),
                            button.dataset.active
                                === "true"
                        );
                    }
                );
            }
        );

    document
        .querySelectorAll(
            ".clinic-delete-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        eliminarClinica(
                            Number(
                                button.dataset.id
                            )
                        );
                    }
                );
            }
        );
}

/* =========================================
   ESTADO
========================================= */

async function cambiarEstado(
    idClinica,
    activoActual
) {

    try {

        await apiRequest(
            `/clinicas/${idClinica}/estado?activo=${!activoActual}`,
            {
                method: "PUT"
            }
        );

        await cargarClinicas();

    } catch (error) {

        window.alert(
            error.message
        );
    }
}

/* =========================================
   ELIMINAR
========================================= */

async function eliminarClinica(
    idClinica
) {

    const clinica =
        clinicas.find(
            item =>
                item.idClinica ===
                idClinica
        );

    if (!clinica) {
        return;
    }

    const confirmar =
        window.confirm(
            `¿Eliminar definitivamente "${clinica.nombre}"?\n\n`
            +
            "También se eliminarán las citas, consultas y "
            +
            "recetas asociadas a esta clínica.\n\n"
            +
            "La clínica será retirada de todos los médicos.\n\n"
            +
            "Esta acción NO se puede deshacer."
        );

    if (!confirmar) {
        return;
    }

    try {

        await apiRequest(
            `/clinicas/${idClinica}`,
            {
                method: "DELETE"
            }
        );

        await cargarClinicas();

    } catch (error) {

        window.alert(
            error.message
        );
    }
}

/* =========================================
   UTILIDADES
========================================= */

function obtenerIniciales(
    nombre,
    apellido
) {

    return (
        (nombre?.charAt(0) || "")
        +
        (apellido?.charAt(0) || "")
    ).toUpperCase();
}

function formatearRol(
    rol
) {

    const roles = {

        ADMINISTRADOR:
            "Administrador",

        RECEPCIONISTA:
            "Recepcionista",

        MEDICO:
            "Médico",

        PACIENTE:
            "Paciente"
    };

    return roles[rol] || rol;
}

function escapeHTML(
    texto
) {

    if (
        texto === null ||
        texto === undefined
    ) {

        return "";
    }

    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

cargarClinicas();