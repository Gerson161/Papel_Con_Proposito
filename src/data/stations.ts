import type { CampusStation } from "@/types";

export const CAMPUS_STATIONS: CampusStation[] = [
  {
    id: "est_biblio",
    code: "ECO-01",
    name: "Eco-Estación 01 · Biblioteca Central",
    shortName: "Biblioteca Central",
    location: "Primer Piso · Junto al ingreso de salas de lectura",
    status: "Activo · Capacidad al 45%",
    capacityPercent: 45,
    schedule: "Lun a Sáb · 7:00 a.m. - 9:00 p.m.",
    type: "Estudiantes & General",
    bonus: "+10% trazabilidad rápida en horas libres",
    coords: { x: 26, y: 34 },
  },
  {
    id: "est_ing",
    code: "ECO-02",
    name: "Eco-Estación 02 · Pabellón de Ingeniería",
    shortName: "Pabellón Ingeniería",
    location: "Pasillo Principal · Salida de Laboratorios de Cómputo",
    status: "Activo · Capacidad al 62%",
    capacityPercent: 62,
    schedule: "Lun a Sáb · 7:00 a.m. - 10:00 p.m.",
    type: "Estudiantes & Prácticas",
    bonus: "Recepción rápida con escaneo QR directo",
    coords: { x: 72, y: 28 },
  },
  {
    id: "est_copiado",
    code: "ECO-03",
    name: "Eco-Estación 03 · Centro de Fotocopiadoras",
    shortName: "Fotocopiadoras",
    location: "Zona de Impresiones y Servicios Académicos",
    status: "Activo · Capacidad al 30%",
    capacityPercent: 30,
    schedule: "Lun a Vie · 8:00 a.m. - 8:00 p.m.",
    type: "Hojas con 1 cara útil y descartes",
    bonus: "Separación asistida para reutilización inmediata",
    coords: { x: 40, y: 69 },
  },
  {
    id: "est_docente",
    code: "ECO-04",
    name: "Eco-Estación 04 · Área Académica & Aulas",
    shortName: "Área Académica",
    location: "Pasaje Peatonal Central de Docencia (Buzón Seguro)",
    status: "Blindaje Activo · Acopio Continuo",
    capacityPercent: 38,
    schedule: "Lun a Sáb · 7:00 a.m. - 8:00 p.m.",
    type: "Exclusivo Evaluaciones & Documentos",
    bonus: "Opción de trituración confidencial certificada",
    coords: { x: 75, y: 70 },
  },
];

export const PICKUP_POINTS = [
  "Eco-Estación 01 · Biblioteca Central (Pabellón A)",
  "Eco-Estación 02 · Pabellón de Ingeniería",
  "Eco-Estación 03 · Centro de Fotocopiadoras",
  "Recepción Central (Ingreso Principal Campus)",
];

export const CAMPUS_MAP_CONFIG = {
  embedUrl:
    "https://maps.google.com/maps?q=-13.55621,-71.85640&t=k&z=17&ie=UTF8&iwloc=&output=embed",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=-13.55621,-71.85640",
  address: "Sector Angostura Km. 10 (Carretera Cusco - San Jerónimo)",
  campusTitle: "Universidad Continental · Campus Cusco",
};
