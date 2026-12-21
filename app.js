/* Straight Lines: static explainer. No build step. d3 v7.9.0 + topojson-client 3.1.0 from jsDelivr. */
(function () {
  "use strict";

  const TOPO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json";
  const TOL_KM = 2.5;      // max sideways deviation from the constant-bearing line
  const MIN_RUN_KM = 100;  // shortest run that counts as "straight"
  const MIN_BORDER_KM = 300; // countries with less land border are not ranked
  const R = 6371.0088;
  const RAD = Math.PI / 180;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const ISO = "Afghanistan:AF,Albania:AL,Algeria:DZ,Andorra:AD,Angola:AO,Argentina:AR,Armenia:AM,Austria:AT,Azerbaijan:AZ,Bangladesh:BD,Belarus:BY,Belgium:BE,Belize:BZ,Benin:BJ,Bhutan:BT,Bolivia:BO,Bosnia and Herz.:BA,Botswana:BW,Brazil:BR,Brunei:BN,Bulgaria:BG,Burkina Faso:BF,Burundi:BI,Cambodia:KH,Cameroon:CM,Canada:CA,Central African Rep.:CF,Chad:TD,Chile:CL,China:CN,Colombia:CO,Congo:CG,Dem. Rep. Congo:CD,Costa Rica:CR,Côte d'Ivoire:CI,Croatia:HR,Cyprus:CY,Czechia:CZ,Denmark:DK,Djibouti:DJ,Dominican Rep.:DO,Ecuador:EC,Egypt:EG,El Salvador:SV,Eq. Guinea:GQ,Eritrea:ER,Estonia:EE,eSwatini:SZ,Ethiopia:ET,Finland:FI,France:FR,Gabon:GA,Gambia:GM,Georgia:GE,Germany:DE,Ghana:GH,Greece:GR,Guatemala:GT,Guinea:GN,Guinea-Bissau:GW,Guyana:GY,Haiti:HT,Honduras:HN,Hungary:HU,India:IN,Indonesia:ID,Iran:IR,Iraq:IQ,Ireland:IE,Israel:IL,Italy:IT,Jordan:JO,Kazakhstan:KZ,Kenya:KE,Kosovo:XK,Kuwait:KW,Kyrgyzstan:KG,Laos:LA,Latvia:LV,Lebanon:LB,Lesotho:LS,Liberia:LR,Libya:LY,Liechtenstein:LI,Lithuania:LT,Luxembourg:LU,Macedonia:MK,Malawi:MW,Malaysia:MY,Mali:ML,Mauritania:MR,Mexico:MX,Moldova:MD,Monaco:MC,Mongolia:MN,Montenegro:ME,Morocco:MA,Mozambique:MZ,Myanmar:MM,Namibia:NA,Nepal:NP,Netherlands:NL,Nicaragua:NI,Niger:NE,Nigeria:NG,North Korea:KP,Norway:NO,Oman:OM,Pakistan:PK,Palestine:PS,Panama:PA,Papua New Guinea:PG,Paraguay:PY,Peru:PE,Poland:PL,Portugal:PT,Qatar:QA,Romania:RO,Russia:RU,Rwanda:RW,S. Sudan:SS,Saudi Arabia:SA,Senegal:SN,Serbia:RS,Sierra Leone:SL,Slovakia:SK,Slovenia:SI,Somalia:SO,South Africa:ZA,South Korea:KR,Spain:ES,Sudan:SD,Suriname:SR,Sweden:SE,Switzerland:CH,Syria:SY,Tajikistan:TJ,Tanzania:TZ,Thailand:TH,Timor-Leste:TL,Togo:TG,Tunisia:TN,Turkey:TR,Turkmenistan:TM,Uganda:UG,Ukraine:UA,United Arab Emirates:AE,United Kingdom:GB,United States of America:US,Uruguay:UY,Uzbekistan:UZ,Vatican:VA,Venezuela:VE,Vietnam:VN,W. Sahara:EH,Yemen:YE,Zambia:ZM,Zimbabwe:ZW,San Marino:SM,Italy:IT";
  const ISO_MAP = Object.fromEntries(ISO.split(",").map(s => { const i = s.lastIndexOf(":"); return [s.slice(0, i), s.slice(i + 1)]; }));

  const I18N = {
    en: {
      title: "Straight Lines", sub: "Why are some borders dead straight?",
      intro: "Most borders follow rivers, ridges and old frontiers. A few were drawn with a ruler: along a parallel, a meridian or a railway, usually by outsiders and often before the land was surveyed. Click a highlighted border on the map to zoom in and read its story.",
      mapLabel: "World map with highlighted straight and geometric borders. Use the list below the map for keyboard access.",
      legStraight: "Straight or geometric border", legContrast: "Contrast case (not straight)", legHist: "Agreement or historical line", legDetected: "Detected near-straight run",
      showDetected: "Show detected near-straight runs", shade: "Shade countries by straightness",
      zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset view",
      listTitle: "All featured borders", placeholder: "Select a highlighted border on the map, or pick one from the list.",
      year: "Year", instrument: "Instrument", drawnBy: "Drawn by", mvf: "Myth vs. fact", sources: "Wikipedia sources", back: "Back to the world view",
      kind_straight: "Straight / geometric", kind_contrast: "Contrast case", kind_agreement: "Agreement line (never a border)", kind_historical: "Historical line",
      v_myth: "Myth", v_fact: "Fact", v_nuance: "Nuance",
      stTitle: "How straight is each country's border?",
      stLead: "For every country in the 50m map data, the share of its land border length that runs in long, near-straight lines.",
      computing: "Computing from the map data…", loadError: "Could not load the map data. Check your connection and reload.",
      methodTitle: "Method and caveats",
      method: ["Take each shared border between two neighbours from world-atlas countries-50m (Natural Earth, 1:50 million).", "Walk along it and cut it into runs. A run keeps growing while every vertex stays within 2.5 km of the constant-bearing (rhumb) line joining its two ends. Parallels, meridians and other ruled lines have a constant bearing.", "Keep runs of at least 100 km. A country's straightness is the summed length of its runs divided by its total land border length. Only countries with at least 300 km of land border are ranked; coastlines are ignored."],
      caveatsTitle: "Caveats",
      caveats: ["The 50m data is simplified: wiggles are removed and a few vertices can stand in for hundreds of kilometres, so rivers and ridges look straighter than they are. Treat the numbers as indicative, not survey results.", "Constant bearing is not the same as a great circle; a line that is straight on a globe can be curved in this test, and the reverse.", "The 100 km and 2.5 km thresholds are choices, and results change if they change. Disputed and de facto borders follow Natural Earth's choices.", "A straight border is not proof of a colonial origin: some are old administrative lines, some are treaty lines, some are simplification artefacts."],
      shareOf: "of border near-straight", border: "border", runs: "runs", showOnMap: "Show on map",
      qTitle: "Myth or fact?", qLead: "Six quick statements. Decide if each is a myth or a fact.", fact: "Fact", myth: "Myth", next: "Next", seeResult: "See result", correct: "Correct.", wrong: "Not quite.", qOf: "Question", score: "Your score", restart: "Play again", showBorder: "Show this border",
      footSources: "Sources", footData: "Border text: English Wikipedia articles linked on each card. Map data: Natural Earth via world-atlas 2.0.2. Libraries: d3 7.9.0, topojson-client 3.1.0.", made: "Made with Claude", home: "tugrulcan.com",
      lang: "Türkçe", langAria: "Switch language to Turkish", skip: "Skip to content", zoomHint: "Use the buttons to zoom; drag to pan when zoomed in."
    },
    tr: {
      title: "Düz Çizgiler", sub: "Bazı sınırlar neden cetvelle çizilmiş gibi düz?",
      intro: "Çoğu sınır nehirleri, sırtları ve eski sınır hatlarını izler. Birkaçı ise cetvelle çizildi: bir paralel, bir meridyen ya da bir demiryolu boyunca; çoğunlukla dışarıdan gelenlerce ve arazi ölçülmeden önce. Haritada vurgulanan bir sınıra tıklayarak yakınlaşın ve hikâyesini okuyun.",
      mapLabel: "Düz ve geometrik sınırların vurgulandığı dünya haritası. Klavye erişimi için haritanın altındaki listeyi kullanın.",
      legStraight: "Düz ya da geometrik sınır", legContrast: "Karşıt örnek (düz değil)", legHist: "Anlaşma ya da tarihsel çizgi", legDetected: "Tespit edilen düze yakın kesim",
      showDetected: "Tespit edilen düze yakın kesimleri göster", shade: "Ülkeleri düzlüğe göre renklendir",
      zoomIn: "Yakınlaştır", zoomOut: "Uzaklaştır", reset: "Görünümü sıfırla",
      listTitle: "Öne çıkan tüm sınırlar", placeholder: "Haritada vurgulanan bir sınırı seçin ya da listeden birini seçin.",
      year: "Yıl", instrument: "Belge", drawnBy: "Çizenler", mvf: "Efsane mi, gerçek mi?", sources: "Vikipedi kaynakları (İngilizce)", back: "Dünya görünümüne dön",
      kind_straight: "Düz / geometrik", kind_contrast: "Karşıt örnek", kind_agreement: "Anlaşma çizgisi (hiç sınır olmadı)", kind_historical: "Tarihsel çizgi",
      v_myth: "Efsane", v_fact: "Gerçek", v_nuance: "Nüans",
      stTitle: "Her ülkenin sınırı ne kadar düz?",
      stLead: "50m harita verisindeki her ülke için kara sınırı uzunluğunun, uzun ve düze yakın çizgiler halinde ilerleyen payı.",
      computing: "Harita verisinden hesaplanıyor…", loadError: "Harita verisi yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.",
      methodTitle: "Yöntem ve sınırlılıklar",
      method: ["Komşu iki ülke arasındaki her ortak sınırı world-atlas countries-50m (Natural Earth, 1:50 milyon) verisinden al.", "Sınır boyunca ilerle ve kesimlere böl. Bir kesim, her köşe noktası uçlarını birleştiren sabit yönlü (rhumb) çizgiye 2,5 km'den yakın kaldığı sürece uzar. Paraleller, meridyenler ve diğer cetvelle çizilmiş çizgilerin yönü sabittir.", "En az 100 km'lik kesimleri tut. Bir ülkenin düzlüğü, kesimlerin toplam uzunluğunun toplam kara sınırı uzunluğuna oranıdır. Yalnızca en az 300 km kara sınırı olan ülkeler sıralanır; kıyılar hesaba katılmaz."],
      caveatsTitle: "Sınırlılıklar",
      caveats: ["50m verisi sadeleştirilmiştir: kıvrımlar silinir ve birkaç köşe noktası yüzlerce kilometreyi temsil edebilir; bu yüzden nehirler ve sırtlar gerçekte olduğundan düz görünür. Sayıları ölçüm sonucu değil, gösterge olarak okuyun.", "Sabit yön, büyük daire ile aynı şey değildir; küre üzerinde düz olan bir çizgi bu testte eğri çıkabilir, tersi de olabilir.", "100 km ve 2,5 km eşikleri birer tercihtir; değişirlerse sonuçlar da değişir. İhtilaflı ve fiilî sınırlar Natural Earth'ün tercihlerini izler.", "Düz bir sınır sömürge kökenli olduğunun kanıtı değildir: bazıları eski idari çizgi, bazıları antlaşma çizgisi, bazıları da sadeleştirme kalıntısıdır."],
      shareOf: "sınırı düze yakın", border: "sınır", runs: "kesim", showOnMap: "Haritada göster",
      qTitle: "Efsane mi, gerçek mi?", qLead: "Altı kısa ifade. Her birinin efsane mi gerçek mi olduğuna karar verin.", fact: "Gerçek", myth: "Efsane", next: "Sonraki", seeResult: "Sonucu gör", correct: "Doğru.", wrong: "Tam değil.", qOf: "Soru", score: "Puanınız", restart: "Tekrar oyna", showBorder: "Bu sınırı göster",
      footSources: "Kaynaklar", footData: "Sınır metinleri: her kartta bağlantısı verilen İngilizce Vikipedi maddeleri. Harita verisi: world-atlas 2.0.2 üzerinden Natural Earth. Kütüphaneler: d3 7.9.0, topojson-client 3.1.0.", made: "Claude ile yapıldı", home: "tugrulcan.com",
      lang: "English", langAria: "Dili İngilizceye çevir", skip: "İçeriğe geç", zoomHint: "Yakınlaştırmak için düğmeleri kullanın; yakınlaştırınca sürükleyerek kaydırın."
    }
  };

  let lang = "en";
  try { const s = localStorage.getItem("sl-lang"); if (s === "tr" || s === "en") lang = s; } catch (e) {}
  const t = k => I18N[lang][k];
  const L = o => (o && (o[lang] || o.en)) || "";

  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v; else if (v !== false && v != null) n.setAttribute(k, v);
    }
    for (const c of kids) if (c != null) n.append(c.nodeType ? c : document.createTextNode(c));
    return n;
  };

  const state = { data: null, topo: null, features: [], byName: {}, stats: null, selected: null, quizIdx: 0, quizScore: 0, answered: false };
  let svg, gZoom, projection, path, zoom, W = 960, H = 500, borderFeatures = {};

  /* ---------- geometry helpers ---------- */
  function densify(coords, step) {
    const out = [];
    for (let i = 0; i < coords.length - 1; i++) {
      const [x0, y0] = coords[i], [x1, y1] = coords[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / step));
      for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    out.push(coords[coords.length - 1]);
    return out;
  }

  function meshFor(names) {
    const g = state.topo.objects.countries.geometries;
    const [a, b] = names;
    const ga = g.find(x => x.properties.name === a), gb = g.find(x => x.properties.name === b);
    if (!ga || !gb) return [];
    const m = topojson.mesh(state.topo, { type: "GeometryCollection", geometries: [ga, gb] }, (p, q) => p !== q);
    return m.coordinates;
  }

  function borderGeoJSON(b) {
    const g = b.geometry;
    let lines = [];
    if (g.lines) lines = g.lines.map(l => densify(l, 0.5));
    if (g.mesh) g.mesh.forEach(pair => { lines = lines.concat(meshFor(pair)); });
    return { type: "Feature", properties: { id: b.id }, geometry: { type: "MultiLineString", coordinates: lines } };
  }

  /* ---------- straightness ---------- */
  function hav(p, q) {
    const dLat = (q[1] - p[1]) * RAD, dLon = (q[0] - p[0]) * RAD;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(p[1] * RAD) * Math.cos(q[1] * RAD) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * RAD / 2));

  function analyseLine(pts) {
    const n = pts.length;
    if (n < 2) return { total: 0, straight: 0, runs: [] };
    const X = new Float64Array(n), Y = new Float64Array(n), C = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      X[i] = pts[i][0] * RAD; Y[i] = merc(pts[i][1]);
      C[i] = i ? C[i - 1] + hav(pts[i - 1], pts[i]) : 0;
    }
    const runs = []; let straight = 0, i = 0;
    while (i < n - 1) {
      let best = -1;
      for (let j = i + 1; j < n; j++) {
        const dx = X[j] - X[i], dy = Y[j] - Y[i], len = Math.hypot(dx, dy);
        if (len === 0) { best = j; continue; }
        let ok = true;
        for (let k = i + 1; k < j; k++) {
          const cross = Math.abs((X[k] - X[i]) * dy - (Y[k] - Y[i]) * dx) / len;
          if (cross * R * Math.cos(pts[k][1] * RAD) > TOL_KM) { ok = false; break; }
        }
        if (!ok) break;
        best = j;
      }
      if (best > i && C[best] - C[i] >= MIN_RUN_KM) {
        runs.push(pts.slice(i, best + 1)); straight += C[best] - C[i]; i = best;
      } else i++;
    }
    return { total: C[n - 1], straight, runs };
  }

  async function computeStats() {
    const geoms = state.topo.objects.countries.geometries;
    const nb = topojson.neighbors(geoms);
    const acc = geoms.map(() => ({ total: 0, straight: 0, runs: 0 }));
    const runLines = [];
    let count = 0;
    for (let i = 0; i < geoms.length; i++) {
      for (const j of nb[i]) {
        if (j < i) continue;
        const m = topojson.mesh(state.topo, { type: "GeometryCollection", geometries: [geoms[i], geoms[j]] }, (p, q) => p !== q);
        let tot = 0, str = 0, nr = 0;
        for (const line of m.coordinates) {
          const r = analyseLine(line);
          tot += r.total; str += r.straight; nr += r.runs.length;
          for (const run of r.runs) runLines.push(run);
        }
        for (const k of [i, j]) { acc[k].total += tot; acc[k].straight += str; acc[k].runs += nr; }
      }
      if (++count % 25 === 0) await new Promise(r => setTimeout(r));
    }
    const rows = geoms.map((g, i) => ({ name: g.properties.name, ...acc[i], share: acc[i].total ? acc[i].straight / acc[i].total : 0 }))
      .filter(r => r.total >= MIN_BORDER_KM)
      .sort((a, b) => b.share - a.share);
    return { rows, runLines };
  }

  /* ---------- names ---------- */
  function countryName(n) {
    const code = ISO_MAP[n];
    if (code && lang !== "en" && window.Intl && Intl.DisplayNames) {
      try { return new Intl.DisplayNames([lang], { type: "region" }).of(code) || n; } catch (e) {}
    }
    return n;
  }

  /* ---------- static text ---------- */
  function applyStaticText() {
    document.documentElement.lang = lang;
    document.title = t("title") + " — " + t("sub");
    document.querySelectorAll("[data-i18n]").forEach(n => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll("[data-i18n-aria]").forEach(n => { n.setAttribute("aria-label", t(n.dataset.i18nAria)); });
    const lb = $("#lang-btn"); lb.textContent = t("lang"); lb.setAttribute("aria-label", t("langAria")); lb.setAttribute("lang", lang === "en" ? "tr" : "en");
    $("#map-svg").setAttribute("aria-label", t("mapLabel"));
    const m = $("#method-list"); m.replaceChildren(...t("method").map(s => el("li", { text: s })));
    const c = $("#caveat-list"); c.replaceChildren(...t("caveats").map(s => el("li", { text: s })));
  }

  /* ---------- map ---------- */
  function buildMap() {
    const host = $("#map");
    svg = d3.select("#map-svg").attr("viewBox", `0 0 ${W} ${H}`);
    svg.selectAll("*").remove();
    projection = d3.geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: "Sphere" });
    path = d3.geoPath(projection);
    gZoom = svg.append("g");
    gZoom.append("path").attr("class", "sphere").attr("d", path({ type: "Sphere" }));
    gZoom.append("path").attr("class", "graticule").attr("d", path(d3.geoGraticule10()));
    gZoom.append("g").attr("class", "land").selectAll("path").data(state.features).join("path")
      .attr("d", path).attr("data-name", d => d.properties.name);
    gZoom.append("path").attr("class", "mesh-all").attr("d", path(topojson.mesh(state.topo, state.topo.objects.countries, (a, b) => a !== b)));
    gZoom.append("g").attr("class", "detected");
    const gb = gZoom.append("g").attr("class", "borders");
    borderFeatures = {};
    for (const b of state.data.borders) {
      const f = borderGeoJSON(b); borderFeatures[b.id] = f;
      const g = gb.append("g").attr("class", `border ${b.kind}`).attr("data-id", b.id).attr("tabindex", 0).attr("role", "button")
        .attr("aria-label", L(b.name))
        .on("click", () => select(b.id, true))
        .on("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(b.id, true); } });
      g.append("title").text(L(b.name));
      g.append("path").attr("class", "hit").attr("d", path(f));
      g.append("path").attr("class", "line").attr("d", path(f));
    }
    zoom = d3.zoom().scaleExtent([1, 60]).translateExtent([[0, 0], [W, H]])
      .filter(ev => ev.type !== "wheel" && !ev.button)
      .on("zoom", ev => { gZoom.attr("transform", ev.transform); host.classList.toggle("zoomed", ev.transform.k > 1.05); });
    svg.call(zoom).on("dblclick.zoom", null);
    svg.style("touch-action", "pan-y");
    markSelected();
  }

  function zoomTo(target, k) {
    const dur = reduceMotion.matches ? 0 : 750;
    const tr = d3.zoomIdentity.translate(W / 2 - k * target[0], H / 2 - k * target[1]).scale(k);
    (dur ? svg.transition().duration(dur) : svg).call(zoom.transform, tr);
  }
  function zoomToFeature(f, minK, maxK) {
    const [[x0, y0], [x1, y1]] = path.bounds(f);
    const k = Math.max(minK || 1, Math.min(maxK || 14, 0.8 / Math.max((x1 - x0) / W, (y1 - y0) / H || 0.001)));
    zoomTo([(x0 + x1) / 2, (y0 + y1) / 2], isFinite(k) ? k : 1);
  }
  function resetView() {
    const dur = reduceMotion.matches ? 0 : 600;
    (dur ? svg.transition().duration(dur) : svg).call(zoom.transform, d3.zoomIdentity);
  }
  function zoomBy(f) {
    const dur = reduceMotion.matches ? 0 : 300;
    (dur ? svg.transition().duration(dur) : svg).call(zoom.scaleBy, f);
  }

  function markSelected() {
    d3.selectAll("g.border").classed("selected", function () { return this.dataset.id === state.selected; });
  }

  /* ---------- cards and list ---------- */
  function select(id, focusCard) {
    const b = state.data.borders.find(x => x.id === id);
    if (!b) return;
    state.selected = id;
    markSelected();
    renderCard(b);
    const f = borderFeatures[id];
    if (b.focus) { const p = projection([b.focus[0], b.focus[1]]); zoomTo(p, b.focus[2]); }
    else zoomToFeature(f, 1.5, 12);
    document.querySelectorAll("#border-list button").forEach(x => x.setAttribute("aria-pressed", x.dataset.id === id ? "true" : "false"));
    if (focusCard) { const c = $("#card"); if (window.matchMedia("(max-width: 899px)").matches) c.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "nearest" }); }
  }

  function renderCard(b) {
    const c = $("#card");
    const rows = [[t("year"), b.year], [t("instrument"), L(b.instrument)], [t("drawnBy"), L(b.drawnBy)]];
    const kids = [
      el("p", { class: "kind kind-" + b.kind, text: t("kind_" + b.kind) }),
      el("h3", { text: L(b.name) }),
      el("dl", {}, ...rows.flatMap(([k, v]) => [el("dt", { text: k }), el("dd", { text: v })])),
      el("p", { class: "explain", text: L(b.text) })
    ];
    if (b.myth) kids.push(el("div", { class: "mvf v-" + b.myth.verdict }, el("strong", { text: t("mvf") + " · " + t("v_" + b.myth.verdict) }), el("p", { text: L(b.myth) })));
    kids.push(el("p", { class: "src-title", text: t("sources") }));
    kids.push(el("ul", { class: "src" }, ...b.sources.map(s => el("li", {}, el("a", { href: s.u, target: "_blank", rel: "noopener" }, s.t)))));
    kids.push(el("button", { type: "button", class: "btn", id: "back-btn" }, t("back")));
    c.replaceChildren(...kids);
    $("#back-btn").addEventListener("click", () => { state.selected = null; markSelected(); renderCardEmpty(); resetView(); document.querySelectorAll("#border-list button").forEach(x => x.setAttribute("aria-pressed", "false")); });
  }
  function renderCardEmpty() { $("#card").replaceChildren(el("p", { class: "placeholder", text: t("placeholder") })); }

  function renderList() {
    const ul = $("#border-list");
    ul.replaceChildren(...state.data.borders.map(b => el("li", {}, el("button", { type: "button", "data-id": b.id, class: "chip chip-" + b.kind, "aria-pressed": state.selected === b.id ? "true" : "false" }, L(b.name)))));
    ul.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => select(btn.dataset.id, true)));
  }

  /* ---------- chart ---------- */
  function renderChart() {
    const host = $("#chart");
    if (!state.stats) return;
    const top = state.stats.rows.slice(0, 20);
    const max = Math.max(...top.map(r => r.share));
    const ol = el("ol", { class: "bars" });
    top.forEach(r => {
      const pct = Math.round(r.share * 100);
      const btn = el("button", { type: "button", class: "bar-row", "data-name": r.name, "aria-label": `${countryName(r.name)}: ${pct}% ${t("shareOf")}. ${t("showOnMap")}` },
        el("span", { class: "bar-name", text: countryName(r.name) }),
        el("span", { class: "bar-track", "aria-hidden": "true" }, el("span", { class: "bar-fill", style: `width:${(r.share / max * 100).toFixed(1)}%` })),
        el("span", { class: "bar-val", text: pct + "%" }),
        el("span", { class: "bar-km", text: `${Math.round(r.straight).toLocaleString(lang)} / ${Math.round(r.total).toLocaleString(lang)} km` }));
      btn.addEventListener("click", () => {
        const f = state.byName[r.name]; if (!f) return;
        $("#map").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
        zoomToFeature(f, 1.5, 8);
        d3.selectAll(".land path").classed("hl", function () { return this.dataset.name === r.name; });
      });
      ol.append(el("li", {}, btn));
    });
    host.replaceChildren(ol);
    $("#chart-status").textContent = "";
    updateShading();
  }

  function updateShading() {
    const on = $("#shade").checked;
    const sel = d3.selectAll(".land path");
    if (!on || !state.stats) { sel.style("fill", null); return; }
    const m = new Map(state.stats.rows.map(r => [r.name, r.share]));
    const col = d3.scaleSequential(d3.interpolateYlOrBr).domain([0, 0.7]);
    sel.style("fill", function () { const v = m.get(this.dataset.name); return v == null ? null : col(Math.min(0.7, v)); });
  }
  function updateDetected() {
    const g = gZoom.select(".detected");
    g.selectAll("*").remove();
    if ($("#show-detected").checked && state.stats) {
      g.append("path").attr("d", path({ type: "MultiLineString", coordinates: state.stats.runLines }));
    }
  }

  /* ---------- quiz ---------- */
  function renderQuiz() {
    const host = $("#quiz");
    const qs = state.data.quiz;
    if (state.quizIdx >= qs.length) {
      host.replaceChildren(el("p", { class: "score", text: `${t("score")}: ${state.quizScore} / ${qs.length}` }), el("button", { type: "button", class: "btn", id: "q-restart" }, t("restart")));
      $("#q-restart").addEventListener("click", () => { state.quizIdx = 0; state.quizScore = 0; state.answered = false; renderQuiz(); });
      return;
    }
    const q = qs[state.quizIdx];
    const stmt = el("p", { class: "q-stmt", id: "q-stmt", text: L(q) });
    const btns = el("div", { class: "q-btns", role: "group", "aria-labelledby": "q-stmt" },
      el("button", { type: "button", class: "btn", "data-a": "true" }, t("fact")),
      el("button", { type: "button", class: "btn", "data-a": "false" }, t("myth")));
    const fb = el("div", { class: "q-fb", "aria-live": "polite" });
    host.replaceChildren(el("p", { class: "q-count", text: `${t("qOf")} ${state.quizIdx + 1} / ${qs.length}` }), stmt, btns, fb);
    state.answered = false;
    btns.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      if (state.answered) return; state.answered = true;
      const ok = (b.dataset.a === "true") === q.answer;
      if (ok) state.quizScore++;
      btns.querySelectorAll("button").forEach(x => { x.disabled = true; if ((x.dataset.a === "true") === q.answer) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
      const last = state.quizIdx === qs.length - 1;
      const show = el("button", { type: "button", class: "btn ghost" }, t("showBorder"));
      show.addEventListener("click", () => { $("#map").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" }); select(q.ref, false); });
      const nx = el("button", { type: "button", class: "btn primary" }, last ? t("seeResult") : t("next"));
      nx.addEventListener("click", () => { state.quizIdx++; renderQuiz(); const s = $("#q-stmt") || $(".score"); if (s) { s.setAttribute("tabindex", "-1"); s.focus({ preventScroll: true }); } });
      fb.replaceChildren(el("p", {}, el("strong", { text: ok ? t("correct") + " " : t("wrong") + " " }), L(q.why)), el("div", { class: "q-actions" }, nx, show));
      nx.focus({ preventScroll: true });
    }));
  }

  /* ---------- init ---------- */
  function renderAll() {
    applyStaticText();
    if (state.data && state.topo) {
      buildMap();
      renderList();
      if (state.selected) { const b = state.data.borders.find(x => x.id === state.selected); if (b) renderCard(b); } else renderCardEmpty();
      renderChart(); updateDetected(); updateShading();
      renderQuiz();
    }
  }

  function bind() {
    $("#lang-btn").addEventListener("click", () => {
      lang = lang === "en" ? "tr" : "en";
      try { localStorage.setItem("sl-lang", lang); } catch (e) {}
      const keep = state.selected;
      renderAll();
      if (keep) markSelected();
    });
    $("#zoom-in").addEventListener("click", () => zoomBy(1.8));
    $("#zoom-out").addEventListener("click", () => zoomBy(1 / 1.8));
    $("#zoom-reset").addEventListener("click", resetView);
    $("#show-detected").addEventListener("change", updateDetected);
    $("#shade").addEventListener("change", updateShading);
  }

  async function main() {
    applyStaticText(); bind();
    try {
      const [data, topo] = await Promise.all([d3.json("data/borders.json"), d3.json(TOPO_URL)]);
      state.data = data; state.topo = topo;
      state.features = topojson.feature(topo, topo.objects.countries).features;
      state.features.forEach(f => { state.byName[f.properties.name] = f; });
      renderAll();
      $("#chart-status").textContent = t("computing");
      state.stats = await computeStats();
      renderChart(); updateDetected(); updateShading();
      window.__sl = state;
    } catch (e) {
      console.error(e);
      $("#chart-status").textContent = t("loadError");
      $("#card").replaceChildren(el("p", { class: "placeholder", text: t("loadError") }));
    }
  }
  main();
})();
