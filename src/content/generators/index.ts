import { asymGen, monotGen, curvGen, famVAGen } from './study';
import { lhopGen, powersGen, paramGen } from './limits';
import type { Generator } from './types';

export const GENERATORS: Generator[] = [
  asymGen, monotGen, curvGen,
  famVAGen,
  lhopGen, powersGen, paramGen,
];
export const genById = (id: string) => GENERATORS.find((g) => g.id === id);
