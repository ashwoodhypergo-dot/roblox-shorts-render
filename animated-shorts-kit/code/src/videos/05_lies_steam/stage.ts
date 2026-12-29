// 05_lies_steam staging: Roblox characters live in set.tsx (matching 02_roblox_midnight); stage() provides street cars & clock.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {RobloxP} from '../../engine/chars/roblox';
export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};
export function stage(f: number): Stage {
  const K: CarP[] = [
    {p: [12.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [-13.5, 0, 9.45], ry: Math.PI, col: '#a8443a'},
    {p: [-3, 0, 16.95], ry: 0, col: '#d8b45a'},
  ];
  return {people: [], carts: [], extra: [], cars: K, meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
export function ROBLOX(_f: number): RobloxP[] { return []; }
