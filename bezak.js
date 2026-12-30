(() => {
  const top = document.querySelector("header .top"), pills = document.querySelector("header .pills");
  const style = document.createElement("style");
  style.textContent = `#weather,#usd,#newsbox{display:none!important}
#logo{width:52px;height:52px;border-radius:16px;object-fit:cover;flex:none;border:2px solid #ffffff55}
.pill small{opacity:.75;font-weight:500;margin-left:6px}
.up{color:#7dffa0;margin-left:6px}.down{color:#ff9a9a;margin-left:6px}`;
  document.head.append(style);

  const add = (parent, tag, text, cls) => {
    const e = document.createElement(tag); e.textContent = text || ""; if (cls) e.className = cls;
    parent.append(e); return e;
  };

  // Канал расми: репозиторийга logo.jpg номи билан юкланади
  const img = new Image();
  img.id = "logo"; img.alt = "";
  img.onload = () => top.prepend(img);
  img.src = "Logo.jpg";

  const weather = add(pills, "span", "", "pill"), usd = add(pills, "span", "", "pill");
  weather.hidden = usd.hidden = true;

  fetch("https://api.open-meteo.com/v1/forecast?latitude=41.00&longitude=71.51&current=temperature_2m,is_day,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FTashkent&forecast_days=1")
    .then(r => r.json()).then(d => {
      const c = d.current, k = c.weather_code, n = x => Math.round(x) + "°";
      const icon = k >= 95 ? "⛈️" : (k >= 71 && k <= 77) || k === 85 || k === 86 ? "❄️" : k >= 51 ? "🌧️" : k >= 45 ? "🌫️" : k === 3 ? "☁️" : !c.is_day ? "🌙" : k ? "⛅" : "☀️";
      weather.textContent = icon + " " + n(c.temperature_2m);
      add(weather, "small", n(d.daily.temperature_2m_max[0]) + "/" + n(d.daily.temperature_2m_min[0]));
      weather.hidden = false;
    }).catch(() => {});

  fetch("https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/")
    .then(r => r.json()).then(d => {
      const diff = Number(d[0].Diff);
      usd.textContent = "💵 1$ = " + Math.round(d[0].Rate).toLocaleString("ru") + " сўм";
      if (diff) add(usd, "span", (diff > 0 ? "▲ " : "▼ ") + Math.abs(diff), diff > 0 ? "up" : "down");
      usd.hidden = false;
    }).catch(() => {});
})();
