import { useState, useEffect, useCallback } from "react";
import {
  createBattle, advance, botAct, placeCharacter, playBuff, endQueueTurn,
  attack, skipAttack, timeline, unitDamage, findUnit, actorLabel,
  BASE_HP, FIXED_CAP, PCT_CAP,
} from "./battleEngine";
import type { BattleState, BattleCard, Unit } from "./battleEngine";
import { spdText } from "./cards";
import type { Rarity } from "./cards";

const RC: Record<Rarity, string> = {
  mythical: "#FF4D4D", legendary: "#FFB800", epic: "#C040FF",
  rare: "#1E90FF", uncommon: "#00C864", common: "#888888",
};

const FONT = "Cinzel, 'Noto Sans Thai', sans-serif";

// ── แถบ HP ───────────────────────────────────────────────────────
function Bar({ value, max, color, h = 6 }: { value: number; max: number; color: string; h?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div style={{ height: h, background: "#1a1225", borderRadius: h, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: color, transition: "width 0.35s ease" }} />
    </div>
  );
}

function BaseBar({ label, hp, color, targetable, onClick }: {
  label: string; hp: number; color: string; targetable: boolean; onClick?: () => void;
}) {
  return (
    <div
      onClick={targetable ? onClick : undefined}
      style={{
        padding: "8px 12px", borderRadius: 10,
        border: `1px solid ${targetable ? "#FF3860" : color + "55"}`,
        background: targetable ? "rgba(255,56,96,0.12)" : "rgba(255,255,255,0.03)",
        cursor: targetable ? "pointer" : "default",
        boxShadow: targetable ? "0 0 14px rgba(255,56,96,0.5)" : "none",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 5, color: "#e8d5a3" }}>
        <span>🏰 {label}{targetable ? " — แตะเพื่อตีฐาน" : ""}</span>
        <span style={{ color }}>{hp} / {BASE_HP}</span>
      </div>
      <Bar value={hp} max={BASE_HP} color={color} h={8} />
    </div>
  );
}

// ── ไทล์ตัวละครบนสนาม ───────────────────────────────────────────
function UnitTile({ u, active, targetable, pickable, onClick }: {
  u: Unit; active: boolean; targetable: boolean; pickable: boolean; onClick?: () => void;
}) {
  const color = RC[u.card.rarity];
  const clickable = targetable || pickable;
  const buffText = [u.fixedBuff ? `+${u.fixedBuff}` : "", u.pctBuff ? `+${Math.round(u.pctBuff * 100)}%` : ""].filter(Boolean).join(" ");
  return (
    <div
      onClick={clickable ? onClick : undefined}
      style={{
        width: 84, flexShrink: 0, borderRadius: 10, padding: 4,
        background: "#0b0716",
        border: `1.5px solid ${targetable ? "#FF3860" : pickable ? "#4ade80" : active ? "#fff" : color + "88"}`,
        boxShadow: active ? `0 0 16px ${color}` : targetable ? "0 0 14px rgba(255,56,96,0.6)" : pickable ? "0 0 12px rgba(74,222,128,0.5)" : "none",
        cursor: clickable ? "pointer" : "default",
        transition: "box-shadow 0.2s, border-color 0.2s",
      }}
    >
      <div style={{ height: 70, borderRadius: 6, overflow: "hidden", background: `${color}18`, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {u.card.image && (
          <img src={u.card.image} alt={u.card.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
        )}
        <div style={{ position: "absolute", bottom: 2, right: 3, fontSize: 9, background: "rgba(0,0,0,0.75)", padding: "1px 4px", borderRadius: 3, color: "#fff" }}>
          💨{u.spd}
        </div>
      </div>
      <div style={{ fontSize: 8, color: "#e8d5a3", marginTop: 3, lineHeight: 1.2, height: 20, overflow: "hidden" }}>{u.card.name}</div>
      <Bar value={u.hp} max={u.maxHp} color={u.hp / u.maxHp > 0.4 ? "#4ade80" : "#f87171"} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 8, color: "#999", marginTop: 3 }}>
        <span>❤{u.hp}</span>
        <span style={{ color: buffText ? "#FFB800" : "#999" }}>⚔{unitDamage(u)}</span>
      </div>
      {buffText && <div style={{ fontSize: 7, color: "#FFB800", textAlign: "center" }}>{buffText}</div>}
    </div>
  );
}

// ── การ์ดในมือ ──────────────────────────────────────────────────
function HandCard({ c, enabled, selected, onClick }: {
  c: BattleCard; enabled: boolean; selected: boolean; onClick: () => void;
}) {
  const isChar = c.kind === "character";
  const color = isChar ? RC[c.card!.rarity] : "#FFB800";
  return (
    <div
      onClick={enabled ? onClick : undefined}
      style={{
        width: 82, flexShrink: 0, borderRadius: 10, padding: 5,
        background: "#0b0716",
        border: `1.5px solid ${selected ? "#4ade80" : color + (enabled ? "cc" : "44")}`,
        opacity: enabled ? 1 : 0.45,
        boxShadow: selected ? "0 0 14px rgba(74,222,128,0.7)" : "none",
        cursor: enabled ? "pointer" : "default",
        transform: selected ? "translateY(-6px)" : "none",
        transition: "transform 0.15s",
      }}
    >
      <div style={{ height: 62, borderRadius: 6, overflow: "hidden", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
        {isChar && c.card!.image
          ? <img src={c.card!.image} alt={c.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
          : "✨"}
      </div>
      <div style={{ fontSize: 8, color: "#e8d5a3", marginTop: 3, lineHeight: 1.2, height: 20, overflow: "hidden" }}>{c.name}</div>
      <div style={{ fontSize: 8, color: "#999" }}>
        {isChar
          ? `❤${c.card!.hp} ⚔${c.card!.atk} 💨${spdText(c.card!)}`
          : c.buff!.mode === "fixed" ? `บัฟคงที่ (สูงสุด +${FIXED_CAP})` : `บัฟ % (สูงสุด +${PCT_CAP * 100}%)`}
      </div>
    </div>
  );
}

// ── หน้าเล่นหลัก ────────────────────────────────────────────────
export default function Battle({ onExit }: { onExit: () => void }) {
  const [s, setS] = useState<BattleState>(() => createBattle());
  const [selBid, setSelBid] = useState<string | null>(null);

  const apply = useCallback((fn: (st: BattleState) => void) => {
    setS(prev => { const n = structuredClone(prev); fn(n); return n; });
  }, []);

  // ตัวขับเกม: เดินเวลา และให้บอทเล่น
  useEffect(() => {
    if (s.winner) return;
    if (!s.active) {
      const t = setTimeout(() => apply(advance), 350);
      return () => clearTimeout(t);
    }
    if (s.active.side === "bot") {
      const t = setTimeout(() => apply(st => botAct(st, "bot")), 750);
      return () => clearTimeout(t);
    }
  }, [s, apply]);

  const a = s.active;
  const myQueue = !!a && a.kind === "queue" && a.side === "player";
  const myUnitTurn = !!a && a.kind === "unit" && a.side === "player";
  const botHasUnits = s.bot.units.length > 0;
  const selCard = s.player.hand.find(c => c.bid === selBid) ?? null;

  useEffect(() => { if (!myQueue) setSelBid(null); }, [myQueue]);

  const onHandClick = (c: BattleCard) => {
    if (!myQueue) return;
    if (c.kind === "character") { apply(st => placeCharacter(st, "player", c.bid)); setSelBid(null); return; }
    setSelBid(prev => (prev === c.bid ? null : c.bid));
  };

  const onMyUnit = (u: Unit) => {
    if (!myQueue || !selCard || selCard.kind !== "buff") return;
    apply(st => playBuff(st, "player", selCard.bid, u.uid));
    setSelBid(null);
  };

  const onEnemyUnit = (u: Unit) => { if (myUnitTurn) apply(st => attack(st, u.uid)); };

  const reset = () => { setS(createBattle()); setSelBid(null); };

  // ข้อความสถานะ
  let status = "…";
  if (s.winner) status = s.winner === "player" ? "🏆 คุณชนะ!" : "💀 คุณแพ้";
  else if (!a) status = "กำลังเดินเวลา…";
  else if (a.side === "bot") status = `บอทกำลังเล่น (${actorLabel(s, a)})`;
  else if (a.kind === "queue") status = "คิวของคุณ — วางตัวละคร/ใช้บัฟได้ไม่จำกัด แล้วกด จบคิว";
  else status = `${actorLabel(s, a)} ถึงคิวตี — ${botHasUnits ? "แตะตัวละครศัตรูที่ต้องการตี" : "ไม่มีตัวขวางแล้ว แตะฐานศัตรูเพื่อตี"} หรือกด ข้าม`;

  const tl = timeline(s);

  return (
    <div style={{ minHeight: "100dvh", background: "#050308", color: "#e8d5a3", fontFamily: FONT, padding: "10px 10px 28px", maxWidth: 720, margin: "0 auto" }}>
      {/* หัวเกม */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <button onClick={onExit} style={btn("#4a3a1a")}>← ออก</button>
        <div style={{ fontSize: 12, letterSpacing: 3, color: "#FFB800" }}>⚔ BATTLE</div>
        <button onClick={reset} style={btn("#4a3a1a")}>↺ เริ่มใหม่</button>
      </div>

      {/* ฐานศัตรู + สนามศัตรู */}
      <BaseBar label="ฐานบอท" hp={s.bot.baseHp} color="#f87171" targetable={myUnitTurn && !botHasUnits} onClick={() => apply(st => attack(st, "base"))} />
      <Field title="สนามบอท" empty="ไม่มีตัวละคร — ตีฐานได้!">
        {s.bot.units.map(u => (
          <UnitTile key={u.uid} u={u} active={!!a && a.kind === "unit" && a.uid === u.uid} targetable={myUnitTurn} pickable={false} onClick={() => onEnemyUnit(u)} />
        ))}
      </Field>

      {/* แถบลำดับ */}
      <div style={{ margin: "8px 0", padding: "6px 8px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid #2a1a3a" }}>
        <div style={{ fontSize: 8, letterSpacing: 3, color: "#7a6a90", marginBottom: 5 }}>TIMELINE — ใกล้ถึงคิวก่อนอยู่ซ้าย</div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
          {tl.map((e, i) => {
            const mine = e.actor.side === "player";
            const isActive = !!a && JSON.stringify(a) === JSON.stringify(e.actor);
            const u = e.actor.kind === "unit" ? findUnit(s, e.actor.uid) : undefined;
            return (
              <div key={i} style={{
                flexShrink: 0, minWidth: 58, padding: "4px 6px", borderRadius: 8, textAlign: "center",
                border: `1.5px solid ${isActive ? "#fff" : mine ? "#4ade8077" : "#f8717177"}`,
                background: mine ? "rgba(74,222,128,0.08)" : "rgba(248,113,113,0.08)",
              }}>
                <div style={{ fontSize: 8, color: mine ? "#4ade80" : "#f87171", lineHeight: 1.2, maxWidth: 74, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {e.actor.kind === "queue" ? `⏱ คิว${mine ? "คุณ" : "บอท"}` : u?.card.name}
                </div>
                <div style={{ fontSize: 11, color: "#e8d5a3", fontWeight: 600 }}>{e.wait.toFixed(1)}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* สนามเรา + ฐานเรา */}
      <Field title="สนามของคุณ" empty="ยังไม่มีตัวละคร — วางจากมือ">
        {s.player.units.map(u => (
          <UnitTile key={u.uid} u={u} active={!!a && a.kind === "unit" && a.uid === u.uid} targetable={false} pickable={myQueue && selCard?.kind === "buff"} onClick={() => onMyUnit(u)} />
        ))}
      </Field>
      <BaseBar label="ฐานของคุณ" hp={s.player.baseHp} color="#4ade80" targetable={false} />

      {/* สถานะ + ปุ่ม */}
      <div style={{ margin: "10px 0 8px", padding: "10px 12px", borderRadius: 10, background: "rgba(255,184,0,0.06)", border: "1px solid #FFB80044", fontSize: 12, lineHeight: 1.6 }}>
        {status}
        {selCard?.kind === "buff" && <div style={{ color: "#4ade80", fontSize: 11 }}>เลือก {selCard.name} แล้ว — แตะตัวละครของคุณเพื่อใช้</div>}
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          {myQueue && <button onClick={() => apply(st => endQueueTurn(st, "player"))} style={btn("#FFB800", true)}>จบคิว ▶</button>}
          {myUnitTurn && <button onClick={() => apply(skipAttack)} style={btn("#aaa", true)}>ข้ามการตี</button>}
        </div>
      </div>

      {/* มือ */}
      <div style={{ fontSize: 8, letterSpacing: 3, color: "#7a6a90", marginBottom: 4 }}>
        มือ ({s.player.hand.length}) · เด็ค {s.player.deck.length} · ทิ้ง {s.player.discard.length}
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "8px 2px 10px" }}>
        {s.player.hand.length === 0 && <div style={{ fontSize: 10, color: "#5a4a35" }}>มือว่าง — รอจั่วในคิวถัดไป</div>}
        {s.player.hand.map(c => (
          <HandCard key={c.bid} c={c} enabled={myQueue} selected={selBid === c.bid} onClick={() => onHandClick(c)} />
        ))}
      </div>

      {/* บันทึก */}
      <div style={{ marginTop: 8, fontSize: 10, color: "#7a6a50", lineHeight: 1.7, maxHeight: 110, overflowY: "auto", padding: "6px 8px", background: "#080510", borderRadius: 8 }}>
        {[...s.log].reverse().slice(0, 12).map((l, i) => <div key={i} style={{ opacity: 1 - i * 0.06 }}>{l}</div>)}
      </div>

      {/* จบเกม */}
      {s.winner && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.82)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ fontSize: 30, color: s.winner === "player" ? "#FFB800" : "#f87171", letterSpacing: 4 }}>
            {s.winner === "player" ? "🏆 VICTORY" : "💀 DEFEAT"}
          </div>
          <div style={{ fontSize: 11, color: "#7a6a50" }}>ใช้ไปทั้งหมด {s.turns} ครั้งที่ลงมือ</div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={reset} style={btn("#FFB800", true)}>เล่นอีกครั้ง</button>
            <button onClick={onExit} style={btn("#aaa", true)}>ออก</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ title, empty, children }: { title: string; empty: string; children: React.ReactNode }) {
  const kids = Array.isArray(children) ? children : [children];
  const hasKids = kids.some(Boolean) && (Array.isArray(kids[0]) ? (kids[0] as unknown[]).length > 0 : true);
  return (
    <div style={{ margin: "8px 0" }}>
      <div style={{ fontSize: 8, letterSpacing: 3, color: "#7a6a90", marginBottom: 4 }}>{title}</div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", minHeight: 124, padding: "6px 2px", alignItems: "flex-start" }}>
        {hasKids ? children : <div style={{ fontSize: 10, color: "#5a4a35", alignSelf: "center", padding: "0 8px" }}>{empty}</div>}
      </div>
    </div>
  );
}

function btn(color: string, solid = false): React.CSSProperties {
  return {
    background: solid ? `${color}22` : "transparent",
    border: `1px solid ${color}`,
    color: solid ? "#fff" : color,
    padding: solid ? "9px 18px" : "5px 12px",
    borderRadius: 8, fontFamily: FONT, fontSize: solid ? 12 : 10,
    letterSpacing: 1, cursor: "pointer",
  };
}
