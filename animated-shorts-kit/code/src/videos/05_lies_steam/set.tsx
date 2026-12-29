// 05_lies_steam: "In This Town, Lies Come Out As Steam" (R6Rants dark night blue + glowing red danger style)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Suburb, SUBURB} from '../../engine/kits/suburb/suburb';
import {Bedroom, ROOM} from '../../engine/kits/suburb/bedroom';
import {Roblox, sitHeight, robloxPoint, type RWho, type RExpr, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {ROOM_P} from './solids';
import {TAKES} from './takes';
import {MOUTH} from './mouth';
import {SHOT_REAL as R} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '05_lies_steam/voice.wav', bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// Lip-sync driven directly by voice loudness MOUTH[f] while the character is speaking
const talkAt = (t: number, ranges: [number, number][]) => {
  if (!ranges.some(([a, b]) => t >= a - 0.04 && t <= b + 0.04)) return 0;
  const v = MOUTH[Math.round(t * 30)] ?? 0;
  return v * (0.78 + 0.22 * Math.sin(t * 31));
};

// Exact dialogue/narration ranges synced to voice.wav (final_timings.json)
const HOOK_TALK: [number, number][] = [[0.0, 4.38]];
const ROHAN_TALK: [number, number][] = [[9.94, 13.79]];
const UNCLE_TALK: [number, number][] = [[15.55, 19.02]];
const FRIEND_TALK: [number, number][] = [[20.58, 23.40]];
const AARAV_DAY_TALK: [number, number][] = [[30.60, 41.95]];
const DAD_ADVICE_TALK: [number, number][] = [[42.01, 47.52]];
const FAKE_DAD_DOOR_TALK: [number, number][] = [[59.10, 63.40], [78.80, 81.90]];
const AARAV_DOOR_TALK: [number, number][] = [[75.50, 78.75], [99.80, 104.22]];

// Subject anchor per take for 45-degree FaceKey lighting
const SUBJ: Record<string, THREE.Vector3> = Object.fromEntries(
  TAKES.map((tk) => {
    const m = /pos:([-\d.]+),([-\d.]+),([-\d.]+)/.exec(tk.keys[0].sub[0]);
    return [tk.name, m ? new THREE.Vector3(+m[1], +m[2], +m[3]) : new THREE.Vector3()];
  })
);

/** 1. FaceKey: 45 deg off-camera warm/cool key light so faces never go black at night */
const FaceKey: React.FC<{n: string; cam: THREE.Vector3; i?: number; side?: number; c?: string}> = ({n, cam, i = 2.6, side = 1, c = '#ffe2c4'}) => {
  const s = SUBJ[n];
  if (!s) return null;
  const d = new THREE.Vector3(cam.x - s.x, 0, cam.z - s.z);
  if (d.lengthSq() < 1e-6) d.set(0, 0, 1);
  d.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), side * 0.8);
  return <pointLight position={[s.x + d.x * 1.1, s.y + 0.55, s.z + d.z * 1.1]} intensity={i} distance={3.8} decay={1.7} color={c} />;
};

// Head-space geometry helpers (exact match to roblox.tsx SPECS & FACE_T)
const HEAD_METRICS: Record<string, {stud: number; headW: number; headD: number; headH: number}> = {
  kid:   {stud: 0.285, headW: 1.36, headD: 1.2,  headH: 1.36},
  leo:   {stud: 0.245, headW: 1.46, headD: 1.28, headH: 1.44},
  dad:   {stud: 0.345, headW: 1.26, headD: 1.16, headH: 1.3},
  sam:   {stud: 0.275, headW: 1.34, headD: 1.2,  headH: 1.34},
  nina:  {stud: 0.28,  headW: 1.32, headD: 1.18, headH: 1.34},
  ollie: {stud: 0.335, headW: 1.3,  headD: 1.2,  headH: 1.3},
};

function mouthWorld(c: RobloxP): {p: [number, number, number]; dir: [number, number, number]} {
  const h = robloxPoint(c, 'head');
  const m = HEAD_METRICS[c.who] ?? HEAD_METRICS.kid;
  const yaw = c.ry + (c.look ?? 0);
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  const fwd = (m.headD / 2 + 0.08) * m.stud;
  const dy = (-0.165 * m.headH * 1.02 - 0.02) * m.stud;
  return {p: [h[0] + dx * fwd, h[1] + dy, h[2] + dz * fwd], dir: [dx, 0, dz]};
}

function eyesWorld(c: RobloxP): {l: [number, number, number]; r: [number, number, number]; mid: [number, number, number]; dir: [number, number, number]} {
  const h = robloxPoint(c, 'head');
  const m = HEAD_METRICS[c.who] ?? HEAD_METRICS.kid;
  const yaw = c.ry + (c.look ?? 0);
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  // local +x (character's left) in world = (cos(yaw), -sin(yaw))
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const fwd = (m.headD / 2 + 0.06) * m.stud;
  const eyeOff = 0.1763 * m.headW * 1.02 * m.stud;
  const dy = (0.074 * m.headH * 1.02 - 0.02) * m.stud;
  const mx = h[0] + dx * fwd, my = h[1] + dy, mz = h[2] + dz * fwd;
  return {
    l: [mx + rx * eyeOff, my, mz + rz * eyeOff],
    r: [mx - rx * eyeOff, my, mz - rz * eyeOff],
    mid: [mx + dx * 0.08, my, mz + dz * 0.08],
    dir: [dx, 0, dz],
  };
}

/** 2. SteamPuff: Layered translucent white spheres rising & expanding from a character's mouth for lies */
const SteamPuff: React.FC<{p: [number, number, number]; dir: [number, number, number]; t: number; scale?: number; intensity?: number; fillRoom?: number}> = ({
  p, dir, t, scale = 1, intensity = 1, fillRoom = 0,
}) => {
  if (intensity <= 0.01) return null;
  const puffs = [0, 1, 2, 3, 4, 5, 6];
  return (
    <group>
      {puffs.map((i) => {
        const life = ((t * 0.85 + i / puffs.length) % 1);
        const rad = (0.07 + life * 0.24) * scale;
        const spread = (i % 2 === 0 ? 1 : -1) * Math.sin(life * 4.5 + i) * 0.07 * scale;
        const op = Math.sin(Math.PI * life) * 0.62 * intensity;
        return (
          <mesh
            key={i}
            position={[
              p[0] + dir[0] * (0.08 + life * 0.48 * scale) + spread * dir[2],
              p[1] + life * 0.58 * scale + Math.sin(life * 3 + i) * 0.03,
              p[2] + dir[2] * (0.08 + life * 0.48 * scale) - spread * dir[0],
            ]}
          >
            <sphereGeometry args={[rad, 14, 10]} />
            <meshStandardMaterial color="#f5f9ff" emissive="#a8c4e8" emissiveIntensity={0.85 * intensity} transparent opacity={op} depthWrite={false} roughness={0.9} />
          </mesh>
        );
      })}
      {fillRoom > 0.02 && [[-0.6, 1.3, 0.2], [0.5, 1.5, 0.3], [0.0, 1.8, -0.3], [-0.9, 1.7, -0.2], [0.9, 1.2, 0.0]].map(([ox, oy, oz], j) => (
        <mesh key={'rm' + j} position={[p[0] + ox * 0.8, oy + Math.sin(t * 1.4 + j) * 0.08, p[2] + oz]}>
          <sphereGeometry args={[0.55 + 0.15 * Math.sin(t + j), 12, 10]} />
          <meshStandardMaterial color="#eef4ff" emissive="#a8c4e8" emissiveIntensity={0.45} transparent opacity={0.28 * fillRoom} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** 3. SmallBreath: Subtle cold-air breath puff from Aarav's mouth (and ZERO from Fake Dad!) */
const SmallBreath: React.FC<{p: [number, number, number]; dir: [number, number, number]; t: number}> = ({p, dir, t}) => (
  <group>
    {[0, 1, 2].map((i) => {
      const life = ((t * 0.55 + i / 3) % 1);
      const rad = 0.035 + life * 0.085;
      const op = Math.sin(Math.PI * life) * 0.36;
      return (
        <mesh key={i} position={[p[0] + dir[0] * (0.04 + life * 0.22), p[1] + life * 0.14, p[2] + dir[2] * (0.04 + life * 0.22)]}>
          <sphereGeometry args={[rad, 12, 8]} />
          <meshStandardMaterial color="#e8f3ff" emissive="#a8c4e8" emissiveIntensity={0.45} transparent opacity={op} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** 4. RuleSign: Metal street sign with glowing red border reading TOWN RULE / 3 LIES = / LIGHTS OUT */
const RuleSign: React.FC<{p: [number, number, number]; ry?: number; pulse?: number}> = ({p, ry = 0, pulse = 1}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    g.fillStyle = '#0e1324';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#ff2a2a';
    g.lineWidth = 24;
    g.strokeRect(20, 20, 472, 472);
    g.strokeStyle = 'rgba(255,60,60,0.55)';
    g.lineWidth = 6;
    g.strokeRect(44, 44, 424, 424);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ff5a5a';
    g.font = '900 54px "Archivo Black", Impact, sans-serif';
    g.fillText('TOWN RULE', 256, 132);
    g.fillStyle = '#ffffff';
    g.font = '900 84px "Archivo Black", Impact, sans-serif';
    g.fillText('3 LIES =', 256, 260);
    g.fillStyle = '#ff2a2a';
    g.shadowColor = '#ff2a2a';
    g.shadowBlur = 22;
    g.font = '900 64px "Archivo Black", Impact, sans-serif';
    g.fillText('LIGHTS OUT', 256, 382);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* metal post */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 2.2, 12]} />
        <meshStandardMaterial color="#3c4352" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* glowing red outer frame */}
      <mesh position={[0, 1.72, 0.03]}>
        <boxGeometry args={[0.98, 0.98, 0.05]} />
        <meshStandardMaterial color="#ff2a2a" emissive="#ff2a2a" emissiveIntensity={2.1 * pulse} roughness={0.3} />
      </mesh>
      {/* sign face */}
      <mesh position={[0, 1.72, 0.062]}>
        <planeGeometry args={[0.88, 0.88]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.95} roughness={0.4} />
      </mesh>
      <pointLight position={[0, 1.72, 0.65]} intensity={4.5 * pulse} distance={4.5} decay={1.7} color="#ff3a3a" />
    </group>
  );
};

/** 5. RedEyesGlow: Two bright red glowing spheres + red pointLight over Fake Dad's eyes */
const RedEyesGlow: React.FC<{c: RobloxP; intensity: number}> = ({c, intensity}) => {
  if (intensity <= 0.01) return null;
  const e = eyesWorld(c);
  return (
    <group>
      <mesh position={e.l}>
        <sphereGeometry args={[0.032, 12, 10]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff1111" emissiveIntensity={3.5 * intensity} toneMapped={false} />
      </mesh>
      <mesh position={e.r}>
        <sphereGeometry args={[0.032, 12, 10]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff1111" emissiveIntensity={3.5 * intensity} toneMapped={false} />
      </mesh>
      <pointLight position={e.mid} intensity={3.2 * intensity} distance={2.8} decay={1.8} color="#ff1a1a" />
    </group>
  );
};

/** 6. ClassroomProps: Simple chalkboard + 2 desks inside Bedroom kids room for ex_classroom */
const ClassroomProps: React.FC<{p: [number, number, number]}> = ({p}) => {
  const boardTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#1f3b2e';
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#7e5233';
    g.lineWidth = 18;
    g.strokeRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = 'bold 42px "Archivo Black", sans-serif';
    g.textAlign = 'center';
    g.fillText('HOMEWORK DUE', 256, 98);
    g.font = 'bold 34px "Archivo Black", sans-serif';
    g.fillStyle = '#ffdf7e';
    g.fillText('NO LIES!', 256, 174);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const [rx, , rz] = p;
  return (
    <group position={[rx, 0, rz]}>
      {/* chalkboard on back wall */}
      <mesh position={[0.8, 1.62, -2.09]}>
        <boxGeometry args={[2.1, 1.05, 0.06]} />
        <meshStandardMaterial color="#6e482b" roughness={0.7} />
      </mesh>
      <mesh position={[0.8, 1.62, -2.055]}>
        <planeGeometry args={[1.95, 0.92]} />
        <meshStandardMaterial map={boardTex} roughness={0.9} />
      </mesh>
      {/* 2 student desks */}
      {[-0.65, 0.55].map((dx, i) => (
        <group key={i} position={[dx, 0, 0.1]}>
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.06, 0.52]} />
            <meshStandardMaterial color="#c9965b" roughness={0.55} />
          </mesh>
          {[[-0.34, -0.21], [0.34, -0.21], [-0.34, 0.21], [0.34, 0.21]].map(([lx, lz], j) => (
            <mesh key={j} position={[lx, 0.3, lz]} castShadow>
              <boxGeometry args={[0.05, 0.6, 0.05]} />
              <meshStandardMaterial color="#4a4e58" metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Glass-panel doorway dividing Aarav/Kabir (inside, x < doorX) from Fake Dad (outside, x > doorX) */
const GlassDoorway: React.FC<{x: number; z: number; warmGlow?: number}> = ({x, z, warmGlow = 1}) => (
  <group position={[x, 0, z]}>
    {/* frame pillars */}
    <mesh position={[0, 1.15, -0.62]} castShadow>
      <boxGeometry args={[0.16, 2.3, 0.18]} />
      <meshStandardMaterial color="#3c2f26" roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.15, 0.62]} castShadow>
      <boxGeometry args={[0.16, 2.3, 0.18]} />
      <meshStandardMaterial color="#3c2f26" roughness={0.75} />
    </mesh>
    <mesh position={[0, 2.32, 0]} castShadow>
      <boxGeometry args={[0.18, 0.16, 1.42]} />
      <meshStandardMaterial color="#3c2f26" roughness={0.75} />
    </mesh>
    {/* lower solid wood panel */}
    <mesh position={[0, 0.48, 0]} castShadow>
      <boxGeometry args={[0.08, 0.96, 1.08]} />
      <meshStandardMaterial color="#593c28" roughness={0.7} />
    </mesh>
    {/* thin clear frosted upper glass pane (lets Fake Dad & glowing red eyes shine through clearly!) */}
    <mesh position={[0, 1.54, 0]}>
      <boxGeometry args={[0.02, 1.16, 1.02]} />
      <meshPhysicalMaterial color="#a8c4e8" transparent opacity={0.18} roughness={0.12} metalness={0.05} />
    </mesh>
    {/* thin cross muntins around the pane */}
    <mesh position={[0, 2.18, 0]}>
      <boxGeometry args={[0.08, 0.12, 1.08]} />
      <meshStandardMaterial color="#593c28" roughness={0.7} />
    </mesh>
    {/* indoor porch light spill */}
    {warmGlow > 0.02 && <pointLight position={[-0.75, 2.1, 0.25]} intensity={6.5 * warmGlow} distance={5.5} decay={1.6} color="#ffcf88" />}
  </group>
);

const NIGHT_OUT = ['hook_steam', 'lights_out_intro', 'one_rule', 'peek_glass', 'twist_red_eyes', 'aarav_lie', 'climax_blackout', 'ending_callback'];
const DAY_OUT = ['hero_aarav'];

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const sh = shotAt(f), t = f / 30, n = sh.name;
  const [rx, , rz] = ROOM_P;

  // ---- OUTDOOR NIGHT SCENES (hook, lights_out_intro, one_rule, door glass twist, climax blackout, ending)
  if (NIGHT_OUT.includes(n)) {
    let lampsOff = false;
    let lampMul = 1;
    if (n === 'lights_out_intro') {
      // Flicker at 7.5s & 8.1s, completely OFF at 8.6s
      const fl1 = t > 7.5 && t < 7.72;
      const fl2 = t > 8.1 && t < 8.32;
      if (t >= 8.6) { lampsOff = true; lampMul = 0; }
      else if (fl1 || fl2) { lampsOff = true; lampMul = 0.08; }
    } else if (n === 'climax_blackout') {
      // Total blackout right on "खट!" (108.58s)
      if (t >= 108.58) { lampsOff = true; lampMul = 0; }
    } else if (n === 'ending_callback') {
      lampsOff = true;
      lampMul = 0;
    }

    const people: RobloxP[] = [];
    let steamSpec: {p: [number, number, number]; dir: [number, number, number]; scale: number; intensity: number} | null = null;
    let breathSpec: {p: [number, number, number]; dir: [number, number, number]} | null = null;
    let fakeDad: RobloxP | null = null;
    let redEyeIntensity = 0;

    if (n === 'hook_steam') {
      const aarav: RobloxP = {
        who: 'sam', p: [0.0, 0, 6.6], ry: 0.15, t, blink: true, expr: 'wow',
        talk: talkAt(t, HOOK_TALK), nod: 0.06,
      };
      people.push(aarav);
      const mw = mouthWorld(aarav);
      steamSpec = {p: mw.p, dir: mw.dir, scale: 1.15, intensity: sm((t - 0.6) / 0.5)};
    }

    if (n === 'lights_out_intro') {
      people.push({who: 'kid', p: [-0.8, 0, 6.5], ry: 0.35, t, blink: true, expr: t >= 8.6 ? 'scared' : 'worried'});
      people.push({who: 'sam', p: [0.9, 0, 6.3], ry: -0.4, t, blink: true, expr: t >= 8.6 ? 'scared' : 'neutral'});
    }

    if (n === 'one_rule') {
      // Kid stands next to the glowing red TOWN RULE sign
      people.push({who: 'kid', p: [-1.0, 0, 6.8], ry: 0.55, t, blink: true, expr: 'worried', lean: 0.06});
    }

    // Door confrontation scenes: Aarav (+Kabir) inside (-x), glass doorway at x=0.25, Fake Dad outside (+x)
    const isDoor = ['peek_glass', 'twist_red_eyes', 'aarav_lie', 'climax_blackout', 'ending_callback'].includes(n);
    if (isDoor) {
      const retreat = n === 'ending_callback' ? sm((t - R.ending_callback) / 5.2) * 3.1 : 0;
      const dadX = 1.05 + retreat;
      const eyeRamp = n === 'twist_red_eyes'
        ? clamp01(0.35 + sm((t - 89.2) / 0.8) * 0.95)
        : n === 'climax_blackout' || n === 'ending_callback'
          ? 1.15
          : n === 'aarav_lie'
            ? 0.95
            : 0.0;
      redEyeIntensity = eyeRamp;

      const aaravExpr: RExpr = n === 'aarav_lie'
        ? (t > 97.5 ? 'sleep' : 'scared') // shuts his eyes to speak his 1 lie!
        : n === 'climax_blackout'
          ? (t < 108.5 ? 'angry' : 'wow')
          : n === 'ending_callback'
            ? 'worried'
            : 'scared';

      const aarav: RobloxP = {
        who: 'kid',
        p: [-0.55, 0, 6.8],
        ry: Math.PI / 2,
        t,
        blink: n !== 'aarav_lie',
        expr: aaravExpr,
        lean: n === 'peek_glass' ? 0.14 : 0.06,
        talk: talkAt(t, AARAV_DOOR_TALK),
      };
      people.push(aarav);

      // Kabir (little brother) behind Aarav, pulling his shirt in aarav_lie/climax
      people.push({
        who: 'leo',
        p: [-1.12, 0, 7.12],
        ry: Math.PI / 2 + 0.15,
        t,
        blink: true,
        expr: n === 'ending_callback' ? 'worried' : 'scared',
        lean: n === 'aarav_lie' ? 0.16 : 0.05,
      });

      // Fake Dad outside — ZERO breath!
      fakeDad = {
        who: 'dad',
        p: [dadX, 0, 6.8],
        ry: -Math.PI / 2,
        t,
        blink: false, // unblinking eerie stare!
        expr: n === 'twist_red_eyes' && t > 89.2 ? 'blank' : 'smile',
        talk: talkAt(t, FAKE_DAD_DOOR_TALK),
        walk: n === 'ending_callback' ? retreat / 0.56 : 0,
        stepLen: 0.56,
        stride: n === 'ending_callback' ? 1 : 0,
      };
      people.push(fakeDad);

      // Cold breath ONLY from Aarav during peek_glass & twist_red_eyes (ZERO from Fake Dad!)
      if (n === 'peek_glass' || n === 'twist_red_eyes') {
        const mw = mouthWorld(aarav);
        breathSpec = {p: mw.p, dir: mw.dir};
      }
      // MASSIVE white steam cloud erupts when Aarav speaks his 3rd lie ("फुस्स!" at 104.22s)!
      if (n === 'climax_blackout') {
        const mw = mouthWorld(aarav);
        steamSpec = {
          p: mw.p,
          dir: mw.dir,
          scale: 2.35,
          intensity: sm((t - R.climax_blackout) / 0.25) * (1 - sm((t - 109.8) / 1.5)),
        };
      }
    }

    return (
      <>
        <Suburb night lampsOff={lampsOff} />
        {SUBURB.lampsX.map((x) => (
          <pointLight key={x} position={[x, 3.9, 7.3]} intensity={26 * lampMul} distance={16} decay={1.6} color="#ffcf88" />
        ))}
        {/* eerie blue moonlight wash so silhouettes remain readable during total blackout */}
        {lampsOff && <pointLight position={[0.4, 3.2, 9.5]} intensity={3.2} distance={14} decay={1.5} color="#4c6fb8" />}
        {n === 'one_rule' && <RuleSign p={[0.0, 0, 7.0]} ry={0.08} pulse={0.85 + 0.25 * Math.sin(t * 5.0)} />}
        {isDoor && <GlassDoorway x={0.25} z={6.8} warmGlow={lampMul} />}
        {people.map((c, i) => <Roblox key={'npp' + i + c.who} c={c} />)}
        {steamSpec && <SteamPuff p={steamSpec.p} dir={steamSpec.dir} t={t} scale={steamSpec.scale} intensity={steamSpec.intensity} />}
        {breathSpec && <SmallBreath p={breathSpec.p} dir={breathSpec.dir} t={t} />}
        {fakeDad && redEyeIntensity > 0.01 && <RedEyesGlow c={fakeDad} intensity={redEyeIntensity} />}
        {lampMul > 0.05 && <FaceKey n={n} cam={cam} i={n === 'twist_red_eyes' ? 1.5 : 2.5} c={n === 'one_rule' ? '#ffd0c4' : '#ffe2c4'} />}
        {lampsOff && isDoor && <FaceKey n={n} cam={cam} i={0.85} c="#7a9ce0" />}
      </>
    );
  }

  // ---- OUTDOOR DAY STREET (hero_aarav)
  if (DAY_OUT.includes(n)) {
    const aarav: RobloxP = {
      who: 'kid', p: [0.0, 0, 6.6], ry: 0.1, t, blink: true,
      expr: t < 35.0 ? 'worried' : 'sad', talk: talkAt(t, AARAV_DAY_TALK), nod: 0.08,
    };
    const bully1: RobloxP = {who: 'sam', p: [-1.05, 0, 6.1], ry: 0.65, t, blink: true, expr: 'laugh', wave: 0.45, waveT: t};
    const bully2: RobloxP = {who: 'nina', p: [1.05, 0, 6.15], ry: -0.65, t, blink: true, expr: 'grin', lean: 0.08};
    return (
      <>
        <Suburb night={false} lampsOff />
        <Roblox c={aarav} />
        <Roblox c={bully1} />
        <Roblox c={bully2} />
      </>
    );
  }

  // ---- CLASSROOM (ex_classroom)
  if (n === 'ex_classroom') {
    const rohan: RobloxP = {
      who: 'sam', p: [rx - 0.55, 0, rz - 0.35], ry: 0.35, t, blink: true,
      expr: t < 13.34 ? 'grin' : 'wow', talk: talkAt(t, ROHAN_TALK),
    };
    const nina: RobloxP = {
      who: 'nina', p: [rx + 0.65, 0, rz - 0.35], ry: -0.45, t, blink: true,
      expr: t < 13.34 ? 'smile' : 'laugh',
    };
    const mw = mouthWorld(rohan);
    const puff = sm((t - 12.8) / 0.35);
    const roomFill = sm((t - 13.34) / 0.8);
    return (
      <>
        <Bedroom r={{kind: 'kids', p: ROOM_P, day: true, lamp: 0, noBell: true}} />
        <ClassroomProps p={ROOM_P} />
        <Roblox c={rohan} />
        <Roblox c={nina} />
        {puff > 0.01 && <SteamPuff p={mw.p} dir={mw.dir} t={t} scale={1.5} intensity={puff} fillRoom={roomFill} />}
      </>
    );
  }

  // ---- FRIEND BEDROOM (ex_friend)
  if (n === 'ex_friend') {
    const snapped = t >= 23.42; // exact "खट!" beat!
    const flashBright = t >= 23.15 && t < 23.42;
    const lampVal = snapped ? 0 : flashBright ? 3.5 : 0.7;
    const friend: RobloxP = {
      who: 'sam', p: [rx + 0.05, 0, rz + 0.0], ry: 0.25, t, blink: true,
      expr: snapped ? 'scared' : 'angry', talk: talkAt(t, FRIEND_TALK), lean: 0.14,
    };
    const mw = mouthWorld(friend);
    return (
      <>
        <Bedroom
          r={{
            kind: 'kids', p: ROOM_P, night: snapped, day: !snapped,
            lamp: lampVal, lampShadow: false, noBell: true,
            fillI: snapped ? 2.5 : undefined,
          }}
        />
        <Roblox c={friend} />
        {t > 22.8 && t < 24.4 && <SteamPuff p={mw.p} dir={mw.dir} t={t} scale={1.25} intensity={1 - sm((t - 23.9) / 0.5)} />}
        {snapped && <FaceKey n={n} cam={cam} i={1.2} c="#9ab4ff" />}
      </>
    );
  }

  // ---- KITCHEN SCENES (ex_uncle, dad_advice, flicker_two, knock_door)
  const S_ = ROOM.seats;
  const [sx, sz, sry] = S_.back;

  if (n === 'ex_uncle') {
    const uncle: RobloxP = {
      who: 'ollie',
      p: [rx + sx, ROOM.seat + 0.18 + 0.07 - sitHeight('ollie'), rz + sz - 0.23],
      ry: sry, sit: 1, sitFix: true, t, blink: true,
      expr: t < 18.57 ? 'grin' : 'wow',
      talk: talkAt(t, UNCLE_TALK),
    };
    const mw = mouthWorld(uncle);
    return (
      <>
        <Bedroom r={{kind: 'kitchen', p: ROOM_P, lamp: 0.55, lampShadow: false, wind: 0.05, windT: t, night: true}} />
        <pointLight position={[rx + 0.95, 2.05, rz + 0.95]} intensity={3.2} distance={4} decay={1.6} color="#ffdcb4" />
        <Roblox c={uncle} />
        {t > 18.2 && <SteamPuff p={mw.p} dir={mw.dir} t={t} scale={1.35} intensity={sm((t - 18.2) / 0.35)} />}
      </>
    );
  }

  if (n === 'dad_advice') {
    const dad: RobloxP = {
      who: 'dad',
      p: [rx + sx, ROOM.seat + 0.18 + 0.07 - sitHeight('dad'), rz + sz - 0.23],
      ry: sry, sit: 1, sitFix: true, t, blink: true,
      expr: 'worried',
      talk: talkAt(t, DAD_ADVICE_TALK),
      nod: 0.06,
    };
    return (
      <>
        <Bedroom r={{kind: 'kitchen', p: ROOM_P, lamp: 0.5, lampShadow: false, wind: 0.08, windT: t, night: true}} />
        <pointLight position={[rx + 0.95, 2.05, rz + 0.95]} intensity={3.4} distance={4} decay={1.6} color="#ffdcb4" />
        <pointLight position={[rx - 0.7, 1.75, rz - 0.9]} intensity={3.5} distance={3.2} decay={1.6} color="#a9bfff" />
        <Roblox c={dad} />
      </>
    );
  }

  if (n === 'flicker_two') {
    // Flicker off twice right on "खट।" (51.37s) and "खट।" (51.76s)
    const off1 = t > 51.32 && t < 51.58;
    const off2 = t > 51.74 && t < 52.04;
    const lamp = off1 || off2 ? 0.0 : 0.45;
    const aarav: RobloxP = {who: 'kid', p: [rx - 0.4, 0, rz + 0.15], ry: 0.35, t, blink: true, expr: off1 || off2 || t > 52.0 ? 'scared' : 'worried'};
    const kabir: RobloxP = {who: 'leo', p: [rx + 0.45, 0, rz + 0.25], ry: -0.35, t, blink: true, expr: 'scared'};
    return (
      <>
        <Bedroom r={{kind: 'kitchen', p: ROOM_P, lamp, lampShadow: false, wind: 0.12, windT: t, night: true, fillI: off1 || off2 ? 2.5 : 10}} />
        <Roblox c={aarav} />
        <Roblox c={kabir} />
        <FaceKey n={n} cam={cam} i={lamp > 0 ? 2.2 : 0.7} c={lamp > 0 ? '#ffdcb4' : '#7a9ce0'} />
      </>
    );
  }

  // ---- knock_door (kitchen, Kabir runs forward, Aarav blocks him)
  const kRush = sm((t - 60.5) / 1.8);
  const aaravBlock = sm((t - 61.5) / 0.9);
  const kabir: RobloxP = {
    who: 'leo',
    p: [rx + 0.65 - kRush * 0.45, 0, rz + 0.25],
    ry: -0.75,
    walk: kRush * 1.4,
    stepLen: 0.38,
    stride: kRush > 0.05 && kRush < 0.95 ? 1 : 0,
    t, blink: true, expr: 'wow',
  };
  const aarav: RobloxP = {
    who: 'kid',
    p: [rx - 0.5 + aaravBlock * 0.48, 0, rz + 0.42],
    ry: 0.55,
    t, blink: true, expr: 'scared', lean: 0.12,
    arms: {flex: 0.75 * aaravBlock, abd: 0.25, elbow: 0.2, k: aaravBlock},
  };
  return (
    <>
      <Bedroom r={{kind: 'kitchen', p: ROOM_P, lamp: 0.42, lampShadow: false, wind: 0.14, windT: t, night: true}} />
      <Roblox c={aarav} />
      <Roblox c={kabir} />
      <FaceKey n={n} cam={cam} i={2.2} c="#ffdcb4" />
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
