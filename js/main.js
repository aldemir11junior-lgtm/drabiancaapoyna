/* ==========================================================================
   Dra. Bianca Apoyná · Landing Page
   Animações em JavaScript puro, sem bibliotecas.
   Usado por index.html e resultados.html (cada bloco só roda se a página
   tiver os elementos dele).
   ========================================================================== */

/* ---------- CONFIGURAÇÃO: edite aqui ---------- */
const CONFIG = {
  // WhatsApp com DDI + DDD, só números
  whatsapp: "5518996507898",
  // como o número aparece escrito no rodapé
  whatsappLabel: "(18) 99650-7898",
  // perfil do Instagram (sem o @)
  instagram: "dra.biancaapoyna",
  // TODO: endereço do consultório (deixe vazio para ocultar).
  address: "",
};

/* Galeria de resultados (resultados.html): arquivos assets/img/<key>-01.webp ...
   "count" usa todas as fotos de 01 até N; "files" escolhe só os números listados. */
const GALLERY = [
  { key: "toxina", label: "Toxina Botulínica", count: 5 },
  { key: "labial", label: "Preenchimento Labial", files: [21, 2, 4, 6, 8, 9, 16, 17] }, // só as que mostram antes e depois
  { key: "perfiloplastia", label: "Perfiloplastia", files: [6, 1, 2, 3, 4] }, // só as que mostram antes e depois
  { key: "frame-lift", label: "Protocolo Frame Lift", count: 5 },
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

/* ---------- Links (WhatsApp, Instagram, endereço, ano) ---------- */
// cada botão leva a sua própria mensagem pronta (atributo data-wa)
$$("[data-wa]").forEach((a) => {
  a.href = `https://api.whatsapp.com/send?phone=${CONFIG.whatsapp}&text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = "_blank";
  a.rel = "noopener";
});
$$("[data-wa-label]").forEach((el) => (el.textContent = CONFIG.whatsappLabel));
$$("[data-instagram]").forEach((a) => (a.href = `https://www.instagram.com/${CONFIG.instagram}/`));
$$("[data-instagram-label]").forEach((el) => (el.textContent = `@${CONFIG.instagram}`));
$$("[data-address]").forEach((el) => (el.textContent = CONFIG.address));
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Preloader ---------- */
function finishLoading() {
  document.body.classList.add("is-loaded");
  document.body.classList.remove("is-loading");
}
window.addEventListener("load", () => setTimeout(finishLoading, reduceMotion || !$(".preloader") ? 0 : 900));
setTimeout(finishLoading, 4000); // segurança caso alguma imagem demore

/* ---------- Revelar palavra por palavra (split de texto) ---------- */
function splitWords(el) {
  let index = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(" "));
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.textContent = part;
          inner.style.setProperty("--wi", index++);
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
}
$$(".split-words").forEach((el) => splitWords(el));

/* ---------- Observador de entrada (fade-up, máscara, palavras) ---------- */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      // o conteúdo do hero espera o preloader sair
      if (el.closest(".hero") && !document.body.classList.contains("is-loaded")) {
        const check = setInterval(() => {
          if (document.body.classList.contains("is-loaded")) {
            clearInterval(check);
            setTimeout(() => el.classList.add("is-in"), 350);
          }
        }, 50);
      } else {
        el.classList.add("is-in");
      }
      io.unobserve(el);
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
);
$$(".reveal, .reveal-mask, .split-words").forEach((el) => io.observe(el));

/* ---------- Menu mobile ---------- */
const header = $(".header");
const waFloat = $(".wa-float");
const toggle = $(".menu-toggle");
const mobileMenu = $("#mobile-menu");

/* ---------- Botão flutuante do WhatsApp: some na chamada final e no rodapé (que já têm o botão) ---------- */
if (waFloat) {
  const visiveis = new Set();
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    waFloat.classList.toggle("is-hidden", visiveis.size > 0);
  });
  $$(".cta, .footer").forEach((el) => obs.observe(el));
}
function setMenu(open) {
  if (!toggle || !mobileMenu) return;
  document.body.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  mobileMenu.setAttribute("aria-hidden", !open);
}
if (toggle && mobileMenu) {
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
}

/* ---------- Menu em cápsula: destaque que desliza até o item ---------- */
const nav = $(".nav");
const pill = $(".nav__pill");
const navLinks = $$(".nav__list a, .nav__list .filter");
function movePill(a) {
  if (!pill || !nav) return;
  if (!a) { pill.style.opacity = 0; return; }
  const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
  pill.style.width = `${r.width}px`;
  pill.style.transform = `translateX(${r.left - n.left}px)`;
  pill.style.opacity = 1;
}
const currentLink = () => navLinks.find((a) => a.classList.contains("is-current") || a.classList.contains("is-active"));
navLinks.forEach((a) => {
  a.addEventListener("mouseenter", () => movePill(a));
  a.addEventListener("focus", () => movePill(a));
});
nav?.addEventListener("mouseleave", () => movePill(currentLink()));
// reposiciona o destaque depois que a fonte carrega e quando a janela muda de tamanho
document.fonts?.ready.then(() => movePill(currentLink()));
window.addEventListener("load", () => movePill(currentLink()));
window.addEventListener("resize", () => movePill(currentLink()));
// marca no menu a seção que está na tela
const sections = navLinks.filter((a) => a.matches("a[href*='#']")).map((a) => document.querySelector(a.getAttribute("href").replace(/^.*#/, "#"))).filter(Boolean);
function markCurrent() {
  if (!sections.length) return;
  const y = window.innerHeight * 0.35;
  let cur = null;
  sections.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = s; });
  navLinks.forEach((a) => a.classList.toggle("is-current", cur && a.getAttribute("href").endsWith("#" + cur.id)));
  if (!nav?.matches(":hover")) movePill(currentLink());
}

/* ---------- Efeitos ligados à rolagem (um único loop rAF) ---------- */
const timeline = $(".timeline");
const timelineSteps = $$(".timeline__step");
const heroImg = $(".hero__cutout");
let lastY = 0;
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const vh = window.innerHeight;

  // header: fundo ao rolar e esconde ao descer
  if (header) {
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > 600 && y > lastY && !document.body.classList.contains("menu-open"));
  }
  lastY = y;
  waFloat?.classList.toggle("is-visible", y > vh * 0.6);
  markCurrent();

  if (reduceMotion) {
    timelineSteps.forEach((s) => s.classList.add("is-active"));
    timeline?.style.setProperty("--progress", 1);
    return;
  }

  // parallax suave da foto do hero
  if (heroImg && y < vh) heroImg.style.setProperty("--parallax", `${y * 0.08}px`);

  // linha do tempo que se desenha
  if (timeline) {
    const r = timeline.getBoundingClientRect();
    const p = clamp((vh * 0.6 - r.top) / r.height, 0, 1);
    timeline.style.setProperty("--progress", p.toFixed(4));
    timelineSteps.forEach((s) => {
      s.classList.toggle("is-active", s.getBoundingClientRect().top < vh * 0.62);
    });
  }
}
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { onScroll(); ticking = false; });
}, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

/* ---------- "Quem já foi transformada": carrossel com setas e arrastar ---------- */
const track = $(".tr-track");
if (track) {
  const items = $$(".tr-item", track);
  const prevBtn = $(".tr-nav__btn[data-dir='-1']");
  const nextBtn = $(".tr-nav__btn[data-dir='1']");
  const step = () => items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  const maxLeft = () => track.scrollWidth - track.clientWidth;

  const nav = $(".tr-nav");
  const updateNav = () => {
    // se todos os cards cabem na tela, as setas somem
    if (nav) nav.hidden = maxLeft() <= 2;
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxLeft() - 2;
  };
  [prevBtn, nextBtn].forEach((b) =>
    b?.addEventListener("click", () =>
      track.scrollBy({ left: step() * Number(b.dataset.dir), behavior: reduceMotion ? "auto" : "smooth" })
    )
  );
  track.addEventListener("scroll", updateNav, { passive: true });
  window.addEventListener("resize", updateNav);
  updateNav();

  // Arrastar para deslizar (mouse). No toque, a rolagem nativa já faz isso.
  let down = false, moved = false, startX = 0, startLeft = 0, suppressClick = false;
  track.addEventListener("dragstart", (e) => e.preventDefault());
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; moved = false;
    startX = e.clientX; startLeft = track.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add("is-dragging"); }
    if (moved) track.scrollLeft = startLeft - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    if (!moved) return;
    // ao soltar, encaixa no card mais próximo e não deixa o clique abrir o link
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);
    const target = clamp(Math.round(track.scrollLeft / step()) * step(), 0, maxLeft());
    track.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
    setTimeout(() => track.classList.remove("is-dragging"), 450);
  });
  track.addEventListener("click", (e) => {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);
}

/* ---------- "Voltar" da página de resultados: retorna ao mesmo ponto da página inicial ---------- */
$$(".back-link").forEach((a) => a.addEventListener("click", (e) => {
  const pasta = (p) => p.replace(/[^/]*$/, "");
  const veioDoSite = document.referrer && pasta(new URL(document.referrer).pathname) === pasta(location.pathname);
  if (veioDoSite && history.length > 1) { e.preventDefault(); history.back(); }
}));

/* ---------- Galeria completa com filtro (resultados.html) ---------- */
const gallery = $("#gallery");
let visibleItems = [];

if (gallery) {
  const loadMore = $("#load-more");
  const titleEl = $("[data-gallery-title]");
  const countEl = $("[data-gallery-count]");

  const allItems = GALLERY.flatMap((g) =>
    (g.files || Array.from({ length: g.count }, (_, i) => i + 1)).map((n) => ({
      key: g.key,
      label: g.label,
      src: `assets/img/${g.key}-${String(n).padStart(2, "0")}.webp`,
    }))
  );
  // intercala os procedimentos em "Todos" para a vitrine ficar variada
  const interleaved = (() => {
    const buckets = GALLERY.map((g) => allItems.filter((it) => it.key === g.key));
    const out = [];
    while (buckets.some((b) => b.length)) buckets.forEach((b) => b.length && out.push(b.shift()));
    return out;
  })();
  const itemsFor = (filter) => (filter === "all" ? interleaved : allItems.filter((it) => it.key === filter));
  // quantas fotos por vez: sempre fileiras completas (5 colunas no monitor, 2 no celular...)
  const pageSize = () => {
    const cols = parseInt(getComputedStyle(gallery).getPropertyValue("--cols")) || 4;
    return cols * (cols >= 4 ? 3 : cols === 3 ? 4 : 6);
  };

  // procedimento vindo do link do card: resultados.html?p=labial
  const fromUrl = new URLSearchParams(location.search).get("p");
  let currentFilter = GALLERY.some((g) => g.key === fromUrl) ? fromUrl : "all";
  let visibleCount = pageSize();

  function syncHeader() {
    const g = GALLERY.find((x) => x.key === currentFilter);
    if (titleEl) titleEl.textContent = g ? g.label : "Todos os resultados";
    if (countEl) countEl.textContent = itemsFor(currentFilter).length;
    document.title = `${g ? g.label : "Resultados"} em Três Lagoas, MS | Dra. Bianca Apoyná`;
    $$(".filter").forEach((b) => {
      const on = b.dataset.filter === currentFilter;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
    });
  }

  const setaAnt = $(".gallery__arrow--prev");
  const setaProx = $(".gallery__arrow--next");
  function atualizaSetas() {
    const max = gallery.scrollWidth - gallery.clientWidth - 2;
    if (setaAnt) setaAnt.disabled = gallery.scrollLeft <= 2;
    if (setaProx) setaProx.disabled = gallery.scrollLeft >= max;
  }
  // cada clique desliza as fotos para o lado, uma de cada vez
  const passo = () => { const f = gallery.querySelector(".g-item"); return f ? f.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).columnGap || 0) : gallery.clientWidth; };
  setaAnt?.addEventListener("click", () => gallery.scrollBy({ left: -passo() }));
  setaProx?.addEventListener("click", () => gallery.scrollBy({ left: passo() }));
  gallery.addEventListener("scroll", atualizaSetas, { passive: true });
  window.addEventListener("resize", atualizaSetas);

  function renderGallery({ animate = true } = {}) {
    const list = itemsFor(currentFilter);
    visibleItems = list; // todas as fotos na mesma fileira; as setas passam para o lado
    gallery.scrollTo({ left: 0, behavior: "instant" });

    // FLIP: First — guarda posições atuais dos itens que continuam
    const first = new Map();
    $$(".g-item", gallery).forEach((el) => first.set(el.dataset.src, el.getBoundingClientRect()));

    gallery.innerHTML = "";
    visibleItems.forEach((it, n) => {
      const fig = document.createElement("button");
      fig.className = "g-item";
      fig.type = "button";
      fig.dataset.src = it.src;
      fig.dataset.label = it.label;
      fig.dataset.index = n;
      fig.setAttribute("aria-label", `Ampliar resultado: ${it.label}`);
      fig.innerHTML = `<img src="${it.src}" alt="Resultado de ${it.label}" loading="lazy" width="900" height="1125">`;
      gallery.appendChild(fig);

      // Last, Invert, Play
      const prev = first.get(it.src);
      if (prev && animate && !reduceMotion) {
        const now = fig.getBoundingClientRect();
        const dx = prev.left - now.left;
        const dy = prev.top - now.top;
        if (dx || dy) {
          fig.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
            { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" }
          );
        }
      } else if (!reduceMotion) {
        fig.style.setProperty("--n", n % pageSize());
        fig.classList.add("is-entering");
      }
    });

    if (loadMore) loadMore.parentElement.hidden = visibleCount >= list.length;
    bindTilt();
    atualizaSetas();
  }

  $$(".filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (btn.dataset.filter === currentFilter) return;
      currentFilter = btn.dataset.filter;
      visibleCount = pageSize();
      history.replaceState(null, "", currentFilter === "all" ? location.pathname : `?p=${currentFilter}`);
      syncHeader();
      renderGallery();
    })
  );
  loadMore?.addEventListener("click", () => {
    visibleCount += pageSize();
    renderGallery();
  });
  syncHeader();
  renderGallery();
  // o destaque da cápsula do cabeçalho acompanha o filtro escolhido
  requestAnimationFrame(() => movePill(currentLink()));
  $$(".filter").forEach((b) => b.addEventListener("click", () => requestAnimationFrame(() => movePill(currentLink()))));

  /* ---------- Lightbox: janela que nasce do card ---------- */
  const lightbox = $(".lightbox");
  const lbImg = $(".lightbox__img");
  const lbCaption = $(".lightbox__caption");
  let lbIndex = 0;
  let lastFocus = null;

  const showLightbox = (i, originEl) => {
    lbIndex = (i + visibleItems.length) % visibleItems.length;
    const it = visibleItems[lbIndex];
    lbImg.src = it.src;
    lbImg.alt = `Resultado de ${it.label}`;
    lbCaption.textContent = it.label;

    if (originEl && !reduceMotion) {
      const from = originEl.getBoundingClientRect();
      lbImg.decode?.().catch(() => {}).finally(() => {
        const to = lbImg.getBoundingClientRect();
        if (!to.width) return;
        lbImg.animate(
          [
            { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
            { transform: "none" },
          ],
          { duration: 600, easing: "cubic-bezier(.22,1,.36,1)" }
        );
      });
    }
  };
  const openLightbox = (i, el) => {
    lastFocus = el;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    showLightbox(i, el);
    $(".lightbox__close").focus();
  };
  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastFocus?.focus();
  };

  if (lightbox) {
    gallery.addEventListener("click", (e) => {
      const item = e.target.closest(".g-item");
      if (item) openLightbox(Number(item.dataset.index), item);
    });
    $(".lightbox__close").addEventListener("click", closeLightbox);
    $(".lightbox__nav--prev").addEventListener("click", () => showLightbox(lbIndex - 1));
    $(".lightbox__nav--next").addEventListener("click", () => showLightbox(lbIndex + 1));
    lightbox.addEventListener("click", (e) => e.target === lightbox && closeLightbox());
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showLightbox(lbIndex - 1);
      if (e.key === "ArrowRight") showLightbox(lbIndex + 1);
    });
    // gesto de arrastar no celular
    let touchX = null;
    lightbox.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) showLightbox(lbIndex + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }
}

/* ---------- FAQ em colunas independentes: 3 no computador, 2 no tablet, 1 no celular ---------- */
const faqBox = $(".accordion");
if (faqBox) {
  const faqItems = $$(".acc", faqBox);
  const mqFaq900 = window.matchMedia("(min-width: 901px)");
  const mqFaq600 = window.matchMedia("(min-width: 601px)");
  let faqCols = 0;
  const montarFaq = () => {
    const n = mqFaq900.matches ? 3 : mqFaq600.matches ? 2 : 1; // mesmos pontos de quebra do CSS
    if (n === faqCols) return;
    faqCols = n;
    const cols = Array.from({ length: n }, () => Object.assign(document.createElement("div"), { className: "acc-col" }));
    faqItems.forEach((a, i) => cols[i % n].appendChild(a)); // 01,02,03 em cima; 04,05 embaixo
    faqBox.replaceChildren(...cols);
  };
  montarFaq();
  mqFaq900.addEventListener("change", montarFaq);
  mqFaq600.addEventListener("change", montarFaq);
}

/* ---------- Sanfona (FAQ) ---------- */
$$(".acc").forEach((acc) => {
  const btn = $(".acc__btn", acc);
  btn.addEventListener("click", () => {
    const open = !acc.classList.contains("is-open");
    $$(".acc.is-open").forEach((o) => {
      o.classList.remove("is-open");
      $(".acc__btn", o).setAttribute("aria-expanded", "false");
    });
    acc.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
  });
});

/* ---------- Efeitos de cursor (apenas desktop) ---------- */
function bindTilt() {
  if (!finePointer || reduceMotion) return;
  $$(".g-item").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    el.addEventListener("mouseleave", () => (el.style.transform = ""));
  });
}

if (finePointer && !reduceMotion) {
  // Cursor personalizado: ponto imediato, anel com atraso (lerp)
  const cursor = $(".cursor");
  const dot = $(".cursor__dot");
  const ring = $(".cursor__ring");
  if (cursor && dot && ring) {
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      cursor.classList.remove("is-hidden");
    });
    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", (e) => {
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button"));
    });
  }

  // Ímã no cursor (botões magnéticos)
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    btn.addEventListener("mouseleave", () => (btn.style.transform = ""));
  });
}
