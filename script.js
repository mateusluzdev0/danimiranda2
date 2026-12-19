'use strict';

/* ============ CONTEÚDO EDITÁVEL ============ */
const CFG = { whats: '5522999550364', dias: [2, 3, 4, 5, 6], abre: 510, fecha: 1050, passo: 30 }; // minutos: 510 = 08h30, 1050 = 17h30

// Edite, adicione ou remova serviços. Eles aparecem na lista e no formulário.
// "de" é o valor antigo e "por" o valor atual, em reais.
const SERVICOS = [
  { nome: 'Relaxamento com hidratação', de: 110, por: 90 },
  { nome: 'Relaxamento com reconstrução', de: 150, por: 130 },
  { nome: 'Soltura de cachos', de: 130, por: 100 }
];
const reais = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');

// Avaliações reais das clientes. Preencha: { nome: 'Nome da cliente', nota: 5, texto: 'Depoimento.' }
const AVALIACOES = [
  { nome: 'Geize Lilian', nota: 5, texto: 'Atendimento maravilhoso, espaço incrível, com ar-condicionado e lindo.' },
  { nome: 'Natália Siqueira', nota: 5, texto: 'Excelente profissional, com produtos de primeira linha. E o salão tem uma localização ótima na praça de Bacaxá.' },
  { nome: 'Maria Real', nota: 5, texto: 'Muito boa!! Ótimas profissionais.' }
];
/* ============================================ */

const $ = (s) => document.querySelector(s);
const NOMES_DIA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const pad = (n) => String(n).padStart(2, '0');
const hhmm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/* menu mobile */
const burger = $('#burger'), menu = $('#menu');
const toggleMenu = (open) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => e.target.closest('a') && toggleMenu(false));
document.addEventListener('keydown', (e) => e.key === 'Escape' && toggleMenu(false));

/* serviços e formulário */
const selServ = $('#f-servico');
selServ.innerHTML = '<option value="">Selecione</option>' +
  SERVICOS.map((s) => `<option>${s.nome}</option>`).join('') +
  '<option>Ainda não sei, quero orientação</option>';

$('#srv-list').innerHTML = SERVICOS.map((s, i) =>
  `<li><h3>${s.nome}</h3><p class="preco"><s>de ${reais(s.de)}</s><b>por ${reais(s.por)}</b></p><button class="btn" type="button" data-i="${i}">Agendar</button></li>`).join('');
$('#srv-list').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  selServ.value = SERVICOS[b.dataset.i].nome;
  location.hash = '#agendar';
});

/* avaliações */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const estrelas = (n) => Array.from({ length: 5 }, (_, i) => { const on = i < n; return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${on ? 'on' : ''}"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.1l-5.9 3.3 1.3-6.5L2.5 9.4l6.6-.8z"/></svg>`; }).join('');
const lista = AVALIACOES.length ? AVALIACOES : [null, null, null];
$('#avaliacoes-lista').innerHTML = lista.map((r) => r
  ? `<article class="rev"><div class="stars" role="img" aria-label="${r.nota} de 5 estrelas">${estrelas(r.nota)}</div><p class="rev-txt">${esc(r.texto)}</p><div class="rev-by">${esc(r.nome)}</div></article>`
  : `<article class="rev"><div class="stars" role="img" aria-label="Avaliação provisória, sem nota">${estrelas(0)}</div><p class="rev-txt">[Espaço reservado para o depoimento de uma cliente.]</p><div class="rev-by">[Nome da cliente]</div><span class="tag">Conteúdo provisório</span></article>`).join('');

const rl = $('#avaliacoes-lista'), rp = $('#rev-prev'), rn = $('#rev-next');
const navRev = () => {
  rp.hidden = rn.hidden = !(rl.scrollWidth > rl.clientWidth + 2);
  rp.disabled = rl.scrollLeft <= 2;
  rn.disabled = rl.scrollLeft + rl.clientWidth >= rl.scrollWidth - 2;
};
rp.addEventListener('click', () => rl.scrollBy({ left: -rl.clientWidth * .8, behavior: 'smooth' }));
rn.addEventListener('click', () => rl.scrollBy({ left: rl.clientWidth * .8, behavior: 'smooth' }));
rl.addEventListener('scroll', navRev, { passive: true });
addEventListener('resize', navRev);
navRev();

/* data e horário */
const fData = $('#f-data'), fHora = $('#f-hora'), fErr = $('#f-err');
const hojeLocal = new Date();
fData.min = `${hojeLocal.getFullYear()}-${pad(hojeLocal.getMonth() + 1)}-${pad(hojeLocal.getDate())}`;

const lerData = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };

function atualizaHorarios() {
  fErr.textContent = '';
  fHora.innerHTML = '<option value="">Escolha a data</option>';
  if (!fData.value) return;
  const d = lerData(fData.value);
  if (!CFG.dias.includes(d.getDay())) {
    fErr.textContent = `Não atendemos ${NOMES_DIA[d.getDay()]}. Escolha uma data de terça a sábado.`;
    fData.value = '';
    return;
  }
  const agora = new Date();
  const ehHoje = d.toDateString() === agora.toDateString();
  const minAgora = agora.getHours() * 60 + agora.getMinutes();
  let html = '<option value="">Selecione</option>', n = 0;
  for (let m = CFG.abre; m < CFG.fecha; m += CFG.passo) {
    if (ehHoje && m <= minAgora) continue;
    html += `<option value="${hhmm(m)}">${hhmm(m)}</option>`; n++;
  }
  fHora.innerHTML = n ? html : '<option value="">Sem horários hoje</option>';
  if (!n) fErr.textContent = 'Os horários de hoje já passaram. Escolha outra data.';
}
fData.addEventListener('change', atualizaHorarios);

/* máscara de telefone */
const tel = document.querySelector('[name=tel]');
tel.addEventListener('input', () => {
  const n = tel.value.replace(/\D/g, '').slice(0, 11);
  tel.value = n.length > 6 ? `(${n.slice(0, 2)}) ${n.slice(2, n.length - 4)}-${n.slice(-4)}`
    : n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2)}` : n;
});

/* envio para o WhatsApp */
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const nome = f.get('nome').trim(), tl = f.get('tel'), serv = f.get('servico'), data = f.get('data'), hora = f.get('hora');
  fErr.textContent = '';
  if (nome.length < 2) return fail('Informe seu nome.');
  if (tl.replace(/\D/g, '').length < 10) return fail('Informe o telefone com DDD.');
  if (!serv) return fail('Escolha um serviço.');
  if (!data) return fail('Escolha a data.');
  if (!hora) return fail('Escolha o horário.');
  const d = lerData(data);
  if (!CFG.dias.includes(d.getDay())) return fail('Escolha uma data de terça a sábado.');

  const svc = SERVICOS.find((s) => s.nome === serv);
  const obs = (f.get('obs') || '').trim();
  const msg = [
    'Olá, Dani! Gostaria de solicitar um agendamento:', '',
    `*Nome:* ${nome}`,
    `*Telefone:* ${tl}`,
    `*Serviço:* ${serv}${svc ? ` (${reais(svc.por)})` : ''}`,
    `*Data:* ${NOMES_DIA[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
    `*Horário:* ${hora}`,
    `*Observações:* ${obs || 'Nenhuma'}`, '',
    'Aguardo a confirmação da disponibilidade. Obrigada!'
  ].join('\n');
  const url = `https://wa.me/${CFG.whats}?text=${encodeURIComponent(msg)}`;
  const wa = $('#f-wa');
  wa.href = url;
  wa.hidden = false;
  const w = window.open(url, '_blank');
  if (w) w.opener = null;
  $('#f-ok').textContent = 'Solicitação preparada. Se o WhatsApp não abriu, toque em "Abrir WhatsApp". O horário só é reservado após a confirmação da Dani.';
});
function fail(t) { fErr.textContent = t; }

/* horários: dia atual e status (fuso de Brasília) */
const sp = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
const min = sp.getHours() * 60 + sp.getMinutes();
const atende = CFG.dias.includes(sp.getDay());
document.querySelectorAll('#dias li').forEach((li) => {
  const d = +li.dataset.d;
  if (!CFG.dias.includes(d)) li.classList.add('off');
  if (d === sp.getDay()) li.classList.add('hoje');
});
$('#status').textContent = atende && min >= CFG.abre && min < CFG.fecha
  ? 'Atendendo agora, até 17h30.'
  : atende && min < CFG.abre ? 'Hoje abrimos às 08h30.' : 'Fechado agora. Atendemos de terça a sábado.';

$('#ano').textContent = new Date().getFullYear();
