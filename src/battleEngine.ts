// ════════════════════════════════════════════════════════════════
//  ALL DOWN TCG — เอนจินเกม (เวอร์ชันต้นแบบ: เล่นกับบอท)
//  กฎ:
//   • ชนะด้วยการตีฐาน (HP 2000) ให้หมด
//   • ตัวละครทุกตัวเป็นตัวขวาง: ต้องฆ่าตัวละครศัตรูให้หมดก่อนจึงตีฐานได้
//   • การ์ดที่ไม่ใช่ตัวละครไม่มีเลือด ตีไม่ได้
//   • แถบลำดับ: เวลารอ = 100 ÷ ความเร็ว ใครหมดก่อนได้ลงมือ
//     ทอยความเร็วตอนวางตัว และทอยใหม่ทุกครั้งหลังลงมือ
//   • คิวผู้เล่น (ความเร็ว 10): จั่ว 1 ใบ วางตัวละคร/ใช้บัฟได้ไม่จำกัด
//   • คิวตัวละคร: ตีได้ 1 ครั้ง หรือข้ามก็ได้
//   • บัฟ ATK: ค่าคงที่ (เพดาน +300) และ % (เพดาน +50%) ต่อตัว
// ════════════════════════════════════════════════════════════════

import { CARD_DATABASE } from "./cards";
import type { CardDefinition } from "./cards";

export type Side = "player" | "bot";

export const BASE_HP = 2000;
export const QUEUE_SPEED = 10;
export const TIMELINE = 100;
export const FIXED_CAP = 300;
export const PCT_CAP = 0.5;
export const START_HAND = 4;

export interface BattleCard {
  bid: string;
  name: string;
  kind: "character" | "buff";
  card?: CardDefinition;
  buff?: { mode: "fixed" | "pct"; value: number };
}

export interface Unit {
  uid: string;
  bc: BattleCard;
  card: CardDefinition;
  side: Side;
  hp: number;
  maxHp: number;
  spd: number;
  wait: number;
  fixedBuff: number;
  pctBuff: number;
}

export interface SideState {
  baseHp: number;
  deck: BattleCard[];
  hand: BattleCard[];
  discard: BattleCard[];
  units: Unit[];
  queueWait: number;
}

export type Actor =
  | { kind: "queue"; side: Side }
  | { kind: "unit"; side: Side; uid: string };

export interface BattleState {
  player: SideState;
  bot: SideState;
  active: Actor | null;
  winner: Side | null;
  log: string[];
  turns: number;
}

// ── helpers ─────────────────────────────────────────────────────
export const other = (s: Side): Side => (s === "player" ? "bot" : "player");
const rid = () => Math.random().toString(36).slice(2, 9);
const SIDE_NAME: Record<Side, string> = { player: "คุณ", bot: "บอท" };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function rollSpd(c: CardDefinition): number {
  const lo = Math.max(1, c.spdMin ?? 1);
  const hi = Math.max(lo, c.spdMax ?? lo);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

export function unitDamage(u: Unit): number {
  return Math.round(((u.card.atk ?? 0) + u.fixedBuff) * (1 + u.pctBuff));
}

function pushLog(st: BattleState, line: string) {
  st.log.push(line);
  if (st.log.length > 40) st.log.shift();
}

// ── สร้างเกม ────────────────────────────────────────────────────
// บัฟสำหรับทดสอบกฎ (ยังไม่อยู่ใน CARD_DATABASE)
const TEST_BUFFS: Omit<BattleCard, "bid">[] = [
  { name: "ATK +100", kind: "buff", buff: { mode: "fixed", value: 100 } },
  { name: "ATK +25%", kind: "buff", buff: { mode: "pct", value: 0.25 } },
];

function buildDeck(): BattleCard[] {
  const deck: BattleCard[] = CARD_DATABASE.filter(c => c.type === "character").map(c => ({
    bid: rid(), name: c.name, kind: "character" as const, card: c,
  }));
  TEST_BUFFS.forEach(b => { for (let i = 0; i < 3; i++) deck.push({ ...b, bid: rid() }); });
  return shuffle(deck);
}

function draw(st: BattleState, side: Side): BattleCard | null {
  const s = st[side];
  if (s.deck.length === 0 && s.discard.length > 0) {
    s.deck = shuffle(s.discard);
    s.discard = [];
  }
  const c = s.deck.pop() ?? null;
  if (c) s.hand.push(c);
  return c;
}

export function createBattle(): BattleState {
  const mk = (): SideState => ({
    baseHp: BASE_HP, deck: buildDeck(), hand: [], discard: [], units: [],
    queueWait: TIMELINE / QUEUE_SPEED,
  });
  const st: BattleState = { player: mk(), bot: mk(), active: null, winner: null, log: ["เริ่มเกม — ตีฐานศัตรูให้หมดเพื่อชนะ"], turns: 0 };
  (["player", "bot"] as Side[]).forEach(side => {
    for (let i = 0; i < START_HAND; i++) draw(st, side);
    // รับประกันว่ามือเริ่มต้นมีตัวละครอย่างน้อย 1 ใบ
    const s = st[side];
    if (!s.hand.some(c => c.kind === "character")) {
      const di = s.deck.findIndex(c => c.kind === "character");
      if (di >= 0) {
        const swapped = s.hand[0];
        s.hand[0] = s.deck[di];
        s.deck[di] = swapped;
      }
    }
  });
  return st;
}

// ── แถบลำดับ ────────────────────────────────────────────────────
export interface TimelineEntry { actor: Actor; wait: number; rank: number }

export function timeline(st: BattleState): TimelineEntry[] {
  const list: TimelineEntry[] = [];
  let rank = 0;
  // คิวผู้เล่นมาก่อนเมื่อเวลาเท่ากัน แล้วค่อยตัวละคร
  (["player", "bot"] as Side[]).forEach(side => {
    list.push({ actor: { kind: "queue", side }, wait: st[side].queueWait, rank: rank++ });
  });
  (["player", "bot"] as Side[]).forEach(side => {
    st[side].units.forEach(u => {
      list.push({ actor: { kind: "unit", side, uid: u.uid }, wait: u.wait, rank: rank++ });
    });
  });
  return list.sort((a, b) => (Math.abs(a.wait - b.wait) > 1e-9 ? a.wait - b.wait : a.rank - b.rank));
}

export function findUnit(st: BattleState, uid: string): Unit | undefined {
  return st.player.units.find(u => u.uid === uid) ?? st.bot.units.find(u => u.uid === uid);
}

export function actorLabel(st: BattleState, a: Actor): string {
  if (a.kind === "queue") return `คิว${SIDE_NAME[a.side]}`;
  return findUnit(st, a.uid)?.card.name ?? "?";
}

/** เดินเวลาไปจนถึงผู้ที่จะได้ลงมือคนถัดไป */
export function advance(st: BattleState): void {
  if (st.winner || st.active) return;
  const order = timeline(st);
  const first = order[0];
  const dt = first.wait;
  (["player", "bot"] as Side[]).forEach(side => {
    st[side].queueWait = Math.max(0, st[side].queueWait - dt);
    st[side].units.forEach(u => { u.wait = Math.max(0, u.wait - dt); });
  });
  st.active = first.actor;
  st.turns++;
  if (first.actor.kind === "queue") {
    const c = draw(st, first.actor.side);
    pushLog(st, `คิว${SIDE_NAME[first.actor.side]}: ${c ? `จั่ว ${c.name}` : "ไม่มีการ์ดให้จั่ว"}`);
  }
}

function finishActor(st: BattleState) {
  const a = st.active;
  if (!a) return;
  if (a.kind === "queue") {
    st[a.side].queueWait = TIMELINE / QUEUE_SPEED;
  } else {
    const u = findUnit(st, a.uid);
    if (u) {
      u.spd = rollSpd(u.card);
      u.wait = TIMELINE / u.spd;
    }
  }
  st.active = null;
}

// ── การกระทำในคิวผู้เล่น ───────────────────────────────────────
export function placeCharacter(st: BattleState, side: Side, bid: string): boolean {
  const a = st.active;
  if (!a || a.kind !== "queue" || a.side !== side) return false;
  const s = st[side];
  const idx = s.hand.findIndex(c => c.bid === bid && c.kind === "character");
  if (idx < 0) return false;
  const [bc] = s.hand.splice(idx, 1);
  const card = bc.card!;
  const spd = rollSpd(card);
  s.units.push({
    uid: rid(), bc, card, side, hp: card.hp ?? 1, maxHp: card.hp ?? 1,
    spd, wait: TIMELINE / spd, fixedBuff: 0, pctBuff: 0,
  });
  pushLog(st, `${SIDE_NAME[side]}วาง ${card.name} (SPD ${spd})`);
  return true;
}

export function playBuff(st: BattleState, side: Side, bid: string, uid: string): boolean {
  const a = st.active;
  if (!a || a.kind !== "queue" || a.side !== side) return false;
  const s = st[side];
  const idx = s.hand.findIndex(c => c.bid === bid && c.kind === "buff");
  const unit = s.units.find(u => u.uid === uid);
  if (idx < 0 || !unit) return false;
  const [bc] = s.hand.splice(idx, 1);
  const b = bc.buff!;
  if (b.mode === "fixed") unit.fixedBuff = Math.min(FIXED_CAP, unit.fixedBuff + b.value);
  else unit.pctBuff = Math.min(PCT_CAP, unit.pctBuff + b.value);
  s.discard.push(bc);
  pushLog(st, `${SIDE_NAME[side]}ใช้ ${bc.name} กับ ${unit.card.name} (ดาเมจ ${unitDamage(unit)})`);
  return true;
}

export function endQueueTurn(st: BattleState, side: Side): void {
  const a = st.active;
  if (!a || a.kind !== "queue" || a.side !== side) return;
  finishActor(st);
}

// ── การกระทำของตัวละคร ──────────────────────────────────────────
/** target = uid ของตัวละครศัตรู หรือ "base" (ตีได้เมื่อศัตรูไม่มีตัวละครเหลือ) */
export function attack(st: BattleState, target: string | "base"): boolean {
  const a = st.active;
  if (!a || a.kind !== "unit") return false;
  const me = findUnit(st, a.uid);
  if (!me) return false;
  const foe = st[other(a.side)];
  const dmg = unitDamage(me);

  if (target === "base") {
    if (foe.units.length > 0) return false;
    foe.baseHp = Math.max(0, foe.baseHp - dmg);
    pushLog(st, `${me.card.name} ตีฐาน${SIDE_NAME[other(a.side)]} −${dmg} (เหลือ ${foe.baseHp})`);
    if (foe.baseHp <= 0) {
      st.winner = a.side;
      pushLog(st, `${SIDE_NAME[a.side]}ชนะ!`);
      st.active = null;
      return true;
    }
  } else {
    const t = foe.units.find(u => u.uid === target);
    if (!t) return false;
    t.hp -= dmg;
    pushLog(st, `${me.card.name} ตี ${t.card.name} −${dmg}`);
    if (t.hp <= 0) {
      foe.units = foe.units.filter(u => u.uid !== t.uid);
      foe.discard.push(t.bc);
      pushLog(st, `${t.card.name} ถูกสังหาร`);
    }
  }
  finishActor(st);
  return true;
}

export function skipAttack(st: BattleState): void {
  const a = st.active;
  if (!a || a.kind !== "unit") return;
  const me = findUnit(st, a.uid);
  if (me) pushLog(st, `${me.card.name} ข้ามการตี`);
  finishActor(st);
}

// ── บอท ─────────────────────────────────────────────────────────
/** side ใช้จำลองบอทชนบอทตอนทดสอบ ในเกมจริงบอทเล่นฝั่ง "bot" เสมอ */
export function botAct(st: BattleState, side: Side = "bot"): void {
  const a = st.active;
  if (!a || a.side !== side) return;

  if (a.kind === "queue") {
    const s = st[side];
    s.hand.filter(c => c.kind === "character").forEach(c => placeCharacter(st, side, c.bid));
    s.hand.filter(c => c.kind === "buff").forEach(c => {
      if (s.units.length === 0) return;
      const best = [...s.units].sort((x, y) => (y.card.atk ?? 0) - (x.card.atk ?? 0))[0];
      playBuff(st, side, c.bid, best.uid);
    });
    endQueueTurn(st, side);
    return;
  }

  const foe = st[other(side)];
  if (foe.units.length === 0) {
    attack(st, "base");
  } else {
    const me = findUnit(st, a.uid)!;
    const dmg = unitDamage(me);
    const killable = foe.units.filter(u => u.hp <= dmg).sort((x, y) => (y.card.atk ?? 0) - (x.card.atk ?? 0));
    const target = killable[0] ?? [...foe.units].sort((x, y) => x.hp - y.hp)[0];
    attack(st, target.uid);
  }
}
