// The films play while they are in front of one, the photographs open whole, the menu opens, and the page speaks two languages. Without any of it the page still reads.
(() => {
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const root = document.documentElement;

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
  // (a film inside the taste of a place is part of the way into its story: a tap there goes to the story)
  for (const f of $$(".film")) if (!f.closest("a")) f.addEventListener("click", () => { const v = $("video", f); v.paused ? v.play().catch(() => {}) : v.pause(); });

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

  // ---- English, and Hebrew
  const words = $$("[data-he]");
  for (const w of words) w.dataset.en = w.innerHTML;
  const langs = $$(".lang");
  const say = (w) => { w.textContent = w.dataset[root.lang === "he" ? "he" : "en"].replace(/&#x27;/g, "'").replace(/&amp;/g, "&"); };
  const speak = (l) => {
    root.lang = l;
    root.dir = l === "he" ? "rtl" : "ltr";
    for (const w of words) say(w);
    for (const b of langs) { b.textContent = l === "he" ? "English" : "עברית"; b.lang = l === "he" ? "en" : "he"; }
    try { localStorage.setItem("site-lang", l); } catch {}
  };
  for (const b of langs) b.addEventListener("click", () => speak(root.lang === "he" ? "en" : "he"));
  let last = null;
  try { last = localStorage.getItem("site-lang"); } catch {}
  if (last === "he") speak("he");

  // ---- the menu of a phone: it opens over the page from the dock, and the same button closes it
  const [menu, mb, dock, bar] = [$(".menu"), $(".menu-b"), $(".dock"), $(".bar")];
  const word = $("[data-he]", mb);
  const label = { en: word.dataset.en, he: word.dataset.he };
  const turn = (open) => {
    menu.hidden = !open;
    mb.setAttribute("aria-expanded", String(open));
    word.dataset.en = open ? "Close" : label.en;
    word.dataset.he = open ? "לסגור" : label.he;
    say(word);
    dock.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("a", menu).focus({ preventScroll: true });
  };
  mb.addEventListener("click", () => turn(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) turn(false); });
  addEventListener("pageshow", () => { if (!menu.hidden) turn(false); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { turn(false); mb.focus(); return; }
    if (look.hidden) return;
    if (e.key === "Escape") back();
    if (/^Arrow/.test(e.key)) { e.preventDefault(); roll.scrollBy({ top: (/Down|Right/.test(e.key) ? 1 : -1) * roll.clientHeight, behavior: "smooth" }); }
  });
  // a jump inside the page: a near one glides, a far one lands at once (gliding over a whole story would wake every film on the way)
  addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    const to = a && document.getElementById(a.getAttribute("href").slice(1));
    if (!to) return;
    e.preventDefault();
    const far = Math.abs(to.getBoundingClientRect().top) > innerHeight * 2;
    to.scrollIntoView({ behavior: far || calm ? "instant" : "smooth" });
    if (!to.hasAttribute("tabindex")) to.tabIndex = -1;      // (the keyboard goes on from there, as it would after a plain jump)
    to.focus({ preventScroll: true });
    try { history.pushState(null, "", a.getAttribute("href")); } catch {}
  });
  // the WhatsApp button of the dock steps aside while the large one at the end of the page is in view
  const end = $(".talk .go");
  if (end) new IntersectionObserver((es) => dock.classList.toggle("quiet", es[0].isIntersecting)).observe(end);
  // on a computer the bar stays: it takes a ground of its own once the page has moved under it
  const ground = () => bar.classList.toggle("on", scrollY > 24);
  addEventListener("scroll", ground, { passive: true });
  ground();

  // ---- a private count, for Ilan alone: how far down a visit got and whether WhatsApp was tapped.
  // No name, no address, no cookie; nothing is kept on the visitor's device. One row for one page view, sent when the page is left.
  // His own visits are left out: he opens the site once with ?me at the end of the address on each of his devices.
  const SHEET = "https://uywjrrneluobcgtvgzuu.supabase.co/rest/v1/mt_visits";
  const KEY = "sb_publishable_V1Wjw-86TrR9OgBWEgeMUA_FnxRL8Ru";
  let mine = false;
  try { if (/[?&]me\b/.test(location.search)) localStorage.setItem("mt-me", "1"); mine = localStorage.getItem("mt-me") === "1"; } catch {}
  if (/(^|\.)magentravels\.agency$/.test(location.hostname) && !mine) {
    const page = (document.body.className.match(/p-(\w+)/) || [0, "home"])[1];
    const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
    const visit = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => abc[b % 36]).join("");
    // a link he sent to one hotel carries its tag (?to=name); it goes along from page to page in this tab only
    let src = (new URLSearchParams(location.search).get("to") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    try { if (src) sessionStorage.setItem("mt-to", src); else src = sessionStorage.getItem("mt-to") || ""; } catch {}
    let ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 60) : ""; } catch {}
    const parts = $$("[data-part]");
    let [deep, furthest, wa, shown, since, sent] = [0, 0, 0, 0, performance.now(), ""];
    const measure = () => { deep = Math.max(deep, Math.min(100, Math.round(((scrollY + innerHeight) / root.scrollHeight) * 100))); };
    addEventListener("scroll", measure, { passive: true });
    measure();
    const reach = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) furthest = Math.max(furthest, parts.indexOf(e.target)); });
    for (const p of parts) reach.observe(p);
    for (const a of $$("a.wa")) a.addEventListener("click", () => { wa = Math.min(50, wa + 1); });
    const tell = () => {
      const secs = Math.min(86400, Math.round((shown + (document.visibilityState === "visible" ? performance.now() - since : 0)) / 1000));
      const row = { visit, page, lang: root.lang === "he" ? "he" : "en", wide: innerWidth >= 820, depth: deep, last: (parts[furthest] && parts[furthest].dataset.part) || "top", secs, wa };
      if (src) row.src = src;
      if (ref) row.ref = ref;
      const mark = [row.depth, row.last, row.wa, row.lang].join();
      if (mark === sent) return;
      sent = mark;
      try { fetch(SHEET, { method: "POST", keepalive: true, headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).catch(() => {}); } catch {}
    };
    document.addEventListener("visibilitychange", () => {      // (on the document: older iPhones do not pass it up to the window)
      if (document.visibilityState === "hidden") { shown += performance.now() - since; tell(); } else since = performance.now();
    });
    addEventListener("pagehide", tell);
  }
})();
