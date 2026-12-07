import type { ReactNode } from 'react';
import { Md, Tex } from '../core/Tex';
import { tx, type Tx } from '../i18n/lang';
import { parseIntervals, type Interval } from '../core/parse/intervals';

/** Conjunto a partir de texto (para escribir las soluciones oficiales cómodamente) */
export function I(s: string): Interval[] {
  const r = parseIntervals(s);
  if (!r.ok) throw new Error('Bad interval literal: ' + s);
  return r.set;
}

/** Paso con texto + nodo visual */
export function S(t: Tx, node?: ReactNode): ReactNode {
  return (
    <>
      <Md t={t} />
      {node}
    </>
  );
}

/** Caja destacada con el resultado */
export function Result({ tex, t }: { tex?: string; t?: Tx }) {
  return (
    <div className="result">
      {t && <Md t={t} />}
      {tex && <Tex tex={tex} block />}
    </div>
  );
}

export const L = {
  sol: tx("**Solución:**", "**Solució:**"),
  limit: tx("Valor del límite (número, inf, -inf o ∄ si no existe):", "Valor del límit (nombre, inf, -inf o ∄ si no existeix):"),
  va: tx("Asíntotas verticales: abscisas $x = \\dots$ separadas por comas (∅ si no hay):", "Asímptotes verticals: abscisses $x = \\dots$ separades per comes (∅ si no n’hi ha):"),
  asymKind: tx("¿Tiene asíntota horizontal u oblicua?", "Té asímptota horitzontal o obliqua?"),
  asym: tx("Ecuación de la asíntota horizontal u oblicua:", "Equació de l’asímptota horitzontal o obliqua:"),
  inc: tx("Intervalos de **crecimiento**:", "Intervals de **creixement**:"),
  dec: tx("Intervalos de **decrecimiento**:", "Intervals de **decreixement**:"),
  max: tx("**Máximo** relativo: punto $(x, y)$ (∅ si no hay):", "**Màxim** relatiu: punt $(x, y)$ (∅ si no n’hi ha):"),
  min: tx("**Mínimo** relativo: punto $(x, y)$ (∅ si no hay):", "**Mínim** relatiu: punt $(x, y)$ (∅ si no n’hi ha):"),
  convex: tx("Intervalos donde es **convexa** $\\cup$ ($f'' > 0$):", "Intervals on és **convexa** $\\cup$ ($f'' > 0$):"),
  concave: tx("Intervalos donde es **cóncava** $\\cap$ ($f'' < 0$):", "Intervals on és **còncava** $\\cap$ ($f'' < 0$):"),
  infl: tx("Punto de **inflexión** $(x, y)$ (∅ si no hay):", "Punt d’**inflexió** $(x, y)$ (∅ si no n’hi ha):"),
};

/** Opciones del tipo de asíntota no vertical */
export const ASYM_OPTS = [tx('Horizontal', 'Horitzontal'), tx('Oblicua', 'Obliqua'), tx('Ninguna', 'Cap')];


/** \lim_{x \to a^\pm} en LaTeX */
export const limTex = (a: string, side: '' | '-' | '+' = '', v = 'x') => `\\lim_{${v} \\to ${a}${side ? `^{${side}}` : ''}}`;
