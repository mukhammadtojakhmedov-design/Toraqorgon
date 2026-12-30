// Масжидлар: янги масжид учун қатор қўшинг. Тартиб: Бомдод, Пешин, Аср, Шом, Хуфтон
const MASJIDLAR = [
  ["Шайх Усмон Зуннурайн жоме масжиди", "Туркистон МФЙ", ["06:40","12:50","15:20","16:55","18:40"]],
];
(() => {
  const NAMES = ["Бомдод","Пешин","Аср","Шом","Хуфтон"];
  const t = x => (typeof latin !== "undefined" && latin) ? tr(x) : x;
  const make = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text || ""; if (cls) e.className = cls; return e; };

  const style = make("style");
  style.textContent = `#namoz{margin:0;width:100%;max-width:100%;height:100%;max-height:100%;border-radius:0;padding:0 0 24px;background:var(--bg)}
#namoz .nhead{background:linear-gradient(160deg,#0a6347,#0d3f5c);border-radius:0 0 28px 28px}
.times{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:12px}
.times div{text-align:center;padding:10px 0;border-radius:12px;background:#8882;font-size:11.5px}
.times b{display:block;font-size:15px;margin-top:4px}
.times .next{background:#2a9d4b;color:#fff}
#nlist{padding:12px}`;
  document.head.append(style);

  const box = make("dialog"); box.id = "namoz";
  box.innerHTML = `<div class="nhead"><div class="top"><form method="dialog"><button class="btn">←</button></form><div><h2></h2><p></p></div></div><div id="nnext"></div></div><div id="nlist"></div>`;
  document.body.append(box);

  const saved = () => { try { return localStorage.getItem("masjid"); } catch { return null; } };
  const mins = s => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  const now = () => mins(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()));
  const nextOf = times => { const i = times.findIndex(x => mins(x) > now()); return i < 0 ? 0 : i; };
  const grid = times => {
    const g = make("div", "", "times");
    times.forEach((x, i) => {
      const c = make("div", t(NAMES[i]), i === nextOf(times) ? "next" : "");
      c.append(make("b", x)); g.append(c);
    });
    return g;
  };

  // Админ сақлаган рўйхат data.js ичида туради
  const list = () => (typeof DATA !== "undefined" && DATA["Намоз"]) || MASJIDLAR;
  const isAdmin = () => typeof store !== "undefined" && !!store.get();

  const ed = make("dialog"); ed.id = "nedit";
  ed.innerHTML = `<h2>Масжид</h2><input placeholder="Масжид номи"><input placeholder="Маҳалла">` +
    NAMES.map(n => `<label>${n}<input type="time"></label>`).join("") +
    `<button class="close" id="nsave">Сақлаш</button><button class="close" id="ndel">🗑 Ўчириш</button><p id="nst"></p><form method="dialog"><button class="close">Ёпиш</button></form>`;
  document.body.append(ed);
  style.textContent += `#nedit input{width:100%;margin:6px 0;padding:11px;border-radius:12px;border:1px solid #8886;background:var(--bg);color:var(--ink);font:inherit}`;

  let index = -1;
  const fields = () => [...ed.querySelectorAll("input")];
  const q = s => ed.querySelector(s);
  function edit(i) {
    index = i;
    const m = list()[i] || ["", "", []];
    fields().forEach((f, n) => f.value = n < 2 ? m[n] : m[2][n - 2] || "");
    q("#ndel").hidden = i < 0 || list().length < 2;
    q("#ndel").textContent = "🗑 Ўчириш"; q("#nst").textContent = "";
    ed.showModal();
  }
  async function save(change) {
    q("#nsave").disabled = q("#ndel").disabled = true;
    q("#nst").textContent = "Кутинг...";
    try {
      document.querySelector("#key").value = store.get();
      const { sha, data } = await read();
      data["Намоз"] = change(data["Намоз"] || MASJIDLAR.slice());
      await api({ message: "data: Намоз", sha, content: enc("const DATA = " + JSON.stringify(data, null, 2) + ";\n") });
      if (typeof DATA !== "undefined") Object.assign(DATA, data);
      ed.close(); draw();
    } catch (e) { q("#nst").textContent = e.message; }
    q("#nsave").disabled = q("#ndel").disabled = false;
  }
  q("#nsave").onclick = () => {
    const v = fields().map(f => f.value.trim());
    if (!v[0] || v.slice(2).some(x => !x)) { q("#nst").textContent = "Номи ва барча вақтларни ёзинг"; return; }
    const item = [v[0], v[1], v.slice(2)], i = index;
    save(l => i < 0 ? [...l, item] : l.map((x, n) => n === i ? item : x));
  };
  q("#ndel").onclick = () => {
    if (q("#ndel").textContent === "🗑 Ўчириш") { q("#ndel").textContent = "Ўчирилсинми? Яна босинг"; return; }
    const i = index;
    save(l => l.filter((x, n) => n !== i));
  };

  function draw() {
    box.querySelector("h2").textContent = "🕌 " + t("Намоз вақтлари");
    box.querySelector("p").textContent = t("Жамоат намози вақтлари");
    const mine = list().find(m => m[0] === saved()) || list()[0];
    const i = nextOf(mine[2]), left = (mins(mine[2][i]) - now() + 1440) % 1440;
    const h = Math.floor(left / 60);
    box.querySelector("#nnext").replaceChildren(
      make("p", t(mine[0])),
      make("h2", t("Кейинги: " + NAMES[i] + " ") + mine[2][i]),
      make("p", t((h ? h + " соат " : "") + left % 60 + " дақиқа қолди")),
      grid(mine[2]));
    box.querySelector("#nlist").replaceChildren(...list().map((m, k) => {
      const card = make("article", "", "card");
      const b = make("button", t(m === mine ? "★ Танланган" : "☆ Танлаш"), "chip");
      b.onclick = () => { try { localStorage.setItem("masjid", m[0]); } catch {} draw(); };
      card.append(make("h3", t(m[0])), make("p", t(m[1])), grid(m[2]), b);
      if (isAdmin()) {
        const e = make("button", "✏️ Ўзгартириш", "chip");
        e.onclick = () => edit(k);
        card.append(e);
      }
      return card;
    }));
    if (isAdmin()) {
      const plus = make("button", "➕ Масжид қўшиш", "call");
      plus.onclick = () => edit(-1);
      box.querySelector("#nlist").append(plus);
    }
  }

  // Бош саҳифадаги карта
  style.textContent += `#ncard{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:var(--card);border-radius:24px;padding:16px;margin-bottom:12px;box-shadow:0 8px 24px #1b2a5a14}
#ncard i{display:grid;place-items:center;flex:none;width:52px;height:52px;border-radius:16px;font-style:normal;font-size:26px;background:#2a9d4b1f}
#ncard span{flex:1;min-width:0;display:block}#ncard small{display:block;color:var(--mut);font-size:13px}
#ncard b{font-size:18px}#ncard em{font-style:normal;font-weight:600;color:#12805c}#ncard s{text-decoration:none;font-size:24px;color:var(--mut)}`;
  const home = make("button"); home.id = "ncard";
  home.onclick = () => { draw(); box.showModal(); };
  document.querySelector("#services").closest("section").after(home);
  function card() {
    const m = list().find(x => x[0] === saved()) || list()[0];
    const i = nextOf(m[2]), left = (mins(m[2][i]) - now() + 1440) % 1440, h = Math.floor(left / 60);
    const info = make("span");
    info.append(make("small", t("Намоз вақтлари · " + m[0])), make("b", t(NAMES[i]) + " " + m[2][i]),
      make("em", t(" · " + (h ? h + " соат " : "") + left % 60 + " дақиқа қолди")));
    home.replaceChildren(make("i", "🕌"), info, make("s", "›"));
  }
  card();
  box.addEventListener("close", card);
  document.querySelector("#lang").addEventListener("click", card);
  setInterval(() => { card(); if (box.open) draw(); }, 30000);
})();
