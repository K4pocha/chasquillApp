export type CategoryGroup = {
  name: string;
  slug: string;
  icon: string;
  categories: {
    name: string;
    slug: string;
    icon: string;
    description?: string;
  }[];
};

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    name: "Hogar",
    slug: "hogar",
    icon: "🏠",
    categories: [
      { name: "Plomería", slug: "plomeria", icon: "🔧", description: "Reparación de tuberías, grifos y sistemas de agua" },
      { name: "Electricidad", slug: "electricidad", icon: "⚡", description: "Instalaciones eléctricas y reparaciones" },
      { name: "Gasfitería", slug: "gasfiteria", icon: "🔥", description: "Instalación y reparación de gas" },
      { name: "Pintura", slug: "pintura", icon: "🎨", description: "Pintura interior y exterior" },
      { name: "Carpintería", slug: "carpinteria", icon: "🪚", description: "Muebles, puertas y trabajos en madera" },
      { name: "Cerrajería", slug: "cerrajeria", icon: "🔑", description: "Apertura de cerraduras y duplicado de llaves" },
      { name: "Limpieza del hogar", slug: "limpieza-hogar", icon: "🧹", description: "Limpieza profunda y mantenimiento" },
      { name: "Jardinería", slug: "jardineria", icon: "🌿", description: "Diseño y mantención de jardines" },
      { name: "Refrigeración y Aire Acondicionado", slug: "refrigeracion-ac", icon: "❄️", description: "Instalación y reparación de equipos" },
      { name: "Fumigación", slug: "fumigacion", icon: "🐛", description: "Control de plagas y desinfección" },
    ],
  },
  {
    name: "Construcción",
    slug: "construccion",
    icon: "🏗️",
    categories: [
      { name: "Albañilería", slug: "albanileria", icon: "🧱", description: "Construcción y reparación de muros" },
      { name: "Techados", slug: "techados", icon: "🏚️", description: "Instalación y reparación de techos" },
      { name: "Pisos y Pavimentos", slug: "pisos", icon: "◼", description: "Cerámicos, parquet y goma eva" },
      { name: "Yeso y Estuco", slug: "yeso-estuco", icon: "🏛️", description: "Revestimientos y molduras" },
      { name: "Demolición", slug: "demolicion", icon: "🪓", description: "Demolición controlada y retiro de escombros" },
    ],
  },
  {
    name: "Tecnología",
    slug: "tecnologia",
    icon: "💻",
    categories: [
      { name: "Computación y Redes", slug: "computacion-redes", icon: "🖥️", description: "Soporte técnico y redes domésticas" },
      { name: "Cámaras de Seguridad", slug: "camaras-seguridad", icon: "📹", description: "Instalación de sistemas CCTV" },
      { name: "Domótica", slug: "domotica", icon: "🏡", description: "Automatización del hogar" },
      { name: "Reparación de Celulares", slug: "reparacion-celulares", icon: "📱", description: "Pantallas, baterías y más" },
    ],
  },
  {
    name: "Fotografía y Video",
    slug: "fotografia-video",
    icon: "📷",
    categories: [
      { name: "Fotografía", slug: "fotografia", icon: "📸", description: "Eventos, retratos y comercial" },
      { name: "Videografía", slug: "videografia", icon: "🎥", description: "Videos de eventos y contenido" },
      { name: "Drones / Aerofotografía", slug: "drones", icon: "🚁", description: "Filmación aérea con drones" },
      { name: "Edición de Video", slug: "edicion-video", icon: "🎞️", description: "Post-producción y motion graphics" },
    ],
  },
  {
    name: "Entretenimiento",
    slug: "entretenimiento",
    icon: "🎉",
    categories: [
      { name: "Animador Infantil", slug: "animador-infantil", icon: "🤹", description: "Animación de fiestas y cumpleaños" },
      { name: "DJ", slug: "dj", icon: "🎧", description: "Música para eventos y fiestas" },
      { name: "Trampolín y Juegos Inflables", slug: "trampolin-inflables", icon: "🎪", description: "Arriendo de inflables y camas elásticas" },
      { name: "Toro Mecánico", slug: "toro-mecanico", icon: "🐂", description: "Arriendo de toro mecánico para eventos" },
      { name: "Payaso", slug: "payaso", icon: "🤡", description: "Shows de payasos para niños" },
      { name: "Mago", slug: "mago", icon: "🪄", description: "Shows de magia e ilusionismo" },
      { name: "Música en Vivo", slug: "musica-vivo", icon: "🎸", description: "Bandas y músicos para eventos" },
      { name: "Catering", slug: "catering", icon: "🍽️", description: "Servicio de comida para eventos" },
    ],
  },
  {
    name: "Vehículos",
    slug: "vehiculos",
    icon: "🚗",
    categories: [
      { name: "Mecánico Automotriz", slug: "mecanico", icon: "🔩", description: "Reparación y mantención de vehículos" },
      { name: "Lavado de Autos", slug: "lavado-autos", icon: "🚿", description: "Detailing y lavado a domicilio" },
      { name: "Auxilio en Carretera", slug: "auxilio-carretera", icon: "🛣️", description: "Remolque y asistencia en ruta" },
      { name: "Instalación de Accesorios", slug: "accesorios-auto", icon: "🔌", description: "Alarmas, audio y más" },
    ],
  },
  {
    name: "Salud y Bienestar",
    slug: "salud-bienestar",
    icon: "💪",
    categories: [
      { name: "Entrenador Personal", slug: "entrenador-personal", icon: "🏋️", description: "Rutinas personalizadas a domicilio" },
      { name: "Masajista", slug: "masajista", icon: "💆", description: "Masajes terapéuticos y de relajación" },
      { name: "Nutricionista", slug: "nutricionista", icon: "🥗", description: "Planes alimenticios personalizados" },
      { name: "Cuidado de Adultos Mayores", slug: "cuidado-adultos", icon: "👴", description: "Acompañamiento y cuidados" },
    ],
  },
  {
    name: "Educación",
    slug: "educacion",
    icon: "📚",
    categories: [
      { name: "Tutor Escolar", slug: "tutor-escolar", icon: "✏️", description: "Reforzamiento de materias" },
      { name: "Idiomas", slug: "idiomas", icon: "🌍", description: "Clases de inglés, francés y más" },
      { name: "Música", slug: "clases-musica", icon: "🎵", description: "Guitarra, piano, canto y más" },
      { name: "Artes", slug: "clases-artes", icon: "🖌️", description: "Dibujo, pintura y manualidades" },
    ],
  },
  {
    name: "Mascotas",
    slug: "mascotas",
    icon: "🐾",
    categories: [
      { name: "Veterinario a Domicilio", slug: "veterinario", icon: "🏥", description: "Consultas y vacunas en casa" },
      { name: "Peluquería Canina", slug: "peluqueria-canina", icon: "✂️", description: "Baño y corte de pelo" },
      { name: "Paseador de Perros", slug: "paseador-perros", icon: "🦮", description: "Paseos individuales y grupales" },
      { name: "Cuidado de Mascotas", slug: "cuidado-mascotas", icon: "🐕", description: "Pet sitting y guardería" },
    ],
  },
  {
    name: "Mudanzas y Transporte",
    slug: "mudanzas-transporte",
    icon: "🚚",
    categories: [
      { name: "Mudanzas", slug: "mudanzas", icon: "📦", description: "Mudanzas residenciales y comerciales" },
      { name: "Flete", slug: "flete", icon: "🚛", description: "Transporte de cargas y muebles" },
      { name: "Mensajería", slug: "mensajeria", icon: "📬", description: "Envíos y recados urgentes" },
    ],
  },
];

export function getAllCategories() {
  return CATEGORY_GROUPS.flatMap((g) =>
    g.categories.map((c) => ({
      ...c,
      groupName: g.name,
      groupSlug: g.slug,
    }))
  );
}

export function getCategoryBySlug(slug: string) {
  for (const group of CATEGORY_GROUPS) {
    const cat = group.categories.find((c) => c.slug === slug);
    if (cat) return { ...cat, groupName: group.name, groupSlug: group.slug };
  }
  return null;
}
