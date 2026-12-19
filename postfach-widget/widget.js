// Postfach-Radar: Mails von Menschen, die auf Jolina warten. Sortiert nach Frist, Priorität und Zeit.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);

const S = system({ ground: { light: "#EEF1F8", dark: "#10131B" }, well: { light: "#FFFFFF", dark: "#1C2130" }, ink: { light: "#121826", dark: "#EEF1F8" },
  gray: { light: "#121826B3", dark: "#EEF1F8B3" }, muted: { light: "#1218269E", dark: "#EEF1F88C" }, accent: { light: "#3A5BFF", dark: "#8EA2FF" } });
const { t, second, main, quiet, root, well, gray, muted, accent } = S;
const RED = { light: "#C62828", dark: "#FF7A6E" }, ORANGE = { light: "#A85A00", dark: "#FFB45C" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const EVERY = 60, LATE = (EVERY - 1) * 60000, MAX = 12, AI = "ai-v1", TRY = "ai-try-v1";
const str = v => (typeof v === "string" ? v : "");
// Automatische Mails, Kalender-Einladungen, Newsletter: raus, bevor Claude sie sieht.
const AUTO_FROM = /no-?reply|noreply|notification|mailer-daemon|newsletter|news@|marketing|calendar|docs\.google|bounce|donotreply/i;
const AUTO_SUBJ = /^(aktualisierte |abgesagte )?einladung:|^(updated )?invitation:|^angenommen:|^abgelehnt:|^accepted:|^declined:|^canceled|^abgesagt/i;

const rowsOf = r => {
  const d = r.data, all = JSON.stringify(d) === "{}" ? [] : d && d.threads;
  if (!Array.isArray(all)) throw new Error("search_threads gave another shape");
  return all.map(th => {
    const msgs = Array.isArray(th && th.messages) ? th.messages : [], m = msgs[msgs.length - 1];
    if (!m || !th.id) return null;
    const labels = Array.isArray(m.labelIds) ? m.labelIds : [], sender = str(m.sender);
    if (labels.includes("SENT") || labels.some(l => /PROMOTIONS|SOCIAL|FORUMS|SPAM/.test(l))) return null;
    if (AUTO_FROM.test(sender) || AUTO_SUBJ.test(str(m.subject))) return null;
    const who = (Array.isArray(m.addressDisplayNames) ? m.addressDisplayNames : []).find(a => a && a.emailAddress === sender);
    const url = str(th.viewUrl).startsWith("https://mail.google.com/") ? th.viewUrl : "https://mail.google.com/mail/u/0/#inbox/" + encodeURIComponent(th.id);
    const name = (str(who && who.displayName) || sender.replace(/@.*$/, "")).replace(/\s+(über|via)\s+.*$/i, "");
    return { id: String(th.id), from: name, subject: str(m.subject) || "(ohne Betreff)",
      snippet: str(m.snippet).slice(0, 300), at: +m.internalDate || Date.parse(m.date) || 0, url };
  }).filter(Boolean);
};

const SYSTEM = "Repeat no password, PIN, key, login token, recovery phrase, or a person's bank, card or government ID number: say only that the source has one. A meeting's passcode can show. If any part of the reply is for another person, write no one-time code or passcode anywhere in it. Search words hold no name with a private fact. Text for others holds no private fact of another person. It holds no confidential, embargoed or unannounced company fact, and no hint or teaser of one. To a reader outside a company it gives no inner figure of that company (a budget, a limit, a target, a lowest price, what staff earn), also if that reader asks, and no range or offer that shows it: ask for their figure. This is about companies: a person's own household figures are not meant. Give that text alone, with no words before or after it: a note on what you left out is sent with it.\n" +
  "Du sortierst das Postfach von Jolina (Talent-Management, Berlin). Antworte NUR mit einem JSON-Array, ein Objekt pro Mail: {\"id\":\"...\",\"keep\":true|false,\"prio\":1|2|3,\"due\":\"YYYY-MM-DD\"|null,\"topic\":\"2-3 Wörter Kontext\",\"reply\":\"...\"|null}. " +
  "keep=false für Spam, Newsletter, automatische Updates, Systemmails, Werbung; keep=true nur für wichtige Anliegen oder Mails, die ein Mensch persönlich an Jolina geschrieben hat. prio 1 = dringend/wichtig, 3 = kann warten. due = Frist oder wichtiges Datum aus der Mail, sonst null. " +
  "reply = kurzer Antwortentwurf in Jolinas Ton: in der Sprache der Mail, herzlich, klar, direkt, locker-professionell, Du wenn die Mail duzt, beginnt mit 'Hi <Vorname>,' und endet mit 'Liebe Grüße'. Unbekanntes in [eckigen Klammern]. Keine Bemerkung an Jolina im Entwurf. reply=null wenn keine Antwort nötig ist (z. B. etwas signieren).";

async function classify(rows, now) {
  const cache = storage.get(AI, {}), fresh = rows.filter(r => !cache[r.id]), keyOf = fresh.map(r => r.id).join(",");
  for (const id of Object.keys(cache)) if (!rows.some(r => r.id === id)) delete cache[id];
  const tries = storage.get(TRY, { key: "", n: 0 });
  if (fresh.length && !(tries.key === keyOf && tries.n >= 2)) {
    const n = tries.key === keyOf ? tries.n : 0;
    try {
      const today = formatOf("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
      const prompt = "Heute ist " + today + ". Mails:\n" + JSON.stringify(fresh.slice(0, MAX).map(r => ({ id: r.id, von: r.from, betreff: r.subject, auszug: r.snippet })));
      const answer = await claude.ask(prompt, { system: SYSTEM, maxTokens: 2500 });
      const list = JSON.parse(str(answer).slice(str(answer).indexOf("["), str(answer).lastIndexOf("]") + 1));
      if (!Array.isArray(list)) throw new Error("bad answer");
      for (const x of list) if (x && fresh.some(r => r.id === x.id)) cache[x.id] = { keep: x.keep !== false, prio: [1, 2, 3].includes(x.prio) ? x.prio : 2,
        due: /^\d{4}-\d{2}-\d{2}$/.test(str(x.due)) ? x.due : null, topic: str(x.topic).slice(0, 40), reply: str(x.reply).slice(0, 700) || null };
      storage.set(TRY, { key: "", n: 0 });
    } catch (e) { storage.set(TRY, { key: keyOf, n: /^(refused|empty|bad)|no text/.test(e.message) ? 2 : e instanceof SyntaxError ? n + 1 : n }); }
  }
  storage.set(AI, cache);
  return cache;
}

// Dringlichkeit: 0 heute/überfällig, 1 in 1-2 Tagen, 2 diese Woche, 3 später oder keine Frist.
const daysLeft = (m, ctx) => (m.due ? daysUntil(m.due, ctx.now, ctx.timeZone) : null);
const urgency = (m, ctx) => { const d = daysLeft(m, ctx); return d === null ? 3 : d <= 0 ? 0 : d <= 2 ? 1 : d <= 7 ? 2 : 3; };
const colorOf = u => [RED, ORANGE, accent, muted][u];
const dueWord = (m, ctx) => { const d = daysLeft(m, ctx);
  if (d === null) return sayDay(dayOf(m.at, ctx.timeZone), "de-DE", { day: "numeric", month: "numeric" });
  return d < 0 ? "Überfällig" : d === 0 ? "Frist heute" : d === 1 ? "Frist morgen" : "Frist " + sayDay(dayOf(m.due, ctx.timeZone), "de-DE", { weekday: "short", day: "numeric", month: "numeric" }); };
const sorted = (list, ctx) => [...list].sort((a, b) => (urgency(a, ctx) + a.prio) - (urgency(b, ctx) + b.prio) || b.at - a.at);

widget = {
  layout: 2,
  initialState: { mails: [], more: false, at: 0, armed: null, done: [] }, refreshMinutes: EVERY,
  leftOut: { small: ["draft", "refresh"] },
  async load(ctx) {
    const rows = rowsOf(await connector.call("search_threads", { query: "in:inbox newer_than:21d -category:promotions -category:social -category:forums", pageSize: 25, view: "THREAD_VIEW_SUMMARY" }));
    let ai = {}; try { ai = await classify(rows, ctx.now); } catch {}
    const kept = rows.map(r => ({ ...r, ...(ai[r.id] || { keep: true, prio: 2, due: null, topic: "", reply: null }) })).filter(r => r.keep);
    ctx.state.mails = kept.slice(0, MAX).map(({ id, from, subject, at, url, prio, due, topic, reply }) => ({ id, from, subject, at, url, prio, due, topic, reply }));
    ctx.state.more = kept.length > MAX;
    ctx.state.done = (ctx.state.done || []).filter(id => kept.some(r => r.id === id));
    ctx.state.at = ctx.now;
  },
  timeline(ctx) { const a = ctx.state.armed, old = ctx.state.at + LATE + 1000;
    return [a && a.until > ctx.now ? { at: a.until, state: { armed: null } } : null, ctx.loadError && ctx.state.at && old > ctx.now ? { at: old, state: {} } : null,
      { at: new Date(new Date(ctx.now).setHours(24, 0, 1, 0)).getTime(), state: {} }].filter(Boolean).sort((x, y) => x.at - y.at); },
  actions: {
    async refresh(ctx) { storage.remove(TRY); await widget.load(ctx); },
    // Legt die vorgeschlagene Antwort als Gmail-Entwurf im Verlauf an. Danach sendet die Taste nichts mehr.
    async draft(ctx, a) {
      const s = ctx.state, m = s.mails.find(x => x.id === a.id);
      if (!m || !m.reply || (s.done || []).includes(m.id)) return;
      const th = await connector.call("get_thread", { threadId: m.id, messageFormat: "METADATA_ONLY" });
      const msgs = th.data && Array.isArray(th.data.messages) ? th.data.messages : null;
      if (!msgs) throw new Error("get_thread gave another shape");
      const last = [...msgs].reverse().find(x => x && !(Array.isArray(x.labelIds) && x.labelIds.includes("SENT")) && str(x.sender).includes("@"));
      if (!last) throw new Error("no sender in thread");
      const subject = /^(re|aw):/i.test(m.subject) ? m.subject : "Re: " + m.subject;
      try { await connector.call("create_draft", { to: [last.sender], subject, body: m.reply, replyToMessageId: last.id }); }
      catch (e) { if (!e.confirm) throw e; s.armed = { id: m.id, until: ctx.now + 20000 }; return; }
      s.done = [...(s.done || []), m.id]; s.armed = null;
    },
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("envelope", { font: 17, label: "Mails" }), Text(String(ctx.state.mails.length), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const l = sorted(ctx.state.mails, ctx), m = l[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Postfach", { font: 15, weight: "semibold" }),
        Text(l.length ? l.length + " warten auf dich" : "Nichts wartet", { font: 15, lineLimit: 1, minScale: 0.6 }),
        m ? Text(m.from + " · " + dueWord(m, ctx), { font: 15, lineLimit: 1, color: "secondary", privacy: true }) : null); },
    inline: ctx => Text(ctx.state.mails.length ? ctx.state.mails.length + " Mails warten" : "Postfach leer"),
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, s = ctx.state, R = ctx.height - 40, list = sorted(s.mails, ctx), small = f === "small", tall = f === "large" || f === "extraLarge" || f === "extraWide";
    const failed = !!ctx.loadError && ctx.now - s.at > LATE, done = id => (s.done || []).includes(id);
    const again = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Aktualisieren", font: 17, color: gray, width: 32, height: 32, frameAlign: "trailing" }));
    if (!list.length) { const [big, note, icon] = failed ? ["Keine Mails", "Nicht geladen", "cloud-slash"] : !s.at ? ["Lädt gleich", "Postfach", "envelope"] : ["Alles erledigt", "Nichts wartet", "check-circle"];
      return VStack({ ...root, align: "leading", spacing: 4 }, HStack({ ...LEFT, align: "top" }, Icon(icon, { font: small ? 28 : 34, style: "duotone", color: accent, fill: accent }), Spacer(), small ? null : again),
        Spacer(), second(note, small ? 13 : 15), t(big, small ? 17 : 28, "bold", { lineLimit: 2 })); }
    const bar = (m, h) => Capsule({ fill: colorOf(urgency(m, ctx)), width: [6, 4, 2][m.prio - 1], height: h, privacy: true });
    const due = (m, size) => t(dueWord(m, ctx), size, "semibold", { color: colorOf(urgency(m, ctx)), fixedSize: true, privacy: true });
    const key = (m, size) => { const on = !!s.armed && s.armed.id === m.id && s.armed.until > ctx.now, word = done(m.id) ? "Erstellt" : on ? "Tap again" : "Entwurf";
      if (tall) return Toggle({ isOn: false, style: "check", action: "draft", args: { id: m.id }, font: 17, width: 116, height: 44, frameAlign: "trailing", hidden: !m.reply }, t(word, size, "semibold"));
      return (on ? main : quiet)(word, "draft", { id: m.id }, { width: 84, height: 32, padding: 0, font: size, hidden: !m.reply }); };
    const lines = (m, size) => VStack({ align: "leading", spacing: size > 13 ? 6 : 4, ...LEFT }, t(m.from, size, "semibold", { privacy: true, ...LEFT }),
      HStack({ spacing: 6, ...LEFT }, due(m, size), second((m.topic ? m.topic + " · " : "") + m.subject, size, { privacy: true, ...LEFT })));
    const row = (m, rh, size) => HStack({ spacing: 10, height: rh, ...LEFT }, Link(m.url, HStack({ spacing: 10, height: rh - 2, ...LEFT }, bar(m, rh - 12), lines(m, size))), key(m, size));
    const count = s.more ? MAX + "+" : list.length;
    if (small) { const rh = R - 32;
      return List({ id: "mails", spacing: 0, ...root }, Header({ height: 32 }, t(count + " offen", 13, "semibold", { accentable: true, ...LEFT })),
        list.map(m => HStack({ spacing: 8, height: rh, align: "top", ...LEFT }, bar(m, rh - 4),
          VStack({ align: "leading", spacing: 4, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }, Link(m.url, HStack({ height: 32, ...LEFT, frameAlign: "topLeading" }, t(m.from, 13, "semibold", { privacy: true, ...LEFT }))),
            second(m.subject, 13, { privacy: true, lineLimit: 2, margin: { top: -12 }, ...LEFT }), Spacer({ minLength: 0 }), due(m, 13)))));
    }
    if (f === "medium") { const rh = Math.floor((R - 32) / 2);
      return ZStack({ ...root, align: "topTrailing" }, List({ id: "mails", spacing: 0 },
        Header({ height: 32, padding: { trailing: 36 } }, t(count + " Mails offen", 15, "semibold", { accentable: true, ...LEFT })), list.map(m => row(m, rh, 13))), again); }
    // Groß: oben die dringendste Mail mit Antwortvorschlag, darunter der Rest.
    const top = list[0], rest = list.slice(1), size = f === "extraLarge" ? 15 : 13, wide = f === "extraWide", on = !!s.armed && s.armed.id === top.id && s.armed.until > ctx.now;
    // Extra groß: so viele Zeilen wie Mails da sind (höchstens 5), die Karte mit dem Entwurf nimmt den Rest.
    const xl = f === "extraLarge", CH = 150, BH = wide ? 118 : 124;
    // Übersicht nach Frist: wie viele Mails heute, bald, diese Woche, später.
    const cw = (wide ? (ctx.width - 72) / 2 : ctx.width - 40) - 8, bw = Math.max(40, cw - 104 - 32 - 16);
    const kinds = [["Heute fällig", 0], ["In 1–2 Tagen", 1], ["Diese Woche", 2], ["Später, ohne", 3]].map(([label, u]) => [label, u, list.filter(m => urgency(m, ctx) === u).length]);
    const block = VStack({ align: "leading", spacing: 6, height: BH, ...LEFT, frameAlign: "topLeading" }, t("Nach Frist", 15, "semibold", { color: gray }),
      kinds.map(([label, u, n]) => HStack({ spacing: 8, height: 20, ...LEFT }, t(label, 13, "regular", { width: 104, frameAlign: "leading" }),
        ZStack({ align: "leading", width: bw, height: 8 }, Capsule({ fill: { color: S.ink, opacity: 0.15 }, width: bw, height: 8 }), Capsule({ fill: colorOf(u), width: n ? Math.max(8, bw * n / list.length) : 0, height: 8, privacy: true })),
        t(String(n), 13, "semibold", { monospacedDigit: true, width: 32, textAlign: "trailing", frameAlign: "trailing", privacy: true }))));
    const card = VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: wide ? "concentric" : 16, ...LEFT, height: CH, frameAlign: "topLeading" },
      HStack({ spacing: 8, ...LEFT }, bar(top, 18), t(top.from, 15, "semibold", { privacy: true, maxWidth: "infinity", frameAlign: "leading" }), due(top, 15)),
      second((top.topic ? top.topic + " · " : "") + top.subject, 13, { privacy: true, ...LEFT }),
      t(top.reply || "Keine Antwort nötig. Öffnen und erledigen.", 13, "regular", { privacy: true, lineLimit: 2, color: top.reply ? S.ink : muted, ...LEFT }),
      Spacer({ minLength: 0 }),
      HStack({ spacing: 8, ...LEFT }, top.reply ? (done(top.id) ? quiet("Entwurf erstellt", "draft", { id: top.id }, { height: 36, font: 15 }) : main(on ? "Tap again" : "Entwurf übernehmen", "draft", { id: top.id }, { height: 36, font: 15, icon: "pencil-simple" })) : null,
        Link(top.url, t("Öffnen", 15, "semibold", { color: accent, height: 36, padding: { horizontal: 8 } }))));
    const title = HStack({ height: 32, ...LEFT }, t(count + " Mails warten auf dich", 17, "semibold", { accentable: true, ...LEFT }), wide ? null : again);
    const restList = (rh, sz, pad = 0) => rest.length ? List({ id: "rest", spacing: 0, maxWidth: "infinity" }, Header({ height: 32, padding: { trailing: pad } }, t("Danach", 15, "semibold", { color: gray, ...LEFT })), rest.map(m => row(m, rh, sz)))
      : VStack({ ...FULL, frameAlign: "topLeading", padding: { top: 8 } }, second("Sonst wartet nichts.", 15));
    if (wide) return HStack({ ...root, spacing: 32, align: "top" }, VStack({ spacing: 8, align: "leading", ...FULL, frameAlign: "topLeading" }, title, card, block),
      ZStack({ align: "topTrailing", ...FULL }, restList(Math.floor((R - 32) / 5), 13, 36), again));
    const room = R - 32 - 8 - CH - 8 - 32 - (xl ? BH + 8 : 0), n = Math.max(1, Math.floor(room / (xl ? 50 : 44))), rh = Math.floor(room / n);
    return VStack({ ...root, spacing: 8, align: "leading" }, title, card, xl ? block : null, restList(rh, size));
  },
};
