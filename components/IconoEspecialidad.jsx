"use client";

import { Stethoscope, Baby, Heart, Bone, Eye, Ear, Smile, Brain, Droplet, Wind, Activity, Pill, Syringe, Microscope, ScanLine, Sparkles, Hand, Apple, Flower2, Users, Scissors, Leaf, Dna, ShieldPlus, Ambulance, Accessibility } from "lucide-react";

// Icono por especialidad (categoría del tipo profesional). Si no hay uno asignado, usa el estetoscopio.
const MAPA = {
  "Clínica y medicina general": Stethoscope,
  "Pediatría": Baby,
  "Cardiología y vascular": Heart,
  "Ginecología y obstetricia": Flower2,
  "Dermatología y estética": Sparkles,
  "Traumatología y ortopedia": Bone,
  "Neurología y neurocirugía": Brain,
  "Ojos": Eye,
  "Oídos, nariz y garganta": Ear,
  "Digestivo": Activity,
  "Respiratorio": Wind,
  "Endocrinología y metabolismo": Droplet,
  "Riñón y urología": Droplet,
  "Sangre, inmunidad y alergias": Syringe,
  "Infecciones y oncología": ShieldPlus,
  "Diagnóstico por imágenes": ScanLine,
  "Anestesia y cirugía general": Scissors,
  "Salud mental": Users,
  "Odontología": Smile,
  "Kinesiología y rehabilitación": Accessibility,
  "Nutrición": Apple,
  "Otros paramédicos": Hand,
  "Bioquímica y farmacia": Microscope,
  "Medicina complementaria": Leaf,
};

export default function IconoEspecialidad({ categoria, size = 18, className = "" }) {
  const Icono = MAPA[categoria] || Dna;
  return <Icono size={size} className={className} aria-hidden="true" />;
}
