import { tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Field } from '../../core/AnswerBox';
import { F, ftex } from '../../core/frac';
import { polyTex } from '../../core/format';
import { Plot, type PlotPoint } from '../../core/Plot';
import { SignTable } from '../../core/SignTable';
import { iv, type Interval } from '../../core/parse/intervals';
import type { Rng } from '../../core/random';
import { ASYM_OPTS, L } from '../shared';
import { xm } from './util';

const ev = (cs: number[], x: number) => cs.reduce((s, c) => s * x + c, 0);
/** Signo de f justo a la izquierda / derecha de r → '+\infty' / '-\infty' */
const side = (f: (x: number) => number, x: number) => (f(x) > 0 ? '+\\infty' : '-\\infty');
const eTex = (k: number) => (k === 0 ? '1' : k === 1 ? 'e' : `e^{${k}}`);
const ptTex = (x: string, y: string) => `\\left(${x},\\, ${y}\\right)`;
const ivs = (...xs: [number, number][]): Interval[] => xs.map(([a, b]) => iv(a, b, false, false));
const INF = Infinity;

const pointField = (label: typeof L.max, p: [number, number] | null, tex: string): Field => ({ kind: 'point', label, want: p, wantTex: p ? tex : '\\varnothing' });

function sketch(f: (x: number) => number, xr: [number, number], pts: PlotPoint[], extra: { va?: number[]; asym?: (x: number) => number } = {}) {
  const ys = pts.map((p) => p.y).filter(isFinite);
  const lo = Math.min(-4, ...ys) - 3, hi = Math.max(4, ...ys) + 3;
  return (
    <Plot xr={xr} yr={[lo, hi]} fns={[{ f, label: 'y = f(x)' }, ...(extra.asym ? [{ f: extra.asym, dash: true, color: 'var(--muted)', width: 1.8 }] : [])]}
      vlines={(extra.va ?? []).map((x) => ({ x, color: 'var(--c2)' }))} points={pts} />
  );
}

/* ======================= Asíntotas ======================= */

function asymL1(rng: Rng): Problem {
  const a = rng.intNZ(-4, 4), c = rng.int(-5, 5);
  let b = rng.int(-6, 6); while (a * c + b === 0) b = rng.int(-6, 6);
  const f = (x: number) => (a * x + b) / (x - c);
  const fT = `\\dfrac{${polyTex([a, b])}}{${xm(c)}}`;
  const N = a * c + b;
  return {
    statement: tx(`Halla las asíntotas de $f(x) = ${fT}$.`, `Troba les asímptotes de $f(x) = ${fT}$.`),
    fields: [
      { kind: 'list', label: L.va, want: [c], wantTex: `x = ${c}` },
      { kind: 'choice', label: L.asymKind, options: ASYM_OPTS, want: 0 },
      { kind: 'expr', label: L.asym, prefixTex: 'y =', want: () => a, domain: [{ a: -5, b: 5 }], wantTex: String(a) },
    ],
    steps: [
      tx(`**Vertical:** el denominador se anula en $x = ${c}$ y el numerador vale $${N} \\neq 0$: $$\\lim_{x \\to ${c}^-} f(x) = ${side(f, c - 1e-6)}, \\qquad \\lim_{x \\to ${c}^+} f(x) = ${side(f, c + 1e-6)}.$$`,
        `**Vertical:** el denominador s’anul·la a $x = ${c}$ i el numerador val $${N} \\neq 0$: $$\\lim_{x \\to ${c}^-} f(x) = ${side(f, c - 1e-6)}, \\qquad \\lim_{x \\to ${c}^+} f(x) = ${side(f, c + 1e-6)}.$$`),
      tx(`**Horizontal:** mismo grado arriba y abajo, el límite en $\\pm\\infty$ es el cociente de coeficientes principales: $y = ${a}$. (Si hay horizontal, no hay oblicua.)`,
        `**Horitzontal:** mateix grau a dalt i a baix, el límit a $\\pm\\infty$ és el quocient de coeficients principals: $y = ${a}$. (Si hi ha horitzontal, no hi ha obliqua.)`),
      sketch(f, [c - 8, c + 8], [], { va: [c], asym: () => a }),
    ],
  };
}

function asymL2(rng: Rng): Problem {
  const k = rng.pick([1, 1, 2, -1]), c = rng.int(-4, 4), p = rng.int(-5, 5);
  let q = rng.int(-6, 6); while (k * c * c + p * c + q === 0) q = rng.int(-6, 6);
  const R = k * c * c + p * c + q, m = p + k * c;
  const num = [k, p, q];
  const f = (x: number) => ev(num, x) / (x - c);
  const fT = `\\dfrac{${polyTex(num)}}{${xm(c)}}`;
  const aT = polyTex([k, m]);
  return {
    statement: tx(`Halla las asíntotas de $f(x) = ${fT}$.`, `Troba les asímptotes de $f(x) = ${fT}$.`),
    fields: [
      { kind: 'list', label: L.va, want: [c], wantTex: `x = ${c}` },
      { kind: 'choice', label: L.asymKind, options: ASYM_OPTS, want: 1 },
      { kind: 'expr', label: L.asym, prefixTex: 'y =', want: (x) => k * x + m, domain: [{ a: -5, b: 5 }], wantTex: aT },
    ],
    steps: [
      tx(`**Vertical** $x = ${c}$ (numerador $= ${R} \\neq 0$): $\\lim_{x \\to ${c}^-} f = ${side(f, c - 1e-6)}$, $\\ \\lim_{x \\to ${c}^+} f = ${side(f, c + 1e-6)}$.`,
        `**Vertical** $x = ${c}$ (numerador $= ${R} \\neq 0$): $\\lim_{x \\to ${c}^-} f = ${side(f, c - 1e-6)}$, $\\ \\lim_{x \\to ${c}^+} f = ${side(f, c + 1e-6)}$.`),
      tx(`Grado del numerador $=$ grado del denominador $+1$: **oblicua**. Dividiendo: $$${polyTex(num)} = (${xm(c)})(${aT}) ${R > 0 ? '+' : '-'} ${Math.abs(R)} \\;\\Longrightarrow\\; f(x) = ${aT} + \\frac{${R}}{${xm(c)}}.$$`,
        `Grau del numerador $=$ grau del denominador $+1$: **obliqua**. Dividint: $$${polyTex(num)} = (${xm(c)})(${aT}) ${R > 0 ? '+' : '-'} ${Math.abs(R)} \\;\\Longrightarrow\\; f(x) = ${aT} + \\frac{${R}}{${xm(c)}}.$$`),
      tx(`El resto $\\frac{${R}}{${xm(c)}} \\to 0$ en $\\pm\\infty$: asíntota oblicua $y = ${aT}$. (También: $m = \\lim \\frac{f(x)}{x} = ${k}$, $n = \\lim (f(x) ${k > 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x) = ${m}$.)`,
        `El residu $\\frac{${R}}{${xm(c)}} \\to 0$ a $\\pm\\infty$: asímptota obliqua $y = ${aT}$. (També: $m = \\lim \\frac{f(x)}{x} = ${k}$, $n = \\lim (f(x) ${k > 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x) = ${m}$.)`),
      sketch(f, [c - 10, c + 10], [], { va: [c], asym: (x) => k * x + m }),
    ],
  };
}

function asymL3(rng: Rng): Problem {
  const k = rng.intNZ(-3, 3), p = rng.int(-4, 4);
  const noVA = rng.bool(0.25);
  let r1 = rng.int(-4, 3), r2 = rng.int(r1 + 1, 5);
  let q = rng.int(-6, 6);
  const num = () => [k, p, q];
  if (!noVA) while (ev(num(), r1) === 0 || ev(num(), r2) === 0) q = rng.int(-6, 6);
  const m2 = rng.int(1, 3) ** 2;
  if (noVA && p === 0 && q === k * m2) q++; // evita que f sea constante
  const den = noVA ? [1, 0, m2] : [1, -(r1 + r2), r1 * r2];
  const f = (x: number) => ev(num(), x) / ev(den, x);
  const fT = `\\dfrac{${polyTex(num())}}{${polyTex(den)}}`;
  if (noVA) { r1 = NaN; r2 = NaN; }
  return {
    statement: tx(`Halla las asíntotas de $f(x) = ${fT}$.`, `Troba les asímptotes de $f(x) = ${fT}$.`),
    fields: [
      { kind: 'list', label: L.va, want: noVA ? [] : [r1, r2], wantTex: noVA ? '\\varnothing' : `x = ${r1},\\ x = ${r2}` },
      { kind: 'choice', label: L.asymKind, options: ASYM_OPTS, want: 0 },
      { kind: 'expr', label: L.asym, prefixTex: 'y =', want: () => k, domain: [{ a: -5, b: 5 }], wantTex: String(k) },
    ],
    steps: [
      noVA
        ? tx(`El denominador $${polyTex(den)} > 0$ no se anula nunca: **no hay asíntotas verticales** (dominio $\\mathbb{R}$).`, `El denominador $${polyTex(den)} > 0$ no s’anul·la mai: **no hi ha asímptotes verticals** (domini $\\mathbb{R}$).`)
        : tx(`Denominador: $${polyTex(den)} = (${xm(r1)})(${xm(r2)})$. El numerador vale $${ev(num(), r1)}$ en $x = ${r1}$ y $${ev(num(), r2)}$ en $x = ${r2}$ (no nulos): **dos asíntotas verticales**. Laterales: $$\\lim_{x \\to ${r1}^-} f = ${side(f, r1 - 1e-6)},\\quad \\lim_{x \\to ${r1}^+} f = ${side(f, r1 + 1e-6)},\\quad \\lim_{x \\to ${r2}^-} f = ${side(f, r2 - 1e-6)},\\quad \\lim_{x \\to ${r2}^+} f = ${side(f, r2 + 1e-6)}.$$`,
          `Denominador: $${polyTex(den)} = (${xm(r1)})(${xm(r2)})$. El numerador val $${ev(num(), r1)}$ a $x = ${r1}$ i $${ev(num(), r2)}$ a $x = ${r2}$ (no nuls): **dues asímptotes verticals**. Laterals: $$\\lim_{x \\to ${r1}^-} f = ${side(f, r1 - 1e-6)},\\quad \\lim_{x \\to ${r1}^+} f = ${side(f, r1 + 1e-6)},\\quad \\lim_{x \\to ${r2}^-} f = ${side(f, r2 - 1e-6)},\\quad \\lim_{x \\to ${r2}^+} f = ${side(f, r2 + 1e-6)}.$$`),
      tx(`Mismo grado ($2$): **horizontal** $y = \\frac{${k}}{1} = ${k}$. No hay oblicua.`, `Mateix grau ($2$): **horitzontal** $y = \\frac{${k}}{1} = ${k}$. No hi ha obliqua.`),
      sketch(f, [-8, 8], [], { va: noVA ? [] : [r1, r2], asym: () => k }),
    ],
  };
}

export const asymGen: Generator = {
  id: 'asym', block: 1, ex: [1, 2],
  title: tx('Asíntotas', 'Asímptotes'),
  desc: tx('Verticales (con límites laterales), horizontales y oblicuas de funciones racionales.', 'Verticals (amb límits laterals), horitzontals i obliqües de funcions racionals.'),
  gen: (rng, level) => (level === 1 ? asymL1(rng) : level === 2 ? asymL2(rng) : asymL3(rng)),
};

/* ======================= Monotonía y extremos ======================= */

function monoFields(inc: Interval[], dec: Interval[], max: [number, number] | null, maxT: string, min: [number, number] | null, minT: string): Field[] {
  return [
    { kind: 'interval', label: L.inc, want: inc, loose: true },
    { kind: 'interval', label: L.dec, want: dec, loose: true },
    pointField(L.max, max, maxT),
    pointField(L.min, min, minT),
  ];
}

function monoL1(rng: Rng): Problem {
  let p = rng.int(-3, 2), q = rng.int(p + 1, 3);
  while ((p + q) % 2 !== 0) { p = rng.int(-3, 2); q = rng.int(p + 1, 3); }
  const s = rng.sign(), D = rng.int(-5, 5);
  const cs = [s, (-3 * s * (p + q)) / 2, 3 * s * p * q, D];
  const f = (x: number) => ev(cs, x);
  const fp = [3 * s, -3 * s * (p + q), 3 * s * p * q];
  const fT = polyTex(cs);
  const P: [number, number] = [p, f(p)], Q: [number, number] = [q, f(q)];
  const out = ivs([-INF, p], [q, INF]), mid = ivs([p, q]);
  const [inc, dec, max, min] = s > 0 ? [out, mid, P, Q] : [mid, out, Q, P];
  return {
    statement: tx(`Estudia la monotonía y los extremos relativos de $f(x) = ${fT}$.`, `Estudia la monotonia i els extrems relatius de $f(x) = ${fT}$.`),
    fields: monoFields(inc, dec, max, ptTex(String(max[0]), String(max[1])), min, ptTex(String(min[0]), String(min[1]))),
    steps: [
      tx(`$f'(x) = ${polyTex(fp)} = ${s > 0 ? 3 : -3}(${xm(p)})(${xm(q)})$. Puntos críticos: $x = ${p}$ y $x = ${q}$.`, `$f'(x) = ${polyTex(fp)} = ${s > 0 ? 3 : -3}(${xm(p)})(${xm(q)})$. Punts crítics: $x = ${p}$ i $x = ${q}$.`),
      <SignTable crits={[{ v: p, tex: String(p) }, { v: q, tex: String(q) }]} rows={[{ tex: xm(p), f: (x) => x - p }, { tex: xm(q), f: (x) => x - q }]} result={{ tex: "f'(x)", f: (x) => ev(fp, x) }} />,
      tx(`Crece donde $f' > 0$ y decrece donde $f' < 0$. **Máximo** en $(${max[0]}, ${max[1]})$ (pasa de crecer a decrecer) y **mínimo** en $(${min[0]}, ${min[1]})$.`,
        `Creix on $f' > 0$ i decreix on $f' < 0$. **Màxim** a $(${max[0]}, ${max[1]})$ (passa de créixer a decréixer) i **mínim** a $(${min[0]}, ${min[1]})$.`),
      sketch(f, [p - 4, q + 4], [{ x: max[0], y: max[1], color: 'var(--c2)' }, { x: min[0], y: min[1], color: 'var(--c3)' }]),
    ],
  };
}

function monoL2(rng: Rng): Problem {
  const s = rng.int(1, 3), c = rng.int(-3, 3), m = rng.int(-3, 3);
  const num = [1, m - c, s * s - m * c];
  const f = (x: number) => ev(num, x) / (x - c);
  const fT = `\\dfrac{${polyTex(num)}}{${xm(c)}}`;
  const max: [number, number] = [c - s, c + m - 2 * s], min: [number, number] = [c + s, c + m + 2 * s];
  return {
    statement: tx(`Estudia la monotonía y los extremos relativos de $f(x) = ${fT}$.`, `Estudia la monotonia i els extrems relatius de $f(x) = ${fT}$.`),
    fields: monoFields(ivs([-INF, c - s], [c + s, INF]), ivs([c - s, c], [c, c + s]), max, ptTex(String(max[0]), String(max[1])), min, ptTex(String(min[0]), String(min[1]))),
    steps: [
      tx(`Dominio: $x \\neq ${c}$. Dividiendo, $f(x) = ${polyTex([1, m])} + \\dfrac{${s * s}}{${xm(c)}}$, así que $$f'(x) = 1 - \\frac{${s * s}}{(${xm(c)})^2} = \\frac{(${xm(c)})^2 - ${s * s}}{(${xm(c)})^2} = \\frac{(${xm(c - s)})(${xm(c + s)})}{(${xm(c)})^2}.$$`,
        `Domini: $x \\neq ${c}$. Dividint, $f(x) = ${polyTex([1, m])} + \\dfrac{${s * s}}{${xm(c)}}$, així que $$f'(x) = 1 - \\frac{${s * s}}{(${xm(c)})^2} = \\frac{(${xm(c)})^2 - ${s * s}}{(${xm(c)})^2} = \\frac{(${xm(c - s)})(${xm(c + s)})}{(${xm(c)})^2}.$$`),
      <SignTable crits={[{ v: c - s, tex: String(c - s) }, { v: c, tex: String(c) }, { v: c + s, tex: String(c + s) }]} rows={[{ tex: xm(c - s), f: (x) => x - c + s }, { tex: xm(c + s), f: (x) => x - c - s }, { tex: `(${xm(c)})^2`, f: (x) => (x - c) ** 2 }]}
        result={{ tex: "f'(x)", f: (x) => ((x - c + s) * (x - c - s)) / (x - c) ** 2 }} />,
      tx(`**Máximo** en $x = ${c - s}$: $f(${c - s}) = ${max[1]}$. **Mínimo** en $x = ${c + s}$: $f(${c + s}) = ${min[1]}$. (En $x = ${c}$ hay una asíntota vertical: no es extremo.)`,
        `**Màxim** a $x = ${c - s}$: $f(${c - s}) = ${max[1]}$. **Mínim** a $x = ${c + s}$: $f(${c + s}) = ${min[1]}$. (A $x = ${c}$ hi ha una asímptota vertical: no és extrem.)`),
      sketch(f, [c - 3 * s - 4, c + 3 * s + 4], [{ x: max[0], y: max[1], color: 'var(--c2)' }, { x: min[0], y: min[1], color: 'var(--c3)' }], { va: [c], asym: (x) => x + m }),
    ],
  };
}

function monoL3(rng: Rng): Problem {
  const kind = rng.pick(['exp+', 'exp-', 'x2e'] as const);
  if (kind === 'x2e') {
    const f = (x: number) => x * x * Math.exp(x);
    return {
      statement: tx('Estudia la monotonía y los extremos relativos de $f(x) = x^2 e^{x}$.', 'Estudia la monotonia i els extrems relatius de $f(x) = x^2 e^{x}$.'),
      fields: monoFields(ivs([-INF, -2], [0, INF]), ivs([-2, 0]), [-2, 4 * Math.exp(-2)], ptTex('-2', '4e^{-2}'), [0, 0], ptTex('0', '0')),
      steps: [
        tx(`$f'(x) = 2x e^x + x^2 e^x = x(x + 2)\\,e^x$. Como $e^x > 0$, el signo es el de $x(x + 2)$: puntos críticos $x = -2$ y $x = 0$.`, `$f'(x) = 2x e^x + x^2 e^x = x(x + 2)\\,e^x$. Com que $e^x > 0$, el signe és el de $x(x + 2)$: punts crítics $x = -2$ i $x = 0$.`),
        <SignTable crits={[{ v: -2, tex: '-2' }, { v: 0, tex: '0' }]} rows={[{ tex: 'x', f: (x) => x }, { tex: 'x+2', f: (x) => x + 2 }, { tex: 'e^x', f: Math.exp }]} result={{ tex: "f'(x)", f: (x) => x * (x + 2) * Math.exp(x) }} />,
        tx('**Máximo** $(-2, 4e^{-2})$, **mínimo** $(0, 0)$.', '**Màxim** $(-2, 4e^{-2})$, **mínim** $(0, 0)$.'),
        <Plot xr={[-6, 2]} yr={[-0.5, 2]} fns={[{ f, label: 'y = x²eˣ' }]} points={[{ x: -2, y: 4 * Math.exp(-2), color: 'var(--c2)' }, { x: 0, y: 0, color: 'var(--c3)' }]} />,
      ],
    };
  }
  const p = rng.int(-3, 3), k = kind === 'exp+' ? 1 : -1;
  const x0 = p - k; // f' = e^{kx}(1 + k(x - p))
  const fT = `(${xm(p)})\\,e^{${k === 1 ? 'x' : '-x'}}`;
  const f = (x: number) => (x - p) * Math.exp(k * x);
  const y0 = f(x0); // = -k e^{k x0}
  const yT = `${k === 1 ? '-' : ''}${eTex(k * x0)}`;
  const isMin = k === 1;
  return {
    statement: tx(`Estudia la monotonía y los extremos relativos de $f(x) = ${fT}$.`, `Estudia la monotonia i els extrems relatius de $f(x) = ${fT}$.`),
    fields: monoFields(isMin ? ivs([x0, INF]) : ivs([-INF, x0]), isMin ? ivs([-INF, x0]) : ivs([x0, INF]),
      isMin ? null : [x0, y0], ptTex(String(x0), yT), isMin ? [x0, y0] : null, ptTex(String(x0), yT)),
    steps: [
      tx(`Regla del producto: $f'(x) = e^{${k === 1 ? 'x' : '-x'}} ${k === 1 ? '+' : '-'} (${xm(p)})e^{${k === 1 ? 'x' : '-x'}} = ${k === 1 ? `(${xm(p - 1)})` : `(${polyTex([-1, p + 1])})`}\\,e^{${k === 1 ? 'x' : '-x'}}$. La exponencial es positiva: punto crítico $x = ${x0}$.`,
        `Regla del producte: $f'(x) = e^{${k === 1 ? 'x' : '-x'}} ${k === 1 ? '+' : '-'} (${xm(p)})e^{${k === 1 ? 'x' : '-x'}} = ${k === 1 ? `(${xm(p - 1)})` : `(${polyTex([-1, p + 1])})`}\\,e^{${k === 1 ? 'x' : '-x'}}$. L’exponencial és positiva: punt crític $x = ${x0}$.`),
      tx(isMin
        ? `$f' < 0$ si $x < ${x0}$ y $f' > 0$ si $x > ${x0}$: **mínimo** en $\\left(${x0}, f(${x0})\\right) = ${ptTex(String(x0), yT)}$. No hay máximo.`
        : `$f' > 0$ si $x < ${x0}$ y $f' < 0$ si $x > ${x0}$: **máximo** en $\\left(${x0}, f(${x0})\\right) = ${ptTex(String(x0), yT)}$. No hay mínimo.`,
      isMin
        ? `$f' < 0$ si $x < ${x0}$ i $f' > 0$ si $x > ${x0}$: **mínim** a $\\left(${x0}, f(${x0})\\right) = ${ptTex(String(x0), yT)}$. No hi ha màxim.`
        : `$f' > 0$ si $x < ${x0}$ i $f' < 0$ si $x > ${x0}$: **màxim** a $\\left(${x0}, f(${x0})\\right) = ${ptTex(String(x0), yT)}$. No hi ha mínim.`),
      <Plot xr={[x0 - 5, x0 + 5]} yr={[Math.min(-2, y0 - 1), Math.max(2, y0 + 1)]} fns={[{ f, label: 'y = f(x)' }]} points={[{ x: x0, y: y0, color: isMin ? 'var(--c3)' : 'var(--c2)' }]} />,
    ],
  };
}

export const monotGen: Generator = {
  id: 'monot', block: 1, ex: [1, 2, 3],
  title: tx('Monotonía y extremos', 'Monotonia i extrems'),
  desc: tx('Signo de $f\'$, intervalos de crecimiento y máximos / mínimos relativos.', 'Signe de $f\'$, intervals de creixement i màxims / mínims relatius.'),
  gen: (rng, level) => (level === 1 ? monoL1(rng) : level === 2 ? monoL2(rng) : monoL3(rng)),
};

/* ======================= Curvatura ======================= */

const INFL = tx('Abscisas de los puntos de **inflexión** (separadas por comas, ∅ si no hay):', 'Abscisses dels punts d’**inflexió** (separades per comes, ∅ si no n’hi ha):');
const curvFields = (convex: Interval[], concave: Interval[], infl: number[], inflT: string): Field[] => [
  { kind: 'interval', label: L.convex, want: convex, loose: true },
  { kind: 'interval', label: L.concave, want: concave, loose: true },
  { kind: 'list', label: INFL, want: infl, wantTex: inflT },
];

function curvL1(rng: Rng): Problem {
  const h = rng.int(-3, 3), s = rng.sign(), C = rng.int(-6, 6), D = rng.int(-5, 5);
  const cs = [s, -3 * s * h, C, D];
  const f = (x: number) => ev(cs, x);
  const fpp = [6 * s, -6 * s * h];
  const right = ivs([h, INF]), left = ivs([-INF, h]);
  return {
    statement: tx(`Estudia la curvatura de $f(x) = ${polyTex(cs)}$.`, `Estudia la curvatura de $f(x) = ${polyTex(cs)}$.`),
    fields: curvFields(s > 0 ? right : left, s > 0 ? left : right, [h], `x = ${h}`),
    steps: [
      tx(`$f'(x) = ${polyTex([3 * s, -6 * s * h, C])}$, $\\quad f''(x) = ${polyTex(fpp)} = ${6 * s}(${xm(h)})$.`, `$f'(x) = ${polyTex([3 * s, -6 * s * h, C])}$, $\\quad f''(x) = ${polyTex(fpp)} = ${6 * s}(${xm(h)})$.`),
      tx(`$f''$ cambia de signo en $x = ${h}$: **punto de inflexión** $(${h}, ${f(h)})$. ${s > 0 ? `Convexa ($f'' > 0$) para $x > ${h}$, cóncava para $x < ${h}$.` : `Cóncava ($f'' < 0$) para $x > ${h}$, convexa para $x < ${h}$.`}`,
        `$f''$ canvia de signe a $x = ${h}$: **punt d’inflexió** $(${h}, ${f(h)})$. ${s > 0 ? `Convexa ($f'' > 0$) per a $x > ${h}$, còncava per a $x < ${h}$.` : `Còncava ($f'' < 0$) per a $x > ${h}$, convexa per a $x < ${h}$.`}`),
      sketch(f, [h - 4, h + 4], [{ x: h, y: f(h), color: 'var(--c5)' }]),
    ],
  };
}

function curvL2(rng: Rng): Problem {
  const k = rng.int(1, 3), s = rng.sign(), C = rng.int(-4, 4), D = rng.int(-5, 5);
  const cs = [s, 0, -6 * s * k * k, C, D];
  const f = (x: number) => ev(cs, x);
  const out = ivs([-INF, -k], [k, INF]), mid = ivs([-k, k]);
  return {
    statement: tx(`Estudia la curvatura de $f(x) = ${polyTex(cs)}$.`, `Estudia la curvatura de $f(x) = ${polyTex(cs)}$.`),
    fields: curvFields(s > 0 ? out : mid, s > 0 ? mid : out, [-k, k], `x = \\pm ${k}`),
    steps: [
      tx(`$f'(x) = ${polyTex([4 * s, 0, -12 * s * k * k, C])}$, $\\quad f''(x) = ${polyTex([12 * s, 0, -12 * s * k * k])} = ${12 * s}(x - ${k})(x + ${k})$.`, `$f'(x) = ${polyTex([4 * s, 0, -12 * s * k * k, C])}$, $\\quad f''(x) = ${polyTex([12 * s, 0, -12 * s * k * k])} = ${12 * s}(x - ${k})(x + ${k})$.`),
      <SignTable crits={[{ v: -k, tex: String(-k) }, { v: k, tex: String(k) }]} rows={[{ tex: String(12 * s), f: () => s }, { tex: `x^2 - ${k * k}`, f: (x) => x * x - k * k }]} result={{ tex: "f''(x)", f: (x) => s * (x * x - k * k) }} />,
      tx(`Cambia de signo en $x = \\pm ${k}$: **dos puntos de inflexión**, $(-${k}, ${f(-k)})$ y $(${k}, ${f(k)})$.`, `Canvia de signe a $x = \\pm ${k}$: **dos punts d’inflexió**, $(-${k}, ${f(-k)})$ i $(${k}, ${f(k)})$.`),
      sketch(f, [-k - 3, k + 3], [{ x: -k, y: f(-k), color: 'var(--c5)' }, { x: k, y: f(k), color: 'var(--c5)' }]),
    ],
  };
}

function curvL3(rng: Rng): Problem {
  if (rng.bool()) {
    const k = rng.int(1, 3), c = rng.int(1, 6) * 3 * k * k;
    const A = 3 * k * k;
    const f = (x: number) => c / (x * x + A);
    return {
      statement: tx(`Estudia la curvatura de $f(x) = \\dfrac{${c}}{x^2 + ${A}}$.`, `Estudia la curvatura de $f(x) = \\dfrac{${c}}{x^2 + ${A}}$.`),
      fields: curvFields(ivs([-INF, -k], [k, INF]), ivs([-k, k]), [-k, k], `x = \\pm ${k}`),
      steps: [
        tx(`$f'(x) = \\dfrac{-${2 * c}x}{(x^2 + ${A})^2}$. Derivando otra vez (cociente) y simplificando un factor $(x^2 + ${A})$: $$f''(x) = \\frac{-${2 * c}(x^2 + ${A}) + ${2 * c}x \\cdot 2 \\cdot 2x}{(x^2 + ${A})^3} = \\frac{${6 * c}x^2 - ${2 * c * A}}{(x^2 + ${A})^3} = \\frac{${6 * c}(x^2 - ${k * k})}{(x^2 + ${A})^3}.$$`,
          `$f'(x) = \\dfrac{-${2 * c}x}{(x^2 + ${A})^2}$. Derivant un altre cop (quocient) i simplificant un factor $(x^2 + ${A})$: $$f''(x) = \\frac{-${2 * c}(x^2 + ${A}) + ${2 * c}x \\cdot 2 \\cdot 2x}{(x^2 + ${A})^3} = \\frac{${6 * c}x^2 - ${2 * c * A}}{(x^2 + ${A})^3} = \\frac{${6 * c}(x^2 - ${k * k})}{(x^2 + ${A})^3}.$$`),
        tx(`El denominador es positivo: $f'' > 0$ si $|x| > ${k}$ (convexa), $f'' < 0$ si $|x| < ${k}$ (cóncava). Inflexión en $x = \\pm ${k}$, con $f(\\pm ${k}) = ${ftex(F(c, 4 * k * k))}$.`,
          `El denominador és positiu: $f'' > 0$ si $|x| > ${k}$ (convexa), $f'' < 0$ si $|x| < ${k}$ (còncava). Inflexió a $x = \\pm ${k}$, amb $f(\\pm ${k}) = ${ftex(F(c, 4 * k * k))}$.`),
        <Plot xr={[-4 * k, 4 * k]} yr={[-0.5, (c / A) * 1.4]} fns={[{ f, label: 'y = f(x)' }]} points={[{ x: -k, y: f(-k), color: 'var(--c5)' }, { x: k, y: f(k), color: 'var(--c5)' }]} />,
      ],
    };
  }
  const p = rng.int(-3, 3), k = rng.sign();
  const xi = p - 2 * k; // f'' = e^{kx}(k²(x-p) + 2k) = e^{kx}(x - p + 2k) (k = ±1)
  const f = (x: number) => (x - p) * Math.exp(k * x);
  const eT = k === 1 ? 'x' : '-x';
  const right = ivs([xi, INF]), left = ivs([-INF, xi]);
  // k = 1: f'' = e^x (x - p + 2) → convexa a la derecha. k = -1: f'' = e^{-x}(x - p - 2) → también convexa a la derecha.
  return {
    statement: tx(`Estudia la curvatura de $f(x) = (${xm(p)})\\,e^{${eT}}$.`, `Estudia la curvatura de $f(x) = (${xm(p)})\\,e^{${eT}}$.`),
    fields: curvFields(right, left, [xi], `x = ${xi}`),
    steps: [
      tx(`$f'(x) = ${k === 1 ? `(${xm(p - 1)})` : `(${polyTex([-1, p + 1])})`}\\,e^{${eT}}$, $\\quad f''(x) = (${xm(xi)})\\,e^{${eT}}$ (derivando el producto otra vez).`,
        `$f'(x) = ${k === 1 ? `(${xm(p - 1)})` : `(${polyTex([-1, p + 1])})`}\\,e^{${eT}}$, $\\quad f''(x) = (${xm(xi)})\\,e^{${eT}}$ (derivant el producte un altre cop).`),
      tx(`La exponencial es positiva: $f'' > 0 \\iff x > ${xi}$. **Convexa** en $(${xi}, +\\infty)$, **cóncava** en $(-\\infty, ${xi})$, **inflexión** en $x = ${xi}$.`,
        `L’exponencial és positiva: $f'' > 0 \\iff x > ${xi}$. **Convexa** a $(${xi}, +\\infty)$, **còncava** a $(-\\infty, ${xi})$, **inflexió** a $x = ${xi}$.`),
      <Plot xr={[xi - 5, xi + 5]} yr={[-3, 3]} fns={[{ f, label: 'y = f(x)' }]} points={[{ x: xi, y: f(xi), color: 'var(--c5)' }]} />,
    ],
  };
}

export const curvGen: Generator = {
  id: 'curv', block: 1, ex: [1, 3],
  title: tx('Curvatura e inflexión', 'Curvatura i inflexió'),
  desc: tx('Signo de $f\'\'$: convexa $\\cup$, cóncava $\\cap$ y puntos de inflexión.', 'Signe de $f\'\'$: convexa $\\cup$, còncava $\\cap$ i punts d’inflexió.'),
  gen: (rng, level) => (level === 1 ? curvL1(rng) : level === 2 ? curvL2(rng) : curvL3(rng)),
};

/* ======================= Familias con parámetro ======================= */

const PYTH: Record<number, number> = { 3: 5, 4: 5, 6: 10, 8: 10, 5: 13 };

function famL12(rng: Rng, level: 1 | 2): Problem {
  const k = rng.pick(level === 1 ? [2, 3, 4, 5, 6, 8] : [1, 2, 3, 4]);
  const m = rng.int(1, 5);
  const numT = `x^2 + ${m}`;
  const denT = level === 1 ? `x^2 + 2ax + ${k * k}` : `x^2 + ax + ${k * k}`;
  const K = level === 1 ? k : 2 * k; // hay AV ⟺ |a| ≥ K
  // segundo apartado: un valor concreto de a
  const opts = [K, -K, ...(level === 1 && PYTH[k] ? [PYTH[k], -PYTH[k]] : [])];
  const a0 = rng.pick(opts);
  const B = level === 1 ? 2 * a0 : a0; // coeficiente de x
  const disc = B * B - 4 * k * k;
  const roots = disc === 0 ? [-B / 2] : [(-B - Math.sqrt(disc)) / 2, (-B + Math.sqrt(disc)) / 2];
  const den0 = polyTex([1, B, k * k]);
  const f = (x: number) => (x * x + m) / (x * x + B * x + k * k);
  return {
    statement: tx(`Sea $f_a(x) = \\dfrac{${numT}}{${denT}}$. ¿Para qué valores de $a$ tiene asíntotas verticales? ¿Cuáles son para $a = ${a0}$?`,
      `Sigui $f_a(x) = \\dfrac{${numT}}{${denT}}$. Per a quins valors de $a$ té asímptotes verticals? Quines són per a $a = ${a0}$?`),
    fields: [
      { kind: 'interval', label: tx('Valores de $a$ con asíntotas verticales:', 'Valors de $a$ amb asímptotes verticals:'), want: [iv(-INF, -K, false, true), iv(K, INF, true, false)] },
      { kind: 'list', label: tx(`Asíntotas verticales para $a = ${a0}$ (abscisas):`, `Asímptotes verticals per a $a = ${a0}$ (abscisses):`), want: roots, wantTex: roots.map((r) => `x = ${r}`).join(',\\ ') },
    ],
    steps: [
      tx(`El numerador $${numT} > 0$ no se anula: las asíntotas verticales son exactamente los ceros reales del denominador.`, `El numerador $${numT} > 0$ no s’anul·la: les asímptotes verticals són exactament els zeros reals del denominador.`),
      tx(`Discriminante de $${denT}$: $\\Delta = ${level === 1 ? `4a^2 - ${4 * k * k} = 4(a^2 - ${k * k})` : `a^2 - ${4 * k * k}`}$. Hay raíces reales $\\iff \\Delta \\geq 0 \\iff |a| \\geq ${K}$, es decir, $a \\in (-\\infty, -${K}] \\cup [${K}, +\\infty)$. (Con $|a| = ${K}$, una AV doble; con $|a| > ${K}$, dos.)`,
        `Discriminant de $${denT}$: $\\Delta = ${level === 1 ? `4a^2 - ${4 * k * k} = 4(a^2 - ${k * k})` : `a^2 - ${4 * k * k}`}$. Hi ha arrels reals $\\iff \\Delta \\geq 0 \\iff |a| \\geq ${K}$, és a dir, $a \\in (-\\infty, -${K}] \\cup [${K}, +\\infty)$. (Amb $|a| = ${K}$, una AV doble; amb $|a| > ${K}$, dues.)`),
      tx(`Para $a = ${a0}$: $${den0} = 0 \\iff x = ${roots.join(' \\text{ o } x = ')}$.`, `Per a $a = ${a0}$: $${den0} = 0 \\iff x = ${roots.join(' \\text{ o } x = ')}$.`),
      <Plot xr={[Math.min(...roots) - 6, Math.max(...roots) + 6]} yr={[-6, 8]} fns={[{ f, label: `a = ${a0}` }, { f: () => 1, dash: true, color: 'var(--muted)' }]} vlines={roots.map((x) => ({ x, color: 'var(--c2)' }))} />,
    ],
  };
}

function famL3(rng: Rng): Problem {
  const m = rng.int(1, 3), n = rng.int(1, 3);
  const T = F(m * m, n * n);
  const denT = `ax^2 + ${2 * m}x + ${n * n}`;
  return {
    statement: tx(`Sea $f_a(x) = \\dfrac{x^2 + 1}{${denT}}$. ¿Para qué valores de $a$ tiene $f_a$ alguna asíntota vertical?`, `Sigui $f_a(x) = \\dfrac{x^2 + 1}{${denT}}$. Per a quins valors de $a$ té $f_a$ alguna asímptota vertical?`),
    fields: [{ kind: 'interval', label: tx('Valores de $a$:', 'Valors de $a$:'), want: [iv(-INF, m * m / (n * n), false, true, undefined, ftex(T))] }],
    steps: [
      tx('El numerador $x^2 + 1$ no se anula nunca: hay AV $\\iff$ el denominador tiene alguna raíz real.', 'El numerador $x^2 + 1$ no s’anul·la mai: hi ha AV $\\iff$ el denominador té alguna arrel real.'),
      tx(`**Caso $a = 0$:** el denominador es $${2 * m}x + ${n * n}$, que se anula en $x = ${ftex(F(-n * n, 2 * m))}$: **sí** hay AV.`, `**Cas $a = 0$:** el denominador és $${2 * m}x + ${n * n}$, que s’anul·la a $x = ${ftex(F(-n * n, 2 * m))}$: **sí** que hi ha AV.`),
      tx(`**Caso $a \\neq 0$:** cuadrática con $\\Delta = ${4 * m * m} - ${4 * n * n}a$. Raíces reales $\\iff ${4 * m * m} - ${4 * n * n}a \\geq 0 \\iff a \\leq ${ftex(T)}$.`, `**Cas $a \\neq 0$:** quadràtica amb $\\Delta = ${4 * m * m} - ${4 * n * n}a$. Arrels reals $\\iff ${4 * m * m} - ${4 * n * n}a \\geq 0 \\iff a \\leq ${ftex(T)}$.`),
      tx(`Juntando los dos casos: $a \\in \\left(-\\infty, ${ftex(T)}\\right]$.`, `Ajuntant els dos casos: $a \\in \\left(-\\infty, ${ftex(T)}\\right]$.`),
    ],
  };
}

export const famVAGen: Generator = {
  id: 'famVA', block: 2, ex: [2, 3],
  title: tx('Asíntotas según el parámetro', 'Asímptotes segons el paràmetre'),
  desc: tx('Para qué valores de $a$ aparece una asíntota vertical en $f_a$ (discriminante).', 'Per a quins valors de $a$ apareix una asímptota vertical a $f_a$ (discriminant).'),
  gen: (rng, level) => (level === 3 ? famL3(rng) : famL12(rng, level)),
};
