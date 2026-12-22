import { content } from "./content";
import { crops } from "./crops";
import { engine } from "./engine";
import { enums } from "./enums";
import { forms } from "./forms";
import { glossary } from "./glossary";
import { kpis } from "./kpis";
import { satellite } from "./satellite";
import { systemStatus } from "./system-status";
import { ui } from "./ui";
import { water } from "./water";
import { zones } from "./zones";
import { es } from "../es";
import type { Widen } from "../locale-shape";

export const en = {
  content,
  crops,
  engine,
  enums,
  forms,
  glossary,
  kpis,
  systemStatus,
  ui,
  water,
  zones,
  satellite,
} satisfies Widen<typeof es, "art">;
