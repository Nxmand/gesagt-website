/* Gesagt · Startseite: Scroll-Animationen ohne Bibliothek.
   Szenen mit data-scene bekommen einen Fortschritt p (0…1) aus der Scroll-Position und
   zeichnen sich daraus. Rückwärts scrollen spult zurück. Bei „Bewegung reduzieren“ bleibt
   alles still (Klasse .rm, gesetzt im <head>). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eo = t => 1 - Math.pow(1 - t, 3);
  const eio = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eback = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const reduce = document.documentElement.classList.contains("rm");

  /* Bildmarke zeichnen, sobald sie sichtbar wird */
  const markIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("go"); markIO.unobserve(e.target); }
  }), { threshold: .4 });
  $$(".mark.draw").forEach(m => markIO.observe(m));

  /* Einblenden beim Scrollen */
  const rvIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("seen"); rvIO.unobserve(e.target); }
  }), { threshold: .15, rootMargin: "0px 0px -8% 0px" });
  $$(".rv").forEach(el => rvIO.observe(el));

  /* Lichtpunkt folgt der Maus auf den Funktionskarten */
  $$(".f2").forEach(c => c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }));

  if (reduce) return;

  /* Funken im Auftakt */
  const sp = $(".sparks");
  if (sp) for (let i = 0; i < 26; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${2 + Math.random() * 4}px;--t:${5 + Math.random() * 6}s;--d:${-Math.random() * 10}s;--a:${.25 + Math.random() * .55}`;
    sp.appendChild(s);
  }

  /* ---------- Szene: Das Problem ---------- */
  const hook = $(".hook");
  const words = el => { el.innerHTML = el.innerHTML.replace(/(<span class="grad">)?([^\s<]+)(<\/span>)?/g, (m, a, w, b) => `<span class="wd">${a || ""}${w}${b || ""}</span>`); return $$(".wd", el); };
  const wA = words($(".la", hook)), wB = words($(".lb", hook));
  const bubs = $$(".bub", hook);
  const bubDesk = bubs.map(b => ["--x", "--y", "--r"].map(k => +b.style.getPropertyValue(k)));
  const bubMob = [[-10, -34, -4], [12, -25, 3], [-12, 24, 2], [10, 33, -3], [-6, 42, 1], [6, -43, -2]];
  let bubPos = bubDesk;
  function renderHook(p) {
    const outA = seg(p, .42, .52);
    wA.forEach((w, i) => {
      const q = eo(seg(p, .02 + i * .035, .1 + i * .035));
      w.style.opacity = q * (1 - outA);
      w.style.transform = `translateY(${(1 - q) * 40 - outA * 50}px)`;
    });
    wB.forEach((w, i) => {
      const q = eo(seg(p, .5 + i * .03, .58 + i * .03));
      w.style.opacity = q;
      w.style.transform = `translateY(${(1 - q) * 40}px)`;
    });
    bubs.forEach((b, i) => {
      const inQ = eback(seg(p, .1 + i * .045, .2 + i * .045));
      const lost = eio(seg(p, .56 + i * .04, .86 + i * .02));
      const [x, y, r] = bubPos[i];
      const dx = x * (1 + lost * .8), dy = y * (1 + lost * .5) - lost * 22;
      b.style.opacity = clamp(inQ) * (1 - lost);
      b.style.transform = `translate(-50%,-50%) translate(${dx}vw,${dy}vh) rotate(${r + lost * r * 3}deg) scale(${(.6 + .4 * inQ) * (1 - lost * .35)})`;
    });
  }

  /* ---------- Szene: App-Demo ---------- */
  const demo = $(".demo");
  const TRANSCRIPT = "„Bis Donnerstag noch die Präsentation für Herrn Meyer fertig machen. Lisa wegen der Unterlagen anrufen. Und eine Vorlage fürs Team wär gut.“";
  const QUERY = "Was hab ich Lisa versprochen?";
  const caps = $$(".cap", demo), dots = $$(".dots i", demo), tabs = $$(".tabbar [data-t]", demo);
  const sRec = $(".s-rec", demo), sPlan = $(".s-plan", demo), sSearch = $(".s-search", demo);
  const wave = $(".wave", demo), pwave = $(".pwave", demo);
  for (let i = 0; i < 44; i++) wave.appendChild(document.createElement("i"));
  for (let i = 0; i < 40; i++) pwave.appendChild(document.createElement("i"));
  const wBars = $$("i", wave), pBars = $$("i", pwave);
  pBars.forEach((b, i) => { b.style.height = (8 + 26 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53))) + "px"; });
  const tr = $(".transcript", demo), recwrap = $(".recwrap", demo), rings = $$(".ring", demo);
  const cards = $$(".cards .card", demo);
  const nA = $(".nA", demo), nB = $(".nB", demo), chkA = $(".nA .chk", demo), chkPath = $(".nA .chk path", demo);
  const rowB = $(".rB", demo), toast = $(".toast", demo);
  const query = $(".query", demo), answer = $(".answer", demo), hit = $(".hit", demo);
  const playhead = $(".playhead", demo), ptime = $(".ptime", demo), mk = $(".mk", demo);
  let demoP = 0, waveOn = false;

  function screen(el, inA, outA, dir) {
    const qi = eo(seg(demoP, inA, inA + .04)), qo = outA == null ? 0 : eio(seg(demoP, outA, outA + .04));
    el.style.opacity = qi * (1 - qo);
    el.style.transform = `translateX(${(1 - qi) * 40 * dir - qo * 40}px)`;
  }
  function renderDemo(p) {
    demoP = p;
    const step = p < .25 ? 0 : p < .5 ? 1 : p < .75 ? 2 : 3;
    caps.forEach((c, i) => {
      const a = i * .25, qi = i === 0 ? 1 : eo(seg(p, a - .02, a + .03)), qo = i === 3 ? 0 : eo(seg(p, a + .23, a + .27));
      c.style.opacity = qi * (1 - qo);
      c.style.transform = `translateY(${(1 - qi) * 30 - qo * 30}px)`;
      c.style.visibility = qi * (1 - qo) < .01 ? "hidden" : "visible";
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === step));
    const tabOn = step < 2 ? 0 : step;
    tabs.forEach(t => t.classList.toggle("on", +t.dataset.t === tabOn));

    // Aufnehmen
    screen(sRec, -1, .5, 1);
    const typing = seg(p, .03, .19);
    const n = Math.round(TRANSCRIPT.length * typing);
    const sorting = eio(seg(p, .26, .32));
    tr.innerHTML = TRANSCRIPT.slice(0, n) + (typing > 0 && typing < 1 ? '<span class="caret"></span>' : "");
    tr.style.opacity = 1 - sorting;
    tr.style.transform = `translateY(${-sorting * 40}px) scale(${1 - sorting * .1})`;
    wave.style.opacity = 1 - sorting;
    recwrap.style.transform = `translateY(${-sorting * 60}px) scale(${1 - sorting * .45})`;
    recwrap.style.opacity = 1 - sorting * .6;
    waveOn = p > .01 && p < .21;
    rings.forEach(r => r.style.display = waveOn ? "" : "none");
    cards.forEach((c, i) => {
      const q = eback(seg(p, .3 + i * .045, .38 + i * .045));
      c.style.opacity = clamp(q * 1.4);
      c.style.transform = `translateY(${(1 - q) * 90}px) scale(${.85 + .15 * q})`;
    });

    // Planen
    screen(sPlan, .5, .75, 1);
    const chk = eo(seg(p, .6, .63));
    chkA.style.background = chk > .5 ? "#30D158" : "";
    chkA.style.borderColor = chk > .5 ? "#30D158" : "";
    chkPath.style.strokeDashoffset = 1 - chk;
    const swap = eio(seg(p, .64, .69));
    nA.style.opacity = 1 - swap; nA.style.transform = `translateX(${-swap * 60}px)`;
    nB.style.opacity = swap; nB.style.transform = `translateX(${(1 - swap) * 60}px)`;
    rowB.style.opacity = 1 - swap;
    rowB.style.height = lerp(52, 0, swap) + "px";
    rowB.style.paddingBlock = lerp(15, 0, swap) + "px";
    const t = eo(seg(p, .65, .69)) * (1 - seg(p, .72, .75));
    toast.style.opacity = t; toast.style.transform = `translateY(${(1 - t) * 20}px)`;

    // Suche
    screen(sSearch, .75, null, 1);
    const qt = seg(p, .79, .85);
    query.innerHTML = QUERY.slice(0, Math.round(QUERY.length * qt)) + (qt > 0 && qt < 1 ? '<span class="caret"></span>' : "");
    const qa = eo(seg(p, .86, .89)), qh = eo(seg(p, .89, .92));
    answer.style.opacity = qa; answer.style.transform = `translateY(${(1 - qa) * 24}px)`;
    hit.style.opacity = qh; hit.style.transform = `translateY(${(1 - qh) * 24}px)`;
    mk.style.setProperty("--mk", eo(seg(p, .91, .94)) * 100 + "%");
    const ph = seg(p, .93, .995);
    const w = pwave.clientWidth || 260;
    playhead.style.transform = `translateX(${ph * w}px)`;
    const lit = Math.round(ph * pBars.length);
    pBars.forEach((b, i) => b.classList.toggle("on", i < lit));
    const sec = Math.round(ph * 14);
    ptime.textContent = `0:${String(sec).padStart(2, "0")}`;
  }

  /* Wellenform und Ringe laufen über die Zeit, solange aufgenommen wird */
  let wt = 0;
  function waveLoop(ts) {
    if (waveOn) {
      wt = ts / 1000;
      wBars.forEach((b, i) => {
        const v = Math.abs(Math.sin(wt * 6 + i * .55) * Math.sin(wt * 2.3 + i * .21)) * .8 + .2 * Math.abs(Math.sin(i * 1.3 + wt * 9));
        b.style.height = (6 + v * 60) + "px";
      });
      rings.forEach((r, k) => {
        const q = ((wt * .8 + k * .5) % 1);
        r.style.opacity = (1 - q) * .8;
        r.style.transform = `scale(${1 + q * .7})`;
      });
    } else if (wBars[0].style.height !== "6px") {
      wBars.forEach(b => (b.style.height = "6px"));
    }
    requestAnimationFrame(waveLoop);
  }
  requestAnimationFrame(waveLoop);

  /* Handy so skalieren, dass es mit dem Text in den Bildschirm passt */
  function fitPhone() {
    bubPos = window.innerWidth < 700 ? bubMob : bubDesk;
    const vh = window.innerHeight, vw = window.innerWidth;
    const mobile = vw <= 860;
    const availH = mobile ? vh - 76 - ($(".caps", demo).offsetHeight || 220) - 20 : vh - 64 - 48;
    const availW = mobile ? vw * .9 : vw * .42;
    const s = clamp(Math.min(availH / 872, availW / 418), .3, 1);
    demo.style.setProperty("--ps", s.toFixed(3));
  }

  /* ---------- Scroll-Schleife ---------- */
  const scenes = [[hook, renderHook], [demo, renderDemo]];
  const bar = $(".progress");
  let ticking = false;
  function progressOf(el) {
    const r = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  }
  function update() {
    ticking = false;
    scenes.forEach(([el, fn]) => {
      const r = el.getBoundingClientRect();
      if (r.bottom > -50 && r.top < window.innerHeight + 50) fn(progressOf(el));
    });
    const doc = document.documentElement;
    bar.style.setProperty("--sp", clamp(window.scrollY / (doc.scrollHeight - window.innerHeight)).toFixed(4));
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { fitPhone(); req(); });
  fitPhone();
  renderHook(0); renderDemo(0); update();
})();
