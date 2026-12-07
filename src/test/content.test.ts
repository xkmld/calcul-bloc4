import { describe, it, expect } from 'vitest';
import { EXERCISES } from '../content/exercises';
import { GENERATORS } from '../content/generators';
import { checkField, type Field } from '../core/AnswerBox';
import { makeRng } from '../core/random';
import { setStr } from '../core/parse/intervals';
import { EX1_FUNCS } from '../content/exercises/block1';
import { f2, f3 } from '../content/exercises/block2';

/** Respuestas tal como las escribiría un alumno, por ejercicio/apartado/campo */
const STUDENT: Record<string, string[]> = {
  // ej. 1: AV, tipo (0 hor, 1 obl, 2 ninguna), [asíntota], crece, decrece, máx, mín, convexa, cóncava, inflexión
  '1a': ['x = -1', '1', 'y = x - 1', '(-inf,-4] U [2,inf)', '(-4,-1) U (-1,2)', '(-4,-8)', '(2, 4)', '(-1,inf)', '(-inf,-1)', '∅'],
  '1b': ['2', '1', 'x+2', '(-inf,-2) U (6,inf)', '(-2,2) U (2,6)', '(-2,-4)', '(6,12)', '(2,inf)', '(-inf,2)', 'no hay'],
  '1c': ['-1, 1', '0', '3', '(0,1) U (1,inf)', '(-inf,-1) U (-1,0)', '∅', '(0,5)', '(-1,1)', '(-inf,-1) U (1,inf)', '∅'],
  '1d': ['0', '2', '(-inf,-2) U (0,inf)', '[-2,0)', '(-2,-20)', '∅', '(48^(1/5), inf)', '(-inf,0) U (0, 48^(1/5))', '(48^(1/5), 0)'],
  '1e': ['∅', '2', '[0,16]', '∅', '(16,4)', '(0,-4)', '(8,16)', '(0,8)', '(8,0)'],
  '1f': ['x = 3', '0', '0', '(-inf,2)', '(2,3) U (3,inf)', '(2, -e^(-2))', '∅', '(3,inf)', '(-inf,3)', '∅'],
  '2a': ['1', '(-inf,-1] U [1,inf)', '-1, 1'],
  '2b': ['(-inf,-1) U (1,inf)', '(-1,2)', '(1,2/3)'],
  '2c': ['-1', '(1,1/2)', '∅'],
  '2d': ['-2-sqrt(3), -2+sqrt(3)', '(-1,-1)', '(1,1/3)'],
  '2e': ['2-sqrt(3), 2+sqrt(3)', '(1,-1)', '(-1,1/3)'],
  '3a': ['0', '0', '(-inf,0)', '(0,inf)'],
  '3b': ['-cbrt(2)', '(-inf,-cbrt(2)) U (-cbrt(2),1]', '[1,inf)', '(1,1)', '(cbrt(4), cbrt(4)/2)'],
  '3c': ['2^(1/3)', '(-inf,-1)', '(-1, 2^(1/3)) U (2^(1/3), inf)', '(-1,1)'],
  '4a': ['1/2'], '4b': ['1/4'], '4c': ['1'], '4d': ['0'], '4e': ['1'], '4f': ['0'], '4g': ['1/e'], '4h': ['0'], '4i': ['0.5'],
  '5a': ['1'], '5b': ['1'], '5c': ['1'], '5d': ['e^(-4/5)'], '5e': ['e^4'], '5f': ['e^(2/pi)'],
  '6': ['4/3', 'b = -2'],
};

const ex = (n: number) => EXERCISES.find((e) => e.n === n)!;
const field = (n: number, id: string, i: number) => ex(n).parts.find((p) => p.id === id)!.fields![i];

describe('ejercicios oficiales', () => {
  for (const e of EXERCISES) {
    for (const p of e.parts) {
      if (!p.fields) continue;
      const key = `${e.n}${p.id}`;
      it(`ej ${key}`, () => {
        const ans = STUDENT[key];
        expect(ans, 'falta respuesta de prueba ' + key).toBeDefined();
        expect(ans.length).toBe(p.fields!.length);
        p.fields!.forEach((f, i) => {
          const r = checkField(f, ans[i]);
          expect(r.ok, `${key} campo ${i}: "${ans[i]}"`).toBe(true);
        });
      });
    }
  }
  it('rechaza respuestas erróneas típicas', () => {
    expect(checkField(field(1, 'a', 4), '(-4,2)').ok).toBe(false);            // incluye la asíntota
    expect(checkField(field(1, 'a', 2), 'x + 1').ok).toBe(false);
    expect(checkField(field(1, 'a', 7), '(-inf,-1)').ok).toBe(false);         // convexa/cóncava al revés
    expect(checkField(field(1, 'c', 5), '(0,5)').ok).toBe(false);             // es mínimo, no máximo
    expect(checkField(field(1, 'd', 7), '(-inf, 48^(1/5))').ok).toBe(false);  // 0 no es del dominio
    expect(checkField(field(1, 'd', 1), '1').ok).toBe(false);                 // no hay oblicua
    expect(checkField(field(1, 'e', 4), '∅').ok).toBe(false);
    expect(checkField(field(2, 'a', 1), '(-inf,-1) U (1,inf)').ok).toBe(false); // |a| = 1 también tiene AV
    expect(checkField(field(2, 'd', 0), '-2+sqrt(3)').ok).toBe(false);
    expect(checkField(field(3, 'b', 4), '(0,0)').ok).toBe(false);             // x = 0 no es inflexión
    expect(checkField(field(4, 'f', 0), 'inf').ok).toBe(false);               // trampa: no es indeterminación
    expect(checkField(field(4, 'g', 0), 'e').ok).toBe(false);
    expect(checkField(field(5, 'd', 0), 'e^(4/5)').ok).toBe(false);
    expect(checkField(field(6, '', 0), '-4/3').ok).toBe(false);
  });
});

/* ---------- verificación numérica independiente de las soluciones ---------- */

const close = (a: number, b: number, tol = 1e-4) => expect(Math.abs(a - b), `${a} vs ${b}`).toBeLessThan(tol * Math.max(1, Math.abs(b)));
const d1 = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const d2 = (f: (x: number) => number, x: number, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
/** puntos de muestra que no caen en los puntos especiales */
const SAMPLES = [-7.3, -4.6, -3.1, -2.4, -1.7, -0.6, -0.3, 0.4, 0.9, 1.3, 2.2, 2.7, 3.6, 4.4, 5.9, 7.1, 9.4, 12.7, 15.2];

describe('verificación numérica: ejercicio 1', () => {
  const { a, b, c, d, e, f } = EX1_FUNCS;
  const checkDerivs = (fn: (x: number) => number, fp: (x: number) => number, fpp: (x: number) => number, ok: (x: number) => boolean) => {
    for (const x of SAMPLES.filter(ok)) { close(d1(fn, x), fp(x), 1e-4); close(d2(fn, x), fpp(x), 1e-2); }
  };
  it('(a)', () => {
    checkDerivs(a, (x) => ((x + 4) * (x - 2)) / (x + 1) ** 2, (x) => 18 / (x + 1) ** 3, (x) => Math.abs(x + 1) > 0.2);
    expect(a(-4)).toBe(-8); expect(a(2)).toBe(4);
    close(a(1e6) - (1e6 - 1), 0, 1e-4); close(a(-1e6) - (-1e6 - 1), 0, 1e-4);
  });
  it('(b)', () => {
    checkDerivs(b, (x) => ((x - 6) * (x + 2)) / (x - 2) ** 2, (x) => 32 / (x - 2) ** 3, (x) => Math.abs(x - 2) > 0.2);
    expect(b(-2)).toBe(-4); expect(b(6)).toBe(12); close(b(1e6) - (1e6 + 2), 0, 1e-4);
  });
  it('(c)', () => {
    checkDerivs(c, (x) => (4 * x) / (1 - x * x) ** 2, (x) => (4 * (1 + 3 * x * x)) / (1 - x * x) ** 3, (x) => Math.abs(Math.abs(x) - 1) > 0.2);
    expect(c(0)).toBe(5); close(c(1e4), 3, 1e-6);
    expect(c(1 - 1e-6)).toBeGreaterThan(1e5); expect(c(1 + 1e-6)).toBeLessThan(-1e5);
    expect(c(-1 - 1e-6)).toBeLessThan(-1e5); expect(c(-1 + 1e-6)).toBeGreaterThan(1e5);
  });
  it('(d)', () => {
    checkDerivs(d, (x) => (3 * (x ** 5 + 32)) / x ** 3, (x) => (6 * (x ** 5 - 48)) / x ** 4, (x) => Math.abs(x) > 0.2);
    expect(d(-2)).toBe(-20); close(d(Math.pow(48, 0.2)), 0, 1e-9);
    expect(d2(d, 2.0)).toBeLessThan(0); expect(d2(d, 2.4)).toBeGreaterThan(0);
  });
  it('(e)', () => {
    const fp = (x: number) => 1 / (2 * Math.sqrt(x)) + 1 / (2 * Math.sqrt(16 - x));
    const fpp = (x: number) => 0.25 * ((16 - x) ** -1.5 - x ** -1.5);
    checkDerivs(e, fp, fpp, (x) => x > 0.3 && x < 15.7);
    expect(e(0)).toBe(-4); expect(e(16)).toBe(4); expect(e(8)).toBe(0);
    expect(Number.isNaN(e(-0.1))).toBe(true); expect(Number.isNaN(e(16.1))).toBe(true);
  });
  it('(f)', () => {
    checkDerivs(f, (x) => (-Math.exp(-x) * (x - 2)) / (x - 3) ** 2, (x) => (Math.exp(-x) * (x * x - 4 * x + 5)) / (x - 3) ** 3, (x) => Math.abs(x - 3) > 0.3 && x > -5);
    close(f(2), -Math.exp(-2), 1e-12);
    expect(Math.abs(f(40))).toBeLessThan(1e-15); expect(f(-40)).toBeLessThan(-1e14);
  });
});

describe('verificación numérica: familias (2, 3)', () => {
  it('ej. 2: derivadas y extremos', () => {
    for (const a of [-2.5, -2, -0.5, 0.5, 1.5, 2, 3]) {
      const f = f2(a), D = (x: number) => x * x + 2 * a * x + 1;
      for (const x of SAMPLES.filter((x) => Math.abs(D(x)) > 0.3)) {
        close(d1(f, x), (2 * a * (x * x - 1)) / D(x) ** 2, 1e-4);
        close(d2(f, x), (4 * a * (-(x ** 3) + 3 * x + 2 * a)) / D(x) ** 3, 1e-2);
      }
      if (Math.abs(a) !== 1) { close(f(1), 1 / (1 + a), 1e-12); close(f(-1), 1 / (1 - a), 1e-12); }
      close(f(0), 1, 1e-12);
    }
    expect(f2(0)(3.7)).toBe(1);
    // a = 2: AV en -2 ± √3, máx (-1,-1) entre ellas, mín (1, 1/3)
    for (const r of [-2 - Math.sqrt(3), -2 + Math.sqrt(3)]) close(r * r + 4 * r + 1, 0, 1e-12);
    expect(f2(2)(-1)).toBe(-1); close(f2(2)(1), 1 / 3, 1e-12);
    close(f2(-2)(1), -1, 1e-12); close(f2(-2)(-1), 1 / 3, 1e-12);
    // simetría f_{-a}(x) = f_a(-x)
    for (const x of [0.3, 1.7, 4.2]) close(f2(-2)(x), f2(2)(-x), 1e-12);
    // a = 1: AV doble con +∞ por los dos lados
    expect(f2(1)(-1 - 1e-5)).toBeGreaterThan(1e8); expect(f2(1)(-1 + 1e-5)).toBeGreaterThan(1e8);
  });
  it('ej. 3: derivadas, extremo e inflexión', () => {
    for (const a of [-5, -2, -0.5, 0.5, 2, 6]) {
      const f = f3(a), c = -Math.cbrt(a);
      for (const x of SAMPLES.filter((x) => Math.abs(x - c) > 0.3)) {
        close(d1(f, x), (3 * (a - 2 * x ** 3)) / (x ** 3 + a) ** 2, 1e-4);
        close(d2(f, x), (18 * x * x * (x ** 3 - 2 * a)) / (x ** 3 + a) ** 3, 1e-2);
      }
      const x0 = Math.cbrt(a / 2); close(f(x0), 1 / (x0 * x0), 1e-12);
      const xi = Math.cbrt(2 * a); close(f(xi), xi / a, 1e-12);
    }
    close(f3(2)(1), 1, 1e-12); close(f3(-2)(-1), 1, 1e-12);
    // a = 2: convexa / cóncava según el apartado
    const f = f3(2);
    expect(d2(f, -3)).toBeGreaterThan(0); expect(d2(f, 0.5)).toBeLessThan(0); expect(d2(f, 1.4)).toBeLessThan(0); expect(d2(f, 3)).toBeGreaterThan(0);
    expect(f(-Math.cbrt(2) - 1e-6)).toBeGreaterThan(1e4); expect(f(-Math.cbrt(2) + 1e-6)).toBeLessThan(-1e4);
  });
});

describe('verificación numérica: límites (4, 5, 6)', () => {
  it('ej. 4', () => {
    close(1 / Math.log(1 + 1e-4) - 1 / 1e-4, 0.5, 1e-3); close(1 / Math.log(1 - 1e-4) - 1 / -1e-4, 0.5, 1e-3);
    close(1e-6 / Math.atan(4e-6), 0.25);
    close(1e6 * Math.exp(1e-6) - 1e6, 1, 1e-5);
    expect(Math.sqrt(1e10) * Math.sin(1e-10)).toBeLessThan(1e-4);
    close(Math.pow(Math.tan(2e-8), 1e-8), 1, 1e-5);
    close((1 - Math.exp(-2e-9)) * Math.cos(1e-9), 0, 1e-8);
    close(Math.pow(1e7 / (1 + 1e7), 1e7), Math.exp(-1), 1e-6);
    close(Math.tan(Math.PI / 2 - 1e-6) * Math.cos(Math.PI / 2 - 1e-6) ** 2, 0, 1e-5);
    close((1 - Math.cos(1e-4)) / (1e-4 * Math.tan(1e-4)), 0.5, 1e-6);
  });
  it('ej. 5', () => {
    close(Math.pow(1e-9, 2e-9), 1, 1e-6);
    close(Math.pow(1e12, 1e-12), 1, 1e-9);
    close(Math.pow(1e-9, Math.sin(1e-9)), 1, 1e-6);
    close(Math.pow((1 + 5e7) / (3 + 5e7), 2e7 - 1), Math.exp(-0.8), 1e-6);
    close(Math.pow(1 + Math.sin(4e-7), 1 / Math.tan(1e-7)), Math.exp(4), 1e-5);
    for (const x of [1 - 1e-6, 1 + 1e-6]) close(Math.pow(2 - x, Math.tan((Math.PI / 2) * x)), Math.exp(2 / Math.PI), 1e-5);
  });
  it('ej. 6', () => {
    const g = (x: number, a: number, b: number) => Math.sin(2 * x) / x ** 3 + a + b / (x * x);
    for (const x of [1e-2, -1e-2]) close(g(x, 4 / 3, -2), 0, 1e-3);
    expect(Math.abs(g(1e-3, 1, -2))).toBeGreaterThan(0.3);
    expect(Math.abs(g(1e-3, 4 / 3, -1.9))).toBeGreaterThan(1e4);
  });
});

/** Las fórmulas cerradas que usan los generadores, comprobadas numéricamente */
describe('verificación numérica: fórmulas de los generadores', () => {
  it('L’Hôpital y potencias', () => {
    for (const a of [-3, -1, 2, 5]) for (const b of [-2, 1, 3]) {
      const x = 1e-6;
      close(Math.sin(a * x) / (b * x), a / b); close((Math.exp(a * x) - 1) / (b * x), a / b);
      close(Math.log(1 + a * x) / (b * x), a / b); close(Math.tan(a * x) / Math.sin(b * x), a / b); close(Math.atan(a * x) / (b * x), a / b);
      const y = 1e-3;
      close((1 - Math.cos(a * y)) / (b * y * y), (a * a) / (2 * b), 1e-3);
      close((Math.exp(a * y) - 1 - a * y) / (b * y * y), (a * a) / (2 * b), 1e-2);
      close(Math.pow(1 + a / 1e8, b * 1e8), Math.exp(a * b), 1e-5);
      close(Math.pow(1 + a * 1e-8, b / 1e-8), Math.exp(a * b), 1e-5);
      close(Math.pow(1 + Math.sin(a * 1e-8), b / 1e-8), Math.exp(a * b), 1e-5);
      close(Math.pow(Math.cos(a * 1e-4), b / 1e-8), Math.exp((-a * a * b) / 2), 1e-3);
      if (b > 0) close(Math.pow(1 + Math.sin(a * 1e-7), 1 / Math.tan(b * 1e-7)), Math.exp(a / b), 1e-5);
      for (const c of [-2, 1]) close(Math.pow(Math.exp(a * 1e-8) + b * 1e-8, c / 1e-8), Math.exp(c * (a + b)), 1e-5);
      close(1e8 * (Math.exp(a / 1e8) - 1), a, 1e-6); close(1e8 * Math.sin(a / 1e8), a, 1e-6);
      close(1 / (a * y) - 1 / (Math.exp(a * y) - 1), 0.5, 1e-2);
    }
    for (const k of [1, 2, 3, 4]) {
      close(k / Math.log(1 + 1e-5) - k / 1e-5, k / 2, 1e-3);
      close(Math.pow(1e-12, k / Math.log(1e-12)), Math.exp(k), 1e-9);
      close(Math.pow(k + 1 - k * (1 - 1e-7), Math.tan((Math.PI / 2) * (1 - 1e-7))), Math.exp((2 * k) / Math.PI), 1e-5);
    }
  });
  it('parámetros', () => {
    for (const k of [-4, -1, 2, 3]) {
      const x = 1e-2;
      close((Math.exp(k * 1e-7) - 1) / 1e-7, k, 1e-5);
      close((Math.sin(k * x) - k * x) / x ** 3, -(k ** 3) / 6, 1e-2);
      close((Math.cos(k * x) - 1) / (x * x), -(k * k) / 2, 1e-2);
      close(Math.sin(k * x) / x ** 3 + k ** 3 / 6 - k / (x * x), 0, 1e-2 * Math.max(1, k ** 5));
      close((Math.exp(k * x) - 1) / (x * x) - (k * k) / 2 - k / x, 0, 0.2 * Math.max(1, Math.abs(k) ** 3));
    }
  });
  it('estudio de funciones', () => {
    // x + m + s²/(x - c): extremos en c ± s con valores c + m ∓ 2s
    for (const [s, c, m] of [[1, 0, 0], [2, -3, 1], [3, 2, -2]]) {
      const f = (x: number) => (x * x + (m - c) * x + (s * s - m * c)) / (x - c);
      close(f(c - s), c + m - 2 * s, 1e-12); close(f(c + s), c + m + 2 * s, 1e-12);
      close(d1(f, c - s), 0, 1e-6); close(d1(f, c + s), 0, 1e-6);
    }
    // (x - p)e^{kx}: crítico en p - k, inflexión en p - 2k
    for (const p of [-2, 0, 3]) for (const k of [1, -1]) {
      const f = (x: number) => (x - p) * Math.exp(k * x);
      close(d1(f, p - k), 0, 1e-5); close(d2(f, p - 2 * k), 0, 1e-3);
      close(f(p - k), -k * Math.exp(k * (p - k)), 1e-12);
    }
    // c/(x² + 3k²): inflexión en ±k
    for (const k of [1, 2, 3]) { const f = (x: number) => 6 / (x * x + 3 * k * k); close(d2(f, k), 0, 1e-3); close(f(k), 6 / (4 * k * k), 1e-12); }
    const g = (x: number) => x * x * Math.exp(x); close(d1(g, -2), 0, 1e-6); close(g(-2), 4 * Math.exp(-2), 1e-12);
  });
});

function studentString(f: Field): string | null {
  switch (f.kind) {
    case 'interval': { const s = setStr(f.want); return /\d\.\d/.test(s) ? null : s; }
    case 'number': return f.want.toPrecision(17);
    case 'list': return f.want.length ? f.want.map((w) => w.toPrecision(17)).join(', ') : '∅';
    case 'limit': return f.want === null ? 'no existe' : f.want === Infinity ? 'inf' : f.want === -Infinity ? '-inf' : f.want.toPrecision(17);
    case 'point': return f.want === null ? '∅' : `(${f.want[0].toPrecision(17)}, ${f.want[1].toPrecision(17)})`;
    case 'choice': return String(f.want);
    case 'expr': return null;
  }
}

describe('generadores', () => {
  for (const g of GENERATORS) {
    for (const level of [1, 2, 3] as const) {
      it(`${g.id} nivel ${level}`, () => {
        for (let seed = 1; seed <= 400; seed++) {
          const p = g.gen(makeRng(seed * 7919 + level), level);
          expect(p.fields.length).toBeGreaterThan(0);
          expect(p.steps.length).toBeGreaterThan(0);
          for (const f of p.fields) {
            if (f.kind === 'number') expect(isFinite(f.want), `${g.id} L${level} seed ${seed}`).toBe(true);
            if (f.kind === 'limit' && f.want !== null) expect(Number.isNaN(f.want)).toBe(false);
            if (f.kind === 'point' && f.want) expect(f.want.every(isFinite), `${g.id} L${level} seed ${seed}`).toBe(true);
            if (f.kind === 'list') expect(f.want.every(isFinite), `${g.id} L${level} seed ${seed}`).toBe(true);
            if (f.kind === 'expr') {
              expect(f.domain.length).toBeGreaterThan(0);
              expect(isFinite(f.want(1.3))).toBe(true);
            }
            const s = studentString(f);
            if (s !== null) expect(checkField(f, s).ok, `${g.id} L${level} seed ${seed}: ${s}`).toBe(true);
          }
          // los textos no deben contener restos de plantillas mal formadas
          const txt = JSON.stringify([p.statement, p.steps.filter((s) => s && typeof s === 'object' && 'es' in (s as object)), p.fields.map((f) => ('wantTex' in f ? f.wantTex : ''))]);
          expect(txt, `${g.id} L${level} seed ${seed}`).not.toMatch(/undefined|NaN|\+ -|- -|\+ \+/);
        }
      });
    }
  }
});

describe('generadores: detalles', () => {
  it('monotonía: máximo y mínimo distintos y coherentes', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2] as const) {
        const p = GENERATORS.find((g) => g.id === 'monot')!.gen(makeRng(seed), level);
        const [, , mx, mn] = p.fields as Extract<Field, { kind: 'point' }>[];
        expect(mx.want && mn.want).toBeTruthy();
        if (level === 2) expect(mx.want![1]).toBeLessThan(mn.want![1]); // forma x + m + s²/(x-c)
      }
    }
  });
});
