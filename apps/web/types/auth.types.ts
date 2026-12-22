export type LoginIllustrationId =
  | "portada"
  | "bajo-tierra"
  | "riego-a-ojo"
  | "suelo-cansado"
  | "sensor"
  | "satelite"
  | "avisos"
  | "tus-datos";

export interface LoginSlide {
  art: LoginIllustrationId;
  alt: string;
  text: string;
  label: string;
}

export interface LoginCarouselLabels {
  region: string;
  goTo: string;
  pause: string;
  play: string;
}
