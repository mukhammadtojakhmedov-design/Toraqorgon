(() => {
  const ADMIN = 1903040487;
  const app = window.Telegram?.WebApp;
  const isAdmin = app?.initDataUnsafe?.user?.id === ADMIN;
  if (!isAdmin) document.querySelector("#admin").hidden = true;

  const CATS = [...["Йўқотма","Топилма","Вакансия","Жаноза","Иш керак","Уй-жой","Эски-туски"].map(x => [x, "📋 " + x]),
    ...FOLDERS.map(f => [f.key, "📞 " + f.name]),
    ...["Коммунал","Дачалар","Реклама","Стадионлар"].map(x => [x, "📞 " + x])];
  const catName = k => (CATS.find(c => c[0] === k) || [k, k])[1];
  let pending = [], approved = [];

  const style = el("style", `#elon input,#elon select,#elon textarea{width:100%;margin-top:8px;padding:13px;border-radius:12px;border:1px solid #8886;background:var(--bg);color:var(--ink);font:inherit}`);
  document.head.append(style);
  const form = el("dialog", ""); form.id = "elon";
  form.innerHTML = `<h2>Эълон ёки рақам бериш</h2><select></select><input maxlength="80" placeholder="Номи, исм ёки сарлавҳа"><input maxlength="30" type="tel" placeholder="Телефон"><textarea maxlength="300" rows="3" placeholder="Матни / изоҳ"></textarea><button class="close">Юбориш</button><p role="status"></p><form method="dialog"><button class="close">Ёпиш</button></form>`;
  const mod = el("dialog", ""); mod.id = "mod";
  mod.innerHTML = `<h2>Келган эълонлар</h2><div></div><form method="dialog"><button class="close">Ёпиш</button></form>`;
  document.body.append(form, mod);
  const [cat, nom, tel, izoh] = form.querySelectorAll("select,input,textarea");
  const send = form.querySelector("button"), status = form.querySelector("p");
  cat.append(...CATS.map(c => new Option(c[1], c[0])));

  async function call(body) {
    const r = await (await fetch(RATE_URL, body && { method: "POST", body: JSON.stringify({ ...body, initData: app.initData }) })).json();
    if (r.error) throw new Error(r.error);
    if (!r.items) throw new Error("Сервер янгиланмаган");
    approved = r.items; pending = r.pending || [];
    merge(); draw();
  }
  function merge() {
    if (typeof DATA === "undefined") return;
    Object.keys(DATA).forEach(k => { if (Array.isArray(DATA[k])) DATA[k] = DATA[k].filter(x => !x.server); });
    approved.forEach(r => {
      const a = [r.nom, r.tel, r.izoh]; a.server = true;
      (DATA[r.bolim] = DATA[r.bolim] || []).push(a);
    });
    numbers(); funerals();
  }
  function draw() {
    open.textContent = "📥 Тасдиқлаш (" + pending.length + ")";
    mod.querySelector("div").replaceChildren(...[...pending, ...approved].map(r => {
      const card = el("article", ""); card.className = "card";
      card.append(el("p", (r.holat === "new" ? "⏳ Янги · " : "✅ ") + catName(r.bolim)), el("h3", r.nom), el("p", r.tel), el("p", r.izoh));
      const button = (text, action) => {
        const b = el("button", text); b.className = "rate";
        b.onclick = async () => { b.disabled = true; try { await call({ action, id: r.id }); } catch (e) { b.textContent = e.message; } };
        card.append(b);
      };
      if (r.holat === "new") button("✅ Тасдиқлаш", "ok");
      button("🗑 Ўчириш", "del");
      return card;
    }));
  }

  const open = el("button", "📥 Тасдиқлаш"); open.className = "close";
  open.onclick = () => { mod.showModal(); call({ action: "list" }).catch(() => {}); };
  if (isAdmin) document.querySelector("#admin").before(open);

  document.querySelectorAll("nav .plus").forEach(p => p.onclick = e => {
    e.preventDefault(); types.showModal();
  });
  send.onclick = async () => {
    if (!app?.initData) { status.textContent = "Телеграм орқали очинг"; return; }
    if (!nom.value.trim() || !tel.value.trim()) { status.textContent = "Ном ва телефонни ёзинг"; return; }
    send.disabled = true; status.textContent = "Кутинг...";
    try {
      await call({ action: "add", bolim: cat.value, nom: nom.value.trim(), tel: tel.value.trim(), izoh: izoh.value.trim() });
      nom.value = tel.value = izoh.value = "";
      status.textContent = "Юборилди. Админ тасдиқлагач кўринади.";
    } catch (e) { status.textContent = e.message; }
    send.disabled = false;
  };

  style.textContent += `#promo{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:18px;margin-bottom:12px;border-radius:24px;background:#1f9d4b;color:#fff}
#promo b,#promo small{display:block}#promo b{font-size:18px}
.type{display:block;width:100%;text-align:left;padding:15px;margin-bottom:8px;border-radius:16px;background:var(--bg);font-weight:600}`;

  const types = el("dialog", ""); types.id = "types";
  types.innerHTML = `<h2>Эълон бериш</h2><div></div><form method="dialog"><button class="close">Ёпиш</button></form>`;
  document.body.append(types);
  [["🔍 Йўқотдим","Йўқотма"],["✅ Топиб олдим","Топилма"],["💼 Бўш иш ўрни","Вакансия"],["🙋 Иш керак","Иш керак"],["🏠 Уй-жой сотиш / ижара","Уй-жой"],["🧺 Эски-туски","Эски-туски"],["🕌 Жаноза эълони","Жаноза"],["📞 Телефон рақам","Рақамлар"]].forEach(([text, key]) => {
    const b = el("button", text); b.className = "type";
    b.onclick = () => { types.close(); cat.value = key; status.textContent = ""; form.showModal(); };
    types.querySelector("div").append(b);
  });

  const services = document.querySelector("#services").closest("section");
  const market = el("section", "");
  market.append(el("h2", "Олди-сотди ва иш"));
  const grid = el("div", ""); grid.className = "grid";
  [["🏠","Уй-жой","#7b52d9"],["🧺","Эски-туски","#e8710a"],["🙋","Иш керак","#3461d1"]].forEach(([icon, key, color]) => {
    const b = el("button", ""); b.className = "item"; b.style.setProperty("--c", color);
    b.append(el("i", icon), el("span", key));
    b.onclick = () => showList(key, items(key));
    grid.append(b);
  });
  market.append(grid);

  const promo = el("button", ""); promo.id = "promo";
  const words = el("span", "");
  words.append(el("b", "Бепул эълон беринг"), el("small", "Йўқотма, топилма, иш, уй-жой, жаноза"));
  promo.append(el("b", "➕"), words);
  promo.onclick = () => types.showModal();

  const janoza = el("section", ""); janoza.hidden = true;
  function funerals() {
    const list = approved.filter(r => r.bolim === "Жаноза").slice(-3).reverse();
    janoza.hidden = !list.length;
    janoza.replaceChildren(el("h2", "Жанозалар"), ...list.map(r => contact([r.nom, r.tel, r.izoh])));
  }
  services.after(market, promo, janoza);

  if (app?.addToHomeScreen && app.isVersionAtLeast("8.0")) {
    const install = el("button", "📲 Телефон экранига қўшиш"); install.className = "close";
    install.onclick = () => app.addToHomeScreen();
    janoza.after(install);
  }

  if (RATE_URL) call(app?.initData ? { action: "list" } : null).catch(() => {});
})();
