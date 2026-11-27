// ════════════════════════════════════════════════════════════════
//  ALL DOWN TCG — ข้อมูลการ์ด (สเกลใหม่: เกมแถบลำดับ)
//  ตัวละคร: hp / atk / spdMin–spdMax (ความเร็วสุ่มในช่วง)
//  การ์ดเอฟเฟกต์ (buff / counter / consumable): ไม่มีสเตตัส
// ════════════════════════════════════════════════════════════════

export type Rarity = "mythical" | "legendary" | "epic" | "rare" | "uncommon" | "common";

export type CardType = "character" | "buff" | "counter" | "consumable";

export interface CardDefinition {
  id: string;
  name: string;
  title: string;
  image: string;
  rarity: Rarity;
  faction: string;
  type: CardType;
  element: string; // ป้ายที่โชว์บนการ์ด
  hp?: number;
  atk?: number;
  spdMin?: number;
  spdMax?: number;
  lore: string;
  cutsceneQuote: string;
  cutsceneBg: string;
}

const IMG_CHAR = "wiki image/การ์ดตัวละคร/";
const IMG_CONSUME = "wiki image/การ์ดใช้แล้วทิ้ง/";
const IMG_COUNTER = "wiki image/การ์ดตอบโต้แล้วทิ้ง/";
const IMG_HYBRID = "wiki image/การ์ดใช้แล้วทิ้งแบบ hybrid/";

const EL_CHAR = "👤 ตัวละคร";
const EL_COUNTER = "🛡 ตอบโต้";
const EL_CONSUME = "🗑 ใช้แล้วทิ้ง";
const EL_HYBRID = "⚡ Hybrid";

export const CARD_DATABASE: CardDefinition[] = [
  // ═══════════════ MYTHICAL ═══════════════
  {
    id: "homelander",
    name: "Homelander",
    title: "โฮมลาวเดอร์",
    image: IMG_CHAR + "Homelander.png",
    rarity: "mythical",
    faction: "โฮมลาวเดอร์",
    type: "character",
    element: EL_CHAR,
    hp: 1000, atk: 350, spdMin: 2, spdMax: 4,
    lore: "โฮมแลนด์หรอ ชื่อนั้นมันได้ตายไปแล้ว",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "e3_thumb_winner",
    name: "E3_Thumb-Winner",
    title: "นิ้วโป้ง",
    image: IMG_CHAR + "E3_Thumb-Winner.png",
    rarity: "mythical",
    faction: "วินเนอร์",
    type: "character",
    element: EL_CHAR,
    hp: 500, atk: 400, spdMin: 4, spdMax: 6,
    lore: "บ่มีไผหรอกสิไปล่าพยัก แล้วบ่หู่ว่าสิถูกมันขย่ำคืนเข้าใจบ่!!",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "e3_khonbandiaokan_j3k",
    name: "E3_KhonBanDiaoKan-J3k",
    title: "คนบ้านเดียวกัน",
    image: IMG_CHAR + "E3_KhonBanDiaoKan-J3k.png",
    rarity: "mythical",
    faction: "เจ้ส",
    type: "character",
    element: EL_CHAR,
    hp: 400, atk: 300, spdMin: 5, spdMax: 8,
    lore: "คนบ้านเดียวกัน",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "m_warid_emperor",
    name: "The Former Emperor - Warid",
    title: "อดีตจักรพรรดิ",
    image: IMG_CHAR + "The Former Emperor - Warid.jpeg",
    rarity: "mythical",
    faction: "วาริด",
    type: "character",
    element: EL_CHAR,
    hp: 450, atk: 300, spdMin: 4, spdMax: 6,
    lore: "ยิ่งการ์ดในมือน้อยเท่าไหร่ (ต่ำสุด 3 ใบ) ดาเมจของตัวละครนี้และอีก 2 ใบที่เหลือจะเพิ่มขึ้นอย่างละ 1 ทุกครั้งที่ลงมือ สามารถสังหารการ์ดของตัวเองเพื่อเพิ่มพลัง 1 (stack ไม่ได้) ถ้าสังหารลูกน้องหรือเผ่าพันธุ์วิลทั่มระดับ Legendary ขึ้นไปจะได้ดาเมจ +2 และเกราะ +1 ใส่ในเด็คได้แค่ 1 ตัว",
    cutsceneQuote: "มีเพียงผู้แข็งแกร่งเท่านั้นที่สมควรเดินอยู่ท่ามกลางจักรวรรดิของข้า",
    cutsceneBg: "radial-gradient(ellipse at center, #3a0000 0%, #1a0000 35%, #050000 100%)",
  },
  {
    id: "l_euro_emperor",
    name: "The Reigning Emperor - Euro",
    title: "จักรพรรดิองค์ใหม่",
    image: IMG_CHAR + "The Reigning Emperor - Euro.png",
    rarity: "mythical",
    faction: "ยูโร",
    type: "character",
    element: EL_CHAR,
    hp: 600, atk: 250, spdMin: 3, spdMax: 5,
    lore: "ยิ่งมีตัวละครในทีมมากเท่าไหร่ยิ่งเก่ง — 3 ตัวต่อ 1 Power, 6 ตัวต่อ 1 เกาะป้องกัน (ลบไม่ได้)",
    cutsceneQuote: "จักรวรรดิของข้า จะถูกจดจำในฐานะบ้าน… ไม่ใช่สนามประหาร",
    cutsceneBg: "radial-gradient(ellipse at center, #1a2000 0%, #0a1500 40%, #020500 100%)",
  },

  // ═══════════════ LEGENDARY ═══════════════
  {
    id: "E3_Neo-Warid",
    name: "E3_Neo-Warid",
    title: "",
    image: IMG_CHAR + "E3_Neo-Warid.png",
    rarity: "legendary",
    faction: "วาริด",
    type: "character",
    element: EL_CHAR,
    hp: 280, atk: 300, spdMin: 5, spdMax: 7,
    lore: "ไวตอนเก็บฝ้าย",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "l_warid_hacker",
    name: "The Godlike Hacker - Warid",
    title: "สุดยอดแฮกเกอร์",
    image: IMG_CHAR + "The Godlike Hacker - Warid.jpeg",
    rarity: "legendary",
    faction: "วาริด",
    type: "character",
    element: EL_CHAR,
    hp: 250, atk: 250, spdMin: 5, spdMax: 7,
    lore: "เมื่อมีการ์ดแฮกเกอร์ในสนาม จะได้รับ SPD +20 เท่านั้น หากมีการ์ดแฮกเกอร์อย่างน้อย 1 ใบ จะสามารถเลือกใช้ดีบัฟได้ 1 อย่างต่อคิวผู้เล่น",
    cutsceneQuote: "ไอแก่มึงโดนกูสูบเงินหมดบัญชีแน่",
    cutsceneBg: "radial-gradient(ellipse at center, #001a3a 0%, #000a1a 40%, #000205 100%)",
  },
  {
    id: "oishilover_poom",
    name: "OishiLover-Poom",
    title: "คนรักโออิชิ",
    image: IMG_CHAR + "OishiLover-Poom.png",
    rarity: "legendary",
    faction: "ภูมิ",
    type: "character",
    element: EL_CHAR,
    hp: 300, atk: 250, spdMin: 4, spdMax: 6,
    lore: "โออิชิดีที่สุด",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "oishilover_captain",
    name: "OishiLover-Captain",
    title: "คนรักโออิชิ",
    image: IMG_CHAR + "OishiLover-Captain.png",
    rarity: "legendary",
    faction: "กัปตัน",
    type: "character",
    element: EL_CHAR,
    hp: 300, atk: 250, spdMin: 3, spdMax: 7,
    lore: "โออิชิดีที่สุด",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "e3_chicken_euro",
    name: "E3_Chicken-Euro",
    title: "ไก่อบ",
    image: IMG_CHAR + "E3_Chicken-Euro.png",
    rarity: "legendary",
    faction: "ยูโร",
    type: "character",
    element: EL_CHAR,
    hp: 300, atk: 220, spdMin: 4, spdMax: 6,
    lore: "กระต้ากๆ",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "l_reu",
    name: "เรอะ",
    title: "The Negation",
    image: IMG_COUNTER + "เรอะ.png",
    rarity: "legendary",
    faction: "ยูโร",
    type: "counter",
    element: EL_COUNTER,
    lore: "เมื่อศัตรูใช้การ์ดที่มีผลมากกว่า 3 บรรทัด — สุ่มลบ 1 effect ออกจากการ์ดนั้นทันที",
    cutsceneQuote: "เราะ??",
    cutsceneBg: "radial-gradient(ellipse at center, #2a1500 0%, #1a0a00 40%, #050100 100%)",
  },

  // ═══════════════ EPIC ═══════════════
  {
    id: "Hacker-Euro.",
    name: "Hacker-Euro",
    title: "",
    image: IMG_CHAR + "Hacker-Euro.png",
    rarity: "epic",
    faction: "ยูโร",
    type: "character",
    element: EL_CHAR,
    hp: 250, atk: 260, spdMin: 5, spdMax: 7,
    lore: "เงินแกไม่รอดแน่!",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "e_tun",
    name: "ไอ้ตันขับรถ",
    title: "The Delivery",
    image: IMG_HYBRID + "ไอ้ตันขับรถ.png",
    rarity: "epic",
    faction: "กัปตัน",
    type: "consumable",
    element: EL_HYBRID,
    lore: "ใช้แล้วต้องรอ 100 หน่วยบนแถบลำดับ — หลังจากนั้นกัปตันจะขับรถมาส่งการ์ดให้ โดยหยิบจากเด็ค 3 ใบ",
    cutsceneQuote: "บ้านมึงอยู่ไกลมันเลยมาช้า",
    cutsceneBg: "radial-gradient(ellipse at center, #2a1a00 0%, #1a0d00 40%, #050200 100%)",
  },

  // ═══════════════ RARE ═══════════════
  {
    id: "r_pek",
    name: "Pek",
    title: "เป็ก",
    image: IMG_CHAR + "Pek.png",
    rarity: "rare",
    faction: "เป็ก",
    type: "character",
    element: EL_CHAR,
    hp: 220, atk: 200, spdMin: 4, spdMax: 6,
    lore: "มันก็เป็นคนธรรมดานี่แหละ",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "r_hacker_pek",
    name: "Hacker - Pek",
    title: "แฮกเกอร์เป็ก",
    image: IMG_CHAR + "Hacker - pek.png",
    rarity: "rare",
    faction: "เป็ก",
    type: "character",
    element: EL_CHAR,
    hp: 200, atk: 220, spdMin: 5, spdMax: 6,
    lore: "เป็กในร่างแฮกเกอร์ — ใช้ทักษะดิจิทัลโจมตีจุดอ่อนศัตรู",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "r_hacker_card",
    name: "Hacker - Card",
    title: "แฮกเกอร์การ์ด",
    image: IMG_CHAR + "Hacker - card.png",
    rarity: "rare",
    faction: "การ์ด",
    type: "character",
    element: EL_CHAR,
    hp: 200, atk: 200, spdMin: 4, spdMax: 7,
    lore: "แฮกเกอร์ที่สามารถจัดการระบบการ์ดได้ — รวดเร็วและคาดเดาไม่ได้",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "r_yan",
    name: "ญาณทิพย์",
    title: "The Third Eye",
    image: IMG_CONSUME + "ญาณทิพย์.png",
    rarity: "rare",
    faction: "ยูโร",
    type: "consumable",
    element: EL_CONSUME,
    lore: "ใช้แล้วทิ้ง — ในครั้งที่ 3 จะสามารถดูดการ์ดถัดไปของฝั่งตรงข้ามที่ยังไม่ได้เอาออกจากเด็ค",
    cutsceneQuote: "",
    cutsceneBg: "",
  },

  // ═══════════════ UNCOMMON ═══════════════
  {
    id: "u_ignore",
    name: "Ignore",
    title: "เมิน",
    image: IMG_CONSUME + "ignore.png",
    rarity: "uncommon",
    faction: "เฌอแตม",
    type: "counter",
    element: EL_COUNTER,
    lore: "ไม่สนใจศัตรูจนถึงคิวผู้เล่นถัดไป — ถ้าฝ่ายตรงข้ามตี จะทิ้งการ์ดในมือฝ่ายตรงข้ามแบบสุ่ม 1 ใบ",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "u_song",
    name: "ส่องเบิ่ง",
    title: "The Scout",
    image: IMG_CONSUME + "ส่องเบิ่ง.png",
    rarity: "uncommon",
    faction: "ยูโร",
    type: "consumable",
    element: EL_CONSUME,
    lore: "เมื่อใช้งานจะสามารถดูการ์ดของศัตรูในมือได้ทั้งหมดจนถึงคิวผู้เล่นถัดไป",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
  {
    id: "jek_milk",
    name: "JEK_Milk",
    title: "นม",
    image: IMG_CONSUME + "JEK_Milk.png",
    rarity: "uncommon",
    faction: "JEK",
    type: "consumable",
    element: EL_CONSUME,
    lore: "",
    cutsceneQuote: "",
    cutsceneBg: "",
  },
];

// ════════════════════════════════════════════════════════════════
//  Helpers สำหรับแสดงสเตตัส
// ════════════════════════════════════════════════════════════════

export const TYPE_LABEL: Record<CardType, string> = {
  character: "ตัวละคร",
  buff: "บัฟ",
  counter: "ตอบโต้",
  consumable: "ใช้แล้วทิ้ง",
};

export function spdText(c: CardDefinition): string {
  if (c.spdMin === undefined || c.spdMax === undefined) return "—";
  return c.spdMin === c.spdMax ? `${c.spdMin}` : `${c.spdMin}–${c.spdMax}`;
}

/** สเตตัสย่อสำหรับโชว์บนหน้าการ์ด */
export function cardStats(c: CardDefinition): [string, string | number][] {
  if (c.type !== "character") return [["✦", TYPE_LABEL[c.type]]];
  return [
    ["❤", c.hp ?? 0],
    ["⚔", c.atk ?? 0],
    ["💨", spdText(c)],
  ];
}

export interface StatRow {
  label: string;
  text: string;
  pct: number; // 0–100 สำหรับแถบ
  strong: boolean;
}

/** แถวสเตตัสสำหรับหน้ารายละเอียด (แถบ HP สเกลถึง 1200, ATK ถึง 500, SPD ถึง 10) */
export function statRows(c: CardDefinition): StatRow[] {
  if (c.type !== "character") {
    return [{ label: "✦ TYPE", text: TYPE_LABEL[c.type], pct: 100, strong: true }];
  }
  const cap = (v: number, max: number) => Math.min(100, Math.round((v / max) * 100));
  const hp = c.hp ?? 0;
  const atk = c.atk ?? 0;
  const spdTop = c.spdMax ?? 0;
  return [
    { label: "❤ HP", text: `${hp}`, pct: cap(hp, 1200), strong: hp >= 600 },
    { label: "⚔ ATK", text: `${atk}`, pct: cap(atk, 500), strong: atk >= 300 },
    { label: "💨 SPD", text: spdText(c), pct: cap(spdTop, 10), strong: spdTop >= 7 },
  ];
}
