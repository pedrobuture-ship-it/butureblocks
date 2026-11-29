// Site do C-Buture: destaca o download do seu sistema, busca a última versão no GitHub e monta o e-mail.
(() => {
  const REPO = "pedrobuture-ship-it/c-buture";
  const RELEASES = `https://github.com/${REPO}/releases`;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // 1) qual sistema está visitando
  const ua = navigator.userAgent;
  const os = /Windows/i.test(ua) ? "windows" : /Linux/i.test(ua) && !/Android/i.test(ua) ? "linux" : "other";
  const label = { windows: "Baixar para Windows", linux: "Baixar para Linux" };
  if (os !== "other") {
    $(`.dl-card[data-os="${os}"]`)?.classList.add("mine");
    const cta = $("#cta-main");
    cta.textContent = label[os];
  }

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
    .then((rel) => {
      const version = (rel.tag_name || "").replace(/^v/, "");
      $$("[data-version]").forEach((el) => (el.textContent = version || "—"));
      const date = rel.published_at ? new Date(rel.published_at).toLocaleDateString("pt-BR") : "";
      $$("[data-date]").forEach((el) => (el.textContent = date ? ` · ${date}` : ""));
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
    })
    .catch(() => {
      $$("[data-version]").forEach((el) => (el.textContent = "em breve"));
      $("#release-line").textContent = "A primeira versão está a caminho. Acompanhe na página de versões do GitHub.";
    });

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
      b.textContent = "Copiado";
    } catch {
      b.textContent = email;
    }
    setTimeout(() => (b.textContent = "Copiar"), 1600);
  });

  // 4) chave Pix: copiar
  const pixBtn = $("[data-copy-pix]");
  if (pixBtn) {
    pixBtn.addEventListener("click", async (e) => {
      const b = e.currentTarget;
      const key = $("#pix b").textContent.trim();
      try {
        await navigator.clipboard.writeText(key);
        b.textContent = "Copiado";
      } catch {
        b.textContent = "Copie à mão";
      }
      setTimeout(() => (b.textContent = "Copiar"), 1600);
    });
  }

  $("#year").textContent = String(new Date().getFullYear());
})();
