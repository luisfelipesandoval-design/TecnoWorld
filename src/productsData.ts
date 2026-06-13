import { CameraProduct } from './types';

export const EZVIZ_PRODUCTS: CameraProduct[] = [
  {
    id: 1,
    name: "EZVIZ H6c 2K",
    quality: "2K",
    category: "interior",
    characteristics: "Giratoria (340°), audio bidireccional, visión nocturna a color, gira por detección de movimiento.",
    image: "https://arteus.pe/cdn/shop/files/EZ-CS-H6C-_3MP_-4.jpg?v=1746143112&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Rotación Panorámica 340°", "Visión Nocturna en Color", "Audio Bidireccional Integrado", "Giro Automático de Seguimiento"]
  },
  {
    id: 2,
    name: "EZVIZ H6c Full HD",
    quality: "2 MP",
    category: "interior",
    characteristics: "Giratoria (340°), audio bidireccional, visión nocturna a color, gira por detección de movimiento.",
    image: "https://arteus.pe/cdn/shop/files/EZ-CS-H6C-_4MP_-4.jpg?v=1746143419&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Resolución Fluida 2 MP", "Giro Inteligente de 340°", "Comunicación Bidireccional", "Seguimiento Activo de Objetos"]
  },
  {
    id: 3,
    name: "EZVIZ H6c 3K",
    quality: "3K",
    category: "interior",
    characteristics: "Giratoria (340°), audio bidireccional, visión nocturna a color, gira por detección de movimiento.",
    image: "https://arteus.pe/cdn/shop/files/CS-H6C-R105-1J4WF-7.jpg?v=1768249132&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Resolución Ultra-Nítida 3K", "Cobertura 340° sin Puntos Ciegos", "Visión Nocturna Optimizada", "Audio de Alta Fidelidad"]
  },
  {
    id: 4,
    name: "EZVIZ C6 2K",
    quality: "4 MP",
    category: "interior",
    characteristics: "Giratoria (360°), audio bidireccional, visión nocturna infrarroja, gira por detección de movimiento.",
    image: "https://arteus.pe/cdn/shop/files/EZ-CS-H6-5MP-5.jpg?v=1739207683&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Rotación Completa de 360°", "Excelente Lente 4 MP", "Infrarrojos Inteligentes", "Detección Humana Inteligente"]
  },
  {
    id: 5,
    name: "EZVIZ H8c Full HD",
    quality: "2 MP",
    category: "exterior",
    characteristics: "Exterior, Giratoria 360°, alarma de activación, giro por detección de movimiento.",
    image: "https://arteus.pe/cdn/shop/files/CS-H8C-R200-1K3WKFL2.png?v=1757349128&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Diseño Climatizado de Exterior", "Visión 360° Exterior", "Alerta Lumínica y Acústica", "Monitoreo 24/7 Resistente a la Lluvia"]
  },
  {
    id: 6,
    name: "EZVIZ H8c 2K",
    quality: "4 MP",
    category: "exterior",
    characteristics: "Exterior, Giratoria 360°, de alerta de activación, seguimiento de movimiento.",
    image: "https://arteus.pe/cdn/shop/files/CS-H8C-R200-1K3WKFL2.png?v=1757349128&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Nítidos 4 Megapíxeles", "Seguimiento Motorizado Exterior", "Alarma Disuasiva Activa", "Estructura Impermeable IP65"]
  },
  {
    id: 7,
    name: "EZVIZ H8c Pro 2K",
    quality: "3 MP",
    category: "exterior",
    characteristics: "Exterior, Giratoria 360°, alarma de activación, detección inteligente de personas.",
    image: "https://arteus.pe/cdn/shop/files/CS-H8C-R200-1K3WKFL2.png?v=1757349128&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: false,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Gama Profesional 3 MP", "Detección de Siluetas Humanas con IA", "Foco Inteligente de Emergencia", "Enfoque Proactivo de Seguridad"]
  },
  {
    id: 8,
    name: "EZVIZ H8c Pro 3K",
    quality: "5 MP",
    category: "exterior",
    characteristics: "Exterior, Giratoria 360°, de alarma de activación, detección inteligente de personas.",
    image: "https://arteus.pe/cdn/shop/files/CS-H8C-R200-1K3WKFL2.png?v=1757349128&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: false,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Máxima Definición 5 MP", "Detección mediante Microprocesador Inteligente", "Visión Nocturna en Color Full-HD", "Diseño Ultra Premium"]
  },
  {
    id: 9,
    name: "EZVIZ H1c 2MP",
    quality: "Full HD",
    category: "interior",
    characteristics: "Estática de interior, audio bidireccional, visión nocturna infrarroja, compatible con Alexa.",
    image: "https://arteus.pe/cdn/shop/files/CS-H1C-4.jpg?v=1733943553&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: false,
      bateria: false,
      alexaComp: true
    },
    highlights: ["Construcción Compacta e Imantada", "Integración con Asistentes Inteligentes", "Infrarrojos de 10 metros", "Micro de Alta Sensibilidad"]
  },
  {
    id: 10,
    name: "EZVIZ C2c 2MP",
    quality: "Full HD",
    category: "interior",
    characteristics: "Estática de interior, audio bidireccional, visión nocturna infrarroja, compatible con Alexa.",
    image: "https://www.orbitadigital.com/361638-large_default/ezviz-cs-c2c-cube-camera-smart-home-compact-indoor-home-wifi-4mm-2mp-1080p-mic-speaker-h265-ezviz.jpg",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: false,
      bateria: false,
      alexaComp: true
    },
    highlights: ["Estética Icónica de Gota", "Doble Vía de Audio Simultánea", "Adaptabilidad en Muros y Techos", "Monitoreo Remoto por Alexa"]
  },
  {
    id: 11,
    name: "EZVIZ H9c 2K",
    quality: "2K",
    category: "exterior",
    characteristics: "Giratoria 360°, doble lente, detección inteligente de personas y vehículos, visión nocturna a color, alarma, mensajes al celular, compatible con Alexa.",
    image: "https://arteus.pe/cdn/shop/files/H9C-DUAL-3MP-4.jpg?v=1755709279&width=1000",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      dobleLente: true,
      notificacionesCelular: true
    },
    highlights: ["Doble Lente (Fijo + Móvil)", "Detección Colectiva de Vehículos e IA", "Reflector de Cobertura Nocturna", "Alertas Instantáneas Avanzadas"]
  },
  {
    id: 12,
    name: "EZVIZ H9c 3K",
    quality: "3K",
    category: "exterior",
    characteristics: "Giratoria 360°, doble lente, detección de personas y vehículos, visión nocturna a color, alarma, alertas al celular, compatible con Alexa.",
    image: "https://mfs.ezvizlife.com/2fb54a3966d0db8159426c27ec74e1ba.png?ver=61665",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      dobleLente: true,
      notificacionesCelular: true
    },
    highlights: ["Lentes de Precisión 3K", "Doble Monitorización Simultánea", "Defensa Activa con Sirena", "Control Completo desde el Celular"]
  },
  {
    id: 13,
    name: "EZVIZ X80 4K",
    quality: "4K",
    category: "exterior",
    characteristics: "Giratoria 360°, detección avanzada de personas y vehículos, visión nocturna a color, alarma de activación, alertas al celular, compatible con Alexa.",
    image: "https://mfs.ezvizlife.com/89c4010aecda21bbab03657b0e58af14_middle.png",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      notificacionesCelular: true
    },
    highlights: ["Resolución Cinema 4K", "Detección Computacional de Vehículos", "Faro de Iluminación Direccional nocturna", "Diseño Aeroespacial de Lujo"]
  },
  {
    id: 14,
    name: "EZVIZ H3c Full HD",
    quality: "Full HD",
    category: "exterior",
    characteristics: "Estática exterior, detección de movimiento, visión nocturna a color, de alarma, alertas al celular, compatible con Alexa.",
    image: "https://arteus.pe/cdn/shop/files/H3C-1.jpg?v=1746140174&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      notificacionesCelular: true
    },
    highlights: ["Construcción Metálica Robusta", "Defensa Activa de Luz Estroboscópica", "Visión Nocturna en Color", "Conexión Wi-Fi de Largo Alcance"]
  },
  {
    id: 15,
    name: "EZVIZ H3c 2K",
    quality: "2K",
    category: "exterior",
    characteristics: "Estática exterior, detección de movimiento, audio bidireccional, visión nocturna a color, alarma, alertas al celular, compatible con Alexa.",
    image: "https://arteus.pe/cdn/shop/files/EZ-CS-H3C-3MP-3.jpg?v=1746141400&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      notificacionesCelular: true
    },
    highlights: ["Detalles en 2K", "Audio Bidireccional Premium", "Detección de Movimiento de Área", "Alertas Push al Celular en milisegundos"]
  },
  {
    id: 16,
    name: "EZVIZ H3c 3K",
    quality: "5 MP",
    category: "exterior",
    characteristics: "Estática exterior, detección de movimiento, audio bidireccional, visión nocturna a color, alarma, alertas al celular, compatible con Alexa.",
    image: "https://arteus.pe/cdn/shop/files/EZ-CS-H3C-3MP-3.jpg?v=1746141400&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      notificacionesCelular: true
    },
    highlights: ["Súper Alta Resolución 5 MP", "Grabación de Audio Nitidísimo", "Resistencia Climatología Extrema IP67", "Bicolor en modo nocturno dinámico"]
  },
  {
    id: 17,
    name: "EZVIZ H3 en 2K",
    quality: "3 MP",
    category: "exterior",
    characteristics: "Estática exterior, detección de movimiento, audio bidireccional, visión nocturna a color, de alarma, alertas al celular, compatible con Alexa.",
    image: "https://arteus.pe/cdn/shop/files/CS-H3-3MP-5_29de80e7-3950-4b63-b7ce-f9c2332f503c.jpg?v=1746142038&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: false,
      alexaComp: true,
      notificacionesCelular: true
    },
    highlights: ["Captura Exclusiva 3 MP", "Diseño Premium de Bisel", "Notificaciones de Detección de Siluetas", "Filtro de Ruido de Viento en Altavoz"]
  },
  {
    id: 18,
    name: "EZVIZ CB2 2MP",
    quality: "Full HD",
    category: "bateria",
    characteristics: "Inalámbrica a batería (50 días de carga), detección de movimiento, audio bidireccional, visión infrarroja, alertas al celular.",
    image: "https://arteus.pe/cdn/shop/files/EZ-CS-CB2-2MP-4.jpg?v=1733953335&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: false,
      bateria: true,
      alexaComp: false,
      notificacionesCelular: true
    },
    highlights: ["50 Días de Autonomía Total", "Base Magnética Ajustable", "Cero Cables de Alimentación", "PIR de Detección Térmica de Movimiento"]
  },
  {
    id: 19,
    name: "EZVIZ CB1 2MP",
    quality: "Full HD",
    category: "bateria",
    characteristics: "Inalámbrica a batería (20 días de carga), detección de movimiento, audio bidireccional, visión infrarroja, alertas al celular.",
    image: "https://images.tcdn.com.br/img/img_prod/1358667/camera_de_seguranca_ezviz_cb1_1080p_wifi_943_1_91ba64bafb3c3cef38451762ebf9abb1.jpeg",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: false,
      deteccionMovimiento: true,
      alarma: false,
      bateria: true,
      alexaComp: false,
      notificacionesCelular: true
    },
    highlights: ["20 Días de Autonomía Compacta", "Fácil Instalación Adhesiva/Magnética", "Audio Bidireccional instantáneo", "Alerta Inteligente en Tiempo Real"]
  },
  {
    id: 20,
    name: "EZVIZ H90 8MP",
    quality: "4MP + 4MP",
    category: "bateria",
    characteristics: "Giratorio interior a batería (20 días de carga), grabación continua, audio bidireccional, visión a color, detección de humanos y vehículos, alarma.",
    image: "https://skiteck.com/cdn/shop/files/h90.jpg?v=1755512876&width=1080",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: true,
      alexaComp: false
    },
    highlights: ["Resolución de Doble Lente de 8 Megapíxeles", "Totalmente Inalámbrica Móvil", "Detección Selectiva Humano/Vehículo", "Iluminación Nocturna Integrada"]
  },
  {
    id: 21,
    name: "EZVIZ EB3 2K",
    quality: "3 MP",
    category: "bateria",
    characteristics: "Estática a batería (120 días de carga), detección de humanos, visión nocturna a color, audio bidireccional, alertas al celular.",
    image: "https://arteus.pe/cdn/shop/files/CS-EB3-3MP-4.jpg?v=1746148296&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: false,
      bateria: true,
      alexaComp: false,
      notificacionesCelular: true
    },
    highlights: ["Excelente Autonomía de 120 Días", "Visión Nocturna en Color a Batería", "Inmune a Cortes de Energía Eléctrica", "Soporta Conexión a Panel Solar EZVIZ"]
  },
  {
    id: 22,
    name: "EZVIZ E-B8 2K",
    quality: "3 MP",
    category: "bateria",
    characteristics: "Giratoria con Panel Solar incluido, conexión 4G, detección de humanos, audio bidireccional, visión nocturna a color, de alarma.",
    image: "https://mgmpty.odoo.com/web/image/product.template/1232/image_1024?unique=57f6729",
    specs: {
      giratoria: true,
      audioBidireccional: true,
      visionNocturnaColor: true,
      deteccionMovimiento: true,
      alarma: true,
      bateria: true,
      alexaComp: false
    },
    highlights: ["Incluye Panel Solar Súper Eficiente", "Conectividad 4G LTE (Sin Wi-Fi)", "Giro de 360° en la Intemperie", "Autonomía Virtualmente Infinita"]
  },
  {
    id: 23,
    name: "EZVIZ NVR 4 Canales",
    quality: "Hasta 5MP",
    category: "nvr",
    characteristics: "Soporta hasta 5MP, 4 canales, sin disco (soporta hasta 8TB), compatible con ONVIF y H.265, salidas HDMI/VGA, Wi-Fi 100m.",
    image: "https://arteus.pe/cdn/shop/files/X5S-4W-3_feadfafe-b725-46e4-9f81-9b3f4a952730.jpg?v=1774314810&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: false,
      alarma: false,
      bateria: false,
      alexaComp: false,
      canalCount: 4
    },
    highlights: ["Graba hasta 4 Cámaras Simultáneas", "Transmisión Wi-Fi de Larga Distancia (100m)", "Altísima Compresión Dinámica H.265", "Salida Dual HDMI y VGA"]
  },
  {
    id: 24,
    name: "EZVIZ NVR 8 Canales",
    quality: "Hasta 5MP",
    category: "nvr",
    characteristics: "Soporta hasta 5MP, 8 canales, sin disco (soporta hasta 8TB), compatible con ONVIF y H.265, salidas HDMI/VGA, Wi-Fi 100m.",
    image: "https://arteus.pe/cdn/shop/files/X5S-4W-3_feadfafe-b725-46e4-9f81-9b3f4a952730.jpg?v=1774314810&width=1000",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: false,
      alarma: false,
      bateria: false,
      alexaComp: false,
      canalCount: 8
    },
    highlights: ["Graba hasta 8 Cámaras Simultáneas", "Puerto de Almacenamiento hasta 8 Terabytes", "Soporta Cámaras de Protocolo ONVIF", "Gestión Remota Completa de Red"]
  },
  {
    id: 25,
    name: "SOPORTE PARA CÁMARA BRAZO CURVO 55CM BLANCO CON CAJA",
    quality: "Acero 55cm",
    category: "soportes",
    characteristics: "Soporte metálico curvo de 55 cm de largo en color blanco con caja de conexiones integrada para proteger el cableado y conectores de la intemperie.",
    image: "https://cdn.discordapp.com/attachments/697682447961292801/1515338930260676808/56LXmwAAAAGSURBVAMAFxHshdfZ2wAAAAASUVORK5CYII.png?ex=6a2ea4da&is=6a2d535a&hm=2f467b8735218065ee51ae44d06dfe5d934696d7df6504ebd497b44d23bab1d5&",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: false,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Brazo Curvo de 55 cm", "Caja Estanca de Conexión", "Pintura Electrostática Blanca", "Diseño Antióxido Intemperie"]
  },
  {
    id: 26,
    name: "Soporte para cámara de seguridad 1 metro de distancia",
    quality: "Tubo 1 Metro",
    category: "soportes",
    characteristics: "Soporte recto de acero reforzado con longitud de 1 metro para alejar la cámara de la pared, ideal para tener una perspectiva superior sin obstáculos.",
    image: "https://cdn.discordapp.com/attachments/697682447961292801/1515339084950667404/akIru1wxxwAAAAASUVORK5CYII.png?ex=6a2ea4ff&is=6a2d537f&hm=2d3acd88f429e1c5776bbaeab30c4f4cecd852838c841620a00e98af5bf1e722&",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: false,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Longitud de 1.00 m", "Acero Tubular de Alta Resistencia", "Anclaje de 4 Puntos de Seguridad", "Compatible con Cámaras Domo y Bala"]
  },
  {
    id: 27,
    name: "Brazo metálico Curvo de 1.20 m de Tubo Redondeado de 1 1/2",
    quality: "Tubo 1.20m",
    category: "soportes",
    characteristics: "Brazo metálico curvo extra largo de 1.20 metros, fabricado con tubo redondeado ultra resistente de 1 1/2 pulgadas de diámetro. Especial para alto peso de PTZ o domos.",
    image: "https://hikvisionlima.pe/wp-content/uploads/2025/04/file_0000000027d861fd979276aa1837a217.png",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: false,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Diseño Curvo de 1.20 Metros", "Tubo Reforzado de 1 1/2 Pulgadas", "Ideal para Cámaras PTZ Pesadas", "Alta Resistencia ante Vientos Fuertes"]
  },
  {
    id: 28,
    name: "Soporte para cámara de seguridad 1 metro de distancia (Acero Reforzado)",
    quality: "Reforzado 1m",
    category: "soportes",
    characteristics: "Soporte de acero industrial reforzado de 1 metro de distancia. Ofrece estabilidad absoluta frente a ráfagas de viento y climas de intemperie extremos.",
    image: "https://cdn.discordapp.com/attachments/697682447961292801/1515339528368423063/8pb3uEAAAABklEQVQDABvNcyHgdoSIAAAAAElFTkSuQmCC.png?ex=6a2ea569&is=6a2d53e9&hm=ccdec94960ed11f8b6d9b42dc3c36fb6db7fd74f1a33c46242d08177717476c3&",
    specs: {
      giratoria: false,
      audioBidireccional: false,
      visionNocturnaColor: false,
      deteccionMovimiento: false,
      alarma: false,
      bateria: false,
      alexaComp: false
    },
    highlights: ["Extensión Completa de 1 Metro", "Soporte Tipo Brazo Industrial", "Base de Montaje de Acero Grueso", "Doble Capa de Pintura Anticorrosión"]
  }
];
