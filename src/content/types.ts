import type { ReactNode } from 'react';
import type { Tx } from '../i18n/lang';
import type { Field } from '../core/AnswerBox';
import type { Step } from '../core/StepReveal';

export type Part = {
  id: string;          // 'a', 'b', ...
  statement: Tx;       // enunciado del apartado
  fields?: Field[];    // respuesta autocorregible (si no hay, es una demostración)
  steps: Step[];       // solución paso a paso
  widget?: ReactNode;  // visual siempre visible
};

export type Exercise = {
  n: number;
  block: number;
  title: Tx;           // título corto para el menú
  intro: Tx;           // enunciado general
  parts: Part[];
  gens: string[];      // ids de generadores relacionados
  widget?: ReactNode;
};

export type Block = { id: number; title: Tx; desc: Tx };

export const BLOCKS: Block[] = [
  { id: 1, title: { es: 'Estudio y representación de funciones', ca: 'Estudi i representació de funcions' }, desc: { es: 'Asíntotas, crecimiento y decrecimiento, extremos relativos, curvatura y puntos de inflexión.', ca: 'Asímptotes, creixement i decreixement, extrems relatius, curvatura i punts d’inflexió.' } },
  { id: 2, title: { es: 'Familias de funciones con parámetro', ca: 'Famílies de funcions amb paràmetre' }, desc: { es: 'Cómo cambia la gráfica de $f_a$ según el valor del parámetro $a$.', ca: 'Com canvia la gràfica de $f_a$ segons el valor del paràmetre $a$.' } },
  { id: 3, title: { es: 'Regla de L’Hôpital', ca: 'Regla de L’Hôpital' }, desc: { es: 'Indeterminaciones $\\frac00$, $\\frac\\infty\\infty$, $0\\cdot\\infty$, $\\infty-\\infty$, $1^\\infty$, $0^0$ y $\\infty^0$.', ca: 'Indeterminacions $\\frac00$, $\\frac\\infty\\infty$, $0\\cdot\\infty$, $\\infty-\\infty$, $1^\\infty$, $0^0$ i $\\infty^0$.' } },
];
