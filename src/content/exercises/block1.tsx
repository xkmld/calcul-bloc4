import { tx, type Tx } from '../../i18n/lang';
import type { Exercise, Part } from '../types';
import type { Field } from '../../core/AnswerBox';
import type { Step } from '../../core/StepReveal';
import { ASYM_OPTS, I, L, S } from '../shared';
import { Plot, type PlotFn, type PlotPoint } from '../../core/Plot';
import { SignTable } from '../../core/SignTable';
import { iv, type Interval } from '../../core/parse/intervals';

const r = String.raw;
const same = (s: string): Tx => tx(s, s);

type Pt = { p: [number, number]; tex: string } | null;
type Spec = {
  id: string;
  fTex: string;
  va: number[]; vaTex: string;
  /** 0 = horizontal, 1 = oblicua, 2 = ninguna */
  asymKind: 0 | 1 | 2;
  asym?: { f: (x: number) => number; tex: string };
  inc: Interval[]; dec: Interval[];
  max: Pt; min: Pt; infl: Pt;
  convex: Interval[]; concave: Interval[];
  maxLabel?: Tx; minLabel?: Tx;
  steps: Step[];
};

/** Campos del estudio completo (siempre los mismos, en el mismo orden) */
function fieldsOf(s: Spec): Field[] {
  const pt = (label: Tx, x: Pt): Field => ({ kind: 'point', label, want: x ? x.p : null, wantTex: x ? x.tex : '\\varnothing' });
  return [
    { kind: 'list', label: L.va, want: s.va, wantTex: s.vaTex },
    { kind: 'choice', label: L.asymKind, options: ASYM_OPTS, want: s.asymKind },
    ...(s.asym ? [{ kind: 'expr', label: L.asym, prefixTex: 'y =', want: s.asym.f, domain: [{ a: -5, b: 5 }], wantTex: s.asym.tex } as Field] : []),
    { kind: 'interval', label: L.inc, want: s.inc, loose: true },
    { kind: 'interval', label: L.dec, want: s.dec, loose: true },
    pt(s.maxLabel ?? L.max, s.max),
    pt(s.minLabel ?? L.min, s.min),
    { kind: 'interval', label: L.convex, want: s.convex, loose: true },
    { kind: 'interval', label: L.concave, want: s.concave, loose: true },
    pt(L.infl, s.infl),
  ];
}

const part = (s: Spec): Part => ({ id: s.id, statement: same(`$f(x) = ${s.fTex}$`), fields: fieldsOf(s), steps: s.steps });

/** Gráfica final: función + asíntotas + puntos notables */
function Sketch({ f, xr, yr, va = [], asym, pts = [], domain }: {
  f: (x: number) => number; xr: [number, number]; yr: [number, number]; va?: number[];
  asym?: { f: (x: number) => number; label: string }; pts?: PlotPoint[]; domain?: [number, number];
}) {
  const fns: PlotFn[] = [{ f, label: 'y = f(x)', domain }];
  if (asym) fns.push({ f: asym.f, dash: true, color: 'var(--muted)', label: asym.label, width: 1.8 });
  return <Plot xr={xr} yr={yr} fns={fns} vlines={va.map((x) => ({ x, color: 'var(--c2)', label: `x = ${String(+x.toFixed(3)).replace('-', '−')}` }))} points={pts} />;
}
const MAX = 'var(--c2)', MIN = 'var(--c3)', INF = 'var(--c5)';

const RESUMEN = (es: string, ca: string) => tx(`**Gráfica.** ${es}`, `**Gràfica.** ${ca}`);

/* ---------------- (a) ---------------- */
const fa = (x: number) => (x * x + 8) / (x + 1);
const a: Spec = {
  id: 'a', fTex: r`\dfrac{x^2 + 8}{x + 1}`,
  va: [-1], vaTex: 'x = -1',
  asymKind: 1, asym: { f: (x) => x - 1, tex: 'x - 1' },
  inc: I('(-inf,-4) U (2,inf)'), dec: I('(-4,-1) U (-1,2)'),
  max: { p: [-4, -8], tex: '(-4,\\,-8)' }, min: { p: [2, 4], tex: '(2,\\,4)' }, infl: null,
  convex: I('(-1,inf)'), concave: I('(-inf,-1)'),
  steps: [
    tx(r`**Dominio:** $x + 1 \neq 0$, así que $\mathrm{Dom} f = \mathbb{R} \setminus \{-1\}$. **Cortes:** $f(0) = 8$; el numerador $x^2 + 8 > 0$ no se anula, así que no corta el eje $X$.`,
      r`**Domini:** $x + 1 \neq 0$, així que $\mathrm{Dom} f = \mathbb{R} \setminus \{-1\}$. **Talls:** $f(0) = 8$; el numerador $x^2 + 8 > 0$ no s’anul·la, així que no talla l’eix $X$.`),
    tx(r`**Asíntota vertical** en $x = -1$ (el denominador se anula y el numerador vale $9 \neq 0$): $$\lim_{x \to -1^-} \frac{x^2 + 8}{x + 1} = \frac{9}{0^-} = -\infty, \qquad \lim_{x \to -1^+} \frac{x^2 + 8}{x + 1} = \frac{9}{0^+} = +\infty.$$`,
      r`**Asímptota vertical** a $x = -1$ (el denominador s’anul·la i el numerador val $9 \neq 0$): $$\lim_{x \to -1^-} \frac{x^2 + 8}{x + 1} = \frac{9}{0^-} = -\infty, \qquad \lim_{x \to -1^+} \frac{x^2 + 8}{x + 1} = \frac{9}{0^+} = +\infty.$$`),
    tx(r`El grado del numerador es **uno más** que el del denominador: no hay horizontal ($f \to \pm\infty$) pero sí **oblicua**. Dividiendo: $x^2 + 8 = (x + 1)(x - 1) + 9$, así que $$f(x) = x - 1 + \frac{9}{x + 1}.$$ Como $\frac{9}{x+1} \to 0$ cuando $x \to \pm\infty$, la asíntota oblicua es $y = x - 1$ (por encima de ella si $x > -1$, por debajo si $x < -1$).`,
      r`El grau del numerador és **un més** que el del denominador: no hi ha horitzontal ($f \to \pm\infty$) però sí **obliqua**. Dividint: $x^2 + 8 = (x + 1)(x - 1) + 9$, així que $$f(x) = x - 1 + \frac{9}{x + 1}.$$ Com que $\frac{9}{x+1} \to 0$ quan $x \to \pm\infty$, l’asímptota obliqua és $y = x - 1$ (per sobre si $x > -1$, per sota si $x < -1$).`),
    tx(r`**Derivada** (más cómodo con la forma dividida): $$f'(x) = 1 - \frac{9}{(x + 1)^2} = \frac{(x + 1)^2 - 9}{(x + 1)^2} = \frac{(x + 4)(x - 2)}{(x + 1)^2}.$$ Puntos críticos: $x = -4$ y $x = 2$.`,
      r`**Derivada** (més còmode amb la forma dividida): $$f'(x) = 1 - \frac{9}{(x + 1)^2} = \frac{(x + 1)^2 - 9}{(x + 1)^2} = \frac{(x + 4)(x - 2)}{(x + 1)^2}.$$ Punts crítics: $x = -4$ i $x = 2$.`),
    S(tx(r`Signo de $f'$ (el denominador es un cuadrado, siempre $\geq 0$):`, r`Signe de $f'$ (el denominador és un quadrat, sempre $\geq 0$):`),
      <SignTable crits={[{ v: -4, tex: '-4' }, { v: -1, tex: '-1' }, { v: 2, tex: '2' }]} rows={[{ tex: 'x+4', f: (x) => x + 4 }, { tex: 'x-2', f: (x) => x - 2 }, { tex: '(x+1)^2', f: (x) => (x + 1) ** 2 }]}
        result={{ tex: "f'(x)", f: (x) => ((x + 4) * (x - 2)) / (x + 1) ** 2 }} />),
    tx(r`**Crece** en $(-\infty, -4) \cup (2, +\infty)$ y **decrece** en $(-4, -1) \cup (-1, 2)$.
- En $x = -4$ pasa de crecer a decrecer: **máximo relativo** $f(-4) = \frac{24}{-3} = -8$, punto $(-4, -8)$.
- En $x = 2$ pasa de decrecer a crecer: **mínimo relativo** $f(2) = \frac{12}{3} = 4$, punto $(2, 4)$.

(¡El máximo está por debajo del mínimo! No es contradictorio: están en ramas distintas, separadas por la asíntota.)`,
      r`**Creix** a $(-\infty, -4) \cup (2, +\infty)$ i **decreix** a $(-4, -1) \cup (-1, 2)$.
- A $x = -4$ passa de créixer a decréixer: **màxim relatiu** $f(-4) = \frac{24}{-3} = -8$, punt $(-4, -8)$.
- A $x = 2$ passa de decréixer a créixer: **mínim relatiu** $f(2) = \frac{12}{3} = 4$, punt $(2, 4)$.

(El màxim és per sota del mínim! No és contradictori: són en branques diferents, separades per l’asímptota.)`),
    tx(r`**Segunda derivada:** de $f'(x) = 1 - 9(x + 1)^{-2}$ sale $$f''(x) = \frac{18}{(x + 1)^3}.$$ No se anula nunca: **no hay puntos de inflexión**. Su signo es el de $x + 1$: **cóncava** $\cap$ en $(-\infty, -1)$ y **convexa** $\cup$ en $(-1, +\infty)$.`,
      r`**Segona derivada:** de $f'(x) = 1 - 9(x + 1)^{-2}$ surt $$f''(x) = \frac{18}{(x + 1)^3}.$$ No s’anul·la mai: **no hi ha punts d’inflexió**. El seu signe és el de $x + 1$: **còncava** $\cap$ a $(-\infty, -1)$ i **convexa** $\cup$ a $(-1, +\infty)$.`),
    S(RESUMEN('Rama izquierda: sube desde la oblicua hasta el máximo $(-4,-8)$ y cae a $-\\infty$ en $x=-1$. Rama derecha: baja desde $+\\infty$ hasta el mínimo $(2,4)$ y luego se pega a la oblicua.', 'Branca esquerra: puja des de l’obliqua fins al màxim $(-4,-8)$ i cau a $-\\infty$ a $x=-1$. Branca dreta: baixa des de $+\\infty$ fins al mínim $(2,4)$ i després s’enganxa a l’obliqua.'),
      <Sketch f={fa} xr={[-14, 12]} yr={[-22, 18]} va={[-1]} asym={{ f: (x) => x - 1, label: 'y = x − 1' }}
        pts={[{ x: -4, y: -8, color: MAX, label: '(−4, −8)' }, { x: 2, y: 4, color: MIN, label: '(2, 4)' }, { x: 0, y: 8 }]} />),
  ],
};

/* ---------------- (b) ---------------- */
const fb = (x: number) => (x * x + 12) / (x - 2);
const b: Spec = {
  id: 'b', fTex: r`\dfrac{x^2 + 12}{x - 2}`,
  va: [2], vaTex: 'x = 2',
  asymKind: 1, asym: { f: (x) => x + 2, tex: 'x + 2' },
  inc: I('(-inf,-2) U (6,inf)'), dec: I('(-2,2) U (2,6)'),
  max: { p: [-2, -4], tex: '(-2,\\,-4)' }, min: { p: [6, 12], tex: '(6,\\,12)' }, infl: null,
  convex: I('(2,inf)'), concave: I('(-inf,2)'),
  steps: [
    tx(r`**Dominio:** $\mathbb{R} \setminus \{2\}$. **Cortes:** $f(0) = \frac{12}{-2} = -6$; $x^2 + 12 > 0$, no corta el eje $X$.`,
      r`**Domini:** $\mathbb{R} \setminus \{2\}$. **Talls:** $f(0) = \frac{12}{-2} = -6$; $x^2 + 12 > 0$, no talla l’eix $X$.`),
    tx(r`**Asíntota vertical** $x = 2$ (numerador $16 \neq 0$): $$\lim_{x \to 2^-} f(x) = \frac{16}{0^-} = -\infty, \qquad \lim_{x \to 2^+} f(x) = \frac{16}{0^+} = +\infty.$$`,
      r`**Asímptota vertical** $x = 2$ (numerador $16 \neq 0$): $$\lim_{x \to 2^-} f(x) = \frac{16}{0^-} = -\infty, \qquad \lim_{x \to 2^+} f(x) = \frac{16}{0^+} = +\infty.$$`),
    tx(r`Grado del numerador $=$ grado del denominador $+ 1$: **asíntota oblicua**. División: $x^2 + 12 = (x - 2)(x + 2) + 16$, $$f(x) = x + 2 + \frac{16}{x - 2} \quad\Longrightarrow\quad y = x + 2.$$`,
      r`Grau del numerador $=$ grau del denominador $+ 1$: **asímptota obliqua**. Divisió: $x^2 + 12 = (x - 2)(x + 2) + 16$, $$f(x) = x + 2 + \frac{16}{x - 2} \quad\Longrightarrow\quad y = x + 2.$$`),
    tx(r`$$f'(x) = 1 - \frac{16}{(x - 2)^2} = \frac{(x - 2)^2 - 16}{(x - 2)^2} = \frac{(x - 6)(x + 2)}{(x - 2)^2}.$$ Puntos críticos: $x = -2$ y $x = 6$.`,
      r`$$f'(x) = 1 - \frac{16}{(x - 2)^2} = \frac{(x - 2)^2 - 16}{(x - 2)^2} = \frac{(x - 6)(x + 2)}{(x - 2)^2}.$$ Punts crítics: $x = -2$ i $x = 6$.`),
    S(tx(r`Signo de $f'$:`, r`Signe de $f'$:`),
      <SignTable crits={[{ v: -2, tex: '-2' }, { v: 2, tex: '2' }, { v: 6, tex: '6' }]} rows={[{ tex: 'x+2', f: (x) => x + 2 }, { tex: 'x-6', f: (x) => x - 6 }, { tex: '(x-2)^2', f: (x) => (x - 2) ** 2 }]}
        result={{ tex: "f'(x)", f: (x) => ((x - 6) * (x + 2)) / (x - 2) ** 2 }} />),
    tx(r`**Crece** en $(-\infty, -2) \cup (6, +\infty)$, **decrece** en $(-2, 2) \cup (2, 6)$.
- **Máximo relativo** en $x = -2$: $f(-2) = \frac{16}{-4} = -4$, punto $(-2, -4)$.
- **Mínimo relativo** en $x = 6$: $f(6) = \frac{48}{4} = 12$, punto $(6, 12)$.`,
      r`**Creix** a $(-\infty, -2) \cup (6, +\infty)$, **decreix** a $(-2, 2) \cup (2, 6)$.
- **Màxim relatiu** a $x = -2$: $f(-2) = \frac{16}{-4} = -4$, punt $(-2, -4)$.
- **Mínim relatiu** a $x = 6$: $f(6) = \frac{48}{4} = 12$, punt $(6, 12)$.`),
    tx(r`$$f''(x) = \frac{32}{(x - 2)^3}.$$ No se anula: **sin puntos de inflexión**. **Cóncava** $\cap$ en $(-\infty, 2)$, **convexa** $\cup$ en $(2, +\infty)$.`,
      r`$$f''(x) = \frac{32}{(x - 2)^3}.$$ No s’anul·la: **sense punts d’inflexió**. **Còncava** $\cap$ a $(-\infty, 2)$, **convexa** $\cup$ a $(2, +\infty)$.`),
    S(RESUMEN('La misma forma que el apartado (a), con la asíntota en $x = 2$.', 'La mateixa forma que l’apartat (a), amb l’asímptota a $x = 2$.'),
      <Sketch f={fb} xr={[-14, 18]} yr={[-24, 30]} va={[2]} asym={{ f: (x) => x + 2, label: 'y = x + 2' }}
        pts={[{ x: -2, y: -4, color: MAX, label: '(−2, −4)' }, { x: 6, y: 12, color: MIN, label: '(6, 12)' }, { x: 0, y: -6 }]} />),
  ],
};

/* ---------------- (c) ---------------- */
const fc = (x: number) => (5 - 3 * x * x) / (1 - x * x);
const c: Spec = {
  id: 'c', fTex: r`\dfrac{5 - 3x^2}{1 - x^2}`,
  va: [-1, 1], vaTex: 'x = -1,\\ x = 1',
  asymKind: 0, asym: { f: () => 3, tex: '3' },
  inc: I('(0,1) U (1,inf)'), dec: I('(-inf,-1) U (-1,0)'),
  max: null, min: { p: [0, 5], tex: '(0,\\,5)' }, infl: null,
  convex: I('(-1,1)'), concave: I('(-inf,-1) U (1,inf)'),
  steps: [
    tx(r`**Dominio:** $1 - x^2 \neq 0$: $\mathbb{R} \setminus \{-1, 1\}$. Es **par** ($f(-x) = f(x)$): simétrica respecto del eje $Y$. **Cortes:** $f(0) = 5$; $f(x) = 0 \iff x^2 = \frac53 \iff x = \pm\sqrt{5/3} \approx \pm 1{,}29$.`,
      r`**Domini:** $1 - x^2 \neq 0$: $\mathbb{R} \setminus \{-1, 1\}$. És **parella** ($f(-x) = f(x)$): simètrica respecte de l’eix $Y$. **Talls:** $f(0) = 5$; $f(x) = 0 \iff x^2 = \frac53 \iff x = \pm\sqrt{5/3} \approx \pm 1{,}29$.`),
    tx(r`Conviene escribir $5 - 3x^2 = 3(1 - x^2) + 2$: $$f(x) = 3 + \frac{2}{1 - x^2}.$$`,
      r`Convé escriure $5 - 3x^2 = 3(1 - x^2) + 2$: $$f(x) = 3 + \frac{2}{1 - x^2}.$$`),
    tx(r`**Asíntotas verticales** $x = 1$ y $x = -1$ (numerador $2 \neq 0$ en los dos). Signo de $1 - x^2$: positivo si $|x| < 1$, negativo si $|x| > 1$: $$\lim_{x \to 1^-} f = 3 + \tfrac{2}{0^+} = +\infty,\quad \lim_{x \to 1^+} f = -\infty,\quad \lim_{x \to -1^-} f = -\infty,\quad \lim_{x \to -1^+} f = +\infty.$$`,
      r`**Asímptotes verticals** $x = 1$ i $x = -1$ (numerador $2 \neq 0$ als dos). Signe de $1 - x^2$: positiu si $|x| < 1$, negatiu si $|x| > 1$: $$\lim_{x \to 1^-} f = 3 + \tfrac{2}{0^+} = +\infty,\quad \lim_{x \to 1^+} f = -\infty,\quad \lim_{x \to -1^-} f = -\infty,\quad \lim_{x \to -1^+} f = +\infty.$$`),
    tx(r`Mismo grado arriba y abajo: **asíntota horizontal** $y = \frac{-3}{-1} = 3$ (en $\pm\infty$). Como $\frac{2}{1 - x^2} < 0$ si $|x| > 1$, la gráfica se acerca a $y = 3$ **por debajo**. No hay oblicua.`,
      r`Mateix grau a dalt i a baix: **asímptota horitzontal** $y = \frac{-3}{-1} = 3$ (a $\pm\infty$). Com que $\frac{2}{1 - x^2} < 0$ si $|x| > 1$, la gràfica s’acosta a $y = 3$ **per sota**. No hi ha obliqua.`),
    S(tx(r`$$f'(x) = \frac{4x}{(1 - x^2)^2}.$$ Solo se anula en $x = 0$; el denominador es $> 0$, así que el signo es el de $x$:`, r`$$f'(x) = \frac{4x}{(1 - x^2)^2}.$$ Només s’anul·la a $x = 0$; el denominador és $> 0$, així que el signe és el de $x$:`),
      <SignTable crits={[{ v: -1, tex: '-1' }, { v: 0, tex: '0' }, { v: 1, tex: '1' }]} rows={[{ tex: '4x', f: (x) => 4 * x }, { tex: '(1-x^2)^2', f: (x) => (1 - x * x) ** 2 }]}
        result={{ tex: "f'(x)", f: (x) => (4 * x) / (1 - x * x) ** 2 }} />),
    tx(r`**Decrece** en $(-\infty, -1) \cup (-1, 0)$ y **crece** en $(0, 1) \cup (1, +\infty)$. **Mínimo relativo** en $(0, 5)$. No hay máximos.`,
      r`**Decreix** a $(-\infty, -1) \cup (-1, 0)$ i **creix** a $(0, 1) \cup (1, +\infty)$. **Mínim relatiu** a $(0, 5)$. No hi ha màxims.`),
    S(tx(r`$$f''(x) = \frac{4(1 - x^2)^2 + 4x \cdot 2(1 - x^2)\cdot 2x}{(1 - x^2)^4} = \frac{4(1 + 3x^2)}{(1 - x^2)^3}.$$ El numerador es siempre positivo: el signo es el de $1 - x^2$.`,
      r`$$f''(x) = \frac{4(1 - x^2)^2 + 4x \cdot 2(1 - x^2)\cdot 2x}{(1 - x^2)^4} = \frac{4(1 + 3x^2)}{(1 - x^2)^3}.$$ El numerador és sempre positiu: el signe és el de $1 - x^2$.`),
      <SignTable crits={[{ v: -1, tex: '-1' }, { v: 1, tex: '1' }]} rows={[{ tex: '4(1+3x^2)', f: (x) => 4 * (1 + 3 * x * x) }, { tex: '(1-x^2)^3', f: (x) => (1 - x * x) ** 3 }]}
        result={{ tex: "f''(x)", f: (x) => (4 * (1 + 3 * x * x)) / (1 - x * x) ** 3 }} />),
    tx(r`**Convexa** $\cup$ en $(-1, 1)$, **cóncava** $\cap$ en $(-\infty, -1) \cup (1, +\infty)$. La curvatura solo cambia en las asíntotas, que no son del dominio: **no hay puntos de inflexión**.`,
      r`**Convexa** $\cup$ a $(-1, 1)$, **còncava** $\cap$ a $(-\infty, -1) \cup (1, +\infty)$. La curvatura només canvia a les asímptotes, que no són del domini: **no hi ha punts d’inflexió**.`),
    S(RESUMEN('Tres ramas: la central es una «U» con mínimo en $(0, 5)$; las laterales suben desde $-\\infty$ (junto a $x = \\pm1$) hacia $y = 3$ por debajo.', 'Tres branques: la central és una «U» amb mínim a $(0, 5)$; les laterals pugen des de $-\\infty$ (al costat de $x = \\pm1$) cap a $y = 3$ per sota.'),
      <Sketch f={fc} xr={[-6, 6]} yr={[-6, 12]} va={[-1, 1]} asym={{ f: () => 3, label: 'y = 3' }}
        pts={[{ x: 0, y: 5, color: MIN, label: '(0, 5)' }, { x: -Math.sqrt(5 / 3), y: 0 }, { x: Math.sqrt(5 / 3), y: 0 }]} />),
  ],
};

/* ---------------- (d) ---------------- */
const fd = (x: number) => x ** 3 - 48 / (x * x);
const R48 = Math.pow(48, 1 / 5);
const d: Spec = {
  id: 'd', fTex: r`x^3 - \dfrac{48}{x^2}`,
  va: [0], vaTex: 'x = 0',
  asymKind: 2,
  inc: I('(-inf,-2) U (0,inf)'), dec: I('(-2,0)'),
  max: { p: [-2, -20], tex: '(-2,\\,-20)' }, min: null, infl: { p: [R48, 0], tex: '(\\sqrt[5]{48},\\,0)' },
  convex: [iv(R48, Infinity, false, false, '\\sqrt[5]{48}')], concave: [iv(-Infinity, 0, false, false), iv(0, R48, false, false, undefined, '\\sqrt[5]{48}')],
  steps: [
    tx(r`**Dominio:** $\mathbb{R} \setminus \{0\}$. Escrita como una sola fracción: $f(x) = \dfrac{x^5 - 48}{x^2}$. **Cortes:** no corta el eje $Y$; $f(x) = 0 \iff x^5 = 48 \iff x = \sqrt[5]{48} \approx 2{,}17$.`,
      r`**Domini:** $\mathbb{R} \setminus \{0\}$. Escrita com una sola fracció: $f(x) = \dfrac{x^5 - 48}{x^2}$. **Talls:** no talla l’eix $Y$; $f(x) = 0 \iff x^5 = 48 \iff x = \sqrt[5]{48} \approx 2{,}17$.`),
    tx(r`**Asíntota vertical** $x = 0$: $x^3 \to 0$ y $-\frac{48}{x^2} \to -\infty$ por los dos lados: $$\lim_{x \to 0^\pm} f(x) = -\infty.$$`,
      r`**Asímptota vertical** $x = 0$: $x^3 \to 0$ i $-\frac{48}{x^2} \to -\infty$ pels dos costats: $$\lim_{x \to 0^\pm} f(x) = -\infty.$$`),
    tx(r`En el infinito $f(x) \approx x^3$: $\lim_{x \to \pm\infty} f(x) = \pm\infty$ (**no hay horizontal**) y $\frac{f(x)}{x} = x^2 - \frac{48}{x^3} \to +\infty$ (**no hay oblicua**: crece como una cúbica, no como una recta).`,
      r`A l’infinit $f(x) \approx x^3$: $\lim_{x \to \pm\infty} f(x) = \pm\infty$ (**no hi ha horitzontal**) i $\frac{f(x)}{x} = x^2 - \frac{48}{x^3} \to +\infty$ (**no hi ha obliqua**: creix com una cúbica, no com una recta).`),
    tx(r`$$f'(x) = 3x^2 + \frac{96}{x^3} = \frac{3x^5 + 96}{x^3} = \frac{3(x^5 + 32)}{x^3}.$$ $f'(x) = 0 \iff x^5 = -32 \iff x = -2$.`,
      r`$$f'(x) = 3x^2 + \frac{96}{x^3} = \frac{3x^5 + 96}{x^3} = \frac{3(x^5 + 32)}{x^3}.$$ $f'(x) = 0 \iff x^5 = -32 \iff x = -2$.`),
    S(tx(r`Signo ($x^5 + 32$ tiene el signo de $x + 2$; $x^3$ el de $x$):`, r`Signe ($x^5 + 32$ té el signe de $x + 2$; $x^3$ el de $x$):`),
      <SignTable crits={[{ v: -2, tex: '-2' }, { v: 0, tex: '0' }]} rows={[{ tex: 'x^5+32', f: (x) => x ** 5 + 32 }, { tex: 'x^3', f: (x) => x ** 3 }]}
        result={{ tex: "f'(x)", f: (x) => (3 * (x ** 5 + 32)) / x ** 3 }} />),
    tx(r`**Crece** en $(-\infty, -2) \cup (0, +\infty)$, **decrece** en $(-2, 0)$. **Máximo relativo** en $x = -2$: $f(-2) = -8 - \frac{48}{4} = -20$, punto $(-2, -20)$. No hay mínimo.`,
      r`**Creix** a $(-\infty, -2) \cup (0, +\infty)$, **decreix** a $(-2, 0)$. **Màxim relatiu** a $x = -2$: $f(-2) = -8 - \frac{48}{4} = -20$, punt $(-2, -20)$. No hi ha mínim.`),
    S(tx(r`$$f''(x) = 6x - \frac{288}{x^4} = \frac{6(x^5 - 48)}{x^4}.$$ Se anula en $x = \sqrt[5]{48}$ y $x^4 > 0$:`, r`$$f''(x) = 6x - \frac{288}{x^4} = \frac{6(x^5 - 48)}{x^4}.$$ S’anul·la a $x = \sqrt[5]{48}$ i $x^4 > 0$:`),
      <SignTable crits={[{ v: 0, tex: '0' }, { v: R48, tex: '\\sqrt[5]{48}' }]} rows={[{ tex: 'x^5-48', f: (x) => x ** 5 - 48 }, { tex: 'x^4', f: (x) => x ** 4 }]}
        result={{ tex: "f''(x)", f: (x) => (6 * (x ** 5 - 48)) / x ** 4 }} />),
    tx(r`**Cóncava** $\cap$ en $(-\infty, 0) \cup (0, \sqrt[5]{48})$, **convexa** $\cup$ en $(\sqrt[5]{48}, +\infty)$. En $x = \sqrt[5]{48}$ cambia la curvatura y la función está definida: **punto de inflexión** $\left(\sqrt[5]{48},\, 0\right)$ — ¡es justo el corte con el eje $X$, porque $f = \frac{x^5 - 48}{x^2}$!`,
      r`**Còncava** $\cap$ a $(-\infty, 0) \cup (0, \sqrt[5]{48})$, **convexa** $\cup$ a $(\sqrt[5]{48}, +\infty)$. A $x = \sqrt[5]{48}$ canvia la curvatura i la funció hi és definida: **punt d’inflexió** $\left(\sqrt[5]{48},\, 0\right)$ — és just el tall amb l’eix $X$, perquè $f = \frac{x^5 - 48}{x^2}$!`),
    S(RESUMEN('Sube desde $-\\infty$ hasta el máximo $(-2,-20)$ y cae a $-\\infty$ en $x=0$; a la derecha sube desde $-\\infty$, cruza el eje en el punto de inflexión y crece como $x^3$.', 'Puja des de $-\\infty$ fins al màxim $(-2,-20)$ i cau a $-\\infty$ a $x=0$; a la dreta puja des de $-\\infty$, creua l’eix al punt d’inflexió i creix com $x^3$.'),
      <Sketch f={fd} xr={[-5, 5]} yr={[-60, 40]} va={[0]}
        pts={[{ x: -2, y: -20, color: MAX, label: '(−2, −20)' }, { x: R48, y: 0, color: INF, label: '(⁵√48, 0)' }]} />),
  ],
};

/* ---------------- (e) ---------------- */
const fe = (x: number) => Math.sqrt(x) - Math.sqrt(16 - x);
const e: Spec = {
  id: 'e', fTex: r`\sqrt{x} - \sqrt{16 - x}`,
  va: [], vaTex: '\\varnothing',
  asymKind: 2,
  inc: I('[0,16]'), dec: [],
  maxLabel: tx('**Máximo** (absoluto) de $f$: punto $(x, y)$:', '**Màxim** (absolut) de $f$: punt $(x, y)$:'),
  minLabel: tx('**Mínimo** (absoluto) de $f$: punto $(x, y)$:', '**Mínim** (absolut) de $f$: punt $(x, y)$:'),
  max: { p: [16, 4], tex: '(16,\\,4)' }, min: { p: [0, -4], tex: '(0,\\,-4)' }, infl: { p: [8, 0], tex: '(8,\\,0)' },
  convex: I('(8,16)'), concave: I('(0,8)'),
  steps: [
    tx(r`**Dominio:** hace falta $x \geq 0$ y $16 - x \geq 0$: $\mathrm{Dom} f = [0, 16]$. **Cortes:** $f(0) = -4$; $f(x) = 0 \iff \sqrt x = \sqrt{16 - x} \iff x = 8$.`,
      r`**Domini:** cal $x \geq 0$ i $16 - x \geq 0$: $\mathrm{Dom} f = [0, 16]$. **Talls:** $f(0) = -4$; $f(x) = 0 \iff \sqrt x = \sqrt{16 - x} \iff x = 8$.`),
    tx(r`**Asíntotas: ninguna.** $f$ es continua en el intervalo cerrado y acotado $[0, 16]$ (no se va a infinito en ningún punto) y el dominio está acotado, así que no tiene sentido $x \to \pm\infty$.`,
      r`**Asímptotes: cap.** $f$ és contínua a l’interval tancat i fitat $[0, 16]$ (no se’n va a infinit en cap punt) i el domini és fitat, així que no té sentit $x \to \pm\infty$.`),
    tx(r`$$f'(x) = \frac{1}{2\sqrt{x}} + \frac{1}{2\sqrt{16 - x}} > 0 \quad \text{en } (0, 16).$$ Nunca se anula: $f$ es **creciente** en todo $[0, 16]$ y no hay puntos críticos. En los extremos $f' \to +\infty$: la tangente es **vertical** en $x = 0$ y en $x = 16$.`,
      r`$$f'(x) = \frac{1}{2\sqrt{x}} + \frac{1}{2\sqrt{16 - x}} > 0 \quad \text{a } (0, 16).$$ No s’anul·la mai: $f$ és **creixent** a tot $[0, 16]$ i no hi ha punts crítics. Als extrems $f' \to +\infty$: la tangent és **vertical** a $x = 0$ i a $x = 16$.`),
    tx(r`**Extremos:** en el interior no hay extremos relativos (sin puntos críticos). Al ser creciente, el **mínimo** se alcanza en el extremo izquierdo, $(0, -4)$, y el **máximo** en el derecho, $(16, 4)$. (Son extremos absolutos; si en clase se consideran también relativos los extremos del dominio, son estos dos.)`,
      r`**Extrems:** a l’interior no hi ha extrems relatius (sense punts crítics). Com que és creixent, el **mínim** s’assoleix a l’extrem esquerre, $(0, -4)$, i el **màxim** al dret, $(16, 4)$. (Són extrems absoluts; si a classe es consideren també relatius els extrems del domini, són aquests dos.)`),
    S(tx(r`$$f''(x) = -\frac{1}{4x\sqrt{x}} + \frac{1}{4(16 - x)\sqrt{16 - x}} = \frac14\left[\frac{1}{(16 - x)^{3/2}} - \frac{1}{x^{3/2}}\right].$$ $f''(x) > 0 \iff (16 - x)^{3/2} < x^{3/2} \iff 16 - x < x \iff x > 8$.`,
      r`$$f''(x) = -\frac{1}{4x\sqrt{x}} + \frac{1}{4(16 - x)\sqrt{16 - x}} = \frac14\left[\frac{1}{(16 - x)^{3/2}} - \frac{1}{x^{3/2}}\right].$$ $f''(x) > 0 \iff (16 - x)^{3/2} < x^{3/2} \iff 16 - x < x \iff x > 8$.`),
      <SignTable crits={[{ v: 0, tex: '0' }, { v: 8, tex: '8' }, { v: 16, tex: '16' }]} rows={[]}
        result={{ tex: "f''(x)", f: (x) => (x <= 0 || x >= 16 ? NaN : 0.25 * ((16 - x) ** -1.5 - x ** -1.5)) }} />),
    tx(r`**Cóncava** $\cap$ en $(0, 8)$, **convexa** $\cup$ en $(8, 16)$. **Punto de inflexión** $(8, 0)$. De hecho $f(16 - x) = -f(x)$: la gráfica es simétrica respecto del punto $(8, 0)$.`,
      r`**Còncava** $\cap$ a $(0, 8)$, **convexa** $\cup$ a $(8, 16)$. **Punt d’inflexió** $(8, 0)$. De fet $f(16 - x) = -f(x)$: la gràfica és simètrica respecte del punt $(8, 0)$.`),
    S(RESUMEN('Un trozo de curva creciente de $(0,-4)$ a $(16,4)$, con tangente vertical en los extremos y simétrica respecto de $(8, 0)$.', 'Un tros de corba creixent de $(0,-4)$ a $(16,4)$, amb tangent vertical als extrems i simètrica respecte de $(8, 0)$.'),
      <Sketch f={fe} xr={[-2, 18]} yr={[-6, 6]} domain={[0, 16]}
        pts={[{ x: 0, y: -4, color: MIN, label: '(0, −4)' }, { x: 16, y: 4, color: MAX, label: '(16, 4)' }, { x: 8, y: 0, color: INF, label: '(8, 0)' }]} />),
  ],
};

/* ---------------- (f) ---------------- */
const ff = (x: number) => Math.exp(-x) / (x - 3);
const f: Spec = {
  id: 'f', fTex: r`\dfrac{e^{-x}}{x - 3}`,
  va: [3], vaTex: 'x = 3',
  asymKind: 0, asym: { f: () => 0, tex: '0' },
  inc: I('(-inf,2)'), dec: I('(2,3) U (3,inf)'),
  max: { p: [2, -Math.exp(-2)], tex: '\\left(2,\\,-e^{-2}\\right)' }, min: null, infl: null,
  convex: I('(3,inf)'), concave: I('(-inf,3)'),
  steps: [
    tx(r`**Dominio:** $\mathbb{R} \setminus \{3\}$. **Cortes:** $f(0) = -\frac13$; como $e^{-x} > 0$, no corta el eje $X$ ($f < 0$ si $x < 3$, $f > 0$ si $x > 3$).`,
      r`**Domini:** $\mathbb{R} \setminus \{3\}$. **Talls:** $f(0) = -\frac13$; com que $e^{-x} > 0$, no talla l’eix $X$ ($f < 0$ si $x < 3$, $f > 0$ si $x > 3$).`),
    tx(r`**Asíntota vertical** $x = 3$: $$\lim_{x \to 3^-} \frac{e^{-x}}{x - 3} = \frac{e^{-3}}{0^-} = -\infty, \qquad \lim_{x \to 3^+} \frac{e^{-x}}{x - 3} = \frac{e^{-3}}{0^+} = +\infty.$$`,
      r`**Asímptota vertical** $x = 3$: $$\lim_{x \to 3^-} \frac{e^{-x}}{x - 3} = \frac{e^{-3}}{0^-} = -\infty, \qquad \lim_{x \to 3^+} \frac{e^{-x}}{x - 3} = \frac{e^{-3}}{0^+} = +\infty.$$`),
    tx(r`**En $+\infty$:** $\frac{e^{-x}}{x - 3} = \frac{0^+}{+\infty} \to 0$: **asíntota horizontal** $y = 0$ (solo por la derecha).

**En $-\infty$:** $\frac{+\infty}{-\infty}$; por L’Hôpital $\lim_{x \to -\infty} \frac{-e^{-x}}{1} = -\infty$. Y $\frac{f(x)}{x} = \frac{e^{-x}}{x(x - 3)} \to +\infty$ (la exponencial gana): no hay oblicua.`,
      r`**A $+\infty$:** $\frac{e^{-x}}{x - 3} = \frac{0^+}{+\infty} \to 0$: **asímptota horitzontal** $y = 0$ (només per la dreta).

**A $-\infty$:** $\frac{+\infty}{-\infty}$; per L’Hôpital $\lim_{x \to -\infty} \frac{-e^{-x}}{1} = -\infty$. I $\frac{f(x)}{x} = \frac{e^{-x}}{x(x - 3)} \to +\infty$ (l’exponencial guanya): no hi ha obliqua.`),
    tx(r`Regla del cociente: $$f'(x) = \frac{-e^{-x}(x - 3) - e^{-x}}{(x - 3)^2} = \frac{-e^{-x}(x - 2)}{(x - 3)^2}.$$ Punto crítico: $x = 2$.`,
      r`Regla del quocient: $$f'(x) = \frac{-e^{-x}(x - 3) - e^{-x}}{(x - 3)^2} = \frac{-e^{-x}(x - 2)}{(x - 3)^2}.$$ Punt crític: $x = 2$.`),
    S(tx(r`Signo de $f'$:`, r`Signe de $f'$:`),
      <SignTable crits={[{ v: 2, tex: '2' }, { v: 3, tex: '3' }]} rows={[{ tex: '-e^{-x}', f: (x) => -Math.exp(-x) }, { tex: 'x-2', f: (x) => x - 2 }, { tex: '(x-3)^2', f: (x) => (x - 3) ** 2 }]}
        result={{ tex: "f'(x)", f: (x) => (-Math.exp(-x) * (x - 2)) / (x - 3) ** 2 }} />),
    tx(r`**Crece** en $(-\infty, 2)$, **decrece** en $(2, 3) \cup (3, +\infty)$. **Máximo relativo** en $x = 2$: $f(2) = \frac{e^{-2}}{-1} = -e^{-2} \approx -0{,}135$, punto $\left(2, -e^{-2}\right)$.`,
      r`**Creix** a $(-\infty, 2)$, **decreix** a $(2, 3) \cup (3, +\infty)$. **Màxim relatiu** a $x = 2$: $f(2) = \frac{e^{-2}}{-1} = -e^{-2} \approx -0{,}135$, punt $\left(2, -e^{-2}\right)$.`),
    tx(r`Derivando otra vez (cociente con $u = -e^{-x}(x - 2)$, $u' = e^{-x}(x - 3)$, $v = (x - 3)^2$): $$f''(x) = \frac{e^{-x}(x - 3)^3 + 2e^{-x}(x - 2)(x - 3)}{(x - 3)^4} = \frac{e^{-x}\left(x^2 - 4x + 5\right)}{(x - 3)^3}.$$`,
      r`Derivant un altre cop (quocient amb $u = -e^{-x}(x - 2)$, $u' = e^{-x}(x - 3)$, $v = (x - 3)^2$): $$f''(x) = \frac{e^{-x}(x - 3)^3 + 2e^{-x}(x - 2)(x - 3)}{(x - 3)^4} = \frac{e^{-x}\left(x^2 - 4x + 5\right)}{(x - 3)^3}.$$`),
    tx(r`$x^2 - 4x + 5 = (x - 2)^2 + 1 > 0$ siempre, así que el signo de $f''$ es el de $(x - 3)^3$: **cóncava** $\cap$ en $(-\infty, 3)$, **convexa** $\cup$ en $(3, +\infty)$. **Sin puntos de inflexión** ($x = 3$ no es del dominio).`,
      r`$x^2 - 4x + 5 = (x - 2)^2 + 1 > 0$ sempre, així que el signe de $f''$ és el de $(x - 3)^3$: **còncava** $\cap$ a $(-\infty, 3)$, **convexa** $\cup$ a $(3, +\infty)$. **Sense punts d’inflexió** ($x = 3$ no és del domini).`),
    S(RESUMEN('A la izquierda sube desde $-\\infty$ hasta el máximo $(2, -e^{-2})$ (muy cerca del eje) y cae a $-\\infty$ en $x = 3$; a la derecha baja desde $+\\infty$ hacia $y = 0$. Usa la rueda + Ctrl o los botones para hacer zoom cerca del máximo.', 'A l’esquerra puja des de $-\\infty$ fins al màxim $(2, -e^{-2})$ (molt a prop de l’eix) i cau a $-\\infty$ a $x = 3$; a la dreta baixa des de $+\\infty$ cap a $y = 0$. Fes servir la roda + Ctrl o els botons per fer zoom a prop del màxim.'),
      <Sketch f={ff} xr={[-3, 8]} yr={[-3, 3]} va={[3]} asym={{ f: () => 0, label: 'y = 0' }}
        pts={[{ x: 2, y: -Math.exp(-2), color: MAX, label: '(2, −e⁻²)' }, { x: 0, y: -1 / 3 }]} />),
  ],
};

export const ex1: Exercise = {
  n: 1, block: 1,
  title: tx('Estudio completo de funciones', 'Estudi complet de funcions'),
  intro: tx(
    r`Encuentra las asíntotas, los intervalos de crecimiento, de decrecimiento, los extremos relativos, los puntos de inflexión y los intervalos de concavidad y de convexidad de las funciones siguientes. Haz, esquemáticamente, la representación gráfica de estas funciones.

**Convenio de esta web:** **convexa** $=$ forma $\cup$ ($f'' > 0$), **cóncava** $=$ forma $\cap$ ($f'' < 0$). En los intervalos de crecimiento/curvatura da igual poner paréntesis o corchetes en los extremos.`,
    r`Trobeu les asímptotes, els intervals de creixement, de decreixement, els extrems relatius, els punts d’inflexió, els intervals de concavitat i de convexitat de les funcions següents. Feu, esquemàticament, la representació gràfica d’aquestes funcions.

**Conveni d’aquesta web:** **convexa** $=$ forma $\cup$ ($f'' > 0$), **còncava** $=$ forma $\cap$ ($f'' < 0$). Als intervals de creixement/curvatura és igual posar parèntesis o claudàtors als extrems.`),
  gens: ['asym', 'monot', 'curv'],
  parts: [a, b, c, d, e, f].map(part),
};

/** Para los tests */
export const EX1_FUNCS = { a: fa, b: fb, c: fc, d: fd, e: fe, f: ff };
