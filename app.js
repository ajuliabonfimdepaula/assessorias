/* ============================================================
   Criador de Carrossel para Instagram
   Renderização 100% em canvas → exporta PNG no tamanho certo.
   ============================================================ */

/* ---------- Temas ---------- */
const THEMES = {
  nude: {
    label: "Nude Elegante",
    bg: "#efe6db",
    ink: "#3d3228",
    muted: "#8a7b6b",
    accent: "#b08968",
    badgeBg: "#3d3228",
    badgeInk: "#efe6db",
    titleFont: "Playfair Display",
    bodyFont: "DM Sans",
    swatch: ["#efe6db", "#b08968"],
  },
  rose: {
    label: "Rosê Suave",
    bg: "#f7e8e6",
    ink: "#6b3a44",
    muted: "#b07d84",
    accent: "#c98a94",
    badgeBg: "#6b3a44",
    badgeInk: "#f7e8e6",
    titleFont: "Cormorant Garamond",
    bodyFont: "DM Sans",
    swatch: ["#f7e8e6", "#c98a94"],
  },
  clean: {
    label: "Clean Minimal",
    bg: "#ffffff",
    ink: "#1a1a1a",
    muted: "#8c8c8c",
    accent: "#1a1a1a",
    badgeBg: "#1a1a1a",
    badgeInk: "#ffffff",
    titleFont: "Poppins",
    bodyFont: "DM Sans",
    swatch: ["#ffffff", "#1a1a1a"],
  },
  terra: {
    label: "Terracota",
    bg: "#e3d5c8",
    bgGrad: ["#e8d9ca", "#d8b79b"],
    ink: "#5a3b2b",
    muted: "#94745f",
    accent: "#b5654a",
    badgeBg: "#b5654a",
    badgeInk: "#fbf3ea",
    titleFont: "Playfair Display",
    bodyFont: "DM Sans",
    swatch: ["#d8b79b", "#b5654a"],
  },
  lilac: {
    label: "Lilás Delicado",
    bg: "#ece7f4",
    bgGrad: ["#f0ebf6", "#ddd2ec"],
    ink: "#4a3d68",
    muted: "#8b7fa8",
    accent: "#9b7cc9",
    badgeBg: "#4a3d68",
    badgeInk: "#ece7f4",
    titleFont: "Cormorant Garamond",
    bodyFont: "DM Sans",
    swatch: ["#ddd2ec", "#9b7cc9"],
  },
  noir: {
    label: "Preto Premium",
    bg: "#1c1917",
    ink: "#f4ece1",
    muted: "#a89a88",
    accent: "#c9a86a",
    badgeBg: "#c9a86a",
    badgeInk: "#1c1917",
    titleFont: "Playfair Display",
    bodyFont: "DM Sans",
    swatch: ["#1c1917", "#c9a86a"],
  },
};

/* ---------- Estado inicial ---------- */
const state = {
  theme: "nude",
  format: "portrait", // portrait | square
  handle: "@seuperfil",
  current: 0,
  slides: [
    {
      type: "cover",
      badge: "SOCIAL MEDIA",
      title: "5 ideias de conteúdo pra postar essa semana",
      subtitle: "Salva pra não esquecer 💾",
    },
    {
      type: "content",
      step: "01",
      title: "Bastidores do seu dia",
      body: "Mostre o processo, não só o resultado. As pessoas amam ver o \"por trás das câmeras\" — isso cria conexão e humaniza o seu perfil.",
    },
    {
      type: "content",
      step: "02",
      title: "Responda uma dúvida comum",
      body: "Pense na pergunta que mais te fazem no direct e transforme a resposta num carrossel. Conteúdo útil é conteúdo que salva.",
    },
    {
      type: "cta",
      title: "Curtiu essas ideias?",
      body: "Me segue pra mais dicas de conteúdo todos os dias 💕",
      cta: "SALVA · COMPARTILHA · SEGUE",
    },
  ],
};

const TYPE_LABEL = { cover: "Capa", content: "Conteúdo", cta: "Final / CTA" };

/* ---------- Dimensões ---------- */
function dims() {
  return state.format === "square"
    ? { w: 1080, h: 1080 }
    : { w: 1080, h: 1350 };
}

/* ============================================================
   Renderização em canvas
   ============================================================ */
const canvas = document.getElementById("preview");
const ctx = canvas.getContext("2d");

/* Cache de imagens de fundo (dataURL -> Image) */
const imgCache = {};
function getImage(src) {
  if (imgCache[src]) return imgCache[src];
  const im = new Image();
  im.onload = () => render();
  im.src = src;
  imgCache[src] = im;
  return im;
}
// Desenha a imagem cobrindo toda a área (cover), centralizada
function drawCover(img, x, y, w, h) {
  const ir = img.naturalWidth / img.naturalHeight;
  const r = w / h;
  let dw, dh;
  if (ir > r) { dh = h; dw = h * ir; } else { dw = w; dh = w / ir; }
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Quebra o texto em linhas respeitando a largura máxima
function wrapLines(c, text, maxW) {
  const paragraphs = String(text).split("\n");
  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(" ");
    let line = "";
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (c.measureText(test).width > maxW && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  return lines;
}

// Desenha um bloco de texto e devolve a altura ocupada
function drawText(c, text, x, y, opts) {
  const { font, size, color, maxW, lineH, align = "left", weight = "400", italic = false } = opts;
  c.font = `${italic ? "italic " : ""}${weight} ${size}px "${font}", sans-serif`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  const lines = wrapLines(c, text, maxW);
  const lh = lineH || size * 1.25;
  lines.forEach((ln, i) => c.fillText(ln, x, y + i * lh));
  return lines.length * lh;
}

function measureText(c, text, opts) {
  const { font, size, maxW, lineH, weight = "400" } = opts;
  c.font = `${weight} ${size}px "${font}", sans-serif`;
  const lines = wrapLines(c, text, maxW);
  return lines.length * (lineH || size * 1.25);
}

function render() {
  const t = THEMES[state.theme];
  const { w, h } = dims();
  canvas.width = w;
  canvas.height = h;
  const slide = state.slides[state.current];
  if (!slide) return;

  // Fundo: imagem (se houver) ou cor/gradiente do tema
  let hasImg = false;
  if (slide.bg) {
    const img = getImage(slide.bg);
    if (img && img.complete && img.naturalWidth) {
      drawCover(img, 0, 0, w, h);
      // camada por cima pra manter o texto legível (usa a cor do tema)
      const dim = slide.bgDim == null ? 0.55 : slide.bgDim;
      ctx.fillStyle = hexA(t.bg, dim);
      ctx.fillRect(0, 0, w, h);
      hasImg = true;
    }
  }
  if (!hasImg) {
    if (t.bgGrad) {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, t.bgGrad[0]);
      g.addColorStop(1, t.bgGrad[1]);
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = t.bg;
    }
    ctx.fillRect(0, 0, w, h);
  }

  // Moldura fina decorativa
  ctx.strokeStyle = hexA(t.accent, 0.35);
  ctx.lineWidth = 3;
  roundRect(ctx, 46, 46, w - 92, h - 92, 28);
  ctx.stroke();

  const pad = 110;
  const contentW = w - pad * 2;

  if (slide.type === "cover") renderCover(slide, t, w, h, pad, contentW);
  else if (slide.type === "cta") renderCta(slide, t, w, h, pad, contentW);
  else renderContent(slide, t, w, h, pad, contentW);

  // Rodapé com @ + indicador de página
  drawFooter(t, w, h, pad);

  if (!suppressSave) saveDraft();
}

function drawFooter(t, w, h, pad) {
  ctx.font = `500 30px "${t.bodyFont}", sans-serif`;
  ctx.fillStyle = t.muted;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(state.handle, pad, h - 90);

  const label = `${state.current + 1} / ${state.slides.length}`;
  ctx.textAlign = "right";
  ctx.fillText(label, w - pad, h - 90);
}

function renderCover(slide, t, w, h, pad, contentW) {
  const cx = pad;
  // Badge
  if (slide.badge) {
    ctx.font = `600 30px "${t.bodyFont}", sans-serif`;
    ctx.textAlign = "left";
    const tw = ctx.measureText(spaced(slide.badge.toUpperCase())).width;
    const bw = tw + 56, bh = 62;
    ctx.fillStyle = t.badgeBg;
    roundRect(ctx, cx, h * 0.16, bw, bh, 31);
    ctx.fill();
    ctx.fillStyle = t.badgeInk;
    ctx.textBaseline = "middle";
    ctx.fillText(spaced(slide.badge.toUpperCase()), cx + 28, h * 0.16 + bh / 2 + 2);
  }

  // Título grande centralizado verticalmente
  const titleSize = w > h ? 88 : 100;
  const titleH = measureText(ctx, slide.title, {
    font: t.titleFont, size: titleSize, maxW: contentW, lineH: titleSize * 1.12, weight: "600",
  });
  const startY = h / 2 - titleH / 2;
  drawText(ctx, slide.title, cx, startY, {
    font: t.titleFont, size: titleSize, color: t.ink, maxW: contentW,
    lineH: titleSize * 1.12, weight: "600",
  });

  // Subtítulo
  if (slide.subtitle) {
    drawText(ctx, slide.subtitle, cx, startY + titleH + 46, {
      font: t.bodyFont, size: 38, color: t.muted, maxW: contentW, lineH: 50, weight: "400",
    });
  }

  // Seta "arrasta"
  ctx.font = `600 32px "${t.bodyFont}", sans-serif`;
  ctx.fillStyle = t.accent;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("arrasta  →", w - pad, h - 158);
}

function renderContent(slide, t, w, h, pad, contentW) {
  const cx = pad;
  let y = h * 0.2;

  // Número do passo
  if (slide.step) {
    ctx.font = `700 120px "${t.titleFont}", sans-serif`;
    ctx.fillStyle = hexA(t.accent, 0.9);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(slide.step, cx, y);
    // linha embaixo do número
    const nw = ctx.measureText(slide.step).width;
    ctx.strokeStyle = hexA(t.accent, 0.5);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, y + 26);
    ctx.lineTo(cx + Math.max(nw, 90), y + 26);
    ctx.stroke();
    y += 100;
  }

  // Título
  const titleSize = 68;
  const titleH = drawText(ctx, slide.title, cx, y, {
    font: t.titleFont, size: titleSize, color: t.ink, maxW: contentW,
    lineH: titleSize * 1.14, weight: "600",
  });
  y += titleH + 40;

  // Corpo
  drawText(ctx, slide.body, cx, y, {
    font: t.bodyFont, size: 40, color: t.muted, maxW: contentW, lineH: 60, weight: "400",
  });
}

function renderCta(slide, t, w, h, pad, contentW) {
  const cx = w / 2;

  // Coração / marca
  ctx.font = `400 76px "${t.titleFont}", sans-serif`;
  ctx.fillStyle = t.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("♥", cx, h * 0.3);

  // Título
  const titleSize = 78;
  const titleH = measureText(ctx, slide.title, {
    font: t.titleFont, size: titleSize, maxW: contentW, lineH: titleSize * 1.14, weight: "600",
  });
  let y = h * 0.42;
  drawText(ctx, slide.title, cx, y, {
    font: t.titleFont, size: titleSize, color: t.ink, maxW: contentW,
    lineH: titleSize * 1.14, weight: "600", align: "center",
  });
  y += titleH + 40;

  // Corpo
  const bodyH = drawText(ctx, slide.body, cx, y, {
    font: t.bodyFont, size: 40, color: t.muted, maxW: contentW - 60, lineH: 58,
    weight: "400", align: "center",
  });
  y += bodyH + 70;

  // Pílula de CTA
  if (slide.cta) {
    ctx.font = `600 30px "${t.bodyFont}", sans-serif`;
    const tw = ctx.measureText(spaced(slide.cta.toUpperCase())).width;
    const bw = tw + 76, bh = 74;
    ctx.fillStyle = t.badgeBg;
    roundRect(ctx, cx - bw / 2, y, bw, bh, 37);
    ctx.fill();
    ctx.fillStyle = t.badgeInk;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(spaced(slide.cta.toUpperCase()), cx, y + bh / 2 + 2);
  }
}

/* ---------- Utils de cor/texto ---------- */
function hexA(hex, a) {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
// leve espaçamento entre letras em maiúsculas
function spaced(s) {
  return s.split("").join(" ");
}

/* ============================================================
   Interface
   ============================================================ */
function buildThemes() {
  const grid = document.getElementById("theme-grid");
  grid.innerHTML = "";
  for (const [key, t] of Object.entries(THEMES)) {
    const btn = document.createElement("button");
    btn.className = "theme-card" + (key === state.theme ? " active" : "");
    btn.innerHTML = `
      <div class="theme-swatch" style="background:${t.bgGrad ? `linear-gradient(135deg,${t.bgGrad[0]},${t.bgGrad[1]})` : t.bg}">
        <span style="color:${t.accent};font-family:'${t.titleFont}';font-size:20px">Aa</span>
      </div>
      <div class="theme-name">${t.label}</div>`;
    btn.onclick = () => { state.theme = key; buildThemes(); render(); };
    grid.appendChild(btn);
  }
}

function buildSlideList() {
  const list = document.getElementById("slide-list");
  list.innerHTML = "";
  state.slides.forEach((s, i) => {
    const row = document.createElement("div");
    row.className = "slide-row" + (i === state.current ? " active" : "");
    const title = s.title || TYPE_LABEL[s.type];
    row.innerHTML = `
      <div class="num">${i + 1}</div>
      <div class="meta"><b>${escapeHtml(title)}</b><small>${TYPE_LABEL[s.type]}</small></div>
      <div class="acts">
        <button class="icon-btn" data-act="up" ${i === 0 ? "disabled" : ""} title="Subir">↑</button>
        <button class="icon-btn" data-act="down" ${i === state.slides.length - 1 ? "disabled" : ""} title="Descer">↓</button>
        <button class="icon-btn" data-act="del" ${state.slides.length <= 1 ? "disabled" : ""} title="Excluir">✕</button>
      </div>`;
    row.querySelector(".meta").onclick = () => selectSlide(i);
    row.querySelector(".num").onclick = () => selectSlide(i);
    row.querySelectorAll(".icon-btn").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const act = b.dataset.act;
        if (act === "up") moveSlide(i, -1);
        if (act === "down") moveSlide(i, 1);
        if (act === "del") delSlide(i);
      };
    });
    list.appendChild(row);
  });
  document.getElementById("slide-count").textContent = state.slides.length;
  document.getElementById("stage-pos").textContent = `${state.current + 1} / ${state.slides.length}`;
}

function fieldHtml(label, id, value, multiline) {
  const v = escapeHtml(value || "");
  const input = multiline
    ? `<textarea id="${id}">${v}</textarea>`
    : `<input id="${id}" type="text" value="${v}" />`;
  return `<label class="field"><span>${label}</span>${input}</label>`;
}

function buildEditor() {
  const el = document.getElementById("editor");
  const s = state.slides[state.current];
  if (!s) { el.innerHTML = ""; return; }

  let html = `
    <label class="field">
      <span>Tipo do slide</span>
      <select id="f-type">
        <option value="cover"${s.type === "cover" ? " selected" : ""}>Capa</option>
        <option value="content"${s.type === "content" ? " selected" : ""}>Conteúdo</option>
        <option value="cta"${s.type === "cta" ? " selected" : ""}>Final / CTA</option>
      </select>
    </label>`;

  if (s.type === "cover") {
    html += fieldHtml("Etiqueta (badge)", "f-badge", s.badge);
    html += fieldHtml("Título", "f-title", s.title, true);
    html += fieldHtml("Subtítulo", "f-subtitle", s.subtitle);
  } else if (s.type === "content") {
    html += fieldHtml("Número / passo", "f-step", s.step);
    html += fieldHtml("Título", "f-title", s.title, true);
    html += fieldHtml("Texto", "f-body", s.body, true);
  } else {
    html += fieldHtml("Título", "f-title", s.title, true);
    html += fieldHtml("Texto", "f-body", s.body, true);
    html += fieldHtml("Chamada (CTA)", "f-cta", s.cta);
  }

  // Imagem de fundo (para qualquer tipo de slide)
  const dimPct = Math.round((s.bgDim == null ? 0.55 : s.bgDim) * 100);
  if (s.bg) {
    html += `
      <div class="bg-controls">
        <div class="bg-head"><span>Imagem de fundo</span>
          <button class="link-btn" id="f-bg-remove">remover</button></div>
        <div class="range-row">
          <span style="font-size:12px;color:var(--ink-soft)">Escurecer</span>
          <input id="f-bg-dim" type="range" min="0" max="90" value="${dimPct}" />
        </div>
      </div>`;
  } else {
    html += `
      <label class="file-label">
        🖼️ Adicionar imagem de fundo
        <input id="f-bg" type="file" accept="image/*" />
      </label>`;
  }

  el.innerHTML = html;

  // Ligações
  const bind = (id, key) => {
    const node = document.getElementById(id);
    if (node) node.oninput = () => { s[key] = node.value; render(); buildSlideList(); };
  };
  bind("f-badge", "badge");
  bind("f-title", "title");
  bind("f-subtitle", "subtitle");
  bind("f-step", "step");
  bind("f-body", "body");
  bind("f-cta", "cta");

  // Imagem de fundo
  const bgInput = document.getElementById("f-bg");
  if (bgInput) bgInput.onchange = () => {
    const file = bgInput.files[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) { toast("Imagem muito grande (máx. 12MB)"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      s.bg = reader.result;
      if (s.bgDim == null) s.bgDim = 0.55;
      getImage(s.bg);
      buildEditor(); render();
    };
    reader.readAsDataURL(file);
  };
  const bgRemove = document.getElementById("f-bg-remove");
  if (bgRemove) bgRemove.onclick = () => { delete s.bg; buildEditor(); render(); };
  const bgDim = document.getElementById("f-bg-dim");
  if (bgDim) bgDim.oninput = () => { s.bgDim = Number(bgDim.value) / 100; render(); };

  const typeSel = document.getElementById("f-type");
  typeSel.onchange = () => {
    s.type = typeSel.value;
    // garante campos padrão ao trocar de tipo
    if (s.type === "cover" && !s.badge) s.badge = "SOCIAL MEDIA";
    if (s.type === "content" && !s.step) s.step = String(state.current + 1).padStart(2, "0");
    if (s.type === "cta" && !s.cta) s.cta = "SALVA · SEGUE";
    buildEditor(); buildSlideList(); render();
  };
}

/* ---------- Ações ---------- */
function selectSlide(i) {
  state.current = i;
  buildSlideList(); buildEditor(); render();
}
function moveSlide(i, dir) {
  const j = i + dir;
  if (j < 0 || j >= state.slides.length) return;
  [state.slides[i], state.slides[j]] = [state.slides[j], state.slides[i]];
  if (state.current === i) state.current = j;
  else if (state.current === j) state.current = i;
  buildSlideList(); buildEditor(); render();
}
function delSlide(i) {
  if (state.slides.length <= 1) return;
  state.slides.splice(i, 1);
  if (state.current >= state.slides.length) state.current = state.slides.length - 1;
  buildSlideList(); buildEditor(); render();
}
function addSlide() {
  state.slides.push({
    type: "content",
    step: String(state.slides.length).padStart(2, "0"),
    title: "Novo slide",
    body: "Escreva aqui o conteúdo desse slide.",
  });
  state.current = state.slides.length - 1;
  buildSlideList(); buildEditor(); render();
}

/* ============================================================
   Janela (modal) própria — funciona em iframe publicado,
   onde prompt()/confirm() do navegador são bloqueados.
   ============================================================ */
function modal(opts) {
  const { message, input = false, defaultValue = "", okText = "OK", cancelText = "Cancelar" } = opts;
  return new Promise((resolve) => {
    const back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <p class="modal-msg"></p>
        ${input ? '<input class="modal-input" type="text" />' : ""}
        <div class="modal-acts">
          <button class="btn btn-ghost modal-cancel"></button>
          <button class="btn btn-primary modal-ok"></button>
        </div>
      </div>`;
    back.querySelector(".modal-msg").textContent = message;
    const inp = back.querySelector(".modal-input");
    if (inp) inp.value = defaultValue;
    back.querySelector(".modal-ok").textContent = okText;
    back.querySelector(".modal-cancel").textContent = cancelText;
    document.body.appendChild(back);
    if (inp) { inp.focus(); inp.select(); }
    const done = (val) => { back.remove(); resolve(val); };
    back.querySelector(".modal-ok").onclick = () => done(inp ? inp.value.trim() : true);
    back.querySelector(".modal-cancel").onclick = () => done(inp ? null : false);
    back.onclick = (e) => { if (e.target === back) done(inp ? null : false); };
    if (inp) inp.onkeydown = (e) => { if (e.key === "Enter") done(inp.value.trim()); };
  });
}
const askText = (msg, def) => modal({ message: msg, input: true, defaultValue: def, okText: "Salvar" });
const askConfirm = (msg) => modal({ message: msg, okText: "Sim", cancelText: "Não" });

/* ============================================================
   Persistência (localStorage)
   ============================================================ */
const DRAFT_KEY = "carousel_draft_v1";
const SAVED_KEY = "carousel_saved_v1";
let suppressSave = false;

function snapshot() {
  return {
    theme: state.theme, format: state.format, handle: state.handle,
    current: state.current, slides: JSON.parse(JSON.stringify(state.slides)),
  };
}
function saveDraft() {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(snapshot())); } catch (e) {}
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (!d.slides || !d.slides.length) return false;
    Object.assign(state, d);
    if (!THEMES[state.theme]) state.theme = "nude";
    state.current = Math.min(state.current || 0, state.slides.length - 1);
    return true;
  } catch (e) { return false; }
}
function getSaved() {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); } catch (e) { return []; }
}
function setSaved(list) {
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) {}
}
async function saveCurrent() {
  const name = await askText("Dê um nome pra este carrossel:", state.slides[0]?.title?.slice(0, 40) || "Meu carrossel");
  if (!name) return;
  const list = getSaved();
  list.unshift({ id: "c" + Date.now(), name: name.trim(), date: Date.now(), data: snapshot() });
  setSaved(list);
  buildSaved();
  toast("Carrossel salvo ✓");
}
function loadSaved(id) {
  const item = getSaved().find((s) => s.id === id);
  if (!item) return;
  Object.assign(state, JSON.parse(JSON.stringify(item.data)));
  if (!THEMES[state.theme]) state.theme = "nude";
  state.current = 0;
  syncControls();
  buildSaved(); buildSlideList(); buildEditor(); render();
  toast("Carrossel carregado ✓");
}
async function delSaved(id) {
  if (!(await askConfirm("Excluir este carrossel salvo?"))) return;
  setSaved(getSaved().filter((s) => s.id !== id));
  buildSaved();
}
async function newCarousel() {
  if (!(await askConfirm("Começar um carrossel novo? O atual continua salvo se você já clicou em Salvar."))) return;
  state.theme = "nude"; state.format = "portrait"; state.handle = state.handle || "@seuperfil";
  state.current = 0;
  state.slides = [
    { type: "cover", badge: "SOCIAL MEDIA", title: "Título do seu carrossel", subtitle: "Salva pra não esquecer 💾" },
    { type: "content", step: "01", title: "Primeiro ponto", body: "Escreva aqui o conteúdo deste slide." },
    { type: "cta", title: "Curtiu?", body: "Me segue pra mais 💕", cta: "SALVA · SEGUE" },
  ];
  syncControls();
  buildThemes(); buildSlideList(); buildEditor(); render();
  toast("Carrossel novo criado ✓");
}
function buildSaved() {
  const el = document.getElementById("saved-list");
  const list = getSaved();
  if (!list.length) {
    el.innerHTML = `<div class="saved-empty">Nenhum carrossel salvo ainda.</div>`;
    return;
  }
  el.innerHTML = "";
  list.forEach((item) => {
    const row = document.createElement("div");
    row.className = "slide-row";
    const d = new Date(item.date);
    const dd = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    row.innerHTML = `
      <div class="meta"><b>${escapeHtml(item.name)}</b><small>${item.data.slides.length} slides · ${dd}</small></div>
      <div class="acts">
        <button class="icon-btn" data-act="load" title="Abrir">↺</button>
        <button class="icon-btn" data-act="del" title="Excluir">✕</button>
      </div>`;
    row.querySelector(".meta").onclick = () => loadSaved(item.id);
    row.querySelector('[data-act="load"]').onclick = (e) => { e.stopPropagation(); loadSaved(item.id); };
    row.querySelector('[data-act="del"]').onclick = (e) => { e.stopPropagation(); delSaved(item.id); };
    el.appendChild(row);
  });
}
// Sincroniza os controles do topo (formato / @) com o estado
function syncControls() {
  document.querySelectorAll("#format-seg button").forEach((b) =>
    b.classList.toggle("active", b.dataset.format === state.format));
  const hi = document.getElementById("handle-input");
  if (hi) hi.value = state.handle;
}

/* ---------- Download ---------- */
function slugHandle() {
  return (state.handle || "carrossel").replace(/[@\s]/g, "") || "carrossel";
}
function downloadCurrent() {
  render();
  canvas.toBlob((blob) => {
    triggerDownload(blob, `${slugHandle()}-slide-${state.current + 1}.png`);
    toast("Slide baixado ✓");
  }, "image/png");
}
async function downloadAll() {
  const keep = state.current;
  suppressSave = true;
  toast("Gerando imagens…");
  for (let i = 0; i < state.slides.length; i++) {
    state.current = i;
    render();
    await new Promise((res) => {
      canvas.toBlob((blob) => {
        triggerDownload(blob, `${slugHandle()}-slide-${i + 1}.png`);
        setTimeout(res, 350); // espaça os downloads pro navegador não bloquear
      }, "image/png");
    });
  }
  state.current = keep;
  suppressSave = false;
  buildSlideList(); render();
  toast(`${state.slides.length} slides baixados ✓`);
}
function triggerDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ============================================================
   Wiring inicial
   ============================================================ */
document.getElementById("btn-add-slide").onclick = addSlide;
document.getElementById("btn-download").onclick = downloadCurrent;
document.getElementById("btn-download-all").onclick = downloadAll;
document.getElementById("btn-save-current").onclick = saveCurrent;
document.getElementById("btn-new").onclick = newCarousel;
document.getElementById("btn-prev").onclick = () => selectSlide((state.current - 1 + state.slides.length) % state.slides.length);
document.getElementById("btn-next").onclick = () => selectSlide((state.current + 1) % state.slides.length);

document.querySelectorAll("#format-seg button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll("#format-seg button").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    state.format = b.dataset.format;
    render();
  };
});

const handleInput = document.getElementById("handle-input");
handleInput.value = state.handle;
handleInput.oninput = () => {
  state.handle = handleInput.value.trim() || "@seuperfil";
  render();
};

// Espera as fontes carregarem antes de desenhar (canvas precisa delas)
function boot() {
  loadDraft();          // recupera o último trabalho, se houver
  syncControls();
  buildThemes();
  buildSaved();
  buildSlideList();
  buildEditor();
  render();
}
if (document.fonts && document.fonts.ready) {
  boot(); // desenha já com fallback
  document.fonts.ready.then(() => render()); // redesenha com as fontes certas
  // reforço: quando as fontes específicas carregarem
  Promise.all([
    document.fonts.load('600 100px "Playfair Display"'),
    document.fonts.load('600 100px "Cormorant Garamond"'),
    document.fonts.load('600 100px "Poppins"'),
    document.fonts.load('400 40px "DM Sans"'),
  ]).then(() => render()).catch(() => {});
} else {
  boot();
}
