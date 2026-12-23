// === CURSOR ===
const cursor = document.getElementById('cursor');
if (cursor) {
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });
  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('expandido'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('expandido'));
  });
}

// === NAVBAR ===
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  atualizarNavAtivo();
  animarFogueteLateral();
});

hamburger?.addEventListener('click', () => navLinks.classList.toggle('aberto'));
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('aberto')));

function atualizarNavAtivo() {
  const ids = ['inicio','sobre','case','projetos','servicos','planos','faq','contato'];
  let atual = '';
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) atual = id;
  });
  document.querySelectorAll('.nav-link').forEach(l =>
    l.classList.toggle('ativo', l.getAttribute('href') === '#' + atual)
  );
}

// === PARTÍCULAS HERO ===
(function criarParticulas() {
  const container = document.getElementById('heroParticles');
  if (!container) return;
  if (window.matchMedia('(max-width: 768px), (prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('span');
    p.className = 'particula';
    const dur = (Math.random() * 8 + 6).toFixed(1) + 's';
    p.style.cssText = `
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      width:${Math.random() * 3 + 1}px;
      height:${Math.random() * 3 + 1}px;
      animation-delay:${(Math.random() * 6).toFixed(1)}s;
      animation-duration:${dur};
      opacity:${(Math.random() * 0.5 + 0.1).toFixed(2)};
    `;
    container.appendChild(p);
  }
})();

// === SCROLL REVEAL ===
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 100);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal, .card, .ben-card').forEach(el => revealObs.observe(el));

// === FOGUETE NO GRÁFICO ===
const foguete = document.getElementById('fogueteGrafico');
const fogueteSecao = document.getElementById('foguete-secao');

if (foguete && fogueteSecao) {
  let animado = false;
  const fogueteObs = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !animado) {
      animado = true;
      fogueteObs.disconnect();

      // Para o float idle e sobe ao longo do gráfico
      setTimeout(() => {
        foguete.classList.add('subindo');
        foguete.style.bottom = '88%';
        foguete.style.transform = 'translateX(-50%)';
      }, 300);

      // Depois de subir, voa para fora
      setTimeout(() => {
        foguete.classList.add('lancado');
      }, 2400);
    }
  }, { threshold: 0.4 });

  fogueteObs.observe(fogueteSecao);
}

// === FOGUETE LATERAL (scroll) ===
const fogueteLateral = document.getElementById('fogueteLateral');
const footerEl = document.getElementById('footer');

function animarFogueteLateral() {
  if (!fogueteLateral) return;

  const scrollY    = window.scrollY;
  const docHeight  = document.body.scrollHeight;
  const winHeight  = window.innerHeight;
  const heroHeight = winHeight;

  // Mostrar após passar do hero
  if (scrollY > heroHeight * 0.7) {
    fogueteLateral.classList.add('visivel');
  } else {
    fogueteLateral.classList.remove('visivel');
    return;
  }

  // Esconder perto do footer
  if (footerEl) {
    const footerTop = footerEl.getBoundingClientRect().top;
    if (footerTop < winHeight * 0.5) {
      fogueteLateral.classList.remove('visivel');
      return;
    }
  }

  // Posição Y: sobe conforme scrollY aumenta
  const scrollMax   = docHeight - winHeight;
  const progresso   = Math.min(scrollY / scrollMax, 1);
  const topMin      = 10;   // % do topo quando quase no final
  const topMax      = 85;   // % quando começa a aparecer
  const topPct      = topMax - progresso * (topMax - topMin);

  fogueteLateral.style.top = topPct + 'vh';
}

// === CONTADOR ANIMADO ===
const contadorObs = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    contadorObs.disconnect();
    document.querySelectorAll('.contador-num[data-target]').forEach(el => {
      const target  = +el.dataset.target;
      const prefix  = el.dataset.prefix  || '';
      const suffix  = el.dataset.suffix  || '';
      const duracao = 2000;
      const inicio  = performance.now();
      function tick(agora) {
        const t = Math.min((agora - inicio) / duracao, 1);
        const e = 1 - Math.pow(1 - t, 3);
        el.textContent = prefix + Math.floor(e * target) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
}, { threshold: 0.5 });

const secContador = document.querySelector('.contador');
if (secContador) contadorObs.observe(secContador);

// === FAQ ACCORDION ===
document.querySelectorAll('.faq-pergunta').forEach(btn => {
  btn.addEventListener('click', () => {
    const item   = btn.closest('.faq-item');
    const aberto = item.classList.contains('aberto');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('aberto'));
    if (!aberto) item.classList.add('aberto');
  });
});

// === ORIGEM DO CONTATO (site, qr, instagram...) ===
// Use ?origem=qr no link do QR Code e ?origem=instagram na bio.
const ORIGENS = { site: 'site', qr: 'QR Code', instagram: 'Instagram' };
function lerOrigem() {
  try {
    const p = new URLSearchParams(location.search);
    const o = (p.get('origem') || p.get('utm_source') || '').toLowerCase().trim();
    if (o) sessionStorage.setItem('origem', o);
    const salva = sessionStorage.getItem('origem') || 'site';
    return ORIGENS[salva] || salva.slice(0, 30);
  } catch (e) { return 'site'; }
}
const ORIGEM = lerOrigem();
const WA_NUM = '5567991077340';
function linkWhats(msg) {
  return `https://wa.me/${WA_NUM}?text=${encodeURIComponent(`${msg} (origem: ${ORIGEM})`)}`;
}
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => {
  a.href = linkWhats(a.dataset.wa || 'Olá Alana! Vim pelo site e gostaria de falar com você.');
});

// === ANO DO RODAPÉ ===
const anoEl = document.getElementById('ano');
if (anoEl) anoEl.textContent = new Date().getFullYear();

// === CHAT DO AGENTE DE IA (mensagens aparecem em sequência) ===
const chat = document.getElementById('chatIA');
if (chat) {
  const chatObs = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { chat.classList.add('rodando'); chatObs.disconnect(); }
  }, { threshold: 0.35 });
  chatObs.observe(chat);
}

// === FORMULÁRIO → WHATSAPP (com validação) ===
const form      = document.getElementById('formContato');
const campoTel  = document.getElementById('whatsapp');
const erroTel   = document.getElementById('erroWhats');
const formOk    = document.getElementById('formOk');

function formatarTel(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
  return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
}
function telValido(v) {
  const d = v.replace(/\D/g, '');
  if (!/^[1-9][1-9]/.test(d)) return false;           // DDD de 11 a 99
  if (d.length === 11) return d[2] === '9';           // celular
  return d.length === 10 && /[2-5]/.test(d[2]);       // fixo
}

if (campoTel) {
  campoTel.addEventListener('input', () => {
    campoTel.value = formatarTel(campoTel.value);
    campoTel.classList.remove('invalido');
    erroTel.textContent = '';
  });
}

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nome    = document.getElementById('nome').value.trim();
    const whats   = campoTel.value.trim();
    const empresa = document.getElementById('empresa').value.trim();
    const tipo    = document.getElementById('tipoSite').value;
    const msg     = document.getElementById('mensagem').value.trim();

    if (!nome) { document.getElementById('nome').focus(); return; }
    if (!telValido(whats)) {
      campoTel.classList.add('invalido');
      erroTel.textContent = 'Digite um WhatsApp válido com DDD. Ex: (67) 99999-9999';
      campoTel.focus();
      return;
    }

    const texto = `Olá Alana! 👋\n\n*Nome:* ${nome}\n*WhatsApp:* ${whats}\n*Empresa/Serviço:* ${empresa || 'Não informado'}\n*O que preciso:* ${tipo || 'Não informado'}\n*Mensagem:* ${msg || 'Nenhuma mensagem adicional'}\n\nGostaria de um orçamento!\n(origem: ${ORIGEM})`;
    window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');

    formOk.textContent = `Obrigada, ${nome.split(' ')[0]}! Abrimos o WhatsApp com a sua mensagem. Se não abriu, toque no botão verde no canto da tela.`;
    formOk.hidden = false;
    form.reset();
  });
}
