const usuarioGuardado =
    sessionStorage.getItem("usuario");

if (!usuarioGuardado) {

    window.location.href =
        "index.html";
}

const usuario =
    JSON.parse(usuarioGuardado);

let pacientes = [];

const newPatientButton =
    document.getElementById(
        "newPatientButton"
    );

const patientModal =
    document.getElementById(
        "patientModal"
    );

const closePatientModal =
    document.getElementById(
        "closePatientModal"
    );

const cancelPatientButton =
    document.getElementById(
        "cancelPatientButton"
    );

const patientForm =
    document.getElementById(
        "patientForm"
    );

const searchPatient =
    document.getElementById(
        "searchPatient"
    );

const patientsTableBody =
    document.getElementById(
        "patientsTableBody"
    );

const patientCount =
    document.getElementById(
        "patientCount"
    );

const formMessage =
    document.getElementById(
        "formMessage"
    );

const savePatientButton =
    document.getElementById(
        "savePatientButton"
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

/* =========================================
   LOGOUT
========================================= */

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

newPatientButton.addEventListener(
    "click",
    () => {

        patientForm.reset();

        formMessage.className =
            "alert d-none";

        abrirModal();
    }
);

closePatientModal.addEventListener(
    "click",
    cerrarModal
);

cancelPatientButton.addEventListener(
    "click",
    cerrarModal
);

patientModal
    .querySelector(
        ".custom-modal-overlay"
    )
    .addEventListener(
        "click",
        cerrarModal
    );

function abrirModal() {

    patientModal.classList.add(
        "show"
    );

    document.body.classList.add(
        "modal-open"
    );
}

function cerrarModal() {

    patientModal.classList.remove(
        "show"
    );

    document.body.classList.remove(
        "modal-open"
    );
}

/* =========================================
   CREAR PACIENTE
========================================= */

patientForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        savePatientButton.disabled =
            true;

        savePatientButton.textContent =
            "Registrando...";

        const datos = {

            nombre:
                document.getElementById(
                    "nombre"
                ).value.trim(),

            apellido:
                document.getElementById(
                    "apellido"
                ).value.trim(),

            correo:
                document.getElementById(
                    "correoPaciente"
                ).value.trim(),

            telefono:
                document.getElementById(
                    "telefonoPaciente"
                ).value.trim(),

            fechaNacimiento:
                document.getElementById(
                    "fechaNacimiento"
                ).value,

            direccion:
                document.getElementById(
                    "direccion"
                ).value.trim(),

            contactoEmergencia:
                document.getElementById(
                    "contactoEmergencia"
                ).value.trim(),

            telefonoEmergencia:
                document.getElementById(
                    "telefonoEmergencia"
                ).value.trim()
        };

        try {

            await apiRequest(
                "/pacientes",
                {
                    method: "POST",
                    body:
                        JSON.stringify(
                            datos
                        )
                }
            );

            formMessage.textContent =
                "Paciente registrado correctamente.";

            formMessage.className =
                "alert alert-success";

            await cargarPacientes();

            setTimeout(
                cerrarModal,
                800
            );

        } catch (error) {

            formMessage.textContent =
                error.message;

            formMessage.className =
                "alert alert-danger";

        } finally {

            savePatientButton.disabled =
                false;

            savePatientButton.textContent =
                "Registrar paciente";
        }
    }
);

/* =========================================
   CARGAR
========================================= */

async function cargarPacientes() {

    try {

        pacientes =
            await apiRequest(
                "/pacientes"
            );

        mostrarPacientes(
            pacientes
        );

    } catch (error) {

        patientsTableBody.innerHTML = `
            <tr>

                <td colspan="7">

                    <div class="alert alert-danger">
                        ${escapeHTML(error.message)}
                    </div>

                </td>

            </tr>
        `;
    }
}

/* =========================================
   TABLA
========================================= */

function mostrarPacientes(
    lista
) {

    patientCount.textContent =
        lista.length;

    if (!lista.length) {

        patientsTableBody.innerHTML = `
            <tr>

                <td
                    colspan="7"
                    style="
                        text-align:center;
                        padding:35px;
                        color:#667085;
                    "
                >
                    No hay pacientes registrados.
                </td>

            </tr>
        `;

        return;
    }

    patientsTableBody.innerHTML =
        lista
            .map(
                paciente => {

                    const activo =
                        paciente.activo !== false;

                    return `

                        <tr>

                            <td>
                                <strong>
                                    ${escapeHTML(
                                        paciente.codigoPaciente
                                    )}
                                </strong>
                            </td>

                            <td>
                                ${escapeHTML(
                                    paciente.nombre
                                )}
                                ${escapeHTML(
                                    paciente.apellido
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    paciente.correo
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    paciente.telefono
                                )}
                            </td>

                            <td>
                                ${
                                    paciente.fechaNacimiento ||
                                    "—"
                                }
                            </td>

                            <td>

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
                                            ? "Activo"
                                            : "Inactivo"
                                    }
                                </span>

                            </td>

                            <td>

                                <button
                                    type="button"
                                    class="
                                        ${
                                            activo
                                                ? "danger-button"
                                                : "table-action"
                                        }
                                        patient-status-button
                                    "
                                    data-id="${paciente.idPaciente}"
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
                                        patient-delete-button
                                    "
                                    data-id="${paciente.idPaciente}"
                                    style="margin-left:5px;"
                                >
                                    Eliminar
                                </button>

                            </td>

                        </tr>
                    `;
                }
            )
            .join("");

    document
        .querySelectorAll(
            ".patient-status-button"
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
            ".patient-delete-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        eliminarPaciente(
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
    idPaciente,
    activoActual
) {

    const nuevoEstado =
        !activoActual;

    try {

        await apiRequest(
            `/pacientes/${idPaciente}/estado?activo=${nuevoEstado}`,
            {
                method: "PUT"
            }
        );

        await cargarPacientes();

    } catch (error) {

        window.alert(
            error.message
        );
    }
}

/* =========================================
   ELIMINAR DEFINITIVAMENTE
========================================= */

async function eliminarPaciente(
    idPaciente
) {

    const paciente =
        pacientes.find(
            item =>
                item.idPaciente ===
                idPaciente
        );

    if (!paciente) {
        return;
    }

    const confirmar =
        window.confirm(
            `¿Eliminar definitivamente a ${paciente.nombre} ${paciente.apellido}?\n\n`
            +
            "También se eliminarán sus citas, consultas, "
            +
            "recetas y seguimientos relacionados.\n\n"
            +
            "Esta acción NO se puede deshacer."
        );

    if (!confirmar) {
        return;
    }

    try {

        await apiRequest(
            `/pacientes/${idPaciente}`,
            {
                method: "DELETE"
            }
        );

        await cargarPacientes();

    } catch (error) {

        window.alert(
            error.message
        );
    }
}

/* =========================================
   BUSCADOR
========================================= */

searchPatient.addEventListener(
    "input",
    () => {

        const texto =
            searchPatient.value
                .trim()
                .toLowerCase();

        const filtrados =
            pacientes.filter(
                paciente => {

                    const contenido = `
                        ${paciente.codigoPaciente}
                        ${paciente.nombre}
                        ${paciente.apellido}
                        ${paciente.correo}
                    `.toLowerCase();

                    return contenido.includes(
                        texto
                    );
                }
            );

        mostrarPacientes(
            filtrados
        );
    }
);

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

cargarPacientes();