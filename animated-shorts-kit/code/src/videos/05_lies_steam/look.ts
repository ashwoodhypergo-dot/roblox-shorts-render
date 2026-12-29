// 05_lies_steam: R6Rants dark night blue + glowing red danger style, TOD cuts synced to exact voice shot starts.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [
  [0, 'rbxnight'],            // hook_steam + lights_out_intro
  [R.ex_classroom, 'rbxdayin'],// ex_classroom
  [R.ex_uncle, 'rbxkitchen'],  // ex_uncle
  [R.ex_friend, 'rbxdayin'],   // ex_friend
  [R.one_rule, 'rbxnight'],    // one_rule
  [R.hero_aarav, 'rbxday'],    // hero_aarav
  [R.dad_advice, 'rbxkitchen'],// dad_advice + flicker_two + knock_door
  [R.peek_glass, 'rbxnight'],  // peek_glass + twist_red_eyes + aarav_lie + climax_blackout + ending_callback
];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
