// Site do ButureBlocks: destaca o download do seu sistema, busca a última versão no GitHub e monta o e-mail.
(() => {
  const REPO = "pedrobuture-ship-it/butureblocks";
  const RELEASES = `https://github.com/${REPO}/releases`;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // 0) idioma: o que a pessoa escolheu; senão o do navegador (pt* vira português, o resto inglês)
  const EN = window.I18N_EN || {};
  const J = {
    pt: { dlWin: "Baixar para Windows", dlLinux: "Baixar para Linux", free: "Baixar grátis", copy: "Copiar", copied: "Copiado", byHand: "Copie à mão", copyCode: "Copiar Pix copia e cola",
          soon: "em breve", first: "A primeira versão está a caminho. Acompanhe na página de versões do GitHub.", noVideo: "Seu navegador não toca vídeo.", dlVideo: "Baixe o trailer",
          title: "ButureBlocks — IDE de C, Assembly e Python para iniciantes", desc: "IDE gratuita de C, Assembly x86-64 e Python para quem está começando: compilador incluso, erros explicados em português, depurador visual e trilhas de estudo, de algoritmos a inteligência artificial e machine learning. Windows e Linux.",
          ogDesc: "Erros explicados em português, depurador visual, Assembly x86-64, Python e 431 aulas e exercícios. Grátis para Windows e Linux.", other: "EN", loc: "pt-BR", capLabel: "Português", capLang: "pt", suffix: "" },
    en: { dlWin: "Download for Windows", dlLinux: "Download for Linux", free: "Download free", copy: "Copy", copied: "Copied", byHand: "Copy by hand", copyCode: "Copy Pix copy-and-paste code",
          soon: "soon", first: "The first version is on its way. Follow the releases page on GitHub.", noVideo: "Your browser cannot play video.", dlVideo: "Download the trailer",
          title: "ButureBlocks — a C, Assembly and Python IDE for beginners", desc: "Free C, x86-64 Assembly and Python IDE for beginners: built-in compiler, plain-language errors, a visual debugger and study tracks, from algorithms to artificial intelligence and machine learning. Windows and Linux.",
          ogDesc: "Plain-language errors, a visual debugger, x86-64 Assembly, Python and 431 lessons and exercises. Free for Windows and Linux.", other: "PT", loc: "en-US", capLabel: "English", capLang: "en", suffix: "-en" },
  };
  const detect = () => {
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "pt" || saved === "en") return saved;
    } catch { /* sem armazenamento */ }
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "pt"];
    return /^pt/i.test(langs[0] || "") ? "pt" : "en";
  };
  let lang = detect();
  const tx = (k) => J[lang][k];
  let rel = null; // última versão (para refazer os textos ao trocar de idioma)

  // 1) qual sistema está visitando
  const ua = navigator.userAgent;
  const os = /Windows/i.test(ua) ? "windows" : /Linux/i.test(ua) && !/Android/i.test(ua) ? "linux" : "other";
  const setCta = () => {
    const cta = $("#cta-main");
    cta.textContent = os === "windows" ? tx("dlWin") : os === "linux" ? tx("dlLinux") : tx("free");
  };
  if (os !== "other") $(`.dl-card[data-os="${os}"]`)?.classList.add("mine");
  setCta();

  // 2) links de download: pela API do GitHub; se falhar, todos levam à página de versões
  const PATTERNS = {
    exe: /setup\.exe$|\.exe$/i,
    msi: /\.msi$/i,
    appimage: /\.AppImage$/i,
    deb: /\.deb$/i,
    rpm: /\.rpm$/i,
  };
  const mb = (n) => `${(n / 1048576).toFixed(0)} MB`;
  const fallback = () => $$("[data-asset]").forEach((a) => (a.href = RELEASES));
  fallback();

  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((r) => {
      rel = r;
      const sums = [];
      for (const [key, re] of Object.entries(PATTERNS)) {
        // sem os arquivos do atualizador (.sig, .tar.gz, .zip)
        const asset = (rel.assets || []).find((a) => re.test(a.name) && !/\.sig$/i.test(a.name));
        const link = $(`[data-asset="${key}"]`);
        if (!asset || !link) continue;
        link.href = asset.browser_download_url;
        link.insertAdjacentHTML("beforeend", ` <span class="dl-meta">${mb(asset.size)}</span>`);
        if (asset.digest) sums.push(`<code>${asset.name}</code> ${asset.digest.replace(/^sha256:/, "SHA-256: ")}`);
      }
      if (os !== "other") {
        const main = $(`.dl-card[data-os="${os}"] .dl`);
        if (main && main.href !== RELEASES) $("#cta-main").href = main.href;
      }
      $("#checks").innerHTML = sums.join("<br>");
      fillRelease();
    })
    .catch(() => {
      rel = false;
      fillRelease();
    });

  // versão e data (refeitas ao trocar de idioma, porque os textos em volta são trocados)
  function fillRelease() {
    if (rel === null) return;
    if (rel === false) {
      $$("[data-version]").forEach((el) => (el.textContent = tx("soon")));
      $("#release-line").textContent = tx("first");
      return;
    }
    const version = (rel.tag_name || "").replace(/^v/, "");
    $$("[data-version]").forEach((el) => (el.textContent = version || "—"));
    const date = rel.published_at ? new Date(rel.published_at).toLocaleDateString(tx("loc")) : "";
    $$("[data-date]").forEach((el) => (el.textContent = date ? ` · ${date}` : ""));
  }

  // 3) e-mail montado aqui (robôs simples de spam não leem) e botão de copiar
  const email = ["pedrobuture", "gmail.com"].join("@");
  const box = $("#email");
  $("[data-email]", box).textContent = email;
  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-copy]")) return;
    location.href = `mailto:${email}`;
  });
  $("[data-copy]", box).addEventListener("click", async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(email);
      b.textContent = tx("copied");
    } catch {
      b.textContent = email;
    }
    setTimeout(() => (b.textContent = tx("copy")), 1600);
  });

  // 4) chave Pix: copiar
  const pixBtn = $("[data-copy-pix]");
  if (pixBtn) {
    pixBtn.addEventListener("click", async (e) => {
      const b = e.currentTarget;
      const key = $("#pix b").textContent.trim();
      try {
        await navigator.clipboard.writeText(key);
        b.textContent = tx("copied");
      } catch {
        b.textContent = tx("byHand");
      }
      setTimeout(() => (b.textContent = tx("copy")), 1600);
    });
  }

  const codeBtn = $("[data-copy-pixcode]");
  if (codeBtn) {
    const code = "00020101021126580014br.gov.bcb.pix0136853777c5-b781-47fc-97b7-9238093c640f5204000053039865802BR5912PEDRO BUTURE6006BRASIL62070503***630436EC";
    codeBtn.addEventListener("click", async (e) => {
      const b = e.currentTarget;
      try {
        await navigator.clipboard.writeText(code);
        b.textContent = tx("copied");
      } catch {
        b.textContent = tx("byHand");
      }
      setTimeout(() => (b.textContent = tx("copyCode")), 1600);
    });
  }

  // 5) trocar o idioma: textos, alt das imagens, título, trailer e legenda
  const pt = new Map(); // o português original, guardado do próprio HTML
  $$("[data-i18n]").forEach((el) => pt.set(el, el.innerHTML));
  $$("[data-i18n-alt]").forEach((el) => pt.set(el, el.getAttribute("alt")));
  const meta = (sel, v) => $(sel)?.setAttribute("content", v);
  function applyLang() {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    $$("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      el.innerHTML = lang === "en" && EN[k] !== undefined ? EN[k] : pt.get(el);
    });
    $$("[data-i18n-alt]").forEach((el) => {
      const k = el.dataset.i18nAlt;
      el.setAttribute("alt", lang === "en" && EN[k] !== undefined ? EN[k] : pt.get(el));
    });
    document.title = tx("title");
    meta('meta[name="description"]', tx("desc"));
    meta('meta[property="og:title"]', tx("title"));
    meta('meta[property="og:description"]', tx("ogDesc"));
    const btn = $("#lang");
    btn.textContent = tx("other");
    btn.setAttribute("aria-label", lang === "pt" ? "Switch to English" : "Mudar para português");
    setCta();
    $$("[data-copy], [data-copy-pix]").forEach((b) => (b.textContent = tx("copy")));
    fillRelease();
    // capturas do app no idioma escolhido
    $$("img[src*='assets/shots']").forEach((img) => {
      img.src = img.getAttribute("src").replace(/assets\/shots(-en)?\//, `assets/shots${tx("suffix")}/`);
    });
    // trailer no idioma escolhido (só recarrega o vídeo se ainda não foi tocado)
    const v = $("video");
    if (v) {
      const sfx = tx("suffix");
      const was = !v.paused;
      const t = v.currentTime;
      v.poster = `assets/trailer-poster${sfx}.jpg`;
      const srcs = $$("source", v);
      if (srcs[0]) srcs[0].src = `assets/trailer${sfx}.webm`;
      if (srcs[1]) srcs[1].src = `assets/trailer${sfx}.mp4`;
      const track = $("track", v);
      if (track) {
        track.src = `assets/trailer${sfx}.vtt`;
        track.srclang = tx("capLang");
        track.label = tx("capLabel");
      }
      v.load();
      if (was) {
        v.currentTime = t;
        v.play().catch(() => undefined);
      }
    }
  }
  $("#lang").addEventListener("click", () => {
    lang = lang === "pt" ? "en" : "pt";
    try {
      localStorage.setItem("lang", lang);
    } catch { /* sem armazenamento */ }
    applyLang();
  });
  if (lang === "en") applyLang();
  else $("#lang").textContent = tx("other");

  $("#year").textContent = String(new Date().getFullYear());
})();
