import { F, ftex, type Frac } from '../../core/frac';

/** LaTeX de un valor de límite */
export const limValTex = (v: number | null, t?: string) =>
  v === null ? '\\nexists' : v === Infinity ? '+\\infty' : v === -Infinity ? '-\\infty' : t ?? String(v);

/** (x - a) con a entero */
export const xm = (a: number, v = 'x') => (a === 0 ? v : a > 0 ? `${v} - ${a}` : `${v} + ${-a}`);

/** a·x + b con coeficientes Frac */
export const linTex = (a: Frac, b: Frac, v = 'x') => {
  const aT = a.n === 0 ? '' : a.n === a.d ? v : a.n === -a.d ? `-${v}` : `${ftex(a)}${v}`;
  if (b.n === 0) return aT || '0';
  if (!aT) return ftex(b);
  return `${aT} ${b.n > 0 ? '+' : '-'} ${ftex(F(Math.abs(b.n), b.d))}`;
};

export const sgnTex = (s: number) => (s > 0 ? '0^+' : '0^-');
