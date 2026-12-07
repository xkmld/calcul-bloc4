import { tx, type Tx } from '../../i18n/lang';
import type { Exercise } from '../types';
import type { Field } from '../../core/AnswerBox';
import { I, L, S } from '../shared';
import { Plot } from '../../core/Plot';
import { SignTable } from '../../core/SignTable';
import { iv } from '../../core/parse/intervals';
import { Ex2Widget, Ex3Widget } from '../widgets';

const r = String.raw;
const same = (s: string): Tx => tx(s, s);
const pt = (label: Tx, p: [number, number] | null, tex: string): Field => ({ kind: 'point', label, want: p, wantTex: tex });
const MAX = 'var(--c2)', MIN = 'var(--c3)', INF = 'var(--c5)';

/* ======================= Ejercicio 2 ======================= */

/** f_a(x) = (x² + 1)/(x² + 2ax + 1) */
export const f2 = (a: number) => (x: number) => (x * x + 1) / (x * x + 2 * a * x + 1);
const S3 = Math.sqrt(3);

const plot2 = (a: number, va: number[], pts: { x: number; y: number; color?: string; label?: string }[]) => (
  <Plot xr={[-8, 8]} yr={[-4, 5]} fns={[{ f: f2(a), label: `y = f(x), a = ${a}`.replace('-', '−') }, { f: () => 1, dash: true, color: 'var(--muted)', label: 'y = 1', width: 1.8 }]}
    vlines={va.map((x) => ({ x, color: 'var(--c2)' }))} points={pts} />
);

export const ex2: Exercise = {
  n: 2, block: 2,
  title: tx('Familia $\\frac{x^2+1}{x^2+2ax+1}$', 'Família $\\frac{x^2+1}{x^2+2ax+1}$'),
  intro: tx(
    r`Dado $a \in \mathbb{R}$, representa gráficamente las funciones: $$f_a(x) = \frac{x^2 + 1}{x^2 + 2ax + 1}.$$ Mueve el parámetro para ver cómo cambia la gráfica; los apartados recorren todos los casos.`,
    r`Donat $a \in \mathbb{R}$, representa gràficament les funcions: $$f_a(x) = \frac{x^2 + 1}{x^2 + 2ax + 1}.$$ Mou el paràmetre per veure com canvia la gràfica; els apartats recorren tots els casos.`),
  gens: ['famVA', 'monot', 'asym'],
  widget: <Ex2Widget />,
  parts: [
    {
      id: 'a', statement: tx('**Estudio general** (válido para todo $a$).', '**Estudi general** (vàlid per a tot $a$).'),
      fields: [
        { kind: 'number', label: tx('Asíntota horizontal:', 'Asímptota horitzontal:'), prefixTex: 'y =', want: 1, wantTex: '1' },
        { kind: 'interval', label: tx('Valores de $a$ para los que $f_a$ tiene **asíntotas verticales**:', 'Valors de $a$ per als quals $f_a$ té **asímptotes verticals**:'), want: I('(-inf,-1] U [1,inf)') },
        { kind: 'list', label: tx('Puntos críticos de $f_a$ (para $a \\neq 0$): abscisas separadas por comas:', 'Punts crítics de $f_a$ (per a $a \\neq 0$): abscisses separades per comes:'), want: [-1, 1], wantTex: 'x = -1,\\ x = 1' },
      ],
      steps: [
        tx(r`**Dominio.** El numerador $x^2 + 1$ nunca se anula. El denominador $x^2 + 2ax + 1$ tiene discriminante $\Delta = 4a^2 - 4 = 4(a^2 - 1)$:
- $|a| < 1$: $\Delta < 0$, no se anula: $\mathrm{Dom} f_a = \mathbb{R}$, **sin asíntotas verticales**.
- $|a| = 1$: raíz doble $x = -a$: **una** asíntota vertical.
- $|a| > 1$: dos raíces $x = -a \pm \sqrt{a^2 - 1}$: **dos** asíntotas verticales.

Como el numerador no se anula nunca, cada raíz del denominador es asíntota vertical. Hay AV $\iff |a| \geq 1 \iff a \in (-\infty, -1] \cup [1, +\infty)$.`,
          r`**Domini.** El numerador $x^2 + 1$ no s’anul·la mai. El denominador $x^2 + 2ax + 1$ té discriminant $\Delta = 4a^2 - 4 = 4(a^2 - 1)$:
- $|a| < 1$: $\Delta < 0$, no s’anul·la: $\mathrm{Dom} f_a = \mathbb{R}$, **sense asímptotes verticals**.
- $|a| = 1$: arrel doble $x = -a$: **una** asímptota vertical.
- $|a| > 1$: dues arrels $x = -a \pm \sqrt{a^2 - 1}$: **dues** asímptotes verticals.

Com que el numerador no s’anul·la mai, cada arrel del denominador és asímptota vertical. Hi ha AV $\iff |a| \geq 1 \iff a \in (-\infty, -1] \cup [1, +\infty)$.`),
        tx(r`**Asíntota horizontal:** mismo grado y coeficientes principales $1$ y $1$: $y = 1$ para todo $a$. Además $$f_a(x) - 1 = \frac{-2ax}{x^2 + 2ax + 1},$$ así que la gráfica solo corta a $y = 1$ en $x = 0$: **todas pasan por $(0, 1)$**.`,
          r`**Asímptota horitzontal:** mateix grau i coeficients principals $1$ i $1$: $y = 1$ per a tot $a$. A més $$f_a(x) - 1 = \frac{-2ax}{x^2 + 2ax + 1},$$ així que la gràfica només talla $y = 1$ a $x = 0$: **totes passen per $(0, 1)$**.`),
        tx(r`**Caso $a = 0$:** $f_0(x) = \frac{x^2 + 1}{x^2 + 1} = 1$. ¡Es la recta horizontal $y = 1$!`,
          r`**Cas $a = 0$:** $f_0(x) = \frac{x^2 + 1}{x^2 + 1} = 1$. És la recta horitzontal $y = 1$!`),
        tx(r`**Derivada** (cociente): $$f_a'(x) = \frac{2x(x^2 + 2ax + 1) - (x^2 + 1)(2x + 2a)}{(x^2 + 2ax + 1)^2} = \frac{2a(x^2 - 1)}{(x^2 + 2ax + 1)^2}.$$ Para $a \neq 0$ los puntos críticos son $x = \pm 1$ (si están en el dominio), con $$f_a(1) = \frac{2}{2 + 2a} = \frac{1}{1 + a}, \qquad f_a(-1) = \frac{1}{1 - a}.$$`,
          r`**Derivada** (quocient): $$f_a'(x) = \frac{2x(x^2 + 2ax + 1) - (x^2 + 1)(2x + 2a)}{(x^2 + 2ax + 1)^2} = \frac{2a(x^2 - 1)}{(x^2 + 2ax + 1)^2}.$$ Per a $a \neq 0$ els punts crítics són $x = \pm 1$ (si són del domini), amb $$f_a(1) = \frac{2}{2 + 2a} = \frac{1}{1 + a}, \qquad f_a(-1) = \frac{1}{1 - a}.$$`),
        tx(r`**Simetría:** $f_{-a}(x) = \frac{x^2 + 1}{x^2 - 2ax + 1} = f_a(-x)$. La gráfica de $f_{-a}$ es la de $f_a$ **reflejada respecto del eje $Y$**: basta estudiar $a > 0$.`,
          r`**Simetria:** $f_{-a}(x) = \frac{x^2 + 1}{x^2 - 2ax + 1} = f_a(-x)$. La gràfica de $f_{-a}$ és la de $f_a$ **reflectida respecte de l’eix $Y$**: n’hi ha prou d’estudiar $a > 0$.`),
        tx(r`(Curvatura, para quien quiera afinar: $f_a''(x) = \dfrac{4a\,(-x^3 + 3x + 2a)}{(x^2 + 2ax + 1)^3}$. Los puntos de inflexión son las raíces de $x^3 - 3x - 2a = 0$ que están en el dominio; para el esbozo basta con la monotonía.)`,
          r`(Curvatura, per a qui vulgui afinar: $f_a''(x) = \dfrac{4a\,(-x^3 + 3x + 2a)}{(x^2 + 2ax + 1)^3}$. Els punts d’inflexió són les arrels de $x^3 - 3x - 2a = 0$ que són al domini; per a l’esbós n’hi ha prou amb la monotonia.)`),
      ],
    },
    {
      id: 'b', statement: tx('**Caso $0 < a < 1$**: por ejemplo $a = \\tfrac12$.', '**Cas $0 < a < 1$**: per exemple $a = \\tfrac12$.'),
      fields: [
        { kind: 'interval', label: tx('Intervalos de **crecimiento** de $f_{1/2}$:', 'Intervals de **creixement** de $f_{1/2}$:'), want: I('(-inf,-1) U (1,inf)'), loose: true },
        pt(tx('**Máximo** relativo de $f_{1/2}$:', '**Màxim** relatiu de $f_{1/2}$:'), [-1, 2], '(-1,\\,2)'),
        pt(tx('**Mínimo** relativo de $f_{1/2}$:', '**Mínim** relatiu de $f_{1/2}$:'), [1, 2 / 3], '\\left(1,\\,\\tfrac23\\right)'),
      ],
      steps: [
        tx(r`$|a| < 1$: dominio $\mathbb{R}$ y el denominador siempre es positivo. Con $a > 0$, $f_a'$ tiene el signo de $x^2 - 1$:`,
          r`$|a| < 1$: domini $\mathbb{R}$ i el denominador sempre és positiu. Amb $a > 0$, $f_a'$ té el signe de $x^2 - 1$:`),
        <SignTable crits={[{ v: -1, tex: '-1' }, { v: 1, tex: '1' }]} rows={[{ tex: '2a', f: () => 1 }, { tex: 'x^2-1', f: (x) => x * x - 1 }]} result={{ tex: "f_a'(x)", f: (x) => x * x - 1 }} />,
        tx(r`**Crece** en $(-\infty, -1) \cup (1, +\infty)$ y **decrece** en $(-1, 1)$. **Máximo** en $\left(-1, \frac{1}{1 - a}\right)$ (por encima de $1$) y **mínimo** en $\left(1, \frac{1}{1 + a}\right)$ (entre $\frac12$ y $1$).`,
          r`**Creix** a $(-\infty, -1) \cup (1, +\infty)$ i **decreix** a $(-1, 1)$. **Màxim** a $\left(-1, \frac{1}{1 - a}\right)$ (per sobre de $1$) i **mínim** a $\left(1, \frac{1}{1 + a}\right)$ (entre $\frac12$ i $1$).`),
        S(tx(r`Para $a = \frac12$: máximo $\left(-1, \frac{1}{1/2}\right) = (-1, 2)$, mínimo $\left(1, \frac{1}{3/2}\right) = \left(1, \frac23\right)$. Viene de $y = 1$ por encima (si $x \to -\infty$, $f - 1 = \frac{-2ax}{\dots} > 0$), sube al máximo, baja cruzando $(0, 1)$ hasta el mínimo y vuelve a $y = 1$ por debajo.`,
          r`Per a $a = \frac12$: màxim $\left(-1, \frac{1}{1/2}\right) = (-1, 2)$, mínim $\left(1, \frac{1}{3/2}\right) = \left(1, \frac23\right)$. Ve de $y = 1$ per sobre (si $x \to -\infty$, $f - 1 = \frac{-2ax}{\dots} > 0$), puja al màxim, baixa creuant $(0, 1)$ fins al mínim i torna a $y = 1$ per sota.`),
          plot2(0.5, [], [{ x: -1, y: 2, color: MAX, label: '(−1, 2)' }, { x: 1, y: 2 / 3, color: MIN, label: '(1, 2/3)' }, { x: 0, y: 1 }])),
      ],
    },
    {
      id: 'c', statement: tx('**Caso $a = 1$.**', '**Cas $a = 1$.**'),
      fields: [
        { kind: 'list', label: L.va, want: [-1], wantTex: 'x = -1' },
        pt(L.min, [1, 0.5], '\\left(1,\\,\\tfrac12\\right)'),
        pt(L.max, null, '\\varnothing'),
      ],
      steps: [
        tx(r`$f_1(x) = \dfrac{x^2 + 1}{(x + 1)^2}$. Asíntota vertical **doble** $x = -1$: el denominador es un cuadrado, $\geq 0$, así que $$\lim_{x \to -1^\pm} f_1(x) = \frac{2}{0^+} = +\infty \quad \text{(por los dos lados)}.$$`,
          r`$f_1(x) = \dfrac{x^2 + 1}{(x + 1)^2}$. Asímptota vertical **doble** $x = -1$: el denominador és un quadrat, $\geq 0$, així que $$\lim_{x \to -1^\pm} f_1(x) = \frac{2}{0^+} = +\infty \quad \text{(pels dos costats)}.$$`),
        tx(r`$$f_1'(x) = \frac{2(x^2 - 1)}{(x + 1)^4} = \frac{2(x - 1)}{(x + 1)^3}.$$ $x = -1$ no es del dominio: el único punto crítico es $x = 1$.`,
          r`$$f_1'(x) = \frac{2(x^2 - 1)}{(x + 1)^4} = \frac{2(x - 1)}{(x + 1)^3}.$$ $x = -1$ no és del domini: l’únic punt crític és $x = 1$.`),
        <SignTable crits={[{ v: -1, tex: '-1' }, { v: 1, tex: '1' }]} rows={[{ tex: 'x-1', f: (x) => x - 1 }, { tex: '(x+1)^3', f: (x) => (x + 1) ** 3 }]} result={{ tex: "f_1'(x)", f: (x) => (2 * (x - 1)) / (x + 1) ** 3 }} />,
        S(tx(r`Crece en $(-\infty, -1) \cup (1, +\infty)$, decrece en $(-1, 1)$. **Mínimo** $\left(1, \frac12\right)$; **no hay máximo** (el candidato $x = -1$ es la asíntota).`,
          r`Creix a $(-\infty, -1) \cup (1, +\infty)$, decreix a $(-1, 1)$. **Mínim** $\left(1, \frac12\right)$; **no hi ha màxim** (el candidat $x = -1$ és l’asímptota).`),
          plot2(1, [-1], [{ x: 1, y: 0.5, color: MIN, label: '(1, 1/2)' }, { x: 0, y: 1 }])),
      ],
    },
    {
      id: 'd', statement: tx('**Caso $a > 1$**: por ejemplo $a = 2$.', '**Cas $a > 1$**: per exemple $a = 2$.'),
      fields: [
        { kind: 'list', label: tx('Asíntotas verticales de $f_2$:', 'Asímptotes verticals de $f_2$:'), want: [-2 - S3, -2 + S3], wantTex: 'x = -2 \\pm \\sqrt3' },
        pt(tx('**Máximo** relativo de $f_2$:', '**Màxim** relatiu de $f_2$:'), [-1, -1], '(-1,\\,-1)'),
        pt(tx('**Mínimo** relativo de $f_2$:', '**Mínim** relatiu de $f_2$:'), [1, 1 / 3], '\\left(1,\\,\\tfrac13\\right)'),
      ],
      steps: [
        tx(r`Dos asíntotas verticales $r_{1,2} = -a \mp \sqrt{a^2 - 1}$. Su producto es $1$ y su suma $-2a < 0$: las dos son negativas, una menor que $-1$ y otra entre $-1$ y $0$. Entre ellas el denominador es **negativo** (por ejemplo $x^2 + 2ax + 1 = 2 - 2a < 0$ en $x = -1$).`,
          r`Dues asímptotes verticals $r_{1,2} = -a \mp \sqrt{a^2 - 1}$. El seu producte és $1$ i la suma $-2a < 0$: totes dues són negatives, una més petita que $-1$ i l’altra entre $-1$ i $0$. Entre elles el denominador és **negatiu** (per exemple $x^2 + 2ax + 1 = 2 - 2a < 0$ a $x = -1$).`),
        tx(r`Límites laterales (numerador $> 0$): $$\lim_{x \to r_1^-} f = +\infty,\quad \lim_{x \to r_1^+} f = -\infty,\quad \lim_{x \to r_2^-} f = -\infty,\quad \lim_{x \to r_2^+} f = +\infty.$$`,
          r`Límits laterals (numerador $> 0$): $$\lim_{x \to r_1^-} f = +\infty,\quad \lim_{x \to r_1^+} f = -\infty,\quad \lim_{x \to r_2^-} f = -\infty,\quad \lim_{x \to r_2^+} f = +\infty.$$`),
        tx(r`Monotonía igual que antes ($a > 0$): crece si $|x| > 1$, decrece si $|x| < 1$ (fuera de las asíntotas). **Máximo** en $\left(-1, \frac{1}{1 - a}\right)$, que ahora es **negativo** (la rama central está por debajo del eje), y **mínimo** en $\left(1, \frac{1}{1 + a}\right)$.`,
          r`Monotonia igual que abans ($a > 0$): creix si $|x| > 1$, decreix si $|x| < 1$ (fora de les asímptotes). **Màxim** a $\left(-1, \frac{1}{1 - a}\right)$, que ara és **negatiu** (la branca central és per sota de l’eix), i **mínim** a $\left(1, \frac{1}{1 + a}\right)$.`),
        S(tx(r`Para $a = 2$: $x^2 + 4x + 1 = 0 \iff x = -2 \pm \sqrt3$ ($\approx -3{,}73$ y $-0{,}27$). Máximo $(-1, -1)$, mínimo $\left(1, \frac13\right)$.`,
          r`Per a $a = 2$: $x^2 + 4x + 1 = 0 \iff x = -2 \pm \sqrt3$ ($\approx -3{,}73$ i $-0{,}27$). Màxim $(-1, -1)$, mínim $\left(1, \frac13\right)$.`),
          plot2(2, [-2 - S3, -2 + S3], [{ x: -1, y: -1, color: MAX, label: '(−1, −1)' }, { x: 1, y: 1 / 3, color: MIN, label: '(1, 1/3)' }, { x: 0, y: 1 }])),
      ],
    },
    {
      id: 'e', statement: tx('**Caso $a < 0$**: por ejemplo $a = -2$.', '**Cas $a < 0$**: per exemple $a = -2$.'),
      fields: [
        { kind: 'list', label: tx('Asíntotas verticales de $f_{-2}$:', 'Asímptotes verticals de $f_{-2}$:'), want: [2 - S3, 2 + S3], wantTex: 'x = 2 \\pm \\sqrt3' },
        pt(tx('**Máximo** relativo de $f_{-2}$:', '**Màxim** relatiu de $f_{-2}$:'), [1, -1], '(1,\\,-1)'),
        pt(tx('**Mínimo** relativo de $f_{-2}$:', '**Mínim** relatiu de $f_{-2}$:'), [-1, 1 / 3], '\\left(-1,\\,\\tfrac13\\right)'),
      ],
      steps: [
        tx(r`Por la simetría $f_{-a}(x) = f_a(-x)$, la gráfica de $f_{-2}$ es la de $f_2$ reflejada respecto del eje $Y$: todo lo que estaba en $x$ pasa a $-x$.`,
          r`Per la simetria $f_{-a}(x) = f_a(-x)$, la gràfica de $f_{-2}$ és la de $f_2$ reflectida respecte de l’eix $Y$: tot el que era a $x$ passa a $-x$.`),
        tx(r`Comprobación con la derivada: $f_a'(x) = \frac{2a(x^2 - 1)}{(\dots)^2}$ con $a < 0$ tiene el signo **contrario** a $x^2 - 1$: ahora el **máximo** está en $x = 1$ y el **mínimo** en $x = -1$. Para $a = -2$: $f(1) = \frac{1}{1 + a} = -1$ y $f(-1) = \frac{1}{1 - a} = \frac13$.`,
          r`Comprovació amb la derivada: $f_a'(x) = \frac{2a(x^2 - 1)}{(\dots)^2}$ amb $a < 0$ té el signe **contrari** a $x^2 - 1$: ara el **màxim** és a $x = 1$ i el **mínim** a $x = -1$. Per a $a = -2$: $f(1) = \frac{1}{1 + a} = -1$ i $f(-1) = \frac{1}{1 - a} = \frac13$.`),
        S(tx(r`Asíntotas verticales: $x^2 - 4x + 1 = 0 \iff x = 2 \pm \sqrt3$. Resumen de todos los casos: $|a| < 1$ sin AV; $|a| = 1$ una AV doble; $|a| > 1$ dos AV; $a = 0$ recta $y = 1$.`,
          r`Asímptotes verticals: $x^2 - 4x + 1 = 0 \iff x = 2 \pm \sqrt3$. Resum de tots els casos: $|a| < 1$ sense AV; $|a| = 1$ una AV doble; $|a| > 1$ dues AV; $a = 0$ recta $y = 1$.`),
          plot2(-2, [2 - S3, 2 + S3], [{ x: 1, y: -1, color: MAX, label: '(1, −1)' }, { x: -1, y: 1 / 3, color: MIN, label: '(−1, 1/3)' }, { x: 0, y: 1 }])),
      ],
    },
  ],
};

/* ======================= Ejercicio 3 ======================= */

/** f_a(x) = 3x/(x³ + a) */
export const f3 = (a: number) => (x: number) => (3 * x) / (x ** 3 + a);
const C2 = Math.cbrt(2), C4 = Math.cbrt(4);

const plot3 = (a: number, pts: { x: number; y: number; color?: string; label?: string }[]) => (
  <Plot xr={[-5, 5]} yr={[-4, 4]} fns={[{ f: f3(a), label: `y = f(x), a = ${a}`.replace('-', '−') }]} vlines={[{ x: -Math.cbrt(a), color: 'var(--c2)' }]} points={pts} />
);

export const ex3: Exercise = {
  n: 3, block: 2,
  title: tx('Familia $\\frac{3x}{x^3+a}$', 'Família $\\frac{3x}{x^3+a}$'),
  intro: tx(
    r`Dado $a \in \mathbb{R}$, representa gráficamente las funciones: $$f_a(x) = \frac{3x}{x^3 + a}.$$`,
    r`Donat $a \in \mathbb{R}$, representa gràficament les funcions: $$f_a(x) = \frac{3x}{x^3 + a}.$$`),
  gens: ['famVA', 'monot', 'curv'],
  widget: <Ex3Widget />,
  parts: [
    {
      id: 'a', statement: tx('**Caso $a = 0$.**', '**Cas $a = 0$.**'),
      fields: [
        { kind: 'list', label: L.va, want: [0], wantTex: 'x = 0' },
        { kind: 'number', label: tx('Asíntota horizontal:', 'Asímptota horitzontal:'), prefixTex: 'y =', want: 0, wantTex: '0' },
        { kind: 'interval', label: L.inc, want: I('(-inf,0)'), loose: true },
        { kind: 'interval', label: L.dec, want: I('(0,inf)'), loose: true },
      ],
      steps: [
        tx(r`$f_0(x) = \dfrac{3x}{x^3}$, definida para $x \neq 0$. Simplificando, $f_0(x) = \dfrac{3}{x^2}$ ($x \neq 0$): es par y siempre positiva.`,
          r`$f_0(x) = \dfrac{3x}{x^3}$, definida per a $x \neq 0$. Simplificant, $f_0(x) = \dfrac{3}{x^2}$ ($x \neq 0$): és parella i sempre positiva.`),
        tx(r`**AV** $x = 0$: $\lim_{x \to 0^\pm} \frac{3}{x^2} = +\infty$. **AH** $y = 0$: $\lim_{x \to \pm\infty} \frac{3}{x^2} = 0^+$.`,
          r`**AV** $x = 0$: $\lim_{x \to 0^\pm} \frac{3}{x^2} = +\infty$. **AH** $y = 0$: $\lim_{x \to \pm\infty} \frac{3}{x^2} = 0^+$.`),
        S(tx(r`$f_0'(x) = -\frac{6}{x^3}$: **crece** en $(-\infty, 0)$ y **decrece** en $(0, +\infty)$. Sin extremos. $f_0''(x) = \frac{18}{x^4} > 0$: **convexa** en las dos ramas.`,
          r`$f_0'(x) = -\frac{6}{x^3}$: **creix** a $(-\infty, 0)$ i **decreix** a $(0, +\infty)$. Sense extrems. $f_0''(x) = \frac{18}{x^4} > 0$: **convexa** a les dues branques.`),
          <Plot xr={[-5, 5]} yr={[-2, 8]} fns={[{ f: (x) => 3 / (x * x), label: 'y = 3/x²' }]} vlines={[{ x: 0, color: 'var(--c2)' }]} />),
      ],
    },
    {
      id: 'b', statement: tx('**Caso $a \\neq 0$** (estudio general) y, en concreto, $a = 2$.', '**Cas $a \\neq 0$** (estudi general) i, en concret, $a = 2$.'),
      fields: [
        { kind: 'list', label: tx('Asíntotas verticales de $f_2$:', 'Asímptotes verticals de $f_2$:'), want: [-C2], wantTex: 'x = -\\sqrt[3]{2}' },
        { kind: 'interval', label: tx('Intervalos de **crecimiento** de $f_2$:', 'Intervals de **creixement** de $f_2$:'), want: [iv(-Infinity, -C2, false, false, undefined, '-\\sqrt[3]{2}'), iv(-C2, 1, false, false, '-\\sqrt[3]{2}')], loose: true },
        { kind: 'interval', label: tx('Intervalos de **decrecimiento** de $f_2$:', 'Intervals de **decreixement** de $f_2$:'), want: I('(1,inf)'), loose: true },
        pt(tx('**Máximo** relativo de $f_2$:', '**Màxim** relatiu de $f_2$:'), [1, 1], '(1,\\,1)'),
        pt(tx('Punto de **inflexión** de $f_2$:', 'Punt d’**inflexió** de $f_2$:'), [C4, C4 / 2], '\\left(\\sqrt[3]{4},\\, \\tfrac{\\sqrt[3]{4}}{2}\\right)'),
      ],
      steps: [
        tx(r`**Dominio:** $x^3 + a \neq 0 \iff x \neq -\sqrt[3]{a}$. En $x = -\sqrt[3]{a}$ el numerador vale $-3\sqrt[3]{a} \neq 0$: **asíntota vertical** $x = -\sqrt[3]{a}$. **Corte:** solo el origen, $f_a(0) = 0$.`,
          r`**Domini:** $x^3 + a \neq 0 \iff x \neq -\sqrt[3]{a}$. A $x = -\sqrt[3]{a}$ el numerador val $-3\sqrt[3]{a} \neq 0$: **asímptota vertical** $x = -\sqrt[3]{a}$. **Tall:** només l’origen, $f_a(0) = 0$.`),
        tx(r`**Asíntota horizontal** $y = 0$: grado $1$ arriba, $3$ abajo, $\lim_{x \to \pm\infty} \frac{3x}{x^3 + a} = 0$ (por arriba en los dos lados: se comporta como $\frac{3}{x^2}$).`,
          r`**Asímptota horitzontal** $y = 0$: grau $1$ a dalt, $3$ a baix, $\lim_{x \to \pm\infty} \frac{3x}{x^3 + a} = 0$ (per dalt als dos costats: es comporta com $\frac{3}{x^2}$).`),
        tx(r`$$f_a'(x) = \frac{3(x^3 + a) - 3x \cdot 3x^2}{(x^3 + a)^2} = \frac{3(a - 2x^3)}{(x^3 + a)^2}.$$ Se anula en $x_0 = \sqrt[3]{a/2}$. Positiva si $x^3 < \frac a2$ (es decir, $x < x_0$) y negativa si $x > x_0$: **máximo** en $x_0$, con $$f_a(x_0) = \frac{3x_0}{\frac a2 + a} = \frac{2x_0}{a} = \frac{2x_0}{2x_0^3} = \frac{1}{x_0^2} > 0.$$`,
          r`$$f_a'(x) = \frac{3(x^3 + a) - 3x \cdot 3x^2}{(x^3 + a)^2} = \frac{3(a - 2x^3)}{(x^3 + a)^2}.$$ S’anul·la a $x_0 = \sqrt[3]{a/2}$. Positiva si $x^3 < \frac a2$ (és a dir, $x < x_0$) i negativa si $x > x_0$: **màxim** a $x_0$, amb $$f_a(x_0) = \frac{3x_0}{\frac a2 + a} = \frac{2x_0}{a} = \frac{2x_0}{2x_0^3} = \frac{1}{x_0^2} > 0.$$`),
        tx(r`$$f_a''(x) = \frac{18x^2\,(x^3 - 2a)}{(x^3 + a)^3}.$$ En $x = 0$ se anula pero **no cambia de signo** ($x^2 \geq 0$): no es inflexión. **Punto de inflexión** en $x = \sqrt[3]{2a}$, con $f_a\left(\sqrt[3]{2a}\right) = \frac{3\sqrt[3]{2a}}{3a} = \frac{\sqrt[3]{2a}}{a}$.`,
          r`$$f_a''(x) = \frac{18x^2\,(x^3 - 2a)}{(x^3 + a)^3}.$$ A $x = 0$ s’anul·la però **no canvia de signe** ($x^2 \geq 0$): no és inflexió. **Punt d’inflexió** a $x = \sqrt[3]{2a}$, amb $f_a\left(\sqrt[3]{2a}\right) = \frac{3\sqrt[3]{2a}}{3a} = \frac{\sqrt[3]{2a}}{a}$.`),
        S(tx(r`**Para $a = 2$:** AV $x = -\sqrt[3]{2} \approx -1{,}26$; $x_0 = \sqrt[3]{1} = 1$: **máximo** $(1, 1)$. Inflexión en $x = \sqrt[3]{4} \approx 1{,}59$, punto $\left(\sqrt[3]4, \frac{\sqrt[3]4}{2}\right)$. Signo de $f_2'$:`,
          r`**Per a $a = 2$:** AV $x = -\sqrt[3]{2} \approx -1{,}26$; $x_0 = \sqrt[3]{1} = 1$: **màxim** $(1, 1)$. Inflexió a $x = \sqrt[3]{4} \approx 1{,}59$, punt $\left(\sqrt[3]4, \frac{\sqrt[3]4}{2}\right)$. Signe de $f_2'$:`),
          <SignTable crits={[{ v: -C2, tex: '-\\sqrt[3]{2}' }, { v: 1, tex: '1' }]} rows={[{ tex: '2 - 2x^3', f: (x) => 2 - 2 * x ** 3 }, { tex: '(x^3+2)^2', f: (x) => (x ** 3 + 2) ** 2 }]} result={{ tex: "f_2'(x)", f: (x) => (3 * (2 - 2 * x ** 3)) / (x ** 3 + 2) ** 2 }} />),
        tx(r`Crece en $(-\infty, -\sqrt[3]2) \cup (-\sqrt[3]2, 1)$, decrece en $(1, +\infty)$. Límites laterales en la AV (numerador $3 \cdot (-\sqrt[3]2) < 0$): $\lim_{x \to -\sqrt[3]{2}^-} f_2 = \frac{-}{0^-} = +\infty$, $\ \lim_{x \to -\sqrt[3]{2}^+} f_2 = \frac{-}{0^+} = -\infty$. Curvatura: convexa en $(-\infty, -\sqrt[3]2) \cup (\sqrt[3]4, +\infty)$, cóncava en $(-\sqrt[3]2, \sqrt[3]4)$.`,
          r`Creix a $(-\infty, -\sqrt[3]2) \cup (-\sqrt[3]2, 1)$, decreix a $(1, +\infty)$. Límits laterals a l’AV (numerador $3 \cdot (-\sqrt[3]2) < 0$): $\lim_{x \to -\sqrt[3]{2}^-} f_2 = \frac{-}{0^-} = +\infty$, $\ \lim_{x \to -\sqrt[3]{2}^+} f_2 = \frac{-}{0^+} = -\infty$. Curvatura: convexa a $(-\infty, -\sqrt[3]2) \cup (\sqrt[3]4, +\infty)$, còncava a $(-\sqrt[3]2, \sqrt[3]4)$.`),
        S(tx(r`**Esbozo ($a > 0$):** a la izquierda sube desde $y = 0$ hasta $+\infty$ junto a la AV; la rama derecha viene de $-\infty$, pasa por el origen, llega al máximo $(x_0, 1/x_0^2)$ y baja hacia $y = 0$.`,
          r`**Esbós ($a > 0$):** a l’esquerra puja des de $y = 0$ fins a $+\infty$ al costat de l’AV; la branca dreta ve de $-\infty$, passa per l’origen, arriba al màxim $(x_0, 1/x_0^2)$ i baixa cap a $y = 0$.`),
          plot3(2, [{ x: 1, y: 1, color: MAX, label: '(1, 1)' }, { x: C4, y: C4 / 2, color: INF }, { x: 0, y: 0 }])),
      ],
    },
    {
      id: 'c', statement: tx('**Caso $a < 0$**: por ejemplo $a = -2$.', '**Cas $a < 0$**: per exemple $a = -2$.'),
      fields: [
        { kind: 'list', label: tx('Asíntotas verticales de $f_{-2}$:', 'Asímptotes verticals de $f_{-2}$:'), want: [C2], wantTex: 'x = \\sqrt[3]{2}' },
        { kind: 'interval', label: tx('Intervalos de **crecimiento** de $f_{-2}$:', 'Intervals de **creixement** de $f_{-2}$:'), want: I('(-inf,-1)'), loose: true },
        { kind: 'interval', label: tx('Intervalos de **decrecimiento** de $f_{-2}$:', 'Intervals de **decreixement** de $f_{-2}$:'), want: [iv(-1, C2, false, false, undefined, '\\sqrt[3]{2}'), iv(C2, Infinity, false, false, '\\sqrt[3]{2}')], loose: true },
        pt(tx('**Máximo** relativo de $f_{-2}$:', '**Màxim** relatiu de $f_{-2}$:'), [-1, 1], '(-1,\\,1)'),
      ],
      steps: [
        tx(r`Simetría: $f_{-a}(-x) = \frac{-3x}{-x^3 - a} = \frac{3x}{x^3 + a} = f_a(x)$, es decir, $f_{-a}(x) = f_a(-x)$: la gráfica de $f_{-2}$ es la de $f_2$ **reflejada respecto del eje $Y$**.`,
          r`Simetria: $f_{-a}(-x) = \frac{-3x}{-x^3 - a} = \frac{3x}{x^3 + a} = f_a(x)$, és a dir, $f_{-a}(x) = f_a(-x)$: la gràfica de $f_{-2}$ és la de $f_2$ **reflectida respecte de l’eix $Y$**.`),
        tx(r`Con las fórmulas generales: AV $x = -\sqrt[3]{-2} = \sqrt[3]{2}$; máximo en $x_0 = \sqrt[3]{-1} = -1$, con $f(-1) = \frac{-3}{-1 - 2} = 1$. Como $f'_a$ es positiva para $x < x_0$: **crece** en $(-\infty, -1)$ y **decrece** en $(-1, \sqrt[3]2) \cup (\sqrt[3]2, +\infty)$.`,
          r`Amb les fórmules generals: AV $x = -\sqrt[3]{-2} = \sqrt[3]{2}$; màxim a $x_0 = \sqrt[3]{-1} = -1$, amb $f(-1) = \frac{-3}{-1 - 2} = 1$. Com que $f'_a$ és positiva per a $x < x_0$: **creix** a $(-\infty, -1)$ i **decreix** a $(-1, \sqrt[3]2) \cup (\sqrt[3]2, +\infty)$.`),
        S(tx(r`Inflexión en $x = \sqrt[3]{2a} = -\sqrt[3]{4}$, punto $\left(-\sqrt[3]4, \frac{\sqrt[3]4}{2}\right)$. En la AV: $\lim_{x \to \sqrt[3]{2}^-} f = -\infty$, $\lim_{x \to \sqrt[3]{2}^+} f = +\infty$.`,
          r`Inflexió a $x = \sqrt[3]{2a} = -\sqrt[3]{4}$, punt $\left(-\sqrt[3]4, \frac{\sqrt[3]4}{2}\right)$. A l’AV: $\lim_{x \to \sqrt[3]{2}^-} f = -\infty$, $\lim_{x \to \sqrt[3]{2}^+} f = +\infty$.`),
          plot3(-2, [{ x: -1, y: 1, color: MAX, label: '(−1, 1)' }, { x: -C4, y: C4 / 2, color: INF }, { x: 0, y: 0 }])),
      ],
    },
  ],
};
