/* =============================================================
   Lógica de la página: pinta el catálogo desde services.js,
   calcula la cotización y controla el tema claro/oscuro.
   Sin dependencias, sin build.
   ============================================================= */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var CLAVE_COTIZACION = 'carwash:cotizacion';
  var CLAVE_TEMA = 'tema';

  var dinero = new Intl.NumberFormat(NEGOCIO.locale, {
    style: 'currency',
    currency: NEGOCIO.moneda,
    maximumFractionDigits: 0
  });

  var escritorio = window.matchMedia('(min-width: 960px)');

  var estado = {
    tamano: TAMANOS[0].id,
    paquete: null,
    extras: [],
    fecha: '',  // "AAAA-MM-DD"
    hora: ''    // "HH:MM"
  };

  /* ------------------------- utilidades ------------------------- */

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function guardar(clave, valor) {
    try { localStorage.setItem(clave, valor); } catch (e) { /* modo privado */ }
  }

  function leer(clave) {
    try { return localStorage.getItem(clave); } catch (e) { return null; }
  }

  function porId(lista, id) {
    for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return null;
  }

  function precio(item) {
    var p = item.precios[estado.tamano];
    return typeof p === 'number' ? p : 0;
  }

  /* ------------------------ fecha y hora ------------------------ */

  var fmtFechaLarga = new Intl.DateTimeFormat(NEGOCIO.locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  var fmtHora = new Intl.DateTimeFormat(NEGOCIO.locale, { hour: 'numeric', minute: '2-digit' });
  var fmtDia = new Intl.DateTimeFormat(NEGOCIO.locale, { weekday: 'long' });

  function hoy() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function sumarDias(fecha, dias) {
    var d = new Date(fecha.getTime());
    d.setDate(d.getDate() + dias);
    return d;
  }

  function aISO(fecha) {
    return fecha.getFullYear() + '-' +
      String(fecha.getMonth() + 1).padStart(2, '0') + '-' +
      String(fecha.getDate()).padStart(2, '0');
  }

  /* Se parsea a mano: `new Date("2026-08-30")` se interpreta como UTC
     y en México cae un día antes. */
  function desdeISO(iso) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!p) return null;
    var d = new Date(Number(p[1]), Number(p[2]) - 1, Number(p[3]));
    return isNaN(d.getTime()) ? null : d;
  }

  function aMinutos(hhmm) {
    var p = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
    if (!p) return null;
    var h = Number(p[1]), m = Number(p[2]);
    if (h > 23 || m > 59) return null;
    return h * 60 + m;
  }

  function horarioDe(fecha) {
    return HORARIO.dias[fecha.getDay()] || null;
  }

  function textoAnticipacion() {
    var min = HORARIO.anticipacionMinimaMinutos;
    if (min % 60 === 0) {
      var h = min / 60;
      return h === 1 ? '1 hora' : h + ' horas';
    }
    return min + ' minutos';
  }

  /* Devuelve { ok, motivo, grave, fecha, minutos }.
     `grave` distingue "escribiste algo inválido" (se muestra en rojo bajo
     los campos) de "todavía no eliges nada" (solo se menciona en el resumen). */
  function validarCita() {
    var fecha = desdeISO(estado.fecha);

    if (!estado.fecha) return { ok: false, motivo: 'Elige la fecha de tu cita.', grave: false };
    if (!fecha) return { ok: false, motivo: 'Esa fecha no es válida.', grave: true };

    if (fecha < hoy()) {
      return { ok: false, motivo: 'Esa fecha ya pasó. Elige una a partir de hoy.', grave: true };
    }
    if (fecha > sumarDias(hoy(), HORARIO.diasMaximosAdelanto)) {
      return {
        ok: false, grave: true,
        motivo: 'Solo puedes agendar hasta con ' + HORARIO.diasMaximosAdelanto + ' días de anticipación.'
      };
    }

    var horario = horarioDe(fecha);
    if (!horario) {
      return { ok: false, grave: true, motivo: 'Los ' + fmtDia.format(fecha) + 's permanecemos cerrados.' };
    }

    if (!estado.hora) return { ok: false, motivo: 'Elige la hora de tu cita.', grave: false };

    var minutos = aMinutos(estado.hora);
    if (minutos === null) return { ok: false, motivo: 'Esa hora no es válida.', grave: true };

    var abre = aMinutos(horario.abre), cierra = aMinutos(horario.cierra);
    if (minutos < abre || minutos > cierra) {
      return {
        ok: false, grave: true,
        motivo: 'Ese día atendemos de ' + horario.abre + ' a ' + horario.cierra + '.'
      };
    }

    if (aISO(fecha) === aISO(hoy())) {
      var ahora = new Date();
      var limite = ahora.getHours() * 60 + ahora.getMinutes() + HORARIO.anticipacionMinimaMinutos;
      if (minutos < limite) {
        return {
          ok: false, grave: true,
          motivo: 'Para hoy, agenda con al menos ' + textoAnticipacion() + ' de anticipación.'
        };
      }
    }

    return { ok: true, motivo: '', grave: false, fecha: fecha, minutos: minutos };
  }

  /* --------------------------- WhatsApp -------------------------- */

  /* wa.me exige solo dígitos, con lada de país y sin signos. */
  function numeroWhatsApp() {
    var digitos = String(NEGOCIO.whatsapp || '').replace(/\D/g, '');
    if (!digitos) return null;
    var lada = String(NEGOCIO.paisLada || '').replace(/\D/g, '');
    if (lada && digitos.length <= 10) digitos = lada + digitos;
    return digitos.length >= 10 ? digitos : null;
  }

  function mensajeWhatsApp(cita, lineas, total) {
    var cuando = new Date(
      cita.fecha.getFullYear(), cita.fecha.getMonth(), cita.fecha.getDate(),
      Math.floor(cita.minutos / 60), cita.minutos % 60
    );
    var tamano = porId(TAMANOS, estado.tamano);

    var partes = [
      'Hola *' + NEGOCIO.nombre + '* 👋',
      'Quiero agendar una cita.',
      '',
      '📅 ' + fmtFechaLarga.format(cuando),
      '🕒 ' + fmtHora.format(cuando),
      '🚗 Vehículo: ' + (tamano ? tamano.nombre : '—'),
      '',
      '*Servicios*'
    ];

    lineas.forEach(function (l) {
      partes.push('• ' + l.nombre + ' — ' + dinero.format(l.precio));
    });

    partes.push('', '*Total estimado:* ' + dinero.format(total));
    return partes.join('\n');
  }

  /* --------------------------- textos --------------------------- */

  function pintarTextos() {
    document.title = NEGOCIO.lema + ' · ' + NEGOCIO.nombre;
    $('marcaNombre').textContent = NEGOCIO.nombre;
    $('tituloPagina').textContent = NEGOCIO.lema;
    $('notaLegal').textContent = NEGOCIO.nota;
    $('pieTexto').textContent = NEGOCIO.nombre + ' · ' + NEGOCIO.nota;
  }

  /* -------------------------- catálogo -------------------------- */

  function pintarTamanos() {
    $('listaTamanos').innerHTML = TAMANOS.map(function (t) {
      return '' +
        '<label class="tamano">' +
          '<input type="radio" name="tamano" value="' + esc(t.id) + '">' +
          '<span class="tamano__nombre">' + esc(t.nombre) + '</span>' +
          (t.ejemplo ? '<span class="tamano__ejemplo">' + esc(t.ejemplo) + '</span>' : '') +
        '</label>';
    }).join('');
  }

  function pintarPaquetes() {
    $('listaPaquetes').innerHTML = PAQUETES.map(function (p) {
      var caracteristicas = CARACTERISTICAS.map(function (c) {
        var incluida = p.incluye.indexOf(c.id) !== -1;
        return '' +
          '<li class="paquete__item paquete__item--' + (incluida ? 'si' : 'no') + '">' +
            '<span class="paquete__marca" aria-hidden="true">' + (incluida ? '✓' : '✕') + '</span>' +
            '<span>' + esc(c.nombre) + '</span>' +
          '</li>';
      }).join('');

      return '' +
        '<label class="paquete' + (p.destacado ? ' paquete--destacado' : '') + '">' +
          '<input type="radio" name="paquete" value="' + esc(p.id) + '">' +
          (p.destacado ? '<span class="paquete__sello">Más popular</span>' : '') +
          '<h3 class="paquete__nombre">' + esc(p.nombre) + '</h3>' +
          '<p class="paquete__precio">' +
            '<span class="paquete__cifra" data-precio-paquete="' + esc(p.id) + '"></span>' +
            '<span class="paquete__unidad">por servicio</span>' +
          '</p>' +
          '<ul class="paquete__lista">' + caracteristicas + '</ul>' +
          '<span class="paquete__accion" data-accion="' + esc(p.id) + '">Elegir</span>' +
        '</label>';
    }).join('');
  }

  function pintarExtras() {
    $('listaExtras').innerHTML = EXTRAS.map(function (e) {
      return '' +
        '<label class="extra">' +
          '<input type="checkbox" name="extra" value="' + esc(e.id) + '">' +
          '<span class="extra__nombre">' + esc(e.nombre) + '</span>' +
          '<span class="extra__precio" data-precio-extra="' + esc(e.id) + '"></span>' +
        '</label>';
    }).join('');
  }

  function pintarTabla() {
    var encabezado = '<thead><tr><th scope="col">Servicio</th>' +
      TAMANOS.map(function (t, i) {
        return '<th scope="col" data-col="' + i + '">' + esc(t.nombre) + '</th>';
      }).join('') + '</tr></thead>';

    function filas(items) {
      return items.map(function (item) {
        return '<tr><th scope="row">' + esc(item.nombre) + '</th>' +
          TAMANOS.map(function (t, i) {
            var v = item.precios[t.id];
            return '<td data-col="' + i + '">' + (typeof v === 'number' ? dinero.format(v) : '—') + '</td>';
          }).join('') + '</tr>';
      }).join('');
    }

    var separador = '<tr class="tabla__seccion"><td colspan="' + (TAMANOS.length + 1) + '">Servicios adicionales</td></tr>';

    $('tablaPrecios').innerHTML = encabezado +
      '<tbody>' + filas(PAQUETES) + separador + filas(EXTRAS) + '</tbody>';
  }

  function limitarCampos() {
    var campoFecha = $('fecha');
    campoFecha.min = aISO(hoy());
    campoFecha.max = aISO(sumarDias(hoy(), HORARIO.diasMaximosAdelanto));
  }

  /* La franja horaria depende del día elegido, así que se ajusta cada vez. */
  function ajustarHorario() {
    var campoHora = $('hora');
    var ayuda = $('ayudaHorario');
    var fecha = desdeISO(estado.fecha);
    var horario = horarioDe(fecha || new Date());

    if (horario) {
      campoHora.min = horario.abre;
      campoHora.max = horario.cierra;
      ayuda.textContent = 'Atendemos de ' + horario.abre + ' a ' + horario.cierra + '.';
    } else {
      campoHora.removeAttribute('min');
      campoHora.removeAttribute('max');
      ayuda.textContent = 'Ese día estamos cerrados.';
    }
  }

  /* ------------------------ sincronización ---------------------- */

  function marcarControles() {
    var form = $('cotizador');
    $('fecha').value = estado.fecha;
    $('hora').value = estado.hora;

    var radioTamano = form.querySelector('input[name="tamano"][value="' + estado.tamano + '"]');
    if (radioTamano) radioTamano.checked = true;

    Array.prototype.forEach.call(form.querySelectorAll('input[name="paquete"]'), function (r) {
      r.checked = r.value === estado.paquete;
    });

    Array.prototype.forEach.call(form.querySelectorAll('input[name="extra"]'), function (c) {
      c.checked = estado.extras.indexOf(c.value) !== -1;
    });
  }

  function actualizar() {
    var form = $('cotizador');

    // Precios visibles en tarjetas y extras, según el tamaño elegido
    PAQUETES.forEach(function (p) {
      var nodo = form.querySelector('[data-precio-paquete="' + p.id + '"]');
      if (nodo) nodo.textContent = dinero.format(precio(p));
      var accion = form.querySelector('[data-accion="' + p.id + '"]');
      if (accion) accion.textContent = estado.paquete === p.id ? '✓ Seleccionado' : 'Elegir';
    });

    EXTRAS.forEach(function (e) {
      var nodo = form.querySelector('[data-precio-extra="' + e.id + '"]');
      if (nodo) nodo.textContent = '+ ' + dinero.format(precio(e));
    });

    // Columna activa en la tabla
    var indice = TAMANOS.map(function (t) { return t.id; }).indexOf(estado.tamano);
    Array.prototype.forEach.call($('tablaPrecios').querySelectorAll('[data-col]'), function (celda) {
      celda.classList.toggle('tabla__col-activa', Number(celda.dataset.col) === indice);
    });

    // Resumen
    var tamano = porId(TAMANOS, estado.tamano);
    $('resumenTamano').textContent = tamano ? 'Vehículo ' + tamano.nombre.toLowerCase() : '';

    var lineas = [];
    var total = 0;

    var paquete = porId(PAQUETES, estado.paquete);
    if (paquete) {
      total += precio(paquete);
      lineas.push({ nombre: paquete.nombre, precio: precio(paquete), esPaquete: true });
    }

    estado.extras.forEach(function (id) {
      var extra = porId(EXTRAS, id);
      if (!extra) return;
      total += precio(extra);
      lineas.push({ nombre: extra.nombre, precio: precio(extra), esPaquete: false });
    });

    $('resumenLista').innerHTML = lineas.map(function (l) {
      return '<li class="resumen__fila' + (l.esPaquete ? ' resumen__fila--paquete' : '') + '">' +
        '<span>' + esc(l.nombre) + '</span>' +
        '<span class="resumen__fila-precio">' + dinero.format(l.precio) + '</span>' +
      '</li>';
    }).join('');

    $('resumenVacio').hidden = lineas.length > 0;
    $('total').textContent = dinero.format(total);

    // Cita y envío por WhatsApp
    ajustarHorario();
    var cita = validarCita();
    $('avisoCita').textContent = cita.grave ? cita.motivo : '';

    if (cita.ok) {
      var cuando = new Date(
        cita.fecha.getFullYear(), cita.fecha.getMonth(), cita.fecha.getDate(),
        Math.floor(cita.minutos / 60), cita.minutos % 60
      );
      $('resumenTamano').textContent += ' · ' + fmtFechaLarga.format(cuando) + ', ' + fmtHora.format(cuando);
    }

    var enlace = $('btnWhatsApp');
    var numero = numeroWhatsApp();
    var motivo = '';

    if (!paquete) motivo = 'Elige un paquete para poder enviar tu cita.';
    else if (!cita.ok) motivo = cita.motivo;
    else if (!numero) motivo = 'Falta configurar el número de WhatsApp del negocio en js/services.js.';

    if (motivo) {
      enlace.removeAttribute('href');
      enlace.setAttribute('aria-disabled', 'true');
      $('pistaEnvio').textContent = motivo;
    } else {
      enlace.href = 'https://wa.me/' + numero +
        '?text=' + encodeURIComponent(mensajeWhatsApp(cita, lineas, total));
      enlace.removeAttribute('aria-disabled');
      $('pistaEnvio').textContent = '';
    }

    $('btnLimpiar').disabled = lineas.length === 0 && !estado.fecha && !estado.hora;
  }

  /* ------------------------ persistencia ------------------------ */

  function guardarEstado() {
    guardar(CLAVE_COTIZACION, JSON.stringify(estado));
  }

  function restaurarEstado() {
    var crudo = leer(CLAVE_COTIZACION);
    if (!crudo) return;
    try {
      var datos = JSON.parse(crudo);
      if (porId(TAMANOS, datos.tamano)) estado.tamano = datos.tamano;
      if (porId(PAQUETES, datos.paquete)) estado.paquete = datos.paquete;
      if (Array.isArray(datos.extras)) {
        estado.extras = datos.extras.filter(function (id) { return porId(EXTRAS, id); });
      }
      // Una cita guardada ayer ya no sirve: solo se restaura si sigue vigente.
      var fecha = desdeISO(datos.fecha);
      if (fecha && fecha >= hoy() && fecha <= sumarDias(hoy(), HORARIO.diasMaximosAdelanto)) {
        estado.fecha = datos.fecha;
        if (aMinutos(datos.hora) !== null) estado.hora = datos.hora;
      }
    } catch (e) { /* dato corrupto: se ignora */ }
  }

  /* --------------------------- eventos -------------------------- */

  function aplicarCampo(campo) {
    if (campo.name === 'tamano') {
      estado.tamano = campo.value;
    } else if (campo.name === 'paquete') {
      estado.paquete = campo.value;
    } else if (campo.name === 'extra') {
      var i = estado.extras.indexOf(campo.value);
      if (campo.checked && i === -1) estado.extras.push(campo.value);
      if (!campo.checked && i !== -1) estado.extras.splice(i, 1);
    } else if (campo.name === 'fecha') {
      estado.fecha = campo.value;
    } else if (campo.name === 'hora') {
      estado.hora = campo.value;
    } else {
      return;
    }
    guardarEstado();
    actualizar();
  }

  function conectarFormulario() {
    var form = $('cotizador');

    form.addEventListener('change', function (ev) { aplicarCampo(ev.target); });

    // Fecha y hora también se escriben a mano: hay que reaccionar al teclear.
    form.addEventListener('input', function (ev) {
      if (ev.target.name === 'fecha' || ev.target.name === 'hora') aplicarCampo(ev.target);
    });

    form.addEventListener('submit', function (ev) { ev.preventDefault(); });

    $('btnWhatsApp').addEventListener('click', function (ev) {
      if (this.getAttribute('aria-disabled') === 'true') ev.preventDefault();
    });

    $('btnLimpiar').addEventListener('click', function () {
      estado.paquete = null;
      estado.extras = [];
      estado.fecha = '';
      estado.hora = '';
      marcarControles();
      guardarEstado();
      actualizar();
    });
  }

  /* ------------------- resumen: panel vs. barra ------------------ */

  function conectarResumen() {
    var boton = $('btnResumen');
    var cuerpo = $('resumenCuerpo');

    boton.addEventListener('click', function () {
      var abierto = boton.getAttribute('aria-expanded') === 'true';
      boton.setAttribute('aria-expanded', String(!abierto));
      cuerpo.hidden = abierto;
    });

    function ajustar() {
      if (escritorio.matches) {
        boton.hidden = true;
        boton.setAttribute('aria-expanded', 'true');
        cuerpo.hidden = false;
      } else {
        boton.hidden = false;
        var abierto = boton.getAttribute('aria-expanded') === 'true';
        cuerpo.hidden = !abierto;
      }
    }

    if (escritorio.addEventListener) {
      escritorio.addEventListener('change', ajustar);
    } else {
      escritorio.addListener(ajustar); // Safari antiguo
    }
    ajustar();
  }

  /* ----------------------------- tema ---------------------------- */

  function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;

    var oscuro = tema === 'dark';
    var boton = $('btnTema');
    boton.querySelector('.btn-tema__icono').textContent = oscuro ? '☀️' : '🌙';
    boton.querySelector('.btn-tema__texto').textContent = oscuro ? 'Claro' : 'Oscuro';
    boton.setAttribute('aria-label', 'Cambiar a modo ' + (oscuro ? 'claro' : 'oscuro'));

    // La barra del navegador en móvil sigue al tema elegido
    Array.prototype.forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (m) {
      m.setAttribute('content', oscuro ? '#0d1117' : '#ffffff');
    });
  }

  function conectarTema() {
    var actual = document.documentElement.dataset.tema === 'dark' ? 'dark' : 'light';
    aplicarTema(actual);

    $('btnTema').addEventListener('click', function () {
      var nuevo = document.documentElement.dataset.tema === 'dark' ? 'light' : 'dark';
      aplicarTema(nuevo);
      guardar(CLAVE_TEMA, nuevo);
    });
  }

  /* ---------------------------- arranque ------------------------- */

  pintarTextos();
  pintarTamanos();
  pintarPaquetes();
  pintarExtras();
  pintarTabla();
  limitarCampos();

  restaurarEstado();
  marcarControles();
  conectarFormulario();
  conectarResumen();
  conectarTema();
  actualizar();
})();
