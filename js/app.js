/* Divas Clinic · amostra demonstrativa
   "Backend" simulado no navegador: auth, db, agenda, notify + UI compartilhada.
   Nada é enviado para servidor algum: tudo fica no localStorage. */
(function () {
  'use strict';
  var PFX = 'divas_';
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(PFX + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(PFX + k); } catch (e) {} }
  };
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page.indexOf('.html') < 0) page = 'index.html';
  var params = new URLSearchParams(location.search);
  if (params.get('shot')) document.documentElement.classList.add('shot');

  /* ---------------- AUTH ---------------- */
  var auth = {
    user: function () { return store.get('user', null); },
    login: function (u) { store.set('user', u); },
    logout: function () { store.del('user'); location.href = 'login.html'; },
    guard: function () {
      if (page === 'login.html') return true;
      if (params.get('demo') === '1' && !auth.user()) {
        auth.login({ nome: 'Hayslan', email: 'demo@exemplo.com', perfil: 'empresaria', desde: Date.now() });
      }
      if (!auth.user()) { location.replace('login.html?next=' + encodeURIComponent(page + location.search)); return false; }
      return true;
    }
  };
  var allowed = auth.guard();
  if (!allowed) { document.documentElement.style.visibility = 'hidden'; }

  /* ---------------- DB (dados fictícios) ---------------- */
  var unidades = {
    pn: { id: 'pn', nome: 'Ponta Negra', curto: 'Ponta Negra', endereco: 'Av. do Turismo, 1.250 · Sala 08', bairro: 'Ponta Negra · Manaus/AM',
      horario: 'Seg a sex 9h–20h · Sáb 8h–17h', semana: [9, 20], sabado: [8, 17], nota: '5,0', avaliacoes: 193, tel: '(92) 98000-0101',
      ambiente: 'Casa ampla com vista para o pôr do sol, 5 salas de ritual e lounge de chá.' },
    vl: { id: 'vl', nome: 'Vieiralves', curto: 'Vieiralves', endereco: 'Rua Rio Içá, 380 · Térreo', bairro: 'Nossa Sra. das Graças · Manaus/AM',
      horario: 'Seg a sex 8h–19h · Sáb 8h–14h', semana: [8, 19], sabado: [8, 14], nota: '5,0', avaliacoes: 106, tel: '(92) 98000-0202',
      ambiente: 'Endereço intimista no coração do Vieiralves, 3 salas e cabine de pedras quentes.' }
  };

  var profissionais = [
    { id: 'livia', nome: 'Dra. Lívia Andrade', cargo: 'Biomédica esteta', u: 'pn', cats: ['facial', 'corporal'], bio: 'Especialista em pele madura e protocolos de viço. 11 anos de estética avançada.', tom: '#C98B8B' },
    { id: 'camila', nome: 'Camila Rocha', cargo: 'Massoterapeuta', u: 'pn', cats: ['spa', 'ritual', 'noiva'], bio: 'Formada em terapias orientais, cuida dos rituais com pedras quentes e óleos mornos.', tom: '#B8925A' },
    { id: 'juliana', nome: 'Juliana Moraes', cargo: 'Esteticista corporal', u: 'pn', cats: ['corporal', 'spa', 'noiva'], bio: 'Drenagem e modelagem com mãos leves. A preferida das noivas da Ponta Negra.', tom: '#8E5A64' },
    { id: 'renata', nome: 'Dra. Renata Figueiredo', cargo: 'Biomédica esteta', u: 'vl', cats: ['facial', 'corporal', 'noiva'], bio: 'Microagulhamento, peelings e tecnologias corporais com olhar delicado.', tom: '#C98B8B' },
    { id: 'bianca', nome: 'Bianca Lopes', cargo: 'Massoterapeuta', u: 'vl', cats: ['spa', 'ritual'], bio: 'Massagens profundas e relaxantes. Conduz o Ritual Pedras & Ouro.', tom: '#B8925A' },
    { id: 'paula', nome: 'Paula Nascimento', cargo: 'Esteticista facial', u: 'vl', cats: ['facial', 'spa', 'ritual', 'noiva'], bio: 'Limpezas de pele impecáveis e máscaras de rosas para o pré-evento.', tom: '#8E5A64' }
  ];

  var servicos = [
    { id: 'limpeza', nome: 'Limpeza de Pele + Peeling Diamante', cat: 'facial', dur: 90, preco: 220, img: 'facial.webp', desc: 'Higienização profunda, extração cuidadosa e polimento com ponteira de diamante.' },
    { id: 'microagulhamento', nome: 'Microagulhamento', cat: 'facial', dur: 60, preco: 390, img: 'mascara-facial.webp', desc: 'Estímulo de colágeno para textura, poros e marcas, com anestésico tópico.' },
    { id: 'peeling', nome: 'Peeling Químico', cat: 'facial', dur: 45, preco: 280, img: 'facial.webp', desc: 'Renovação controlada da pele para manchas e luminosidade.' },
    { id: 'drenagem-facial', nome: 'Drenagem Linfática Facial', cat: 'facial', dur: 40, preco: 150, img: 'mascara-facial.webp', desc: 'Desincha, define o contorno e devolve o frescor ao rosto.' },
    { id: 'drenagem', nome: 'Drenagem Linfática', cat: 'corporal', dur: 60, preco: 160, img: 'massagem-costas.webp', desc: 'Movimentos ritmados que aliviam a retenção e a sensação de peso.' },
    { id: 'drenomodelagem', nome: 'Drenomodelagem', cat: 'corporal', dur: 60, preco: 180, img: 'massagem-costas.webp', desc: 'Drenagem com manobras modeladoras para cintura e quadril.' },
    { id: 'enzimas', nome: 'Enzimas para Gordura Localizada', cat: 'corporal', dur: 30, preco: 250, img: 'tulipas-toalhas.webp', desc: 'Aplicação de enzimas em pontos estratégicos, com avaliação prévia.' },
    { id: 'radiofrequencia', nome: 'Radiofrequência', cat: 'corporal', dur: 50, preco: 210, img: 'tulipas-toalhas.webp', desc: 'Calor profundo para firmeza da pele, rosto ou corpo.' },
    { id: 'ultrassom', nome: 'Ultrassom Estético', cat: 'corporal', dur: 40, preco: 190, img: 'toalhas-enroladas.webp', desc: 'Ondas que ajudam na redução de medidas e na celulite.' },
    { id: 'carboxi', nome: 'Carboxiterapia', cat: 'corporal', dur: 30, preco: 230, img: 'toalhas-enroladas.webp', desc: 'Melhora da circulação local para celulite, estrias e olheiras.' },
    { id: 'pedras', nome: 'Massagem com Pedras Quentes', cat: 'spa', dur: 75, preco: 240, img: 'pedras-costas.webp', desc: 'Pedras de basalto aquecidas deslizam com óleo morno e soltam cada tensão.' },
    { id: 'relaxante', nome: 'Massagem Relaxante', cat: 'spa', dur: 60, preco: 170, img: 'massagem.webp', desc: 'Pressão suave a média, aromaterapia de lavanda e silêncio absoluto.' },
    { id: 'escalda', nome: 'Escalda-pés de Pétalas', cat: 'spa', dur: 30, preco: 90, img: 'banho-flores.webp', desc: 'Água morna com sais, pétalas de rosas e massagem nos pés.' },
    { id: 'ritual-rose', nome: 'Ritual Rosé', cat: 'ritual', dur: 180, preco: 590, img: 'banho-flores.webp', desc: 'Escalda-pés de pétalas, esfoliação, pedras quentes e máscara de rosas.' },
    { id: 'ritual-ouro', nome: 'Ritual Pedras & Ouro', cat: 'ritual', dur: 150, preco: 520, img: 'hero-pedras.webp', desc: 'Pedras quentes, óleo com partículas douradas e drenagem facial.' },
    { id: 'dia-de-diva', nome: 'Dia de Diva', cat: 'ritual', dur: 300, preco: 890, img: 'velas.webp', desc: 'Cinco horas de cuidado com almoço leve, chá e todos os rituais da casa.' },
    { id: 'ritual-duas', nome: 'Ritual a Duas', cat: 'ritual', dur: 150, preco: 1050, img: 'toalhas-enroladas.webp', desc: 'Sala dupla para mãe e filha ou amigas. Valor para as duas.' },
    { id: 'noiva-essencial', nome: 'Dia da Noiva · Essencial', cat: 'noiva', dur: 240, preco: 1290, img: 'noiva-maquiagem.webp', desc: 'Ritual relaxante, limpeza de pele express, café da manhã e preparação.' },
    { id: 'noiva-divas', nome: 'Dia da Noiva · Divas', cat: 'noiva', dur: 360, preco: 2190, img: 'noiva-buque.webp', desc: 'O dia inteiro: pedras quentes, máscara de rosas, espumante e making of.' },
    { id: 'noiva-madrinhas', nome: 'Noiva & Madrinhas', cat: 'noiva', dur: 360, preco: 3490, img: 'peonias.webp', desc: 'A noiva e até 4 madrinhas ou mãe, com lounge exclusivo.' }
  ];
  var catNomes = { facial: 'Facial', corporal: 'Corporal', spa: 'Massagem & Spa', ritual: 'Rituais de spa', noiva: 'Dia da Noiva' };

  var depoimentos = [
    { nome: 'Ana Beatriz S.', u: 'pn', txt: 'Saí do Ritual Rosé flutuando. O cheiro das pétalas, o chá depois... parece outro mundo dentro de Manaus.' },
    { nome: 'Larissa M.', u: 'vl', txt: 'A Paula fez minha limpeza de pele antes do casamento da minha irmã. Pele de vidro, sem nenhuma marca.' },
    { nome: 'Fernanda C.', u: 'pn', txt: 'Fiz o Dia da Noiva com minhas madrinhas. Atendimento impecável, cada detalhe pensado.' },
    { nome: 'Patrícia R.', u: 'vl', txt: 'As pedras quentes da Bianca são outro nível. Durmo melhor a semana inteira.' },
    { nome: 'Juliana T.', u: 'pn', txt: 'Ganhei um vale-presente do meu marido e virei cliente fiel. Recepção linda, tudo cheiroso.' },
    { nome: 'Mariana A.', u: 'vl', txt: 'Microagulhamento com a Dra. Renata mudou a textura da minha pele. Profissional e acolhedora.' }
  ];

  var clientesFicticias = ['Ana Paula R.', 'Bruna Castro', 'Carla Menezes', 'Débora Lins', 'Elaine Souza', 'Gabriela Prado', 'Helena Vasconcelos', 'Isabela Torres',
    'Jéssica Amaral', 'Karen Oliveira', 'Letícia Farias', 'Manuela Reis', 'Natália Braga', 'Priscila Gomes', 'Raquel Monteiro', 'Sabrina Costa', 'Tatiane Rocha', 'Vanessa Lima'];

  function seedAgendamentos() {
    var ags = store.get('ags', null);
    if (ags) return ags;
    var d = new Date(); d.setDate(d.getDate() + 4); while (d.getDay() === 0) d.setDate(d.getDate() + 1);
    var d2 = new Date(); d2.setDate(d2.getDate() - 23); while (d2.getDay() === 0) d2.setDate(d2.getDate() - 1);
    var d3 = new Date(); d3.setDate(d3.getDate() - 51); while (d3.getDay() === 0) d3.setDate(d3.getDate() - 1);
    ags = [
      { id: 'A1', servico: 'pedras', pro: 'camila', u: 'pn', data: ymd(d), hora: '15:00', cliente: 'Você', status: 'confirmado', criado: Date.now() - 86400000 },
      { id: 'A2', servico: 'limpeza', pro: 'paula', u: 'vl', data: ymd(d2), hora: '10:30', cliente: 'Você', status: 'concluido', criado: Date.now() - 30 * 86400000 },
      { id: 'A3', servico: 'ritual-rose', pro: 'camila', u: 'pn', data: ymd(d3), hora: '14:00', cliente: 'Você', status: 'concluido', criado: Date.now() - 60 * 86400000 }
    ];
    store.set('ags', ags);
    return ags;
  }

  var db = {
    unidades: unidades, profissionais: profissionais, servicos: servicos, catNomes: catNomes, depoimentos: depoimentos, clientes: clientesFicticias,
    servico: function (id) { return servicos.filter(function (s) { return s.id === id; })[0]; },
    pro: function (id) { return profissionais.filter(function (p) { return p.id === id; })[0]; },
    prosDaUnidade: function (u, cat) { return profissionais.filter(function (p) { return p.u === u && (!cat || p.cats.indexOf(cat) >= 0); }); },
    agendamentos: function () { return seedAgendamentos(); },
    salvarAgendamentos: function (a) { store.set('ags', a); },
    pontos: function () { return store.get('pontos', 1240); },
    setPontos: function (p) { store.set('pontos', p); },
    extrato: function () {
      return store.get('extrato', [
        { t: 'Ritual Rosé', p: 590, d: 'há 7 semanas' },
        { t: 'Limpeza de Pele + Peeling Diamante', p: 220, d: 'há 3 semanas' },
        { t: 'Avaliação 5 estrelas no Google', p: 100, d: 'há 3 semanas' },
        { t: 'Indicação: Bruna Castro', p: 330, d: 'há 10 dias' }
      ]);
    },
    addExtrato: function (item) { var e = db.extrato(); e.unshift(item); store.set('extrato', e); },
    vales: function () { return store.get('vales', []); },
    addVale: function (v) { var a = db.vales(); a.unshift(v); store.set('vales', a); }
  };

  /* ---------------- helpers ---------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function brl(v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 0 }); }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60; return h ? (h + 'h' + (r ? pad(r) : '')) : (m + ' min'); }
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function dataLonga(s) { var d = parseYmd(s); return DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function iniciais(n) { return n.replace(/^Dra?\.\s*/, '').split(' ').map(function (x) { return x[0]; }).slice(0, 2).join(''); }

  /* ---------------- AGENDA ---------------- */
  var agenda = {
    horarios: function (uId, proId, dataStr, duracao) {
      var u = unidades[uId], d = parseYmd(dataStr), dow = d.getDay();
      if (dow === 0) return [];
      var faixa = dow === 6 ? u.sabado : u.semana;
      var out = [], now = new Date(), hoje = ymd(now) === dataStr;
      var ocupados = db.agendamentos().filter(function (a) { return a.pro === proId && a.data === dataStr; }).map(function (a) { return a.hora; });
      for (var m = faixa[0] * 60; m + Math.min(duracao || 60, 120) <= faixa[1] * 60; m += 30) {
        var hh = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
        var livre = (hash(proId + dataStr + hh) % 10) > 3 && ocupados.indexOf(hh) < 0;
        if (hoje && m <= now.getHours() * 60 + now.getMinutes() + 60) livre = false;
        out.push({ hora: hh, livre: livre });
      }
      return out;
    },
    criar: function (dados) {
      var ags = db.agendamentos();
      var ag = Object.assign({ id: 'A' + Date.now().toString(36).toUpperCase(), status: 'confirmado', criado: Date.now(), cliente: 'Você' }, dados);
      ags.push(ag); db.salvarAgendamentos(ags);
      var notifs = store.get('notifs', []);
      var s = db.servico(ag.servico), p = db.pro(ag.pro);
      notifs.unshift({ t: 'Novo agendamento · ' + unidades[ag.u].nome, d: s.nome + ' com ' + p.nome.replace(/^Dra?\.\s*/, '') + ' · ' + dataLonga(ag.data) + ' às ' + ag.hora, quando: 'agora' });
      store.set('notifs', notifs.slice(0, 6));
      return ag;
    },
    inicioFim: function (ag) {
      var s = db.servico(ag.servico), d = parseYmd(ag.data), hm = ag.hora.split(':');
      var ini = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +hm[0], +hm[1]);
      var fim = new Date(ini.getTime() + s.dur * 60000);
      return [ini, fim];
    },
    stamp: function (dt) { return dt.getFullYear() + pad(dt.getMonth() + 1) + pad(dt.getDate()) + 'T' + pad(dt.getHours()) + pad(dt.getMinutes()) + '00'; },
    gcalUrl: function (ag) {
      var s = db.servico(ag.servico), p = db.pro(ag.pro), u = unidades[ag.u], f = agenda.inicioFim(ag);
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
        '&text=' + encodeURIComponent(s.nome + ' · Divas Clinic') +
        '&dates=' + agenda.stamp(f[0]) + '/' + agenda.stamp(f[1]) +
        '&details=' + encodeURIComponent('Com ' + p.nome + ' (unidade ' + u.nome + '). Chegue 15 minutos antes para o chá de boas-vindas. Agendamento demonstrativo.') +
        '&location=' + encodeURIComponent('Divas Clinic ' + u.nome + ', ' + u.endereco + ', ' + u.bairro) +
        '&ctz=America/Manaus';
    },
    baixarIcs: function (ag) {
      var s = db.servico(ag.servico), p = db.pro(ag.pro), u = unidades[ag.u], f = agenda.inicioFim(ag);
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Divas Clinic//Amostra//PT-BR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
        'UID:' + ag.id + '@divas-demo', 'DTSTAMP:' + agenda.stamp(new Date()), 'DTSTART;TZID=America/Manaus:' + agenda.stamp(f[0]),
        'DTEND;TZID=America/Manaus:' + agenda.stamp(f[1]), 'SUMMARY:' + s.nome + ' · Divas Clinic',
        'DESCRIPTION:Com ' + p.nome + '. Chegue 15 minutos antes. Agendamento demonstrativo.',
        'LOCATION:Divas Clinic ' + u.nome + '\\, ' + u.endereco.replace(/,/g, '\\,'),
        'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Seu momento Divas começa em 2 horas', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'divas-clinic-' + ag.data + '.ics';
      document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
      notify('Arquivo .ics baixado. Abra para salvar na sua agenda.');
    }
  };

  /* ---------------- NOTIFY ---------------- */
  function notify(msg, tipo) {
    var wrap = document.querySelector('.toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; document.body.appendChild(wrap); }
    var t = document.createElement('div');
    t.className = 'toast ' + (tipo || '');
    t.innerHTML = '<span class="toast-dot"></span><span>' + esc(msg) + '</span>';
    wrap.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('on'); });
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 600); }, 3800);
  }

  /* ---------------- UNIDADE ---------------- */
  var unidade = {
    atual: function () { var u = store.get('unidade', 'pn'); return unidades[u] ? u : 'pn'; },
    set: function (u) {
      store.set('unidade', u);
      unidade.aplicar();
      document.dispatchEvent(new CustomEvent('unidade', { detail: u }));
    },
    aplicar: function () {
      var u = unidades[unidade.atual()];
      document.documentElement.setAttribute('data-unidade', u.id);
      document.querySelectorAll('[data-u]').forEach(function (el) {
        var k = el.getAttribute('data-u'); if (u[k] != null) el.textContent = u[k];
      });
      document.querySelectorAll('.unit-switch button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.unit === u.id ? 'true' : 'false'); });
    }
  };

  if (params.get('u') && unidades[params.get('u')]) store.set('unidade', params.get('u'));

  /* ---------------- ICONS ---------------- */
  var I = {
    pin: '<svg viewBox="0 0 24 24" class="ic"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    star: '<svg viewBox="0 0 24 24" class="ic ic-fill"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" class="ic"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" class="ic"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" class="ic"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chat: '<svg viewBox="0 0 24 24" class="ic"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/><path d="M8.5 10.5c.5 2 2 3.5 4 4l1.2-1.2 2 .8c-.3 1.2-1.3 1.9-2.5 1.9-3.3 0-6-2.7-6-6 0-1.2.7-2.2 1.9-2.5l.8 2Z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" class="ic"><rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13M12 8S10.5 3 8 4s0 4 4 4Zm0 0s1.5-5 4-4 0 4-4 4Z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" class="ic"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" class="ic"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" class="ic"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/></svg>',
    check: '<svg viewBox="0 0 24 24" class="ic"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 8h16M4 16h16"/></svg>',
    send: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 12 20 4l-6 16-3-7-7-1Z"/></svg>'
  };

  /* ---------------- UI ---------------- */
  var NAV = [
    ['index.html', 'Início'], ['servicos.html', 'Serviços'], ['pacotes.html', 'Rituais & Noivas'], ['vale-presente.html', 'Vale-presente'],
    ['sobre.html', 'A casa & equipe'], ['contato.html', 'Contato']
  ];

  function headerHtml() {
    var links = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (page === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('');
    return '' +
      '<div class="unitbar"><div class="wrap unitbar-in">' +
        '<div class="unit-switch" role="group" aria-label="Escolha a unidade">' +
          '<span class="unit-label">Unidade</span>' +
          '<button type="button" data-unit="pn">Ponta Negra</button><button type="button" data-unit="vl">Vieiralves</button><i class="unit-pill"></i>' +
        '</div>' +
        '<div class="unit-info">' + I.pin + '<span data-u="endereco"></span><span class="sep">·</span>' + I.clock + '<span data-u="horario"></span></div>' +
        '<div class="unit-rate">' + I.star + '<b data-u="nota"></b><span><span data-u="avaliacoes"></span> avaliações no Google</span></div>' +
      '</div></div>' +
      '<div class="nav"><div class="wrap nav-in">' +
        '<a class="brand" href="index.html" aria-label="Divas Clinic, início"><img src="img/logo.png" alt="Divas Clinic" width="900" height="366"></a>' +
        '<nav class="links" aria-label="Principal">' + links + '</nav>' +
        '<div class="nav-actions">' +
          '<a class="icon-btn" href="painel.html" title="Meu painel"' + (page === 'painel.html' ? ' aria-current="page"' : '') + '>' + I.user + '<span class="sr">Meu painel</span></a>' +
          '<button class="icon-btn" type="button" data-logout title="Sair">' + I.out + '<span class="sr">Sair</span></button>' +
          '<a class="btn btn-sm" href="agenda.html">Agendar</a>' +
          '<button class="icon-btn burger" type="button" aria-label="Abrir menu" aria-expanded="false">' + I.menu + '</button>' +
        '</div>' +
      '</div></div>' +
      '<div class="mmenu" aria-hidden="true"><div class="mmenu-in">' +
        '<button class="icon-btn mclose" type="button" aria-label="Fechar menu">' + I.close + '</button>' +
        '<img class="mlogo" src="img/logo-claro.png" alt="Divas Clinic">' +
        '<nav>' + NAV.concat([['agenda.html', 'Agendar'], ['painel.html', 'Meu painel']]).map(function (n, i) { return '<a style="--i:' + i + '" href="' + n[0] + '">' + n[1] + '</a>'; }).join('') + '</nav>' +
        '<button type="button" class="mout" data-logout>' + I.out + ' Sair</button>' +
      '</div></div>';
  }

  function footerHtml() {
    return '' +
      '<div class="wrap">' +
        '<div class="foot-top">' +
          '<div class="foot-brand"><img src="img/logo-claro.png" alt="Divas Clinic" width="900" height="366"><p>Spa de luxo feminino em Manaus. Estética, massagens e rituais para desacelerar.</p></div>' +
          '<div><h4>Ponta Negra</h4><p>' + unidades.pn.endereco + '<br>' + unidades.pn.bairro + '<br>' + unidades.pn.horario + '</p></div>' +
          '<div><h4>Vieiralves</h4><p>' + unidades.vl.endereco + '<br>' + unidades.vl.bairro + '<br>' + unidades.vl.horario + '</p></div>' +
          '<div><h4>Navegar</h4><p class="foot-links">' + NAV.concat([['agenda.html', 'Agendar'], ['painel.html', 'Meu painel']]).map(function (n) { return '<a href="' + n[0] + '">' + n[1] + '</a>'; }).join('') + '</p></div>' +
        '</div>' +
        '<div class="foot-bottom"><span>© ' + new Date().getFullYear() + ' Divas Clinic</span><span>Site demonstrativo · dados fictícios</span></div>' +
      '</div>';
  }

  /* Modal genérico */
  function modal(html, cls) {
    var m = document.createElement('div');
    m.className = 'modal ' + (cls || '');
    m.innerHTML = '<div class="modal-bg" data-close></div><div class="modal-card" role="dialog" aria-modal="true"><button class="icon-btn modal-x" type="button" data-close aria-label="Fechar">' + I.close + '</button>' + html + '</div>';
    document.body.appendChild(m);
    document.body.classList.add('noscroll');
    requestAnimationFrame(function () { m.classList.add('on'); });
    function close() { m.classList.remove('on'); document.body.classList.remove('noscroll'); setTimeout(function () { m.remove(); }, 500); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    return { el: m, close: close };
  }

  /* Conversa simulada (WhatsApp de mentira) */
  function chatSimulado() {
    var u = unidades[unidade.atual()];
    var m = modal(
      '<div class="chat-head"><img src="img/favicon.png" alt=""><div><b>Divas Clinic · ' + u.nome + '</b><small>Conversa simulada · nenhuma mensagem é enviada</small></div></div>' +
      '<div class="chat-body">' +
        '<div class="bubble in">Olá! Que alegria ter você por aqui ✨ Sou a Duda, da recepção da unidade ' + u.nome + '.</div>' +
        '<div class="bubble in">Posso ajudar com rituais, horários ou o Dia da Noiva. Se preferir, já pode agendar direto pelo site.</div>' +
      '</div>' +
      '<form class="chat-form"><input type="text" placeholder="Escreva sua mensagem…" aria-label="Mensagem"><button class="icon-btn" aria-label="Enviar">' + I.send + '</button></form>' +
      '<div class="chat-quick"><a href="agenda.html" class="chip">Agendar agora</a><a href="pacotes.html" class="chip">Ver rituais</a><a href="vale-presente.html" class="chip">Vale-presente</a></div>',
      'modal-chat');
    var body = m.el.querySelector('.chat-body');
    m.el.querySelector('.chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = e.target.querySelector('input'); var v = inp.value.trim(); if (!v) return;
      body.insertAdjacentHTML('beforeend', '<div class="bubble out">' + esc(v) + '</div>'); inp.value = '';
      body.insertAdjacentHTML('beforeend', '<div class="bubble in typing"><i></i><i></i><i></i></div>');
      body.scrollTop = body.scrollHeight;
      setTimeout(function () {
        var t = body.querySelector('.typing'); if (t) t.remove();
        body.insertAdjacentHTML('beforeend', '<div class="bubble in">Anotado! Nesta demonstração eu não envio mensagens de verdade, mas no site real a recepção responde em poucos minutos 💗</div>');
        body.scrollTop = body.scrollHeight;
      }, 1400);
    });
  }

  function reveal() {
    var els = document.querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  function counters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var alvo = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
      var io = new IntersectionObserver(function (ents) {
        if (!ents[0].isIntersecting) return; io.disconnect();
        var t0 = performance.now();
        (function step(t) {
          var k = Math.min(1, (t - t0) / 1800); k = 1 - Math.pow(1 - k, 3);
          el.textContent = (alvo * k).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
      io.observe(el);
    });
  }

  function initUI() {
    if (!allowed) return;
    var h = document.getElementById('site-header');
    if (h) h.innerHTML = headerHtml();
    var f = document.getElementById('site-footer');
    if (f) f.innerHTML = footerHtml();

    if (h) {
      var wa = document.createElement('button');
      wa.className = 'wa-float'; wa.type = 'button'; wa.setAttribute('aria-label', 'Conversar (simulado)');
      wa.innerHTML = I.chat + '<span>Fale com a recepção</span>';
      wa.addEventListener('click', chatSimulado);
      document.body.appendChild(wa);
    }

    unidade.aplicar();
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.unit-switch button');
      if (b) { unidade.set(b.dataset.unit); notify('Unidade ' + unidades[b.dataset.unit].nome + ' selecionada'); }
      if (e.target.closest('[data-logout]')) { e.preventDefault(); auth.logout(); }
      if (e.target.closest('[data-chat]')) { e.preventDefault(); chatSimulado(); }
    });

    var burger = document.querySelector('.burger'), mm = document.querySelector('.mmenu');
    if (burger && mm) {
      burger.addEventListener('click', function () { mm.classList.add('on'); mm.setAttribute('aria-hidden', 'false'); document.body.classList.add('noscroll'); });
      mm.querySelector('.mclose').addEventListener('click', function () { mm.classList.remove('on'); mm.setAttribute('aria-hidden', 'true'); document.body.classList.remove('noscroll'); });
    }

    var nav = document.querySelector('.nav');
    var onScroll = function () { document.documentElement.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    reveal(); counters();
  }

  window.Divas = {
    auth: auth, db: db, agenda: agenda, notify: notify, unidade: unidade, modal: modal, chatSimulado: chatSimulado, reveal: reveal, icons: I,
    util: { pad: pad, ymd: ymd, parseYmd: parseYmd, brl: brl, dur: dur, dataLonga: dataLonga, esc: esc, iniciais: iniciais, hash: hash, MESES: MESES, DIAS: DIAS },
    store: store, params: params, page: page
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI); else initUI();
})();
