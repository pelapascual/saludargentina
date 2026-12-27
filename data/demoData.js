// Datos DE PRUEBA para mostrar el portal. Todos llevan demo: true y "(prueba)" o "Profesional de prueba" en su ficha.
// Se pueden borrar todos juntos desde el superadmin cuando haya datos reales.
export const DEMO_DATA = {
 "entities": [
  {
   "id": 1001,
   "demo": true,
   "lat": -32.88925,
   "lng": -68.79252,
   "type": "profesional",
   "name": "Dra. Ana Sosa",
   "category": "Pediatría",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Bandera de los Andes 1597, Guaymallén",
   "matricula": "MP 4900",
   "insurances": [
    "Andes Salud",
    "Swiss Medical",
    "OSEP",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Mañana 11:15",
   "phone": "",
   "expertoEn": [
    "Control del niño sano",
    "Vacunas",
    "Bronquiolitis"
   ],
   "telemedicina": true,
   "precio": "$25.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Efectivo",
    "Transferencia",
    "Mercado Pago"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en pediatría. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   },
   "lugares": [
    1038,
    1044,
    1048
   ]
  },
  {
   "id": 1002,
   "demo": true,
   "lat": -33.03194,
   "lng": -68.86725,
   "type": "profesional",
   "name": "Dr. Lucas Morán",
   "category": "Ginecología",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Almirante Brown 303, Luján de Cuyo",
   "matricula": "MP 10244",
   "insurances": [
    "OSEP",
    "Andes Salud",
    "OSDE",
    "Particular"
   ],
   "rating": "4.4",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Control anual",
    "Embarazo",
    "Anticoncepción"
   ],
   "telemedicina": false,
   "precio": "$45.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Transferencia",
    "Tarjeta de crédito",
    "Efectivo"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en ginecología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1040,
    1043,
    1047
   ]
  },
  {
   "id": 1003,
   "demo": true,
   "lat": -32.97829,
   "lng": -68.79349,
   "type": "profesional",
   "name": "Dra. Lucía Godoy",
   "category": "Cardiología",
   "zone": "Maipú",
   "provincia": "Mendoza",
   "address": "Ozamis 2411, Maipú",
   "matricula": "MP 4953",
   "insurances": [
    "Particular",
    "Swiss Medical",
    "OMINT",
    "Particular"
   ],
   "rating": "4.7",
   "nextSlot": "Mañana 11:15",
   "phone": "",
   "expertoEn": [
    "Hipertensión",
    "Electrocardiograma",
    "Riesgo cardiovascular"
   ],
   "telemedicina": false,
   "precio": "$40.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Tarjeta de débito",
    "Transferencia",
    "Efectivo"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en cardiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1004,
   "demo": true,
   "lat": -32.99069,
   "lng": -68.87028,
   "type": "profesional",
   "name": "Dr. Martín Morán",
   "category": "Dermatología",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Larrea 2251, Chacras de Coria",
   "matricula": "MP 19223",
   "insurances": [
    "Sancor Salud",
    "OMINT",
    "Galeno",
    "Particular"
   ],
   "rating": "4.7",
   "nextSlot": "Hoy 16:00",
   "phone": "",
   "expertoEn": [
    "Lunares",
    "Acné",
    "Dermatoscopía"
   ],
   "telemedicina": true,
   "precio": "$40.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Tarjeta de débito",
    "Tarjeta de crédito",
    "Mercado Pago"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en dermatología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   },
   "lugares": [
    1039
   ]
  },
  {
   "id": 1005,
   "demo": true,
   "lat": -32.86406,
   "lng": -68.82396,
   "type": "profesional",
   "name": "Dra. Julieta Morán",
   "category": "Traumatología",
   "zone": "Las Heras",
   "provincia": "Mendoza",
   "address": "Independencia 1493, Las Heras",
   "matricula": "MP 14474",
   "insurances": [
    "Particular",
    "OMINT",
    "Andes Salud",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Hoy 16:00",
   "phone": "",
   "expertoEn": [
    "Rodilla",
    "Lesiones deportivas",
    "Columna"
   ],
   "telemedicina": false,
   "precio": "$40.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Efectivo",
    "Tarjeta de débito",
    "Mercado Pago"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en traumatología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1037
   ]
  },
  {
   "id": 1006,
   "demo": true,
   "lat": -32.96817,
   "lng": -68.77827,
   "type": "profesional",
   "name": "Dr. Nicolás Arenas",
   "category": "Clínica Médica",
   "zone": "Maipú",
   "provincia": "Mendoza",
   "address": "Urquiza 192, Maipú",
   "matricula": "MP 18128",
   "insurances": [
    "Sancor Salud",
    "OSDE",
    "PAMI",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Chequeos",
    "Diabetes",
    "Adultos mayores"
   ],
   "telemedicina": false,
   "precio": "$30.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en clínica médica. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1007,
   "demo": true,
   "lat": -32.89751,
   "lng": -68.84816,
   "type": "profesional",
   "name": "Dra. Carla Álvarez",
   "category": "Odontología",
   "zone": "Ciudad",
   "provincia": "Mendoza",
   "address": "Rivadavia 1863, Ciudad",
   "matricula": "MP 12123",
   "insurances": [
    "Medifé",
    "Sancor Salud",
    "Particular",
    "Particular"
   ],
   "rating": "5.0",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Ortodoncia",
    "Implantes",
    "Blanqueamiento"
   ],
   "telemedicina": true,
   "precio": "$30.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Tarjeta de crédito",
    "Efectivo",
    "Transferencia"
   ],
   "profesion": "Odontólogo/a",
   "bio": "Profesional de prueba en odontología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   },
   "lugares": [
    1042
   ]
  },
  {
   "id": 1008,
   "demo": true,
   "lat": -32.98086,
   "lng": -68.88269,
   "type": "profesional",
   "name": "Lic. Juan Álvarez",
   "category": "Psicología",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Pueyrredón 2289, Chacras de Coria",
   "matricula": "MP 15099",
   "insurances": [
    "Particular",
    "Sancor Salud",
    "OSDE",
    "Particular"
   ],
   "rating": "4.8",
   "nextSlot": "Lunes 10:00",
   "phone": "",
   "expertoEn": [
    "Ansiedad",
    "Terapia de pareja",
    "Adolescentes"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "profesion": "Psicólogo/a",
   "bio": "Profesional de prueba en psicología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1039
   ]
  },
  {
   "id": 1009,
   "demo": true,
   "lat": -32.85554,
   "lng": -68.82844,
   "type": "profesional",
   "name": "Lic. Valeria Gómez",
   "category": "Kinesiología",
   "zone": "Las Heras",
   "provincia": "Mendoza",
   "address": "San Miguel 375, Las Heras",
   "matricula": "MP 9840",
   "insurances": [
    "OMINT",
    "OSDE",
    "PAMI",
    "Particular"
   ],
   "rating": "4.5",
   "nextSlot": "Hoy 16:00",
   "phone": "",
   "expertoEn": [
    "Rehabilitación",
    "Columna",
    "Deportiva"
   ],
   "telemedicina": true,
   "precio": "$45.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Transferencia",
    "Efectivo",
    "Tarjeta de crédito"
   ],
   "profesion": "Kinesiólogo/a",
   "bio": "Profesional de prueba en kinesiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1037
   ]
  },
  {
   "id": 1010,
   "demo": true,
   "lat": -32.99139,
   "lng": -68.77702,
   "type": "profesional",
   "name": "Lic. Lucas Arenas",
   "category": "Nutrición",
   "zone": "Maipú",
   "provincia": "Mendoza",
   "address": "Padre Vázquez 2698, Maipú",
   "matricula": "MP 11265",
   "insurances": [
    "Sancor Salud",
    "Particular",
    "OMINT",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Miércoles 08:30",
   "phone": "",
   "expertoEn": [
    "Plan alimentario",
    "Deportistas",
    "Celiaquía"
   ],
   "telemedicina": false,
   "precio": "$40.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Mercado Pago",
    "Tarjeta de débito",
    "Efectivo"
   ],
   "profesion": "Nutricionista",
   "bio": "Profesional de prueba en nutrición. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1011,
   "demo": true,
   "lat": -32.93605,
   "lng": -68.84958,
   "type": "profesional",
   "name": "Dra. Carla Sánchez",
   "category": "Oftalmología",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Perito Moreno 2214, Godoy Cruz",
   "matricula": "MP 3756",
   "insurances": [
    "Swiss Medical",
    "Andes Salud",
    "Sancor Salud",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Lunes 10:00",
   "phone": "",
   "expertoEn": [
    "Fondo de ojo",
    "Cataratas",
    "Lentes de contacto"
   ],
   "telemedicina": false,
   "precio": "$60.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Efectivo",
    "Tarjeta de débito",
    "Mercado Pago"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en oftalmología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1041
   ]
  },
  {
   "id": 1012,
   "demo": true,
   "lat": -32.8902,
   "lng": -68.79346,
   "type": "profesional",
   "name": "Lic. Pablo Godoy",
   "category": "Fonoaudiología",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Libertad 2706, Guaymallén",
   "matricula": "MP 10308",
   "insurances": [
    "Particular",
    "Swiss Medical",
    "Andes Salud",
    "Particular"
   ],
   "rating": "4.9",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Lenguaje infantil",
    "Audiometría",
    "Voz"
   ],
   "telemedicina": false,
   "precio": "$30.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Tarjeta de débito",
    "Efectivo",
    "Mercado Pago"
   ],
   "profesion": "Fonoaudiólogo/a",
   "bio": "Profesional de prueba en fonoaudiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1038,
    1044,
    1048
   ]
  },
  {
   "id": 1013,
   "demo": true,
   "lat": -32.98829,
   "lng": -68.88278,
   "type": "profesional",
   "name": "Dra. Camila Giménez",
   "category": "Pediatría",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Pueyrredón 3061, Chacras de Coria",
   "matricula": "MP 14453",
   "insurances": [
    "Sancor Salud",
    "PAMI",
    "Swiss Medical",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Mañana 11:15",
   "phone": "",
   "expertoEn": [
    "Control del niño sano",
    "Vacunas",
    "Bronquiolitis"
   ],
   "telemedicina": true,
   "precio": "$30.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Transferencia",
    "Efectivo",
    "Tarjeta de crédito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en pediatría. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   },
   "lugares": [
    1039
   ]
  },
  {
   "id": 1014,
   "demo": true,
   "lat": -33.03874,
   "lng": -68.87456,
   "type": "profesional",
   "name": "Dr. Martín Arenas",
   "category": "Ginecología",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Sáenz Peña 2058, Luján de Cuyo",
   "matricula": "MP 8849",
   "insurances": [
    "Medifé",
    "Sancor Salud",
    "PAMI",
    "Particular"
   ],
   "rating": "4.8",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Control anual",
    "Embarazo",
    "Anticoncepción"
   ],
   "telemedicina": true,
   "precio": "$40.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Tarjeta de crédito",
    "Transferencia",
    "Efectivo"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en ginecología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1040,
    1043,
    1047
   ]
  },
  {
   "id": 1015,
   "demo": true,
   "lat": -32.89787,
   "lng": -68.83608,
   "type": "profesional",
   "name": "Dra. Martina Bustos",
   "category": "Cardiología",
   "zone": "Ciudad",
   "provincia": "Mendoza",
   "address": "Rivadavia 2540, Ciudad",
   "matricula": "MP 18543",
   "insurances": [
    "Sancor Salud",
    "OSDE",
    "Andes Salud",
    "Particular"
   ],
   "rating": "4.2",
   "nextSlot": "Miércoles 08:30",
   "phone": "",
   "expertoEn": [
    "Hipertensión",
    "Electrocardiograma",
    "Riesgo cardiovascular"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Transferencia",
    "Tarjeta de crédito",
    "Mercado Pago"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en cardiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1042
   ]
  },
  {
   "id": 1016,
   "demo": true,
   "lat": -32.99032,
   "lng": -68.86803,
   "type": "profesional",
   "name": "Dr. Juan Correa",
   "category": "Dermatología",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Viamonte 1299, Chacras de Coria",
   "matricula": "MP 19422",
   "insurances": [
    "Swiss Medical",
    "Sancor Salud",
    "Galeno",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Miércoles 08:30",
   "phone": "",
   "expertoEn": [
    "Lunares",
    "Acné",
    "Dermatoscopía"
   ],
   "telemedicina": true,
   "precio": "$50.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en dermatología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1017,
   "demo": true,
   "lat": -32.92574,
   "lng": -68.84524,
   "type": "profesional",
   "name": "Dra. Ana Ruiz",
   "category": "Traumatología",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Perito Moreno 2592, Godoy Cruz",
   "matricula": "MP 3128",
   "insurances": [
    "OSDE",
    "Particular",
    "Andes Salud",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Rodilla",
    "Lesiones deportivas",
    "Columna"
   ],
   "telemedicina": true,
   "precio": "$25.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Transferencia",
    "Mercado Pago",
    "Efectivo"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en traumatología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1041
   ]
  },
  {
   "id": 1018,
   "demo": true,
   "lat": -32.99064,
   "lng": -68.79341,
   "type": "profesional",
   "name": "Dr. Juan Funes",
   "category": "Clínica Médica",
   "zone": "Maipú",
   "provincia": "Mendoza",
   "address": "Pescara 2400, Maipú",
   "matricula": "MP 3913",
   "insurances": [
    "PAMI",
    "OMINT",
    "Sancor Salud",
    "Particular"
   ],
   "rating": "4.7",
   "nextSlot": "Lunes 10:00",
   "phone": "",
   "expertoEn": [
    "Chequeos",
    "Diabetes",
    "Adultos mayores"
   ],
   "telemedicina": false,
   "precio": "$30.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en clínica médica. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1019,
   "demo": true,
   "lat": -32.92172,
   "lng": -68.83676,
   "type": "profesional",
   "name": "Dra. Carla Godoy",
   "category": "Odontología",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Perito Moreno 1933, Godoy Cruz",
   "matricula": "MP 7493",
   "insurances": [
    "Medifé",
    "PAMI",
    "Particular",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Hoy 16:00",
   "phone": "",
   "expertoEn": [
    "Ortodoncia",
    "Implantes",
    "Blanqueamiento"
   ],
   "telemedicina": false,
   "precio": "$40.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Tarjeta de crédito",
    "Tarjeta de débito",
    "Efectivo"
   ],
   "profesion": "Odontólogo/a",
   "bio": "Profesional de prueba en odontología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1020,
   "demo": true,
   "lat": -32.99129,
   "lng": -68.87181,
   "type": "profesional",
   "name": "Lic. Federico Álvarez",
   "category": "Psicología",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Larrea 662, Chacras de Coria",
   "matricula": "MP 18326",
   "insurances": [
    "Swiss Medical",
    "PAMI",
    "Medifé",
    "Particular"
   ],
   "rating": "4.9",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Ansiedad",
    "Terapia de pareja",
    "Adolescentes"
   ],
   "telemedicina": false,
   "precio": "$60.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Tarjeta de crédito",
    "Mercado Pago",
    "Tarjeta de débito"
   ],
   "profesion": "Psicólogo/a",
   "bio": "Profesional de prueba en psicología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1021,
   "demo": true,
   "lat": -32.85686,
   "lng": -68.8353,
   "type": "profesional",
   "name": "Lic. Paula Sosa",
   "category": "Kinesiología",
   "zone": "Las Heras",
   "provincia": "Mendoza",
   "address": "Regalado Olguín 1598, Las Heras",
   "matricula": "MP 3638",
   "insurances": [
    "Sancor Salud",
    "Andes Salud",
    "OMINT",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Hoy 16:00",
   "phone": "",
   "expertoEn": [
    "Rehabilitación",
    "Columna",
    "Deportiva"
   ],
   "telemedicina": true,
   "precio": "$45.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Transferencia",
    "Efectivo",
    "Mercado Pago"
   ],
   "profesion": "Kinesiólogo/a",
   "bio": "Profesional de prueba en kinesiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1037
   ]
  },
  {
   "id": 1022,
   "demo": true,
   "lat": -32.98951,
   "lng": -68.86797,
   "type": "profesional",
   "name": "Lic. Martín Correa",
   "category": "Nutrición",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Larrea 262, Chacras de Coria",
   "matricula": "MP 8949",
   "insurances": [
    "Galeno",
    "OSDE",
    "Medifé",
    "Particular"
   ],
   "rating": "4.9",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Plan alimentario",
    "Deportistas",
    "Celiaquía"
   ],
   "telemedicina": false,
   "precio": "$35.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Tarjeta de crédito",
    "Mercado Pago",
    "Tarjeta de débito"
   ],
   "profesion": "Nutricionista",
   "bio": "Profesional de prueba en nutrición. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1023,
   "demo": true,
   "lat": -32.90985,
   "lng": -68.80062,
   "type": "profesional",
   "name": "Dra. Martina Ponce",
   "category": "Oftalmología",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Bandera de los Andes 1201, Guaymallén",
   "matricula": "MP 3551",
   "insurances": [
    "PAMI",
    "Galeno",
    "Particular",
    "Particular"
   ],
   "rating": "4.7",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Fondo de ojo",
    "Cataratas",
    "Lentes de contacto"
   ],
   "telemedicina": true,
   "precio": "$60.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Mercado Pago",
    "Efectivo",
    "Tarjeta de crédito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en oftalmología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1038,
    1044,
    1048
   ]
  },
  {
   "id": 1024,
   "demo": true,
   "lat": -32.98197,
   "lng": -68.77603,
   "type": "profesional",
   "name": "Lic. Lucas Álvarez",
   "category": "Fonoaudiología",
   "zone": "Maipú",
   "provincia": "Mendoza",
   "address": "Ozamis 2258, Maipú",
   "matricula": "MP 10813",
   "insurances": [
    "PAMI",
    "OSDE",
    "Galeno",
    "Particular"
   ],
   "rating": "4.2",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Lenguaje infantil",
    "Audiometría",
    "Voz"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Transferencia",
    "Tarjeta de crédito",
    "Mercado Pago"
   ],
   "profesion": "Fonoaudiólogo/a",
   "bio": "Profesional de prueba en fonoaudiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1025,
   "demo": true,
   "lat": -32.853,
   "lng": -68.83573,
   "type": "profesional",
   "name": "Dra. Paula Pérez",
   "category": "Pediatría",
   "zone": "Las Heras",
   "provincia": "Mendoza",
   "address": "Independencia 251, Las Heras",
   "matricula": "MP 3502",
   "insurances": [
    "OSEP",
    "Andes Salud",
    "Swiss Medical",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Control del niño sano",
    "Vacunas",
    "Bronquiolitis"
   ],
   "telemedicina": false,
   "precio": "$25.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en pediatría. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1026,
   "demo": true,
   "lat": -32.89549,
   "lng": -68.77842,
   "type": "profesional",
   "name": "Dr. Federico Videla",
   "category": "Ginecología",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Godoy Cruz 1757, Guaymallén",
   "matricula": "MP 14388",
   "insurances": [
    "OSEP",
    "OSDE",
    "Particular",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Control anual",
    "Embarazo",
    "Anticoncepción"
   ],
   "telemedicina": false,
   "precio": "$40.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Efectivo",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en ginecología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1027,
   "demo": true,
   "lat": -32.98586,
   "lng": -68.87686,
   "type": "profesional",
   "name": "Dra. Carla Bustos",
   "category": "Cardiología",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Viamonte 2937, Chacras de Coria",
   "matricula": "MP 12602",
   "insurances": [
    "OSEP",
    "OMINT",
    "OSDE",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Mañana 11:15",
   "phone": "",
   "expertoEn": [
    "Hipertensión",
    "Electrocardiograma",
    "Riesgo cardiovascular"
   ],
   "telemedicina": true,
   "precio": "$35.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Transferencia",
    "Tarjeta de débito",
    "Efectivo"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en cardiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1028,
   "demo": true,
   "lat": -32.87832,
   "lng": -68.85037,
   "type": "profesional",
   "name": "Dr. Federico Quiroga",
   "category": "Dermatología",
   "zone": "Ciudad",
   "provincia": "Mendoza",
   "address": "San Martín 1473, Ciudad",
   "matricula": "MP 15505",
   "insurances": [
    "PAMI",
    "OMINT",
    "Galeno",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Lunares",
    "Acné",
    "Dermatoscopía"
   ],
   "telemedicina": true,
   "precio": "$60.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Efectivo",
    "Tarjeta de débito",
    "Transferencia"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en dermatología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   },
   "lugares": [
    1042
   ]
  },
  {
   "id": 1029,
   "demo": true,
   "lat": -32.92891,
   "lng": -68.8568,
   "type": "profesional",
   "name": "Dra. Ana Ortiz",
   "category": "Traumatología",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Tomba 2679, Godoy Cruz",
   "matricula": "MP 10628",
   "insurances": [
    "PAMI",
    "Andes Salud",
    "OSDE",
    "Particular"
   ],
   "rating": "4.7",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Rodilla",
    "Lesiones deportivas",
    "Columna"
   ],
   "telemedicina": false,
   "precio": "$45.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Tarjeta de débito",
    "Mercado Pago",
    "Efectivo"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en traumatología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1041
   ]
  },
  {
   "id": 1030,
   "demo": true,
   "lat": -32.89462,
   "lng": -68.78656,
   "type": "profesional",
   "name": "Dr. Juan Herrera",
   "category": "Clínica Médica",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Mitre 3105, Guaymallén",
   "matricula": "MP 19565",
   "insurances": [
    "OSDE",
    "Andes Salud",
    "OSEP",
    "Particular"
   ],
   "rating": "4.9",
   "nextSlot": "Lunes 10:00",
   "phone": "",
   "expertoEn": [
    "Chequeos",
    "Diabetes",
    "Adultos mayores"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Efectivo",
    "Transferencia",
    "Mercado Pago"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en clínica médica. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1031,
   "demo": true,
   "lat": -32.92321,
   "lng": -68.83477,
   "type": "profesional",
   "name": "Dra. Valeria Ruiz",
   "category": "Odontología",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Lateral Sur 307, Godoy Cruz",
   "matricula": "MP 3617",
   "insurances": [
    "Andes Salud",
    "Swiss Medical",
    "OMINT",
    "Particular"
   ],
   "rating": "4.4",
   "nextSlot": "Mañana 11:15",
   "phone": "",
   "expertoEn": [
    "Ortodoncia",
    "Implantes",
    "Blanqueamiento"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Transferencia",
    "Efectivo",
    "Tarjeta de débito"
   ],
   "profesion": "Odontólogo/a",
   "bio": "Profesional de prueba en odontología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1032,
   "demo": true,
   "lat": -33.03563,
   "lng": -68.87058,
   "type": "profesional",
   "name": "Lic. Nicolás Moyano",
   "category": "Psicología",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Sáenz Peña 1045, Luján de Cuyo",
   "matricula": "MP 18084",
   "insurances": [
    "OMINT",
    "Medifé",
    "PAMI",
    "Particular"
   ],
   "rating": "4.6",
   "nextSlot": "Martes 15:30",
   "phone": "",
   "expertoEn": [
    "Ansiedad",
    "Terapia de pareja",
    "Adolescentes"
   ],
   "telemedicina": true,
   "precio": "$25.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Efectivo",
    "Tarjeta de crédito",
    "Mercado Pago"
   ],
   "profesion": "Psicólogo/a",
   "bio": "Profesional de prueba en psicología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   },
   "lugares": [
    1040,
    1043,
    1047
   ]
  },
  {
   "id": 1033,
   "demo": true,
   "lat": -32.89636,
   "lng": -68.78537,
   "type": "profesional",
   "name": "Lic. Camila Morán",
   "category": "Kinesiología",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Godoy Cruz 151, Guaymallén",
   "matricula": "MP 18807",
   "insurances": [
    "OSEP",
    "OMINT",
    "Galeno",
    "Particular"
   ],
   "rating": "5.0",
   "nextSlot": "Hoy 16:00",
   "phone": "",
   "expertoEn": [
    "Rehabilitación",
    "Columna",
    "Deportiva"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Tarjeta de débito",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "profesion": "Kinesiólogo/a",
   "bio": "Profesional de prueba en kinesiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1034,
   "demo": true,
   "lat": -32.85381,
   "lng": -68.83716,
   "type": "profesional",
   "name": "Lic. Esteban Videla",
   "category": "Nutrición",
   "zone": "Las Heras",
   "provincia": "Mendoza",
   "address": "Independencia 451, Las Heras",
   "matricula": "MP 18497",
   "insurances": [
    "OSEP",
    "Galeno",
    "OMINT",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Lunes 10:00",
   "phone": "",
   "expertoEn": [
    "Plan alimentario",
    "Deportistas",
    "Celiaquía"
   ],
   "telemedicina": false,
   "precio": "$40.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Mercado Pago",
    "Tarjeta de crédito",
    "Efectivo"
   ],
   "profesion": "Nutricionista",
   "bio": "Profesional de prueba en nutrición. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "09:00",
      "13:00"
     ]
    ],
    "Jue": [
     [
      "09:00",
      "13:00"
     ],
     [
      "16:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "09:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1035,
   "demo": true,
   "lat": -32.88754,
   "lng": -68.8544,
   "type": "profesional",
   "name": "Dra. Julieta Correa",
   "category": "Oftalmología",
   "zone": "Ciudad",
   "provincia": "Mendoza",
   "address": "Sarmiento 643, Ciudad",
   "matricula": "MP 19670",
   "insurances": [
    "Galeno",
    "PAMI",
    "Sancor Salud",
    "Particular"
   ],
   "rating": "4.4",
   "nextSlot": "Mañana 11:15",
   "phone": "",
   "expertoEn": [
    "Fondo de ojo",
    "Cataratas",
    "Lentes de contacto"
   ],
   "telemedicina": true,
   "precio": "$30.000",
   "modalidad": "Presencial",
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "profesion": "Médico/a",
   "bio": "Profesional de prueba en oftalmología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Lun": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "14:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1036,
   "demo": true,
   "lat": -32.89455,
   "lng": -68.79201,
   "type": "profesional",
   "name": "Lic. Tomás Lucero",
   "category": "Fonoaudiología",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Bandera de los Andes 1457, Guaymallén",
   "matricula": "MP 3057",
   "insurances": [
    "Sancor Salud",
    "Particular",
    "Medifé",
    "Particular"
   ],
   "rating": "4.3",
   "nextSlot": "Hoy 18:30",
   "phone": "",
   "expertoEn": [
    "Lenguaje infantil",
    "Audiometría",
    "Voz"
   ],
   "telemedicina": false,
   "precio": "$50.000",
   "modalidad": "Presencial y videollamada",
   "mediosPago": [
    "Tarjeta de débito",
    "Transferencia",
    "Efectivo"
   ],
   "profesion": "Fonoaudiólogo/a",
   "bio": "Profesional de prueba en fonoaudiología. Esta ficha es un ejemplo para mostrar cómo se ve el portal.",
   "horarios": {
    "Mar": [
     [
      "08:00",
      "12:30"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "12:30"
     ],
     [
      "15:00",
      "19:00"
     ]
    ],
    "Sáb": [
     [
      "09:00",
      "12:00"
     ]
    ]
   }
  },
  {
   "id": 1037,
   "demo": true,
   "lat": -32.85564,
   "lng": -68.81912,
   "type": "centro",
   "subtipo": "hospital",
   "name": "Hospital Central (prueba)",
   "category": "Guardia 24 hs · Clínica médica · Traumatología",
   "zone": "Las Heras",
   "provincia": "Mendoza",
   "address": "San Miguel 1577, Las Heras",
   "insurances": [
    "Medifé",
    "Galeno",
    "OSEP",
    "OSDE"
   ],
   "rating": "4.0",
   "phone": "",
   "guardia": true,
   "mediosPago": [
    "Tarjeta de débito",
    "Tarjeta de crédito",
    "Efectivo"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "hours": "Guardia 24 hs"
  },
  {
   "id": 1038,
   "demo": true,
   "lat": -32.90153,
   "lng": -68.79443,
   "type": "centro",
   "subtipo": "hospital",
   "name": "Hospital Pediátrico (prueba)",
   "category": "Pediatría · Guardia 24 hs",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Libertad 1852, Guaymallén",
   "insurances": [
    "OSEP",
    "Medifé",
    "Swiss Medical",
    "Sancor Salud"
   ],
   "rating": "4.0",
   "phone": "",
   "guardia": true,
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "hours": "Guardia 24 hs"
  },
  {
   "id": 1039,
   "demo": true,
   "lat": -32.99167,
   "lng": -68.86813,
   "type": "centro",
   "subtipo": "clinica",
   "name": "Clínica del Parque (prueba)",
   "category": "Clínica médica · Cirugía · Imágenes",
   "zone": "Chacras de Coria",
   "provincia": "Mendoza",
   "address": "Pueyrredón 300, Chacras de Coria",
   "insurances": [
    "Andes Salud",
    "OSDE",
    "Particular",
    "Swiss Medical"
   ],
   "rating": "4.3",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Tarjeta de débito",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1040,
   "demo": true,
   "lat": -33.02927,
   "lng": -68.87433,
   "type": "centro",
   "subtipo": "clinica",
   "name": "Sanatorio Andino (prueba)",
   "category": "Ginecología · Maternidad · Cardiología",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Almirante Brown 2786, Luján de Cuyo",
   "insurances": [
    "Swiss Medical",
    "Galeno",
    "OMINT",
    "Andes Salud"
   ],
   "rating": "4.6",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Efectivo",
    "Tarjeta de crédito",
    "Tarjeta de débito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1041,
   "demo": true,
   "lat": -32.9367,
   "lng": -68.84579,
   "type": "centro",
   "subtipo": "clinica",
   "name": "Clínica Cuyo Salud (prueba)",
   "category": "Traumatología · Kinesiología",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Rivadavia 2354, Godoy Cruz",
   "insurances": [
    "Swiss Medical",
    "OMINT",
    "Sancor Salud",
    "Medifé"
   ],
   "rating": "4.3",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Tarjeta de crédito",
    "Transferencia",
    "Efectivo"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1042,
   "demo": true,
   "lat": -32.89731,
   "lng": -68.84446,
   "type": "centro",
   "subtipo": "salita",
   "name": "CAPS N° 12 (prueba)",
   "category": "Atención primaria · Vacunación",
   "zone": "Ciudad",
   "provincia": "Mendoza",
   "address": "Sarmiento 1079, Ciudad",
   "insurances": [
    "Sancor Salud",
    "Galeno",
    "Swiss Medical",
    "OSEP"
   ],
   "rating": "4.6",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1043,
   "demo": true,
   "lat": -33.03442,
   "lng": -68.88096,
   "type": "centro",
   "subtipo": "salita",
   "name": "CAPS N° 31 (prueba)",
   "category": "Atención primaria · Pediatría",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Roque Sáenz Peña 3180, Luján de Cuyo",
   "insurances": [
    "OSEP",
    "OMINT",
    "Galeno",
    "Andes Salud"
   ],
   "rating": "4.9",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Tarjeta de crédito",
    "Transferencia",
    "Efectivo"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1044,
   "demo": true,
   "lat": -32.89048,
   "lng": -68.79277,
   "type": "centro",
   "subtipo": "salita",
   "name": "Centro de Salud Barrio Sur (prueba)",
   "category": "Clínica médica · Enfermería",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Mitre 1868, Guaymallén",
   "insurances": [
    "Galeno",
    "OSEP",
    "OSDE",
    "Andes Salud"
   ],
   "rating": "4.3",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Mercado Pago",
    "Transferencia",
    "Efectivo"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1045,
   "demo": true,
   "lat": -32.8921,
   "lng": -68.83556,
   "type": "centro",
   "subtipo": "vacunatorio",
   "name": "Vacunatorio Municipal (prueba)",
   "category": "Calendario nacional · Antigripal",
   "zone": "Ciudad",
   "provincia": "Mendoza",
   "address": "Rivadavia 2262, Ciudad",
   "insurances": [
    "OMINT",
    "Particular",
    "Swiss Medical",
    "Medifé"
   ],
   "rating": "4.0",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Tarjeta de crédito",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1046,
   "demo": true,
   "lat": -33.04439,
   "lng": -68.87019,
   "type": "centro",
   "subtipo": "vacunatorio",
   "name": "Vacunatorio del Este (prueba)",
   "category": "Calendario nacional · COVID-19",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Almirante Brown 448, Luján de Cuyo",
   "insurances": [
    "Andes Salud",
    "OSEP",
    "Particular",
    "Medifé"
   ],
   "rating": "4.0",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Transferencia",
    "Efectivo",
    "Tarjeta de débito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1047,
   "demo": true,
   "lat": -33.03971,
   "lng": -68.88693,
   "type": "centro",
   "subtipo": "centro",
   "name": "Centro Médico Plaza (prueba)",
   "category": "Consultorios · Laboratorio",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Roque Sáenz Peña 2263, Luján de Cuyo",
   "insurances": [
    "Medifé",
    "PAMI",
    "Andes Salud",
    "OSEP"
   ],
   "rating": "4.2",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Transferencia",
    "Tarjeta de crédito",
    "Mercado Pago"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1048,
   "demo": true,
   "lat": -32.90663,
   "lng": -68.78757,
   "type": "centro",
   "subtipo": "centro",
   "name": "Laboratorio Análisis Clínicos (prueba)",
   "category": "Laboratorio",
   "zone": "Guaymallén",
   "provincia": "Mendoza",
   "address": "Bandera de los Andes 2301, Guaymallén",
   "insurances": [
    "Galeno",
    "OMINT",
    "Particular",
    "OSDE"
   ],
   "rating": "4.5",
   "phone": "",
   "guardia": false,
   "mediosPago": [
    "Tarjeta de crédito",
    "Mercado Pago",
    "Tarjeta de débito"
   ],
   "bio": "Lugar de prueba para mostrar cómo se ve una ficha de institución.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1049,
   "demo": true,
   "lat": -32.92537,
   "lng": -68.8571,
   "type": "comerciante",
   "name": "Ortopedia Los Andes (prueba)",
   "category": "Ortopedia",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Rivadavia 2986, Godoy Cruz",
   "insurances": [],
   "rating": "4.6",
   "phone": "",
   "mediosPago": [
    "Efectivo",
    "Transferencia",
    "Mercado Pago",
    "Tarjeta de crédito"
   ],
   "bio": "Comercio de prueba.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1050,
   "demo": true,
   "lat": -33.03147,
   "lng": -68.88805,
   "type": "comerciante",
   "name": "Óptica Visión (prueba)",
   "category": "Óptica",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Sáenz Peña 2833, Luján de Cuyo",
   "insurances": [],
   "rating": "4.4",
   "phone": "",
   "mediosPago": [
    "Tarjeta de débito",
    "Tarjeta de crédito",
    "Mercado Pago",
    "Efectivo"
   ],
   "bio": "Comercio de prueba.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1051,
   "demo": true,
   "lat": -33.03889,
   "lng": -68.87991,
   "type": "comerciante",
   "name": "Ortopedia Mendoza Sur (prueba)",
   "category": "Ortopedia",
   "zone": "Luján de Cuyo",
   "provincia": "Mendoza",
   "address": "Almirante Brown 911, Luján de Cuyo",
   "insurances": [],
   "rating": "4.0",
   "phone": "",
   "mediosPago": [
    "Tarjeta de débito",
    "Efectivo",
    "Mercado Pago",
    "Tarjeta de crédito"
   ],
   "bio": "Comercio de prueba.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  },
  {
   "id": 1052,
   "demo": true,
   "lat": -32.93102,
   "lng": -68.83812,
   "type": "comerciante",
   "name": "Insumos Médicos Cuyo (prueba)",
   "category": "Insumos",
   "zone": "Godoy Cruz",
   "provincia": "Mendoza",
   "address": "Perito Moreno 2005, Godoy Cruz",
   "insurances": [],
   "rating": "4.2",
   "phone": "",
   "mediosPago": [
    "Tarjeta de débito",
    "Efectivo",
    "Transferencia",
    "Tarjeta de crédito"
   ],
   "bio": "Comercio de prueba.",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "20:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "13:00"
     ]
    ]
   }
  }
 ],
 "pharmacies": [
  {
   "id": 1001,
   "demo": true,
   "lat": -32.9875,
   "lng": -68.79264,
   "name": "Farmacia Moderna (prueba)",
   "area": "Maipú",
   "address": "Ozamis 2536, Maipú",
   "hours": "Abierta 24 hs (De Turno)",
   "deTurno": true,
   "mediosPago": [
    "Tarjeta de crédito",
    "Mercado Pago",
    "Efectivo",
    "Tarjeta de débito"
   ],
   "phone": ""
  },
  {
   "id": 1002,
   "demo": true,
   "lat": -32.87812,
   "lng": -68.85439,
   "name": "Farmacia del Sol (prueba)",
   "area": "Ciudad",
   "address": "Mitre 346, Ciudad",
   "hours": "Abierta 24 hs (De Turno)",
   "deTurno": true,
   "mediosPago": [
    "Tarjeta de crédito",
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "phone": ""
  },
  {
   "id": 1003,
   "demo": true,
   "lat": -33.04428,
   "lng": -68.8881,
   "name": "Farmacia San José (prueba)",
   "area": "Luján de Cuyo",
   "address": "Roque Sáenz Peña 881, Luján de Cuyo",
   "hours": "Abierta 24 hs (De Turno)",
   "deTurno": true,
   "mediosPago": [
    "Tarjeta de crédito",
    "Mercado Pago",
    "Efectivo",
    "Transferencia"
   ],
   "phone": ""
  },
  {
   "id": 1004,
   "demo": true,
   "lat": -33.02959,
   "lng": -68.86986,
   "name": "Farmacia Belgrano (prueba)",
   "area": "Luján de Cuyo",
   "address": "Almirante Brown 793, Luján de Cuyo",
   "hours": "Lun a Sáb 8 a 21 hs",
   "deTurno": false,
   "mediosPago": [
    "Efectivo",
    "Transferencia",
    "Mercado Pago",
    "Tarjeta de crédito"
   ],
   "phone": "",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "21:00"
     ]
    ]
   }
  },
  {
   "id": 1005,
   "demo": true,
   "lat": -32.89306,
   "lng": -68.83487,
   "name": "Farmacia Central (prueba)",
   "area": "Ciudad",
   "address": "Belgrano 949, Ciudad",
   "hours": "Lun a Sáb 8 a 21 hs",
   "deTurno": false,
   "mediosPago": [
    "Mercado Pago",
    "Tarjeta de débito",
    "Tarjeta de crédito",
    "Transferencia"
   ],
   "phone": "",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "21:00"
     ]
    ]
   }
  },
  {
   "id": 1006,
   "demo": true,
   "lat": -32.90032,
   "lng": -68.84644,
   "name": "Farmacia Belgrano (prueba)",
   "area": "Ciudad",
   "address": "Belgrano 1928, Ciudad",
   "hours": "Lun a Sáb 8 a 21 hs",
   "deTurno": false,
   "mediosPago": [
    "Tarjeta de crédito",
    "Tarjeta de débito",
    "Transferencia",
    "Mercado Pago"
   ],
   "phone": "",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "21:00"
     ]
    ]
   }
  },
  {
   "id": 1007,
   "demo": true,
   "lat": -32.88634,
   "lng": -68.85185,
   "name": "Farmacia Moderna (prueba)",
   "area": "Ciudad",
   "address": "San Martín 1638, Ciudad",
   "hours": "Lun a Sáb 8 a 21 hs",
   "deTurno": false,
   "mediosPago": [
    "Efectivo",
    "Mercado Pago",
    "Transferencia",
    "Tarjeta de débito"
   ],
   "phone": "",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "21:00"
     ]
    ]
   }
  },
  {
   "id": 1008,
   "demo": true,
   "lat": -32.90732,
   "lng": -68.80049,
   "name": "Farmacia Belgrano (prueba)",
   "area": "Guaymallén",
   "address": "Libertad 1215, Guaymallén",
   "hours": "Lun a Sáb 8 a 21 hs",
   "deTurno": false,
   "mediosPago": [
    "Tarjeta de débito",
    "Efectivo",
    "Tarjeta de crédito",
    "Transferencia"
   ],
   "phone": "",
   "horarios": {
    "Lun": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mar": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Mié": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Jue": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Vie": [
     [
      "08:00",
      "21:00"
     ]
    ],
    "Sáb": [
     [
      "08:00",
      "21:00"
     ]
    ]
   }
  }
 ],
 "products": [
  {"id": 1101, "demo": true, "farmaciaId": 1002, "name": "Protector solar FPS 50 x 200 ml (demo)", "category": "Dermocosmética", "price": 18500, "stock": 12, "tag": "Verano", "descripcion": "Protector solar de amplio espectro, resistente al agua. Apto para piel sensible.", "marca": "Demo Sol", "presentacion": "Frasco 200 ml", "condicion": "nuevo", "retiro": true, "envio": true},
  {"id": 1102, "demo": true, "farmaciaId": 1002, "name": "Termómetro digital (demo)", "category": "Botiquín", "price": 9800, "stock": 20, "descripcion": "Termómetro digital de punta flexible, lectura en 60 segundos y alarma de fiebre.", "marca": "Demo Med", "condicion": "nuevo", "garantia": "6 meses", "retiro": true},
  {"id": 1103, "demo": true, "farmaciaId": 1005, "name": "Alcohol en gel x 500 ml (demo)", "category": "Higiene y cuidado", "price": 4200, "stock": 35, "descripcion": "Alcohol en gel al 70% con aloe vera.", "presentacion": "Frasco 500 ml", "condicion": "nuevo", "retiro": true, "envio": true},
  {"id": 1104, "demo": true, "farmaciaId": 1005, "name": "Curitas surtidas x 40 (demo)", "category": "Botiquín", "price": 3100, "stock": 50, "descripcion": "Apósitos adhesivos de distintos tamaños, transpirables.", "presentacion": "Caja x 40", "condicion": "nuevo", "retiro": true},
  {"id": 1105, "demo": true, "farmaciaId": 1003, "name": "Tensiómetro digital de brazo (demo)", "category": "Aparatos", "price": 52000, "precioAnterior": 61000, "stock": 6, "tag": "Oferta", "descripcion": "Tensiómetro automático de brazo con memoria para dos usuarios y detector de arritmias.", "marca": "Demo Med", "condicion": "nuevo", "garantia": "12 meses", "retiro": true, "envio": true},
  {"id": 1106, "demo": true, "farmaciaId": 1003, "name": "Leche de fórmula etapa 1 x 800 g (demo)", "category": "Bebés", "price": 21500, "stock": 8, "descripcion": "Fórmula infantil de inicio para lactantes de 0 a 6 meses.", "presentacion": "Lata 800 g", "condicion": "nuevo", "retiro": true},
  {"id": 1201, "demo": true, "farmaciaId": 1003, "name": "Insulina NPH x 10 ml (demo)", "category": "Medicamentos", "price": 15800, "stock": 8, "descripcion": "Insulina de acción intermedia en frasco de 10 ml. Venta con receta. Producto de prueba, no es un medicamento real.", "presentacion": "Frasco 10 ml"},
  {"id": 1202, "demo": true, "farmaciaId": 1003, "name": "Ampolla de vitamina B12 x 1 ml (demo)", "category": "Medicamentos", "price": 2800, "stock": 30, "descripcion": "Ampolla inyectable de vitamina B12 (cianocobalamina) 1000 mcg. Producto de prueba.", "presentacion": "Caja x 5 ampollas"},
  {"id": 1107, "demo": true, "farmaciaId": 1007, "name": "Vitamina C 1 g x 30 comprimidos (demo)", "category": "Suplementos", "price": 7600, "stock": 25, "descripcion": "Suplemento dietario de vitamina C efervescente.", "presentacion": "Tubo x 30", "condicion": "nuevo", "retiro": true, "envio": true},
  {"id": 1108, "demo": true, "comercioId": 1049, "name": "Bota walker corta (demo)", "category": "Inmovilizadores", "price": 68000, "stock": 5, "tag": "Más pedido", "descripcion": "Bota inmovilizadora para esguinces y fracturas de tobillo, con cámaras de aire.", "talle": "S, M, L", "condicion": "nuevo", "retiro": true, "envio": true},
  {"id": 1109, "demo": true, "comercioId": 1049, "name": "Muletas de aluminio, par (demo)", "category": "Movilidad", "price": 39000, "stock": 9, "descripcion": "Muletas axilares regulables en altura, con apoyos acolchados.", "material": "Aluminio", "condicion": "nuevo", "retiro": true},
  {"id": 1110, "demo": true, "comercioId": 1051, "name": "Faja lumbar con ballenas (demo)", "category": "Fajas", "price": 27500, "stock": 14, "descripcion": "Faja de sostén lumbar con ballenas flexibles y cierre de abrojo.", "talle": "S a XXL", "condicion": "nuevo", "retiro": true, "envio": true},
  {"id": 1111, "demo": true, "comercioId": 1051, "name": "Alquiler de cama ortopédica (demo)", "category": "Alquiler", "price": 45000, "stock": 2, "descripcion": "Cama ortopédica articulada con barandas. Precio por mes, con entrega e instalación.", "condicion": "alquiler", "alquilerPeriodo": "mes", "envio": true},
  {"id": 1112, "demo": true, "comercioId": 1051, "name": "Plantillas a medida (demo)", "category": "Plantillas", "price": 35000, "stock": 0, "descripcion": "Plantillas ortopédicas confeccionadas a partir de estudio de pisada.", "condicion": "nuevo", "retiro": true, "tipo": "servicio"},
  {"id": 1113, "demo": true, "comercioId": 1007, "name": "Limpieza dental con flúor (demo)", "category": "Odontología", "price": 25000, "stock": 0, "descripcion": "Limpieza y pulido con ultrasonido y aplicación de flúor. 40 minutos.", "tipo": "servicio"},
  {"id": 1114, "demo": true, "comercioId": 1007, "name": "Blanqueamiento dental (demo)", "category": "Odontología", "price": 120000, "stock": 0, "descripcion": "Blanqueamiento en consultorio, una sesión de 60 minutos.", "tipo": "servicio"},
  {"id": 1115, "demo": true, "comercioId": 1019, "name": "Consulta odontológica (demo)", "category": "Odontología", "price": 15000, "stock": 0, "descripcion": "Primera consulta con revisión completa y plan de tratamiento.", "tipo": "servicio"},
  {"id": 1116, "demo": true, "comercioId": 1019, "name": "Arreglo de caries (demo)", "category": "Odontología", "price": 30000, "stock": 0, "descripcion": "Restauración con resina del color del diente.", "tipo": "servicio"},
  {"id": 1117, "demo": true, "comercioId": 1031, "name": "Ortodoncia: consulta inicial (demo)", "category": "Odontología", "price": 18000, "stock": 0, "descripcion": "Evaluación para brackets o alineadores, con fotos y presupuesto.", "tipo": "servicio"},
  {"id": 1118, "demo": true, "comercioId": 1009, "name": "Sesión de kinesiología (demo)", "category": "Kinesiología", "price": 14000, "stock": 0, "descripcion": "Sesión de 45 minutos con fisioterapia y ejercicios.", "tipo": "servicio"},
  {"id": 1119, "demo": true, "comercioId": 1010, "name": "Plan de alimentación personalizado (demo)", "category": "Nutrición", "price": 22000, "stock": 0, "descripcion": "Consulta y plan de comidas a medida, con control a los 30 días.", "tipo": "servicio"},
  {"id": 1120, "demo": true, "comercioId": 1008, "name": "Sesión de psicoterapia online (demo)", "category": "Psicología", "price": 20000, "stock": 0, "descripcion": "Sesión individual de 50 minutos por videollamada.", "tipo": "servicio"},
  {"id": 1203, "demo": true, "comercioId": 1008, "name": "Aplicación de inyectables (demo)", "category": "Vacunación", "price": 3500, "stock": 0, "descripcion": "Aplicación de inyección intramuscular o subcutánea con indicación médica. Servicio de prueba, no real.", "tipo": "servicio"},
  {
   "id": 1001,
   "demo": true,
   "name": "Silla de ruedas plegable (demo)",
   "category": "Movilidad",
   "price": 310000,
   "tag": "Nuevo",
   "stock": 4,
   "comercioId": 1049,
   "descripcion": "Silla de ruedas plegable de acero, con apoyabrazos y apoyapiés rebatibles. Ideal para traslados y uso diario.",
   "marca": "Movil",
   "modelo": "Clásica 46",
   "medidas": "Asiento 46 cm · plegada 30 cm de ancho",
   "peso": "16 kg",
   "pesoMaximo": "100 kg",
   "material": "Acero pintado",
   "condicion": "nuevo",
   "garantia": "12 meses",
   "envio": true,
   "retiro": true,
   "anmat": "PM 1234-56 (prueba)"
  },
  {
   "id": 1002,
   "demo": true,
   "name": "Andador con ruedas (demo)",
   "category": "Movilidad",
   "price": 98000,
   "tag": "Stock local",
   "stock": 11,
   "comercioId": 1050,
   "descripcion": "Andador con dos ruedas delanteras y regatones traseros. Se pliega con un botón.",
   "marca": "Movil",
   "material": "Aluminio",
   "regulable": "Sí, altura 78 a 95 cm",
   "pesoMaximo": "100 kg",
   "peso": "2,8 kg",
   "condicion": "nuevo",
   "garantia": "6 meses",
   "retiro": true
  },
  {
   "id": 1003,
   "demo": true,
   "name": "Bastón regulable (demo)",
   "category": "Movilidad",
   "price": 22000,
   "tag": "Stock local",
   "stock": 0,
   "comercioId": 1051,
   "descripcion": "Bastón de aluminio con altura regulable y mango anatómico.",
   "material": "Aluminio",
   "regulable": "Sí, 75 a 98 cm",
   "color": "Negro, azul",
   "pesoMaximo": "100 kg",
   "condicion": "nuevo"
  },
  {
   "id": 1004,
   "demo": true,
   "name": "Muletas de aluminio (par) (demo)",
   "category": "Movilidad",
   "price": 45000,
   "tag": "Envío hoy",
   "stock": 0,
   "comercioId": 1052,
   "descripcion": "Par de muletas canadienses de aluminio, con apoyo de antebrazo.",
   "material": "Aluminio",
   "regulable": "Sí",
   "talle": "Adulto",
   "pesoMaximo": "100 kg",
   "presentacion": "Par",
   "condicion": "alquiler",
   "alquilerPeriodo": "mes",
   "cubreObraSocial": true
  },
  {
   "id": 1005,
   "demo": true,
   "name": "Colchón antiescaras (demo)",
   "category": "Cuidado",
   "price": 120000,
   "tag": "Usado en buen estado",
   "stock": 11,
   "comercioId": 1049,
   "descripcion": "Colchón de aire con celdas alternantes y compresor, para prevenir escaras en personas que pasan mucho tiempo en cama.",
   "uso": "Prevención de escaras",
   "medidas": "190 x 90 cm",
   "pesoMaximo": "130 kg",
   "incluye": "Colchón y compresor",
   "condicion": "nuevo",
   "garantia": "12 meses",
   "precioAnterior": 135000,
   "envio": true
  },
  {
   "id": 1006,
   "demo": true,
   "name": "Bota walker corta (demo)",
   "category": "Ortopedia",
   "price": 68000,
   "tag": "Usado en buen estado",
   "stock": 12,
   "comercioId": 1050,
   "descripcion": "Bota walker corta para esguinces de tobillo y fracturas estables del pie.",
   "talle": "S, M, L",
   "lado": "Sirve para los dos",
   "material": "Plástico y espuma, cierre abrojo",
   "condicion": "nuevo"
  },
  {
   "id": 1007,
   "demo": true,
   "name": "Rodillera articulada (demo)",
   "category": "Ortopedia",
   "price": 39000,
   "tag": "Usado en buen estado",
   "stock": 12,
   "comercioId": 1051,
   "descripcion": "Rodillera con articulación lateral y regulación de flexión.",
   "talle": "S, M, L, XL",
   "lado": "Sirve para los dos",
   "material": "Neoprene",
   "regulable": "Sí, flexión 0° a 120°"
  },
  {
   "id": 1008,
   "demo": true,
   "name": "Faja lumbar (demo)",
   "category": "Ortopedia",
   "price": 27000,
   "tag": "Nuevo",
   "stock": 6,
   "comercioId": 1052,
   "descripcion": "Faja lumbar con ballenas y doble ajuste, para sostener la zona baja de la espalda.",
   "talle": "S a XXL",
   "material": "Elástico respirable",
   "color": "Negro, beige"
  },
  {
   "id": 1009,
   "demo": true,
   "name": "Oxímetro de pulso (demo)",
   "category": "Monitoreo",
   "price": 24900,
   "tag": "Usado en buen estado",
   "stock": 0,
   "comercioId": 1049,
   "descripcion": "Oxímetro de dedo que mide saturación de oxígeno y pulso.",
   "uso": "Medir oxígeno en sangre y pulso",
   "alimentacion": "2 pilas AAA (incluidas)",
   "precision": "±2 %",
   "marca": "Saludmed",
   "garantia": "6 meses",
   "anmat": "PM 2222-10 (prueba)"
  },
  {
   "id": 1010,
   "demo": true,
   "name": "Glucómetro + 50 tiras (demo)",
   "category": "Diabetes",
   "price": 42000,
   "tag": "Usado en buen estado",
   "stock": 2,
   "comercioId": 1050,
   "descripcion": "Glucómetro con 50 tiras reactivas y lancetas.",
   "uso": "Medir glucosa en sangre",
   "incluye": "Glucómetro, 50 tiras, lancetero y 10 lancetas",
   "memoria": "500 mediciones",
   "alimentacion": "Pila CR2032",
   "garantia": "De por vida (fabricante)",
   "cubreObraSocial": true
  },
  {
   "id": 1011,
   "demo": true,
   "name": "Nebulizador a pistón (demo)",
   "category": "Respiratorio",
   "price": 58000,
   "tag": "Stock local",
   "stock": 12,
   "comercioId": 1051,
   "descripcion": "Nebulizador a pistón, silencioso, para adultos y chicos.",
   "uso": "Nebulizaciones",
   "incluye": "Máscara adulto, máscara pediátrica y kit de tubos",
   "alimentacion": "220 V",
   "garantia": "12 meses"
  },
  {
   "id": 1012,
   "demo": true,
   "name": "Termómetro digital (demo)",
   "category": "Pediatría",
   "price": 9800,
   "tag": "Nuevo",
   "stock": 11,
   "comercioId": 1052,
   "descripcion": "Termómetro digital de punta flexible, mide en 60 segundos.",
   "uso": "Medir temperatura",
   "alimentacion": "Pila LR41",
   "precision": "±0,1 °C",
   "presentacion": "Unidad"
  },
  {
   "id": 1013,
   "demo": true,
   "name": "Tensiómetro de muñeca (demo)",
   "category": "Diagnóstico",
   "price": 36000,
   "tag": "Envío hoy",
   "stock": 9,
   "comercioId": 1049,
   "descripcion": "Tensiómetro automático de muñeca con detección de arritmia.",
   "uso": "Medir presión arterial",
   "alimentacion": "2 pilas AAA",
   "memoria": "2 x 60 mediciones",
   "precision": "±3 mmHg",
   "garantia": "24 meses"
  },
  {
   "id": 1014,
   "demo": true,
   "name": "Plantillas ortopédicas a medida (demo)",
   "category": "Ortopedia",
   "price": 55000,
   "tag": "Envío hoy",
   "stock": 0,
   "comercioId": 1050,
   "descripcion": "Plantillas hechas a medida a partir de un estudio de la pisada.",
   "talle": "A medida",
   "material": "EVA y cuero",
   "incluye": "Estudio de pisada",
   "retiro": true
  },
  {
   "id": 1015,
   "demo": true,
   "name": "Inodoro portátil (demo)",
   "category": "Cuidado",
   "price": 64000,
   "tag": "Nuevo",
   "stock": 7,
   "comercioId": 1051,
   "descripcion": "Silla con inodoro portátil y balde extraíble, con apoyabrazos.",
   "uso": "Higiene en el cuarto",
   "medidas": "55 x 50 x 80 cm",
   "pesoMaximo": "110 kg",
   "material": "Acero y plástico"
  },
  {
   "id": 1016,
   "demo": true,
   "name": "Curitas x 20 (demo)",
   "category": "Botiquín",
   "price": 3200,
   "stock": 30,
   "comercioId": 1049,
   "descripcion": "Apósitos adhesivos (curitas) surtidos, resistentes al agua.",
   "presentacion": "Caja x 20",
   "marca": "Curita (demo)",
   "retiro": true
  },
  {
   "id": 1017,
   "demo": true,
   "name": "Curitas x 20 (demo)",
   "category": "Botiquín",
   "price": 2900,
   "stock": 0,
   "comercioId": 1051,
   "descripcion": "Apósitos adhesivos (curitas) surtidos.",
   "presentacion": "Caja x 20"
  },
  {
   "id": 1018,
   "demo": true,
   "name": "Curitas x 40 (demo)",
   "category": "Botiquín",
   "price": 5400,
   "stock": 12,
   "farmaciaId": 1001,
   "descripcion": "Apósitos adhesivos (curitas) transparentes y de tela.",
   "presentacion": "Caja x 40",
   "bajoReceta": false
  },
  {
   "id": 1019,
   "demo": true,
   "name": "Curitas x 20 (demo)",
   "category": "Botiquín",
   "price": 3500,
   "stock": 5,
   "farmaciaId": 1004,
   "descripcion": "Apósitos adhesivos (curitas) surtidos.",
   "presentacion": "Caja x 20",
   "bajoReceta": false
  }
 ]
};
