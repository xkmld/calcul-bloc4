import { tx, type Tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Field } from '../../core/AnswerBox';
import { F, ftex, val, type Frac } from '../../core/frac';
import type { Rng } from '../../core/random';
import { L } from '../shared';
import { limValTex } from './util';

const fld = (want: number | null, tex?: string): Field[] => [{ kind: 'limit', label: L.limit, want, wantTex: limValTex(want, tex) }];
const st = (lim: string) => tx(`Calcula $${lim}$.`, `Calcula $${lim}$.`);
const T = (es: string, ca: string): Tx => tx(es, ca);
/** a·x en LaTeX: 1 → x, -1 → -x, 3 → 3x */
const kx = (a: number, v = 'x') => (a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`);
/** 1 + a·x con el signo bien puesto */
const onePlus = (a: number, v = 'x') => `1 ${a > 0 ? '+' : '-'} ${kx(Math.abs(a), v)}`;
/** e^E con E fracción */
const eF = (E: Frac) => (E.n === 0 ? '1' : E.n === 1 && E.d === 1 ? 'e' : `e^{${ftex(E)}}`);
const ratio = (a: number, b: number) => F(a, b);
/** coeficiente delante de una función: 1 → '', -1 → '-' */
const cf = (c: number | string) => (typeof c === 'string' ? c : c === 1 ? '' : c === -1 ? '-' : String(c));

/* ======================= L'Hôpital: 0/0, ∞/∞, 0·∞, ∞−∞ ======================= */

function lhL1(rng: Rng): Problem {
  const a = rng.intNZ(-5, 5), b = rng.intNZ(-5, 5);
  const kind = rng.pick(['sin', 'exp', 'log', 'tan', 'atan'] as const);
  const R = ratio(a, b);
  const num = { sin: `\\sin(${kx(a)})`, exp: `e^{${kx(a)}} - 1`, log: `\\log(${onePlus(a)})`, tan: `\\tan(${kx(a)})`, atan: `\\arctan(${kx(a)})` }[kind];
  const den = kind === 'tan' ? `\\sin(${kx(b)})` : kx(b);
  const dnum = { sin: `${cf(a)}\\cos(${kx(a)})`, exp: `${cf(a)}e^{${kx(a)}}`, log: `\\frac{${a}}{${onePlus(a)}}`, tan: `${cf(a)}\\sec^2(${kx(a)})`, atan: `\\frac{${a}}{1 + ${a * a}x^2}` }[kind];
  const dden = kind === 'tan' ? `${cf(b)}\\cos(${kx(b)})` : String(b);
  const Lt = `\\lim_{x \\to 0} \\dfrac{${num}}{${den}}`;
  return {
    statement: st(Lt), fields: fld(val(R), ftex(R)),
    steps: [
      T(`En $x = 0$ numerador y denominador valen $0$: indeterminación $\\frac00$. Aplicamos **L’Hôpital** (derivamos arriba y abajo por separado).`, `A $x = 0$ numerador i denominador valen $0$: indeterminació $\\frac00$. Apliquem **L’Hôpital** (derivem a dalt i a baix per separat).`),
      T(`$$\\lim_{x \\to 0} \\frac{${dnum}}{${dden}} = \\frac{${a}}{${b}} = ${ftex(R)}.$$`, `$$\\lim_{x \\to 0} \\frac{${dnum}}{${dden}} = \\frac{${a}}{${b}} = ${ftex(R)}.$$`),
    ],
  };
}

function lhL2(rng: Rng): Problem {
  const kind = rng.pick(['cos', 'exp', 'inf'] as const);
  if (kind === 'inf') {
    const n = rng.int(1, 3), a = rng.int(1, 3), sub = rng.pick(['log', 'poly', 'exp'] as const);
    const xn = n === 1 ? 'x' : `x^{${n}}`;
    if (sub === 'log') {
      return {
        statement: st(`\\lim_{x \\to +\\infty} \\dfrac{\\log x}{${xn}}`), fields: fld(0),
        steps: [
          T(`$\\frac{\\infty}{\\infty}$. L’Hôpital: $$\\lim_{x \\to +\\infty} \\frac{1/x}{${n === 1 ? '1' : n === 2 ? '2x' : '3x^2'}} = \\lim_{x \\to +\\infty} \\frac{1}{${n === 1 ? '' : n}${xn}} = 0.$$`, `$\\frac{\\infty}{\\infty}$. L’Hôpital: $$\\lim_{x \\to +\\infty} \\frac{1/x}{${n === 1 ? '1' : n === 2 ? '2x' : '3x^2'}} = \\lim_{x \\to +\\infty} \\frac{1}{${n === 1 ? '' : n}${xn}} = 0.$$`),
          T('El logaritmo crece **más despacio** que cualquier potencia de $x$.', 'El logaritme creix **més a poc a poc** que qualsevol potència de $x$.'),
        ],
      };
    }
    const ea = `e^{${kx(a)}}`;
    const up = sub === 'poly';
    return {
      statement: st(up ? `\\lim_{x \\to +\\infty} \\dfrac{${xn}}{${ea}}` : `\\lim_{x \\to +\\infty} \\dfrac{${ea}}{${xn}}`), fields: fld(up ? 0 : Infinity),
      steps: [
        T(`$\\frac{\\infty}{\\infty}$. Aplicamos L’Hôpital ${n} ${n === 1 ? 'vez' : 'veces'}: cada vez el exponente de $x$ baja en $1$ y la exponencial se queda (multiplicada por $${a}$).`, `$\\frac{\\infty}{\\infty}$. Apliquem L’Hôpital ${n} ${n === 1 ? 'vegada' : 'vegades'}: cada vegada l’exponent de $x$ baixa en $1$ i l’exponencial es queda (multiplicada per $${a}$).`),
        T(up ? `$$\\lim_{x \\to +\\infty} \\frac{${n === 1 ? '1' : `${[1, 1, 2, 6][n]}`}}{${a ** n === 1 ? '' : a ** n}${ea}} = 0.$$` : `$$\\lim_{x \\to +\\infty} \\frac{${a ** n === 1 ? '' : a ** n}${ea}}{${[1, 1, 2, 6][n]}} = +\\infty.$$`,
          up ? `$$\\lim_{x \\to +\\infty} \\frac{${n === 1 ? '1' : `${[1, 1, 2, 6][n]}`}}{${a ** n === 1 ? '' : a ** n}${ea}} = 0.$$` : `$$\\lim_{x \\to +\\infty} \\frac{${a ** n === 1 ? '' : a ** n}${ea}}{${[1, 1, 2, 6][n]}} = +\\infty.$$`),
        T('La exponencial crece **más deprisa** que cualquier potencia.', 'L’exponencial creix **més de pressa** que qualsevol potència.'),
      ],
    };
  }
  const a = rng.intNZ(-4, 4), b = rng.intNZ(-3, 3);
  const R = F(a * a, 2 * b);
  const bx2 = b === 1 ? 'x^2' : b === -1 ? '-x^2' : `${b}x^2`;
  if (kind === 'cos') {
    return {
      statement: st(`\\lim_{x \\to 0} \\dfrac{1 - \\cos(${kx(a)})}{${bx2}}`), fields: fld(val(R), ftex(R)),
      steps: [
        T('$\\frac{1 - 1}{0} = \\frac00$. L’Hôpital:', '$\\frac{1 - 1}{0} = \\frac00$. L’Hôpital:'),
        T(`$$\\lim_{x \\to 0} \\frac{${cf(a)}\\sin(${kx(a)})}{${2 * b}x} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(a * a)}\\cos(${kx(a)})}{${2 * b}} = ${ftex(R)}.$$`, `$$\\lim_{x \\to 0} \\frac{${cf(a)}\\sin(${kx(a)})}{${2 * b}x} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(a * a)}\\cos(${kx(a)})}{${2 * b}} = ${ftex(R)}.$$`),
      ],
    };
  }
  const ax = kx(a);
  const numT = `e^{${ax}} - 1 ${a > 0 ? '-' : '+'} ${kx(Math.abs(a))}`;
  return {
    statement: st(`\\lim_{x \\to 0} \\dfrac{${numT}}{${bx2}}`), fields: fld(val(R), ftex(R)),
    steps: [
      T('$\\frac{1 - 1 - 0}{0} = \\frac00$. L’Hôpital:', '$\\frac{1 - 1 - 0}{0} = \\frac00$. L’Hôpital:'),
      T(`$$\\lim_{x \\to 0} \\frac{${cf(a)}e^{${ax}} ${a > 0 ? '-' : '+'} ${Math.abs(a)}}{${2 * b}x} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(a * a)}e^{${ax}}}{${2 * b}} = ${ftex(R)}.$$`, `$$\\lim_{x \\to 0} \\frac{${cf(a)}e^{${ax}} ${a > 0 ? '-' : '+'} ${Math.abs(a)}}{${2 * b}x} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(a * a)}e^{${ax}}}{${2 * b}} = ${ftex(R)}.$$`),
    ],
  };
}

function lhL3(rng: Rng): Problem {
  const kind = rng.pick(['xlog', 'xexp', 'xsin', 'logdiff'] as const);
  if (kind === 'xlog') {
    const n = rng.int(1, 3);
    const xn = n === 1 ? 'x' : `x^{${n}}`;
    return {
      statement: st(`\\lim_{x \\to 0^+} ${cf(xn)}\\log x`), fields: fld(0),
      steps: [
        T('Forma $0 \\cdot (-\\infty)$. La pasamos a cociente para poder usar L’Hôpital:', 'Forma $0 \\cdot (-\\infty)$. La passem a quocient per poder fer servir L’Hôpital:'),
        T(`$$\\lim_{x \\to 0^+} \\frac{\\log x}{x^{-${n}}} \\quad \\left(\\tfrac{-\\infty}{+\\infty}\\right) \\overset{\\text{L'H}}{=} \\lim_{x \\to 0^+} \\frac{1/x}{-${n}x^{-${n + 1}}} = \\lim_{x \\to 0^+} \\frac{-${xn}}{${n}} = 0.$$`, `$$\\lim_{x \\to 0^+} \\frac{\\log x}{x^{-${n}}} \\quad \\left(\\tfrac{-\\infty}{+\\infty}\\right) \\overset{\\text{L'H}}{=} \\lim_{x \\to 0^+} \\frac{1/x}{-${n}x^{-${n + 1}}} = \\lim_{x \\to 0^+} \\frac{-${xn}}{${n}} = 0.$$`),
      ],
    };
  }
  if (kind === 'logdiff') {
    const k = rng.int(1, 4);
    const R = F(k, 2);
    return {
      statement: st(`\\lim_{x \\to 1} \\left(\\dfrac{${k}}{\\log x} - \\dfrac{${k}}{x - 1}\\right)`), fields: fld(val(R), ftex(R)),
      steps: [
        T(`$\\infty - \\infty$. Sacamos el ${k} y hacemos denominador común: $$${k === 1 ? '' : k}\\cdot\\frac{x - 1 - \\log x}{(x - 1)\\log x} \\quad \\left(\\tfrac00\\right).$$`, `$\\infty - \\infty$. Traiem el ${k} i fem denominador comú: $$${k === 1 ? '' : k}\\cdot\\frac{x - 1 - \\log x}{(x - 1)\\log x} \\quad \\left(\\tfrac00\\right).$$`),
        T('L’Hôpital dos veces: $\\frac{1 - 1/x}{\\log x + 1 - 1/x} = \\frac{x - 1}{x\\log x + x - 1} \\to \\frac00$, y después $\\frac{1}{\\log x + 2} \\to \\frac12$.', 'L’Hôpital dues vegades: $\\frac{1 - 1/x}{\\log x + 1 - 1/x} = \\frac{x - 1}{x\\log x + x - 1} \\to \\frac00$, i després $\\frac{1}{\\log x + 2} \\to \\frac12$.'),
        T(`Resultado: $${k} \\cdot \\frac12 = ${ftex(R)}$.`, `Resultat: $${k} \\cdot \\frac12 = ${ftex(R)}$.`),
      ],
    };
  }
  const a = rng.intNZ(-5, 5);
  const ax = `\\frac{${a}}{x}`;
  if (kind === 'xexp') {
    return {
      statement: st(`\\lim_{x \\to +\\infty} x\\left(e^{${ax}} - 1\\right)`), fields: fld(a),
      steps: [
        T('Forma $\\infty \\cdot 0$. Cambio $t = \\frac1x \\to 0^+$:', 'Forma $\\infty \\cdot 0$. Canvi $t = \\frac1x \\to 0^+$:'),
        T(`$$\\lim_{t \\to 0^+} \\frac{e^{${kx(a, 't')}} - 1}{t} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{t \\to 0^+} ${cf(a)}e^{${kx(a, 't')}} = ${a}.$$`, `$$\\lim_{t \\to 0^+} \\frac{e^{${kx(a, 't')}} - 1}{t} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{t \\to 0^+} ${cf(a)}e^{${kx(a, 't')}} = ${a}.$$`),
      ],
    };
  }
  return {
    statement: st(`\\lim_{x \\to +\\infty} x\\sin\\left(${ax}\\right)`), fields: fld(a),
    steps: [
      T('Forma $\\infty \\cdot 0$. Cambio $t = \\frac1x \\to 0^+$:', 'Forma $\\infty \\cdot 0$. Canvi $t = \\frac1x \\to 0^+$:'),
      T(`$$\\lim_{t \\to 0^+} \\frac{\\sin(${kx(a, 't')})}{t} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{t \\to 0^+} ${cf(a)}\\cos(${kx(a, 't')}) = ${a}.$$`, `$$\\lim_{t \\to 0^+} \\frac{\\sin(${kx(a, 't')})}{t} \\quad \\left(\\tfrac00\\right) \\overset{\\text{L'H}}{=} \\lim_{t \\to 0^+} ${cf(a)}\\cos(${kx(a, 't')}) = ${a}.$$`),
    ],
  };
}

export const lhopGen: Generator = {
  id: 'lhop', block: 3, ex: [4, 6],
  title: tx('Regla de L’Hôpital', 'Regla de L’Hôpital'),
  desc: tx('$\\frac00$ y $\\frac\\infty\\infty$; nivel 3: $0\\cdot\\infty$ e $\\infty - \\infty$ pasándolos a cociente.', '$\\frac00$ i $\\frac\\infty\\infty$; nivell 3: $0\\cdot\\infty$ i $\\infty - \\infty$ passant-los a quocient.'),
  gen: (rng, level) => (level === 1 ? lhL1(rng) : level === 2 ? lhL2(rng) : lhL3(rng)),
};

/* ======================= Potencias: 1^∞, 0^0, ∞^0 ======================= */

const ONE_INF = T('Indeterminación $1^\\infty$: $\\ \\lim f^{\\,g} = e^{\\lim g\\,(f - 1)}$ (o, tomando logaritmos, $\\log L = \\lim g\\log f$).', 'Indeterminació $1^\\infty$: $\\ \\lim f^{\\,g} = e^{\\lim g\\,(f - 1)}$ (o, prenent logaritmes, $\\log L = \\lim g\\log f$).');
const fin = (Lt: string, E: Frac, steps: Tx[]): Problem => {
  const w = eF(E);
  return { statement: st(Lt), fields: fld(Math.exp(val(E)), w), steps: [...steps, T(`$$${Lt} = ${w}$$`, `$$${Lt} = ${w}$$`)] };
};
const expo = (m: number, v = 'x') => (m === 1 ? v : m === -1 ? `-${v}` : `${m}${v}`);

function powL1(rng: Rng): Problem {
  if (rng.bool()) {
    const a = rng.intNZ(-4, 4), b = rng.intNZ(-3, 3);
    const Lt = `\\lim_{x \\to +\\infty} \\left(1 ${a > 0 ? '+' : '-'} \\frac{${Math.abs(a)}}{x}\\right)^{${expo(b)}}`;
    return fin(Lt, F(a * b), [ONE_INF, T(`$$\\lim_{x \\to +\\infty} ${expo(b)}\\cdot\\frac{${a}}{x} = ${a * b}.$$`, `$$\\lim_{x \\to +\\infty} ${expo(b)}\\cdot\\frac{${a}}{x} = ${a * b}.$$`)]);
  }
  const p = rng.int(-5, 5); let q = rng.int(-5, 5); while (q === p) q = rng.int(-5, 5);
  const m = rng.intNZ(-3, 3);
  const xp = (c: number) => (c === 0 ? 'x' : `x ${c > 0 ? '+' : '-'} ${Math.abs(c)}`);
  const Lt = `\\lim_{x \\to +\\infty} \\left(\\frac{${xp(p)}}{${xp(q)}}\\right)^{${expo(m)}}`;
  return fin(Lt, F(m * (p - q)), [ONE_INF,
    T(`$f - 1 = \\frac{(${xp(p)}) - (${xp(q)})}{${xp(q)}} = \\frac{${p - q}}{${xp(q)}}$, así que $$\\lim_{x \\to +\\infty} \\frac{${expo(m)}\\cdot(${p - q})}{${xp(q)}} = ${m * (p - q)}.$$`, `$f - 1 = \\frac{(${xp(p)}) - (${xp(q)})}{${xp(q)}} = \\frac{${p - q}}{${xp(q)}}$, així que $$\\lim_{x \\to +\\infty} \\frac{${expo(m)}\\cdot(${p - q})}{${xp(q)}} = ${m * (p - q)}.$$`)]);
}

function powL2(rng: Rng): Problem {
  const kind = rng.pick(['lin', 'sin', 'cot', 'cos'] as const);
  const a = rng.intNZ(-4, 4), b = rng.intNZ(-3, 3);
  if (kind === 'cos') {
    const E = F(-a * a * b, 2);
    const Lt = `\\lim_{x \\to 0} \\left(\\cos(${kx(a)})\\right)^{\\frac{${b}}{x^2}}`;
    return fin(Lt, E, [ONE_INF,
      T(`$$\\lim_{x \\to 0} \\frac{${b}\\,(\\cos(${kx(a)}) - 1)}{x^2} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(-a * b)}\\sin(${kx(a)})}{2x} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(-a * a * b)}\\cos(${kx(a)})}{2} = ${ftex(E)}.$$`, `$$\\lim_{x \\to 0} \\frac{${b}\\,(\\cos(${kx(a)}) - 1)}{x^2} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(-a * b)}\\sin(${kx(a)})}{2x} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} \\frac{${cf(-a * a * b)}\\cos(${kx(a)})}{2} = ${ftex(E)}.$$`)]);
  }
  if (kind === 'cot') {
    const bb = Math.abs(b);
    const E = F(a, bb);
    const Lt = `\\lim_{x \\to 0^+} \\left(1 + \\sin(${kx(a)})\\right)^{\\cot(${kx(bb)})}`;
    return fin(Lt, E, [ONE_INF,
      T(`$$\\lim_{x \\to 0^+} \\cot(${kx(bb)})\\sin(${kx(a)}) = \\lim_{x \\to 0^+} \\cos(${kx(bb)})\\cdot\\frac{\\sin(${kx(a)})}{\\sin(${kx(bb)})} \\overset{\\text{L'H}}{=} 1\\cdot\\frac{${a}}{${bb}} = ${ftex(E)}.$$`, `$$\\lim_{x \\to 0^+} \\cot(${kx(bb)})\\sin(${kx(a)}) = \\lim_{x \\to 0^+} \\cos(${kx(bb)})\\cdot\\frac{\\sin(${kx(a)})}{\\sin(${kx(bb)})} \\overset{\\text{L'H}}{=} 1\\cdot\\frac{${a}}{${bb}} = ${ftex(E)}.$$`)]);
  }
  const base = kind === 'lin' ? onePlus(a) : `1 + \\sin(${kx(a)})`;
  const inner = kind === 'lin' ? kx(a) : `\\sin(${kx(a)})`;
  const Lt = `\\lim_{x \\to 0} \\left(${base}\\right)^{\\frac{${b}}{x}}`;
  return fin(Lt, F(a * b), [ONE_INF,
    T(`$$\\lim_{x \\to 0} \\frac{${b}}{x}\\cdot ${kind === 'lin' ? `(${inner})` : inner} = ${b}\\lim_{x \\to 0} \\frac{${inner}}{x} = ${b}\\cdot ${a} = ${a * b}.$$`, `$$\\lim_{x \\to 0} \\frac{${b}}{x}\\cdot ${kind === 'lin' ? `(${inner})` : inner} = ${b}\\lim_{x \\to 0} \\frac{${inner}}{x} = ${b}\\cdot ${a} = ${a * b}.$$`)]);
}

function powL3(rng: Rng): Problem {
  const kind = rng.pick(['xkx', 'x1x', 'xlog', 'expsum', 'tan'] as const);
  const k = rng.int(1, 4);
  if (kind === 'xkx') {
    const Lt = `\\lim_{x \\to 0^+} x^{${expo(k)}}`;
    return fin(Lt, F(0), [T('Forma $0^0$. Logaritmos:', 'Forma $0^0$. Logaritmes:'),
      T(`$$\\log L = \\lim_{x \\to 0^+} ${cf(expo(k))}\\log x = \\lim_{x \\to 0^+} \\frac{${cf(k)}\\log x}{1/x} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0^+} \\frac{${k}/x}{-1/x^2} = \\lim_{x \\to 0^+} (${-k === -1 ? '-' : -k}x) = 0.$$`, `$$\\log L = \\lim_{x \\to 0^+} ${cf(expo(k))}\\log x = \\lim_{x \\to 0^+} \\frac{${cf(k)}\\log x}{1/x} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0^+} \\frac{${k}/x}{-1/x^2} = \\lim_{x \\to 0^+} (${-k === -1 ? '-' : -k}x) = 0.$$`)]);
  }
  if (kind === 'x1x') {
    const Lt = `\\lim_{x \\to +\\infty} x^{\\frac{${k}}{x}}`;
    return fin(Lt, F(0), [T('Forma $\\infty^0$. Logaritmos:', 'Forma $\\infty^0$. Logaritmes:'),
      T(`$$\\log L = \\lim_{x \\to +\\infty} \\frac{${cf(k)}\\log x}{x} \\overset{\\text{L'H}}{=} \\lim_{x \\to +\\infty} \\frac{${k}}{x} = 0.$$`, `$$\\log L = \\lim_{x \\to +\\infty} \\frac{${cf(k)}\\log x}{x} \\overset{\\text{L'H}}{=} \\lim_{x \\to +\\infty} \\frac{${k}}{x} = 0.$$`)]);
  }
  if (kind === 'xlog') {
    const Lt = `\\lim_{x \\to 0^+} x^{\\frac{${k}}{\\log x}}`;
    return fin(Lt, F(k), [T('Forma $0^0$ (el exponente $\\to 0^-$). Logaritmos:', 'Forma $0^0$ (l’exponent $\\to 0^-$). Logaritmes:'),
      T(`$$\\log L = \\lim_{x \\to 0^+} \\frac{${k}}{\\log x}\\cdot\\log x = ${k}.$$ ¡Aquí no hace falta ni L’Hôpital!`, `$$\\log L = \\lim_{x \\to 0^+} \\frac{${k}}{\\log x}\\cdot\\log x = ${k}.$$ Aquí no cal ni L’Hôpital!`)]);
  }
  if (kind === 'tan') {
    const Lt = `\\lim_{x \\to 1} \\left(${k + 1} - ${kx(k)}\\right)^{\\tan\\left(\\frac{\\pi}{2}x\\right)}`;
    const w = `e^{${2 * k}/\\pi}`;
    const steps = [ONE_INF,
      T(`$$\\log L = \\lim_{x \\to 1} \\tan\\left(\\tfrac{\\pi}{2}x\\right)\\cdot ${k === 1 ? '' : k}(1 - x) = \\lim_{x \\to 1} \\frac{${k === 1 ? '' : k}(1 - x)}{\\cot\\left(\\frac{\\pi}{2}x\\right)} \\overset{\\text{L'H}}{=} \\lim_{x \\to 1} \\frac{${-k}}{-\\frac{\\pi}{2}\\csc^2\\left(\\frac{\\pi}{2}x\\right)} = \\frac{${2 * k}}{\\pi}.$$`,
        `$$\\log L = \\lim_{x \\to 1} \\tan\\left(\\tfrac{\\pi}{2}x\\right)\\cdot ${k === 1 ? '' : k}(1 - x) = \\lim_{x \\to 1} \\frac{${k === 1 ? '' : k}(1 - x)}{\\cot\\left(\\frac{\\pi}{2}x\\right)} \\overset{\\text{L'H}}{=} \\lim_{x \\to 1} \\frac{${-k}}{-\\frac{\\pi}{2}\\csc^2\\left(\\frac{\\pi}{2}x\\right)} = \\frac{${2 * k}}{\\pi}.$$`),
      T(`$$${Lt} = ${w}$$`, `$$${Lt} = ${w}$$`)];
    return { statement: st(Lt), fields: fld(Math.exp((2 * k) / Math.PI), w), steps };
  }
  const a = rng.intNZ(-3, 3), b = rng.intNZ(-3, 3), c = rng.intNZ(-2, 2);
  const E = F(c * (a + b));
  const Lt = `\\lim_{x \\to 0} \\left(e^{${kx(a)}} ${b > 0 ? '+' : '-'} ${kx(Math.abs(b))}\\right)^{\\frac{${c}}{x}}`;
  return fin(Lt, E, [ONE_INF,
    T(`$$\\lim_{x \\to 0} \\frac{${c}\\left(e^{${kx(a)}} ${b > 0 ? '+' : '-'} ${kx(Math.abs(b))} - 1\\right)}{x} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} ${c}\\left(${cf(a)}e^{${kx(a)}} ${b > 0 ? '+' : '-'} ${Math.abs(b)}\\right) = ${c}\\cdot(${a + b}) = ${c * (a + b)}.$$`, `$$\\lim_{x \\to 0} \\frac{${c}\\left(e^{${kx(a)}} ${b > 0 ? '+' : '-'} ${kx(Math.abs(b))} - 1\\right)}{x} \\overset{\\text{L'H}}{=} \\lim_{x \\to 0} ${c}\\left(${cf(a)}e^{${kx(a)}} ${b > 0 ? '+' : '-'} ${Math.abs(b)}\\right) = ${c}\\cdot(${a + b}) = ${c * (a + b)}.$$`)]);
}

export const powersGen: Generator = {
  id: 'powers', block: 3, ex: [4, 5],
  title: tx('Potencias 1^∞, 0⁰, ∞⁰', 'Potències 1^∞, 0⁰, ∞⁰'),
  desc: tx('Tomando logaritmos o con $e^{\\lim g(f-1)}$, y L’Hôpital.', 'Prenent logaritmes o amb $e^{\\lim g(f-1)}$, i L’Hôpital.'),
  gen: (rng, level) => (level === 1 ? powL1(rng) : level === 2 ? powL2(rng) : powL3(rng)),
};

/* ======================= Parámetros en un límite ======================= */

const numF = (label: string, want: Frac): Field => ({ kind: 'number', label: tx(`$${label}$:`, `$${label}$:`), prefixTex: `${label} =`, want: val(want), wantTex: ftex(want) });
const limF = (want: Frac): Field => ({ kind: 'number', label: tx('Valor del límite:', 'Valor del límit:'), prefixTex: 'L =', want: val(want), wantTex: ftex(want) });

function parL1(rng: Rng): Problem {
  const k = rng.intNZ(-5, 5);
  return {
    statement: tx(`Halla $a$ para que $\\displaystyle\\lim_{x \\to 0} \\frac{e^{${kx(k)}} + a}{x}$ sea **finito**, y calcula el límite.`, `Troba $a$ perquè $\\displaystyle\\lim_{x \\to 0} \\frac{e^{${kx(k)}} + a}{x}$ sigui **finit**, i calcula el límit.`),
    fields: [numF('a', F(-1)), limF(F(k))],
    steps: [
      T('El denominador $\\to 0$. Si el numerador no tendiera a $0$, el límite sería infinito: hace falta $e^0 + a = 0$, es decir, $a = -1$.', 'El denominador $\\to 0$. Si el numerador no tendís a $0$, el límit seria infinit: cal $e^0 + a = 0$, és a dir, $a = -1$.'),
      T(`Con $a = -1$ es $\\frac00$: L’Hôpital, $$\\lim_{x \\to 0} \\frac{${cf(k)}e^{${kx(k)}}}{1} = ${k}.$$`, `Amb $a = -1$ és $\\frac00$: L’Hôpital, $$\\lim_{x \\to 0} \\frac{${cf(k)}e^{${kx(k)}}}{1} = ${k}.$$`),
    ],
  };
}

function parL2(rng: Rng): Problem {
  const k = rng.intNZ(-4, 4);
  if (rng.bool()) {
    const Lv = F(-(k ** 3), 6);
    return {
      statement: tx(`Halla $a$ para que $\\displaystyle\\lim_{x \\to 0} \\frac{\\sin(${kx(k)}) + ax}{x^3}$ sea **finito**, y calcula el límite.`, `Troba $a$ perquè $\\displaystyle\\lim_{x \\to 0} \\frac{\\sin(${kx(k)}) + ax}{x^3}$ sigui **finit**, i calcula el límit.`),
      fields: [numF('a', F(-k)), limF(Lv)],
      steps: [
        T(`$\\frac00$ para cualquier $a$. L’Hôpital: $$\\lim_{x \\to 0} \\frac{${cf(k)}\\cos(${kx(k)}) + a}{3x^2}.$$ El denominador $\\to 0$ y el numerador $\\to ${k} + a$: para que sea finito, $a = ${-k}$.`, `$\\frac00$ per a qualsevol $a$. L’Hôpital: $$\\lim_{x \\to 0} \\frac{${cf(k)}\\cos(${kx(k)}) + a}{3x^2}.$$ El denominador $\\to 0$ i el numerador $\\to ${k} + a$: perquè sigui finit, $a = ${-k}$.`),
        T(`Con $a = ${-k}$, L’Hôpital otra vez: $$\\lim_{x \\to 0} \\frac{${cf(-k * k)}\\sin(${kx(k)})}{6x} = \\frac{${-k * k}\\cdot ${k}}{6} = ${ftex(Lv)}.$$`, `Amb $a = ${-k}$, L’Hôpital un altre cop: $$\\lim_{x \\to 0} \\frac{${cf(-k * k)}\\sin(${kx(k)})}{6x} = \\frac{${-k * k}\\cdot ${k}}{6} = ${ftex(Lv)}.$$`),
      ],
    };
  }
  const Lv = F(-(k * k), 2);
  return {
    statement: tx(`Halla $a$ para que $\\displaystyle\\lim_{x \\to 0} \\frac{a + \\cos(${kx(k)})}{x^2}$ sea **finito**, y calcula el límite.`, `Troba $a$ perquè $\\displaystyle\\lim_{x \\to 0} \\frac{a + \\cos(${kx(k)})}{x^2}$ sigui **finit**, i calcula el límit.`),
    fields: [numF('a', F(-1)), limF(Lv)],
    steps: [
      T('El denominador $\\to 0$ y el numerador $\\to a + 1$: hace falta $a = -1$.', 'El denominador $\\to 0$ i el numerador $\\to a + 1$: cal $a = -1$.'),
      T(`L’Hôpital dos veces: $$\\lim_{x \\to 0} \\frac{${cf(-k)}\\sin(${kx(k)})}{2x} = \\lim_{x \\to 0} \\frac{${cf(-k * k)}\\cos(${kx(k)})}{2} = ${ftex(Lv)}.$$`, `L’Hôpital dues vegades: $$\\lim_{x \\to 0} \\frac{${cf(-k)}\\sin(${kx(k)})}{2x} = \\lim_{x \\to 0} \\frac{${cf(-k * k)}\\cos(${kx(k)})}{2} = ${ftex(Lv)}.$$`),
    ],
  };
}

function parL3(rng: Rng): Problem {
  const k = rng.intNZ(-4, 4);
  if (rng.bool()) {
    const A = F(k ** 3, 6);
    return {
      statement: tx(`¿Para qué valores de $a$ y $b$ se cumple $\\displaystyle\\lim_{x \\to 0} \\left(\\frac{\\sin(${kx(k)})}{x^3} + a + \\frac{b}{x^2}\\right) = 0$?`, `Per a quins valors d’$a$ i $b$ es compleix $\\displaystyle\\lim_{x \\to 0} \\left(\\frac{\\sin(${kx(k)})}{x^3} + a + \\frac{b}{x^2}\\right) = 0$?`),
      fields: [numF('a', A), numF('b', F(-k))],
      steps: [
        T(`Todo sobre $x^3$: $\\dfrac{\\sin(${kx(k)}) + ax^3 + bx}{x^3}$ $\\left(\\tfrac00\\right)$. L’Hôpital: $\\dfrac{${cf(k)}\\cos(${kx(k)}) + 3ax^2 + b}{3x^2}$; el numerador $\\to ${k} + b$, luego $b = ${-k}$.`, `Tot sobre $x^3$: $\\dfrac{\\sin(${kx(k)}) + ax^3 + bx}{x^3}$ $\\left(\\tfrac00\\right)$. L’Hôpital: $\\dfrac{${cf(k)}\\cos(${kx(k)}) + 3ax^2 + b}{3x^2}$; el numerador $\\to ${k} + b$, per tant $b = ${-k}$.`),
        T(`L’Hôpital otra vez: $$\\lim_{x \\to 0} \\frac{${cf(-k * k)}\\sin(${kx(k)}) + 6ax}{6x} = \\frac{${-(k ** 3)}}{6} + a = 0 \\iff a = ${ftex(A)}.$$`, `L’Hôpital un altre cop: $$\\lim_{x \\to 0} \\frac{${cf(-k * k)}\\sin(${kx(k)}) + 6ax}{6x} = \\frac{${-(k ** 3)}}{6} + a = 0 \\iff a = ${ftex(A)}.$$`),
      ],
    };
  }
  const A = F(-(k * k), 2);
  return {
    statement: tx(`¿Para qué valores de $a$ y $b$ se cumple $\\displaystyle\\lim_{x \\to 0} \\left(\\frac{e^{${kx(k)}} - 1}{x^2} + a + \\frac{b}{x}\\right) = 0$?`, `Per a quins valors d’$a$ i $b$ es compleix $\\displaystyle\\lim_{x \\to 0} \\left(\\frac{e^{${kx(k)}} - 1}{x^2} + a + \\frac{b}{x}\\right) = 0$?`),
    fields: [numF('a', A), numF('b', F(-k))],
    steps: [
      T(`Todo sobre $x^2$: $\\dfrac{e^{${kx(k)}} - 1 + ax^2 + bx}{x^2}$ $\\left(\\tfrac00\\right)$. L’Hôpital: $\\dfrac{${cf(k)}e^{${kx(k)}} + 2ax + b}{2x}$; el numerador $\\to ${k} + b$, luego $b = ${-k}$.`, `Tot sobre $x^2$: $\\dfrac{e^{${kx(k)}} - 1 + ax^2 + bx}{x^2}$ $\\left(\\tfrac00\\right)$. L’Hôpital: $\\dfrac{${cf(k)}e^{${kx(k)}} + 2ax + b}{2x}$; el numerador $\\to ${k} + b$, per tant $b = ${-k}$.`),
      T(`L’Hôpital otra vez: $$\\lim_{x \\to 0} \\frac{${cf(k * k)}e^{${kx(k)}} + 2a}{2} = \\frac{${k * k} + 2a}{2} = 0 \\iff a = ${ftex(A)}.$$`, `L’Hôpital un altre cop: $$\\lim_{x \\to 0} \\frac{${cf(k * k)}e^{${kx(k)}} + 2a}{2} = \\frac{${k * k} + 2a}{2} = 0 \\iff a = ${ftex(A)}.$$`),
    ],
  };
}

export const paramGen: Generator = {
  id: 'param', block: 3, ex: [6],
  title: tx('Parámetros en un límite', 'Paràmetres en un límit'),
  desc: tx('Elegir $a$ (y $b$) para que el límite sea finito o valga lo que se pide.', 'Triar $a$ (i $b$) perquè el límit sigui finit o valgui el que es demana.'),
  gen: (rng, level) => (level === 1 ? parL1(rng) : level === 2 ? parL2(rng) : parL3(rng)),
};
