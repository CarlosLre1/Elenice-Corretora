/* ═══════════════════════════════════════
   ELENICE IMÓVEIS — CORE DATA LAYER
   Shared across all pages
═══════════════════════════════════════ */

const DB = {
  KEY_IMOVEIS:   'ei_imoveis',
  KEY_LEADS:     'ei_leads',
  KEY_CONFIG:    'ei_config',
  KEY_FAVS:      'ei_favs',
  KEY_BANNERS:   'ei_banners',

  get imoveis()  { return JSON.parse(localStorage.getItem(this.KEY_IMOVEIS)  || '[]'); },
  get leads()    { return JSON.parse(localStorage.getItem(this.KEY_LEADS)    || '[]'); },
  get favs()     { return JSON.parse(localStorage.getItem(this.KEY_FAVS)     || '[]'); },
  get banners()  { return JSON.parse(localStorage.getItem(this.KEY_BANNERS)  || JSON.stringify(DEFAULT_BANNERS)); },
  get config()   {
    const def = DEFAULT_CONFIG;
    const saved = JSON.parse(localStorage.getItem(this.KEY_CONFIG) || '{}');
    return { ...def, ...saved };
  },

  saveImoveis(l)  { localStorage.setItem(this.KEY_IMOVEIS,  JSON.stringify(l)); },
  saveLeads(l)    { localStorage.setItem(this.KEY_LEADS,    JSON.stringify(l)); },
  saveFavs(l)     { localStorage.setItem(this.KEY_FAVS,     JSON.stringify(l)); },
  saveBanners(l)  { localStorage.setItem(this.KEY_BANNERS,  JSON.stringify(l)); },
  saveConfig(c)   { localStorage.setItem(this.KEY_CONFIG,   JSON.stringify(c)); },

  addLead(lead) {
    const l = this.leads;
    l.unshift({ ...lead, id: Date.now().toString(), data: new Date().toLocaleString('pt-BR'), lido: false });
    this.saveLeads(l);
  },

  toggleFav(id) {
    let f = this.favs;
    if (f.includes(id)) f = f.filter(x => x !== id);
    else f.push(id);
    this.saveFavs(f);
    return f.includes(id);
  },

  isFav(id) { return this.favs.includes(id); },

  getImovel(id) { return this.imoveis.find(i => i.id === id); },

  searchImoveis(filtros = {}) {
    let lista = this.imoveis.filter(i => i.status === 'disponivel' || !i.status);
    const { q, tipo, finalidade, precoMin, precoMax, quartos, banheiros, vagas, destaque, ordem } = filtros;

    if (q) {
      const t = q.toLowerCase();
      lista = lista.filter(i =>
        (i.titulo||'').toLowerCase().includes(t) ||
        (i.local||'').toLowerCase().includes(t) ||
        (i.bairro||'').toLowerCase().includes(t) ||
        (i.cidade||'').toLowerCase().includes(t) ||
        (i.desc||'').toLowerCase().includes(t)
      );
    }
    if (tipo && tipo !== 'todos')       lista = lista.filter(i => i.subtipo === tipo);
    if (finalidade && finalidade !== 'todos') lista = lista.filter(i => i.finalidade === finalidade);
    if (destaque === true)              lista = lista.filter(i => i.destaque);
    if (quartos && quartos !== 'todos') lista = lista.filter(i => parseInt(i.qtdQuartos) >= parseInt(quartos));
    if (banheiros && banheiros !== 'todos') lista = lista.filter(i => parseInt(i.banheiros) >= parseInt(banheiros));
    if (vagas && vagas !== 'todos')     lista = lista.filter(i => parseInt(i.qtdVagas) >= parseInt(vagas));

    if (precoMin || precoMax) {
      lista = lista.filter(i => {
        const v = parseFloat((i.preco||'0').replace(/[^\d,]/g,'').replace(',','.'));
        if (precoMin && v < parseFloat(precoMin)) return false;
        if (precoMax && v > parseFloat(precoMax)) return false;
        return true;
      });
    }

    if (ordem === 'menor-preco') lista.sort((a,b) => numPreco(a) - numPreco(b));
    else if (ordem === 'maior-preco') lista.sort((a,b) => numPreco(b) - numPreco(a));
    else lista.sort((a,b) => parseInt(b.id||0) - parseInt(a.id||0)); // mais recentes

    return lista;
  }
};

function numPreco(im) {
  return parseFloat((im.preco||'0').replace(/[^\d,]/g,'').replace(',','.')) || 0;
}

const DEFAULT_CONFIG = {
  nome:        'Elenice Imóveis',
  nomeCorretor:'Elenice',
  creci:       'CRECI-SC 12345',
  tel:         '(47) 9 9999-0000',
  wpp:         '5547999990000',
  email:       'elenice@eleniceimoveis.com.br',
  endereco:    'Balneário Camboriú, SC',
  instagram:   'https://instagram.com/',
  facebook:    'https://facebook.com/',
  sobre:       'Sou a Elenice, corretora de imóveis independente apaixonada pelo que faço. Meu trabalho vai além de mostrar um imóvel — é entender o que você sonha e encontrar exatamente o lugar certo para você.',
  sobreCompleto: 'Com mais de 10 anos de experiência no mercado imobiliário de Santa Catarina, construí minha carreira com base na transparência, no atendimento personalizado e no compromisso com cada cliente. Cada negociação é única, e é isso que me motiva todos os dias.\n\nEspecializada em imóveis residenciais de alto padrão e imóveis comerciais na região de Balneário Camboriú e Grande Florianópolis, ofereço assessoria completa do início ao fim: desde a busca pelo imóvel ideal até a assinatura do contrato.',
  anos:        '10+',
  imoveis:     '150+',
  satisfacao:  '98%'
};

const DEFAULT_BANNERS = [
  { id: '1', titulo: 'Encontre o imóvel dos seus sonhos', subtitulo: 'Atendimento exclusivo e personalizado para você', img: '', ativo: true }
];

// Utilitários globais
function fmtPreco(v) {
  if (!v || v === 'Consulte') return 'Consulte';
  return v;
}

function wppLink(config, msg) {
  return `https://wa.me/${config.wpp}?text=${encodeURIComponent(msg)}`;
}

function slugify(str) {
  return (str||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
}

function toast(msg, tipo='ok') {
  const el = document.getElementById('toast') || (() => {
    const t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = 'position:fixed;bottom:2rem;right:2rem;z-index:9999;padding:.8rem 1.5rem;font-family:var(--sans);font-size:.82rem;font-weight:500;opacity:0;transform:translateY(10px);transition:all .3s;pointer-events:none;';
    document.body.appendChild(t);
    return t;
  })();
  el.textContent = msg;
  el.style.background = tipo === 'ok' ? 'var(--gold)' : '#e74c3c';
  el.style.color = tipo === 'ok' ? 'var(--dark)' : '#fff';
  el.style.opacity = '1'; el.style.transform = 'translateY(0)';
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.opacity='0'; el.style.transform='translateY(10px)'; }, 3000);
}

function formatarData(str) {
  return str || '';
}

// Injetar nav e footer em qualquer página
function injetarNav(paginaAtiva) {
  const cfg = DB.config;
  const favs = DB.favs.length;
  const nav = document.getElementById('nav-global');
  if (!nav) return;
  nav.innerHTML = `
    <a class="logo" href="index.html">${cfg.nome.split(' ')[0]}<span> ${cfg.nome.split(' ').slice(1).join(' ')}</span></a>
    <button class="nav-mobile-btn" onclick="toggleMobileMenu()" aria-label="Menu">☰</button>
    <ul class="nav-links" id="nav-links">
      <li><a href="index.html" class="${paginaAtiva==='home'?'ativa':''}">Início</a></li>
      <li><a href="imoveis.html" class="${paginaAtiva==='imoveis'?'ativa':''}">Imóveis</a></li>
      <li><a href="sobre.html" class="${paginaAtiva==='sobre'?'ativa':''}">Sobre</a></li>
      <li><a href="contato.html" class="${paginaAtiva==='contato'?'ativa':''}">Contato</a></li>
      <li><a href="favoritos.html" class="nav-fav ${paginaAtiva==='favs'?'ativa':''}" id="nav-fav-count">♡ Favoritos${favs>0?` <span class="fav-badge">${favs}</span>`:''}</a></li>
    </ul>`;
}

function injetarFooter() {
  const cfg = DB.config;
  const el = document.getElementById('footer-global');
  if (!el) return;
  el.innerHTML = `
    <div class="footer-grid">
      <div>
        <div class="footer-logo">${cfg.nome.split(' ')[0]}<span> ${cfg.nome.split(' ').slice(1).join(' ')}</span></div>
        <p class="footer-desc">${cfg.sobre}</p>
        <div class="footer-socials">
          <a href="${cfg.instagram}" target="_blank" title="Instagram">Ig</a>
          <a href="${cfg.facebook}" target="_blank" title="Facebook">Fb</a>
          <a href="https://wa.me/${cfg.wpp}" target="_blank" title="WhatsApp">Wpp</a>
        </div>
      </div>
      <div>
        <div class="footer-col-title">Navegação</div>
        <ul class="footer-links">
          <li><a href="index.html">Início</a></li>
          <li><a href="imoveis.html">Imóveis</a></li>
          <li><a href="sobre.html">Sobre</a></li>
          <li><a href="contato.html">Contato</a></li>
          <li><a href="favoritos.html">Favoritos</a></li>
        </ul>
      </div>
      <div>
        <div class="footer-col-title">Imóveis</div>
        <ul class="footer-links">
          <li><a href="imoveis.html?finalidade=Venda">À Venda</a></li>
          <li><a href="imoveis.html?finalidade=Locação">Para Alugar</a></li>
          <li><a href="imoveis.html?destaque=1">Em Destaque</a></li>
          <li><a href="imoveis.html?tipo=Residencial">Residencial</a></li>
          <li><a href="imoveis.html?tipo=Comercial">Comercial</a></li>
        </ul>
      </div>
      <div>
        <div class="footer-col-title">Contato</div>
        <div class="footer-contato-item">📞 <a href="tel:${cfg.tel}">${cfg.tel}</a></div>
        <div class="footer-contato-item">✉️ <a href="mailto:${cfg.email}">${cfg.email}</a></div>
        <div class="footer-contato-item">📍 ${cfg.endereco}</div>
        <div class="footer-contato-item" style="margin-top:.5rem;font-size:.75rem;color:var(--muted)">${cfg.creci}</div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} ${cfg.nome} · Todos os direitos reservados</span>
      <a href="admin.html" style="color:var(--muted);font-size:.7rem;opacity:.5">Admin</a>
    </div>`;
}

function toggleMobileMenu() {
  document.getElementById('nav-links')?.classList.toggle('aberto');
}

// Card de imóvel reutilizável
function cardImovel(im, opts = {}) {
  const cfg = DB.config;
  const capa = (im.fotos && im.fotos[0]) || '';
  const isFav = DB.isFav(im.id);
  const info = [im.qtdQuartos ? im.qtdQuartos + ' qtos' : '', im.area || '', im.qtdVagas ? im.qtdVagas + ' vaga' + (im.qtdVagas > 1 ? 's' : '') : ''].filter(Boolean).join(' · ');
  return `
    <div class="card-imovel ${im.destaque ? 'destaque' : ''}" data-id="${im.id}">
      <div class="card-foto-wrap" onclick="window.location.href='imovel.html?id=${im.id}'">
        ${capa ? `<img src="${capa}" alt="${im.titulo}" loading="lazy">` : `<div class="card-sem-foto">🏠</div>`}
        ${im.destaque ? '<div class="card-badge-destaque">Destaque</div>' : ''}
        ${im.status === 'vendido' ? '<div class="card-badge-status vendido">Vendido</div>' : ''}
        ${im.status === 'alugado' ? '<div class="card-badge-status alugado">Alugado</div>' : ''}
        <div class="card-badge-tipo">${im.subtipo || im.tipo || ''}</div>
        <button class="card-fav-btn ${isFav ? 'ativo' : ''}" onclick="event.stopPropagation(); toggleFavCard(this, '${im.id}')" title="Favoritar">♡</button>
      </div>
      <div class="card-body" onclick="window.location.href='imovel.html?id=${im.id}'">
        <div class="card-finalidade">${im.finalidade || ''}</div>
        <div class="card-titulo">${im.titulo}</div>
        <div class="card-local">📍 ${im.cidade || im.local || ''} ${im.bairro ? '· ' + im.bairro : ''}</div>
        ${info ? `<div class="card-specs">${info}</div>` : ''}
        <div class="card-preco">${im.preco || 'Consulte'}</div>
      </div>
      <div class="card-footer">
        <a href="imovel.html?id=${im.id}" class="card-btn-ver">Ver imóvel →</a>
        <a href="${wppLink(cfg, `Olá ${cfg.nomeCorretor}! Vi o imóvel "${im.titulo}" no site e tenho interesse.`)}" target="_blank" class="card-btn-wpp" title="WhatsApp">💬</a>
      </div>
    </div>`;
}

function toggleFavCard(btn, id) {
  const isNow = DB.toggleFav(id);
  btn.classList.toggle('ativo', isNow);
  btn.title = isNow ? 'Remover dos favoritos' : 'Favoritar';
  toast(isNow ? '❤️ Adicionado aos favoritos!' : 'Removido dos favoritos');
  // atualiza contador nav
  const badge = document.getElementById('nav-fav-count');
  const n = DB.favs.length;
  if (badge) badge.innerHTML = `♡ Favoritos${n > 0 ? ` <span class="fav-badge">${n}</span>` : ''}`;
}
