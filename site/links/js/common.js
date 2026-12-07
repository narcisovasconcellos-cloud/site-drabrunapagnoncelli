/* Comportamentos usados nas três páginas */
(() => {
  const cfg = window.PERFIL || {};
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nomes grandes se ajustam à quantidade de letras */
  const ajustarNomes = () => document.querySelectorAll("[data-letras]").forEach((el) => {
    const nome = (el.getAttribute("aria-label") || el.textContent).trim();
    el.style.setProperty("--letras", Math.max(3, nome.length));
    el.style.fontSize = "";
    /* mede uma cópia invisível: não sofre com as animações do original */
    const copia = Object.assign(document.createElement("span"), { className: el.className, textContent: nome });
    copia.style.cssText = `--letras:${Math.max(3, nome.length)};position:absolute;visibility:hidden;width:max-content;left:0;translate:none`;
    el.parentElement.append(copia);
    const largura = copia.offsetWidth, maximo = el.parentElement.clientWidth * .92;
    const corpo = parseFloat(getComputedStyle(copia).fontSize);
    copia.remove();
    if (largura > maximo) el.style.fontSize = `${corpo * maximo / largura}px`;
  });
  ajustarNomes();
  document.fonts?.ready.then(ajustarNomes);
  addEventListener("resize", ajustarNomes);

  /* ---- Agendamento ---- */
  const destino = () => {
    if (cfg.agendaUrl) return cfg.agendaUrl;
    const numero = String(cfg.whatsapp || "").replace(/\D/g, "");
    return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(cfg.mensagemWhatsapp || "")}` : "";
  };

  const abrirAviso = () => {
    let folha = document.querySelector(".folha");
    if (!folha) {
      folha = document.createElement("dialog");
      folha.className = "folha";
      folha.setAttribute("aria-labelledby", "folha-titulo");
      folha.innerHTML = `
        <h2 id="folha-titulo">Agenda em breve</h2>
        <p>O agendamento online está sendo preparado. Volte em breve.</p>
        <form method="dialog"><button class="btn btn-solido">Entendi</button></form>`;
      folha.addEventListener("click", (e) => { if (e.target === folha) folha.close(); });
      folha.addEventListener("close", () => window.lenis?.start());
      document.body.append(folha);
    }
    window.lenis?.stop();
    folha.showModal();
  };

  document.querySelectorAll("[data-agendar]").forEach((el) => {
    const url = destino();
    if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; return; }
    el.addEventListener("click", (e) => { e.preventDefault(); abrirAviso(); });
  });

  /* ---- Instagram e identificação ---- */
  document.querySelectorAll("[data-instagram]").forEach((el) => {
    const user = String(cfg.instagram || "").replace("@", "").trim();
    if (!user) return;
    el.href = `https://instagram.com/${encodeURIComponent(user)}`;
    el.hidden = false;
  });
  document.querySelectorAll("[data-identificacao]").forEach((el) => {
    const texto = [cfg.nomeCompleto, cfg.crm].filter(Boolean).join(", ");
    if (texto) { el.textContent = texto; el.hidden = false; }
  });

  /* ---- Reflexo do vidro segue o dedo / mouse ---- */
  if (!calmo) {
    const mover = (e) => {
      const alvo = e.target.closest?.(".glass");
      if (!alvo) return;
      const r = alvo.getBoundingClientRect();
      alvo.style.setProperty("--mx", `${e.clientX - r.left}px`);
      alvo.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    addEventListener("pointermove", mover, { passive: true });
    addEventListener("pointerdown", mover, { passive: true });
  }
})();
