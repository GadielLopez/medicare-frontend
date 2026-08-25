console.log("MediCare: Consultas + Recetas + Inventario iniciado.");

/* =========================================
   SESIÓN
========================================= */

const usuarioGuardado =
    sessionStorage.getItem("usuario");

if (!usuarioGuardado) {

    window.location.href =
        "index.html";

} else {

    iniciarModuloConsultas();
}

/* =========================================
   INICIO
========================================= */

function iniciarModuloConsultas() {

    const usuario =
        JSON.parse(usuarioGuardado);

    const esAdministrador =
        usuario.rol === "ADMINISTRADOR";

    const esMedico =
        usuario.rol === "MEDICO";

    /*
     * Solo administrador y médico
     * pueden entrar a esta sección.
     */
    if (
        !esAdministrador &&
        !esMedico
    ) {

        window.location.href =
            "dashboard.html";

        return;
    }

    let consultas = [];
    let citas = [];
    let medicamentosActivos = [];

    let consultaSeleccionada = null;
    let recetasConsulta = [];
    let medicamentosTemporales = [];
    let recetaSeleccionadaId = null;

    /* =====================================
       ELEMENTOS
    ====================================== */

    const consultationModal =
        document.getElementById(
            "consultationModal"
        );

    const detailModal =
        document.getElementById(
            "consultationDetailModal"
        );

    const recipeModal =
        document.getElementById(
            "recipeModal"
        );

    const addMedicationModal =
        document.getElementById(
            "addMedicationModal"
        );

    const tbody =
        document.getElementById(
            "consultationsTableBody"
        );

    const searchInput =
        document.getElementById(
            "searchConsultation"
        );

    /* =====================================
       INTERFAZ SEGÚN ROL
    ====================================== */

    configurarInterfazPorRol();

    function configurarInterfazPorRol() {

        const tituloTopbar =
            document.querySelector(
                ".topbar h1"
            );

        const tituloPagina =
            document.querySelector(
                ".page-title"
            );

        const descripcionPagina =
            document.querySelector(
                ".page-description"
            );

        if (esMedico) {

            if (tituloTopbar) {

                tituloTopbar.textContent =
                    "Mis consultas médicas";
            }

            if (tituloPagina) {

                tituloPagina.textContent =
                    "Atención de mis pacientes";
            }

            if (descripcionPagina) {

                descripcionPagina.textContent =
                    "Registra consultas únicamente de tus citas confirmadas, receta medicamentos y consulta tus atenciones.";
            }

        } else {

            if (tituloTopbar) {

                tituloTopbar.textContent =
                    "Consultas médicas";
            }

            if (tituloPagina) {

                tituloPagina.textContent =
                    "Supervisión de consultas";
            }

            if (descripcionPagina) {

                descripcionPagina.textContent =
                    "Supervisa las consultas registradas, tratamientos y recetas médicas del sistema.";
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
       CARGA GENERAL
    ====================================== */

    async function cargarTodo() {

        try {

            [
                consultas,
                citas,
                medicamentosActivos
            ] =
                await Promise.all([

                    apiRequest(
                        "/consultas"
                    ),

                    apiRequest(
                        esMedico
                            ? "/citas/mis-citas"
                            : "/citas"
                    ),

                    apiRequest(
                        "/medicamentos/activos"
                    )
                ]);

            mostrarConsultas(
                aplicarFiltro()
            );

            actualizarResumen();

            llenarCitas();

        } catch (error) {

            tbody.innerHTML = `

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
       CITAS DISPONIBLES
    ====================================== */

    function citasDisponibles() {

        const idsConConsulta =
            new Set(
                consultas.map(
                    consulta =>
                        consulta.idCita
                )
            );

        return citas.filter(
            cita =>
                cita.estado ===
                    "CONFIRMADA"
                &&
                !idsConConsulta.has(
                    cita.idCita
                )
        );
    }

    function llenarCitas() {

        const select =
            document.getElementById(
                "consultationAppointment"
            );

        const disponibles =
            citasDisponibles();

        document.getElementById(
            "availableAppointments"
        ).textContent =
            disponibles.length;

        if (!disponibles.length) {

            select.innerHTML = `

                <option value="">
                    No hay citas confirmadas pendientes
                </option>
            `;

            select.disabled = true;

            return;
        }

        select.disabled = false;

        select.innerHTML = `

            <option value="">
                Seleccionar cita
            </option>

            ${
                disponibles
                    .map(
                        cita => `

                            <option
                                value="${cita.idCita}"
                            >

                                ${escapeHTML(
                                    cita.codigoCita
                                )}

                                -

                                ${escapeHTML(
                                    cita.nombrePaciente
                                )}

                                -

                                ${escapeHTML(
                                    cita.nombreMedico
                                )}

                            </option>
                        `
                    )
                    .join("")
            }
        `;
    }

    /* =====================================
       PREVIEW CITA
    ====================================== */

    document.getElementById(
        "consultationAppointment"
    ).addEventListener(
        "change",
        event => {

            const idCita =
                Number(
                    event.target.value
                );

            const preview =
                document.getElementById(
                    "selectedAppointmentInfo"
                );

            if (!idCita) {

                preview.classList.add(
                    "d-none"
                );

                preview.innerHTML = "";

                return;
            }

            const cita =
                citas.find(
                    item =>
                        item.idCita === idCita
                );

            if (!cita) {

                return;
            }

            preview.classList.remove(
                "d-none"
            );

            preview.innerHTML = `

                <div class="consultation-preview-item">

                    <span>
                        Paciente
                    </span>

                    <strong>
                        ${escapeHTML(
                            cita.nombrePaciente
                        )}
                    </strong>

                </div>

                <div class="consultation-preview-item">

                    <span>
                        Médico
                    </span>

                    <strong>
                        ${escapeHTML(
                            cita.nombreMedico
                        )}
                    </strong>

                </div>

                <div class="consultation-preview-item">

                    <span>
                        Clínica
                    </span>

                    <strong>

                        ${
                            cita.nombreClinica
                                ? escapeHTML(
                                    cita.nombreClinica
                                )
                                : "No registrada"
                        }

                    </strong>

                </div>

                <div class="consultation-preview-item">

                    <span>
                        Fecha y hora
                    </span>

                    <strong>

                        ${formatearFecha(
                            cita.fecha
                        )}

                        ·

                        ${formatearHora(
                            cita.hora
                        )}

                    </strong>

                </div>
            `;
        }
    );

    /* =====================================
       NUEVA CONSULTA
    ====================================== */

    document.getElementById(
        "newConsultationButton"
    ).addEventListener(
        "click",
        () => {

            const form =
                document.getElementById(
                    "consultationForm"
                );

            form.reset();

            ocultarMensaje(
                document.getElementById(
                    "consultationFormMessage"
                )
            );

            const preview =
                document.getElementById(
                    "selectedAppointmentInfo"
                );

            preview.classList.add(
                "d-none"
            );

            preview.innerHTML = "";

            llenarCitas();

            abrirModal(
                consultationModal
            );
        }
    );

    /* =====================================
       GUARDAR CONSULTA
    ====================================== */

    document.getElementById(
        "consultationForm"
    ).addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const boton =
                document.getElementById(
                    "saveConsultationButton"
                );

            const mensaje =
                document.getElementById(
                    "consultationFormMessage"
                );

            const idCita =
                Number(
                    document.getElementById(
                        "consultationAppointment"
                    ).value
                );

            if (!idCita) {

                mostrarMensaje(
                    mensaje,
                    "Selecciona una cita confirmada.",
                    "danger"
                );

                return;
            }

            boton.disabled = true;

            boton.textContent =
                "Registrando...";

            try {

                await apiRequest(
                    "/consultas",
                    {
                        method:
                            "POST",

                        body:
                            JSON.stringify({

                                idCita:
                                    idCita,

                                diagnostico:
                                    document
                                        .getElementById(
                                            "consultationDiagnosis"
                                        )
                                        .value
                                        .trim(),

                                observaciones:
                                    document
                                        .getElementById(
                                            "consultationObservations"
                                        )
                                        .value
                                        .trim()
                            })
                    }
                );

                mostrarMensaje(
                    mensaje,
                    "Consulta registrada correctamente.",
                    "success"
                );

                await cargarTodo();

                setTimeout(
                    () => {

                        cerrarModal(
                            consultationModal
                        );

                    },
                    800
                );

            } catch (error) {

                mostrarMensaje(
                    mensaje,
                    error.message,
                    "danger"
                );

            } finally {

                boton.disabled = false;

                boton.textContent =
                    "Registrar consulta";
            }
        }
    );

    /* =====================================
       MOSTRAR CONSULTAS
    ====================================== */

    function mostrarConsultas(
        lista
    ) {

        document.getElementById(
            "consultationCount"
        ).textContent =
            lista.length;

        if (!lista.length) {

            tbody.innerHTML = `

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
                                ? "No tienes consultas médicas registradas."
                                : "No hay consultas registradas."
                        }

                    </td>

                </tr>
            `;

            return;
        }

        tbody.innerHTML =
            [...lista]

                .sort(
                    (a, b) =>
                        String(
                            b.fechaConsulta || ""
                        )
                        .localeCompare(
                            String(
                                a.fechaConsulta || ""
                            )
                        )
                )

                .map(
                    consulta => `

                        <tr>

                            <td>

                                <strong>
                                    CON-${String(
                                        consulta.idConsulta
                                    ).padStart(
                                        6,
                                        "0"
                                    )}
                                </strong>

                            </td>

                            <td>
                                ${escapeHTML(
                                    consulta.codigoCita
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    consulta.paciente
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    consulta.medico
                                )}
                            </td>

                            <td>
                                ${formatearFechaHora(
                                    consulta.fechaConsulta
                                )}
                            </td>

                            <td>

                                <div class="consultation-diagnosis-cell">

                                    ${escapeHTML(
                                        consulta.diagnostico
                                    )}

                                </div>

                            </td>

                            <td>

                                <button
                                    type="button"
                                    class="
                                        table-action
                                        consultation-detail-button
                                    "
                                    data-id="${consulta.idConsulta}"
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
                ".consultation-detail-button"
            )
            .forEach(
                boton => {

                    boton.addEventListener(
                        "click",
                        () => {

                            abrirDetalle(
                                Number(
                                    boton.dataset.id
                                )
                            );
                        }
                    );
                }
            );
    }

    /* =====================================
       DETALLE CONSULTA
    ====================================== */

    async function abrirDetalle(
        idConsulta
    ) {

        consultaSeleccionada =
            consultas.find(
                consulta =>
                    consulta.idConsulta ===
                        idConsulta
            );

        if (!consultaSeleccionada) {

            return;
        }

        const cita =
            citas.find(
                item =>
                    item.idCita ===
                        consultaSeleccionada.idCita
            );

        document.getElementById(
            "consultationDetailTitle"
        ).textContent =
            `CON-${String(
                idConsulta
            ).padStart(
                6,
                "0"
            )}`;

        document.getElementById(
            "consultationDetailContent"
        ).innerHTML = `

            <div class="consultation-detail-grid">

                <div class="consultation-detail-item">

                    <span>
                        Cita
                    </span>

                    <strong>
                        ${escapeHTML(
                            consultaSeleccionada.codigoCita
                        )}
                    </strong>

                </div>

                <div class="consultation-detail-item">

                    <span>
                        Fecha
                    </span>

                    <strong>
                        ${formatearFechaHora(
                            consultaSeleccionada.fechaConsulta
                        )}
                    </strong>

                </div>

                <div class="consultation-detail-item">

                    <span>
                        Paciente
                    </span>

                    <strong>
                        ${escapeHTML(
                            consultaSeleccionada.paciente
                        )}
                    </strong>

                </div>

                <div class="consultation-detail-item">

                    <span>
                        Médico
                    </span>

                    <strong>
                        ${escapeHTML(
                            consultaSeleccionada.medico
                        )}
                    </strong>

                </div>

                ${
                    cita
                        ? `

                            <div class="consultation-detail-item">

                                <span>
                                    Especialidad
                                </span>

                                <strong>
                                    ${escapeHTML(
                                        cita.especialidad ||
                                        "No registrada"
                                    )}
                                </strong>

                            </div>

                            <div class="consultation-detail-item">

                                <span>
                                    Clínica
                                </span>

                                <strong>

                                    ${
                                        cita.nombreClinica
                                            ? escapeHTML(
                                                cita.nombreClinica
                                            )
                                            : "No registrada"
                                    }

                                </strong>

                            </div>
                        `
                        : ""
                }

                <div
                    class="
                        consultation-detail-item
                        full
                    "
                >

                    <span>
                        Diagnóstico
                    </span>

                    <p>
                        ${escapeHTML(
                            consultaSeleccionada.diagnostico
                        )}
                    </p>

                </div>

                <div
                    class="
                        consultation-detail-item
                        full
                    "
                >

                    <span>
                        Observaciones
                    </span>

                    <p>

                        ${
                            consultaSeleccionada.observaciones
                                ? escapeHTML(
                                    consultaSeleccionada.observaciones
                                )
                                : "Sin observaciones registradas."
                        }

                    </p>

                </div>

            </div>
        `;

        ocultarMensaje(
            document.getElementById(
                "consultationDetailMessage"
            )
        );

        abrirModal(
            detailModal
        );

        await cargarRecetasConsulta();
    }

    /* =====================================
       CARGAR RECETAS
    ====================================== */

    async function cargarRecetasConsulta() {

        if (!consultaSeleccionada) {

            return;
        }

        const container =
            document.getElementById(
                "recipesContainer"
            );

        container.innerHTML = `

            <div class="recipe-empty-state">
                Cargando recetas...
            </div>
        `;

        try {

            recetasConsulta =
                await apiRequest(
                    `/recetas/consulta/${consultaSeleccionada.idConsulta}`
                );

            renderizarRecetas();

        } catch (error) {

            container.innerHTML = `

                <div class="alert alert-danger">
                    ${escapeHTML(
                        error.message
                    )}
                </div>
            `;
        }
    }

    /* =====================================
       RENDER RECETAS
    ====================================== */

    function renderizarRecetas() {

        const container =
            document.getElementById(
                "recipesContainer"
            );

        if (!recetasConsulta.length) {

            container.innerHTML = `

                <div class="recipe-empty-state">

                    <strong>
                        Sin receta registrada
                    </strong>

                    <span>
                        Esta consulta todavía no tiene
                        tratamiento farmacológico registrado.
                    </span>

                </div>
            `;

            return;
        }

        container.innerHTML =
            recetasConsulta
                .map(
                    receta => `

                        <article class="recipe-card">

                            <div class="recipe-card-header">

                                <div>

                                    <span class="section-label">
                                        RECETA
                                    </span>

                                    <h5>
                                        RX-${String(
                                            receta.idReceta
                                        ).padStart(
                                            6,
                                            "0"
                                        )}
                                    </h5>

                                    <small>
                                        ${formatearFechaHora(
                                            receta.fechaReceta
                                        )}
                                    </small>

                                </div>

                                <div class="recipe-card-actions">

                                    <button
                                        type="button"
                                        class="
                                            secondary-button
                                            add-existing-medication-button
                                        "
                                        data-id="${receta.idReceta}"
                                    >
                                        Agregar medicamento
                                    </button>

                                    <button
                                        type="button"
                                        class="
                                            danger-outline-button
                                            delete-recipe-button
                                        "
                                        data-id="${receta.idReceta}"
                                    >
                                        Eliminar receta
                                    </button>

                                </div>

                            </div>

                            <div class="recipe-instructions">

                                <span>
                                    Indicaciones generales
                                </span>

                                <p>

                                    ${
                                        receta.indicacionesGenerales
                                            ? escapeHTML(
                                                receta.indicacionesGenerales
                                            )
                                            : "Sin indicaciones generales."
                                    }

                                </p>

                            </div>

                            <div class="recipe-medications">

                                ${
                                    receta.medicamentos &&
                                    receta.medicamentos.length

                                        ? receta.medicamentos

                                            .map(
                                                medicamento => `

                                                    <div class="prescribed-medication-row">

                                                        <div class="prescribed-medication-name">

                                                            <span>
                                                                Medicamento
                                                            </span>

                                                            <strong>
                                                                ${escapeHTML(
                                                                    medicamento.medicamento
                                                                )}
                                                            </strong>

                                                            <small>
                                                                ${escapeHTML(
                                                                    medicamento.unidadMedida
                                                                )}
                                                            </small>

                                                        </div>

                                                        <div>

                                                            <span>
                                                                Dosis
                                                            </span>

                                                            <strong>
                                                                ${escapeHTML(
                                                                    medicamento.dosis
                                                                )}
                                                            </strong>

                                                        </div>

                                                        <div>

                                                            <span>
                                                                Frecuencia
                                                            </span>

                                                            <strong>
                                                                ${escapeHTML(
                                                                    medicamento.frecuencia
                                                                )}
                                                            </strong>

                                                        </div>

                                                        <div>

                                                            <span>
                                                                Duración
                                                            </span>

                                                            <strong>

                                                                ${
                                                                    medicamento.duracion
                                                                        ? escapeHTML(
                                                                            medicamento.duracion
                                                                        )
                                                                        : "—"
                                                                }

                                                            </strong>

                                                        </div>

                                                        <div>

                                                            <span>
                                                                Cantidad
                                                            </span>

                                                            <strong>
                                                                ${medicamento.cantidad ?? "—"}
                                                            </strong>

                                                        </div>

                                                        <button
                                                            type="button"
                                                            class="remove-prescribed-medication"
                                                            data-recipe="${receta.idReceta}"
                                                            data-detail="${medicamento.idDetalle}"
                                                        >
                                                            Quitar
                                                        </button>

                                                    </div>
                                                `
                                            )
                                            .join("")

                                        : `

                                            <div class="recipe-empty-medications">

                                                La receta no contiene
                                                medicamentos.

                                            </div>
                                        `
                                }

                            </div>

                        </article>
                    `
                )
                .join("");

        registrarEventosRecetas();
    }

    /* =====================================
       EVENTOS DE RECETAS
    ====================================== */

    function registrarEventosRecetas() {

        document
            .querySelectorAll(
                ".add-existing-medication-button"
            )
            .forEach(
                boton => {

                    boton.addEventListener(
                        "click",
                        () => {

                            abrirAgregarMedicamento(
                                Number(
                                    boton.dataset.id
                                )
                            );
                        }
                    );
                }
            );

        document
            .querySelectorAll(
                ".delete-recipe-button"
            )
            .forEach(
                boton => {

                    boton.addEventListener(
                        "click",
                        () => {

                            eliminarReceta(
                                Number(
                                    boton.dataset.id
                                )
                            );
                        }
                    );
                }
            );

        document
            .querySelectorAll(
                ".remove-prescribed-medication"
            )
            .forEach(
                boton => {

                    boton.addEventListener(
                        "click",
                        () => {

                            quitarMedicamento(
                                Number(
                                    boton.dataset.recipe
                                ),
                                Number(
                                    boton.dataset.detail
                                )
                            );
                        }
                    );
                }
            );
    }

    /* =====================================
       NUEVA RECETA
    ====================================== */

    document.getElementById(
        "newRecipeButton"
    ).addEventListener(
        "click",
        async () => {

            if (!consultaSeleccionada) {

                return;
            }

            medicamentosTemporales = [];

            document.getElementById(
                "recipeForm"
            ).reset();

            document.getElementById(
                "recipeQuantity"
            ).value = 1;

            ocultarMensaje(
                document.getElementById(
                    "recipeFormMessage"
                )
            );

            try {

                await refrescarMedicamentos();

                llenarSelectMedicamentos(
                    document.getElementById(
                        "recipeMedication"
                    )
                );

                renderizarTemporales();

                abrirModal(
                    recipeModal
                );

            } catch (error) {

                window.alert(
                    error.message
                );
            }
        }
    );

    /* =====================================
       REFRESCAR MEDICAMENTOS
    ====================================== */

    async function refrescarMedicamentos() {

        medicamentosActivos =
            await apiRequest(
                "/medicamentos/activos"
            );
    }

    /* =====================================
       SELECT MEDICAMENTOS
    ====================================== */

    function llenarSelectMedicamentos(
        select
    ) {

        if (!medicamentosActivos.length) {

            select.innerHTML = `

                <option value="">
                    No hay medicamentos activos
                </option>
            `;

            select.disabled = true;

            return;
        }

        select.disabled = false;

        select.innerHTML = `

            <option value="">
                Seleccionar medicamento
            </option>

            ${
                medicamentosActivos
                    .map(
                        medicamento => {

                            const existencia =
                                Number(
                                    medicamento.existencia ||
                                    0
                                );

                            return `

                                <option
                                    value="${medicamento.idMedicamento}"
                                    ${
                                        existencia <= 0
                                            ? "disabled"
                                            : ""
                                    }
                                >

                                    ${escapeHTML(
                                        medicamento.nombre
                                    )}

                                    (${escapeHTML(
                                        medicamento.unidadMedida
                                    )})

                                    - Stock: ${existencia}

                                    ${
                                        existencia <= 0
                                            ? " - Sin existencia"
                                            : ""
                                    }

                                </option>
                            `;
                        }
                    )
                    .join("")
            }
        `;
    }

    /* =====================================
       AGREGAR MEDICAMENTO TEMPORAL
    ====================================== */

    document.getElementById(
        "addTemporaryMedicationButton"
    ).addEventListener(
        "click",
        () => {

            const select =
                document.getElementById(
                    "recipeMedication"
                );

            const idMedicamento =
                Number(
                    select.value
                );

            const dosis =
                document.getElementById(
                    "recipeDose"
                )
                .value
                .trim();

            const frecuencia =
                document.getElementById(
                    "recipeFrequency"
                )
                .value
                .trim();

            const duracion =
                document.getElementById(
                    "recipeDuration"
                )
                .value
                .trim();

            const cantidad =
                Number(
                    document.getElementById(
                        "recipeQuantity"
                    ).value
                );

            const message =
                document.getElementById(
                    "recipeFormMessage"
                );

            if (
                !idMedicamento ||
                !dosis ||
                !frecuencia ||
                !cantidad ||
                cantidad <= 0
            ) {

                mostrarMensaje(
                    message,
                    "Selecciona medicamento, dosis, frecuencia y una cantidad válida.",
                    "danger"
                );

                return;
            }

            const medicamento =
                medicamentosActivos.find(
                    item =>
                        item.idMedicamento ===
                            idMedicamento
                );

            if (!medicamento) {

                mostrarMensaje(
                    message,
                    "Medicamento no encontrado.",
                    "danger"
                );

                return;
            }

            const existencia =
                Number(
                    medicamento.existencia ||
                    0
                );

            if (
                cantidad >
                existencia
            ) {

                mostrarMensaje(
                    message,
                    `Existencia insuficiente. Disponible: ${existencia}, solicitado: ${cantidad}.`,
                    "danger"
                );

                return;
            }

            if (
                medicamentosTemporales
                    .some(
                        item =>
                            item.idMedicamento ===
                                idMedicamento
                    )
            ) {

                mostrarMensaje(
                    message,
                    "Este medicamento ya fue agregado a la receta.",
                    "danger"
                );

                return;
            }

            medicamentosTemporales.push({

                idMedicamento:
                    idMedicamento,

                medicamento:
                    medicamento.nombre,

                unidadMedida:
                    medicamento.unidadMedida,

                existencia:
                    existencia,

                dosis:
                    dosis,

                frecuencia:
                    frecuencia,

                duracion:
                    duracion,

                cantidad:
                    cantidad
            });

            ocultarMensaje(
                message
            );

            select.value = "";

            document.getElementById(
                "recipeDose"
            ).value = "";

            document.getElementById(
                "recipeFrequency"
            ).value = "";

            document.getElementById(
                "recipeDuration"
            ).value = "";

            document.getElementById(
                "recipeQuantity"
            ).value = 1;

            renderizarTemporales();
        }
    );

    /* =====================================
       MOSTRAR MEDICAMENTOS TEMPORALES
    ====================================== */

    function renderizarTemporales() {

        const container =
            document.getElementById(
                "temporaryMedicationList"
            );

        if (!medicamentosTemporales.length) {

            container.innerHTML = `

                <div class="recipe-temporary-empty">

                    Todavía no has agregado
                    medicamentos a la receta.

                </div>
            `;

            return;
        }

        container.innerHTML =
            medicamentosTemporales

                .map(
                    (
                        item,
                        index
                    ) => `

                        <div class="temporary-medication-item">

                            <div>

                                <strong>
                                    ${escapeHTML(
                                        item.medicamento
                                    )}
                                </strong>

                                <span>

                                    Dosis:
                                    ${escapeHTML(
                                        item.dosis
                                    )}

                                    · Frecuencia:
                                    ${escapeHTML(
                                        item.frecuencia
                                    )}

                                    ${
                                        item.duracion
                                            ? ` · Duración: ${escapeHTML(
                                                item.duracion
                                            )}`
                                            : ""
                                    }

                                    · Cantidad:
                                    ${item.cantidad}

                                </span>

                            </div>

                            <button
                                type="button"
                                class="remove-temporary-medication"
                                data-index="${index}"
                            >
                                Quitar
                            </button>

                        </div>
                    `
                )
                .join("");

        document
            .querySelectorAll(
                ".remove-temporary-medication"
            )
            .forEach(
                boton => {

                    boton.addEventListener(
                        "click",
                        () => {

                            medicamentosTemporales
                                .splice(
                                    Number(
                                        boton.dataset.index
                                    ),
                                    1
                                );

                            renderizarTemporales();
                        }
                    );
                }
            );
    }

    /* =====================================
       GUARDAR RECETA
    ====================================== */

    document.getElementById(
        "recipeForm"
    ).addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const message =
                document.getElementById(
                    "recipeFormMessage"
                );

            if (
                !medicamentosTemporales.length
            ) {

                mostrarMensaje(
                    message,
                    "Debes agregar al menos un medicamento.",
                    "danger"
                );

                return;
            }

            if (!consultaSeleccionada) {

                mostrarMensaje(
                    message,
                    "No hay una consulta seleccionada.",
                    "danger"
                );

                return;
            }

            const boton =
                document.getElementById(
                    "saveRecipeButton"
                );

            boton.disabled = true;

            boton.textContent =
                "Guardando...";

            try {

                await apiRequest(
                    "/recetas",
                    {
                        method:
                            "POST",

                        body:
                            JSON.stringify({

                                idConsulta:
                                    consultaSeleccionada
                                        .idConsulta,

                                indicacionesGenerales:
                                    document
                                        .getElementById(
                                            "recipeInstructions"
                                        )
                                        .value
                                        .trim(),

                                medicamentos:
                                    medicamentosTemporales
                                        .map(
                                            item => ({

                                                idMedicamento:
                                                    item.idMedicamento,

                                                dosis:
                                                    item.dosis,

                                                frecuencia:
                                                    item.frecuencia,

                                                duracion:
                                                    item.duracion,

                                                cantidad:
                                                    item.cantidad
                                            })
                                        )
                            })
                    }
                );

                medicamentosTemporales = [];

                cerrarModal(
                    recipeModal
                );

                await refrescarMedicamentos();

                await cargarRecetasConsulta();

            } catch (error) {

                mostrarMensaje(
                    message,
                    error.message,
                    "danger"
                );

            } finally {

                boton.disabled = false;

                boton.textContent =
                    "Guardar receta";
            }
        }
    );

    /* =====================================
       AGREGAR A RECETA EXISTENTE
    ====================================== */

    async function abrirAgregarMedicamento(
        idReceta
    ) {

        recetaSeleccionadaId =
            idReceta;

        document.getElementById(
            "addMedicationForm"
        ).reset();

        document.getElementById(
            "existingRecipeQuantity"
        ).value = 1;

        ocultarMensaje(
            document.getElementById(
                "addMedicationMessage"
            )
        );

        try {

            await refrescarMedicamentos();

            llenarSelectMedicamentos(
                document.getElementById(
                    "existingRecipeMedication"
                )
            );

            abrirModal(
                addMedicationModal
            );

        } catch (error) {

            window.alert(
                error.message
            );
        }
    }

    /* =====================================
       GUARDAR MEDICAMENTO EN RECETA EXISTENTE
    ====================================== */

    document.getElementById(
        "addMedicationForm"
    ).addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const boton =
                document.getElementById(
                    "saveAddedMedicationButton"
                );

            const message =
                document.getElementById(
                    "addMedicationMessage"
                );

            const idMedicamento =
                Number(
                    document
                        .getElementById(
                            "existingRecipeMedication"
                        )
                        .value
                );

            const cantidad =
                Number(
                    document
                        .getElementById(
                            "existingRecipeQuantity"
                        )
                        .value
                );

            if (
                !idMedicamento ||
                !cantidad ||
                cantidad <= 0
            ) {

                mostrarMensaje(
                    message,
                    "Selecciona un medicamento y una cantidad válida.",
                    "danger"
                );

                return;
            }

            const medicamento =
                medicamentosActivos.find(
                    item =>
                        item.idMedicamento ===
                            idMedicamento
                );

            if (medicamento) {

                const existencia =
                    Number(
                        medicamento.existencia ||
                        0
                    );

                if (
                    cantidad >
                    existencia
                ) {

                    mostrarMensaje(
                        message,
                        `Existencia insuficiente. Disponible: ${existencia}, solicitado: ${cantidad}.`,
                        "danger"
                    );

                    return;
                }
            }

            boton.disabled = true;

            boton.textContent =
                "Agregando...";

            try {

                await apiRequest(
                    `/recetas/${recetaSeleccionadaId}/medicamentos`,
                    {
                        method:
                            "POST",

                        body:
                            JSON.stringify({

                                idMedicamento:
                                    idMedicamento,

                                dosis:
                                    document
                                        .getElementById(
                                            "existingRecipeDose"
                                        )
                                        .value
                                        .trim(),

                                frecuencia:
                                    document
                                        .getElementById(
                                            "existingRecipeFrequency"
                                        )
                                        .value
                                        .trim(),

                                duracion:
                                    document
                                        .getElementById(
                                            "existingRecipeDuration"
                                        )
                                        .value
                                        .trim(),

                                cantidad:
                                    cantidad
                            })
                    }
                );

                cerrarModal(
                    addMedicationModal
                );

                await refrescarMedicamentos();

                await cargarRecetasConsulta();

            } catch (error) {

                mostrarMensaje(
                    message,
                    error.message,
                    "danger"
                );

            } finally {

                boton.disabled = false;

                boton.textContent =
                    "Agregar medicamento";
            }
        }
    );

    /* =====================================
       QUITAR MEDICAMENTO
    ====================================== */

    async function quitarMedicamento(
        idReceta,
        idDetalle
    ) {

        const confirmar =
            window.confirm(
                "¿Quitar este medicamento de la receta?\n\nLa cantidad será devuelta al inventario."
            );

        if (!confirmar) {

            return;
        }

        try {

            await apiRequest(
                `/recetas/${idReceta}/medicamentos/${idDetalle}`,
                {
                    method:
                        "DELETE"
                }
            );

            await refrescarMedicamentos();

            await cargarRecetasConsulta();

        } catch (error) {

            window.alert(
                error.message
            );
        }
    }

    /* =====================================
       ELIMINAR RECETA
    ====================================== */

    async function eliminarReceta(
        idReceta
    ) {

        const confirmar =
            window.confirm(

                "¿Eliminar definitivamente esta receta?\n\n"
                +
                "Todos los medicamentos de la receta serán eliminados "
                +
                "y sus cantidades regresarán al inventario.\n\n"
                +
                "La consulta permanecerá registrada."
            );

        if (!confirmar) {

            return;
        }

        try {

            await apiRequest(
                `/recetas/${idReceta}`,
                {
                    method:
                        "DELETE"
                }
            );

            await refrescarMedicamentos();

            await cargarRecetasConsulta();

        } catch (error) {

            window.alert(
                error.message
            );
        }
    }

    /* =====================================
       ELIMINAR CONSULTA
    ====================================== */

    document.getElementById(
        "deleteConsultationButton"
    ).addEventListener(
        "click",
        async () => {

            if (!consultaSeleccionada) {

                return;
            }

            const confirmar =
                window.confirm(

                    "¿Eliminar definitivamente esta consulta?\n\n"
                    +
                    "También se eliminarán sus recetas.\n\n"
                    +
                    "Las cantidades utilizadas serán devueltas al inventario.\n\n"
                    +
                    "Esta acción no se puede deshacer."
                );

            if (!confirmar) {

                return;
            }

            try {

                await apiRequest(
                    `/consultas/${consultaSeleccionada.idConsulta}`,
                    {
                        method:
                            "DELETE"
                    }
                );

                consultaSeleccionada = null;

                cerrarModal(
                    detailModal
                );

                await cargarTodo();

            } catch (error) {

                mostrarMensaje(
                    document.getElementById(
                        "consultationDetailMessage"
                    ),
                    error.message,
                    "danger"
                );
            }
        }
    );

    /* =====================================
       BUSCADOR
    ====================================== */

    searchInput.addEventListener(
        "input",
        () => {

            mostrarConsultas(
                aplicarFiltro()
            );
        }
    );

    function aplicarFiltro() {

        const texto =
            searchInput
                .value
                .trim()
                .toLowerCase();

        if (!texto) {

            return consultas;
        }

        return consultas.filter(
            consulta => {

                const codigoConsulta =
                    `con-${String(
                        consulta.idConsulta
                    ).padStart(
                        6,
                        "0"
                    )}`;

                const contenido = `

                    ${codigoConsulta}
                    ${consulta.idConsulta || ""}
                    ${consulta.codigoCita || ""}
                    ${consulta.paciente || ""}
                    ${consulta.medico || ""}
                    ${consulta.diagnostico || ""}
                    ${consulta.observaciones || ""}

                `.toLowerCase();

                return contenido.includes(
                    texto
                );
            }
        );
    }

    /* =====================================
       RESUMEN
    ====================================== */

    function actualizarResumen() {

        document.getElementById(
            "totalConsultations"
        ).textContent =
            consultas.length;

        const hoy =
            obtenerFechaActual();

        document.getElementById(
            "todayConsultations"
        ).textContent =
            consultas.filter(
                consulta => {

                    if (
                        !consulta.fechaConsulta
                    ) {

                        return false;
                    }

                    return String(
                        consulta.fechaConsulta
                    )
                    .substring(
                        0,
                        10
                    ) === hoy;
                }
            ).length;

        document.getElementById(
            "availableAppointments"
        ).textContent =
            citasDisponibles()
                .length;
    }

    /* =====================================
       CIERRES DE MODALES
    ====================================== */

    registrarCierre(
        consultationModal,
        "closeConsultationModal",
        "cancelConsultationButton"
    );

    registrarCierre(
        detailModal,
        "closeConsultationDetailModal",
        "closeConsultationDetailButton"
    );

    registrarCierre(
        recipeModal,
        "closeRecipeModal",
        "cancelRecipeButton"
    );

    registrarCierre(
        addMedicationModal,
        "closeAddMedicationModal",
        "cancelAddMedicationButton"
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

            const modales =
                document.querySelectorAll(
                    ".custom-modal.show"
                );

            if (
                modales.length >
                0
            ) {

                cerrarModal(
                    modales[
                        modales.length - 1
                    ]
                );
            }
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

        elemento.textContent = "";

        elemento.className =
            "alert d-none";
    }

    /* =====================================
       UTILIDADES
    ====================================== */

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

        return partes.length === 3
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
            : "—";
    }

    function formatearFechaHora(
        valor
    ) {

        if (!valor) {

            return "—";
        }

        const partes =
            String(
                valor
            ).split(
                "T"
            );

        return `${formatearFecha(
            partes[0]
        )} ${formatearHora(
            partes[1] || ""
        )}`;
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

    cargarTodo();
}