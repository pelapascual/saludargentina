export const DEFAULT_SALUD_DATA = {
  config: {
    adminPassword: "salud2026",
    whatsappNumber: "5492615550101",
    githubOwner: "pelapascual",
    githubRepo: "saludargentina",
    githubBranch: "main"
  },
  entities: [
    {
      id: "ent-1",
      type: "profesional",
      name: "Dra. Valentina Morales",
      category: "Clínica Médica",
      matricula: "MP 11420",
      province: "Mendoza",
      zone: "Chacras de Coria",
      address: "Italia 5820, Chacras de Coria",
      lat: -32.9838,
      lng: -68.8782,
      phone: "5492615551101",
      rating: "4.9",
      reviews: 124,
      nextSlot: "Hoy 17:30 hs",
      insurances: ["OSDE", "Swiss Medical", "Particular"],
      bio: "Especialista en medicina interna y atención integral del adulto en Chacras de Coria."
    },
    {
      id: "ent-2",
      type: "centro",
      name: "Centro Médico Chacras Salud",
      category: "Policonsultorio & Guardia",
      matricula: "Hab. Min. Salud 402",
      province: "Mendoza",
      zone: "Chacras de Coria",
      address: "Viamonte 5120, Chacras de Coria",
      lat: -32.9785,
      lng: -68.8735,
      phone: "5492615551102",
      rating: "4.9",
      reviews: 310,
      nextSlot: "Turnos en el día",
      insurances: ["OSDE", "OSEP", "Swiss Medical", "Galeno"],
      bio: "Consultorios externos, laboratorio de análisis clínicos, ecografías y guardia médica."
    },
    {
      id: "ent-3",
      type: "profesional",
      name: "Dr. Martín Echegaray",
      category: "Cardiología",
      matricula: "MP 9834",
      province: "Mendoza",
      zone: "Mendoza Capital",
      address: "Av. España 1240, Mendoza Capital",
      lat: -32.8908,
      lng: -68.8442,
      phone: "5492615551103",
      rating: "4.8",
      reviews: 89,
      nextSlot: "Mañana 09:30 hs",
      insurances: ["OSDE", "OSEP", "Particular"],
      bio: "Electrocardiograma, ergometría, ecocardiograma Doppler y control preventivo."
    },
    {
      id: "ent-4",
      type: "comerciante",
      name: "Kinesiología & Rehab Deportiva",
      category: "Kinesiología & Fisioterapia",
      matricula: "MP 4512",
      province: "Mendoza",
      zone: "Maipú",
      address: "Ozamis 345, Maipú",
      lat: -32.9765,
      lng: -68.7862,
      phone: "5492615551104",
      rating: "4.9",
      reviews: 76,
      nextSlot: "Mañana 15:00 hs",
      insurances: ["OSEP", "OSDE", "Particular"],
      bio: "Rehabilitación traumatológica, deportiva y postquirúrgica con equipamiento moderno."
    },
    {
      id: "ent-5",
      type: "comerciante",
      name: "Ortopedia Luján & Insumos",
      category: "Ortopedia & Insumos Médicos",
      matricula: "Comercio Habilitado",
      province: "Mendoza",
      zone: "Luján de Cuyo",
      address: "San Martín 1420, Luján de Cuyo",
      lat: -33.0362,
      lng: -68.8789,
      phone: "5492615551105",
      rating: "4.8",
      reviews: 64,
      nextSlot: "Abierto hasta 20:00 hs",
      insurances: ["OSDE", "OSEP", "PAMI", "Particular"],
      bio: "Alquiler y venta de sillas de ruedas, muletas, férulas, plantillas y equipamiento."
    },
    {
      id: "ent-6",
      type: "profesional",
      name: "Dra. Lucía Ferreyra",
      category: "Pediatría",
      matricula: "MP 12905",
      province: "Mendoza",
      zone: "Godoy Cruz",
      address: "Paso de los Andes 890, Godoy Cruz",
      lat: -32.9255,
      lng: -68.8548,
      phone: "5492615551106",
      rating: "5.0",
      reviews: 142,
      nextSlot: "Hoy 18:15 hs",
      insurances: ["OSDE", "Swiss Medical", "Galeno", "Particular"],
      bio: "Control del niño sano, lactancia, vacunación y seguimiento pediátrico."
    }
  ],
  pharmacies: [
    {
      id: "pharm-1",
      name: "Farmacia Chacras Centro",
      area: "Luján / Chacras",
      zone: "Chacras de Coria",
      address: "Viamonte 5120, Chacras de Coria",
      lat: -32.9802,
      lng: -68.8758,
      hours: "Abierta 24 hs (De Turno)",
      phone: "261 496-1234"
    },
    {
      id: "pharm-2",
      name: "Farmacia Luján Norte",
      area: "Luján / Chacras",
      zone: "Luján de Cuyo",
      address: "San Martín 1540, Luján de Cuyo",
      lat: -33.0321,
      lng: -68.8775,
      hours: "Abierta 24 hs (De Turno)",
      phone: "261 498-4421"
    },
    {
      id: "pharm-3",
      name: "Farmacia Del Carmen",
      area: "Capital / Godoy Cruz",
      zone: "Godoy Cruz",
      address: "Paso de los Andes 320, Godoy Cruz",
      lat: -32.9212,
      lng: -68.8531,
      hours: "Abierta 24 hs (De Turno)",
      phone: "261 428-9910"
    }
  ],
  products: [
    {
      id: "prod-1",
      name: "Tensiómetro Digital de Brazo",
      category: "Diagnóstico",
      tag: "Entrega en el día",
      price: 54900
    },
    {
      id: "prod-2",
      name: "Oxímetro de Pulso LED",
      category: "Monitoreo",
      tag: "Stock disponible",
      price: 24500
    },
    {
      id: "prod-3",
      name: "Nebulizador Ultrasónico Silencioso",
      category: "Respiratorio",
      tag: "Garantía 1 año",
      price: 68000
    },
    {
      id: "prod-4",
      name: "Botiquín Primeros Auxilios Hogar",
      category: "Prevención",
      tag: "Completo 35 piezas",
      price: 31900
    }
  ]
};
