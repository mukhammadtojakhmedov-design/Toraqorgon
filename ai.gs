// AI ёрдамчи. Калит Script properties'да: GEMINI_API_KEY
function askAI(q) {
  const user = check(q.initData);
  if (!user) return json({ error: "Телеграм орқали очинг" });
  const question = String(q.ai).slice(0, 300);
  const cache = CacheService.getScriptCache(), k = "ai" + user.id;
  const used = Number(cache.get(k) || 0);
  if (used >= 10) return json({ error: "Бир соатда 10 та савол бериш мумкин" });
  cache.put(k, String(used + 1), 3600);

  const js = UrlFetchApp.fetch("https://raw.githubusercontent.com/mukhammadtojakhmedov-design/Toraqorgon/main/data.js?t=" + Date.now()).getContentText();
  const data = JSON.parse(js.slice(js.indexOf("{"), js.lastIndexOf("}") + 1));
  const gas = gasTotals(), rows = [];
  Object.keys(data).forEach(cat => {
    if (cat === "Намоз" || !Array.isArray(data[cat])) return;
    data[cat].forEach(x => rows.push([cat, x]));
  });
  // AI'га телефон рақамлар юборилмайди
  const list = rows.map((r, i) => {
    const x = r[1], g = gas["g:" + x[0]];
    const state = g && Date.now() - g.time < 108e5 ? (g.open ? " | ҳозир очиқ" : " | ҳозир ёпиқ") : "";
    return i + " | " + r[0] + " | " + x[0] + " | " + String(x[2] || "").replace(/\+?\d[\d\s()-]{6,}/g, "") + " | " + (x[4] || []).join(",") + state;
  }).join("\n");

  const prompt = "Сен Тўрақўрғон мини аппининг ёрдамчисисан. Ўзбек тилида, фойдаланувчи ёзган алифбода, қисқа жавоб бер. " +
    "Фақат қуйидаги рўйхатга таян, ўйлаб топма. Мосини топсанг, рақамларини ids га ёз (кўпи билан 5 та). " +
    "Телефон рақамини матнда ёзма, карточка ўзи чиқади.\nРЎЙХАТ:\n" + list + "\nСАВОЛ: " + question;
  const options = {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { "x-goog-api-key": PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY") },
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: {
      responseMimeType: "application/json",
      responseSchema: { type: "OBJECT", properties: { answer: { type: "STRING" }, ids: { type: "ARRAY", items: { type: "INTEGER" } } }, required: ["answer", "ids"] }
    } })
  };
  let code = 0;
  for (const model of ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"]) {
    const res = UrlFetchApp.fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", options);
    code = res.getResponseCode();
    if (code !== 200) continue;
    const out = JSON.parse(JSON.parse(res.getContentText()).candidates[0].content.parts.map(p => p.text || "").join(""));
    return json({ answer: out.answer, found: (out.ids || []).slice(0, 5).map(i => rows[i]).filter(Boolean) });
  }
  return json({ error: "AI жавоб бермади (" + code + ")" });
}

// Рухсат олиш учун бир марта ишга туширинг
function aiTest() {
  UrlFetchApp.fetch("https://raw.githubusercontent.com/mukhammadtojakhmedov-design/Toraqorgon/main/data.js");
}
