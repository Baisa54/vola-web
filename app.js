(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Datos del sitio
     ------------------------------------------------------------------------ */
  const ROLE_META = {
    visitor: {
      key: "visitor",
      label: "Visitante",
      shortLabel: "Visitante",
      userName: "Sin sesión",
      userEmail: "",
      rank: 0
    },
    usuario: {
      key: "usuario",
      label: "Usuario",
      shortLabel: "Usuario",
      userName: "Camila Ruiz",
      userEmail: "camila.ruiz@correo.com",
      rank: 1
    },
    socio: {
      key: "socio",
      label: "Alumno / Socio",
      shortLabel: "Socio",
      userName: "Lucas Fernández",
      userEmail: "lucas.fernandez@correo.com",
      rank: 2
    },
    instructor: {
      key: "instructor",
      label: "Instructor / Colaborador",
      shortLabel: "Instructor",
      userName: "Martín Gómez",
      userEmail: "martin.gomez@correo.com",
      rank: 3
    },
    admin: {
      key: "admin",
      label: "Administrador",
      shortLabel: "Admin",
      userName: "Pely",
      userEmail: "admin@vola-adma.com.ar",
      rank: 4
    }
  };

  const state = {
    role: "visitor",
    loggedInUser: null,
    autoSwitchFromMap: true,
    showStore: true,
    activeContentId: null,
    openFaqIndex: 0,
    newsOffset: 0,
    manualFilter: { query: "", category: "all" },
    userFilter: { query: "", role: "all", status: "all" },
    userInquiryFilter: { query: "", status: "all" },
    activeReplyInquiryId: null,
    siteParams: {
      predio: "Predio Sub-Comisión Paramotor & Paratrike A.D.M.A.",
      ciudad: "Provincia de Buenos Aires, Argentina",
      whatsapp: "+54 9 11 0000-0000",
      email: "info@vola-adma.com.ar",
      instagram: "@vola.paramotor",
      youtube: "youtube.com/@vola-adma",
      footerNote: "Escuela Argentina de Paramotor VOLÁ · Sub-Comisión Paramotor & Paratrike A.D.M.A."
    },
    fieldOpen: {
      isOpen: true,
      note: "Predio disponible para actividad.",
      updatedAt: "22/12/2026 08:15 hs"
    },
    forecast: [
      { day: "Hoy · Mar 22", wind: "12 km/h SSE", gusts: "18 km/h", sky: "Algo nublado", temp: "24 °C", apt: "Apto" },
      { day: "Mié 23", wind: "9 km/h E", gusts: "14 km/h", sky: "Despejado", temp: "26 °C", apt: "Óptimo" },
      { day: "Jue 24", wind: "22 km/h NNE", gusts: "34 km/h", sky: "Parcial nublado", temp: "29 °C", apt: "Precaución" },
      { day: "Vie 25", wind: "11 km/h SE", gusts: "16 km/h", sky: "Despejado", temp: "25 °C", apt: "Apto" }
    ],
    news: [
      {
        id: 1,
        date: "18/12/2026",
        title: "Cierre de temporada 2026 y encuentro de pilotos",
        summary: "Compartimos una jornada de vuelos matinales, repaso de seguridad y reunión de la sub-comisión en el predio."
      },
      {
        id: 2,
        date: "05/12/2026",
        title: "Nueva tanda de vuelos bautismo para enero",
        summary: "Abrimos reservas de consulta por WhatsApp para los fines de semana de enero según ventana meteorológica."
      },
      {
        id: 3,
        date: "21/11/2026",
        title: "Actualización del protocolo de uso del cajón de vuelo",
        summary: "Ya está disponible en el sector privado la versión revisada del circuito de tránsito y prioridades de despegue."
      },
      {
        id: 4,
        date: "12/11/2026",
        title: "Jornada de chequeo de equipos y mangas de viento",
        summary: "Este domingo revisamos mangas de viento, señalización de pista y recomendaciones pre-vuelo junto a los socios."
      },
      {
        id: 5,
        date: "02/11/2026",
        title: "Inscripciones abiertas para el Curso Inicial de verano",
        summary: "Sumamos cupos para aspirantes sin experiencia previa con equipo de escuela durante las primeras prácticas."
      }
    ],
    faqs: [
      {
        q: "¿Hay edad o peso mínimo/máximo para un vuelo bautismo?",
        a: "Pueden volar personas desde 14 años (menores con autorización) y hasta aproximadamente 105 kg según condiciones de viento del día."
      },
      {
        q: "¿Qué ropa y calzado conviene llevar?",
        a: "Calzado cerrado tipo zapatilla de trekking o deportiva, pantalón largo cómodo, abrigo liviano cortaviento y anteojos de sol."
      },
      {
        q: "¿Qué pasa si el clima no acompaña el día reservado?",
        a: "La seguridad es prioridad. Si el viento o las ráfagas superan el límite seguro, el vuelo se reprograma sin costo para la próxima ventana apta."
      },
      {
        q: "¿Cómo funcionan los pagos de cursos o vuelos?",
        a: "La web nunca pide ni guarda datos de tarjetas. Todo se coordina por WhatsApp / transferencia o mediante un link externo oficial de Mercado Pago."
      },
      {
        q: "¿Cómo consigo acceso al Sector Socios y Alumnos?",
        a: "Podés registrarte desde «Registrarse» para crear tu cuenta con rol Usuario. Una vez asociado o inscripto en el curso, Administración cambia tu rol a Alumno / Socio para habilitar el material interno."
      }
    ],
    products: [
      { id: 1, name: "Remera técnica VOLÁ", category: "Indumentaria", price: "$ 28.000 ARS", note: "Talles S a XXL · Stock a confirmar" },
      { id: 2, name: "Gorra bordada ADMA Paramotor", category: "Indumentaria", price: "$ 16.500 ARS", note: "Color negro/gris · Ajuste trasero" },
      { id: 3, name: "Casco de vuelo con intercom", category: "Equipamiento", price: "Consultar USD", note: "A pedido con asesoramiento del instructor" },
      { id: 4, name: "Vela iniciación usada revisada", category: "Equipamiento", price: "Consultar USD", note: "Incluye chequeo de porosidad y líneas" }
    ],
    announcements: [
      {
        id: 1,
        date: "20/12/2026",
        tag: "Reunión",
        title: "Reunión mensual de la Sub-Comisión — Sábado 27/12",
        body: "Nos juntamos 10:00 hs en el quincho del predio para revisar el calendario de enero, mantenimiento de mangas de viento y estado de la pista."
      },
      {
        id: 2,
        date: "14/12/2026",
        tag: "Operación",
        title: "Recordatorio de canal radial y reporte de tráfico",
        body: "Todos los pilotos en el aire deben mantener escucha en la frecuencia acordada y respetar la zona de despegue de alumnos."
      },
      {
        id: 3,
        date: "01/12/2026",
        tag: "Cuotas",
        title: "Actualización de cuota social primer trimestre 2027",
        body: "Los socios recibirán el detalle administrativo por los canales internos; ante dudas escribir a Secretaría o desde el formulario."
      }
    ],
    manuals: [
      { id: 1, title: "Manual del Aspirante Inicial — Módulo 1 (Teoría)", category: "PDF / Manual", updated: "12/11/2026", size: "4.2 MB" },
      { id: 2, title: "Instructivo de inflado invertido con viento medio", category: "Instructivo", updated: "03/12/2026", size: "1.8 MB" },
      { id: 3, title: "Checklist pre-vuelo motor 2T y arnés", category: "Instructivo", updated: "19/10/2026", size: "620 KB" },
      { id: 4, title: "Video oculto: Procedimiento de aproximación estándar", category: "Video oculto YouTube", updated: "08/12/2026", size: "08:14 min" },
      { id: 5, title: "Guía básica de meteorología aplicada al paramotor", category: "PDF / Manual", updated: "25/09/2026", size: "5.7 MB" },
      { id: 6, title: "Video oculto: Armado seguro y chequeo de hélice", category: "Video oculto YouTube", updated: "15/11/2026", size: "06:40 min" }
    ],
    regulations: [
      { id: 1, code: "REG-01", title: "Reglamento interno de convivencia y seguridad en pista", updated: "10/2026", format: "PDF (1.1 MB)" },
      { id: 2, code: "REG-02", title: "Delimitación oficial del cajón de vuelo y zonas restringidas", updated: "11/2026", format: "PDF (2.4 MB)" },
      { id: 3, code: "FRM-01", title: "Planilla de solicitud de ingreso / renovación de socio", updated: "08/2026", format: "PDF (340 KB)" },
      { id: 4, code: "FRM-02", title: "Autorización de vuelo bautismo para menores de edad", updated: "08/2026", format: "PDF (290 KB)" }
    ],
    users: [
      { id: 1, name: "Pely", email: "admin@vola-adma.com.ar", role: "admin", status: "Activo", joined: "01/03/2024" },
      { id: 2, name: "Martín Gómez", email: "martin.gomez@correo.com", role: "instructor", status: "Activo", joined: "15/04/2024" },
      { id: 3, name: "Lucas Fernández", email: "lucas.fernandez@correo.com", role: "socio", status: "Activo", joined: "20/08/2025" },
      { id: 4, name: "Sofía Morales", email: "sofia.morales@correo.com", role: "usuario", status: "Pendiente", joined: "19/12/2026" },
      { id: 5, name: "Diego Herrera", email: "diego.herrera@correo.com", role: "socio", status: "Activo", joined: "09/01/2025" },
      { id: 6, name: "Camila Ruiz", email: "camila.ruiz@correo.com", role: "usuario", status: "Activo", joined: "21/12/2026" },
      { id: 7, name: "Raúl Paredes", email: "raul.paredes@correo.com", role: "socio", status: "Suspendido", joined: "12/06/2023" }
    ],
    contentBlocks: [
      { id: "inicio", section: "Inicio", title: "Cartelera de novedades, presentación, quiénes somos y ubicación", updated: "22/12/2026", status: "Publicado", body: "Página principal unificada con cartelera de novedades arriba, historia, autoridades, instructores y ubicación del predio." },
      { id: "cursos", section: "Vuelos y Cursos", title: "Requisitos y temarios de piloto", updated: "05/12/2026", status: "Publicado", body: "Detalle de vuelos bautismo, curso inicial, adaptación y pasos para asociarse." },
      { id: "faq", section: "FAQ y Contacto", title: "Preguntas frecuentes", updated: "01/12/2026", status: "Publicado", body: "Respuestas sobre edad, peso, indumentaria, reprogramación y pagos externos." },
      { id: "tienda", section: "Tienda", title: "Catálogo opcional de equipamiento", updated: "15/11/2026", status: "Opcional", body: "Muestra productos sin carrito ni tarjeta; deriva a WhatsApp o link externo." }
    ],
    inquiries: [
      {
        id: 1,
        date: "21/12/2026 17:40",
        name: "Camila Ruiz",
        contact: "camila.r@correo.com / 11-5555-0102",
        subject: "Vuelo bautismo",
        message: "Hola, quería consultar disponibilidad para un vuelo bautismo el primer finde de enero.",
        status: "Pendiente"
      },
      {
        id: 2,
        date: "19/12/2026 11:20",
        name: "Federico Acosta",
        contact: "11-4444-8821",
        subject: "Curso de piloto inicial",
        message: "Tengo 28 años y quisiera saber duración del curso y si incluyen el equipo durante la práctica.",
        status: "Respondida"
      }
    ],
    userInquiries: [
      {
        id: 101,
        date: "22/12/2026 09:30 hs",
        userName: "Camila Ruiz",
        userEmail: "camila.ruiz@correo.com",
        userRole: "usuario",
        subject: "Solicitud de rol Alumno / Socio",
        message: "Hola, ya me registré y me gustaría iniciar el alta como alumna para acceder a los manuales.",
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      },
      {
        id: 102,
        date: "20/12/2026 18:45 hs",
        userName: "Camila Ruiz",
        userEmail: "camila.ruiz@correo.com",
        userRole: "usuario",
        subject: "Curso de piloto inicial",
        message: "¿Qué días suelen dictar las charlas informativas en el predio?",
        status: "Respondida",
        reply: "Hola Camila, los sábados a las 9:00 hs hacemos charlas informativas en el predio. Te esperamos.",
        repliedAt: "21/12/2026 15:10 hs"
      },
      {
        id: 103,
        date: "21/12/2026 12:15 hs",
        userName: "Lucas Fernández",
        userEmail: "lucas.fernandez@correo.com",
        userRole: "socio",
        subject: "Cuotas / Administración",
        message: "Quería confirmar si se registró la transferencia de la cuota de diciembre.",
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      }
    ],
    metrics: {
      visitsMonth: 1240,
      visitsPrevMonth: 980,
      dbUsedMb: 42,
      dbLimitMb: 500,
      storageUsedMb: 185,
      storageLimitMb: 1024,
      bandwidthUsedGb: 0.9,
      bandwidthLimitGb: 5,
      lastHeartbeat: "Hace 2 horas (sin riesgo de pausa por inactividad de 7 días)"
    }
  };

  /* ------------------------------------------------------------------------
     Sub-navigation Definitions
     ------------------------------------------------------------------------ */
  const SUBNAVS = {
    vuelos: [
      { route: "#/vuelos/bautismo", label: "Vuelos bautismo" },
      { route: "#/vuelos/cursos", label: "Curso de piloto (inicial / adaptación)" },
      { route: "#/vuelos/asociarse", label: "Cómo asociarse" }
    ],
    usuario: [
      { route: "#/cuenta", label: "Mi cuenta" },
      { route: "#/cuenta/consultas", label: "Mis consultas" }
    ],
    socios: [
      { route: "#/socios/comunicados", label: "Comunicados internos" },
      { route: "#/socios/manuales", label: "Manuales e instructivos" },
      { route: "#/socios/reglamentos", label: "Reglamentos y documentos" },
      { route: "#/socios/cuenta", label: "Mi cuenta" }
    ],
    instructor: [
      { route: "#/instructor/novedades", label: "Cargar novedades" },
      { route: "#/instructor/clima", label: "Actualizar clima y campo" },
      { route: "#/instructor/manuales", label: "Subir manuales y avisos" }
    ],
    admin: [
      { route: "#/admin/usuarios", label: "Usuarios y roles" },
      { route: "#/admin/contenido", label: "Gestión de contenido" },
      { route: "#/admin/consultas", label: "Consultas recibidas" },
      { route: "#/admin/consultas-usuarios", label: "Consultas de usuarios" },
      { route: "#/admin/metricas", label: "Métricas y uso del hosting" },
      { route: "#/admin/parametros", label: "Parámetros generales" }
    ]
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function roleHasAccess(requiredRole) {
    if (!requiredRole || requiredRole === "visitor") return true;
    return ROLE_META[state.role].rank >= ROLE_META[requiredRole].rank;
  }

  function roleBadge(level) {
    if (level === "usuario") {
      return '<span class="badge badge--usuario">Usuario</span>';
    }
    if (level === "socio") {
      return '<span class="badge badge--socio">Socios y Alumnos</span>';
    }
    if (level === "instructor") {
      return '<span class="badge badge--instructor">Instructor</span>';
    }
    if (level === "admin") {
      return '<span class="badge badge--admin">Administraci&oacute;n</span>';
    }
    return '<span class="badge badge--public">Acceso p&uacute;blico</span>';
  }

  function getActiveUser() {
    if (state.loggedInUser && state.loggedInUser.role === state.role) {
      return { name: state.loggedInUser.name, email: state.loggedInUser.email };
    }
    const meta = ROLE_META[state.role] || ROLE_META.visitor;
    return { name: meta.userName, email: meta.userEmail };
  }

  function roleDisplayName(roleKey) {
    return ROLE_META[roleKey] ? ROLE_META[roleKey].label : roleKey;
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function formatNow() {
    const d = new Date();
    const pad = function (n) { return String(n).padStart(2, "0"); };
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + " hs";
  }

  function setRole(newRole, silent) {
    if (!ROLE_META[newRole]) return;
    state.role = newRole;
    updateChrome();
    if (!silent) {
      showToast("Vista cambiada a: " + ROLE_META[newRole].label);
    }
  }

  /* ------------------------------------------------------------------------
     Shared Page Fragments
     ------------------------------------------------------------------------ */
  function renderPageHeader(opts) {
    const crumbs = opts.crumbs || [];
    const crumbHtml = crumbs.map(function (c, i) {
      const sep = i > 0 ? '<span aria-hidden="true">/</span>' : "";
      if (c.href && i < crumbs.length - 1) {
        return sep + '<a href="' + c.href + '">' + escapeHtml(c.label) + "</a>";
      }
      return sep + "<span>" + escapeHtml(c.label) + "</span>";
    }).join(" ");

    const levelClass = opts.level && opts.level !== "public" ? " page-header--" + opts.level : "";
    const badgeHtml = opts.level && opts.level !== "public" ? roleBadge(opts.level) : "";
    const subnavHtml = opts.subnavKey ? renderSubnav(opts.subnavKey, opts.route) : "";

    return (
      '<section class="page-header' + levelClass + '">' +
        '<div class="page-header__top">' +
          '<nav class="breadcrumbs" aria-label="Ruta de navegación">' + crumbHtml + "</nav>" +
          badgeHtml +
        "</div>" +
        "<h1>" + escapeHtml(opts.title) + "</h1>" +
        (opts.desc ? '<p class="page-header__desc">' + escapeHtml(opts.desc) + "</p>" : "") +
      "</section>" +
      subnavHtml
    );
  }

  function renderSubnav(key, activeRoute) {
    const items = SUBNAVS[key] || [];
    return (
      '<nav class="subnav" aria-label="Secciones relacionadas">' +
        items.map(function (item) {
          const active = item.route === activeRoute ? " is-active" : "";
          return '<a class="subnav__link' + active + '" href="' + item.route + '">' + escapeHtml(item.label) + "</a>";
        }).join("") +
      "</nav>"
    );
  }

  function renderFieldOpenWidget() {
    const fo = state.fieldOpen;
    const isAdmin = roleHasAccess("admin");
    return (
      '<div class="field-open-wrap">' +
        '<aside class="field-open-card' + (fo.isOpen ? "" : " field-open-card--closed") + '" aria-label="Estado del campo">' +
          '<div class="field-open-card__top">' +
            '<span class="small"><strong>Estado del campo</strong></span>' +
            '<span class="field-open-pill ' + (fo.isOpen ? "field-open-pill--open" : "field-open-pill--closed") + '">' +
              (fo.isOpen ? "ABIERTO" : "CERRADO") +
            "</span>" +
          "</div>" +
          (fo.note ? '<p class="xs muted" style="margin:0;">' + escapeHtml(fo.note) + "</p>" : "") +
          '<div class="xs mono muted">Actualizado: ' + escapeHtml(fo.updatedAt) + "</div>" +
          (isAdmin
            ? '<div class="field-open-card__admin">' +
                '<button type="button" class="btn btn--sm" data-toggle-field-open>' +
                  (fo.isOpen ? "Cerrar campo" : "Abrir campo") +
                "</button>" +
                '<a href="#/admin/parametros" class="xs muted">Editar en Administraci&oacute;n</a>' +
              "</div>"
            : ""
          ) +
        "</aside>" +
      "</div>"
    );
  }

  function renderFieldStatusBanner(includeLink) {
    const fo = state.fieldOpen;
    const mod = fo.isOpen ? "status-banner--habilitado" : "status-banner--suspendido";
    const statusText = fo.isOpen ? "ABIERTO" : "CERRADO";

    return (
      '<div class="status-banner ' + mod + '">' +
        '<div>' +
          '<span class="status-banner__pill">CAMPO: ' + statusText + "</span>" +
          (fo.note ? '<div class="small muted" style="margin-top:0.35rem;">' + escapeHtml(fo.note) + "</div>" : "") +
          '<div class="xs mono muted" style="margin-top:0.2rem;">Actualizado: ' + escapeHtml(fo.updatedAt) + "</div>" +
        "</div>" +
        (includeLink ? '<a class="btn btn--sm" href="#/clima">Ver clima</a>' : "") +
      "</div>"
    );
  }

  function renderAccessGate(requiredRole, title, route) {
    const meta = ROLE_META[requiredRole];
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: title }],
          level: requiredRole,
          title: title,
          desc: "Esta sección requiere iniciar sesión con un perfil habilitado.",
          route: route
        }) +
        '<div class="access-gate">' +
          '<div class="access-gate__icon" aria-hidden="true">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
              '<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
            '</svg>' +
          '</div>' +
          '<h2>Acceso restringido</h2>' +
          '<p class="muted">Esta secci&oacute;n es exclusiva para usuarios habilitados (<strong>' + escapeHtml(meta.label) + '</strong>). Inici&aacute; sesi&oacute;n con tu cuenta para continuar.</p>' +
          '<div class="btn-row" style="justify-content:center;margin-top:1rem;">' +
            '<a href="#/login" class="btn btn--primary">Ingresar</a>' +
            '<a href="#/inicio" class="btn">Volver al inicio</a>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
     Page Renderers (All 21 routes from sitemap_vola.png + #/mapa)
     ------------------------------------------------------------------------ */
  function pageInicio() {
    const perView = 3;
    const totalNews = state.news.length;
    const maxOffset = Math.max(0, totalNews - perView);
    if (state.newsOffset > maxOffset) state.newsOffset = maxOffset;
    if (state.newsOffset < 0) state.newsOffset = 0;
    const visibleNews = state.news.slice(state.newsOffset, state.newsOffset + perView);
    const rangeStart = totalNews === 0 ? 0 : state.newsOffset + 1;
    const rangeEnd = Math.min(totalNews, state.newsOffset + perView);

    return (
      '<div class="container">' +
        '<section class="noticeboard" id="novedades" aria-label="Cartelera de novedades">' +
          '<div class="noticeboard__header">' +
            '<h2 class="noticeboard__title">Cartelera de novedades (' + totalNews + ")</h2>" +
            '<div class="noticeboard__controls">' +
              (totalNews > 0
                ? '<span class="noticeboard__counter">' + rangeStart + "&ndash;" + rangeEnd + " de " + totalNews + "</span>" +
                  '<div class="noticeboard__nav" role="group" aria-label="Desplazar novedades">' +
                    '<button type="button" class="noticeboard__arrow" data-news-prev aria-label="Novedad anterior"' + (state.newsOffset <= 0 ? " disabled" : "") + '>&#8249;</button>' +
                    '<button type="button" class="noticeboard__arrow" data-news-next aria-label="Siguiente novedad"' + (state.newsOffset >= maxOffset ? " disabled" : "") + '>&#8250;</button>' +
                  "</div>"
                : ""
              ) +
              '<a href="#/novedades" class="noticeboard__link">Ver todo</a>' +
              (roleHasAccess("instructor") ? '<a href="#/instructor/novedades" class="noticeboard__link">+ Cargar novedad</a>' : "") +
            "</div>" +
          "</div>" +
          '<div class="noticeboard__grid">' +
            (totalNews === 0
              ? '<div class="noticeboard__card"><p class="small muted">Sin novedades publicadas por el momento.</p></div>'
              : visibleNews.map(function (n) {
                  return (
                    '<article class="noticeboard__card">' +
                      '<div class="noticeboard__date">' + escapeHtml(n.date) + "</div>" +
                      '<h3>' + escapeHtml(n.title) + "</h3>" +
                      '<p class="small muted">' + escapeHtml(n.summary) + "</p>" +
                    "</article>"
                  );
                }).join("")
            ) +
          "</div>" +
        "</section>" +

        '<section class="hero">' +
          '<div>' +
            '<div class="hero__eyebrow">Escuela Argentina de Paramotor &middot; Sub-Comisi&oacute;n A.D.M.A.</div>' +
            '<h1>VOL&Aacute; / ADMA</h1>' +
            '<p>Escuela Argentina de Paramotor y Sub-Comisi&oacute;n de Paramotor &amp; Paratrike de A.D.M.A. Vuelos bautismo, cursos de piloto, estado del campo y sector privado para socios y alumnos.</p>' +
            renderFieldOpenWidget() +
          "</div>" +
          '<div class="wire-media wire-media--hero">' +
            '<span class="wire-media__label">Foto destacada &mdash; Vuelo en paramotor sobre el predio</span>' +
          "</div>" +
        "</section>" +

        '<section id="quienes-somos" style="margin-top:1.75rem;">' +
          '<div class="section-title"><h2>Qui&eacute;nes somos / El club</h2></div>' +

          '<div class="grid grid--sidebar">' +
            '<div class="panel">' +
              '<h3>Historia de VOL&Aacute; / Sub-Comisi&oacute;n ADMA</h3>' +
              '<p>Desde sus inicios, la Sub-Comisi&oacute;n de Paramotor y Paratrike de A.D.M.A. junto a la escuela VOL&Aacute; promueve la pr&aacute;ctica segura y ordenada del vuelo motorizado liviano.</p>' +
              '<p class="muted small">Acompa&ntilde;amos tanto a quienes dan sus primeros pasos en un vuelo bautismo o curso inicial, como a pilotos experimentados que buscan sumar comunidad, instrucci&oacute;n y un predio habilitado.</p>' +
              '<div class="wire-media wire-media--card" style="margin-top:0.75rem;">' +
                '<span class="wire-media__label">Foto grupal &mdash; Pilotos y alumnos en el predio</span>' +
              "</div>" +
            "</div>" +
            '<aside class="panel panel--muted">' +
              '<h3>Ficha general</h3>' +
              '<ul class="small" style="display:flex;flex-direction:column;gap:0.4rem;">' +
                '<li><strong>Entidad:</strong> Sub-Comisi&oacute;n Paramotor &amp; Paratrike A.D.M.A.</li>' +
                '<li><strong>Escuela:</strong> VOL&Aacute; (Escuela Argentina de Paramotor)</li>' +
                '<li><strong>Modalidad:</strong> Paramotor a pie y Paratrike</li>' +
                '<li><strong>Actividades:</strong> Bautismos, curso inicial, adaptaci&oacute;n y pr&aacute;ctica de socios</li>' +
              "</ul>" +
            "</aside>" +
          "</div>" +

          '<section class="panel">' +
            '<div class="panel__header"><h3>Comisi&oacute;n Directiva / Autoridades</h3></div>' +
            '<div class="grid grid--4">' +
              [
                { role: "Presidente Sub-Comisi&oacute;n", name: "Sub-Comisi&oacute;n ADMA" },
                { role: "Secretar&iacute;a", name: "Titular a confirmar" },
                { role: "Tesorer&iacute;a", name: "Titular a confirmar" },
                { role: "Vocal / Seguridad", name: "Titular a confirmar" }
              ].map(function (a) {
                return (
                  '<div class="card card--alt">' +
                    '<div class="wire-media" style="min-height:92px;"><span class="xs">Foto</span></div>' +
                    '<strong>' + a.name + "</strong>" +
                    '<span class="xs muted">' + a.role + "</span>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel__header"><h3>Equipo de Instructores</h3></div>' +
            '<div class="grid grid--3">' +
              [
                { name: "Instructor Principal", bio: "Responsable de escuela, vuelos bautismo y supervisi&oacute;n de curso inicial." },
                { name: "Instructor Colaborador", bio: "Apoyo en pr&aacute;cticas de inflado en tierra y adaptaci&oacute;n de pilotos." },
                { name: "Monitor de Campo", bio: "Asistencia en organizaci&oacute;n de despegues, manga de viento y avisos de campo." }
              ].map(function (i) {
                return (
                  '<div class="card">' +
                    '<strong>' + i.name + "</strong>" +
                    '<p class="small muted">' + i.bio + "</p>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</section>" +
        "</section>" +

        '<section id="ubicacion" style="margin-top:1.75rem;">' +
          '<div class="section-title"><h2>Ubicaci&oacute;n y caj&oacute;n de vuelo</h2></div>' +

          '<div class="grid grid--sidebar">' +
            '<section class="panel">' +
              '<h3>Mapa del predio y caj&oacute;n de vuelo</h3>' +
              '<div class="wire-media wire-media--map">' +
                '<span class="wire-media__label">Mapa del predio y caj&oacute;n de vuelo</span>' +
                '<span>Zonas de despegue, aterrizaje y manga de viento</span>' +
              "</div>" +
            "</section>" +

            '<aside class="panel panel--muted">' +
              '<h3>C&oacute;mo llegar</h3>' +
              '<p class="small"><strong>Predio:</strong> ' + escapeHtml(state.siteParams.predio) + "</p>" +
              '<p class="small"><strong>Zona:</strong> ' + escapeHtml(state.siteParams.ciudad) + "</p>" +
              '<p class="small"><strong>Coordenadas:</strong> <span class="mono">-34.60000, -58.70000</span></p>' +
              '<p class="small"><strong>Horarios habituales:</strong> S&aacute;bados, domingos y feriados por la ma&ntilde;ana/tarde (sujeto a clima).</p>' +
              '<div class="btn-row" style="margin-top:0.75rem;">' +
                '<button type="button" class="btn btn--sm btn--primary" data-toast="Abriendo ubicación en Google Maps.">Abrir en Google Maps</button>' +
                '<a href="#/clima" class="btn btn--sm">Estado del campo</a>' +
              "</div>" +
            "</aside>" +
          "</div>" +

          '<section class="panel">' +
            '<h3>Lineamientos del caj&oacute;n de vuelo y seguridad</h3>' +
            '<div class="grid grid--3">' +
              '<div class="card card--alt"><strong>L&iacute;mites laterales</strong><p class="small muted">Respetar el per&iacute;metro delimitado y evitar sobrevuelo de viviendas, rutas o p&uacute;blico.</p></div>' +
              '<div class="card card--alt"><strong>Circuito de tr&aacute;nsito</strong><p class="small muted">Prioridad para despegue de alumnos y aterrizajes en aproximaci&oacute;n declarada por radio.</p></div>' +
              '<div class="card card--alt"><strong>Techo y viento</strong><p class="small muted">Operaci&oacute;n sujeta a condiciones del d&iacute;a y cartel oficial publicado en la secci&oacute;n Clima.</p></div>' +
            "</div>" +
          "</section>" +
        "</section>" +
      "</div>"
    );
  }

  function pageNovedades() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Novedades" }],
          level: "public",
          title: "Novedades",
          desc: "Todas las novedades y avisos publicados en la cartelera del club.",
          route: "#/novedades"
        }) +

        '<div class="btn-row" style="justify-content:space-between;margin-bottom:1rem;">' +
          '<a href="#/inicio" class="btn btn--sm">&larr; Volver a Inicio</a>' +
          (roleHasAccess("instructor") ? '<a href="#/instructor/novedades" class="btn btn--sm btn--primary">+ Cargar novedad</a>' : "") +
        "</div>" +

        (state.news.length === 0
          ? '<div class="panel panel--dashed"><p class="small muted">Sin novedades publicadas por el momento.</p></div>'
          : '<div class="item-list">' +
              state.news.map(function (n) {
                return (
                  '<article class="panel" style="margin-bottom:0;">' +
                    '<div class="noticeboard__date" style="margin-bottom:0.35rem;">' + escapeHtml(n.date) + "</div>" +
                    '<h2>' + escapeHtml(n.title) + "</h2>" +
                    '<p class="small muted">' + escapeHtml(n.summary) + "</p>" +
                  "</article>"
                );
              }).join("") +
            "</div>"
        ) +
      "</div>"
    );
  }

  function pageVuelosBautismo() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Vuelos y Cursos" }, { label: "Vuelos bautismo" }],
          level: "public",
          subnavKey: "vuelos",
          title: "Vuelos bautismo",
          desc: "Experiencia de vuelo en tándem junto a un instructor habilitado. Sin experiencia previa.",
          route: "#/vuelos/bautismo"
        }) +

        renderFieldStatusBanner(true) +

        '<div class="grid grid--sidebar">' +
          '<section class="panel">' +
            '<div class="wire-media wire-media--card" style="margin-bottom:1rem;">' +
              '<span class="wire-media__label">Foto &mdash; Vuelo bautismo en paratrike</span>' +
            "</div>" +
            '<h2>¿En qu&eacute; consiste?</h2>' +
            '<p>Briefing previo de seguridad, preparaci&oacute;n del equipo y vuelo panor&aacute;mico acompa&ntilde;ado por un instructor certificado. La duraci&oacute;n depende de la ventana clim&aacute;tica del d&iacute;a (aprox. 15 a 20 minutos de vuelo).</p>' +
            '<h3>Incluye</h3>' +
            '<ul class="small" style="margin-bottom:1rem;">' +
              '<li>Charla de seguridad e introducci&oacute;n al equipo</li>' +
              '<li>Equipamiento completo homologado (casco, arn&eacute;s, paraca&iacute;das de reserva)</li>' +
              '<li>Acompa&ntilde;amiento y coordinaci&oacute;n de horario seg&uacute;n clima</li>' +
            "</ul>" +
            '<h3>Requisitos b&aacute;sicos</h3>' +
            '<ul class="small">' +
              '<li>Edad m&iacute;nima: 14 a&ntilde;os (menores con autorizaci&oacute;n firmada)</li>' +
              '<li>Peso orientativo: hasta 105 kg seg&uacute;n viento</li>' +
              '<li>Calzado cerrado, pantal&oacute;n c&oacute;modo y abrigo liviano</li>' +
            "</ul>" +
          "</section>" +

          '<aside class="panel panel--muted">' +
            '<h3>Valor orientativo</h3>' +
            '<p style="font-size:1.5rem;font-weight:800;margin:0.25rem 0;">$ 95.000 ARS</p>' +
            '<p class="xs muted">El pago se coordina por WhatsApp o mediante link oficial de Mercado Pago.</p>' +
            '<hr style="border:0;border-top:1px solid var(--border);margin:0.85rem 0;">' +
            '<div class="btn-row" style="flex-direction:column;align-items:stretch;">' +
              '<button type="button" class="btn btn--primary" data-toast="Abriendo WhatsApp para consultar por un vuelo bautismo.">Consultar por WhatsApp</button>' +
              '<button type="button" class="btn" data-toast="Redirigiendo al link oficial de Mercado Pago.">Pagar con Mercado Pago</button>' +
              '<a href="#/contacto" class="btn btn--dashed">Preguntas frecuentes</a>' +
            "</div>" +
          "</aside>" +
        "</div>" +
      "</div>"
    );
  }

  function pageVuelosCursos() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Vuelos y Cursos" }, { label: "Curso de piloto (inicial / adaptación)" }],
          level: "public",
          subnavKey: "vuelos",
          title: "Curso de piloto (inicial / adaptaci&oacute;n)",
          desc: "Formación teórica y práctica para nuevos pilotos y adaptación desde otras disciplinas de vuelo.",
          route: "#/vuelos/cursos"
        }) +

        '<div class="grid grid--2">' +
          '<article class="card card--highlight">' +
            '<span class="badge badge--solid" style="align-self:flex-start;">Modalidad 1</span>' +
            '<h2>Aspirante Inicial</h2>' +
            '<p class="small muted">Pensado para quienes empiezan desde cero, sin experiencia previa en vuelo libre ni aviaci&oacute;n.</p>' +
            '<h4>Temario orientativo</h4>' +
            '<ul class="small">' +
              '<li>Aerodin&aacute;mica b&aacute;sica y meteorolog&iacute;a aplicada</li>' +
              '<li>Control en tierra (inflado frontal e invertido)</li>' +
              '<li>Seguridad, motores 2T, h&eacute;lices y chequeo pre-vuelo</li>' +
              '<li>Primeros vuelos solo guiados por radio</li>' +
              '<li>Tr&aacute;nsito, aterrizajes de precisi&oacute;n y normativa</li>' +
            "</ul>" +
            '<p class="small"><strong>Duraci&oacute;n estimada:</strong> seg&uacute;n asistencia y clima (aprox. 2 a 4 meses).</p>' +
            '<p class="small"><strong>Equipo:</strong> la escuela provee equipo de instrucci&oacute;n en las primeras etapas.</p>' +
            '<div class="card__footer">' +
              '<a href="#/contacto" class="btn btn--sm btn--primary">Consultar inscripci&oacute;n</a>' +
              '<span class="xs muted">Incluye manuales internos</span>' +
            "</div>" +
          "</article>" +

          '<article class="card">' +
            '<span class="badge badge--outline" style="align-self:flex-start;">Modalidad 2</span>' +
            '<h2>Piloto en Adaptaci&oacute;n</h2>' +
            '<p class="small muted">Para pilotos con experiencia en parapente libre, aviaci&oacute;n u otra disciplina que buscan pasar a paramotor o paratrike.</p>' +
            '<h4>Temario orientativo</h4>' +
            '<ul class="small">' +
              '<li>Evaluaci&oacute;n inicial de nivel de inflado y control</li>' +
              '<li>Operaci&oacute;n, seguridad y empuje del paramotor / paratrike</li>' +
              '<li>Ajuste de suspentes, par&aacute;metros de vela reflex y trimmers</li>' +
              '<li>Procedimientos de emergencia con motor y fallo de planta</li>' +
              '<li>Vuelos de chequeo en el caj&oacute;n de vuelo ADMA</li>' +
            "</ul>" +
            '<p class="small"><strong>Duraci&oacute;n estimada:</strong> m&oacute;dulo intensivo personalizado seg&uacute;n experiencia.</p>' +
            '<p class="small"><strong>Equipo:</strong> puede realizarse con equipo propio verificado o de escuela.</p>' +
            '<div class="card__footer">' +
              '<a href="#/contacto" class="btn btn--sm">Pedir entrevista</a>' +
              '<span class="xs muted">M&oacute;dulo personalizado</span>' +
            "</div>" +
          "</article>" +
        "</div>" +
      "</div>"
    );
  }

  function pageVuelosAsociarse() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Vuelos y Cursos" }, { label: "Cómo asociarse" }],
          level: "public",
          subnavKey: "vuelos",
          title: "C&oacute;mo asociarse",
          desc: "Pasos simples para integrarse a la sub-comisión y obtener cuenta personal al sector privado.",
          route: "#/vuelos/asociarse"
        }) +

        '<ol class="steps" style="margin-bottom:1.25rem;">' +
          '<li class="step-item">' +
            '<span class="step-num">1</span>' +
            '<div><h3>Primer contacto o visita al predio</h3><p class="small muted">Escrib&iacute;nos por WhatsApp o por el formulario de contacto para coordinar una visita en d&iacute;a de actividad y conocer a la sub-comisi&oacute;n.</p></div>' +
          "</li>" +
          '<li class="step-item">' +
            '<span class="step-num">2</span>' +
            '<div><h3>Presentaci&oacute;n de ficha y documentaci&oacute;n</h3><p class="small muted">Se completa la planilla de ingreso (FRM-01) junto con datos b&aacute;sicos de contacto y documentaci&oacute;n de piloto si ya vol&aacute;s.</p></div>' +
          "</li>" +
          '<li class="step-item">' +
            '<span class="step-num">3</span>' +
            '<div><h3>Aprobaci&oacute;n y alta de cuota social</h3><p class="small muted">Administraci&oacute;n confirma la incorporaci&oacute;n y se coordina la cuota social por transferencia directa (fuera de la web).</p></div>' +
          "</li>" +
          '<li class="step-item">' +
            '<span class="step-num">4</span>' +
            '<div><h3>Activaci&oacute;n de rol Alumno / Socio</h3><p class="small muted">Cre&aacute;s tu cuenta como <strong>Usuario</strong> y Administraci&oacute;n cambia tu rol a <strong>Alumno / Socio</strong> para habilitar el Sector Socios y Alumnos.</p></div>' +
          "</li>" +
        "</ol>" +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h3>Beneficios incluidos</h3>' +
            '<ul class="small">' +
              '<li>Uso del predio y caj&oacute;n de vuelo seg&uacute;n reglamento</li>' +
              '<li>Acceso a comunicados internos, manuales y videos ocultos</li>' +
              '<li>Participaci&oacute;n en encuentros y charlas de seguridad</li>' +
              '<li>Aviso directo de estado de campo y novedades</li>' +
            "</ul>" +
          "</section>" +
          '<section class="panel panel--muted">' +
            '<h3>¿Quer&eacute;s iniciar el tr&aacute;mite?</h3>' +
            '<p class="small muted">Escrib&iacute;nos desde la secci&oacute;n de contacto o cre&aacute; tu cuenta para ir avanzando con el alta.</p>' +
            '<div class="btn-row">' +
              '<a href="#/registro" class="btn btn--primary">Registrarse</a>' +
              '<a href="#/contacto" class="btn">Enviar consulta</a>' +
              '<a href="#/login" class="btn">Ya tengo cuenta</a>' +
            "</div>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageClima() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Clima y estado del campo" }],
          level: "public",
          title: "Clima y estado del campo",
          desc: "Estado actual del campo para volar y pronóstico orientativo de viento.",
          route: "#/clima"
        }) +

        renderFieldStatusBanner(false) +

        '<section class="panel">' +
          '<div class="panel__header"><h2>Pron&oacute;stico pr&oacute;ximos 4 d&iacute;as</h2></div>' +
          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>D&iacute;a</th><th>Viento medio</th><th>R&aacute;fagas</th><th>Cielo</th><th>Temp.</th><th>Evaluaci&oacute;n</th></tr></thead>' +
              "<tbody>" +
                state.forecast.map(function (f) {
                  return (
                    "<tr>" +
                      '<td><strong>' + escapeHtml(f.day) + "</strong></td>" +
                      '<td class="mono">' + escapeHtml(f.wind) + "</td>" +
                      '<td class="mono">' + escapeHtml(f.gusts) + "</td>" +
                      "<td>" + escapeHtml(f.sky) + "</td>" +
                      "<td>" + escapeHtml(f.temp) + "</td>" +
                      '<td><span class="badge ' + (f.apt === "Precaución" ? "badge--instructor" : "badge--public") + '">' + escapeHtml(f.apt) + "</span></td>" +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        '<section class="panel">' +
          '<h2>Pron&oacute;stico detallado de viento</h2>' +
          '<div class="wire-media wire-media--card">' +
            '<span class="wire-media__label">Widget meteorol&oacute;gico Windguru / Windy del predio</span>' +
          "</div>" +
        "</section>" +
      "</div>"
    );
  }

  function pageContacto() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Preguntas frecuentes y Contacto" }],
          level: "public",
          title: "Preguntas frecuentes y Contacto",
          desc: "Respuestas a las dudas más frecuentes y canales directos de contacto.",
          route: "#/contacto"
        }) +

        '<div class="grid grid--sidebar">' +
          '<div>' +
            '<section class="panel">' +
              '<h2>Preguntas frecuentes (FAQ)</h2>' +
              '<div class="accordion">' +
                state.faqs.map(function (faq, idx) {
                  const open = state.openFaqIndex === idx;
                  return (
                    '<div class="accordion-item">' +
                      '<button type="button" class="accordion-trigger" data-faq-index="' + idx + '" aria-expanded="' + (open ? "true" : "false") + '">' +
                        '<span>' + escapeHtml(faq.q) + "</span>" +
                        '<span class="mono" aria-hidden="true">' + (open ? "−" : "+") + "</span>" +
                      "</button>" +
                      (open ? '<div class="accordion-panel">' + escapeHtml(faq.a) + "</div>" : "") +
                    "</div>"
                  );
                }).join("") +
              "</div>" +
            "</section>" +

            '<section class="panel">' +
              '<h2>Enviar una consulta</h2>' +
              (state.role !== "visitor"
                ? '<div class="notice small">Est&aacute;s conectado como <strong>' + escapeHtml(getActiveUser().name) + '</strong>. Tambi&eacute;n pod&eacute;s enviar y seguir tus respuestas en <a href="#/cuenta/consultas">Mis consultas</a>.</div>'
                : ""
              ) +
              '<form id="contact-form" class="form-grid">' +
                '<div class="form-row">' +
                  '<div class="field">' +
                    '<label for="cf-name">Nombre y apellido</label>' +
                    '<input id="cf-name" name="name" type="text" required placeholder="Ej: Juan Pérez" value="' + (state.role !== "visitor" ? escapeHtml(getActiveUser().name) : "") + '">' +
                  "</div>" +
                  '<div class="field">' +
                    '<label for="cf-contact">Email o tel&eacute;fono</label>' +
                    '<input id="cf-contact" name="contact" type="text" required placeholder="Ej: juan@correo.com / 11-5555-0000" value="' + (state.role !== "visitor" ? escapeHtml(getActiveUser().email) : "") + '">' +
                  "</div>" +
                "</div>" +
                '<div class="field">' +
                  '<label for="cf-subject">Asunto</label>' +
                  '<select id="cf-subject" name="subject">' +
                    '<option value="Vuelo bautismo">Vuelo bautismo</option>' +
                    '<option value="Curso de piloto inicial">Curso de piloto inicial</option>' +
                    '<option value="Adaptación de piloto">Adaptaci&oacute;n de piloto</option>' +
                    '<option value="Cómo asociarse">C&oacute;mo asociarse</option>' +
                    '<option value="Otra consulta">Otra consulta</option>' +
                  "</select>" +
                "</div>" +
                '<div class="field">' +
                  '<label for="cf-message">Mensaje</label>' +
                  '<textarea id="cf-message" name="message" required placeholder="Contanos tu duda o disponibilidad..."></textarea>' +
                "</div>" +
                '<div class="btn-row">' +
                  '<button type="submit" class="btn btn--primary">Enviar consulta</button>' +
                "</div>" +
              "</form>" +
            "</section>" +
          "</div>" +

          '<aside>' +
            '<section class="panel panel--muted">' +
              '<h3>WhatsApp directo</h3>' +
              '<p class="small muted">Canal principal recomendado para consultas r&aacute;pidas, coordinaci&oacute;n de turnos y transferencias.</p>' +
              '<p class="mono"><strong>' + escapeHtml(state.siteParams.whatsapp) + "</strong></p>" +
              '<button type="button" class="btn btn--primary" style="width:100%;" data-toast="Abriendo chat de WhatsApp.">Escribir por WhatsApp</button>' +
            "</section>" +
            '<section class="panel">' +
              '<h3>Otros canales</h3>' +
              '<p class="small"><strong>Correo:</strong> ' + escapeHtml(state.siteParams.email) + "</p>" +
              '<p class="small"><strong>Instagram:</strong> ' + escapeHtml(state.siteParams.instagram) + "</p>" +
              '<p class="small"><strong>YouTube:</strong> ' + escapeHtml(state.siteParams.youtube) + "</p>" +
            "</section>" +
          "</aside>" +
        "</div>" +
      "</div>"
    );
  }

  function pageTienda() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Tienda / Equipamiento" }],
          level: "public",
          title: "Tienda / Equipamiento",
          desc: "Indumentaria y equipamiento del club.",
          route: "#/tienda"
        }) +

        (!state.showStore
          ? '<div class="panel panel--dashed"><p><strong>Tienda oculta temporalmente.</strong> Pod&eacute;s volver a habilitarla desde Administraci&oacute;n &rarr; Gesti&oacute;n de contenido.</p></div>'
          : '<section class="panel panel--dashed" style="max-width:560px;margin:1.5rem auto;text-align:center;padding:2.25rem 1.5rem;">' +
              '<span class="badge badge--subtle" style="margin-bottom:0.75rem;">En construcci&oacute;n</span>' +
              '<h2>Secci&oacute;n en construcci&oacute;n</h2>' +
              '<p class="small muted">Estamos preparando el cat&aacute;logo de indumentaria y equipamiento del club. Pr&oacute;ximamente vas a poder ver las novedades en esta secci&oacute;n.</p>' +
            "</section>"
        ) +
      "</div>"
    );
  }

  function pageLogin() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Ingresar" }],
          level: "public",
          title: "Ingresar",
          desc: "Acceso a tu cuenta de Usuario, Alumno / Socio, Instructor o Administración.",
          route: "#/login"
        }) +

        '<section class="panel" style="max-width:480px;margin:0 auto;">' +
          '<h2>Iniciar sesi&oacute;n</h2>' +
          '<div class="notice small">' +
            'Las cuentas nuevas comienzan con rol <strong>Usuario</strong>. Administraci&oacute;n asigna los roles de Alumno / Socio, Instructor o Administrador seg&uacute;n corresponda.' +
          "</div>" +
          '<form id="login-form" class="form-grid">' +
            '<div class="field">' +
              '<label for="lg-email">Correo electr&oacute;nico</label>' +
              '<input id="lg-email" name="email" type="email" required placeholder="usuario@correo.com">' +
            "</div>" +
            '<div class="field">' +
              '<label for="lg-pass">Contrase&ntilde;a</label>' +
              '<input id="lg-pass" name="password" type="password" required placeholder="••••••••">' +
            "</div>" +
            '<button type="submit" class="btn btn--primary">Ingresar</button>' +
          "</form>" +
          '<p class="small muted" style="margin-top:1rem;text-align:center;">' +
            '&iquest;Todav&iacute;a no ten&eacute;s cuenta? <a href="#/registro">Crear cuenta</a>' +
          "</p>" +
        "</section>" +
      "</div>"
    );
  }

  function pageRegistro() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Registrarse" }],
          level: "public",
          title: "Crear cuenta",
          desc: "Registrate para tener tu cuenta personal en VOLÁ / ADMA.",
          route: "#/registro"
        }) +

        '<section class="panel" style="max-width:500px;margin:0 auto;">' +
          '<h2>Registro de usuario</h2>' +
          '<div class="notice small">' +
            'Al registrarte obten&eacute;s una cuenta con rol <strong>Usuario</strong>. Si sos alumno o socio del club, Administraci&oacute;n puede cambiar tu rol a <strong>Alumno / Socio</strong> para habilitar el sector privado.' +
          "</div>" +
          '<form id="register-form" class="form-grid">' +
            '<div class="field">' +
              '<label for="rg-name">Nombre y apellido</label>' +
              '<input id="rg-name" name="name" type="text" required placeholder="Ej: Juan Pérez">' +
            "</div>" +
            '<div class="field">' +
              '<label for="rg-email">Correo electr&oacute;nico</label>' +
              '<input id="rg-email" name="email" type="email" required placeholder="usuario@correo.com">' +
            "</div>" +
            '<div class="field">' +
              '<label for="rg-phone">Tel&eacute;fono / WhatsApp</label>' +
              '<input id="rg-phone" name="phone" type="text" placeholder="Ej: +54 9 11 5555-0000">' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field">' +
                '<label for="rg-pass">Contrase&ntilde;a</label>' +
                '<input id="rg-pass" name="password" type="password" required minlength="6" placeholder="Mínimo 6 caracteres">' +
              "</div>" +
              '<div class="field">' +
                '<label for="rg-pass2">Repetir contrase&ntilde;a</label>' +
                '<input id="rg-pass2" name="passwordConfirm" type="password" required minlength="6" placeholder="Repetí tu clave">' +
              "</div>" +
            "</div>" +
            '<button type="submit" class="btn btn--primary">Crear cuenta</button>' +
          "</form>" +
          '<p class="small muted" style="margin-top:1rem;text-align:center;">' +
            '&iquest;Ya ten&eacute;s cuenta? <a href="#/login">Ingresar</a>' +
          "</p>" +
        "</section>" +
      "</div>"
    );
  }

  function pageUsuarioCuenta() {
    if (!roleHasAccess("usuario")) return renderAccessGate("usuario", "Mi cuenta", "#/cuenta");
    const active = getActiveUser();
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Mi cuenta" }],
          level: state.role,
          subnavKey: "usuario",
          title: "Mi cuenta",
          desc: "Datos básicos de tu perfil, estado de tu rol y cambio de contraseña.",
          route: "#/cuenta"
        }) +

        (state.role === "usuario"
          ? '<section class="panel panel--dashed">' +
              '<div class="panel__header"><h3>Tu rol actual: Usuario</h3>' + roleBadge("usuario") + "</div>" +
              '<p class="small muted">Con tu cuenta registrada pod&eacute;s enviar consultas a Administraci&oacute;n y gestionar tus datos personales. Cuando te asocies o te inscribas en un curso, Administraci&oacute;n cambiar&aacute; tu rol a <strong>Alumno / Socio</strong> para habilitar manuales, comunicados internos y reglamentos.</p>' +
              '<div class="btn-row">' +
                '<a href="#/cuenta/consultas" class="btn btn--sm btn--primary">Mis consultas</a>' +
                '<a href="#/vuelos/asociarse" class="btn btn--sm">Ver c&oacute;mo asociarse</a>' +
              "</div>" +
            "</section>"
          : ""
        ) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<div class="panel__header"><h2>Datos personales</h2>' + roleBadge(state.role) + "</div>" +
            '<form id="account-form" class="form-grid">' +
              '<div class="field"><label for="ac-name">Nombre</label><input id="ac-name" type="text" value="' + escapeHtml(active.name) + '"></div>' +
              '<div class="field"><label for="ac-email">Correo</label><input id="ac-email" type="email" value="' + escapeHtml(active.email) + '"></div>' +
              '<div class="field"><label for="ac-phone">Tel&eacute;fono / WhatsApp</label><input id="ac-phone" type="text" value="+54 9 11 5555-0199"></div>' +
              '<button type="submit" class="btn btn--primary">Guardar datos</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Cambiar contrase&ntilde;a</h2>' +
            '<form id="password-form" class="form-grid">' +
              '<div class="field"><label for="pw-cur">Contrase&ntilde;a actual</label><input id="pw-cur" type="password" required></div>' +
              '<div class="field"><label for="pw-new">Nueva contrase&ntilde;a</label><input id="pw-new" type="password" required></div>' +
              '<div class="field"><label for="pw-rep">Repetir nueva contrase&ntilde;a</label><input id="pw-rep" type="password" required></div>' +
              '<button type="submit" class="btn">Actualizar contrase&ntilde;a</button>' +
            "</form>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageUsuarioConsultas() {
    if (!roleHasAccess("usuario")) return renderAccessGate("usuario", "Mis consultas", "#/cuenta/consultas");
    const active = getActiveUser();
    const myInquiries = state.userInquiries.filter(function (iq) {
      return iq.userEmail.toLowerCase() === active.email.toLowerCase();
    });

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Mi cuenta", href: "#/cuenta" }, { label: "Mis consultas" }],
          level: state.role,
          subnavKey: "usuario",
          title: "Mis consultas",
          desc: "Enviá consultas directamente a Administración y seguí las respuestas.",
          route: "#/cuenta/consultas"
        }) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Nueva consulta</h2>' +
            '<p class="xs muted">Enviando como <strong>' + escapeHtml(active.name) + '</strong> (<span class="mono">' + escapeHtml(active.email) + "</span>)</p>" +
            '<form id="user-inquiry-form" class="form-grid">' +
              '<div class="field">' +
                '<label for="ui-subject">Asunto</label>' +
                '<select id="ui-subject" name="subject">' +
                  '<option value="Vuelo bautismo">Vuelo bautismo</option>' +
                  '<option value="Curso de piloto inicial">Curso de piloto inicial</option>' +
                  '<option value="Adaptación de piloto">Adaptaci&oacute;n de piloto</option>' +
                  '<option value="Solicitud de rol Alumno / Socio">Solicitud de rol Alumno / Socio</option>' +
                  '<option value="Cuotas / Administración">Cuotas / Administraci&oacute;n</option>' +
                  '<option value="Otra consulta">Otra consulta</option>' +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label for="ui-message">Mensaje</label>' +
                '<textarea id="ui-message" name="message" required placeholder="Escribí tu consulta para Administración..."></textarea>' +
              "</div>" +
              '<button type="submit" class="btn btn--primary">Enviar consulta</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Historial de consultas (' + myInquiries.length + ")</h2>" +
            (myInquiries.length === 0
              ? '<div class="notice small">Todav&iacute;a no enviaste consultas con esta cuenta.</div>'
              : '<div class="item-list">' +
                  myInquiries.map(function (iq) {
                    return (
                      '<article class="item-row" style="flex-direction:column;align-items:stretch;">' +
                        '<div class="page-header__top" style="margin-bottom:0.25rem;">' +
                          '<span class="item-row__meta" style="margin:0;">' + escapeHtml(iq.date) + " &middot; " + escapeHtml(iq.subject) + "</span>" +
                          '<span class="badge ' + (iq.status === "Respondida" ? "badge--public" : "badge--instructor") + '">' + escapeHtml(iq.status) + "</span>" +
                        "</div>" +
                        '<p class="small" style="margin:0;">' + escapeHtml(iq.message) + "</p>" +
                        (iq.reply
                          ? '<div class="notice small" style="margin:0.5rem 0 0 0;">' +
                              '<strong>Respuesta de Administraci&oacute;n' + (iq.repliedAt ? ' (' + escapeHtml(iq.repliedAt) + ')' : "") + ':</strong><br>' +
                              escapeHtml(iq.reply) +
                            "</div>"
                          : ""
                        ) +
                      "</article>"
                    );
                  }).join("") +
                "</div>"
            ) +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosComunicados() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Comunicados internos", "#/socios/comunicados");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Comunicados internos" }],
          level: "socio",
          subnavKey: "socios",
          title: "Comunicados internos",
          desc: "Avisos exclusivos para socios y alumnos: reuniones, novedades operativas y decisiones de la sub-comisión.",
          route: "#/socios/comunicados"
        }) +

        '<div class="item-list">' +
          state.announcements.map(function (a) {
            return (
              '<article class="panel" style="margin-bottom:0;">' +
                '<div class="page-header__top">' +
                  '<span class="xs mono muted">' + escapeHtml(a.date) + "</span>" +
                  '<span class="badge badge--socio">' + escapeHtml(a.tag) + "</span>" +
                "</div>" +
                '<h3>' + escapeHtml(a.title) + "</h3>" +
                '<p class="small muted">' + escapeHtml(a.body) + "</p>" +
              "</article>"
            );
          }).join("") +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosManuales() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Manuales e instructivos", "#/socios/manuales");
    const q = state.manualFilter.query.trim().toLowerCase();
    const cat = state.manualFilter.category;
    const filtered = state.manuals.filter(function (m) {
      const okCat = cat === "all" || m.category === cat;
      const okQ = !q || m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
      return okCat && okQ;
    });

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Manuales e instructivos" }],
          level: "socio",
          subnavKey: "socios",
          title: "Manuales e instructivos",
          desc: "Biblioteca privada de PDFs, guías técnicas y videos ocultos en YouTube organizados por categoría.",
          route: "#/socios/manuales"
        }) +

        '<div class="panel">' +
          '<div class="toolbar">' +
            '<input type="search" id="manual-search" placeholder="Buscar manual o instructivo..." value="' + escapeHtml(state.manualFilter.query) + '">' +
            '<select id="manual-category" aria-label="Filtrar por tipo">' +
              '<option value="all"' + (cat === "all" ? " selected" : "") + '>Todos los tipos</option>' +
              '<option value="PDF / Manual"' + (cat === "PDF / Manual" ? " selected" : "") + '>PDF / Manual</option>' +
              '<option value="Instructivo"' + (cat === "Instructivo" ? " selected" : "") + '>Instructivo</option>' +
              '<option value="Video oculto YouTube"' + (cat === "Video oculto YouTube" ? " selected" : "") + '>Video oculto YouTube</option>' +
            "</select>" +
          "</div>" +

          '<div class="item-list">' +
            (filtered.length === 0
              ? '<div class="notice">No se encontraron documentos para ese filtro.</div>'
              : filtered.map(function (m) {
                  return (
                    '<div class="item-row">' +
                      '<div>' +
                        '<div class="item-row__meta">' + escapeHtml(m.category) + " · Actualizado: " + escapeHtml(m.updated) + " · " + escapeHtml(m.size) + "</div>" +
                        '<strong>' + escapeHtml(m.title) + "</strong>" +
                      "</div>" +
                      '<button type="button" class="btn btn--sm" data-toast="Abriendo «' + escapeHtml(m.title) + '»">Abrir / Descargar</button>' +
                    "</div>"
                  );
                }).join("")
            ) +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosReglamentos() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Reglamentos y documentos", "#/socios/reglamentos");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Reglamentos y documentos" }],
          level: "socio",
          subnavKey: "socios",
          title: "Reglamentos y documentos",
          desc: "Normativas internas, seguridad en pista y formularios oficiales para socios y alumnos.",
          route: "#/socios/reglamentos"
        }) +

        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>C&oacute;digo</th><th>Documento</th><th>Revisi&oacute;n</th><th>Formato</th><th>Acci&oacute;n</th></tr></thead>' +
            "<tbody>" +
              state.regulations.map(function (r) {
                return (
                  "<tr>" +
                    '<td class="mono"><strong>' + escapeHtml(r.code) + "</strong></td>" +
                    "<td>" + escapeHtml(r.title) + "</td>" +
                    '<td class="mono">' + escapeHtml(r.updated) + "</td>" +
                    "<td>" + escapeHtml(r.format) + "</td>" +
                    '<td><button type="button" class="btn btn--sm" data-toast="Descargando ' + escapeHtml(r.code) + '">Descargar PDF</button></td>' +
                  "</tr>"
                );
              }).join("") +
            "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosCuenta() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Mi cuenta", "#/socios/cuenta");
    const active = getActiveUser();
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Mi cuenta" }],
          level: "socio",
          subnavKey: "socios",
          title: "Mi cuenta",
          desc: "Datos básicos de contacto y cambio de contraseña personal.",
          route: "#/socios/cuenta"
        }) +

        '<section class="panel panel--muted">' +
          '<div class="panel__header"><h3>Mis consultas a Administraci&oacute;n</h3><a href="#/cuenta/consultas" class="btn btn--sm">Ir a Mis consultas</a></div>' +
          '<p class="small muted">Desde <strong>Mis consultas</strong> pod&eacute;s enviar mensajes directos a Administraci&oacute;n y ver las respuestas recibidas.</p>' +
        "</section>" +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<div class="panel__header"><h2>Datos personales</h2>' + roleBadge(state.role === "visitor" ? "public" : state.role) + "</div>" +
            '<form id="account-form" class="form-grid">' +
              '<div class="field"><label for="ac-name">Nombre</label><input id="ac-name" type="text" value="' + escapeHtml(active.name) + '"></div>' +
              '<div class="field"><label for="ac-email">Correo</label><input id="ac-email" type="email" value="' + escapeHtml(active.email) + '"></div>' +
              '<div class="field"><label for="ac-phone">Tel&eacute;fono / WhatsApp</label><input id="ac-phone" type="text" value="+54 9 11 5555-0199"></div>' +
              '<button type="submit" class="btn btn--primary">Guardar datos</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Cambiar contrase&ntilde;a</h2>' +
            '<form id="password-form" class="form-grid">' +
              '<div class="field"><label for="pw-cur">Contrase&ntilde;a actual</label><input id="pw-cur" type="password" required></div>' +
              '<div class="field"><label for="pw-new">Nueva contrase&ntilde;a</label><input id="pw-new" type="password" required></div>' +
              '<div class="field"><label for="pw-rep">Repetir nueva contrase&ntilde;a</label><input id="pw-rep" type="password" required></div>' +
              '<button type="submit" class="btn">Actualizar contrase&ntilde;a</button>' +
            "</form>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageInstructorNovedades() {
    if (!roleHasAccess("instructor")) return renderAccessGate("instructor", "Panel de Instructor · Cargar novedades", "#/instructor/novedades");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Panel de Instructor" }, { label: "Cargar novedades" }],
          level: "instructor",
          subnavKey: "instructor",
          title: "Cargar novedades",
          desc: "Publica avisos y noticias directamente en la cartelera superior de Inicio sin acceder a usuarios ni configuración.",
          route: "#/instructor/novedades"
        }) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Publicar novedad</h2>' +
            '<form id="news-form" class="form-grid">' +
              '<div class="field"><label for="nf-title">T&iacute;tulo</label><input id="nf-title" name="title" type="text" required placeholder="Ej: Jornada de práctica este sábado"></div>' +
              '<div class="field"><label for="nf-summary">Resumen</label><textarea id="nf-summary" name="summary" required placeholder="Detalle corto de la noticia..."></textarea></div>' +
              '<button type="submit" class="btn btn--primary">Publicar en cartelera</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Publicadas en cartelera (' + state.news.length + ")</h2>" +
            '<div class="item-list">' +
              (state.news.length === 0
                ? '<div class="notice small">No hay novedades publicadas.</div>'
                : state.news.map(function (n) {
                    return (
                      '<div class="item-row">' +
                        '<div>' +
                          '<div class="item-row__meta">' + escapeHtml(n.date) + "</div>" +
                          '<strong>' + escapeHtml(n.title) + "</strong>" +
                          '<p class="xs muted" style="margin:0.2rem 0 0 0;">' + escapeHtml(n.summary) + "</p>" +
                        "</div>" +
                        '<button type="button" class="btn btn--sm" data-delete-news="' + n.id + '">Quitar</button>' +
                      "</div>"
                    );
                  }).join("")
              ) +
            "</div>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageInstructorClima() {
    if (!roleHasAccess("instructor")) return renderAccessGate("instructor", "Panel de Instructor · Actualizar clima y campo", "#/instructor/clima");
    const fo = state.fieldOpen;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Panel de Instructor" }, { label: "Actualizar clima y campo" }],
          level: "instructor",
          subnavKey: "instructor",
          title: "Actualizar clima y campo",
          desc: "Modifica el estado oficial del campo (Abierto / Cerrado) que se muestra en todo el sitio.",
          route: "#/instructor/clima"
        }) +

        renderFieldStatusBanner(true) +

        '<section class="panel">' +
          '<h2>Estado del campo</h2>' +
          '<form id="field-status-form" class="form-grid">' +
            '<div class="form-row">' +
              '<div class="field">' +
                '<label for="fs-status">Estado</label>' +
                '<select id="fs-status" name="isOpen">' +
                  '<option value="open"' + (fo.isOpen ? " selected" : "") + '>Abierto</option>' +
                  '<option value="closed"' + (!fo.isOpen ? " selected" : "") + '>Cerrado</option>' +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label for="fs-note">Nota breve (opcional)</label>' +
                '<input id="fs-note" name="note" type="text" value="' + escapeHtml(fo.note) + '" placeholder="Ej: Predio disponible para actividad.">' +
              "</div>" +
            "</div>" +
            '<div class="btn-row">' +
              '<button type="submit" class="btn btn--primary">Guardar estado</button>' +
              '<a href="#/clima" class="btn">Ver vista Clima</a>' +
            "</div>" +
          "</form>" +
        "</section>" +
      "</div>"
    );
  }

  function pageInstructorManuales() {
    if (!roleHasAccess("instructor")) return renderAccessGate("instructor", "Panel de Instructor · Subir manuales y avisos", "#/instructor/manuales");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Panel de Instructor" }, { label: "Subir manuales y avisos" }],
          level: "instructor",
          subnavKey: "instructor",
          title: "Subir manuales y avisos",
          desc: "Publica comunicados internos o nuevo material de estudio directo en el Sector Socios y Alumnos.",
          route: "#/instructor/manuales"
        }) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Nuevo comunicado interno</h2>' +
            '<form id="announcement-form" class="form-grid">' +
              '<div class="field"><label for="an-tag">Etiqueta</label><select id="an-tag" name="tag"><option>Reunión</option><option>Operación</option><option>Seguridad</option><option>Aviso</option></select></div>' +
              '<div class="field"><label for="an-title">T&iacute;tulo</label><input id="an-title" name="title" type="text" required placeholder="Ej: Cambio de horario de práctica"></div>' +
              '<div class="field"><label for="an-body">Detalle</label><textarea id="an-body" name="body" required placeholder="Texto visible solo para socios y alumnos..."></textarea></div>' +
              '<button type="submit" class="btn btn--primary">Publicar comunicado</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel">' +
            '<h2>Subir manual / instructivo</h2>' +
            '<form id="manual-form" class="form-grid">' +
              '<div class="field"><label for="mn-title">T&iacute;tulo del material</label><input id="mn-title" name="title" type="text" required placeholder="Ej: Guía rápida de frenos"></div>' +
              '<div class="field"><label for="mn-cat">Tipo</label><select id="mn-cat" name="category"><option value="PDF / Manual">PDF / Manual</option><option value="Instructivo">Instructivo</option><option value="Video oculto YouTube">Video oculto YouTube</option></select></div>' +
              '<div class="field"><label for="mn-size">Tama&ntilde;o / duraci&oacute;n</label><input id="mn-size" name="size" type="text" placeholder="Ej: 1.5 MB o 04:20 min"></div>' +
              '<button type="submit" class="btn">Agregar al sector socios</button>' +
            "</form>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageAdminUsuarios() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Usuarios y roles", "#/admin/usuarios");
    const q = state.userFilter.query.trim().toLowerCase();
    const roleF = state.userFilter.role;
    const statusF = state.userFilter.status;
    const filtered = state.users.filter(function (u) {
      const okQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const okRole = roleF === "all" || u.role === roleF;
      const okStatus = statusF === "all" || u.status === statusF;
      return okQ && okRole && okStatus;
    });

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Usuarios y roles" }],
          level: "admin",
          subnavKey: "admin",
          title: "Usuarios y roles",
          desc: "Alta, aprobación, cambio de rol y suspensión individual sin cambiar la contraseña del resto.",
          route: "#/admin/usuarios"
        }) +

        '<section class="panel">' +
          '<div class="toolbar">' +
            '<input type="search" id="user-search" placeholder="Buscar por nombre o email..." value="' + escapeHtml(state.userFilter.query) + '">' +
            '<select id="user-role-filter" aria-label="Filtrar por rol">' +
              '<option value="all"' + (roleF === "all" ? " selected" : "") + '>Todos los roles</option>' +
              '<option value="usuario"' + (roleF === "usuario" ? " selected" : "") + '>Usuario</option>' +
              '<option value="socio"' + (roleF === "socio" ? " selected" : "") + '>Alumno / Socio</option>' +
              '<option value="instructor"' + (roleF === "instructor" ? " selected" : "") + '>Instructor</option>' +
              '<option value="admin"' + (roleF === "admin" ? " selected" : "") + '>Administrador</option>' +
            "</select>" +
            '<select id="user-status-filter" aria-label="Filtrar por estado">' +
              '<option value="all"' + (statusF === "all" ? " selected" : "") + '>Todos los estados</option>' +
              '<option value="Activo"' + (statusF === "Activo" ? " selected" : "") + '>Activo</option>' +
              '<option value="Pendiente"' + (statusF === "Pendiente" ? " selected" : "") + '>Pendiente</option>' +
              '<option value="Suspendido"' + (statusF === "Suspendido" ? " selected" : "") + '>Suspendido</option>' +
            "</select>" +
          "</div>" +

          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Alta</th><th>Acciones</th></tr></thead>' +
              "<tbody>" +
                filtered.map(function (u) {
                  const statusBadge = u.status === "Activo"
                    ? "badge--public"
                    : (u.status === "Pendiente" ? "badge--instructor" : "badge--admin");
                  return (
                    "<tr>" +
                      '<td><strong>' + escapeHtml(u.name) + '</strong><div class="xs mono muted">' + escapeHtml(u.email) + "</div></td>" +
                      '<td><select data-user-role-id="' + u.id + '" aria-label="Rol de ' + escapeHtml(u.name) + '">' +
                        '<option value="usuario"' + (u.role === "usuario" ? " selected" : "") + '>Usuario</option>' +
                        '<option value="socio"' + (u.role === "socio" ? " selected" : "") + '>Socio / Alumno</option>' +
                        '<option value="instructor"' + (u.role === "instructor" ? " selected" : "") + '>Instructor</option>' +
                        '<option value="admin"' + (u.role === "admin" ? " selected" : "") + '>Administrador</option>' +
                      "</select></td>" +
                      '<td><span class="badge ' + statusBadge + '">' + escapeHtml(u.status) + "</span></td>" +
                      '<td class="mono xs">' + escapeHtml(u.joined) + "</td>" +
                      '<td><div class="btn-row">' +
                        (u.status === "Pendiente" ? '<button type="button" class="btn btn--sm btn--primary" data-user-status-id="' + u.id + '" data-next-status="Activo">Aprobar</button>' : "") +
                        (u.status === "Activo" ? '<button type="button" class="btn btn--sm" data-user-status-id="' + u.id + '" data-next-status="Suspendido">Suspender</button>' : "") +
                        (u.status === "Suspendido" ? '<button type="button" class="btn btn--sm" data-user-status-id="' + u.id + '" data-next-status="Activo">Reactivar</button>' : "") +
                      "</div></td>" +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        '<section class="panel panel--muted">' +
          '<h2>Alta de usuario</h2>' +
          '<form id="new-user-form" class="form-grid">' +
            '<div class="form-row">' +
              '<div class="field"><label for="nu-name">Nombre y apellido</label><input id="nu-name" name="name" type="text" required placeholder="Ej: Ana Torres"></div>' +
              '<div class="field"><label for="nu-email">Correo</label><input id="nu-email" name="email" type="email" required placeholder="ana@correo.com"></div>' +
            "</div>" +
            '<div class="btn-row">' +
              '<select name="role" aria-label="Rol del nuevo usuario" style="padding:0.45rem 0.65rem;border:1px solid var(--border-mid);border-radius:3px;background:#fff;">' +
                '<option value="usuario">Usuario</option>' +
                '<option value="socio">Alumno / Socio</option>' +
                '<option value="instructor">Instructor</option>' +
                '<option value="admin">Administrador</option>' +
              "</select>" +
              '<button type="submit" class="btn btn--primary">Dar de alta usuario</button>' +
            "</div>" +
          "</form>" +
        "</section>" +
      "</div>"
    );
  }

  function pageAdminContenido() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Gestión de contenido", "#/admin/contenido");
    const editing = state.contentBlocks.find(function (b) { return b.id === state.activeContentId; }) || null;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Gestión de contenido" }],
          level: "admin",
          subnavKey: "admin",
          title: "Gesti&oacute;n de contenido",
          desc: "Edición de secciones principales, FAQs, cursos y activación de la sección opcional Tienda sin tocar código.",
          route: "#/admin/contenido"
        }) +

        '<section class="panel">' +
          '<div class="panel__header">' +
            '<h2>Visibilidad de m&oacute;dulos opcionales</h2>' +
            '<button type="button" class="btn btn--sm ' + (state.showStore ? "btn--primary" : "") + '" id="toggle-store-btn">' +
              (state.showStore ? "Tienda: Visible" : "Tienda: Oculta") +
            "</button>" +
          "</div>" +
          '<p class="small muted">Si hoy no hay stock o movimiento, se puede ocultar la Tienda de la navegaci&oacute;n p&uacute;blica en un clic.</p>' +
        "</section>" +

        '<section class="panel">' +
          '<h2>Bloques editables</h2>' +
          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Secci&oacute;n</th><th>Bloque</th><th>Estado</th><th>Actualizado</th><th>Acci&oacute;n</th></tr></thead>' +
              "<tbody>" +
                state.contentBlocks.map(function (b) {
                  return (
                    "<tr>" +
                      '<td><strong>' + escapeHtml(b.section) + "</strong></td>" +
                      "<td>" + escapeHtml(b.title) + "</td>" +
                      '<td><span class="badge badge--subtle">' + escapeHtml(b.status) + "</span></td>" +
                      '<td class="mono xs">' + escapeHtml(b.updated) + "</td>" +
                      '<td><button type="button" class="btn btn--sm" data-edit-content="' + escapeHtml(b.id) + '">Editar</button></td>' +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        (editing
          ? '<section class="panel panel--muted">' +
              '<div class="panel__header"><h3>Editando: ' + escapeHtml(editing.section) + "</h3><button type=\"button\" class=\"btn btn--sm\" id=\"close-content-editor\">Cerrar</button></div>" +
              '<form id="content-edit-form" class="form-grid">' +
                '<div class="field"><label for="ce-title">T&iacute;tulo del bloque</label><input id="ce-title" name="title" type="text" value="' + escapeHtml(editing.title) + '" required></div>' +
                '<div class="field"><label for="ce-body">Contenido</label><textarea id="ce-body" name="body" required>' + escapeHtml(editing.body) + "</textarea></div>" +
                '<button type="submit" class="btn btn--primary">Guardar cambios</button>' +
              "</form>" +
            "</section>"
          : ""
        ) +
      "</div>"
    );
  }

  function pageAdminConsultas() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Consultas recibidas", "#/admin/consultas");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Consultas recibidas" }],
          level: "admin",
          subnavKey: "admin",
          title: "Consultas recibidas",
          desc: "Bandeja de mensajes enviados desde el formulario público de FAQ y Contacto.",
          route: "#/admin/consultas"
        }) +

        '<div class="panel">' +
          '<div class="panel__header"><h2>Mensajes (' + state.inquiries.length + ")</h2></div>" +
          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Fecha</th><th>Remitente</th><th>Asunto</th><th>Mensaje</th><th>Estado</th><th>Acci&oacute;n</th></tr></thead>' +
              "<tbody>" +
                state.inquiries.map(function (iq) {
                  return (
                    "<tr>" +
                      '<td class="mono xs">' + escapeHtml(iq.date) + "</td>" +
                      '<td><strong>' + escapeHtml(iq.name) + '</strong><div class="xs muted">' + escapeHtml(iq.contact) + "</div></td>" +
                      "<td>" + escapeHtml(iq.subject) + "</td>" +
                      '<td class="small">' + escapeHtml(iq.message) + "</td>" +
                      '<td><span class="badge ' + (iq.status === "Respondida" ? "badge--public" : "badge--instructor") + '">' + escapeHtml(iq.status) + "</span></td>" +
                      '<td><button type="button" class="btn btn--sm" data-toggle-inquiry="' + iq.id + '">' +
                        (iq.status === "Respondida" ? "Marcar pendiente" : "Marcar respondida") +
                      "</button></td>" +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function pageAdminConsultasUsuarios() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Consultas de usuarios", "#/admin/consultas-usuarios");
    const q = state.userInquiryFilter.query.trim().toLowerCase();
    const statusF = state.userInquiryFilter.status;
    const filtered = state.userInquiries.filter(function (iq) {
      const okStatus = statusF === "all" || iq.status === statusF;
      const okQ = !q ||
        iq.userName.toLowerCase().includes(q) ||
        iq.userEmail.toLowerCase().includes(q) ||
        iq.subject.toLowerCase().includes(q) ||
        iq.message.toLowerCase().includes(q);
      return okStatus && okQ;
    });
    const replying = state.userInquiries.find(function (iq) { return iq.id === state.activeReplyInquiryId; }) || null;

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Consultas de usuarios" }],
          level: "admin",
          subnavKey: "admin",
          title: "Consultas de usuarios",
          desc: "Consultas enviadas por usuarios registrados y socios, con seguimiento y respuesta directa.",
          route: "#/admin/consultas-usuarios"
        }) +

        '<section class="panel">' +
          '<div class="toolbar">' +
            '<input type="search" id="user-inquiry-search" placeholder="Buscar por usuario, correo, asunto o mensaje..." value="' + escapeHtml(state.userInquiryFilter.query) + '">' +
            '<select id="user-inquiry-status-filter" aria-label="Filtrar por estado">' +
              '<option value="all"' + (statusF === "all" ? " selected" : "") + '>Todos los estados</option>' +
              '<option value="Pendiente"' + (statusF === "Pendiente" ? " selected" : "") + '>Pendiente</option>' +
              '<option value="Respondida"' + (statusF === "Respondida" ? " selected" : "") + '>Respondida</option>' +
            "</select>" +
          "</div>" +

          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Fecha</th><th>Usuario</th><th>Asunto</th><th>Mensaje y respuesta</th><th>Estado</th><th>Acciones</th></tr></thead>' +
              "<tbody>" +
                (filtered.length === 0
                  ? '<tr><td colspan="6" class="muted small">No se encontraron consultas para ese filtro.</td></tr>'
                  : filtered.map(function (iq) {
                      return (
                        "<tr>" +
                          '<td class="mono xs">' + escapeHtml(iq.date) + "</td>" +
                          '<td><strong>' + escapeHtml(iq.userName) + '</strong><div class="xs mono muted">' + escapeHtml(iq.userEmail) + '</div><div style="margin-top:0.25rem;">' + roleBadge(iq.userRole) + "</div></td>" +
                          "<td>" + escapeHtml(iq.subject) + "</td>" +
                          '<td class="small">' +
                            escapeHtml(iq.message) +
                            (iq.reply
                              ? '<div class="notice small" style="margin:0.45rem 0 0 0;padding:0.45rem 0.65rem;"><strong>Respuesta' + (iq.repliedAt ? ' (' + escapeHtml(iq.repliedAt) + ')' : "") + ':</strong> ' + escapeHtml(iq.reply) + "</div>"
                              : ""
                            ) +
                          "</td>" +
                          '<td><span class="badge ' + (iq.status === "Respondida" ? "badge--public" : "badge--instructor") + '">' + escapeHtml(iq.status) + "</span></td>" +
                          '<td><div class="btn-row">' +
                            '<button type="button" class="btn btn--sm btn--primary" data-reply-user-inquiry="' + iq.id + '">' + (iq.reply ? "Editar respuesta" : "Responder") + "</button>" +
                            '<button type="button" class="btn btn--sm" data-toggle-user-inquiry="' + iq.id + '">' + (iq.status === "Respondida" ? "Marcar pendiente" : "Marcar respondida") + "</button>" +
                          "</div></td>" +
                        "</tr>"
                      );
                    }).join("")
                ) +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        (replying
          ? '<section class="panel panel--muted">' +
              '<div class="panel__header">' +
                '<h3>Responder a ' + escapeHtml(replying.userName) + " &mdash; " + escapeHtml(replying.subject) + "</h3>" +
                '<button type="button" class="btn btn--sm" id="close-reply-editor">Cerrar</button>' +
              "</div>" +
              '<p class="small muted"><strong>Consulta:</strong> ' + escapeHtml(replying.message) + "</p>" +
              '<form id="reply-user-inquiry-form" class="form-grid">' +
                '<div class="field">' +
                  '<label for="rui-text">Respuesta de Administraci&oacute;n</label>' +
                  '<textarea id="rui-text" name="reply" required placeholder="Escribí la respuesta que verá el usuario en Mis consultas...">' + escapeHtml(replying.reply) + "</textarea>" +
                "</div>" +
                '<div class="btn-row">' +
                  '<button type="submit" class="btn btn--primary">Guardar respuesta</button>' +
                "</div>" +
              "</form>" +
            "</section>"
          : ""
        ) +
      "</div>"
    );
  }

  function pageAdminMetricas() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Métricas y uso del hosting", "#/admin/metricas");
    const m = state.metrics;
    const dbPct = Math.round((m.dbUsedMb / m.dbLimitMb) * 100);
    const stPct = Math.round((m.storageUsedMb / m.storageLimitMb) * 100);
    const bwPct = Math.round((m.bandwidthUsedGb / m.bandwidthLimitGb) * 100);

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Métricas y uso del hosting" }],
          level: "admin",
          subnavKey: "admin",
          title: "M&eacute;tricas y uso del hosting",
          desc: "Control de consumo del plan gratuito (Cloudflare Pages + Supabase Free) para decidir con datos si conviene migrar.",
          route: "#/admin/metricas"
        }) +

        '<div class="grid grid--4" style="margin-bottom:1.25rem;">' +
          '<div class="kpi-card">' +
            '<div class="kpi-card__label">Visitas del mes</div>' +
            '<div class="kpi-card__value">' + escapeHtml(m.visitsMonth) + "</div>" +
            '<div class="xs muted">Mes previo: ' + escapeHtml(m.visitsPrevMonth) + " (+26%)</div>" +
          "</div>" +
          '<div class="kpi-card">' +
            '<div class="kpi-card__label">Base de datos (Supabase)</div>' +
            '<div class="kpi-card__value">' + dbPct + "%</div>" +
            '<div class="progress"><div class="progress__fill" style="width:' + dbPct + '%;"></div></div>' +
            '<div class="xs mono">' + m.dbUsedMb + " / " + m.dbLimitMb + " MB</div>" +
          "</div>" +
          '<div class="kpi-card">' +
            '<div class="kpi-card__label">Archivos / PDFs</div>' +
            '<div class="kpi-card__value">' + stPct + "%</div>" +
            '<div class="progress"><div class="progress__fill progress__fill--striped" style="width:' + stPct + '%;"></div></div>' +
            '<div class="xs mono">' + m.storageUsedMb + " / " + m.storageLimitMb + " MB</div>" +
          "</div>" +
          '<div class="kpi-card">' +
            '<div class="kpi-card__label">Tr&aacute;fico mensual DB/Files</div>' +
            '<div class="kpi-card__value">' + bwPct + "%</div>" +
            '<div class="progress"><div class="progress__fill" style="width:' + bwPct + '%;"></div></div>' +
            '<div class="xs mono">' + m.bandwidthUsedGb + " / " + m.bandwidthLimitGb + " GB</div>" +
          "</div>" +
        "</div>" +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Actividad Supabase (regla de 7 d&iacute;as)</h2>' +
            '<div class="notice">' +
              '<strong>Estado:</strong> Activo &middot; ' + escapeHtml(m.lastHeartbeat) +
            "</div>" +
            '<p class="small muted">En el plan gratuito de Supabase el proyecto se pausa tras 7 d&iacute;as seguidos sin actividad. Este panel ayuda a vigilarlo.</p>' +
          "</section>" +
          '<section class="panel">' +
            '<h2>Alertas y umbrales</h2>' +
            '<ul class="small" style="display:flex;flex-direction:column;gap:0.4rem;">' +
              '<li><strong>Cloudflare Pages (web p&uacute;blica):</strong> OK &middot; Tr&aacute;fico est&aacute;tico ilimitado.</li>' +
              '<li><strong>Supabase Storage:</strong> OK (' + stPct + '% usado). Al llegar al 80% evaluar limpieza o plan Pro.</li>' +
              '<li><strong>Videos:</strong> OK &middot; Embebidos en YouTube (0 MB consumidos en hosting).</li>' +
            "</ul>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageAdminParametros() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Parámetros generales", "#/admin/parametros");
    const sp = state.siteParams;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Parámetros generales" }],
          level: "admin",
          subnavKey: "admin",
          title: "Par&aacute;metros generales",
          desc: "Un solo lugar para actualizar ubicación, WhatsApp, correo, redes y texto del pie de página en todo el sitio.",
          route: "#/admin/parametros"
        }) +

        '<section class="panel">' +
          '<div class="panel__header">' +
            '<h2>Estado del campo (Inicio)</h2>' +
            '<span class="field-open-pill ' + (state.fieldOpen.isOpen ? "field-open-pill--open" : "field-open-pill--closed") + '">' +
              (state.fieldOpen.isOpen ? "ABIERTO" : "CERRADO") +
            "</span>" +
          "</div>" +
          '<p class="small muted">Defin&iacute; si el cartel de la izquierda en Inicio muestra el campo como abierto o cerrado.</p>' +
          '<form id="field-open-form" class="form-grid">' +
            '<div class="form-row">' +
              '<div class="field">' +
                '<label for="fo-status">Estado</label>' +
                '<select id="fo-status" name="isOpen">' +
                  '<option value="open"' + (state.fieldOpen.isOpen ? " selected" : "") + '>Abierto</option>' +
                  '<option value="closed"' + (!state.fieldOpen.isOpen ? " selected" : "") + '>Cerrado</option>' +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label for="fo-note">Nota breve (opcional)</label>' +
                '<input id="fo-note" name="note" type="text" value="' + escapeHtml(state.fieldOpen.note) + '" placeholder="Ej: Predio disponible para actividad.">' +
              "</div>" +
            "</div>" +
            '<div class="btn-row">' +
              '<button type="submit" class="btn btn--primary">Guardar estado</button>' +
              '<button type="button" class="btn" data-toggle-field-open>' +
                (state.fieldOpen.isOpen ? "Cerrar campo" : "Abrir campo") +
              "</button>" +
            "</div>" +
          "</form>" +
        "</section>" +

        '<section class="panel">' +
          '<form id="params-form" class="form-grid">' +
            '<div class="field"><label for="sp-predio">Ubicaci&oacute;n del predio</label><input id="sp-predio" name="predio" type="text" required value="' + escapeHtml(sp.predio) + '"></div>' +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-ciudad">Localidad / Provincia</label><input id="sp-ciudad" name="ciudad" type="text" required value="' + escapeHtml(sp.ciudad) + '"></div>' +
              '<div class="field"><label for="sp-wa">WhatsApp</label><input id="sp-wa" name="whatsapp" type="text" required value="' + escapeHtml(sp.whatsapp) + '"></div>' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-email">Correo electr&oacute;nico</label><input id="sp-email" name="email" type="email" required value="' + escapeHtml(sp.email) + '"></div>' +
              '<div class="field"><label for="sp-ig">Instagram</label><input id="sp-ig" name="instagram" type="text" value="' + escapeHtml(sp.instagram) + '"></div>' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-yt">YouTube</label><input id="sp-yt" name="youtube" type="text" value="' + escapeHtml(sp.youtube) + '"></div>' +
              '<div class="field"><label for="sp-note">Texto institucional del pie</label><input id="sp-note" name="footerNote" type="text" value="' + escapeHtml(sp.footerNote) + '"></div>' +
            "</div>" +
            '<div class="btn-row">' +
              '<button type="submit" class="btn btn--primary">Guardar y actualizar pie de p&aacute;gina</button>' +
            "</div>" +
          "</form>" +
        "</section>" +
      "</div>"
    );
  }

  function pageMapa() {
    function nodeLink(label, route, level, requiredRole) {
      const cls = "sm-node sm-node--" + level;
      const reqAttr = requiredRole ? ' data-map-role="' + requiredRole + '"' : "";
      return (
        '<a href="' + route + '" class="' + cls + '"' + reqAttr + ">" +
          "<span>" + escapeHtml(label) + "</span>" +
        "</a>"
      );
    }

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Mapa del sitio" }],
          level: "public",
          title: "Mapa del sitio",
          desc: "Distribución completa de secciones y niveles de acceso. Hacé clic en cualquier bloque para abrirla.",
          route: "#/mapa"
        }) +

        '<div class="toolbar">' +
          '<label class="small" style="display:inline-flex;align-items:center;gap:0.45rem;cursor:pointer;">' +
            '<input type="checkbox" id="auto-switch-map"' + (state.autoSwitchFromMap ? " checked" : "") + '>' +
            '<span>Cambiar vista de rol autom&aacute;ticamente al abrir secciones privadas</span>' +
          "</label>" +
        "</div>" +

        '<div class="sitemap-tree">' +
          '<div class="sm-layout">' +
            '<div class="sm-root-col">' +
              '<a href="#/inicio" class="sm-node sm-node--root">' +
                '<strong>Inicio</strong>' +
                '<strong>VOL&Aacute; / ADMA</strong>' +
                '<small>Cartelera de novedades &middot; Qui&eacute;nes somos &middot; Ubicaci&oacute;n</small>' +
              "</a>" +
            "</div>" +

            '<div class="sm-groups">' +
              '<div class="sm-row">' +
                nodeLink("Vuelos y Cursos", "#/vuelos/bautismo", "public") +
                '<div class="sm-children">' +
                  nodeLink("Vuelos bautismo", "#/vuelos/bautismo", "public") +
                  nodeLink("Curso de piloto (inicial / adaptación)", "#/vuelos/cursos", "public") +
                  nodeLink("Cómo asociarse", "#/vuelos/asociarse", "public") +
                "</div>" +
              "</div>" +

              '<div class="sm-row">' + nodeLink("Clima y estado del campo", "#/clima", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Preguntas frecuentes y Contacto", "#/contacto", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Tienda / Equipamiento (opcional)", "#/tienda", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Ingresar", "#/login", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Registrarse", "#/registro", "public") + '<div></div></div>' +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Mi cuenta (Rol Usuario)", "#/cuenta", "usuario", "usuario") +
                '<div class="sm-children">' +
                  nodeLink("Mi cuenta", "#/cuenta", "usuario", "usuario") +
                  nodeLink("Mis consultas", "#/cuenta/consultas", "usuario", "usuario") +
                "</div>" +
              "</div>" +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Sector Socios y Alumnos", "#/socios/comunicados", "socio", "socio") +
                '<div class="sm-children">' +
                  nodeLink("Comunicados internos", "#/socios/comunicados", "socio", "socio") +
                  nodeLink("Manuales e instructivos", "#/socios/manuales", "socio", "socio") +
                  nodeLink("Reglamentos y documentos", "#/socios/reglamentos", "socio", "socio") +
                  nodeLink("Mi cuenta", "#/socios/cuenta", "socio", "socio") +
                "</div>" +
              "</div>" +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Panel de Instructor", "#/instructor/novedades", "instructor", "instructor") +
                '<div class="sm-children">' +
                  nodeLink("Cargar novedades", "#/instructor/novedades", "instructor", "instructor") +
                  nodeLink("Actualizar clima y campo", "#/instructor/clima", "instructor", "instructor") +
                  nodeLink("Subir manuales y avisos", "#/instructor/manuales", "instructor", "instructor") +
                "</div>" +
              "</div>" +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Administración", "#/admin/usuarios", "admin", "admin") +
                '<div class="sm-children">' +
                  nodeLink("Usuarios y roles", "#/admin/usuarios", "admin", "admin") +
                  nodeLink("Gestión de contenido", "#/admin/contenido", "admin", "admin") +
                  nodeLink("Consultas recibidas", "#/admin/consultas", "admin", "admin") +
                  nodeLink("Consultas de usuarios", "#/admin/consultas-usuarios", "admin", "admin") +
                  nodeLink("Métricas y uso del hosting", "#/admin/metricas", "admin", "admin") +
                  nodeLink("Parámetros generales", "#/admin/parametros", "admin", "admin") +
                "</div>" +
              "</div>" +
            "</div>" +
          "</div>" +

          '<div class="sm-footer-bar">' +
            'Pie de p&aacute;gina fijo en todo el sitio: ubicaci&oacute;n del predio, WhatsApp, correo y redes sociales.' +
          "</div>" +

          '<div class="sm-legend" aria-label="Leyenda de niveles de acceso">' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--public"></span> Acceso p&uacute;blico</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--usuario"></span> Rol Usuario</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--socio"></span> Rol Alumno / Socio</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--instructor"></span> Rol Instructor / Colaborador (opcional)</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--admin"></span> Rol Administrador</span>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
     Router Map
     ------------------------------------------------------------------------ */
  const ROUTES = {
    "#/inicio": { nav: "inicio", render: pageInicio },
    "#/novedades": { nav: "inicio", render: pageNovedades },
    "#/vuelos/bautismo": { nav: "vuelos", render: pageVuelosBautismo },
    "#/vuelos/cursos": { nav: "vuelos", render: pageVuelosCursos },
    "#/vuelos/asociarse": { nav: "vuelos", render: pageVuelosAsociarse },
    "#/clima": { nav: "clima", render: pageClima },
    "#/contacto": { nav: "contacto", render: pageContacto },
    "#/tienda": { nav: "tienda", render: pageTienda },
    "#/login": { nav: "login", render: pageLogin },
    "#/registro": { nav: "registro", render: pageRegistro },
    "#/cuenta": { nav: "cuenta", render: pageUsuarioCuenta },
    "#/cuenta/consultas": { nav: "cuenta", render: pageUsuarioConsultas },
    "#/socios/comunicados": { nav: "socios", render: pageSociosComunicados },
    "#/socios/manuales": { nav: "socios", render: pageSociosManuales },
    "#/socios/reglamentos": { nav: "socios", render: pageSociosReglamentos },
    "#/socios/cuenta": { nav: "socios", render: pageSociosCuenta },
    "#/instructor/novedades": { nav: "instructor", render: pageInstructorNovedades },
    "#/instructor/clima": { nav: "instructor", render: pageInstructorClima },
    "#/instructor/manuales": { nav: "instructor", render: pageInstructorManuales },
    "#/admin/usuarios": { nav: "admin", render: pageAdminUsuarios },
    "#/admin/contenido": { nav: "admin", render: pageAdminContenido },
    "#/admin/consultas": { nav: "admin", render: pageAdminConsultas },
    "#/admin/consultas-usuarios": { nav: "admin", render: pageAdminConsultasUsuarios },
    "#/admin/metricas": { nav: "admin", render: pageAdminMetricas },
    "#/admin/parametros": { nav: "admin", render: pageAdminParametros },
    "#/mapa": { nav: "mapa", render: pageMapa }
  };

  const ALIASES = {
    "": "#/inicio",
    "#": "#/inicio",
    "#/": "#/inicio",
    "#/club": "#/inicio",
    "#/club/historia": "#/inicio",
    "#/club/ubicacion": "#/inicio",
    "#/galeria": "#/inicio",
    "#/vuelos": "#/vuelos/bautismo",
    "#/socios": "#/socios/comunicados",
    "#/instructor": "#/instructor/novedades",
    "#/admin": "#/admin/usuarios"
  };

  function getCurrentRoute() {
    const raw = window.location.hash || "#/inicio";
    const resolved = ALIASES[raw] || raw;
    return ROUTES[resolved] ? resolved : "#/inicio";
  }

  /* ------------------------------------------------------------------------
     Persistent Chrome Rendering
     ------------------------------------------------------------------------ */
  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    const sp = state.siteParams;
    el.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div class="footer-col">' +
            '<h3>Ubicaci&oacute;n del predio</h3>' +
            '<p>' + escapeHtml(sp.predio) + "</p>" +
            '<p>' + escapeHtml(sp.ciudad) + "</p>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h3>Contacto directo</h3>' +
            "<ul>" +
              '<li>WhatsApp: <strong class="mono">' + escapeHtml(sp.whatsapp) + "</strong></li>" +
              '<li>Correo: ' + escapeHtml(sp.email) + "</li>" +
              '<li><a href="#/contacto">Formulario y FAQ</a></li>' +
            "</ul>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h3>Redes sociales</h3>' +
            "<ul>" +
              '<li>Instagram: ' + escapeHtml(sp.instagram) + "</li>" +
              '<li>YouTube: ' + escapeHtml(sp.youtube) + "</li>" +
            "</ul>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h3>Accesos</h3>' +
            "<ul>" +
              '<li><a href="#/mapa">Mapa del sitio</a></li>' +
              '<li><a href="#/clima">Clima y estado del campo</a></li>' +
              '<li><a href="#/login">Ingresar al sector privado</a></li>' +
              '<li><a href="#/registro">Registrarse</a></li>' +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<div class="footer-bottom">' +
          '<span>' + escapeHtml(sp.footerNote) + "</span>" +
          '<span>&copy; 2026 VOL&Aacute; / A.D.M.A.</span>' +
        "</div>" +
      "</div>";
  }

  function updateChrome() {
    const route = getCurrentRoute();
    const meta = ROUTES[route];

    // Role switcher buttons
    document.querySelectorAll(".role-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-role") === state.role);
    });

    // Map link active
    const mapLink = document.getElementById("proto-map-link");
    if (mapLink) mapLink.classList.toggle("is-active", route === "#/mapa");

    // Optional store link visibility
    const storeItem = document.getElementById("nav-tienda-item");
    if (storeItem) storeItem.style.display = state.showStore ? "" : "none";

    // Public nav active state
    document.querySelectorAll("#nav-list-public [data-nav]").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-nav") === meta.nav);
    });

    // Dropdown item active state
    document.querySelectorAll(".nav-dropdown a").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === route);
    });

    // Auth area
    const navAuth = document.getElementById("nav-auth");
    if (navAuth) {
      if (state.role === "visitor") {
        navAuth.innerHTML =
          '<a href="#/registro" class="btn btn--sm">Registrarse</a>' +
          '<a href="#/login" class="btn btn--sm btn--primary">Ingresar</a>';
      } else {
        const rm = ROLE_META[state.role];
        const activeUser = getActiveUser();
        navAuth.innerHTML =
          '<span class="user-chip"><span>' + escapeHtml(rm.shortLabel) + ':</span> <strong>' + escapeHtml(activeUser.name) + "</strong></span>" +
          '<button type="button" class="btn btn--sm" id="logout-btn">Salir</button>';
      }
    }

    // Private nav strip
    const strip = document.getElementById("private-nav-strip");
    const stripLinks = document.getElementById("private-nav-links");
    if (strip && stripLinks) {
      if (state.role === "visitor") {
        strip.hidden = true;
        stripLinks.innerHTML = "";
      } else {
        strip.hidden = false;
        const links = [];
        links.push('<span class="private-nav-strip__label">Sectores habilitados:</span>');
        if (state.role === "usuario") {
          links.push('<a href="#/cuenta" class="private-link private-link--usuario' + (route === "#/cuenta" ? " is-active" : "") + '">Mi cuenta</a>');
          links.push('<a href="#/cuenta/consultas" class="private-link private-link--usuario' + (route === "#/cuenta/consultas" ? " is-active" : "") + '">Mis consultas</a>');
        }
        if (roleHasAccess("socio")) {
          links.push('<a href="#/socios/comunicados" class="private-link private-link--socio' + (meta.nav === "socios" ? " is-active" : "") + '">Sector Socios y Alumnos</a>');
        }
        if (roleHasAccess("instructor")) {
          links.push('<a href="#/instructor/novedades" class="private-link private-link--instructor' + (meta.nav === "instructor" ? " is-active" : "") + '">Panel de Instructor</a>');
        }
        if (roleHasAccess("admin")) {
          links.push('<a href="#/admin/usuarios" class="private-link private-link--admin' + (meta.nav === "admin" ? " is-active" : "") + '">Administraci&oacute;n</a>');
        }
        stripLinks.innerHTML = links.join("");
      }
    }

    renderFooter();
  }

  function renderCurrentRoute(scrollTop) {
    const raw = window.location.hash || "#/inicio";
    if (ALIASES[raw] && raw !== "#/inicio") {
      window.location.replace(ALIASES[raw]);
      return;
    }

    const route = getCurrentRoute();
    const app = document.getElementById("app");
    if (app) {
      app.innerHTML = ROUTES[route].render();
    }

    updateChrome();
    closeMobileMenus();
    if (scrollTop) {
      window.scrollTo(0, 0);
    }
  }

  function closeMobileMenus() {
    const nav = document.getElementById("site-nav");
    const toggle = document.getElementById("nav-toggle");
    if (nav) nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
      li.classList.remove("is-open");
    });
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    // Role switcher in prototype bar
    const roleBtn = e.target.closest(".role-btn");
    if (roleBtn) {
      state.loggedInUser = null;
      setRole(roleBtn.getAttribute("data-role"));
      renderCurrentRoute(false);
      return;
    }

    // Switch role button inside access gate
    const switchBtn = e.target.closest("[data-switch-role]");
    if (switchBtn) {
      setRole(switchBtn.getAttribute("data-switch-role"));
      renderCurrentRoute(false);
      return;
    }

    // One-click role + route jump
    const goBtn = e.target.closest("[data-go-role][data-go-route]");
    if (goBtn) {
      setRole(goBtn.getAttribute("data-go-role"));
      window.location.hash = goBtn.getAttribute("data-go-route");
      return;
    }

    // Sitemap node auto role switch
    const mapNode = e.target.closest("[data-map-role]");
    if (mapNode && state.autoSwitchFromMap) {
      const req = mapNode.getAttribute("data-map-role");
      if (!roleHasAccess(req)) {
        setRole(req, true);
        showToast("Vista cambiada a " + ROLE_META[req].label + ".");
      }
      return;
    }

    // Logout
    if (e.target.closest("#logout-btn")) {
      state.loggedInUser = null;
      setRole("visitor", true);
      showToast("Sesión cerrada.");
      renderCurrentRoute(false);
      return;
    }

    // Mobile hamburger toggle
    const navToggle = e.target.closest("#nav-toggle");
    if (navToggle) {
      const nav = document.getElementById("site-nav");
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }

    // Dropdown toggle
    const ddToggle = e.target.closest(".nav-dropdown-toggle");
    if (ddToggle) {
      const parent = ddToggle.closest(".nav-item--has-menu");
      const wasOpen = parent.classList.contains("is-open");
      document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
        li.classList.remove("is-open");
        const btn = li.querySelector(".nav-dropdown-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        parent.classList.add("is-open");
        ddToggle.setAttribute("aria-expanded", "true");
      }
      return;
    }

    // FAQ accordion
    const faqBtn = e.target.closest("[data-faq-index]");
    if (faqBtn) {
      const idx = parseInt(faqBtn.getAttribute("data-faq-index"), 10);
      state.openFaqIndex = state.openFaqIndex === idx ? -1 : idx;
      renderCurrentRoute(false);
      return;
    }

    // Toast demo buttons
    const toastBtn = e.target.closest("[data-toast]");
    if (toastBtn) {
      showToast(toastBtn.getAttribute("data-toast"));
      return;
    }

    // Admin user status actions
    const statusBtn = e.target.closest("[data-user-status-id]");
    if (statusBtn) {
      const uid = parseInt(statusBtn.getAttribute("data-user-status-id"), 10);
      const next = statusBtn.getAttribute("data-next-status");
      const user = state.users.find(function (u) { return u.id === uid; });
      if (user) {
        user.status = next;
        showToast("Usuario " + user.name + " actualizado a estado: " + next);
        renderCurrentRoute(false);
      }
      return;
    }

    // Admin content edit toggle
    const editContentBtn = e.target.closest("[data-edit-content]");
    if (editContentBtn) {
      state.activeContentId = editContentBtn.getAttribute("data-edit-content");
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("#close-content-editor")) {
      state.activeContentId = null;
      renderCurrentRoute(false);
      return;
    }

    // Noticeboard carousel arrows (Inicio)
    if (e.target.closest("[data-news-prev]")) {
      state.newsOffset = Math.max(0, state.newsOffset - 1);
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("[data-news-next]")) {
      const maxOffset = Math.max(0, state.news.length - 3);
      state.newsOffset = Math.min(maxOffset, state.newsOffset + 1);
      renderCurrentRoute(false);
      return;
    }

    // Delete news item from noticeboard (Instructor / Admin)
    const delNewsBtn = e.target.closest("[data-delete-news]");
    if (delNewsBtn) {
      if (!roleHasAccess("instructor")) return;
      const nid = parseInt(delNewsBtn.getAttribute("data-delete-news"), 10);
      state.news = state.news.filter(function (n) { return n.id !== nid; });
      state.newsOffset = Math.min(state.newsOffset, Math.max(0, state.news.length - 3));
      showToast("Novedad quitada de la cartelera.");
      renderCurrentRoute(false);
      return;
    }

    // Toggle field open/closed (Admin only)
    if (e.target.closest("[data-toggle-field-open]")) {
      if (!roleHasAccess("admin")) {
        showToast("Solo Administración puede cambiar el estado del campo.");
        return;
      }
      const nextOpen = !state.fieldOpen.isOpen;
      state.fieldOpen.isOpen = nextOpen;
      state.fieldOpen.updatedAt = formatNow();
      if (state.fieldOpen.note === "Predio disponible para actividad." || state.fieldOpen.note === "Predio cerrado por el momento.") {
        state.fieldOpen.note = nextOpen ? "Predio disponible para actividad." : "Predio cerrado por el momento.";
      }
      showToast(nextOpen ? "Campo marcado como ABIERTO." : "Campo marcado como CERRADO.");
      renderCurrentRoute(false);
      return;
    }

    // Toggle optional store
    if (e.target.closest("#toggle-store-btn")) {
      state.showStore = !state.showStore;
      showToast(state.showStore ? "Sección Tienda activada en la navegación." : "Sección Tienda ocultada de la navegación.");
      renderCurrentRoute(false);
      return;
    }

    // Toggle inquiry status
    const iqBtn = e.target.closest("[data-toggle-inquiry]");
    if (iqBtn) {
      const iqId = parseInt(iqBtn.getAttribute("data-toggle-inquiry"), 10);
      const iq = state.inquiries.find(function (item) { return item.id === iqId; });
      if (iq) {
        iq.status = iq.status === "Respondida" ? "Pendiente" : "Respondida";
        showToast("Consulta marcada como: " + iq.status);
        renderCurrentRoute(false);
      }
      return;
    }

    // Admin user inquiry reply / status actions
    const replyUserIqBtn = e.target.closest("[data-reply-user-inquiry]");
    if (replyUserIqBtn) {
      if (!roleHasAccess("admin")) return;
      state.activeReplyInquiryId = parseInt(replyUserIqBtn.getAttribute("data-reply-user-inquiry"), 10);
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("#close-reply-editor")) {
      state.activeReplyInquiryId = null;
      renderCurrentRoute(false);
      return;
    }

    const toggleUserIqBtn = e.target.closest("[data-toggle-user-inquiry]");
    if (toggleUserIqBtn) {
      if (!roleHasAccess("admin")) return;
      const iqId = parseInt(toggleUserIqBtn.getAttribute("data-toggle-user-inquiry"), 10);
      const iq = state.userInquiries.find(function (item) { return item.id === iqId; });
      if (iq) {
        iq.status = iq.status === "Respondida" ? "Pendiente" : "Respondida";
        showToast("Consulta de usuario marcada como: " + iq.status);
        renderCurrentRoute(false);
      }
      return;
    }

    // Close open dropdown if clicking outside
    if (!e.target.closest(".nav-item--has-menu")) {
      document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
        li.classList.remove("is-open");
      });
    }
  });

  document.addEventListener("change", function (e) {
    // Auto switch checkbox on sitemap page
    if (e.target.id === "auto-switch-map") {
      state.autoSwitchFromMap = e.target.checked;
      return;
    }

    // Manual category filter
    if (e.target.id === "manual-category") {
      state.manualFilter.category = e.target.value;
      renderCurrentRoute(false);
      return;
    }

    // Admin user filters
    if (e.target.id === "user-role-filter") {
      state.userFilter.role = e.target.value;
      renderCurrentRoute(false);
      return;
    }
    if (e.target.id === "user-status-filter") {
      state.userFilter.status = e.target.value;
      renderCurrentRoute(false);
      return;
    }

    // Admin user inquiry status filter
    if (e.target.id === "user-inquiry-status-filter") {
      state.userInquiryFilter.status = e.target.value;
      renderCurrentRoute(false);
      return;
    }

    // Inline user role selector
    const roleSelect = e.target.closest("[data-user-role-id]");
    if (roleSelect) {
      const uid = parseInt(roleSelect.getAttribute("data-user-role-id"), 10);
      const user = state.users.find(function (u) { return u.id === uid; });
      if (user) {
        user.role = roleSelect.value;
        if (state.loggedInUser && state.loggedInUser.id === user.id) {
          state.loggedInUser = user;
        }
        showToast("Rol de " + user.name + " cambiado a: " + roleDisplayName(user.role));
        renderCurrentRoute(false);
      }
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "manual-search") {
      state.manualFilter.query = e.target.value;
      renderCurrentRoute(false);
      const next = document.getElementById("manual-search");
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
      return;
    }

    if (e.target.id === "user-search") {
      state.userFilter.query = e.target.value;
      renderCurrentRoute(false);
      const next = document.getElementById("user-search");
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
      return;
    }

    if (e.target.id === "user-inquiry-search") {
      state.userInquiryFilter.query = e.target.value;
      renderCurrentRoute(false);
      const next = document.getElementById("user-inquiry-search");
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    }
  });

  document.addEventListener("submit", function (e) {
    const form = e.target;

    // Contact form
    if (form.id === "contact-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const contact = String(fd.get("contact") || "").trim();
      const subject = String(fd.get("subject") || "").trim();
      const message = String(fd.get("message") || "").trim();
      state.inquiries.unshift({
        id: Date.now(),
        date: formatNow(),
        name: name,
        contact: contact,
        subject: subject,
        message: message,
        status: "Pendiente"
      });
      if (state.role !== "visitor") {
        const active = getActiveUser();
        state.userInquiries.unshift({
          id: Date.now() + 1,
          date: formatNow(),
          userName: active.name,
          userEmail: active.email,
          userRole: state.role,
          subject: subject,
          message: message,
          status: "Pendiente",
          reply: "",
          repliedAt: ""
        });
      }
      form.reset();
      showToast("Consulta enviada. Te responderemos a la brevedad.");
      return;
    }

    // Registered user inquiry form (#/cuenta/consultas)
    if (form.id === "user-inquiry-form") {
      e.preventDefault();
      if (!roleHasAccess("usuario")) {
        showToast("Iniciá sesión para enviar consultas.");
        return;
      }
      const fd = new FormData(form);
      const active = getActiveUser();
      state.userInquiries.unshift({
        id: Date.now(),
        date: formatNow(),
        userName: active.name,
        userEmail: active.email,
        userRole: state.role,
        subject: String(fd.get("subject") || "Otra consulta").trim(),
        message: String(fd.get("message") || "").trim(),
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      });
      showToast("Consulta enviada a Administración.");
      renderCurrentRoute(false);
      return;
    }

    // Admin reply to user inquiry (#/admin/consultas-usuarios)
    if (form.id === "reply-user-inquiry-form") {
      e.preventDefault();
      if (!roleHasAccess("admin")) return;
      const fd = new FormData(form);
      const replyText = String(fd.get("reply") || "").trim();
      const iq = state.userInquiries.find(function (item) { return item.id === state.activeReplyInquiryId; });
      if (iq) {
        iq.reply = replyText;
        iq.repliedAt = formatNow();
        iq.status = "Respondida";
        showToast("Respuesta guardada para " + iq.userName + ".");
      }
      state.activeReplyInquiryId = null;
      renderCurrentRoute(false);
      return;
    }

    // Login form
    if (form.id === "login-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const landingByRole = {
        admin: "#/admin/usuarios",
        instructor: "#/instructor/novedades",
        socio: "#/socios/comunicados",
        usuario: "#/cuenta"
      };
      const existing = state.users.find(function (u) { return u.email.toLowerCase() === email; });
      if (existing) {
        if (existing.status === "Suspendido") {
          showToast("Esta cuenta está suspendida. Comunicate con Administración.");
          return;
        }
        state.loggedInUser = existing;
        setRole(existing.role, true);
        showToast("Sesión iniciada como " + roleDisplayName(existing.role) + ".");
        window.location.hash = landingByRole[existing.role] || "#/cuenta";
        return;
      }
      state.loggedInUser = null;
      let targetRole = "usuario";
      if (email.includes("admin")) {
        targetRole = "admin";
      } else if (email.includes("instructor")) {
        targetRole = "instructor";
      } else if (email.includes("socio")) {
        targetRole = "socio";
      }
      setRole(targetRole, true);
      showToast("Sesión iniciada como " + roleDisplayName(targetRole) + ".");
      window.location.hash = landingByRole[targetRole];
      return;
    }

    // Register form
    if (form.id === "register-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const pass = String(fd.get("password") || "");
      const pass2 = String(fd.get("passwordConfirm") || "");
      if (pass !== pass2) {
        showToast("Las contraseñas no coinciden.");
        return;
      }
      const duplicate = state.users.some(function (u) { return u.email.toLowerCase() === email; });
      if (duplicate) {
        showToast("Ya existe una cuenta registrada con ese correo.");
        return;
      }
      const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        role: "usuario",
        status: "Activo",
        joined: formatNow().split(" ")[0]
      };
      state.users.unshift(newUser);
      state.loggedInUser = newUser;
      setRole("usuario", true);
      showToast("Cuenta creada. Sesión iniciada como Usuario.");
      window.location.hash = "#/cuenta";
      return;
    }

    // Account profile form
    if (form.id === "account-form") {
      e.preventDefault();
      showToast("Datos personales actualizados.");
      return;
    }

    // Password change form
    if (form.id === "password-form") {
      e.preventDefault();
      form.reset();
      showToast("Contraseña actualizada.");
      return;
    }

    // Instructor news form
    if (form.id === "news-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.news.unshift({
        id: Date.now(),
        date: formatNow().split(" ")[0],
        title: String(fd.get("title") || "").trim(),
        summary: String(fd.get("summary") || "").trim()
      });
      state.newsOffset = 0;
      showToast("Novedad publicada en la cartelera de Inicio.");
      renderCurrentRoute(false);
      return;
    }

    // Instructor field status form
    if (form.id === "field-status-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const isOpen = String(fd.get("isOpen") || "open") === "open";
      const note = String(fd.get("note") || "").trim();
      state.fieldOpen = {
        isOpen: isOpen,
        note: note,
        updatedAt: formatNow()
      };
      showToast(isOpen ? "Estado del campo actualizado: ABIERTO." : "Estado del campo actualizado: CERRADO.");
      renderCurrentRoute(false);
      return;
    }

    // Instructor announcement form
    if (form.id === "announcement-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.announcements.unshift({
        id: Date.now(),
        date: formatNow().split(" ")[0],
        tag: String(fd.get("tag") || "Aviso"),
        title: String(fd.get("title") || "").trim(),
        body: String(fd.get("body") || "").trim()
      });
      form.reset();
      showToast("Comunicado interno publicado en Sector Socios.");
      return;
    }

    // Instructor manual form
    if (form.id === "manual-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.manuals.unshift({
        id: Date.now(),
        title: String(fd.get("title") || "").trim(),
        category: String(fd.get("category") || "PDF / Manual"),
        updated: formatNow().split(" ")[0],
        size: String(fd.get("size") || "1.0 MB").trim() || "1.0 MB"
      });
      form.reset();
      showToast("Material agregado en Sector Socios → Manuales e instructivos.");
      return;
    }

    // Admin new user form
    if (form.id === "new-user-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.users.unshift({
        id: Date.now(),
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        role: String(fd.get("role") || "socio"),
        status: "Activo",
        joined: formatNow().split(" ")[0]
      });
      showToast("Usuario dado de alta.");
      renderCurrentRoute(false);
      return;
    }

    // Admin content edit form
    if (form.id === "content-edit-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const block = state.contentBlocks.find(function (b) { return b.id === state.activeContentId; });
      if (block) {
        block.title = String(fd.get("title") || "").trim();
        block.body = String(fd.get("body") || "").trim();
        block.updated = formatNow().split(" ")[0];
        showToast("Bloque «" + block.section + "» guardado.");
      }
      state.activeContentId = null;
      renderCurrentRoute(false);
      return;
    }

    // Admin field open/closed form
    if (form.id === "field-open-form") {
      e.preventDefault();
      if (!roleHasAccess("admin")) {
        showToast("Solo Administración puede cambiar el estado del campo.");
        return;
      }
      const fd = new FormData(form);
      const isOpen = String(fd.get("isOpen") || "open") === "open";
      const note = String(fd.get("note") || "").trim();
      state.fieldOpen = {
        isOpen: isOpen,
        note: note,
        updatedAt: formatNow()
      };
      showToast(isOpen ? "Estado actualizado: ABIERTO." : "Estado actualizado: CERRADO.");
      renderCurrentRoute(false);
      return;
    }

    // Admin global parameters form
    if (form.id === "params-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.siteParams = {
        predio: String(fd.get("predio") || "").trim(),
        ciudad: String(fd.get("ciudad") || "").trim(),
        whatsapp: String(fd.get("whatsapp") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        instagram: String(fd.get("instagram") || "").trim(),
        youtube: String(fd.get("youtube") || "").trim(),
        footerNote: String(fd.get("footerNote") || "").trim()
      };
      renderFooter();
      showToast("Parámetros guardados. Pie de página actualizado en todo el sitio.");
    }
  });

  window.addEventListener("hashchange", function () {
    renderCurrentRoute(true);
  });

  // Initial render
  if (!window.location.hash) {
    window.location.hash = "#/inicio";
  }
  renderCurrentRoute(false);
})();
