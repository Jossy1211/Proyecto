document.addEventListener("DOMContentLoaded", () => {
  console.log("Sitio web Construction RNC Technology S.A. cargado correctamente.");

  // --- 1. VALIDACIÓN, CÁLCULO DE EDAD OCULTA Y API REST EXTERNA (CONTACTO) ---
  const inputNombre = document.getElementById("nombreCompleto");
  const inputEmail = document.getElementById("correoElectronico");
  const inputFecha = document.getElementById("fechaNacimiento");
  const inputEdadOculta = document.getElementById("edadOculta");
  const infoEdadVisual = document.getElementById("infoEdadVisual");
  const inputRango = document.getElementById("rangoIngreso");
  const valorRango = document.getElementById("valorRango");
  const checksGrado = Array.from(document.querySelectorAll(".grado-check"));
  const radiosGenero = Array.from(document.querySelectorAll('input[name="Genero"]'));
  const form = document.getElementById("formContacto");

  function limpiarMensajesNativos() {
    if (inputNombre) inputNombre.setCustomValidity("");
    if (inputEmail) inputEmail.setCustomValidity("");
    if (inputFecha) inputFecha.setCustomValidity("");
    radiosGenero.forEach((r) => r.setCustomValidity(""));
    checksGrado.forEach((c) => c.setCustomValidity(""));
  }

  [inputNombre, inputEmail, inputFecha].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => el.setCustomValidity(""));
    el.addEventListener("change", () => el.setCustomValidity(""));
  });

  radiosGenero.forEach((r) => {
    r.addEventListener("change", () => radiosGenero.forEach((item) => item.setCustomValidity("")));
  });

  checksGrado.forEach((cb) => {
    cb.addEventListener("change", () => checksGrado.forEach((item) => item.setCustomValidity("")));
  });

  if (inputRango && valorRango) {
    inputRango.addEventListener("input", () => {
      const monto = Number(inputRango.value).toLocaleString("es-CR");
      valorRango.textContent = `¢${monto}`;
    });
  }

  if (inputFecha && inputEdadOculta) {
    inputFecha.addEventListener("change", () => {
      if (!inputFecha.value) {
        inputEdadOculta.value = "";
        if (infoEdadVisual) infoEdadVisual.textContent = "";
        return;
      }

      const hoy = new Date();
      const nacimiento = new Date(`${inputFecha.value}T00:00:00`);
      let edad = hoy.getFullYear() - nacimiento.getFullYear();
      const mes = hoy.getMonth() - nacimiento.getMonth();

      if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
      }

      if (edad >= 0 && !isNaN(edad)) {
        inputEdadOculta.value = edad;
        if (infoEdadVisual) {
          infoEdadVisual.textContent = `Edad calculada (almacenada en campo oculto): ${edad} años`;
        }
      } else {
        inputEdadOculta.value = "";
        if (infoEdadVisual) infoEdadVisual.textContent = "";
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      limpiarMensajesNativos();

      const nombre = inputNombre?.value.trim() || "";
      const email = inputEmail?.value.trim() || "";
      const edad = inputEdadOculta?.value || "";
      const generoSeleccionado = document.querySelector('input[name="Genero"]:checked');
      const gradosSeleccionados = checksGrado.filter((cb) => cb.checked).map((cb) => cb.value);

      if (!nombre) {
        inputNombre.setCustomValidity("Complete este campo.");
        inputNombre.reportValidity();
        return;
      }

      if (!email) {
        inputEmail.setCustomValidity("Complete este campo.");
        inputEmail.reportValidity();
        return;
      }

      if (inputEmail.validity.typeMismatch) {
        inputEmail.setCustomValidity("Ingrese un correo electrónico válido.");
        inputEmail.reportValidity();
        return;
      }

      if (!inputFecha?.value || !edad) {
        inputFecha.setCustomValidity("Complete su fecha de nacimiento.");
        inputFecha.reportValidity();
        return;
      }

      if (!generoSeleccionado) {
        radiosGenero[0].setCustomValidity("Seleccione una opción de género.");
        radiosGenero[0].reportValidity();
        return;
      }

      if (gradosSeleccionados.length === 0) {
        checksGrado[0].setCustomValidity("Seleccione al menos un grado académico.");
        checksGrado[0].reportValidity();
        return;
      }

      const inputGradosOculto = document.getElementById("gradosAcademicosSeleccionados");
      if (inputGradosOculto) {
        inputGradosOculto.value = gradosSeleccionados.join(", ");
      }

      const rangoTexto = valorRango ? valorRango.textContent : "No especificado";
      const resultado = document.getElementById("resultadoFormulario");
      const btnSubmit = form.querySelector('button[type="submit"]');

      if (btnSubmit) {
        btnSubmit.disabled = true;
      }

      if (resultado) {
        resultado.classList.remove("d-none", "alert-warning");
        resultado.classList.add("alert-success");
        resultado.innerHTML = `<strong>Enviando información por correo...</strong>`;
      }

      try {
        const datosFormulario = new FormData(form);
        const respuesta = await fetch("https://formsubmit.co/ajax/info.rnc2022@gmail.com", {
          method: "POST",
          body: datosFormulario
        });

        const data = await respuesta.json();

        if (respuesta.ok && data.success !== "false") {
          if (resultado) {
            resultado.classList.remove("d-none", "alert-warning");
            resultado.classList.add("alert-success");
            resultado.innerHTML = `
              <strong>¡Mensaje enviado con éxito!</strong><br>
              <strong>Nombre:</strong> ${nombre} | <strong>Edad (hidden):</strong> ${edad} años<br>
              <strong>Género:</strong> ${generoSeleccionado.value} | <strong>Grado Académico:</strong> ${gradosSeleccionados.join(", ")}<br>
              <strong>Rango Ingreso:</strong> ${rangoTexto}
            `;
          }

          form.reset();
          if (inputEdadOculta) inputEdadOculta.value = "";
          if (infoEdadVisual) infoEdadVisual.textContent = "";
          if (valorRango && inputRango) {
            valorRango.textContent = `¢${Number(inputRango.value).toLocaleString("es-CR")}`;
          }
        } else {
          throw new Error(data.message || "No se pudo completar el envío.");
        }
      } catch (error) {
        if (resultado) {
          resultado.classList.remove("d-none", "alert-success");
          resultado.classList.add("alert-warning");
          resultado.innerHTML = `
            <strong>Aviso:</strong> Revisa el correo <strong>info.rnc2022@gmail.com</strong> (o carpeta de Spam) para activar el formulario en FormSubmit si aún no lo has activado.<br>
            <small>${error.message}</small>
          `;
        }
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
        }
      }
    });
  }

  // Consumo de API REST externa (Open-Meteo para Nicoya, Guanacaste)
  const widgetClima = document.getElementById("widget-clima");
  if (widgetClima) {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=10.14&longitude=-85.45&current_weather=true")
      .then((res) => {
        if (!res.ok) throw new Error("Error en respuesta de API de clima");
        return res.json();
      })
      .then((data) => {
        const clima = data.current_weather;
        widgetClima.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="fs-4 fw-bold text-warning">${clima.temperature} °C</div>
              <small>Viento: ${clima.windspeed} km/h</small>
            </div>
            <span class="badge bg-success">Nicoya, Guanacaste</span>
          </div>
        `;
      })
      .catch(() => {
        widgetClima.textContent = "No se pudo conectar con la API del clima en este momento.";
      });
  }

  // Evento del botón de geolocalización en ubicacion.html
  const btnGeolocalizar = document.getElementById("btn-geolocalizar");
  if (btnGeolocalizar) {
    btnGeolocalizar.addEventListener("click", () => {
      const estadoEl = document.getElementById("estado-geo");

      if (!navigator.geolocation) {
        if (estadoEl) {
          estadoEl.className = "alert alert-danger small mb-0";
          estadoEl.textContent = "Tu navegador no soporta geolocalización.";
        }
        return;
      }

      if (estadoEl) {
        estadoEl.className = "alert alert-info small mb-0";
        estadoEl.textContent = "Obteniendo coordenadas GPS...";
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => mapearRutaEnGoogleMaps(pos.coords.latitude, pos.coords.longitude),
        (err) => {
          if (estadoEl) {
            estadoEl.className = "alert alert-warning small mb-0";
            estadoEl.textContent = `No se pudo obtener la ubicación exacta (${err.message}). Revisa los permisos del navegador.`;
          }
        }
      );
    });
  }
});

// --- 2. CONSUMO JSON + JQUERY PARA SERVICIOS Y GALERÍA (CON RESPALDO PARA file://) ---
const DATOS_RESPALDO = {
  servicios: [
    {
      id: 1,
      categoria: "telecomunicaciones",
      titulo: "Diseño e Implementación de Redes y Fibra Óptica",
      descripcion: "Cableado estructurado, instalación de gabinetes, ODF, cierres de fibra óptica, redes WiFi empresariales y redes de acceso.",
      imagen: "assets/img/portafolio/telecomunicaciones.jpeg"
    },
    {
      id: 2,
      categoria: "seguridad",
      titulo: "Sistemas de Videovigilancia (CCTV)",
      descripcion: "Instalación y configuración de cámaras de seguridad IP y analógicas en postes, exteriores e interiores con gabinetes de protección.",
      imagen: "assets/img/portafolio/seguridad.jpeg"
    },
    {
      id: 3,
      categoria: "electricidad",
      titulo: "Redes Eléctricas de Alta y Baja Tensión",
      descripcion: "Instalaciones eléctricas residenciales, comerciales e industriales, canalizaciones eléctricas y mantenimiento preventivo.",
      imagen: "assets/img/portafolio/electricidad.jpeg"
    },
    {
      id: 4,
      categoria: "construccion",
      titulo: "Construcción de Obra Gris y Nodos",
      descripcion: "Construcción de pedestales con bolardos de protección, nodos de telecomunicaciones, oficinas y canalizaciones subterráneas.",
      imagen: "assets/img/portafolio/construccion.jpeg"
    }
  ],
  galeria: [
    {
      titulo: "Cableado Estructurado e Instalación de Gabinetes",
      categoria: "Telecomunicaciones",
      detalle: "Montaje de racks de pared, organización de patch cords y equipos activos.",
      imagen: "assets/img/portafolio/01.png"
    },
    {
      titulo: "Instalación de ODF y Cierres de Fibra Óptica",
      categoria: "Fibra Óptica",
      detalle: "Fusión de hilos de fibra óptica, bandejas de empalme y certificación con OTDR.",
      imagen: "assets/img/portafolio/02.png"
    },
    {
      titulo: "Construcción de Red de Acceso Aérea",
      categoria: "Planta Externa",
      detalle: "Tendido de cable de fibra óptica en posteadura de media y baja tensión en Guanacaste.",
      imagen: "assets/img/portafolio/03.png"
    },
    {
      titulo: "Instalación de Cámaras de Videovigilancia",
      categoria: "Seguridad",
      detalle: "Cámaras PTZ y tipo bala montadas en postes con gabinetes NEMA.",
      imagen: "assets/img/portafolio/04.png"
    },
    {
      titulo: "Instalación de internet, telefonía y cable residenciales",
      categoria: "Internet",
      detalle: "Acometidas residenciales, instalación y configuración de routers/ONT, puntos de red, líneas telefónicas y señal de cable con pruebas de velocidad y calidad.",
      imagen: "assets/img/portafolio/05.png"
    },
    {
      titulo: "Construcción de Pedestales y Obra Gris",
      categoria: "Obra Civil",
      detalle: "Bases de concreto armado, cajas de registro y bolardos amarillos de seguridad.",
      imagen: "assets/img/portafolio/06.png"
    },
    {
      titulo: "Construcción de Nodos y Oficinas Técnicas",
      categoria: "Infraestructura",
      detalle: "Edificación completa de casetas de nodos con climatización y acometida eléctrica.",
      imagen: "assets/img/portafolio/07.png"
    }
  ]
};

$(document).ready(function () {
  function obtenerPrefijoRaiz() {
    const path = window.location.pathname.replace(/\\/g, "/");
    if (/\/assets\/img\//i.test(path)) return "../../";
    if (/\/(Datos|Proveedores|assets)\//i.test(path)) return "../";
    return "";
  }

  const prefijoRaiz = obtenerPrefijoRaiz();
  const rutaJson = `${prefijoRaiz}js/datos.json`;
  const rutaContacto = `${prefijoRaiz}Datos/contacto.html`;

  function resolverRutaImagen(rutaImg) {
    if (!rutaImg) return "";
    if (/^(https?:\/\/|data:|blob:)/i.test(rutaImg)) return rutaImg;
    return `${prefijoRaiz}${rutaImg.replace(/^\/+/, "")}`;
  }

  function pintarDatos(data) {
    renderizarServicios(data.servicios || []);
    renderizarGaleria(data.galeria || []);
  }

  if (window.location.protocol === "file:") {
    pintarDatos(DATOS_RESPALDO);
  } else {
    fetch(rutaJson)
      .then((response) => {
        if (!response.ok) throw new Error(`No se pudo cargar ${rutaJson}`);
        return response.json();
      })
      .then((data) => pintarDatos(data))
      .catch((err) => {
        console.warn("Usando DATOS_RESPALDO por fallo al leer JSON:", err);
        pintarDatos(DATOS_RESPALDO);
      });
  }

  function renderizarServicios(servicios) {
    const $contenedor = $("#contenedor-servicios");
    if (!$contenedor.length) return;

    $contenedor.empty();
    servicios.forEach((srv) => {
      const srcImg = resolverRutaImagen(srv.imagen);
      const card = `
        <div class="col-md-6 col-lg-4 item-servicio" data-categoria="${srv.categoria}">
          <div class="card card-rnc h-100">
            <img src="${srcImg}" class="card-img-top" alt="${srv.titulo}" style="height:210px; object-fit:cover;">
            <div class="card-body d-flex flex-column">
              <span class="badge bg-success align-self-start mb-2 text-uppercase">${srv.categoria}</span>
              <h5 class="card-title fw-bold">${srv.titulo}</h5>
              <p class="card-text small flex-grow-1">${srv.descripcion}</p>
              <a href="${rutaContacto}" class="btn btn-outline-primary btn-sm mt-2">Solicitar Servicio</a>
            </div>
          </div>
        </div>
      `;
      $contenedor.append(card);
    });
  }

  function renderizarGaleria(galeria) {
    const $contenedor = $("#contenedor-galeria");
    if (!$contenedor.length) return;

    $contenedor.empty();
    galeria.forEach((item) => {
      const srcImg = resolverRutaImagen(item.imagen);
      const card = `
        <div class="col-sm-6 col-lg-4">
          <div class="card card-rnc h-100">
            <img src="${srcImg}" class="card-img-top" alt="${item.titulo}" style="height:220px; object-fit:cover;">
            <div class="card-body">
              <span class="badge bg-primary mb-2">${item.categoria}</span>
              <h5 class="card-title h6 fw-bold">${item.titulo}</h5>
              <p class="card-text small text-muted mb-0">${item.detalle}</p>
            </div>
          </div>
        </div>
      `;
      $contenedor.append(card);
    });
  }

  $(".filtro-btn").on("click", function () {
    $(".filtro-btn").removeClass("active btn-success").addClass("btn-outline-success");
    $(this).removeClass("btn-outline-success").addClass("active btn-success");

    const categoria = $(this).data("filter");
    if (categoria === "todos") {
      $(".item-servicio").fadeIn(250);
    } else {
      $(".item-servicio").hide();
      $(`.item-servicio[data-categoria="${categoria}"]`).fadeIn(250);
    }
  });
});

// --- 3. GEOLOCALIZACIÓN Y TRAZADO DE RUTA (GOOGLE MAPS JAVASCRIPT API) ---
const SEDE_RNC = { lat: 10.061198, lng: -85.505402 };
let mapaRNC = null;
let directionsServiceRNC = null;
let directionsRendererRNC = null;
let marcadorSedeRNC = null;
let marcadorUsuarioRNC = null;
let lineaRespaldoRNC = null;

window.initMapaRNC = function () {
  const contenedorMapa = document.getElementById("mapa-google");
  if (!contenedorMapa || !window.google || !google.maps) return;

  mapaRNC = new google.maps.Map(contenedorMapa, {
    center: SEDE_RNC,
    zoom: 14
  });

  directionsServiceRNC = new google.maps.DirectionsService();
  directionsRendererRNC = new google.maps.DirectionsRenderer({
    map: mapaRNC
  });

  marcadorSedeRNC = new google.maps.Marker({
    position: SEDE_RNC,
    map: mapaRNC,
    title: "Construction RNC Technology S.A. - Gamalotal, Nicoya"
  });
};

function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

function mapearRutaEnGoogleMaps(latUsuario, lngUsuario) {
  const estadoEl = document.getElementById("estado-geo");
  const enlaceExternoEl = document.getElementById("link-ruta-externa");
  const origen = { lat: Number(latUsuario), lng: Number(lngUsuario) };

  if (!mapaRNC || !directionsServiceRNC || !directionsRendererRNC) {
    if (estadoEl) {
      estadoEl.className = "alert alert-warning small mb-0";
      estadoEl.textContent = "El mapa aún está cargando. Intenta de nuevo en un segundo.";
    }
    return;
  }

  if (marcadorUsuarioRNC) {
    marcadorUsuarioRNC.setMap(null);
  }
  if (lineaRespaldoRNC) {
    lineaRespaldoRNC.setMap(null);
  }

  marcadorUsuarioRNC = new google.maps.Marker({
    position: origen,
    map: mapaRNC,
    title: "Tu ubicación actual"
  });

  if (enlaceExternoEl) {
    enlaceExternoEl.href = `https://www.google.com/maps/dir/?api=1&origin=${origen.lat},${origen.lng}&destination=${SEDE_RNC.lat},${SEDE_RNC.lng}`;
  }

  directionsServiceRNC.route(
    {
      origin: origen,
      destination: SEDE_RNC,
      travelMode: google.maps.TravelMode.DRIVING
    },
    (result, status) => {
      if (status === "OK" && result.routes && result.routes.length > 0) {
        directionsRendererRNC.setDirections(result);
        const tramo = result.routes[0].legs[0];
        if (estadoEl) {
          estadoEl.className = "alert alert-success small mb-0";
          estadoEl.innerHTML = `<strong>Ubicación detectada:</strong> Lat ${origen.lat.toFixed(6)}, Lon ${origen.lng.toFixed(6)}.<br><strong>Distancia:</strong> ${tramo.distance.text} (${tramo.duration.text}).`;
        }
      } else {
        lineaRespaldoRNC = new google.maps.Polyline({
          path: [origen, SEDE_RNC],
          geodesic: true,
          strokeColor: "#198754",
          strokeOpacity: 0.95,
          strokeWeight: 4,
          map: mapaRNC
        });

        const limites = new google.maps.LatLngBounds();
        limites.extend(origen);
        limites.extend(SEDE_RNC);
        mapaRNC.fitBounds(limites);

        const distanciaAprox = calcularDistanciaKm(origen.lat, origen.lng, SEDE_RNC.lat, SEDE_RNC.lng).toFixed(1);
        if (estadoEl) {
          estadoEl.className = "alert alert-success small mb-0";
          estadoEl.innerHTML = `<strong>Ubicación detectada:</strong> Lat ${origen.lat.toFixed(6)}, Lon ${origen.lng.toFixed(6)}.<br><strong>Distancia estimada a Gamalotal, Nicoya:</strong> ${distanciaAprox} km (ruta trazada en el mapa).`;
        }
      }
    }
  );
}