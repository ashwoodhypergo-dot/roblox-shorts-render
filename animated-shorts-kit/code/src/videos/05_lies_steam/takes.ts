// 05_lies_steam: 15 R6Rants-style takes (hard cuts, subtle push-ins on key reveals).
// Street: sidewalk z 4.25..8.3, road z 8.3..16.7, clear of houses (z<-1.2, z>26.2) & lamps (x=±9, z=8/17).
// Interiors: ROOM_P = [0, 0, 9], x -2.6..2.6, z 6.8..12.8, H 2.9.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  // 1. Hook: close-up of Aarav/liar puffing bright white steam in the dark night street
  {
    name: 'hook_steam',
    why: 'HOOK: white steam bursts out from a liar mouth in dark night blue',
    keys: [K(R.hook_steam, ['pos:0.0,1.18,6.6,0.48'], 'MCU', 12, 6, 40, {push: 1.12})],
  },
  // 2. Lights out intro: angled wide street view, lamps flicker twice then snap completely off
  {
    name: 'lights_out_intro',
    why: '3 lies in one day = all house & street lights go out forever',
    keys: [K(R.lights_out_intro, ['pos:0.0,1.4,6.8,1.9'], 'WS', -64, 9, 48, {push: 1.07})],
  },
  // 3. Classroom: Rohan (sam) says dog ate homework -> steam fills classroom while Nina laughs
  {
    name: 'ex_classroom',
    why: 'Rohan lies about homework, steam cloud fills classroom',
    keys: [K(R.ex_classroom, ['pos:-0.1,1.08,8.55,0.62'], 'MS', 10, 8, 56, {push: 1.07})],
  },
  // 4. Uncle kitchen: Neighbor Uncle (ollie) denies eating sweets -> steam puff
  {
    name: 'ex_uncle',
    why: 'Neighbor uncle lies in kitchen, steam bursts and moustache gag',
    keys: [K(R.ex_uncle, ['pos:0.0,1.25,9.18,0.5'], 'MCU', 18, 8, 45, {push: 1.08})],
  },
  // 5. Friend bedroom: Friend (sam) blames lag -> bulb flashes bright then snaps dark
  {
    name: 'ex_friend',
    why: 'Friend blames lag and room bulb pops dark',
    keys: [K(R.ex_friend, ['pos:0.05,1.1,8.85,0.58'], 'MS', -12, 8, 54, {push: 1.08})],
  },
  // 6. One rule sign: glowing red-bordered TOWN RULE sign at night
  {
    name: 'one_rule',
    why: 'Glowing red TOWN RULE: 3 LIES = LIGHTS OUT sign in dark street',
    keys: [K(R.one_rule, ['pos:0.0,1.45,7.0,0.75'], 'MS', 8, 5, 42, {push: 1.12})],
  },
  // 7. Hero Aarav: daytime suburb street, Aarav looks worried while kids tease him
  {
    name: 'hero_aarav',
    why: 'Introduce Aarav in daylight — unable to lie, kids call him weak',
    keys: [K(R.hero_aarav, ['pos:0.0,1.12,6.6,1.05'], 'MS', 12, 8, 44, {push: 1.08})],
  },
  // 8. Dad advice: warm kitchen interior, Dad tells Aarav to watch for breath in the dark
  {
    name: 'dad_advice',
    why: 'Dad warns Aarav: in the dark, watch breath, not just steam',
    keys: [K(R.dad_advice, ['pos:0.0,1.28,9.18,0.58'], 'MCU', -18, 8, 46, {push: 1.1})],
  },
  // 9. Flicker two: tense kitchen wide, pendant lamp flickers off twice (2 lies already used!)
  {
    name: 'flicker_two',
    why: 'Two lights flicker off — only 1 lie left tonight',
    keys: [K(R.flicker_two, ['pos:0.0,1.12,9.15,0.55'], 'MS', 10, 7, 56, {push: 1.06})],
  },
  // 10. Knock door: Kabir runs toward the front door, Aarav stops him in front of them
  {
    name: 'knock_door',
    why: 'Knock knock knock at night, Kabir rushes, Aarav blocks him',
    keys: [K(R.knock_door, ['pos:0.0,1.02,9.2,0.55'], 'MS', -10, 7, 56, {push: 1.07})],
  },
  // 11. Peek glass: cold night doorway — Aarav breathes light cold steam on inside, Fake Dad outside with ZERO breath
  {
    name: 'peek_glass',
    why: 'Through the door glass: Aarav has cold breath, Fake Dad has none',
    keys: [K(R.peek_glass, ['pos:0.1,1.25,6.8,1.15'], 'MS', 36, 6, 42, {push: 1.08})],
  },
  // 12. Twist red eyes: terrifying close-up on Fake Dad outside — ZERO breath, glowing red eyes flare!
  {
    name: 'twist_red_eyes',
    why: 'TWIST: Fake Dad eyes glow bright crimson in the dark with zero breath',
    keys: [K(R.twist_red_eyes, ['pos:1.05,1.42,6.8,0.42'], 'CU', -62, 4, 38, {push: 1.15})],
  },
  // 13. Aarav lie: close-up on Aarav closing his eyes beside Kabir, gathering courage for his 1 lie
  {
    name: 'aarav_lie',
    why: 'Aarav shuts his eyes and speaks the only lie he ever saved',
    keys: [K(R.aarav_lie, ['pos:-0.55,1.12,6.8,0.5'], 'MCU', 24, 6, 40, {push: 1.12})],
  },
  // 14. Climax blackout: HUGE steam puff erupts, then total darkness except glowing red eyes
  {
    name: 'climax_blackout',
    why: 'CLIMAX: massive white steam cloud, 3rd lie, all lights snap OFF',
    keys: [K(R.climax_blackout, ['pos:0.25,1.25,6.8,1.3'], 'MS', 26, 7, 44, {push: 1.14})],
  },
  // 15. Ending callback: dark moonlit street, Fake Dad backs away leaving receding red eyes
  {
    name: 'ending_callback',
    why: 'Thing outside backs into darkness; Aarav saved his brother',
    keys: [K(R.ending_callback, ['pos:1.2,1.28,6.8,1.6'], 'MS', 14, 8, 44, {push: 1.06})],
  },
];

export const KICKS: Kick[] = [
  {t: 57.91, a: 0.08, z: 0.5},  // knock 1
  {t: 58.30, a: 0.08, z: 0.5},  // knock 2
  {t: 58.70, a: 0.1, z: 0.6},   // knock 3
  {t: 108.58, a: 0.14, z: 0.8}, // final blackout snap
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [
  {t: 23.42, a: 0.65}, // friend bulb pop flash
  {t: 108.58, a: 0.35},// blackout cut flash
];
