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

  function draw() {
    box.querySelector("h2").textContent = "🕌 " + t("Намоз вақтлари");
    box.querySelector("p").textContent = t("Жамоат намози вақтлари");
    const mine = MASJIDLAR.find(m => m[0] === saved()) || MASJIDLAR[0];
    const i = nextOf(mine[2]), left = (mins(mine[2][i]) - now() + 1440) % 1440;
    const h = Math.floor(left / 60);
    box.querySelector("#nnext").replaceChildren(
      make("p", t(mine[0])),
      make("h2", t("Кейинги: " + NAMES[i] + " ") + mine[2][i]),
      make("p", t((h ? h + " соат " : "") + left % 60 + " дақиқа қолди")),
      grid(mine[2]));
    box.querySelector("#nlist").replaceChildren(...MASJIDLAR.map(m => {
      const card = make("article", "", "card");
      const b = make("button", t(m === mine ? "★ Танланган" : "☆ Танлаш"), "chip");
      b.onclick = () => { try { localStorage.setItem("masjid", m[0]); } catch {} draw(); };
      card.append(make("h3", t(m[0])), make("p", t(m[1])), grid(m[2]), b);
      return card;
    }));
  }

  const tile = make("button", "", "item");
  tile.style.setProperty("--c", "#0a6347");
  tile.append(make("i", "🕌"), "Намоз вақтлари");
  tile.onclick = () => { draw(); box.showModal(); };
  document.querySelector("#services").append(tile);
  setInterval(() => { if (box.open) draw(); }, 30000);
})();
