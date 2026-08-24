/* =============================================================
   DATOS DEL NEGOCIO — este es el ÚNICO archivo que necesitas
   editar para cambiar precios, servicios o textos.
   No hace falta tocar el HTML ni el CSS.
   ============================================================= */

const NEGOCIO = {
  // TODO: cambia por el nombre real de tu car wash
  nombre: "CarWash",
  lema: "Lista de precios",
  moneda: "MXN",
  locale: "es-MX",
  nota: "Precios en pesos mexicanos (MXN), IVA incluido. Sujetos a cambio sin previo aviso.",

  // TODO: número de WhatsApp del negocio, con lada. Acepta cualquier
  // formato ("55 1234 5678", "+52 55 1234 5678"); se limpia solo.
  // Mientras diga PENDIENTE, el botón de enviar queda deshabilitado.
  whatsapp: "PENDIENTE",

  // Lada del país, se antepone si el número va sin ella. 52 = México.
  // Si los mensajes no llegan, prueba con "521" (celulares de México).
  paisLada: "52"
};

/* Horario de atención: define qué fecha y hora puede elegir el cliente.
   Las llaves son el día de la semana: 0 = domingo … 6 = sábado.
   Pon `null` en un día para marcarlo como cerrado. */
const HORARIO = {
  dias: {
    0: { abre: "08:00", cierra: "20:00" }, // domingo
    1: { abre: "08:00", cierra: "20:00" }, // lunes
    2: { abre: "08:00", cierra: "20:00" }, // martes
    3: { abre: "08:00", cierra: "20:00" }, // miércoles
    4: { abre: "08:00", cierra: "20:00" }, // jueves
    5: { abre: "08:00", cierra: "20:00" }, // viernes
    6: { abre: "08:00", cierra: "20:00" }  // sábado
  },
  // Con cuántos días de anticipación como máximo se puede agendar.
  diasMaximosAdelanto: 30,
  // Cuántos minutos antes, como mínimo, debe agendarse una cita de hoy.
  anticipacionMinimaMinutos: 60
};

/* Tamaños de vehículo. Los precios de abajo usan estos mismos `id`.
   TODO: los `ejemplo` son sugerencias para orientar al cliente —
   ajústalos a como tú clasificas los vehículos. */
const TAMANOS = [
  { id: "chico",       nombre: "Chico",        ejemplo: "Hatchback, sedán compacto" },
  { id: "mediano",     nombre: "Mediano",      ejemplo: "Sedán, SUV compacta" },
  { id: "grande",      nombre: "Grande",       ejemplo: "SUV, pickup" },
  { id: "extragrande", nombre: "Extra grande", ejemplo: "Van, camioneta de 3 filas" }
];

/* Todo lo que puede incluir un paquete, en el orden en que se muestra.
   Si una característica no está en el `incluye` de un paquete,
   se dibuja tachada con ✕ para que la diferencia se vea de un vistazo. */
const CARACTERISTICAS = [
  { id: "presion",  nombre: "Lavado a presión" },
  { id: "aspirado", nombre: "Aspirado" },
  { id: "interior", nombre: "Detallado de interior" },
  { id: "exterior", nombre: "Detallado de exterior" }
];

/* Paquetes: el cliente elige UNO. `destacado: true` le pone el sello
   "Más popular" y lo resalta (solo debería haber uno). */
const PAQUETES = [
  {
    id: "basico",
    nombre: "Básico",
    destacado: false,
    incluye: ["presion", "aspirado"],
    precios: { chico: 120, mediano: 150, grande: 180, extragrande: 250 }
  },
  {
    id: "delux",
    nombre: "Lavado delux",
    destacado: true,
    incluye: ["presion", "aspirado", "interior"],
    precios: { chico: 170, mediano: 200, grande: 230, extragrande: 300 }
  },
  {
    id: "premium",
    nombre: "Lavado Premium",
    destacado: false,
    incluye: ["presion", "aspirado", "interior", "exterior"],
    precios: { chico: 270, mediano: 300, grande: 330, extragrande: 400 }
  }
];

/* Servicios adicionales: el cliente puede elegir VARIOS y se suman al total. */
const EXTRAS = [
  {
    id: "pulido",
    nombre: "Pulido y Encerado",
    precios: { chico: 1000, mediano: 1500, grande: 2000, extragrande: 2500 }
  },
  {
    id: "limpieza-interna",
    nombre: "Limpieza interna",
    precios: { chico: 900, mediano: 1300, grande: 1700, extragrande: 2100 }
  }
];
