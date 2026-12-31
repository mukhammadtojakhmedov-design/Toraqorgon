// AI ёрдамчи ойнаси
(() => {
  const style = el("style", `#aibtn{position:fixed;right:14px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:5;background:var(--blue);color:#fff;border-radius:30px;padding:14px 18px;font-weight:700;box-shadow:0 6px 18px #0005}
#ai textarea{width:100%;padding:13px;border-radius:12px;border:1px solid #8886;background:var(--bg);color:var(--ink);font:inherit}
#ai .card{background:var(--bg)}#ai>p{margin:10px 0;white-space:pre-line}`);
  const btn = el("button", "🤖 Ёрдамчи"); btn.id = "aibtn";
  const d = el("dialog", ""); d.id = "ai";
  const q = el("textarea", ""); q.rows = 3; q.maxLength = 300; q.placeholder = "Масалан: сантехник керак";
  const send = el("button", "Сўраш"); send.className = "close";
  const answer = el("p", ""), list = el("div", "");
  const close = el("button", "Ёпиш"); close.className = "close"; close.onclick = () => d.close();
  d.append(el("h2", "🤖 Тўрақўрғон ёрдамчиси"), q, send, answer, list, el("small", "AI хато қилиши мумкин. Шахсий маълумот ёзманг."), close);
  document.head.append(style);
  document.body.append(btn, d);
  btn.onclick = () => d.showModal();
  send.onclick = async () => {
    const text = q.value.trim(), data = window.Telegram?.WebApp?.initData;
    if (!text) return;
    if (!data) { answer.textContent = "Телеграм орқали очинг"; return; }
    send.disabled = true; answer.textContent = "Кутинг..."; list.replaceChildren();
    try {
      const r = await (await fetch(RATE_URL, { method: "POST", body: JSON.stringify({ ai: text, initData: data }) })).json();
      if (r.answer === undefined) { answer.textContent = r.error && r.error !== "bad" ? r.error : "Ёрдамчи ҳали уланмаган"; }
      else {
        answer.textContent = r.answer;
        list.replaceChildren(...r.found.map(([, x]) => { const c = contact(x); if (!x[1]) c.querySelector(".call")?.remove(); return c; }));
      }
    } catch { answer.textContent = "Уланиб бўлмади, қайта уриниб кўринг"; }
    send.disabled = false;
  };
})();
