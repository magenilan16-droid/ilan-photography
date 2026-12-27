// The films play while they are in front of one, the photographs open whole, and the page speaks two languages. Without any of it the page still reads.
(() => {
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  // ---- films: opened one after another while they are still a screen and a half away, so nothing is fetched or opened under the finger, and each already moves when it comes in
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = new Set();
  let now = null;
  const far = (v) => { const r = v.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); };
  const bring = () => {
    if (now || !wait.size) return;
    const v = (now = [...wait].reduce((a, b) => (far(b) < far(a) ? b : a)));
    wait.delete(v);
    const next = () => { if (now !== v) return; clearTimeout(late); now = null; bring(); };
    const late = setTimeout(next, 1500);
    v.addEventListener("loadeddata", next, { once: true });
    v.addEventListener("error", next, { once: true });
    v.preload = "auto";
    v.src = v.dataset.src;
    if (!calm) seen.observe(v);
  };
  const near = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { near.unobserve(e.target); wait.add(e.target); } bring(); }, { rootMargin: "150% 0px" });
  const seen = new IntersectionObserver((es) => { for (const e of es) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }, { rootMargin: "8% 0px" });
  for (const v of $$("video")) { v.muted = true; near.observe(v); }
  for (const f of $$(".film")) f.addEventListener("click", () => { const v = $("video", f); v.paused ? v.play().catch(() => {}) : v.pause(); });

  // ---- a photograph alone, and the ones beside it
  const [look, roll] = [$(".look"), $(".look-in")];
  const pics = $$(".pic");
  let [from, pushed] = [null, false];
  const shut = () => { look.hidden = true; document.body.style.overflow = ""; pushed = false; from?.focus({ preventScroll: true }); };
  const back = () => (pushed ? history.back() : shut());
  for (const p of pics)
    p.addEventListener("click", () => {
      from = p;
      const seenOnes = pics.filter((q) => q.offsetWidth);
      roll.replaceChildren(...seenOnes.map((q) => { const i = $("img", q).cloneNode(); i.loading = "lazy"; return i; }));
      look.hidden = false;
      document.body.style.overflow = "hidden";
      roll.scrollTop = seenOnes.indexOf(p) * roll.clientHeight;
      try { history.pushState({ look: 1 }, ""); pushed = true; } catch {}
      $(".look-x").focus({ preventScroll: true });
    });
  $(".look-x").addEventListener("click", back);
  addEventListener("popstate", () => { if (!look.hidden) shut(); });
  addEventListener("keydown", (e) => {
    if (look.hidden) return;
    if (e.key === "Escape") back();
    if (/^Arrow/.test(e.key)) { e.preventDefault(); roll.scrollBy({ top: (/Down|Right/.test(e.key) ? 1 : -1) * roll.clientHeight, behavior: "smooth" }); }
  });

  // ---- English, and Hebrew
  const words = $$("[data-he]");
  for (const w of words) w.dataset.en = w.innerHTML;
  const [root, lang] = [document.documentElement, $(".lang")];
  const speak = (l) => {
    root.lang = l;
    root.dir = l === "he" ? "rtl" : "ltr";
    for (const w of words) w.textContent = w.dataset[l].replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
    lang.textContent = l === "he" ? "English" : "עברית";
    lang.lang = l === "he" ? "en" : "he";
    try { localStorage.setItem("site-lang", l); } catch {}
  };
  lang.addEventListener("click", () => speak(root.lang === "he" ? "en" : "he"));
  let last = null;
  try { last = localStorage.getItem("site-lang"); } catch {}
  if (last === "he") speak("he");
})();
