export interface CameraProduct {
  id: number;
  name: string;
  quality: string;
  category: 'interior' | 'exterior' | 'bateria' | 'nvr' | 'soportes';
  characteristics: string;
  image?: string;
  // Specific technical boolean tags for filters and neat specs list
  specs: {
    giratoria: boolean;
    audioBidireccional: boolean;
    visionNocturnaColor: boolean;
    deteccionMovimiento: boolean;
    alarma: boolean;
    bateria: boolean;
    alexaComp: boolean;
    dobleLente?: boolean;
    notificacionesCelular?: boolean;
    canalCount?: number; // for NVR
  };
  highlights: string[];
}

export interface InquiryItem {
  product: CameraProduct;
  quantity: number;
}

export type CategoryFilter = 'all' | 'interior' | 'exterior' | 'bateria' | 'nvr' | 'soportes';

export interface AdvisorAnswers {
  area?: 'interior' | 'exterior' | 'both';
  power?: 'wired' | 'battery' | 'solar';
  movement?: 'static' | 'pan-tilt' | 'any';
  recording?: 'card' | 'nvr' | 'both';
}
