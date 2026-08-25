console.log(
    "MediCare: módulo de Reportes iniciado."
);

/* =========================================
   SESIÓN
========================================= */

const usuarioGuardado =
    sessionStorage.getItem(
        "usuario"
    );

if (!usuarioGuardado) {

    window.location.href =
        "index.html";

} else {

    iniciarReportes();
}

/* =========================================
   INICIO
========================================= */

function iniciarReportes() {

    const usuario =
        JSON.parse(
            usuarioGuardado
        );

    if (
        usuario.rol !==
            "ADMINISTRADOR"
        &&
        usuario.rol !==
            "RECEPCIONISTA"
    ) {

        window.location.href =
            "dashboard.html";

        return;
    }

    let medicamentosReporte = [];
    let consultasReporte = [];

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
       TABS
    ====================================== */

    const medicationsTab =
        document.getElementById(
            "medicationsReportTab"
        );

    const consultationsTab =
        document.getElementById(
            "consultationsReportTab"
        );

    const medicationsPanel =
        document.getElementById(
            "medicationsReportPanel"
        );

    const consultationsPanel =
        document.getElementById(
            "consultationsReportPanel"
        );

    medicationsTab.addEventListener(
        "click",
        () => {

            medicationsTab.classList.add(
                "active"
            );

            consultationsTab.classList.remove(
                "active"
            );

            medicationsPanel.classList.add(
                "active"
            );

            consultationsPanel.classList.remove(
                "active"
            );
        }
    );

    consultationsTab.addEventListener(
        "click",
        () => {

            consultationsTab.classList.add(
                "active"
            );

            medicationsTab.classList.remove(
                "active"
            );

            consultationsPanel.classList.add(
                "active"
            );

            medicationsPanel.classList.remove(
                "active"
            );
        }
    );

    /* =====================================
       MEDICAMENTOS
    ====================================== */

    async function cargarMedicamentos() {

        const params =
            new URLSearchParams();

        const medicamento =
            document
                .getElementById(
                    "reportMedication"
                )
                .value
                .trim();

        const paciente =
            document
                .getElementById(
                    "reportMedicationPatient"
                )
                .value
                .trim();

        const desde =
            document.getElementById(
                "reportDateFrom"
            ).value;

        const hasta =
            document.getElementById(
                "reportDateTo"
            ).value;

        if (medicamento) {

            params.append(
                "medicamento",
                medicamento
            );
        }

        if (paciente) {

            params.append(
                "paciente",
                paciente
            );
        }

        if (desde) {

            params.append(
                "desde",
                desde
            );
        }

        if (hasta) {

            params.append(
                "hasta",
                hasta
            );
        }

        const body =
            document.getElementById(
                "medicationsReportBody"
            );

        body.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="report-loading-cell"
                >
                    Generando reporte...
                </td>

            </tr>
        `;

        try {

            const query =
                params.toString();

            medicamentosReporte =
                await apiRequest(
                    `/reportes/medicamentos-recetados${
                        query
                            ? `?${query}`
                            : ""
                    }`
                );

            renderizarMedicamentos();

        } catch (error) {

            body.innerHTML = `

                <tr>

                    <td colspan="8">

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

    function renderizarMedicamentos() {

        const body =
            document.getElementById(
                "medicationsReportBody"
            );

        document.getElementById(
            "medicationReportCount"
        ).textContent =
            medicamentosReporte.length;

        const cantidadTotal =
            medicamentosReporte.reduce(
                (
                    total,
                    item
                ) =>
                    total
                    +
                    Number(
                        item.cantidad ||
                        0
                    ),
                0
            );

        document.getElementById(
            "medicationQuantityTotal"
        ).textContent =
            cantidadTotal;

        const pacientes =
            new Set(
                medicamentosReporte.map(
                    item =>
                        item.paciente
                )
            );

        document.getElementById(
            "medicationPatientTotal"
        ).textContent =
            pacientes.size;

        actualizarFechaGeneracion(
            "medicationsGeneratedAt"
        );

        if (
            !medicamentosReporte.length
        ) {

            body.innerHTML = `

                <tr>

                    <td
                        colspan="8"
                        class="report-loading-cell"
                    >
                        No se encontraron medicamentos
                        con los filtros seleccionados.
                    </td>

                </tr>
            `;

            return;
        }

        body.innerHTML =
            medicamentosReporte
                .map(
                    item => `

                        <tr>

                            <td>

                                <strong>

                                    ${escapeHTML(
                                        item.medicamento
                                    )}

                                </strong>

                                <div class="report-table-secondary">

                                    ${escapeHTML(
                                        item.unidadMedida ||
                                        ""
                                    )}

                                </div>

                            </td>

                            <td>

                                ${escapeHTML(
                                    item.paciente
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    item.medico
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    item.dosis ||
                                    "—"
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    item.frecuencia ||
                                    "—"
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    item.duracion ||
                                    "—"
                                )}

                            </td>

                            <td>

                                <strong>

                                    ${item.cantidad ?? 1}

                                </strong>

                            </td>

                            <td>

                                ${formatearFechaHora(
                                    item.fechaReceta
                                )}

                            </td>

                        </tr>
                    `
                )
                .join("");
    }

    document.getElementById(
        "applyMedicationFiltersButton"
    ).addEventListener(
        "click",
        cargarMedicamentos
    );

    document.getElementById(
        "clearMedicationFiltersButton"
    ).addEventListener(
        "click",
        async () => {

            document.getElementById(
                "reportMedication"
            ).value = "";

            document.getElementById(
                "reportMedicationPatient"
            ).value = "";

            document.getElementById(
                "reportDateFrom"
            ).value = "";

            document.getElementById(
                "reportDateTo"
            ).value = "";

            await cargarMedicamentos();
        }
    );

    /* =====================================
       CONSULTAS
    ====================================== */

    async function cargarConsultas() {

        const params =
            new URLSearchParams();

        const idConsulta =
            document
                .getElementById(
                    "reportConsultationId"
                )
                .value;

        const paciente =
            document
                .getElementById(
                    "reportConsultationPatient"
                )
                .value
                .trim();

        if (idConsulta) {

            params.append(
                "idConsulta",
                idConsulta
            );
        }

        if (paciente) {

            params.append(
                "paciente",
                paciente
            );
        }

        const container =
            document.getElementById(
                "consultationsReportContainer"
            );

        container.innerHTML = `

            <div class="report-empty-state">
                Generando reporte...
            </div>
        `;

        try {

            const query =
                params.toString();

            consultasReporte =
                await apiRequest(
                    `/reportes/consultas${
                        query
                            ? `?${query}`
                            : ""
                    }`
                );

            renderizarConsultas();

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

    function renderizarConsultas() {

        const container =
            document.getElementById(
                "consultationsReportContainer"
            );

        document.getElementById(
            "consultationReportCount"
        ).textContent =
            consultasReporte.length;

        const totalMedicamentos =
            consultasReporte.reduce(
                (
                    total,
                    consulta
                ) =>
                    total
                    +
                    (
                        consulta
                            .medicamentos
                            ?.length ||
                        0
                    ),
                0
            );

        document.getElementById(
            "consultationMedicationTotal"
        ).textContent =
            totalMedicamentos;

        actualizarFechaGeneracion(
            "consultationsGeneratedAt"
        );

        if (!consultasReporte.length) {

            container.innerHTML = `

                <div class="report-empty-state">

                    <strong>
                        Sin resultados
                    </strong>

                    <span>
                        No existen consultas que coincidan
                        con los filtros seleccionados.
                    </span>

                </div>
            `;

            return;
        }

        container.innerHTML =
            consultasReporte
                .map(
                    consulta => `

                        <article class="report-consultation-card">

                            <div class="report-consultation-header">

                                <div>

                                    <span class="section-label">
                                        CONSULTA MÉDICA
                                    </span>

                                    <h3>

                                        ${escapeHTML(
                                            consulta.codigoConsulta
                                        )}

                                    </h3>

                                    <span>

                                        ${escapeHTML(
                                            consulta.codigoCita
                                        )}

                                    </span>

                                </div>

                                <div class="report-consultation-date">

                                    <span>
                                        Fecha de atención
                                    </span>

                                    <strong>

                                        ${formatearFechaHora(
                                            consulta.fechaConsulta
                                        )}

                                    </strong>

                                </div>

                            </div>

                            <div class="report-patient-doctor-grid">

                                <div>

                                    <span>
                                        Paciente
                                    </span>

                                    <strong>

                                        ${escapeHTML(
                                            consulta.paciente
                                        )}

                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Médico
                                    </span>

                                    <strong>

                                        ${escapeHTML(
                                            consulta.medico
                                        )}

                                    </strong>

                                    <small>

                                        ${escapeHTML(
                                            consulta.especialidad ||
                                            ""
                                        )}

                                    </small>

                                </div>

                                <div>

                                    <span>
                                        Clínica
                                    </span>

                                    <strong>

                                        ${
                                            consulta.clinica
                                                ? escapeHTML(
                                                    consulta.clinica
                                                )
                                                : "Sin clínica registrada"
                                        }

                                    </strong>

                                    <small>

                                        ${
                                            consulta.direccionClinica
                                                ? escapeHTML(
                                                    consulta.direccionClinica
                                                )
                                                : ""
                                        }

                                    </small>

                                </div>

                                <div>

                                    <span>
                                        Cita
                                    </span>

                                    <strong>

                                        ${formatearFecha(
                                            consulta.fechaCita
                                        )}

                                        ·

                                        ${formatearHora(
                                            consulta.horaCita
                                        )}

                                    </strong>

                                </div>

                            </div>

                            <div class="report-clinical-grid">

                                <div class="report-clinical-box">

                                    <span>
                                        Diagnóstico
                                    </span>

                                    <p>

                                        ${escapeHTML(
                                            consulta.diagnostico ||
                                            "Sin diagnóstico registrado."
                                        )}

                                    </p>

                                </div>

                                <div class="report-clinical-box">

                                    <span>
                                        Observaciones
                                    </span>

                                    <p>

                                        ${
                                            consulta.observaciones
                                                ? escapeHTML(
                                                    consulta.observaciones
                                                )
                                                : "Sin observaciones registradas."
                                        }

                                    </p>

                                </div>

                            </div>

                            <div class="report-prescription-section">

                                <span class="section-label">
                                    MEDICAMENTOS RECETADOS
                                </span>

                                ${
                                    consulta.medicamentos &&
                                    consulta.medicamentos.length
                                        ? crearMedicamentosConsulta(
                                            consulta.medicamentos
                                        )
                                        : `

                                            <div class="report-no-medication">

                                                Esta consulta no tiene
                                                medicamentos registrados.

                                            </div>
                                        `
                                }

                            </div>

                        </article>
                    `
                )
                .join("");
    }

    function crearMedicamentosConsulta(
        medicamentos
    ) {

        return `

            <div class="report-medication-list">

                ${
                    medicamentos
                        .map(
                            medicamento => `

                                <div class="report-medication-item">

                                    <div>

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
                                                medicamento.unidadMedida ||
                                                ""
                                            )}

                                        </small>

                                    </div>

                                    <div>

                                        <span>
                                            Dosis
                                        </span>

                                        <strong>

                                            ${escapeHTML(
                                                medicamento.dosis ||
                                                "—"
                                            )}

                                        </strong>

                                    </div>

                                    <div>

                                        <span>
                                            Frecuencia
                                        </span>

                                        <strong>

                                            ${escapeHTML(
                                                medicamento.frecuencia ||
                                                "—"
                                            )}

                                        </strong>

                                    </div>

                                    <div>

                                        <span>
                                            Duración
                                        </span>

                                        <strong>

                                            ${escapeHTML(
                                                medicamento.duracion ||
                                                "—"
                                            )}

                                        </strong>

                                    </div>

                                    <div>

                                        <span>
                                            Cantidad
                                        </span>

                                        <strong>

                                            ${medicamento.cantidad ?? 1}

                                        </strong>

                                    </div>

                                </div>
                            `
                        )
                        .join("")
                }

            </div>
        `;
    }

    document.getElementById(
        "applyConsultationFiltersButton"
    ).addEventListener(
        "click",
        cargarConsultas
    );

    document.getElementById(
        "clearConsultationFiltersButton"
    ).addEventListener(
        "click",
        async () => {

            document.getElementById(
                "reportConsultationId"
            ).value = "";

            document.getElementById(
                "reportConsultationPatient"
            ).value = "";

            await cargarConsultas();
        }
    );

    /* =====================================
       IMPRIMIR MEDICAMENTOS
    ====================================== */

    document.getElementById(
        "printMedicationsReportButton"
    ).addEventListener(
        "click",
        () => {

            actualizarFechaGeneracion(
                "medicationsGeneratedAt"
            );

            document.body.classList.add(
                "printing-medications-report"
            );

            window.print();
        }
    );

    /* =====================================
       IMPRIMIR CONSULTAS
    ====================================== */

    document.getElementById(
        "printConsultationsReportButton"
    ).addEventListener(
        "click",
        () => {

            actualizarFechaGeneracion(
                "consultationsGeneratedAt"
            );

            document.body.classList.add(
                "printing-consultations-report"
            );

            window.print();
        }
    );

    window.addEventListener(
        "afterprint",
        () => {

            document.body.classList.remove(
                "printing-medications-report"
            );

            document.body.classList.remove(
                "printing-consultations-report"
            );
        }
    );

    /* =====================================
       FECHA GENERACIÓN
    ====================================== */

    function actualizarFechaGeneracion(
        id
    ) {

        const elemento =
            document.getElementById(
                id
            );

        if (!elemento) {

            return;
        }

        elemento.textContent =
            `Generado: ${
                new Date().toLocaleString(
                    "es-GT"
                )
            }`;
    }

    /* =====================================
       FORMATOS
    ====================================== */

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

        if (partes.length !== 3) {

            return fecha;
        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function formatearHora(
        hora
    ) {

        if (!hora) {

            return "—";
        }

        return String(
            hora
        ).substring(
            0,
            5
        );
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
            partes[1] ||
            ""
        )}`;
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

    function escapeHTML(
        texto
    ) {

        if (
            texto === null
            ||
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

    actualizarFechaGeneracion(
        "medicationsGeneratedAt"
    );

    actualizarFechaGeneracion(
        "consultationsGeneratedAt"
    );

    cargarMedicamentos();

    cargarConsultas();
}