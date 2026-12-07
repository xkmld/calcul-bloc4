import { useState } from 'react';
import { Plot } from '../core/Plot';
import { Md, Tex } from '../core/Tex';
import { useT } from '../i18n/lang';

const fmt = (v: number, d = 4) => {
  if (!isFinite(v)) return Number.isNaN(v) ? '∄' : v > 0 ? '+∞' : '−∞';
  if (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-4 && v !== 0)) return v.toExponential(2).replace('-', '−');
  return (+v.toFixed(d)).toString().replace('-', '−');
};

/** Tabla de valores acercándonos a x = a por la izquierda y por la derecha */
export function ApproachTable({ f, a, fTex, hs = [0.1, 0.01, 0.001, 0.0001] }: { f: (x: number) => number; a: number; fTex: string; hs?: number[] }) {
  const { lang } = useT();
  const ev = (x: number) => { try { return f(x); } catch { return NaN; } };
  return (
    <div className="widget">
      <div className="small muted">{lang === 'es' ? 'Valores de' : 'Valors de'} <Tex tex={fTex} /> {lang === 'es' ? 'cerca de' : 'a prop de'} <Tex tex={`x = ${fmt(a)}`} />:</div>
      <div className="signtable-wrap">
        <table className="signtable">
          <thead><tr><th><Tex tex="x" /></th>{hs.map((h) => <th key={h}>{fmt(a - h, 6)}</th>)}<th className="pt">→</th>{[...hs].reverse().map((h) => <th key={h}>{fmt(a + h, 6)}</th>)}</tr></thead>
          <tbody><tr><th><Tex tex="f(x)" /></th>{hs.map((h) => <td key={h}>{fmt(ev(a - h))}</td>)}<td className="pt">?</td>{[...hs].reverse().map((h) => <td key={h}>{fmt(ev(a + h))}</td>)}</tr></tbody>
        </table>
      </div>
    </div>
  );
}

/** Ej. 2: f_a(x) = (x² + 1)/(x² + 2ax + 1) con slider */
export function Ex2Widget() {
  const { lang } = useT();
  const es = lang === 'es';
  const [a, setA] = useState(2);
  const f = (x: number) => (x * x + 1) / (x * x + 2 * a * x + 1);
  const disc = a * a - 1;
  const vas = disc > 1e-12 ? [-a - Math.sqrt(disc), -a + Math.sqrt(disc)] : Math.abs(disc) <= 1e-12 ? [-a] : [];
  const pts = a === 0 ? [] : [-1, 1].filter((x) => Math.abs(x * x + 2 * a * x + 1) > 1e-9).map((x) => ({ x, y: f(x), color: (a > 0) === (x < 0) ? 'var(--c2)' : 'var(--c3)' }));
  const kind = a === 0 ? (es ? 'constante $f_0 \\equiv 1$' : 'constant $f_0 \\equiv 1$')
    : Math.abs(a) < 1 ? (es ? 'sin asíntotas verticales' : 'sense asímptotes verticals')
    : Math.abs(a) === 1 ? (es ? 'una asíntota vertical (doble)' : 'una asímptota vertical (doble)')
    : (es ? 'dos asíntotas verticales' : 'dues asímptotes verticals');
  return (
    <div className="widget">
      <div className="row gap wrap center">
        <Tex tex="a =" />
        <input type="range" min={-3} max={3} step={0.25} value={a} onChange={(e) => setA(+e.target.value)} className="slider" />
        <b>{a.toFixed(2)}</b>
        <span className="small">→ <Md t={{ es: kind, ca: kind }} /></span>
      </div>
      <Plot xr={[-8, 8]} yr={[-4, 6]}
        fns={[{ f, label: 'y = fₐ(x)' }, { f: () => 1, dash: true, color: 'var(--muted)', label: 'y = 1' }]}
        vlines={vas.map((x) => ({ x, color: 'var(--c2)' }))} points={pts} />
      <p className="small muted">{es
        ? 'Verde: mínimo; naranja: máximo. Los extremos están siempre en x = ±1 y la gráfica pasa siempre por (0, 1). Fíjate en qué pasa al cruzar a = ±1 y en la simetría entre a y −a.'
        : 'Verd: mínim; taronja: màxim. Els extrems són sempre a x = ±1 i la gràfica passa sempre per (0, 1). Fixa’t en què passa en creuar a = ±1 i en la simetria entre a i −a.'}</p>
    </div>
  );
}

/** Ej. 3: f_a(x) = 3x/(x³ + a) con slider */
export function Ex3Widget() {
  const { lang } = useT();
  const es = lang === 'es';
  const [a, setA] = useState(2);
  const f = (x: number) => (a === 0 && x === 0 ? NaN : (3 * x) / (x ** 3 + a));
  const c = -Math.cbrt(a), x0 = Math.cbrt(a / 2), xi = Math.cbrt(2 * a);
  const pts = a === 0 ? [] : [{ x: x0, y: 1 / (x0 * x0), color: 'var(--c2)', label: es ? 'máx' : 'màx' }, { x: xi, y: xi / a, color: 'var(--c5)' }];
  return (
    <div className="widget">
      <div className="row gap wrap center">
        <Tex tex="a =" />
        <input type="range" min={-8} max={8} step={0.5} value={a} onChange={(e) => setA(+e.target.value)} className="slider" />
        <b>{a.toFixed(1)}</b>
        <span className="small">{a === 0 ? <Tex tex="f_0(x) = \tfrac{3}{x^2}" /> : <Tex tex={`x = -\\sqrt[3]{a} \\approx ${(c).toFixed(3)}`} />}</span>
      </div>
      <Plot xr={[-5, 5]} yr={[-4, 5]} fns={[{ f, label: 'y = fₐ(x)' }]} vlines={[{ x: a === 0 ? 0 : c, color: 'var(--c2)' }]} points={pts} />
      <p className="small muted">{es
        ? 'Naranja: máximo en x = ∛(a/2); morado: punto de inflexión en x = ∛(2a). La recta y = 0 es asíntota horizontal para todo a.'
        : 'Taronja: màxim a x = ∛(a/2); morat: punt d’inflexió a x = ∛(2a). La recta y = 0 és asímptota horitzontal per a tot a.'}</p>
    </div>
  );
}
