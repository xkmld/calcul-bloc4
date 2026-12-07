import { tx, type Tx } from '../../i18n/lang';
import type { Exercise, Part } from '../types';
import type { Field } from '../../core/AnswerBox';
import { L, S } from '../shared';
import { Plot } from '../../core/Plot';
import { ApproachTable } from '../widgets';

const r = String.raw;
const same = (s: string): Tx => tx(s, s);
const lim = (want: number | null, wantTex: string): Field[] => [{ kind: 'limit', label: L.limit, want, wantTex }];
const P = (id: string, st: string, fields: Field[], steps: Part['steps'], widget?: Part['widget']): Part => ({ id, statement: same(`$${st}$`), fields, steps, widget });
const LH = (es: string, ca: string) => tx(es, ca);

export const ex4: Exercise = {
  n: 4, block: 3,
  title: tx('Límites con L’Hôpital', 'Límits amb L’Hôpital'),
  intro: tx(
    r`Calcula los siguientes límites. ($\log$ es el logaritmo **neperiano**.)

**Regla de L’Hôpital:** si $\lim \frac{f}{g}$ es $\frac00$ o $\frac{\infty}{\infty}$ y existe $\lim \frac{f'}{g'}$, entonces $\lim \frac{f}{g} = \lim \frac{f'}{g'}$. Antes de aplicarla, **comprueba siempre** que hay indeterminación.`,
    r`Calculeu els límits següents. ($\log$ és el logaritme **neperià**.)

**Regla de L’Hôpital:** si $\lim \frac{f}{g}$ és $\frac00$ o $\frac{\infty}{\infty}$ i existeix $\lim \frac{f'}{g'}$, aleshores $\lim \frac{f}{g} = \lim \frac{f'}{g'}$. Abans d’aplicar-la, **comprova sempre** que hi ha indeterminació.`),
  gens: ['lhop', 'powers'],
  parts: [
    P('a', r`\lim_{x \to 1} \left(\dfrac{1}{\log x} - \dfrac{1}{x - 1}\right)`, lim(0.5, '\\frac12'), [
      LH(r`Cuando $x \to 1$ los dos términos se van a infinito: indeterminación $\infty - \infty$. Hacemos **denominador común**: $$\frac{1}{\log x} - \frac{1}{x - 1} = \frac{x - 1 - \log x}{(x - 1)\log x} \quad \longrightarrow \quad \frac00.$$`,
        r`Quan $x \to 1$ els dos termes se’n van a infinit: indeterminació $\infty - \infty$. Fem **denominador comú**: $$\frac{1}{\log x} - \frac{1}{x - 1} = \frac{x - 1 - \log x}{(x - 1)\log x} \quad \longrightarrow \quad \frac00.$$`),
      LH(r`L’Hôpital: $$\lim_{x \to 1} \frac{1 - \frac1x}{\log x + \frac{x - 1}{x}} = \lim_{x \to 1} \frac{x - 1}{x\log x + x - 1} \quad \text{(multiplicando arriba y abajo por } x\text{)} \quad \longrightarrow \frac00.$$`,
        r`L’Hôpital: $$\lim_{x \to 1} \frac{1 - \frac1x}{\log x + \frac{x - 1}{x}} = \lim_{x \to 1} \frac{x - 1}{x\log x + x - 1} \quad \text{(multiplicant a dalt i a baix per } x\text{)} \quad \longrightarrow \frac00.$$`),
      LH(r`L’Hôpital otra vez: $$\lim_{x \to 1} \frac{1}{\log x + 1 + 1} = \frac{1}{0 + 2} = \frac12.$$`, r`L’Hôpital un altre cop: $$\lim_{x \to 1} \frac{1}{\log x + 1 + 1} = \frac{1}{0 + 2} = \frac12.$$`),
    ], <ApproachTable f={(x) => 1 / Math.log(x) - 1 / (x - 1)} a={1} fTex="\frac{1}{\log x} - \frac{1}{x-1}" />),
    P('b', r`\lim_{x \to 0} \dfrac{x}{\arctan 4x}`, lim(0.25, '\\frac14'), [
      LH(r`$\frac{0}{\arctan 0} = \frac00$. L’Hôpital, con $(\arctan 4x)' = \frac{4}{1 + 16x^2}$: $$\lim_{x \to 0} \frac{1}{\frac{4}{1 + 16x^2}} = \lim_{x \to 0} \frac{1 + 16x^2}{4} = \frac14.$$`,
        r`$\frac{0}{\arctan 0} = \frac00$. L’Hôpital, amb $(\arctan 4x)' = \frac{4}{1 + 16x^2}$: $$\lim_{x \to 0} \frac{1}{\frac{4}{1 + 16x^2}} = \lim_{x \to 0} \frac{1 + 16x^2}{4} = \frac14.$$`),
      LH(r`(Con infinitésimos: $\arctan 4x \sim 4x$, así que $\frac{x}{4x} = \frac14$.)`, r`(Amb infinitèsims: $\arctan 4x \sim 4x$, així que $\frac{x}{4x} = \frac14$.)`),
    ]),
    P('c', r`\lim_{x \to \infty} \left(x e^{1/x} - x\right)`, lim(1, '1'), [
      LH(r`$x e^{1/x} - x = x\left(e^{1/x} - 1\right)$: forma $\infty \cdot 0$. La pasamos a cociente: $$\lim_{x \to \infty} \frac{e^{1/x} - 1}{1/x} \quad \longrightarrow \quad \frac00.$$`,
        r`$x e^{1/x} - x = x\left(e^{1/x} - 1\right)$: forma $\infty \cdot 0$. La passem a quocient: $$\lim_{x \to \infty} \frac{e^{1/x} - 1}{1/x} \quad \longrightarrow \quad \frac00.$$`),
      LH(r`Cambio $t = \frac1x \to 0^+$: $$\lim_{t \to 0^+} \frac{e^t - 1}{t} \overset{\text{L'H}}{=} \lim_{t \to 0^+} \frac{e^t}{1} = 1.$$`, r`Canvi $t = \frac1x \to 0^+$: $$\lim_{t \to 0^+} \frac{e^t - 1}{t} \overset{\text{L'H}}{=} \lim_{t \to 0^+} \frac{e^t}{1} = 1.$$`),
      <Plot xr={[0, 20]} yr={[0, 3]} fns={[{ f: (x) => x * Math.exp(1 / x) - x, label: 'y = x e^{1/x} − x' }, { f: () => 1, dash: true, color: 'var(--muted)', label: 'y = 1' }]} />,
    ]),
    P('d', r`\lim_{x \to \infty} \sqrt{x}\,\sin\left(\dfrac{1}{x}\right)`, lim(0, '0'), [
      LH(r`$\sqrt x \to \infty$ y $\sin\frac1x \to 0$: forma $\infty \cdot 0$. Cambio $t = \frac1x \to 0^+$ ($\sqrt x = \frac{1}{\sqrt t}$): $$\lim_{t \to 0^+} \frac{\sin t}{\sqrt t} \quad \longrightarrow \quad \frac00.$$`,
        r`$\sqrt x \to \infty$ i $\sin\frac1x \to 0$: forma $\infty \cdot 0$. Canvi $t = \frac1x \to 0^+$ ($\sqrt x = \frac{1}{\sqrt t}$): $$\lim_{t \to 0^+} \frac{\sin t}{\sqrt t} \quad \longrightarrow \quad \frac00.$$`),
      LH(r`L’Hôpital: $$\lim_{t \to 0^+} \frac{\cos t}{\frac{1}{2\sqrt t}} = \lim_{t \to 0^+} 2\sqrt t\cos t = 0.$$ (O sin L’Hôpital: $\frac{\sin t}{\sqrt t} = \frac{\sin t}{t}\cdot\sqrt t \to 1 \cdot 0 = 0$.)`,
        r`L’Hôpital: $$\lim_{t \to 0^+} \frac{\cos t}{\frac{1}{2\sqrt t}} = \lim_{t \to 0^+} 2\sqrt t\cos t = 0.$$ (O sense L’Hôpital: $\frac{\sin t}{\sqrt t} = \frac{\sin t}{t}\cdot\sqrt t \to 1 \cdot 0 = 0$.)`),
    ]),
    P('e', r`\lim_{x \to 0^+} (\tan 2x)^x`, lim(1, '1'), [
      LH(r`Base $\tan 2x \to 0^+$, exponente $x \to 0$: indeterminación $0^0$. Tomamos logaritmos: si $L$ es el límite, $$\log L = \lim_{x \to 0^+} x\log(\tan 2x) = \lim_{x \to 0^+} \frac{\log(\tan 2x)}{1/x} \quad \longrightarrow \quad \frac{-\infty}{+\infty}.$$`,
        r`Base $\tan 2x \to 0^+$, exponent $x \to 0$: indeterminació $0^0$. Prenem logaritmes: si $L$ és el límit, $$\log L = \lim_{x \to 0^+} x\log(\tan 2x) = \lim_{x \to 0^+} \frac{\log(\tan 2x)}{1/x} \quad \longrightarrow \quad \frac{-\infty}{+\infty}.$$`),
      LH(r`L’Hôpital, con $\left(\log \tan 2x\right)' = \frac{2\sec^2 2x}{\tan 2x} = \frac{2}{\sin 2x\cos 2x} = \frac{4}{\sin 4x}$: $$\lim_{x \to 0^+} \frac{\frac{4}{\sin 4x}}{-\frac{1}{x^2}} = \lim_{x \to 0^+} \frac{-4x^2}{\sin 4x} = \lim_{x \to 0^+} -x \cdot \frac{4x}{\sin 4x} = 0 \cdot 1 = 0.$$`,
        r`L’Hôpital, amb $\left(\log \tan 2x\right)' = \frac{2\sec^2 2x}{\tan 2x} = \frac{2}{\sin 2x\cos 2x} = \frac{4}{\sin 4x}$: $$\lim_{x \to 0^+} \frac{\frac{4}{\sin 4x}}{-\frac{1}{x^2}} = \lim_{x \to 0^+} \frac{-4x^2}{\sin 4x} = \lim_{x \to 0^+} -x \cdot \frac{4x}{\sin 4x} = 0 \cdot 1 = 0.$$`),
      LH(r`$\log L = 0 \Rightarrow L = e^0 = 1$.`, r`$\log L = 0 \Rightarrow L = e^0 = 1$.`),
    ]),
    P('f', r`\lim_{x \to 0} \dfrac{1 - e^{-2x}}{\sec x}`, lim(0, '0'), [
      LH(r`⚠️ **No hay indeterminación:** el numerador tiende a $1 - e^0 = 0$ y el denominador a $\sec 0 = \frac{1}{\cos 0} = 1$. Sustituyendo: $$\lim_{x \to 0} \frac{1 - e^{-2x}}{\sec x} = \frac{0}{1} = 0.$$`,
        r`⚠️ **No hi ha indeterminació:** el numerador tendeix a $1 - e^0 = 0$ i el denominador a $\sec 0 = \frac{1}{\cos 0} = 1$. Substituint: $$\lim_{x \to 0} \frac{1 - e^{-2x}}{\sec x} = \frac{0}{1} = 0.$$`),
      LH(r`Si se aplicara L’Hôpital sin comprobar saldría $\frac{2e^{-2x}}{\sec x\tan x} \to \frac{2}{0}$, que **no** es el límite: L’Hôpital solo vale para $\frac00$ y $\frac\infty\infty$.`,
        r`Si s’apliqués L’Hôpital sense comprovar sortiria $\frac{2e^{-2x}}{\sec x\tan x} \to \frac{2}{0}$, que **no** és el límit: L’Hôpital només val per a $\frac00$ i $\frac\infty\infty$.`),
    ]),
    P('g', r`\lim_{x \to \infty} \left(\dfrac{x}{1 + x}\right)^x`, lim(Math.exp(-1), 'e^{-1}'), [
      LH(r`Base $\frac{x}{1 + x} \to 1$, exponente $\to \infty$: indeterminación $1^\infty$. Logaritmo: $$\log L = \lim_{x \to \infty} x\log\frac{x}{1 + x} = \lim_{x \to \infty} \frac{\log x - \log(1 + x)}{1/x} \quad \longrightarrow \quad \frac00.$$`,
        r`Base $\frac{x}{1 + x} \to 1$, exponent $\to \infty$: indeterminació $1^\infty$. Logaritme: $$\log L = \lim_{x \to \infty} x\log\frac{x}{1 + x} = \lim_{x \to \infty} \frac{\log x - \log(1 + x)}{1/x} \quad \longrightarrow \quad \frac00.$$`),
      LH(r`L’Hôpital: $$\lim_{x \to \infty} \frac{\frac1x - \frac{1}{1 + x}}{-\frac{1}{x^2}} = \lim_{x \to \infty} \frac{\frac{1}{x(1 + x)}}{-\frac{1}{x^2}} = \lim_{x \to \infty} \frac{-x}{1 + x} = -1.$$`,
        r`L’Hôpital: $$\lim_{x \to \infty} \frac{\frac1x - \frac{1}{1 + x}}{-\frac{1}{x^2}} = \lim_{x \to \infty} \frac{\frac{1}{x(1 + x)}}{-\frac{1}{x^2}} = \lim_{x \to \infty} \frac{-x}{1 + x} = -1.$$`),
      LH(r`$L = e^{-1} = \frac1e$. (Con la fórmula del $1^\infty$: $e^{\lim x\left(\frac{x}{1+x} - 1\right)} = e^{\lim \frac{-x}{1 + x}} = e^{-1}$.)`, r`$L = e^{-1} = \frac1e$. (Amb la fórmula de l’$1^\infty$: $e^{\lim x\left(\frac{x}{1+x} - 1\right)} = e^{\lim \frac{-x}{1 + x}} = e^{-1}$.)`),
    ]),
    P('h', r`\lim_{x \to \pi/2} \dfrac{\tan x}{\sec^2 x}`, lim(0, '0'), [
      LH(r`Cuando $x \to \pi/2$: $\tan x \to \pm\infty$ y $\sec^2 x \to +\infty$. Indeterminación $\frac\infty\infty$.`, r`Quan $x \to \pi/2$: $\tan x \to \pm\infty$ i $\sec^2 x \to +\infty$. Indeterminació $\frac\infty\infty$.`),
      LH(r`Lo más rápido es **simplificar**: $$\frac{\tan x}{\sec^2 x} = \frac{\sin x}{\cos x}\cdot\cos^2 x = \sin x\cos x \longrightarrow 1 \cdot 0 = 0.$$`,
        r`El més ràpid és **simplificar**: $$\frac{\tan x}{\sec^2 x} = \frac{\sin x}{\cos x}\cdot\cos^2 x = \sin x\cos x \longrightarrow 1 \cdot 0 = 0.$$`),
      LH(r`(Con L’Hôpital: $\frac{\sec^2 x}{2\sec^2 x\tan x} = \frac{1}{2\tan x} \to 0$ por los dos lados.)`, r`(Amb L’Hôpital: $\frac{\sec^2 x}{2\sec^2 x\tan x} = \frac{1}{2\tan x} \to 0$ pels dos costats.)`),
    ]),
    P('i', r`\lim_{x \to 0} \dfrac{1 - \cos x}{x\tan x}`, lim(0.5, '\\frac12'), [
      LH(r`$\frac{1 - 1}{0 \cdot 0} = \frac00$. L’Hôpital: $$\lim_{x \to 0} \frac{\sin x}{\tan x + x\sec^2 x} \quad \longrightarrow \quad \frac00.$$`, r`$\frac{1 - 1}{0 \cdot 0} = \frac00$. L’Hôpital: $$\lim_{x \to 0} \frac{\sin x}{\tan x + x\sec^2 x} \quad \longrightarrow \quad \frac00.$$`),
      LH(r`Otra vez L’Hôpital: $$\lim_{x \to 0} \frac{\cos x}{\sec^2 x + \sec^2 x + 2x\sec^2 x\tan x} = \frac{1}{1 + 1 + 0} = \frac12.$$`, r`Un altre cop L’Hôpital: $$\lim_{x \to 0} \frac{\cos x}{\sec^2 x + \sec^2 x + 2x\sec^2 x\tan x} = \frac{1}{1 + 1 + 0} = \frac12.$$`),
      LH(r`(Con infinitésimos: $1 - \cos x \sim \frac{x^2}{2}$ y $x\tan x \sim x^2$, así que el límite es $\frac12$.)`, r`(Amb infinitèsims: $1 - \cos x \sim \frac{x^2}{2}$ i $x\tan x \sim x^2$, així que el límit és $\frac12$.)`),
    ]),
  ],
};

export const ex5: Exercise = {
  n: 5, block: 3,
  title: tx('Potencias: $0^0$, $\\infty^0$, $1^\\infty$', 'Potències: $0^0$, $\\infty^0$, $1^\\infty$'),
  intro: tx(
    r`Calcula los límites siguientes.

**Método:** si $L = \lim f(x)^{g(x)}$, entonces $\log L = \lim g(x)\log f(x)$, que es de la forma $0 \cdot \infty$ y se resuelve con L’Hôpital. Para $1^\infty$ también sirve $L = e^{\lim g\,(f - 1)}$.`,
    r`Calculeu els límits següents.

**Mètode:** si $L = \lim f(x)^{g(x)}$, aleshores $\log L = \lim g(x)\log f(x)$, que és de la forma $0 \cdot \infty$ i es resol amb L’Hôpital. Per a $1^\infty$ també serveix $L = e^{\lim g\,(f - 1)}$.`),
  gens: ['powers', 'lhop'],
  parts: [
    P('a', r`\lim_{x \to 0^+} x^{2x}`, lim(1, '1'), [
      LH(r`Forma $0^0$. $$\log L = \lim_{x \to 0^+} 2x\log x = \lim_{x \to 0^+} \frac{2\log x}{1/x} \quad \left(\frac{-\infty}{+\infty}\right) \overset{\text{L'H}}{=} \lim_{x \to 0^+} \frac{2/x}{-1/x^2} = \lim_{x \to 0^+} (-2x) = 0.$$`,
        r`Forma $0^0$. $$\log L = \lim_{x \to 0^+} 2x\log x = \lim_{x \to 0^+} \frac{2\log x}{1/x} \quad \left(\frac{-\infty}{+\infty}\right) \overset{\text{L'H}}{=} \lim_{x \to 0^+} \frac{2/x}{-1/x^2} = \lim_{x \to 0^+} (-2x) = 0.$$`),
      LH(r`$L = e^0 = 1$.`, r`$L = e^0 = 1$.`),
    ]),
    P('b', r`\lim_{x \to \infty} x^{1/x}`, lim(1, '1'), [
      LH(r`Forma $\infty^0$. $$\log L = \lim_{x \to \infty} \frac{\log x}{x} \quad \left(\frac\infty\infty\right) \overset{\text{L'H}}{=} \lim_{x \to \infty} \frac{1/x}{1} = 0.$$`, r`Forma $\infty^0$. $$\log L = \lim_{x \to \infty} \frac{\log x}{x} \quad \left(\frac\infty\infty\right) \overset{\text{L'H}}{=} \lim_{x \to \infty} \frac{1/x}{1} = 0.$$`),
      LH(r`$L = e^0 = 1$.`, r`$L = e^0 = 1$.`),
    ]),
    P('c', r`\lim_{x \to 0^+} x^{\sin x}`, lim(1, '1'), [
      LH(r`Forma $0^0$. $$\log L = \lim_{x \to 0^+} \sin x\log x = \lim_{x \to 0^+} \frac{\log x}{1/\sin x} \quad \left(\frac{-\infty}{+\infty}\right).$$`, r`Forma $0^0$. $$\log L = \lim_{x \to 0^+} \sin x\log x = \lim_{x \to 0^+} \frac{\log x}{1/\sin x} \quad \left(\frac{-\infty}{+\infty}\right).$$`),
      LH(r`L’Hôpital, con $\left(\frac{1}{\sin x}\right)' = -\frac{\cos x}{\sin^2 x}$: $$\lim_{x \to 0^+} \frac{1/x}{-\cos x/\sin^2 x} = \lim_{x \to 0^+} -\frac{\sin x}{x}\cdot\frac{\sin x}{\cos x} = -1 \cdot 0 = 0.$$`,
        r`L’Hôpital, amb $\left(\frac{1}{\sin x}\right)' = -\frac{\cos x}{\sin^2 x}$: $$\lim_{x \to 0^+} \frac{1/x}{-\cos x/\sin^2 x} = \lim_{x \to 0^+} -\frac{\sin x}{x}\cdot\frac{\sin x}{\cos x} = -1 \cdot 0 = 0.$$`),
      LH(r`$L = e^0 = 1$.`, r`$L = e^0 = 1$.`),
    ]),
    P('d', r`\lim_{x \to \infty} \left(\dfrac{1 + 5x}{3 + 5x}\right)^{2x - 1}`, lim(Math.exp(-0.8), 'e^{-4/5}'), [
      LH(r`Base $\to \frac55 = 1$, exponente $\to \infty$: $1^\infty$. Usamos $L = e^{\lim g\,(f - 1)}$ con $$f - 1 = \frac{1 + 5x - 3 - 5x}{3 + 5x} = \frac{-2}{3 + 5x}.$$`,
        r`Base $\to \frac55 = 1$, exponent $\to \infty$: $1^\infty$. Fem servir $L = e^{\lim g\,(f - 1)}$ amb $$f - 1 = \frac{1 + 5x - 3 - 5x}{3 + 5x} = \frac{-2}{3 + 5x}.$$`),
      LH(r`$$\lim_{x \to \infty} (2x - 1)\cdot\frac{-2}{3 + 5x} = \lim_{x \to \infty} \frac{-4x + 2}{5x + 3} = -\frac45.$$`, r`$$\lim_{x \to \infty} (2x - 1)\cdot\frac{-2}{3 + 5x} = \lim_{x \to \infty} \frac{-4x + 2}{5x + 3} = -\frac45.$$`),
      LH(r`$L = e^{-4/5}$.`, r`$L = e^{-4/5}$.`),
    ]),
    P('e', r`\lim_{x \to 0^+} (1 + \sin 4x)^{\cot x}`, lim(Math.exp(4), 'e^{4}'), [
      LH(r`Base $\to 1$, exponente $\cot x = \frac{\cos x}{\sin x} \to +\infty$: $1^\infty$. $$\lim_{x \to 0^+} \cot x\cdot\sin 4x = \lim_{x \to 0^+} \cos x\cdot\frac{\sin 4x}{\sin x}.$$`,
        r`Base $\to 1$, exponent $\cot x = \frac{\cos x}{\sin x} \to +\infty$: $1^\infty$. $$\lim_{x \to 0^+} \cot x\cdot\sin 4x = \lim_{x \to 0^+} \cos x\cdot\frac{\sin 4x}{\sin x}.$$`),
      LH(r`$\frac{\sin 4x}{\sin x}$ es $\frac00$; L’Hôpital: $\frac{4\cos 4x}{\cos x} \to 4$. Así que el exponente límite es $1 \cdot 4 = 4$.`, r`$\frac{\sin 4x}{\sin x}$ és $\frac00$; L’Hôpital: $\frac{4\cos 4x}{\cos x} \to 4$. Així que l’exponent límit és $1 \cdot 4 = 4$.`),
      LH(r`$L = e^4$. (Con logaritmos sale igual: $\log(1 + \sin 4x) \sim \sin 4x$.)`, r`$L = e^4$. (Amb logaritmes surt igual: $\log(1 + \sin 4x) \sim \sin 4x$.)`),
    ]),
    P('f', r`\lim_{x \to 1} (2 - x)^{\tan\left(\frac{\pi}{2}x\right)}`, lim(Math.exp(2 / Math.PI), 'e^{2/\\pi}'), [
      LH(r`Base $2 - x \to 1$; exponente $\tan\frac{\pi x}{2} \to +\infty$ por la izquierda y $-\infty$ por la derecha. En los dos casos $1^\infty$: $$\log L = \lim_{x \to 1} \tan\left(\tfrac{\pi}{2}x\right)\,(2 - x - 1) = \lim_{x \to 1} \frac{1 - x}{\cot\left(\frac{\pi}{2}x\right)} \quad \left(\frac00\right).$$`,
        r`Base $2 - x \to 1$; exponent $\tan\frac{\pi x}{2} \to +\infty$ per l’esquerra i $-\infty$ per la dreta. En tots dos casos $1^\infty$: $$\log L = \lim_{x \to 1} \tan\left(\tfrac{\pi}{2}x\right)\,(2 - x - 1) = \lim_{x \to 1} \frac{1 - x}{\cot\left(\frac{\pi}{2}x\right)} \quad \left(\frac00\right).$$`),
      LH(r`L’Hôpital, con $\left(\cot\frac{\pi x}{2}\right)' = -\frac{\pi}{2}\csc^2\frac{\pi x}{2}$: $$\lim_{x \to 1} \frac{-1}{-\frac{\pi}{2}\csc^2\left(\frac{\pi}{2}x\right)} = \frac{1}{\frac{\pi}{2}\cdot 1} = \frac{2}{\pi}.$$ (El mismo valor por los dos lados.)`,
        r`L’Hôpital, amb $\left(\cot\frac{\pi x}{2}\right)' = -\frac{\pi}{2}\csc^2\frac{\pi x}{2}$: $$\lim_{x \to 1} \frac{-1}{-\frac{\pi}{2}\csc^2\left(\frac{\pi}{2}x\right)} = \frac{1}{\frac{\pi}{2}\cdot 1} = \frac{2}{\pi}.$$ (El mateix valor pels dos costats.)`),
      S(LH(r`$L = e^{2/\pi} \approx 1{,}890$.`, r`$L = e^{2/\pi} \approx 1{,}890$.`),
        <Plot xr={[0, 2]} yr={[0, 4]} fns={[{ f: (x) => Math.pow(2 - x, Math.tan((Math.PI / 2) * x)), label: 'y = (2−x)^{tan(πx/2)}' }, { f: () => Math.exp(2 / Math.PI), dash: true, color: 'var(--muted)', label: 'y = e^{2/π}' }]} points={[{ x: 1, y: Math.exp(2 / Math.PI), open: true }]} />),
    ]),
  ],
};

export const ex6: Exercise = {
  n: 6, block: 3,
  title: tx('Parámetros en un límite', 'Paràmetres en un límit'),
  intro: tx(
    r`¿Para qué valores de $a$ y $b$ se cumple que $$\lim_{x \to 0} \left(\frac{\sin 2x}{x^3} + a + \frac{b}{x^2}\right) = 0\ ?$$`,
    r`Per a quins valors d’$a$ i $b$ es compleix que $$\lim_{x \to 0} \left(\frac{\sin 2x}{x^3} + a + \frac{b}{x^2}\right) = 0\ ?$$`),
  gens: ['param', 'lhop'],
  parts: [
    {
      id: '', statement: tx('', ''),
      fields: [
        { kind: 'number', label: same('$a$:'), prefixTex: 'a =', want: 4 / 3, wantTex: '\\frac43' },
        { kind: 'number', label: same('$b$:'), prefixTex: 'b =', want: -2, wantTex: '-2' },
      ],
      steps: [
        tx(r`Ponemos todo sobre $x^3$: $$\frac{\sin 2x}{x^3} + a + \frac{b}{x^2} = \frac{\sin 2x + a x^3 + b x}{x^3}.$$ El numerador tiende a $0$ y el denominador también: $\frac00$, L’Hôpital.`,
          r`Ho posem tot sobre $x^3$: $$\frac{\sin 2x}{x^3} + a + \frac{b}{x^2} = \frac{\sin 2x + a x^3 + b x}{x^3}.$$ El numerador tendeix a $0$ i el denominador també: $\frac00$, L’Hôpital.`),
        tx(r`$$\lim_{x \to 0} \frac{2\cos 2x + 3a x^2 + b}{3x^2}.$$ El denominador $\to 0$ y el numerador $\to 2 + b$. Si $2 + b \neq 0$ el límite sería $\pm\infty$ (no $0$). **Necesariamente $b = -2$**, y entonces vuelve a ser $\frac00$.`,
          r`$$\lim_{x \to 0} \frac{2\cos 2x + 3a x^2 + b}{3x^2}.$$ El denominador $\to 0$ i el numerador $\to 2 + b$. Si $2 + b \neq 0$ el límit seria $\pm\infty$ (no $0$). **Necessàriament $b = -2$**, i aleshores torna a ser $\frac00$.`),
        tx(r`Con $b = -2$, L’Hôpital otra vez: $$\lim_{x \to 0} \frac{-4\sin 2x + 6a x}{6x} = \lim_{x \to 0} \left(-\frac{4\sin 2x}{6x} + a\right) = -\frac{8}{6} + a = a - \frac43.$$ (Usando $\frac{\sin 2x}{x} \to 2$.)`,
          r`Amb $b = -2$, L’Hôpital un altre cop: $$\lim_{x \to 0} \frac{-4\sin 2x + 6a x}{6x} = \lim_{x \to 0} \left(-\frac{4\sin 2x}{6x} + a\right) = -\frac{8}{6} + a = a - \frac43.$$ (Fent servir $\frac{\sin 2x}{x} \to 2$.)`),
        tx(r`Queremos que valga $0$: $a = \frac43$. **Solución: $a = \frac43$, $b = -2$.**

(Con Taylor: $\sin 2x = 2x - \frac{(2x)^3}{6} + O(x^5) = 2x - \frac43 x^3 + \dots$, así que $\frac{\sin 2x}{x^3} = \frac{2}{x^2} - \frac43 + O(x^2)$ y se ve directamente.)`,
          r`Volem que valgui $0$: $a = \frac43$. **Solució: $a = \frac43$, $b = -2$.**

(Amb Taylor: $\sin 2x = 2x - \frac{(2x)^3}{6} + O(x^5) = 2x - \frac43 x^3 + \dots$, així que $\frac{\sin 2x}{x^3} = \frac{2}{x^2} - \frac43 + O(x^2)$ i es veu directament.)`),
        <Plot xr={[-2, 2]} yr={[-1, 1]} fns={[{ f: (x) => Math.sin(2 * x) / x ** 3 + 4 / 3 - 2 / (x * x), label: 'a = 4/3, b = −2' }]} points={[{ x: 0, y: 0, open: true }]} />,
      ],
    },
  ],
};
