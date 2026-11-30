// Holt Lucas' Goalie-Statistik aus dem offiziellen Leijonat-Tulospalvelu (Lukko U18 + U20)
// und trägt sie in den Kalender ein. Läuft per Zeitplan (pg_cron). Überschreibt nur die
// Statistikfelder; Lucas' eigene Note, Kommentar und Trainingseinträge bleiben unberührt.
// Neue Teilserien (z. B. Playoffs) werden automatisch gefunden, solange Lukko dort spielt.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CFG = {
  planId: "lucas-fritz-2026-27",
  season: 2027,                         // Leijonat zählt die Saison 2026/27 als 2027
  levels: [{ id: 81, cat: "U18" }, { id: 77, cat: "U20" }],
  club: /lukko/i,
  lastname: /^fritz$/i,
  firstname: /^lucas$/i,
  from: "2026-09-01",
  to: "2027-08-31",
};
const BASE = "https://tulospalvelu.leijonat.fi";
// Leijonat-Kürzel → Kürzel im Kalender (plan.js → teams)
const CODE: Record<string, string> = {
  "HIFK": "HIFK", "Jokerit": "JOK", "Jukurit": "JUK", "KalPa": "KALPA", "Kärpät": "KAR", "Pelicans": "PEL",
  "Ässät": "ASS", "Tappara": "TAP", "RoKi": "ROKI", "K-Espoo": "KESP", "TPS": "TPS", "SaiPa": "SAI",
  "Ilves": "ILV", "HPK": "HPK", "KooKoo": "KOO", "JYP": "JYP", "Sport": "SPO",
};

type Game = { GameID: number; GameDateDB: string; GameTime: string; HomeTeam: number; AwayTeam: number;
  HomeTeamAbbrv: string; AwayTeamAbbrv: string; HomeGoals: number; AwayGoals: number; GameStatus: number;
  FinishedType: number; GameEffTime: number; RinkName: string };
type Log = { Type: string; TeamId: number; Period: number; GameTime: number; GoalkeeperName?: string;
  HomeTeamGoals?: number; AwayTeamGoals?: number };

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
async function getJson(path: string) {
  const r = await fetch(BASE + path, { headers: { "User-Agent": "BB-Sports-Saisonplan/1.0", "Accept": "application/json",
    "X-Requested-With": "XMLHttpRequest", "Referer": BASE + "/" } });
  if (!r.ok) throw new Error(`${r.status} ${path.split("?")[0]}`);
  return r.json();
}
const first = (x: unknown) => (Array.isArray(x) ? x[0] : x) as Record<string, any>;
const isMe = (n?: string) => { const [l, ...f] = String(n ?? "").trim().split(/\s+/); return CFG.lastname.test(l ?? "") && CFG.firstname.test(f.join(" ")); };

// Torhüter-Werte aus dem Spielbericht. Gegentore nur, solange Lucas im Tor stand (ohne Empty-Net,
// ohne aberkannte Tore, ohne Penaltyschießen). Entscheidung (S/N) nach NHL-Regel: Torhüter im Tor
// beim spielentscheidenden Tor.
function goalie(rep: Record<string, any>, teamId: number, eff: number) {
  // Bei gleicher Zeit zuerst Tore: Ein Empty-Net-Tor und die Rückkehr des Torhüters (GK_in) stehen auf derselben Sekunde.
  const isGoal = (l: Log) => (l.Type === "Goal" ? 0 : 1);
  const logs: Log[] = [...(rep.GameLogsUpdate ?? [])].sort((a, b) => a.GameTime - b.GameTime || isGoal(a) - isGoal(b));
  const end = Math.max(eff || 3600, ...logs.filter((l) => l.Period < 5).map((l) => l.GameTime || 0));
  let cur: "me" | "other" | null = null, since = 0, toi = 0, ga = 0, started = false, other = false, prev = 0;
  const goals: { us: boolean; t: number; gk: typeof cur }[] = [];
  for (const l of logs) {
    if (l.Type === "Goal") {
      const tot = (l.HomeTeamGoals ?? 0) + (l.AwayTeamGoals ?? 0);
      if (tot > prev && l.Period < 5) { goals.push({ us: l.TeamId === teamId, t: l.GameTime, gk: cur }); if (l.TeamId !== teamId && cur === "me") ga++; }
      if (tot > prev) prev = tot;
      continue;
    }
    if (l.TeamId !== teamId) continue;
    // Torhüter kommt ins Tor: Spielbeginn (GK_start), Wechsel (GK_change, U16) oder Rückkehr nach 6. Feldspieler (GK_in)
    if (l.Type === "GK_start" || l.Type === "GK_change" || l.Type === "GK_in") {
      if (cur === "me") toi += l.GameTime - since;
      cur = isMe(l.GoalkeeperName) ? "me" : "other"; since = l.GameTime;
      if (cur === "me" && l.GameTime === 0) started = true;
      if (cur === "other" && l.GameTime > 0) other = true;
    } else if (l.Type === "GK_out") { if (cur === "me") toi += l.GameTime - since; cur = null; since = l.GameTime; }
  }
  if (cur === "me") toi += end - since;
  const gks = (rep.GoalkeeperSummary ?? []).flatMap((t: any) => t.TeamGoalkeepers ?? []);
  const s = gks.find((k: any) => isMe(k.GkName));
  const sv = s ? Number((s.GkSaves ?? []).find((p: any) => p.Period === 0)?.Saves ?? 0) : 0;
  const ours = goals.filter((g) => g.us).length, theirs = goals.length - ours;
  let dec = "";
  if (ours !== theirs) {
    const win = ours > theirs, need = (win ? theirs : ours) + 1;
    let n = 0; const key = goals.find((g) => g.us === win && ++n === need);
    if (key?.gk === "me") dec = win ? "W" : "L";
  } else if (cur === "me" || (cur === null && toi > 0)) dec = "SO"; // Entscheidung im Penaltyschießen: wer am Ende im Tor stand
  return { played: !!s || toi > 0, started, toi, sv, ga, sa: sv + ga, dec, other, end, ours, theirs };
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const force = q.get("force") === "1", dry = q.get("dry") === "1";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const log: string[] = [], errors: string[] = [];

  // 1. Alle Lukko-Spiele in allen Teilserien von U18 und U20
  const games: (Game & { cat: string; teamId: number })[] = [];
  for (const lv of CFG.levels) {
    let subs: { subSerieId: number; subSerieName: string }[] = [];
    try { subs = await getJson(`/serie/helpers/getsubseries?season=${CFG.season}&levelid=${lv.id}&districtid=0`); }
    catch (e) { errors.push(`${lv.cat}: Serien nicht abrufbar`); log.push(`${lv.cat}: ${(e as Error).message}`); continue; }
    for (const s of subs) {
      try {
        const info = first(await getJson(`/serie/helpers/getsubserie?season=${CFG.season}&subSerieId=${s.subSerieId}&teamid=0`));
        const team = (info.teams ?? []).find((t: any) => CFG.club.test(String(t.TeamAbbrv ?? "")) || CFG.club.test(String(t.TeamName ?? "")));
        if (!team) continue;
        const gl = first(await getJson(`/helpers/getgames?dwl=0&season=${CFG.season}&subSerieId=${s.subSerieId}&teamid=${team.TeamID}&districtid=0&gamedays=999&dog=${CFG.from}&levelid=-1`));
        for (const g of (gl?.Games ?? []) as Game[]) if (g.GameDateDB >= CFG.from && g.GameDateDB <= CFG.to) games.push({ ...g, cat: lv.cat, teamId: Number(team.TeamID) });
        log.push(`${lv.cat} ${s.subSerieName}: ${(gl?.Games ?? []).length} Spiele`);
      } catch (e) { errors.push(`${lv.cat} ${s.subSerieName}: nicht abrufbar`); log.push(`${s.subSerieId}: ${(e as Error).message}`); }
    }
  }
  if (!games.length && !errors.length) errors.push("Keine Lukko-Spiele gefunden – Serien-IDs prüfen");

  // 2. Beendete Spiele prüfen: steht Lucas im Spielbericht?
  const { data: rows } = await sb.from("plan_entries").select("path,data").eq("plan_id", CFG.planId).like("path", "days/%");
  const existing = new Map((rows ?? []).map((r) => [r.path as string, r.data as Record<string, any>]));
  const { data: cacheRow } = await sb.from("plan_entries").select("data").eq("plan_id", CFG.planId).eq("path", "sync/checked").maybeSingle();
  const checked: Record<string, number> = { ...((cacheRow?.data as any)?.ids ?? {}) }; // GameID → 1 = im Kader, 0 = nicht im Kader
  const now = Date.now();
  const startMs = (g: Game) => new Date(`${g.GameDateDB}T${(g.GameTime || "12:00").slice(0, 5)}:00+02:00`).getTime();
  let updated = 0;
  const done = games.filter((g) => g.GameStatus === 2);
  for (const g of done) {
    const recent = now - startMs(g) < 48 * 3600e3;
    const path = `days/${g.GameDateDB}`, cur = existing.get(path) ?? {};
    if (!force && !recent && g.GameID in checked && (checked[g.GameID] === 0 || cur.gAuto?.gameId === g.GameID)) continue;
    let ros, rep;
    try {
      ros = first(await getJson(`/game/helpers/getrosters?gameid=${g.GameID}&season=${CFG.season}`));
      rep = first(await getJson(`/gamereport/getgamereportdata?gameid=${g.GameID}&season=${CFG.season}`));
    } catch (e) { errors.push(`Spielbericht ${g.GameDateDB} (${g.cat}) nicht abrufbar`); log.push(`${g.GameID}: ${(e as Error).message}`); continue; }
    const home = g.HomeTeam === g.teamId;
    const roster = ((home ? ros?.HomeTeamGameRoster : ros?.AwayTeamGameRoster)?.Players ?? []) as any[];
    const me = roster.find((p) => CFG.lastname.test(String(p.LastName ?? "")) && CFG.firstname.test(String(p.FirstName ?? "")));
    checked[g.GameID] = me ? 1 : 0;
    if (!me) continue;
    // Ein zweites Spiel am selben Tag, in dem er gespielt hat, hat Vorrang vor einem reinen Backup-Einsatz
    if (cur.gAuto?.gameId && cur.gAuto.gameId !== g.GameID && cur.gGP && cur.gGP !== "backup") {
      const k = goalie(rep, g.teamId, g.GameEffTime); if (!k.played) continue;
    }
    const k = goalie(rep, g.teamId, g.GameEffTime);
    const next: Record<string, unknown> = { ...cur };
    for (const x of ["gSA", "gSV", "gGA", "gTOI", "gGP", "gDec", "gSO", "gRes", "gOT", "gCat"]) delete next[x];
    const gf = home ? g.HomeGoals : g.AwayGoals, gaT = home ? g.AwayGoals : g.HomeGoals;
    next.gCat = g.cat;
    next.gRes = `${gf}:${gaT}`;
    next.gOT = (rep.WinningShots ?? []).length ? "SO" : g.FinishedType > 1 || (g.GameEffTime ?? 3600) > 3600 ? "OT" : "";
    if (k.played) {
      const so = next.gOT === "SO";
      Object.assign(next, {
        gGP: k.started ? "start" : "relief", gSA: String(k.sa), gSV: String(k.sv), gGA: String(k.ga), gTOI: mmss(k.toi),
        gDec: k.dec === "W" ? "W" : k.dec === "L" ? (next.gOT ? "OTL" : "L") : k.dec === "SO" ? (gf > gaT ? "W" : "OTL") : "",
        gSO: k.ga === 0 && k.started && !k.other && !so && k.toi >= k.end - 1,
      });
    } else next.gGP = "backup";
    next.gAuto = { source: "Leijonat", gameId: g.GameID, at: new Date().toISOString(),
      score: `${g.HomeTeamAbbrv} ${g.HomeGoals}:${g.AwayGoals} ${g.AwayTeamAbbrv}` };
    if (dry) { log.push(`${g.GameDateDB} (Test): ${JSON.stringify(next)}`); continue; }
    const { error } = await sb.from("plan_entries").upsert({ plan_id: CFG.planId, path, data: next, updated_at: new Date().toISOString() }, { onConflict: "plan_id,path" });
    if (error) { errors.push(`${g.GameDateDB}: Speichern fehlgeschlagen`); log.push(error.message); }
    else { updated++; existing.set(path, next); log.push(`${g.GameDateDB} ${g.cat}: ${k.played ? "Statistik übernommen" : "Backup"}`); }
  }

  // 3. Spielplan für den Kalender: künftige Spiele beider Teams + vergangene Spiele, in denen er im Kader stand
  const fixtures = games
    .filter((g) => g.GameStatus !== 2 || checked[g.GameID] === 1)
    .map((g) => {
      const home = g.HomeTeam === g.teamId, opp = home ? g.AwayTeamAbbrv : g.HomeTeamAbbrv;
      return { d: g.GameDateDB, t: (g.GameTime || "").slice(0, 5), ha: home ? "H" : "A", opp: CODE[opp] ?? opp, name: opp,
        cat: g.cat, id: g.GameID, rink: g.RinkName || "", done: g.GameStatus === 2 };
    })
    .sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t));

  // 4. Status: beendete Spiele (älter als 3 h), die noch nicht geprüft werden konnten
  const missing = done.filter((g) => !(g.GameID in checked) && now - startMs(g) > 3 * 3600e3).map((g) => g.GameDateDB);
  const prev = (await sb.from("plan_entries").select("data").eq("plan_id", CFG.planId).eq("path", "sync/status").maybeSingle()).data?.data as Record<string, any> | undefined;
  const ok = errors.length === 0 && missing.length === 0;
  const status: Record<string, unknown> = { at: new Date().toISOString(), ok, errors, missing, games: done.length, fixtures: fixtures.length,
    lastOkAt: ok ? new Date().toISOString() : (prev?.lastOkAt ?? null), lastAlertAt: prev?.lastAlertAt ?? null };

  // 5. E-Mail-Alarm (optional, Resend), höchstens alle 12 Stunden
  const key = Deno.env.get("RESEND_API_KEY"), to = Deno.env.get("ALERT_EMAIL");
  const lastAlert = prev?.lastAlertAt ? new Date(String(prev.lastAlertAt)).getTime() : 0;
  if (!ok && key && to && !dry && now - lastAlert > 12 * 3600e3) {
    const text = ["Der automatische Statistik-Import für Lucas' Saisonplan hat ein Problem:", "",
      ...errors.map((e) => "• " + e), ...missing.map((d) => `• Spiel vom ${d} wurde noch nicht geprüft`), "",
      "Kalender: https://seppo-glitch.github.io/lucas-saisonplan/",
      "Funktion prüfen: Supabase → Edge Functions → sync-leijonat-stats → Logs"].join("\n");
    try {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: Deno.env.get("ALERT_FROM") ?? "Saisonplan <onboarding@resend.dev>", to: to.split(","), subject: "Saisonplan Lucas: Import-Problem", text }) });
      if (r.ok) status.lastAlertAt = new Date().toISOString(); else log.push(`Alarm-Mail fehlgeschlagen: ${r.status}`);
    } catch (e) { log.push(`Alarm-Mail fehlgeschlagen: ${(e as Error).message}`); }
  }
  if (!dry) {
    const ts = new Date().toISOString();
    await sb.from("plan_entries").upsert([
      { plan_id: CFG.planId, path: "sync/status", data: status, updated_at: ts },
      { plan_id: CFG.planId, path: "sync/checked", data: { ids: checked }, updated_at: ts },
      ...(games.length ? [{ plan_id: CFG.planId, path: "league/fixtures", data: { at: ts, list: fixtures }, updated_at: ts }] : []),
    ], { onConflict: "plan_id,path" });
  }
  return new Response(JSON.stringify({ games: games.length, done: done.length, updated, ok, errors, missing, fixtures: fixtures.length, log }), { headers: { "Content-Type": "application/json" } });
});
