// ==========================================================================
// JANELA DE NOVIDADE: PASSAGEM DE PLANTÃO
// ==========================================================================
// Até o lançamento, abre sozinha uma vez por plantão em cada navegador (7h, 13h e
// 19h30), para todas as equipes verem. Depois, só em quem ainda não viu.
// Primeiro o recado de agradecimento, depois clipes curtos com blur na troca.
// Os clipes são gravações do próprio sistema, com uma equipe de exemplo.
// ==========================================================================

const NOVIDADE_CHAVE = 'novidade_passagem_vista';
const NOVIDADE_CLIPES = [
    { arquivo: '1-data', titulo: 'Abriu, já tem data e hora', texto: 'Tudo automático, sem digitar nada.' },
    { arquivo: '2-lupa', titulo: 'Clique na lupa', texto: 'A equipe do plantão vem pronta da Escala Diária.' },
    { arquivo: '3-turnos', titulo: 'Dia ou noite?', texto: 'Na noite entram Raio-X, Caixa e Imobilização.' },
    { arquivo: '4-pendencias', titulo: 'Marque o que está ficando', texto: 'Objetos com um X e pendências direto na folha.' },
    { arquivo: '5-imprimir', titulo: 'Clicou, imprimiu', texto: 'A hora se acerta sozinha no momento da impressão.' }
];

// Lançamento no horário de Maceió, seja qual for o fuso do computador
const PASSAGEM_LANCAMENTO = new Date('2026-12-25T18:50:00-03:00').getTime();
// O endereço com ?teste=passagem abre a tela antes da hora, para conferir a impressão
const PASSAGEM_EM_TESTE = new URLSearchParams(location.search).get('teste') === 'passagem';

// Cena final, só até o lançamento: fica parada com a data e a contagem
const NOVIDADE_FINAL = { titulo: 'Está chegando!', texto: 'Nesse dia e hora, a Passagem de Plantão abre sozinha.' };

let novidadeAtual = 0;
let contagemPassagemId = null;
let novidadeVista = true; // Sem acesso ao localStorage, a janela não abre sozinha toda vez
let novidadePlantao = ''; // Plantão em que a janela foi conferida pela última vez
let novidadeRepetir = false; // "Mostrar pro próximo": fecha sem marcar como vista

// Identifica o plantão no horário de Maceió, por exemplo 2026-12-23-N
function plantaoDaNovidade() {
    const maceio = new Date(Date.now() - 3 * 60 * 60 * 1000);
    const minutos = maceio.getUTCHours() * 60 + maceio.getUTCMinutes();
    let turno = 'N';
    if (minutos < 7 * 60) maceio.setUTCDate(maceio.getUTCDate() - 1); // Madrugada: noite de ontem
    else if (minutos < 13 * 60) turno = 'M';
    else if (minutos < 19 * 60 + 30) turno = 'T';
    return `${maceio.toISOString().slice(0, 10)}-${turno}`;
}

function novidadeJaVista() {
    try {
        const vista = localStorage.getItem(NOVIDADE_CHAVE);
        return passagemLiberada() ? Boolean(vista) : vista === plantaoDaNovidade();
    } catch (e) {
        return true;
    }
}

// Trocou o plantão com o site aberto: mostra de novo, sem interromper quem está
// preenchendo outra tela ou com outra janela aberta
function conferirPlantaoNovidade() {
    if (passagemLiberada() || plantaoDaNovidade() === novidadePlantao) return;
    const painel = document.getElementById('tela-menu-principal');
    if (painel.classList.contains('escondida') || document.querySelector('.modal.show')) return;
    novidadePlantao = plantaoDaNovidade();
    if (novidadeJaVista()) return;

    novidadeVista = false;
    document.querySelector('.sidebar-menu .menu-divider').after(document.getElementById('menu-passagem'));
    atualizarContagemPassagem();
    abrirNovidade();
}

function passagemLiberada() {
    return PASSAGEM_EM_TESTE || Date.now() >= PASSAGEM_LANCAMENTO;
}

// Atualiza o contador e troca os textos quando o lançamento chega, sem recarregar
function atualizarContagemPassagem() {
    const liberada = passagemLiberada();
    const segundos = Math.max(0, Math.ceil((PASSAGEM_LANCAMENTO - Date.now()) / 1000));
    const texto = [segundos / 3600, segundos / 60 % 60, segundos % 60]
        .map(parte => String(Math.floor(parte)).padStart(2, '0')).join(':');
    document.querySelectorAll('.contagem-passagem').forEach(el => { el.textContent = texto; });

    // A contagem só aparece no menu e no painel depois que a pessoa fecha a janela
    const emBreve = !liberada && !novidadeVista;
    const contando = !liberada && novidadeVista;
    document.getElementById('menu-passagem-selo').hidden = !emBreve;
    document.getElementById('card-passagem-selo').hidden = !emBreve;
    document.querySelector('.contagem-menu').hidden = !contando;
    document.getElementById('card-passagem-contagem').hidden = !contando;
    document.getElementById('card-passagem-turno').hidden = !liberada;
    document.getElementById('novidade-proximo').hidden = liberada;
    document.getElementById('novidade-experimentar').textContent = liberada ? 'Experimentar' : 'Fechar';
    document.getElementById('menu-passagem').title = contando ? 'Libera dia 25/12 às 18h50' : '';
    document.querySelectorAll('#menu-passagem, .card-passagem-menu').forEach(el => {
        el.classList.toggle('passagem-bloqueada', !liberada);
        el.setAttribute('aria-disabled', String(!liberada));
    });
    if (liberada) {
        clearInterval(contagemPassagemId);
        const barraFinal = document.getElementById('novidade-barra-final');
        if (barraFinal) {
            // Esconder a barra em foco tiraria o Esc da janela
            if (barraFinal === document.activeElement) document.getElementById('modal-novidade').focus();
            barraFinal.hidden = true;
        }
        // Chegou a hora com a cena final aberta: volta para os clipes
        const aberta = document.getElementById('modal-novidade').classList.contains('show');
        if (aberta && novidadeAtual === NOVIDADE_CLIPES.length) mostrarClipeNovidade(0);
        subirMenuPassagem(false);
    }
}

// Leva a Passagem para cima da linha do menu, junto das telas em uso
function subirMenuPassagem(animado) {
    const item = document.getElementById('menu-passagem');
    const divisor = document.querySelector('.sidebar-menu .menu-divider');
    if (item.nextElementSibling === divisor) return;

    const antes = item.getBoundingClientRect();
    divisor.before(item);
    if (!animado || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const depois = item.getBoundingClientRect();
    const zoom = depois.width / item.offsetWidth || 1; // O sistema usa zoom em telas menores
    item.animate([
        { transform: `translateY(${(antes.top - depois.top) / zoom}px)`, background: 'rgba(255, 193, 7, 0.35)' },
        { transform: 'none', background: 'rgba(255, 193, 7, 0.35)', offset: 0.6 },
        { transform: 'none', background: 'rgba(255, 193, 7, 0)' }
    ], { duration: 1500, easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)' });
    item.querySelector('.contagem-menu').animate([
        { opacity: 0, filter: 'blur(8px)', transform: 'scale(0.4)' },
        { opacity: 1, filter: 'blur(0)', transform: 'none' }
    ], { duration: 600, delay: 700, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
}

// Ao fechar antes do lançamento, a janela encolhe até o item da Passagem no menu
function recolherNovidade() {
    if (passagemLiberada() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const janela = document.querySelector('#modal-novidade .modal-dialog');
    const de = janela.getBoundingClientRect();
    const para = document.getElementById('menu-passagem').getBoundingClientRect();
    const zoom = de.width / janela.offsetWidth || 1;
    const x = (para.left + para.width / 2 - de.left - de.width / 2) / zoom;
    const y = (para.top + para.height / 2 - de.top - de.height / 2) / zoom;
    janela.animate([
        { transform: 'none', filter: 'none' },
        { transform: `translate(${x}px, ${y}px) scale(0.12)`, filter: 'blur(4px)' }
    ], { duration: 600, easing: 'cubic-bezier(0.5, 0, 0.3, 1)', fill: 'forwards' });
}

function montarNovidade() {
    const palco = document.getElementById('novidade-palco');
    if (palco.children.length) return;

    const criarBarra = (titulo, indice) => {
        const barra = document.createElement('button');
        barra.type = 'button';
        barra.title = titulo;
        barra.setAttribute('aria-label', `Parte ${indice + 1}: ${titulo}`);
        barra.innerHTML = '<span></span>';
        barra.addEventListener('click', () => mostrarClipeNovidade(indice));
        document.getElementById('novidade-barras').appendChild(barra);
        return barra;
    };

    NOVIDADE_CLIPES.forEach((clipe, indice) => {
        const video = document.createElement('video');
        video.src = `assets/novidades/${clipe.arquivo}.webm`;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.setAttribute('aria-hidden', 'true');
        palco.appendChild(video);

        const barra = criarBarra(clipe.titulo, indice);
        video.addEventListener('timeupdate', () => {
            if (indice === novidadeAtual && video.duration) {
                barra.firstChild.style.width = (video.currentTime / video.duration * 100) + '%';
            }
        });
        video.addEventListener('ended', () => {
            if (indice !== novidadeAtual) return;
            mostrarClipeNovidade((indice + 1) % totalPartesNovidade());
        });
    });

    const final = document.createElement('div');
    final.className = 'novidade-final';
    final.innerHTML = `
        <i class="bi bi-gift-fill"></i>
        <strong>25 de dezembro, às 18h50</strong>
        <span>Faltam</span>
        <span class="contagem-passagem"></span>`;
    palco.appendChild(final);
    criarBarra(NOVIDADE_FINAL.titulo, NOVIDADE_CLIPES.length).id = 'novidade-barra-final';
    atualizarContagemPassagem();
}

// Os clipes e, até o lançamento, a cena final
function totalPartesNovidade() {
    return NOVIDADE_CLIPES.length + (passagemLiberada() ? 0 : 1);
}

// Setas da tela e do teclado
function mudarParteNovidade(passo) {
    const destino = novidadeAtual + passo;
    if (destino >= 0 && destino < totalPartesNovidade()) mostrarClipeNovidade(destino);
}

function mostrarClipeNovidade(indice) {
    novidadeAtual = indice;
    const partes = document.getElementById('novidade-palco').children;
    const barras = document.querySelectorAll('#novidade-barras span');

    [...partes].forEach((parte, i) => {
        parte.classList.toggle('ativo', i === indice);
        barras[i].style.width = i < indice ? '100%' : '0';
        if (i !== indice && parte.pause) parte.pause();
    });
    if (partes[indice].play) {
        partes[indice].currentTime = 0;
        partes[indice].play().catch(() => { /* Fechou a janela antes de começar */ });
    } else {
        barras[indice].style.width = '100%';
    }

    const setas = { 'novidade-voltar': indice === 0, 'novidade-avancar': indice === totalPartesNovidade() - 1 };
    Object.entries(setas).forEach(([id, desligar]) => {
        const seta = document.getElementById(id);
        // Desligar a seta em foco tiraria o teclado da janela
        if (desligar && seta === document.activeElement) document.getElementById('modal-novidade').focus();
        seta.disabled = desligar;
    });

    // Reinicia a animação da legenda junto com a troca do clipe
    const legenda = document.getElementById('novidade-legenda');
    legenda.classList.remove('entrando');
    void legenda.offsetWidth;
    legenda.classList.add('entrando');
    const { titulo, texto } = NOVIDADE_CLIPES[indice] || NOVIDADE_FINAL;
    document.getElementById('novidade-titulo').textContent = titulo;
    document.getElementById('novidade-texto').textContent = texto;
}

// O recado sai com blur e o primeiro clipe entra no lugar
function iniciarClipesNovidade() {
    document.getElementById('modal-novidade').classList.remove('com-recado');
    document.getElementById('modal-novidade').focus();
    mostrarClipeNovidade(0);
}

function abrirNovidade() {
    novidadeRepetir = false;
    montarNovidade();
    const modal = document.getElementById('modal-novidade');
    modal.classList.add('com-recado');
    bootstrap.Modal.getOrCreateInstance(modal).show();
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.documentElement.classList.contains('no-celular')) return; // Só o aviso aparece

    const modal = document.getElementById('modal-novidade');
    modal.addEventListener('hide.bs.modal', recolherNovidade);
    modal.addEventListener('keydown', evento => {
        if (modal.classList.contains('com-recado')) return;
        if (evento.key === 'ArrowLeft') mudarParteNovidade(-1);
        if (evento.key === 'ArrowRight') mudarParteNovidade(1);
    });
    modal.addEventListener('hidden.bs.modal', () => {
        modal.querySelector('.modal-dialog').getAnimations().forEach(animacao => animacao.cancel());
        novidadeVista = true;
        atualizarContagemPassagem();
        subirMenuPassagem(true);
        document.querySelectorAll('#novidade-palco video').forEach(video => video.pause());
        if (novidadeRepetir) return;
        try {
            localStorage.setItem(NOVIDADE_CHAVE, plantaoDaNovidade());
        } catch (e) {
            console.warn('Não foi possível lembrar que a novidade já foi vista:', e);
        }
    });

    novidadePlantao = plantaoDaNovidade();
    novidadeVista = novidadeJaVista();
    if (novidadeVista) subirMenuPassagem(false);
    atualizarContagemPassagem();
    if (!passagemLiberada()) contagemPassagemId = setInterval(() => {
        atualizarContagemPassagem();
        conferirPlantaoNovidade();
    }, 1000);
    if (!novidadeVista) abrirNovidade();
});
