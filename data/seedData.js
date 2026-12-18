import { DEMO_DATA } from "./demoData";

const BASE_DATA = {
  "config": {
    "whatsappNumber": "5492616521010",
    "brandName": "Salud Argentina",
    "regionLabel": "Luján de Cuyo, Chacras y Gran Mendoza",
    "githubOwner": "pelapascual",
    "githubRepo": "Saludargentina",
    "githubBranch": "main"
  },
  "entities": [
    {
      "id": 1,
      "lat": -32.9812,
      "lng": -68.8789,
      "type": "profesional",
      "name": "Dra. Valentina Morales",
      "category": "Clínica Médica",
      "province": "Mendoza",
      "zone": "Chacras de Coria",
      "address": "Italia 5820, Chacras de Coria",
      "matricula": "MP 11420",
      "insurances": [
        "OSDE",
        "Swiss Medical",
        "Particular"
      ],
      "rating": "4.9",
      "nextSlot": "Hoy 17:30",
      "phone": "5492610000000",
      "expertoEn": ["Chequeos preventivos", "Hipertensión", "Pacientes crónicos"],
      "telemedicina": true,
      "precio": "$45.000",
      "modalidad": "Presencial y videollamada",
      "mediosPago": ["Efectivo", "Mercado Pago", "Transferencia", "Tarjeta de débito"],
      "profesion": "Médico/a",
      "provincia": "Mendoza",
      "bio": "Especialista en medicina interna y atención primaria integral. Seguimiento de pacientes crónicos y chequeos preventivos."
    },
    {
      "id": 2,
      "lat": -32.8895,
      "lng": -68.841,
      "type": "profesional",
      "name": "Dr. Martín Echegaray",
      "category": "Cardiología",
      "province": "Mendoza",
      "zone": "Mendoza Capital",
      "address": "Av. España 1240, Ciudad",
      "matricula": "MP 9834",
      "insurances": [
        "OSDE",
        "OSEP",
        "Galeno"
      ],
      "rating": "4.8",
      "nextSlot": "Mañana 09:30",
      "phone": "5492610000000",
      "expertoEn": ["Ergometría", "Electrocardiograma", "Riesgo cardiovascular"],
      "telemedicina": false,
      "precio": "$60.000",
      "modalidad": "Presencial",
      "mediosPago": ["Efectivo", "Tarjeta de crédito", "Tarjeta de débito"],
      "profesion": "Médico/a",
      "provincia": "Mendoza",
      "bio": "Cardiología clínica, electrocardiogramas, ergometrías y control de riesgo cardiovascular."
    },
    {
      "id": 3,
      "lat": -33.0352,
      "lng": -68.8795,
      "type": "profesional",
      "name": "Dra. Lucía Benítez",
      "category": "Pediatría",
      "province": "Mendoza",
      "zone": "Luján de Cuyo",
      "address": "Sáenz Peña 410, Luján",
      "matricula": "MP 12105",
      "insurances": [
        "OSDE",
        "OSEP",
        "Swiss Medical"
      ],
      "rating": "5.0",
      "nextSlot": "Mañana 10:15",
      "phone": "5492610000000",
      "expertoEn": ["Niño sano", "Vacunación", "Crecimiento"],
      "telemedicina": true,
      "precio": "$40.000",
      "modalidad": "Presencial y videollamada",
      "mediosPago": ["Efectivo", "Mercado Pago", "Transferencia"],
      "profesion": "Médico/a",
      "provincia": "Mendoza",
      "bio": "Control del niño sano, seguimiento de crecimiento, vacunación y atención pediátrica ambulatoria."
    },
    {
      "id": 4,
      "lat": -32.977,
      "lng": -68.8751,
      "type": "centro",
      "name": "Centro Médico Chacras Salud",
      "category": "Policonsultorio & Laboratorio",
      "province": "Mendoza",
      "zone": "Chacras de Coria",
      "address": "Viamonte 5120, Chacras de Coria",
      "matricula": "Hab. Min. Salud Mza",
      "insurances": [
        "OSDE",
        "OSEP",
        "Swiss Medical",
        "Galeno"
      ],
      "rating": "4.9",
      "nextSlot": "Turnos en el día",
      "phone": "5492610000000",
      "precio": "Desde $35.000",
      "modalidad": "Presencial",
      "mediosPago": ["Efectivo", "Tarjeta de crédito", "Tarjeta de débito", "Mercado Pago"],
      "bio": "Centro médico ambulatorio con análisis clínicos, ecografías, traumatología y kinesiología."
    },
    {
      "id": 5,
      "lat": -32.9268,
      "lng": -68.853,
      "type": "profesional",
      "name": "Dra. Carolina Videla",
      "category": "Dermatología",
      "province": "Mendoza",
      "zone": "Godoy Cruz",
      "address": "San Martín Sur 980, Godoy Cruz",
      "matricula": "MP 11890",
      "insurances": [
        "Swiss Medical",
        "OSDE",
        "Particular"
      ],
      "rating": "4.8",
      "nextSlot": "Viernes 11:30",
      "phone": "5492610000000",
      "expertoEn": ["Dermatoscopía", "Lunares", "Acné"],
      "telemedicina": false,
      "precio": "$55.000",
      "modalidad": "Presencial",
      "mediosPago": ["Efectivo", "Mercado Pago", "Tarjeta de crédito"],
      "profesion": "Médico/a",
      "provincia": "Mendoza",
      "bio": "Dermatología clínica y estética, control de lunares con dermatoscopía digital."
    },
    {
      "id": 6,
      "lat": -32.9805,
      "lng": -68.7865,
      "type": "servicio",
      "name": "Kinesiología & Rehab Deportiva",
      "category": "Kinesiología",
      "province": "Mendoza",
      "zone": "Maipú",
      "address": "Ozamis 345, Maipú",
      "matricula": "MK 2140",
      "insurances": [
        "OSEP",
        "OSDE",
        "Particular"
      ],
      "rating": "4.9",
      "nextSlot": "Mañana 15:00",
      "phone": "5492610000000",
      "precio": "Desde $25.000",
      "modalidad": "Presencial",
      "mediosPago": ["Efectivo", "Transferencia", "Mercado Pago"],
      "bio": "Rehabilitación traumatológica, fisioterapia y recuperación deportiva personalizada."
    }
  ],
  "pharmacies": [
    {
      "id": 1,
      "lat": -32.984,
      "lng": -68.877,
      "name": "Farmacia Chacras Centro",
      "area": "Luján / Chacras",
      "address": "Aguinaga 1320, Chacras de Coria",
      "hours": "Abierta 24 hs (De Turno)",
      "mediosPago": ["Efectivo", "Tarjeta de crédito", "Tarjeta de débito", "Mercado Pago"],
      "phone": "261 496-1120"
    },
    {
      "id": 2,
      "lat": -33.0335,
      "lng": -68.877,
      "name": "Farmacia del Puente Luján",
      "area": "Luján / Chacras",
      "address": "San Martín 590, Luján de Cuyo",
      "hours": "Abierta 24 hs (De Turno)",
      "mediosPago": ["Efectivo", "Tarjeta de crédito", "Tarjeta de débito", "Mercado Pago"],
      "phone": "261 498-2240"
    },
    {
      "id": 3,
      "lat": -32.889,
      "lng": -68.853,
      "name": "Farmacia Arístides",
      "area": "Capital / Godoy Cruz",
      "address": "Arístides Villanueva 455, Ciudad",
      "hours": "Abierta 24 hs (De Turno)",
      "mediosPago": ["Efectivo", "Tarjeta de crédito", "Tarjeta de débito", "Mercado Pago"],
      "phone": "261 429-8810"
    }
  ],
  "products": [
    {
      "id": 101,
      "name": "Tensiómetro Digital de Brazo",
      "category": "Diagnóstico",
      "price": 48500,
      "tag": "Envío hoy"
    },
    {
      "id": 102,
      "name": "Oxímetro de Pulso LED",
      "category": "Monitoreo",
      "price": 24900,
      "tag": "Más vendido"
    },
    {
      "id": 103,
      "name": "Nebulizador Ultrasónico Silencioso",
      "category": "Respiratorio",
      "price": 62000,
      "tag": "Garantía 2 años"
    },
    {
      "id": 104,
      "name": "Termómetro Infrarrojo Sin Contacto",
      "category": "Pediatría",
      "price": 31500,
      "tag": "Stock local"
    }
  ]
};

// Lo de siempre + los datos de prueba (rotulados con demo: true)
export const DEFAULT_SALUD_DATA = {
  ...BASE_DATA,
  entities: [...BASE_DATA.entities, ...DEMO_DATA.entities],
  pharmacies: [...BASE_DATA.pharmacies, ...DEMO_DATA.pharmacies],
  products: [...BASE_DATA.products, ...DEMO_DATA.products]
};
