console.log(
    "MediCare: Seguimientos médicos por rol iniciado."
);

const usuarioGuardado =
    sessionStorage.getItem(
        "usuario"
    );

if (!usuarioGuardado) {

    window.location.href =
        "index.html";

} else {

    iniciarSeguimientos();
}

function iniciarSeguimientos() {

    const usuario =
        JSON.parse(
            usuarioGuardado
        );

    const esAdministrador =
        usuario.rol ===
        "ADMINISTRADOR";

    const esMedico =
        usuario.rol ===
        "MEDICO";

    /*
     * Solo Administrador y Médico
     * tienen acceso a esta pantalla.
     */
    if (
        !esAdministrador &&
        !esMedico
    ) {

        window.location.href =
            "dashboard.html";

        return;
    }

    let seguimientos = [];
    let consultas = [];

    let seguimientoSeleccionado =
        null;

    /* =====================================
       ELEMENTOS
    ====================================== */

    const followupModal =
        document.getElementById(
            "followupModal"
        );

    const followupDetailModal =
        document.getElementById(
            "followupDetailModal"
        );

    const followupForm =
        document.getElementById(
            "followupForm"
        );

    const followupConsultation =
        document.getElementById(
            "followupConsultation"
        );

    const followupConsultationPreview =
        document.getElementById(
            "followupConsultationPreview"
        );

    const followupDate =
        document.getElementById(
            "followupDate"
        );

    const followupTime =
        document.getElementById(
            "followupTime"
        );

    const followupsTableBody =
        document.getElementById(
            "followupsTableBody"
        );

    const followupCount =
        document.getElementById(
            "followupCount"
        );

    const searchFollowup =
        document.getElementById(
            "searchFollowup"
        );

    const filterFollowupStatus =
        document.getElementById(
            "filterFollowupStatus"
        );

    const followupFormMessage =
        document.getElementById(
            "followupFormMessage"
        );

    const followupDetailMessage =
        document.getElementById(
            "followupDetailMessage"
        );

    const saveFollowupButton =
        document.getElementById(
            "saveFollowupButton"
        );

    const updateFollowupStatusButton =
        document.getElementById(
            "updateFollowupStatusButton"
        );

    const deleteFollowupButton =
        document.getElementById(
            "deleteFollowupButton"
        );

    /* =====================================
       INTERFAZ POR ROL
    ====================================== */

    configurarInterfazPorRol();

    function configurarInterfazPorRol() {

        const topbarTitle =
            document.querySelector(
                ".topbar h1"
            );

        const pageTitle =
            document.querySelector(
                ".page-title"
            );

        const pageDescription =
            document.querySelector(
                ".page-description"
            );

        if (esMedico) {

            if (topbarTitle) {

                topbarTitle.textContent =
                    "Mis seguimientos médicos";
            }

            if (pageTitle) {

                pageTitle.textContent =
                    "Control de mis pacientes";
            }

            if (pageDescription) {

                pageDescription.textContent =
                    "Programa y administra controles posteriores únicamente para pacientes de tus consultas.";
            }

        } else {

            if (topbarTitle) {

                topbarTitle.textContent =
                    "Seguimientos médicos";
            }

            if (pageTitle) {

                pageTitle.textContent =
                    "Supervisión de seguimientos";
            }

            if (pageDescription) {

                pageDescription.textContent =
                    "Supervisa y administra los controles posteriores registrados en el sistema.";
            }
        }
    }

    /* =====================================
       USUARIO
    ====================================== */

    document.getElementById(
        "userName"
    ).textContent =
        `${usuario.nombre} ${usuario.apellido}`;

    document.getElementById(
        "userRole"
    ).textContent =
        formatearRol(
            usuario.rol
        );

    document.getElementById(
        "userAvatar"
    ).textContent =
        obtenerIniciales(
            usuario.nombre,
            usuario.apellido
        );

    /* =====================================
       LOGOUT
    ====================================== */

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

    /* =====================================
       CARGAR TODO
    ====================================== */

    async function cargarTodo() {

        try {

            [
                seguimientos,
                consultas
            ] =
                await Promise.all([

                    apiRequest(
                        "/seguimientos"
                    ),

                    apiRequest(
                        "/consultas"
                    )
                ]);

            /*
             * El backend ya filtra:
             *
             * ADMINISTRADOR
             * → todos
             *
             * MÉDICO
             * → solo los propios
             */

            mostrarSeguimientos(
                aplicarFiltros()
            );

            actualizarResumen();

            llenarConsultas();

        } catch (error) {

            followupsTableBody.innerHTML = `

                <tr>

                    <td colspan="7">

                        <div
                            class="alert alert-danger"
                            style="margin:15px;"
                        >
                            ${escapeHTML(
                                error.message
                            )}
                        </div>

                    </td>

                </tr>
            `;
        }
    }

    /* =====================================
       CONSULTAS DISPONIBLES
    ====================================== */

    function llenarConsultas() {

        if (!consultas.length) {

            followupConsultation.innerHTML = `

                <option value="">

                    ${
                        esMedico
                            ? "No tienes consultas disponibles"
                            : "No hay consultas registradas"
                    }

                </option>
            `;

            followupConsultation.disabled =
                true;

            return;
        }

        followupConsultation.disabled =
            false;

        followupConsultation.innerHTML = `

            <option value="">
                Seleccionar consulta
            </option>

            ${
                [...consultas]

                    .sort(
                        (
                            a,
                            b
                        ) =>
                            String(
                                b.fechaConsulta ||
                                ""
                            )
                            .localeCompare(
                                String(
                                    a.fechaConsulta ||
                                    ""
                                )
                            )
                    )

                    .map(
                        consulta => `

                            <option
                                value="${consulta.idConsulta}"
                            >

                                CON-${String(
                                    consulta.idConsulta
                                ).padStart(
                                    6,
                                    "0"
                                )}

                                -

                                ${escapeHTML(
                                    consulta.paciente
                                )}

                                -

                                ${escapeHTML(
                                    consulta.medico
                                )}

                            </option>
                        `
                    )

                    .join("")
            }
        `;
    }

    /* =====================================
       PREVIEW CONSULTA
    ====================================== */

    followupConsultation.addEventListener(
        "change",
        () => {

            const idConsulta =
                Number(
                    followupConsultation.value
                );

            if (!idConsulta) {

                followupConsultationPreview
                    .classList
                    .add(
                        "d-none"
                    );

                followupConsultationPreview
                    .innerHTML =
                        "";

                return;
            }

            const consulta =
                consultas.find(
                    item =>
                        item.idConsulta ===
                        idConsulta
                );

            if (!consulta) {

                return;
            }

            followupConsultationPreview
                .classList
                .remove(
                    "d-none"
                );

            followupConsultationPreview
                .innerHTML = `

                    <div class="followup-preview-item">

                        <span>
                            Paciente
                        </span>

                        <strong>
                            ${escapeHTML(
                                consulta.paciente
                            )}
                        </strong>

                    </div>

                    <div class="followup-preview-item">

                        <span>
                            Médico
                        </span>

                        <strong>
                            ${escapeHTML(
                                consulta.medico
                            )}
                        </strong>

                    </div>

                    <div class="followup-preview-item">

                        <span>
                            Consulta
                        </span>

                        <strong>

                            CON-${String(
                                consulta.idConsulta
                            ).padStart(
                                6,
                                "0"
                            )}

                        </strong>

                    </div>

                    <div class="followup-preview-item">

                        <span>
                            Diagnóstico
                        </span>

                        <strong>

                            ${escapeHTML(
                                consulta.diagnostico ||
                                "No registrado"
                            )}

                        </strong>

                    </div>
                `;
        }
    );

    /* =====================================
       NUEVO SEGUIMIENTO
    ====================================== */

    document.getElementById(
        "newFollowupButton"
    ).addEventListener(
        "click",
        () => {

            followupForm.reset();

            ocultarMensaje(
                followupFormMessage
            );

            followupConsultationPreview
                .classList
                .add(
                    "d-none"
                );

            followupConsultationPreview
                .innerHTML =
                    "";

            llenarConsultas();

            configurarLimitesFechaHora();

            abrirModal(
                followupModal
            );
        }
    );

    /* =====================================
       FECHA / HORA
    ====================================== */

    followupDate.addEventListener(
        "change",
        () => {

            actualizarHoraMinima();

            /*
             * Si había una hora seleccionada
             * que dejó de ser válida,
             * la limpiamos.
             */
            if (
                followupTime.value &&
                !validarFechaHora().valida
            ) {

                followupTime.value =
                    "";
            }
        }
    );

    followupTime.addEventListener(
        "change",
        () => {

            const validacion =
                validarFechaHora();

            if (
                !validacion.valida &&
                !validacion.incompleta
            ) {

                mostrarMensaje(
                    followupFormMessage,
                    validacion.mensaje,
                    "danger"
                );

            } else {

                ocultarMensaje(
                    followupFormMessage
                );
            }
        }
    );

    function configurarLimitesFechaHora() {

        followupDate.min =
            obtenerFechaActual();

        actualizarHoraMinima();
    }

    function actualizarHoraMinima() {

        if (
            followupDate.value ===
            obtenerFechaActual()
        ) {

            followupTime.min =
                obtenerHoraMinimaActual();

        } else {

            followupTime.removeAttribute(
                "min"
            );
        }
    }

    function validarFechaHora() {

        const fecha =
            followupDate.value;

        const hora =
            followupTime.value;

        if (!fecha) {

            return {

                valida:
                    false,

                incompleta:
                    true,

                mensaje:
                    "Selecciona una fecha para el seguimiento."
            };
        }

        const hoy =
            obtenerFechaActual();

        /*
         * Fecha anterior a hoy.
         */
        if (
            fecha <
            hoy
        ) {

            return {

                valida:
                    false,

                mensaje:
                    "La fecha del seguimiento no puede estar en el pasado."
            };
        }

        /*
         * La hora sigue siendo opcional.
         *
         * Pero si ponemos una hora
         * para HOY, debe ser futura.
         */
        if (
            fecha === hoy &&
            hora
        ) {

            const fechaHora =
                new Date(
                    `${fecha}T${hora}:00`
                );

            if (
                Number.isNaN(
                    fechaHora.getTime()
                )
            ) {

                return {

                    valida:
                        false,

                    mensaje:
                        "La fecha u hora seleccionada no es válida."
                };
            }

            if (
                fechaHora <=
                new Date()
            ) {

                return {

                    valida:
                        false,

                    mensaje:
                        "La hora del seguimiento no puede estar en el pasado."
                };
            }
        }

        return {

            valida:
                true
        };
    }

    /* =====================================
       REGISTRAR SEGUIMIENTO
    ====================================== */

    followupForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const idConsulta =
                Number(
                    followupConsultation.value
                );

            const fecha =
                followupDate.value;

            const hora =
                followupTime.value ||
                null;

            if (
                !idConsulta ||
                !fecha
            ) {

                mostrarMensaje(
                    followupFormMessage,
                    "Selecciona una consulta y una fecha.",
                    "danger"
                );

                return;
            }

            const validacion =
                validarFechaHora();

            if (
                !validacion.valida
            ) {

                mostrarMensaje(
                    followupFormMessage,
                    validacion.mensaje,
                    "danger"
                );

                return;
            }

            saveFollowupButton.disabled =
                true;

            saveFollowupButton.textContent =
                "Registrando...";

            try {

                await apiRequest(
                    "/seguimientos",
                    {
                        method:
                            "POST",

                        body:
                            JSON.stringify({

                                idConsulta:
                                    idConsulta,

                                fecha:
                                    fecha,

                                hora:
                                    hora,

                                observaciones:
                                    document
                                        .getElementById(
                                            "followupObservations"
                                        )
                                        .value
                                        .trim()
                            })
                    }
                );

                mostrarMensaje(
                    followupFormMessage,
                    "Seguimiento registrado correctamente.",
                    "success"
                );

                await cargarTodo();

                setTimeout(
                    () => {

                        cerrarModal(
                            followupModal
                        );

                    },
                    800
                );

            } catch (error) {

                mostrarMensaje(
                    followupFormMessage,
                    error.message,
                    "danger"
                );

            } finally {

                saveFollowupButton.disabled =
                    false;

                saveFollowupButton.textContent =
                    "Registrar seguimiento";
            }
        }
    );

    /* =====================================
       TABLA
    ====================================== */

    function mostrarSeguimientos(
        lista
    ) {

        followupCount.textContent =
            lista.length;

        if (!lista.length) {

            followupsTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        style="
                            text-align:center;
                            padding:40px;
                            color:#667085;
                        "
                    >

                        ${
                            esMedico
                                ? "No tienes seguimientos médicos registrados."
                                : "No se encontraron seguimientos."
                        }

                    </td>

                </tr>
            `;

            return;
        }

        const ordenados =
            [...lista]
                .sort(
                    (
                        a,
                        b
                    ) =>
                        `${a.fecha || ""} ${a.hora || ""}`
                            .localeCompare(
                                `${b.fecha || ""} ${b.hora || ""}`
                            )
                );

        followupsTableBody.innerHTML =
            ordenados

                .map(
                    seguimiento => `

                        <tr>

                            <td>

                                <strong>
                                    ${escapeHTML(
                                        seguimiento.codigoSeguimiento
                                    )}
                                </strong>

                            </td>

                            <td>

                                <strong>
                                    ${escapeHTML(
                                        seguimiento.paciente
                                    )}
                                </strong>

                                <div class="followup-table-secondary">

                                    ${escapeHTML(
                                        seguimiento.codigoPaciente
                                    )}

                                </div>

                            </td>

                            <td>

                                ${escapeHTML(
                                    seguimiento.medico
                                )}

                                <div class="followup-table-secondary">

                                    ${escapeHTML(
                                        seguimiento.especialidad ||
                                        ""
                                    )}

                                </div>

                            </td>

                            <td>
                                ${formatearFecha(
                                    seguimiento.fecha
                                )}
                            </td>

                            <td>
                                ${formatearHora(
                                    seguimiento.hora
                                )}
                            </td>

                            <td>

                                ${crearEstadoHTML(
                                    seguimiento.estado
                                )}

                            </td>

                            <td>

                                <button
                                    type="button"
                                    class="
                                        table-action
                                        followup-detail-button
                                    "
                                    data-id="${seguimiento.idSeguimiento}"
                                >
                                    Ver detalle
                                </button>

                            </td>

                        </tr>
                    `
                )

                .join("");

        document
            .querySelectorAll(
                ".followup-detail-button"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            abrirDetalle(
                                Number(
                                    button.dataset.id
                                )
                            );
                        }
                    );
                }
            );
    }

    /* =====================================
       ESTADO HTML
    ====================================== */

    function crearEstadoHTML(
        estado
    ) {

        const clases = {

            PROGRAMADO:
                "followup-management-programmed",

            PENDIENTE:
                "followup-management-pending",

            COMPLETADO:
                "followup-management-completed",

            CANCELADO:
                "followup-management-cancelled"
        };

        return `

            <span
                class="
                    followup-management-status
                    ${
                        clases[estado] ||
                        "followup-management-programmed"
                    }
                "
            >

                ${formatearEstado(
                    estado
                )}

            </span>
        `;
    }

    /* =====================================
       DETALLE
    ====================================== */

    function abrirDetalle(
        idSeguimiento
    ) {

        seguimientoSeleccionado =
            seguimientos.find(
                item =>
                    item.idSeguimiento ===
                    idSeguimiento
            );

        if (
            !seguimientoSeleccionado
        ) {

            return;
        }

        ocultarMensaje(
            followupDetailMessage
        );

        document.getElementById(
            "followupDetailTitle"
        ).textContent =
            seguimientoSeleccionado
                .codigoSeguimiento;

        document.getElementById(
            "followupDetailContent"
        ).innerHTML = `

            <div class="followup-detail-grid">

                <div class="followup-detail-item">

                    <span>
                        Paciente
                    </span>

                    <strong>

                        ${escapeHTML(
                            seguimientoSeleccionado
                                .paciente
                        )}

                    </strong>

                    <small>

                        ${escapeHTML(
                            seguimientoSeleccionado
                                .codigoPaciente
                        )}

                    </small>

                </div>

                <div class="followup-detail-item">

                    <span>
                        Médico
                    </span>

                    <strong>

                        ${escapeHTML(
                            seguimientoSeleccionado
                                .medico
                        )}

                    </strong>

                    <small>

                        ${escapeHTML(
                            seguimientoSeleccionado
                                .especialidad ||
                            ""
                        )}

                    </small>

                </div>

                <div class="followup-detail-item">

                    <span>
                        Fecha
                    </span>

                    <strong>

                        ${formatearFecha(
                            seguimientoSeleccionado
                                .fecha
                        )}

                    </strong>

                </div>

                <div class="followup-detail-item">

                    <span>
                        Hora
                    </span>

                    <strong>

                        ${formatearHora(
                            seguimientoSeleccionado
                                .hora
                        )}

                    </strong>

                </div>

                <div
                    class="
                        followup-detail-item
                        full
                    "
                >

                    <span>
                        Estado actual
                    </span>

                    <strong>

                        ${formatearEstado(
                            seguimientoSeleccionado
                                .estado
                        )}

                    </strong>

                </div>

                <div
                    class="
                        followup-detail-item
                        full
                    "
                >

                    <span>
                        Observaciones
                    </span>

                    <p>

                        ${
                            seguimientoSeleccionado
                                .observaciones

                                ? escapeHTML(
                                    seguimientoSeleccionado
                                        .observaciones
                                )

                                : "Sin observaciones registradas."
                        }

                    </p>

                </div>

            </div>
        `;

        document.getElementById(
            "followupStatusSelect"
        ).value =
            seguimientoSeleccionado.estado;

        abrirModal(
            followupDetailModal
        );
    }

    /* =====================================
       ACTUALIZAR ESTADO
    ====================================== */

    updateFollowupStatusButton
        .addEventListener(
            "click",
            async () => {

                if (
                    !seguimientoSeleccionado
                ) {

                    return;
                }

                const estado =
                    document.getElementById(
                        "followupStatusSelect"
                    ).value;

                if (
                    estado ===
                    seguimientoSeleccionado.estado
                ) {

                    mostrarMensaje(
                        followupDetailMessage,
                        "El seguimiento ya se encuentra en ese estado.",
                        "danger"
                    );

                    return;
                }

                updateFollowupStatusButton
                    .disabled =
                        true;

                updateFollowupStatusButton
                    .textContent =
                        "Actualizando...";

                try {

                    const actualizado =
                        await apiRequest(

                            `/seguimientos/${seguimientoSeleccionado.idSeguimiento}/estado?estado=${estado}`,

                            {
                                method:
                                    "PUT"
                            }
                        );

                    seguimientoSeleccionado =
                        actualizado;

                    sincronizarSeleccionado();

                    mostrarSeguimientos(
                        aplicarFiltros()
                    );

                    actualizarResumen();

                    document.getElementById(
                        "followupStatusSelect"
                    ).value =
                        seguimientoSeleccionado.estado;

                    mostrarMensaje(
                        followupDetailMessage,
                        "Estado actualizado correctamente.",
                        "success"
                    );

                } catch (error) {

                    mostrarMensaje(
                        followupDetailMessage,
                        error.message,
                        "danger"
                    );

                } finally {

                    updateFollowupStatusButton
                        .disabled =
                            false;

                    updateFollowupStatusButton
                        .textContent =
                            "Actualizar estado";
                }
            }
        );

    /* =====================================
       ELIMINAR
    ====================================== */

    deleteFollowupButton
        .addEventListener(
            "click",
            async () => {

                if (
                    !seguimientoSeleccionado
                ) {

                    return;
                }

                const confirmar =
                    window.confirm(

                        `¿Eliminar definitivamente ${seguimientoSeleccionado.codigoSeguimiento}?\n\n`

                        +

                        "El seguimiento también desaparecerá "
                        +
                        "del historial médico del paciente.\n\n"

                        +

                        "Esta acción NO se puede deshacer."
                    );

                if (!confirmar) {

                    return;
                }

                deleteFollowupButton.disabled =
                    true;

                deleteFollowupButton.textContent =
                    "Eliminando...";

                try {

                    await apiRequest(

                        `/seguimientos/${seguimientoSeleccionado.idSeguimiento}`,

                        {
                            method:
                                "DELETE"
                        }
                    );

                    seguimientoSeleccionado =
                        null;

                    cerrarModal(
                        followupDetailModal
                    );

                    await cargarTodo();

                } catch (error) {

                    mostrarMensaje(
                        followupDetailMessage,
                        error.message,
                        "danger"
                    );

                } finally {

                    deleteFollowupButton.disabled =
                        false;

                    deleteFollowupButton.textContent =
                        "Eliminar definitivamente";
                }
            }
        );

    /* =====================================
       SINCRONIZAR
    ====================================== */

    function sincronizarSeleccionado() {

        if (
            !seguimientoSeleccionado
        ) {

            return;
        }

        const indice =
            seguimientos.findIndex(
                item =>
                    item.idSeguimiento ===
                    seguimientoSeleccionado
                        .idSeguimiento
            );

        if (
            indice !==
            -1
        ) {

            seguimientos[indice] =
                seguimientoSeleccionado;
        }
    }

    /* =====================================
       FILTROS
    ====================================== */

    searchFollowup.addEventListener(
        "input",
        () => {

            mostrarSeguimientos(
                aplicarFiltros()
            );
        }
    );

    filterFollowupStatus.addEventListener(
        "change",
        () => {

            mostrarSeguimientos(
                aplicarFiltros()
            );
        }
    );

    function aplicarFiltros() {

        const texto =
            searchFollowup
                .value
                .trim()
                .toLowerCase();

        const estado =
            filterFollowupStatus
                .value;

        return seguimientos.filter(
            seguimiento => {

                const coincideEstado =
                    !estado ||
                    seguimiento.estado ===
                    estado;

                const contenido = `

                    ${seguimiento.codigoSeguimiento || ""}
                    ${seguimiento.codigoPaciente || ""}
                    ${seguimiento.paciente || ""}
                    ${seguimiento.medico || ""}
                    ${seguimiento.especialidad || ""}
                    ${seguimiento.observaciones || ""}

                `.toLowerCase();

                const coincideTexto =
                    !texto ||
                    contenido.includes(
                        texto
                    );

                return (
                    coincideEstado &&
                    coincideTexto
                );
            }
        );
    }

    /* =====================================
       RESUMEN
    ====================================== */

    function actualizarResumen() {

        document.getElementById(
            "totalFollowups"
        ).textContent =
            seguimientos.length;

        document.getElementById(
            "scheduledFollowups"
        ).textContent =
            seguimientos.filter(
                item =>
                    item.estado ===
                    "PROGRAMADO"
            ).length;

        document.getElementById(
            "pendingFollowups"
        ).textContent =
            seguimientos.filter(
                item =>
                    item.estado ===
                    "PENDIENTE"
            ).length;

        document.getElementById(
            "completedFollowups"
        ).textContent =
            seguimientos.filter(
                item =>
                    item.estado ===
                    "COMPLETADO"
            ).length;
    }

    /* =====================================
       CIERRE DE MODALES
    ====================================== */

    registrarCierre(
        followupModal,
        "closeFollowupModal",
        "cancelFollowupButton"
    );

    registrarCierre(
        followupDetailModal,
        "closeFollowupDetailModal",
        "closeFollowupDetailButton"
    );

    function registrarCierre(
        modal,
        closeId,
        secondaryId
    ) {

        document.getElementById(
            closeId
        ).addEventListener(
            "click",
            () => {

                cerrarModal(
                    modal
                );
            }
        );

        document.getElementById(
            secondaryId
        ).addEventListener(
            "click",
            () => {

                cerrarModal(
                    modal
                );
            }
        );

        modal
            .querySelector(
                ".custom-modal-overlay"
            )
            .addEventListener(
                "click",
                () => {

                    cerrarModal(
                        modal
                    );
                }
            );
    }

    /* =====================================
       ESCAPE
    ====================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !==
                "Escape"
            ) {

                return;
            }

            const abiertos =
                document.querySelectorAll(
                    ".custom-modal.show"
                );

            if (
                !abiertos.length
            ) {

                return;
            }

            cerrarModal(
                abiertos[
                    abiertos.length - 1
                ]
            );
        }
    );

    /* =====================================
       MODALES
    ====================================== */

    function abrirModal(
        modal
    ) {

        modal.classList.add(
            "show"
        );

        modal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add(
            "modal-open"
        );
    }

    function cerrarModal(
        modal
    ) {

        if (!modal) {

            return;
        }

        modal.classList.remove(
            "show"
        );

        modal.setAttribute(
            "aria-hidden",
            "true"
        );

        if (
            !document.querySelector(
                ".custom-modal.show"
            )
        ) {

            document.body.classList.remove(
                "modal-open"
            );
        }
    }

    /* =====================================
       MENSAJES
    ====================================== */

    function mostrarMensaje(
        elemento,
        mensaje,
        tipo
    ) {

        if (!elemento) {

            return;
        }

        elemento.textContent =
            mensaje;

        elemento.className =
            `alert alert-${tipo}`;
    }

    function ocultarMensaje(
        elemento
    ) {

        if (!elemento) {

            return;
        }

        elemento.textContent =
            "";

        elemento.className =
            "alert d-none";
    }

    /* =====================================
       FORMATOS
    ====================================== */

    function formatearEstado(
        estado
    ) {

        const estados = {

            PROGRAMADO:
                "Programado",

            PENDIENTE:
                "Pendiente",

            COMPLETADO:
                "Completado",

            CANCELADO:
                "Cancelado"
        };

        return estados[estado] ||
            estado;
    }

    function formatearFecha(
        fecha
    ) {

        if (!fecha) {

            return "—";
        }

        const partes =
            String(
                fecha
            ).split("-");

        return partes.length ===
            3

            ? `${partes[2]}/${partes[1]}/${partes[0]}`

            : fecha;
    }

    function formatearHora(
        hora
    ) {

        return hora

            ? String(
                hora
            ).substring(
                0,
                5
            )

            : "Sin hora";
    }

    function obtenerFechaActual() {

        const hoy =
            new Date();

        return [

            hoy.getFullYear(),

            String(
                hoy.getMonth() + 1
            ).padStart(
                2,
                "0"
            ),

            String(
                hoy.getDate()
            ).padStart(
                2,
                "0"
            )

        ].join("-");
    }

    function obtenerHoraMinimaActual() {

        const ahora =
            new Date();

        /*
         * Un minuto adelante para evitar
         * seleccionar exactamente el instante
         * que ya está transcurriendo.
         */
        ahora.setMinutes(
            ahora.getMinutes() + 1
        );

        return [

            String(
                ahora.getHours()
            ).padStart(
                2,
                "0"
            ),

            String(
                ahora.getMinutes()
            ).padStart(
                2,
                "0"
            )

        ].join(":");
    }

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

        return roles[rol] ||
            rol;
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

        return String(
            texto
        )
            .replaceAll(
                "&",
                "&amp;"
            )
            .replaceAll(
                "<",
                "&lt;"
            )
            .replaceAll(
                ">",
                "&gt;"
            )
            .replaceAll(
                '"',
                "&quot;"
            )
            .replaceAll(
                "'",
                "&#039;"
            );
    }

    /* =====================================
       ARRANQUE
    ====================================== */

    configurarLimitesFechaHora();

    cargarTodo();
}