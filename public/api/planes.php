<?php
// Qué puede cargar cada plan en su ficha (lo mismo que lib/planes.js en el sitio).
const PLANES = [
  'Básico'     => ['fotos' => 1,  'productos' => 0],
  'Intermedio' => ['fotos' => 5,  'productos' => 5],
  'Pro'        => ['fotos' => 10, 'productos' => 10],
  'Full'       => ['fotos' => 20, 'productos' => 50],
  'Tienda'     => ['fotos' => 30, 'productos' => 100000],
];
function limites(?string $plan): array { return PLANES[$plan ?? ''] ?? PLANES['Básico']; }

// Atributos de texto que puede tener cualquier producto o servicio (nombre => largo máximo)
const ATRIBUTOS_PRODUCTO = ['descripcion' => 3000, 'marca' => 80, 'modelo' => 80, 'presentacion' => 120, 'medidas' => 120, 'talle' => 40, 'color' => 40,
  'condicion' => 20, 'alquilerPeriodo' => 20, 'garantia' => 80, 'codigo' => 60, 'foto' => 255];
