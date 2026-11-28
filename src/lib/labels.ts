import type { Modality } from "@/types/chat";

export const NEW_CHAT_LABEL = "Nuevo chat";
export const HISTORY_LABEL = "Mis partidos";
export const DEFAULT_CONVERSATION_TITLE = "Nuevo chat";

export const MODALITY_LABELS: Record<Modality, string> = {
  INDOOR: "Piso",
  BEACH: "Playa",
  COMPARE: "Comparar",
};

export const SUGGESTIONS: Record<Modality, string[]> = {
  INDOOR: [
    "¿Cómo funciona la rotación en un 5-1?",
    "Explícame las funciones del líbero",
    "Ejercicios para mejorar mi recepción",
  ],
  BEACH: [
    "¿Cuáles son las reglas básicas del vóley playa?",
    "¿Cómo defender mejor en la arena?",
    "¿Cómo coordino señales con mi compañero?",
  ],
  COMPARE: [
    "¿Qué cambia en el saque entre piso y playa?",
    "Diferencias de bloqueo entre piso y playa",
    "¿Qué se entrena distinto en cada modalidad?",
  ],
};