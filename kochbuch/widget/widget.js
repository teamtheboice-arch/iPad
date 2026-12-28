// Einkaufsliste aus der Kochbuch-App. Brücke ist die Trello-Checkliste "Einkauf": Eintrag "Tomaten · 500 g".
const LISTE = "ari:cloud:trello::checklist/workspace/6a7c2327aea7e355fa96d7e9/6b328f6ed1886d43f00da044";
{ const call = connector.call, json = t => { try { const x = typeof t === "string" ? JSON.parse(t) : t; return typeof x === "object" ? x : null; } catch {} }, inner = d => (d && Object.keys(d).join() === "result" ? json(d.result) : null); connector.call = async (tool, input) => { const r = await call(tool, input), d = inner(r.data) ?? json(r.text) ?? (r.text[0] === "{" ? json("[" + r.text.replace(/\}\s*\n\{/g, "},{") + "]") : null) ?? r.data; return { text: r.text, data: d?.result === null && Object.keys(d).length === 1 ? null : inner(d) ?? d }; }; }
const read = async (ctx, tool, input) => { const s = ctx.state; if (s.byTap && !ctx.isTap) return null; if (s.tapUntil > ctx.now) input = s.tapInput; try { const r = await connector.call(tool, input); if (s.tapInput && !s.tapUntil) s.byTap = s.tapInput = null; s.tapUntil = 0; return s.byTap && !r.text && !r.data ? null : r; } catch (e) { if (e.confirm) { s.tapUntil = ctx.now + 20000; s.tapInput = input; } else if (!e.message.endsWith("only in an action, after a tap")) throw e; s.byTap = true; return null; } };

const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const INK = { light: "#14235A", dark: "#F3F5FF" }, GRAY = { light: "#14235AB3", dark: "#F3F5FFB3" }, BLUE = { light: "#1F3FA8", dark: "#A9BCFF" };
const POT = { light: "#1F3FA8", dark: "#3F63DB" }, RIM = { light: "#14235A", dark: "#F3F5FF" }, YOLK = "#FFD24A", GROUND = { light: "#FFFFFF", dark: "#0D1533" };
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

// Der Topf füllt sich mit dem Anteil, der schon im Korb liegt.
const pot = (w, h, share) => { const b = w * 0.78, rim = Math.max(5, h * 0.1), body = h - rim; return ZStack({ align: "top", width: w, height: h, label: "Topf, gefüllt mit dem Erledigten" },
  RoundedRectangle({ radius: h * 0.12, stroke: RIM, lineWidth: Math.max(4, w * 0.05), width: w * 0.94, height: h * 0.26, margin: { top: h * 0.27 } }),
  ZStack({ align: "bottom", frameAlign: "bottom", width: b, height: body, background: POT, cornerRadius: h * 0.16, margin: { top: rim } }, share > 0 ? Rectangle({ fill: YOLK, width: b, height: Math.max(3, share * body) }) : null),
  Capsule({ fill: RIM, width: w * 0.86, height: rim })); };

widget = {
  layout: 2,
  refreshMinutes: 30,
  // items: die nächsten offenen Sachen (höchstens 30), left: alle offenen, all: ganze Liste, korb: zuletzt Erledigtes als Text
  initialState: { items: null, left: 0, all: 0, korb: "", at: 0, armed: null, byTap: null, tapUntil: 0, tapInput: null },
  async load(ctx) {
    const r = await read(ctx, "trelloReadChecklist", { action: "get", checklistId: LISTE });
    if (!r) return;
    const list = r.data?.checkItems ?? r.data?.checklist?.checkItems, s = ctx.state;
    if (!Array.isArray(list)) throw new Error("Unexpected shape of the checklist");
    const all = list.filter(i => i && i.id && i.name).sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map(i => { const [n, ...m] = String(i.name).split(" · "); return { id: i.id, n: n.slice(0, 80), m: m.join(" · ").slice(0, 40), d: i.state === "COMPLETE" }; });
    const open = all.filter(i => !i.d);
    Object.assign(s, { items: open.slice(0, 30).map(({ id, n, m }) => ({ id, n, m })), left: open.length, all: all.length, korb: all.filter(i => i.d).slice(-6).reverse().map(i => i.n).join(", "), at: ctx.now });
  },
  actions: {
    async done(ctx, a) {
      const s = ctx.state, item = (s.items ?? []).find(i => i.id === a.id);
      if (!item) return;
      try { await connector.call("trelloWriteChecklist", { action: "update_item", checklistId: LISTE, itemId: a.id, checked: true }); }
      catch (e) { if (!e.confirm) throw e; s.armed = { id: a.id, until: ctx.now + 20000 }; return; }
      Object.assign(s, { armed: null, items: s.items.filter(i => i.id !== a.id), left: s.left - 1, korb: [item.n, ...s.korb.split(", ").filter(Boolean)].slice(0, 6).join(", ") });
    },
    refresh(ctx) { ctx.isTap = true; return widget.load(ctx); },
  },
  timeline(ctx) {
    const s = ctx.state, out = [];
    if (s.armed?.until > ctx.now) out.push({ at: s.armed.until, state: { armed: null } });
    if (s.tapUntil > ctx.now) out.push({ at: s.tapUntil, state: { tapUntil: 0 } });
    if (s.at && s.at + 3660000 > ctx.now) out.push({ at: s.at + 3660000, state: {} });
    return out.sort((a, b) => a.at - b.at);
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const s = ctx.state, H = ctx.height, f = ctx.family, small = f === "small", medium = f === "medium", items = s.items ?? [], some = items.length > 0, share = s.all ? (s.all - s.left) / s.all : 0;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: BLUE, color: INK, design: "rounded", padding: 4, lineGap: 3, align: "leading", spacing: 0, ...FULL };
    const again = s.tapUntil > ctx.now, old = s.at && (s.byTap || ctx.now - s.at > 3600000);
    const age = old ? Text({ date: s.at, style: "relative" }, { font: 13, color: GRAY, lineLimit: 1, minScale: 0.8, ...LEFT }) : null;
    const big2 = !!s.byTap && (!s.items || again);
    const load = big2
      ? Button({ action: "refresh" }, HStack({ height: 32, padding: { horizontal: 10 }, background: { color: INK, opacity: 0.12 }, clip: "capsule" }, t(again ? "Nochmal" : "Laden", 13, "semibold", { fixedSize: true })))
      : Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Neu laden", font: 17, color: GRAY, width: 32, height: 32, frameAlign: medium || f === "extraWide" ? "trailing" : "topTrailing" }));
    const reload = Button({ action: "refresh", margin: { horizontal: -4, bottom: -4 } }, HStack({ align: "center", height: 40, maxWidth: "infinity", clip: "capsule", background: POT }, t(again ? "Nochmal" : s.byTap && !s.items ? "Laden" : "Neu laden", 15, "semibold", { color: "#FFFFFF" })));

    // Eine Zeile: Name, Menge, Knopf. Schreibt "erledigt" nach Trello.
    const button = (i, font, o) => { const armed = s.armed?.id === i.id && s.armed.until > ctx.now; return Button({ action: "done", args: { id: i.id }, layoutPriority: 1 }, HStack({ align: "center", clip: "capsule", background: armed ? YOLK : POT, ...o }, t(armed ? "Nochmal" : "Erledigt", font, "semibold", { color: armed ? "#14235A" : "#FFFFFF" }))); };
    const long = (i, font, o) => !o && i.n.length > (font > 13 ? 21 : 17);   // lange Namen bekommen beide Zeilen
    const name = (i, font, o) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, ...LEFT }, t(i.n + (long(i, font, o) && i.m ? " · " + i.m : ""), font, "semibold", { ...LEFT, lineLimit: long(i, font, o) || !i.m ? 2 : 1, ...o }), i.m && !long(i, font, o) ? t(i.m, font, "regular", { color: BLUE, ...LEFT }) : null);
    const row = (h, font) => i => HStack({ spacing: 8, height: h, maxWidth: "infinity" }, name(i, font), button(i, font, font > 13 ? { width: 88, height: 34 } : { width: 74, height: 32 }));
    const list = (title, rows, pad = 0) => List({ id: "liste", spacing: 0 }, Header({ height: 32, align: "center", padding: { trailing: pad } }, t(title, 15, "semibold", { ...LEFT, minScale: 0.87 })), items.map(rows));

    const state = !s.items ? (ctx.loadError ? "Offline" : s.byTap ? "Noch leer" : "Lädt") : s.left ? "Mehr laden" : s.all ? "Alles da" : "Liste leer";
    const hero = (font, words) => VStack({ align: "leading", spacing: 2 }, t(some ? "Offen" : "Einkauf", 15, "regular", { color: GRAY }), t(some ? String(s.left) : state, some ? font : words, "bold", { minScale: 0.7, contentTransition: "numericText", accentable: true }));

    if (small) {
      if (!some) return VStack(root, HStack({ align: "top", spacing: 4 }, t("Einkauf", 15, "regular", { color: GRAY }), Spacer({ minLength: 0 }), pot(40, 30, share)), t(state, 17, "bold", { minScale: 0.8 }), age, Spacer({ minLength: 0 }), reload);
      const wide = { height: 36, maxWidth: "infinity" }, edge = { margin: { horizontal: -4 }, maxWidth: "infinity" };
      if (s.byTap) return VStack({ ...root, padding: { horizontal: 4 } }, HStack({ height: 32, spacing: 4, maxWidth: "infinity" }, age, load), list(s.left + " kaufen", i => VStack({ align: "leading", spacing: 6, height: H - 96, ...LEFT }, t(i.n, 13, "semibold", { ...LEFT, minScale: 0.8 }), VStack(edge, button(i, 13, { ...wide, height: 32 })))));
      return VStack({ ...root, padding: { horizontal: 4 } }, list(s.left + " kaufen", i => VStack({ align: "leading", spacing: 0, height: H - 64, ...LEFT }, Spacer({ minLength: 0 }), name(i, 13, i.n.includes(" ") ? { lineLimit: 2 } : { lineLimit: 1, minScale: 0.7 }), Spacer({ minLength: 8 }), VStack(edge, button(i, 13, wide)))));
    }
    if (medium) return HStack({ ...root, align: "top", spacing: 12 },
      VStack({ align: "leading", spacing: 0, width: some ? 72 : 130, maxHeight: "infinity" }, hero(34, 20), age, Spacer({ minLength: 0 }), big2 && some ? null : pot(72, old ? 36 : 46, share)),
      ZStack({ align: "topTrailing", ...FULL, margin: { vertical: some ? -4 : 0 } }, some ? list("Einkauf", row((H - 64) / 2, 13), 32) : VStack(FULL, Spacer({ minLength: 0 }), reload), big2 ? null : load));
    const wide = f === "extraWide", xl = f === "extraLarge";
    const korb = VStack({ align: "leading", spacing: 6, padding: 12, maxWidth: "infinity", frameAlign: "leading", background: { light: "#EEF1FA", dark: "#1F2B59" }, cornerRadius: 16, margin: { horizontal: -4, bottom: -4 } },
      t(s.korb ? "Schon im Korb: " + (s.all - s.left) : "Noch nichts im Korb", 15, "semibold"), t(s.korb ? s.korb : "Erledigtes sammelt sich hier.", 13, "regular", { color: GRAY, lineLimit: 2, height: 36, maxWidth: "infinity", frameAlign: "topLeading" }));
    const big = (w, h) => HStack({ maxWidth: "infinity" }, Spacer({ minLength: 0 }), pot(w, h, share), Spacer({ minLength: 0 }));
    const top = (font, w, h, room) => HStack({ align: "top", spacing: 12, height: room, maxWidth: "infinity" }, VStack({ align: "leading", spacing: 2, ...LEFT }, hero(font, 28), xl || wide ? age : null), !xl && !wide && some ? age : null, w && !big2 ? pot(w, h, share) : null, wide && some && !big2 ? null : load);
    if (wide) return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, top(48, 0, 0, 100), Spacer({ minLength: 0 }), big(200, 122), Spacer({ minLength: 12 }), korb),
      some ? ZStack({ align: "topTrailing", ...FULL, margin: { vertical: -4 } }, list("Einkaufsliste", row((H - 64) / 5, 15), big2 ? 0 : 32), big2 ? null : load) : VStack(FULL, Spacer({ minLength: 0 }), reload));
    if (!some) return VStack(root, top(34, 0, 0, 78), old && !xl ? age : null, Spacer({ minLength: 0 }), big(xl ? 270 : 210, xl ? 180 : 140), Spacer({ minLength: 0 }), reload);
    if (xl) return VStack(root, top(48, 124, 84, 96), list("Einkaufsliste", row(57, 15)), VStack({ height: 8 }), korb);
    return VStack({ ...root, padding: { top: 4, horizontal: 4 } }, top(34, 92, 58, 62), list("Einkaufsliste", row((H - 36 - 62 - 32) / 4, 15)));
  },
  lockScreen: {
    circular: ctx => { const s = ctx.state; return s.all ? Gauge({ value: s.all - s.left, max: s.all, valueLabel: String(s.left), label: "Offen", style: "circularCapacity" }) : Icon("shopping-cart", { font: 24, label: "Einkaufsliste leer" }); },
    rectangular: ctx => { const s = ctx.state; return VStack({ align: "leading", spacing: 0, ...LEFT },
      Text(s.left ? "Einkauf: " + s.left + " offen" : "Einkauf", { font: 15, weight: "semibold", lineLimit: 1 }), Text(s.items?.[0]?.n ?? (s.all ? "Alles im Korb" : "Liste leer"), { font: 15, lineLimit: 1, minScale: 0.7 }), s.all ? Progress({ value: s.all - s.left, total: s.all }) : null); },
    inline: ctx => Text(ctx.state.left ? ctx.state.left + " Sachen einkaufen" : "Nichts einzukaufen"),
  },
};
