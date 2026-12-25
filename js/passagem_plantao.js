// ==========================================================================
// SISTEMA: PASSAGEM DE PLANTÃO
// ==========================================================================
// O operador digita direto em cima da folha oficial. Cada campo tem uma posição
// em pontos do PDF (x, y a partir do canto superior esquerdo), e a mesma posição
// serve para a tela e para o arquivo final.
//
// PRIVACIDADE: nada daqui vai para o localStorage. Os dados ficam só na memória
// da aba e somem ao recarregar ou fechar a página.
// ==========================================================================

const PASSAGEM_PDF_URL = 'assets/passagem_plantao/PassagemPlantao.pdf';
const PASSAGEM_FONTE_MINIMA = 6;
const PASSAGEM_MARGEM = 4; // Respiro interno das células

// Área da "Descrição do plantão": 8 linhas impressas na folha
const PASSAGEM_DESCRICAO = { id: 'descricao', label: 'Descrição do plantão e intercorrências', x: 55.75, y: 571.35, w: 479, centro: true, linhas: 8, alturaLinha: 17.4 };

// Situação dos exames e procedimentos: tudo autorizado ou ainda em análise
const PASSAGEM_SITUACOES = ['TUDO OK', 'EM ANÁLISE'];

// 'doisPontos' é onde termina o rótulo impresso: ali entra o ":" antes da resposta
// 'depoisDe' encosta a observação no fim da situação escolhida
// x, y, w e h são as bordas internas das células, medidas no modelo: o centro sai exato
const PASSAGEM_CAMPOS = [
    { id: 'data', label: 'Data', x: 423.25, y: 61, w: 111.5, h: 18.5, centro: true },
    { id: 'horario', label: 'Horário', x: 423.25, y: 80.75, w: 111.5, h: 23.5, centro: true },

    { id: 'recepcao1', label: 'Recepção 1', x: 144, y: 130.25, w: 145.75, h: 25, centro: true, grupo: 'recepcao' },
    { id: 'recepcao2', label: 'Recepção 2', x: 144, y: 156.25, w: 145.75, h: 23.75, centro: true, grupo: 'recepcao' },
    { id: 'recepcao3', label: 'Recepção 3', x: 144, y: 181, w: 145.75, h: 25, centro: true, grupo: 'recepcao' },
    { id: 'clinico1', label: 'Clínica médica 1', x: 144, y: 207.25, w: 145.75, h: 20.75, centro: true, grupo: 'clinicos' },
    { id: 'clinico2', label: 'Clínica médica 2', x: 144, y: 228.75, w: 145.75, h: 20.75, centro: true, grupo: 'clinicos' },
    { id: 'clinico3', label: 'Clínica médica 3', x: 144, y: 250.75, w: 145.75, h: 20.5, centro: true, grupo: 'clinicos' },
    { id: 'portaria1', label: 'Agente de portaria 1', x: 379.25, y: 130.25, w: 155.5, h: 25, centro: true, grupo: 'agente' },
    { id: 'portaria2', label: 'Agente de portaria 2', x: 379.25, y: 156.25, w: 155.5, h: 23.75, centro: true, grupo: 'agente' },
    { id: 'portaria3', label: 'Agente de portaria 3', x: 379.25, y: 181, w: 155.5, h: 25, centro: true, grupo: 'agente' },
    { id: 'ortopedia', label: 'Ortopedia', x: 379.25, y: 207.25, w: 155.5, h: 20.75, centro: true, grupo: 'ortopedista' },
    { id: 'cirurgia', label: 'Cirurgia geral', x: 379.25, y: 228.75, w: 155.5, h: 20.75, centro: true, grupo: 'cirurgiao' },
    { id: 'cardiologia', label: 'Cardiologia', x: 379.25, y: 250.75, w: 155.5, h: 20.5, centro: true, grupo: 'cardiologista' },

    { id: 'pendencia_livre1', label: 'Pendência (linha livre 1)', x: 55.75, y: 398, w: 479, h: 16.25, centro: true },
    { id: 'exames_laboratoriais_status', label: 'Exames laboratoriais: situação', x: 235, y: 415.5, w: 68, doisPontos: 233.3, h: 16, opcoes: PASSAGEM_SITUACOES },
    { id: 'exames_laboratoriais', label: 'Exames laboratoriais: observação', y: 415.5, h: 16, depoisDe: 'exames_laboratoriais_status', dica: 'Observação (opcional)' },
    { id: 'exames_imagem_status', label: 'Exames de imagem: situação', x: 213, y: 432.75, w: 68, doisPontos: 211.3, h: 16.25, opcoes: PASSAGEM_SITUACOES },
    { id: 'exames_imagem', label: 'Exames de imagem: observação', y: 432.75, h: 16.25, depoisDe: 'exames_imagem_status', dica: 'Observação (opcional)' },
    { id: 'procedimentos_status', label: 'Procedimentos: situação', x: 198.25, y: 450.25, w: 68, doisPontos: 196.55, h: 16, opcoes: PASSAGEM_SITUACOES },
    { id: 'procedimentos', label: 'Procedimentos: observação', y: 450.25, h: 16, depoisDe: 'procedimentos_status', dica: 'Observação (opcional)' },
    { id: 'pendencia_livre2', label: 'Pendência (linha livre 2)', x: 55.75, y: 467.5, w: 479, h: 16.25, centro: true },
    { id: 'internacao', label: 'Internação', x: 179.25, y: 485, w: 355.5, doisPontos: 177.55, h: 16.25 },
    { id: 'avaliacoes', label: 'Avaliações', x: 177.5, y: 502.25, w: 357.25, doisPontos: 175.8, h: 16.5 },
    { id: 'movdoc', label: 'Movdoc', x: 159.5, y: 519.75, w: 375.25, doisPontos: 157.8, h: 16.25 }
];

// Turnos da passagem e o sufixo deles na Escala Diária. Às 19h quem sai é a equipe
// da tarde e às 7h a da noite: a coluna da manhã não entra na passagem
const PASSAGEM_TURNOS = { T: 'tarde', N: 'noite' };

// À noite a equipe é menor: estas células trocam o rótulo impresso por outra função
const PASSAGEM_CELULAS_NOITE = {
    clinico3: { rotulo: 'RAIO-X', label: 'Raio-X', grupo: 'raio_x', x: 55.75, w: 87.25 },
    portaria2: { rotulo: 'CAIXA', label: 'Caixa', grupo: 'caixa', x: 290.75, w: 87.25 },
    portaria3: { rotulo: 'IMOBILIZAÇÃO', label: 'Técnico de imobilização', grupo: 'gesso', x: 290.75, w: 87.25 }
};

// De onde vem cada nome na Escala Diária (campos sem o sufixo) e em quais lacunas entra
const PASSAGEM_EQUIPE_COMUM = [
    { de: ['plant_adm', 'plant_adm2', 'plant_adm3', 'plant_adm4'], para: ['recepcao1', 'recepcao2', 'recepcao3'] },
    { de: ['medico_ortopedista', 'medico_ortopedista2'], para: ['ortopedia'] },
    { de: ['medico_cirurgiao'], para: ['cirurgia'] },
    { de: ['medico_cardiologista'], para: ['cardiologia'] }
];
const PASSAGEM_CLINICOS = ['medicos_clinico', 'medicos_clinico2', 'medicos_clinico3'];
const PASSAGEM_EQUIPE = {
    T: [
        ...PASSAGEM_EQUIPE_COMUM,
        { de: PASSAGEM_CLINICOS, para: ['clinico1', 'clinico2', 'clinico3'] },
        { de: ['plant_agente', 'plant_agente2', 'plant_agente3'], para: ['portaria1', 'portaria2', 'portaria3'] }
    ],
    N: [
        ...PASSAGEM_EQUIPE_COMUM,
        { de: PASSAGEM_CLINICOS, para: ['clinico1', 'clinico2'] },
        { de: ['plant_agente'], para: ['portaria1'] },
        { de: ['plant_raio'], para: ['clinico3'] },
        { de: ['plant_caixa'], para: ['portaria2'] },
        { de: ['plant_imobi'], para: ['portaria3'] }
    ]
};

// Posição (centro) de cada par de parênteses SIM ( ) NÃO ( )
const PASSAGEM_OBJETOS = [
    { id: 'smartphone', label: 'Smartphone', sim: 223.35, nao: 270.8, y: 311.4 },
    { id: 'objetos_pacientes', label: 'Objetos de pacientes', sim: 223.35, nao: 270.8, y: 325.25 },
    { id: 'guias_clinica', label: 'Guias da clínica médica', sim: 223.35, nao: 270.8, y: 338.9 },
    { id: 'guias_cirurgia', label: 'Guias da cirurgia', sim: 223.35, nao: 270.8, y: 352.85 },
    { id: 'chave_endoscopia', label: 'Chave endoscopia', sim: 460.6, nao: 508.25, y: 311.4 },
    { id: 'livro_protocolo', label: 'Livro protocolo', sim: 460.6, nao: 508.25, y: 325.25 },
    { id: 'guias_ortopedia', label: 'Guias da ortopedia', sim: 460.6, nao: 508.25, y: 338.9 },
    { id: 'guias_cardiologia', label: 'Guias da cardiologia', sim: 460.6, nao: 508.25, y: 352.85 }
];

// --- Versão legada: a folha antiga da Emergência 24H, com a mesma equipe e os mesmos status ---
// Os campos que existem nas duas folhas têm o mesmo id, e por isso passam de uma para a outra
const PASSAGEM_SITUACOES_LEGADA = ['OK', 'EM ANÁLISE']; // Na mesma ordem de PASSAGEM_SITUACOES
const PASSAGEM_CAMPOS_LEGADA = [
    { id: 'data', label: 'Data', x: 427.17, y: 48.75, w: 114.72, h: 19.86, fonte: 12 },
    { id: 'horario', label: 'Horário', x: 427.17, y: 70.11, w: 114.72, h: 25.51, centro: true, fonte: 12 },
    { id: 'recepcao1', label: 'Recepcionista 1', x: 144.79, y: 122.88, w: 145.81, h: 25.2, centro: true, grupo: 'recepcao' },
    { id: 'recepcao2', label: 'Recepcionista 2', x: 144.79, y: 149.58, w: 145.81, h: 25.2, centro: true, grupo: 'recepcao' },
    { id: 'recepcao3', label: 'Recepcionista 3', x: 144.79, y: 176.28, w: 145.81, h: 25.2, centro: true, grupo: 'recepcao' },
    { id: 'portaria1', label: 'Agente de portaria 1', x: 381.94, y: 122.88, w: 159.95, h: 25.2, centro: true, grupo: 'agente' },
    { id: 'portaria2', label: 'Agente de portaria 2', x: 381.94, y: 149.58, w: 159.95, h: 25.2, centro: true, grupo: 'agente' },
    { id: 'portaria3', label: 'Agente de portaria 3', x: 381.94, y: 176.28, w: 159.95, h: 25.2, centro: true, grupo: 'agente' },
    { id: 'clinico1', label: 'Clínica médica 1', x: 144.79, y: 222.13, w: 145.81, h: 21.43, centro: true, grupo: 'clinicos' },
    { id: 'clinico2', label: 'Clínica médica 2', x: 144.79, y: 245.06, w: 145.81, h: 21.43, centro: true, grupo: 'clinicos' },
    { id: 'clinico3', label: 'Clínica médica 3', x: 144.79, y: 267.99, w: 145.81, h: 21.43, centro: true, grupo: 'clinicos' },
    { id: 'ortopedia', label: 'Ortopedia', x: 381.94, y: 222.13, w: 159.95, h: 21.43, centro: true, grupo: 'ortopedista' },
    { id: 'cirurgia', label: 'Cirurgia geral', x: 381.94, y: 245.06, w: 159.95, h: 21.43, centro: true, grupo: 'cirurgiao' },
    { id: 'cardiologia', label: 'Cardiologista', x: 381.94, y: 267.99, w: 159.95, h: 21.43, centro: true, grupo: 'cardiologista' },
    { id: 'qtd_grampeadores', label: 'Grampeadores: quantidade', x: 136.42, y: 324.83, w: 15, h: 12.8, centro: true, margem: 0 },
    { id: 'qtd_marca_texto', label: 'Lápis marca texto: quantidade', x: 155.6, y: 339.21, w: 15, h: 12.8, centro: true, margem: 0 },
    { id: 'qtd_livro_protocolo', label: 'Livro protocolo: quantidade', x: 387.2, y: 324.83, w: 15, h: 12.8, centro: true, margem: 0 },
    { id: 'qtd_extrator', label: 'Extrator: quantidade', x: 347.84, y: 339.21, w: 15, h: 12.8, centro: true, margem: 0 },
    { id: 'quais', label: 'Objetos de pacientes: quais', x: 53.39, y: 396.15, w: 236.28, h: 15.15 },
    { id: 'outros', label: 'Outros / descrever', x: 291.17, y: 396.15, w: 250.72, h: 15.15 },
    { id: 'pendencia_livre1', label: 'Descrição (linha livre 1)', x: 53.39, y: 433.53, w: 488.5, h: 16.34, centro: true },
    { id: 'exames_laboratoriais_status', label: 'Exames laboratoriais: situação', x: 356.07, y: 469.21, w: 78, h: 16.34, opcoes: PASSAGEM_SITUACOES_LEGADA },
    { id: 'exames_laboratoriais', label: 'Exames laboratoriais: observação', y: 469.21, h: 16.34, depoisDe: 'exames_laboratoriais_status', dica: 'Observação (opcional)' },
    { id: 'exames_imagem_status', label: 'Exames de imagem: situação', x: 343.39, y: 487.05, w: 78, h: 16.34, opcoes: PASSAGEM_SITUACOES_LEGADA },
    { id: 'exames_imagem', label: 'Exames de imagem: observação', y: 487.05, h: 16.34, depoisDe: 'exames_imagem_status', dica: 'Observação (opcional)' },
    { id: 'procedimentos_status', label: 'Procedimentos: situação', x: 336.25, y: 504.89, w: 78, h: 16.34, opcoes: PASSAGEM_SITUACOES_LEGADA },
    { id: 'procedimentos', label: 'Procedimentos: observação', y: 504.89, h: 16.34, depoisDe: 'procedimentos_status', dica: 'Observação (opcional)' },
    { id: 'pendencia_livre2', label: 'Descrição (linha livre 2)', x: 53.39, y: 522.73, w: 488.5, h: 16.34, centro: true },
    { id: 'internacao', label: 'Internação', x: 325.32, y: 540.57, w: 216.57, h: 16.34 },
    { id: 'avaliacoes', label: 'Avaliações', x: 323.74, y: 558.41, w: 218.15, h: 16.34 },
    { id: 'movdoc', label: 'Movdoc', x: 314.06, y: 576.25, w: 227.83, h: 16.34 }
];
const PASSAGEM_OBJETOS_LEGADA = [
    { id: 'chave_supervisao', label: 'Chave da sala supervisão', sim: 221.21, nao: 273.48, y: 316.84 },
    { id: 'grampeadores', label: 'Grampeadores', sim: 221.21, nao: 273.48, y: 331.23 },
    { id: 'marca_texto', label: 'Lápis marca texto', sim: 221.21, nao: 273.48, y: 345.61 },
    { id: 'aparelho_telefonico', label: 'Aparelho telefônico (02)', sim: 221.21, nao: 273.48, y: 360.0 },
    { id: 'objetos_pacientes', label: 'Objetos de pacientes', sim: 221.21, nao: 273.48, y: 374.38 },
    { id: 'chave_endoscopia', label: 'Chave endoscopia', sim: 457.73, nao: 514.4, y: 316.84 },
    { id: 'livro_protocolo', label: 'Livro protocolo', sim: 457.73, nao: 514.4, y: 331.23 },
    { id: 'extrator', label: 'Extrator', sim: 457.73, nao: 514.4, y: 345.61 },
    { id: 'aparelho_green', label: 'Aparelho green (03)', sim: 457.73, nao: 514.4, y: 360.0 },
    { id: 'guias_convenios', label: 'Guias dos convênios', sim: 457.73, nao: 514.4, y: 374.38 }
];

const PASSAGEM_VERSOES = {
    nova: {
        url: PASSAGEM_PDF_URL, largura: 593.42, altura: 821.95, bordaDireita: 534.75,
        fonte: 9, meiaMaiuscula: 0.338, // Letra impressa no modelo: Times negrito, tamanho 9
        campos: PASSAGEM_CAMPOS, objetos: PASSAGEM_OBJETOS, descricao: PASSAGEM_DESCRICAO,
        celulasNoite: PASSAGEM_CELULAS_NOITE, equipe: PASSAGEM_EQUIPE,
        embutirFonte: async doc => doc.embedFont(PDFLib.StandardFonts.TimesRomanBold)
    },
    legada: {
        url: 'assets/passagem_plantao/PassagemPlantaoLegada.pdf', largura: 595.28, altura: 841.89, bordaDireita: 541.89,
        fonte: 10, meiaMaiuscula: 0.3635, // Tahoma negrito, tamanho 10
        campos: PASSAGEM_CAMPOS_LEGADA, objetos: PASSAGEM_OBJETOS_LEGADA,
        descricao: { id: 'descricao', label: 'Descrição do plantão e intercorrências', x: 53.39, y: 593.34, w: 488.5, centro: true, linhas: 11, alturaLinha: 17.841 },
        // A folha antiga não muda à noite: três clínicos e os agentes de portaria
        celulasNoite: {},
        equipe: {
            T: PASSAGEM_EQUIPE.T,
            N: [
                ...PASSAGEM_EQUIPE_COMUM,
                { de: PASSAGEM_CLINICOS, para: ['clinico1', 'clinico2', 'clinico3'] },
                { de: ['plant_agente'], para: ['portaria1'] }
            ]
        },
        embutirFonte: async doc => {
            const fontkit = await carregarFonteLegada();
            doc.registerFontkit(fontkit.motor);
            return doc.embedFont(fontkit.bytes);
        }
    }
};

let passagemFolha = PASSAGEM_VERSOES.nova; // Folha que está na tela
let passagemMarcacoes = {}; // { smartphone: 'sim' | 'nao' }
let passagemTurno = 'T';    // Turno da folha: 'T' (como o modelo) ou 'N' (com as células da noite)
let passagemFonte = null;   // A mesma letra impressa na folha: mede o texto igual ao PDF final
let passagemPronta = null;  // Promise da inicialização, para montar a folha uma vez só

// Cabeçalho e equipe saem em maiúsculas, como os rótulos impressos ao lado
const passagemEmMaiusculas = campo => campo.y < 300;
const textoPassagem = (campo, texto) => passagemEmMaiusculas(campo) ? texto.toLocaleUpperCase('pt-BR') : texto;

// Função que a célula tem no turno atual
const celulaPassagem = campo => (passagemTurno === 'N' && passagemFolha.celulasNoite[campo.id]) || campo;

const passagemEl = id => document.getElementById('passagem-' + id);

// --- Inicialização ---
function inicializarPassagemPlantao() {
    if (!passagemPronta) {
        passagemPronta = montarPassagem().catch(erro => {
            passagemPronta = null; // Permite tentar de novo ao reabrir a tela
            console.error('Erro ao abrir a passagem de plantão:', erro);
            avisoPassagem('Não foi possível carregar a folha. Volte e tente de novo.', true);
        });
    }
    passagemPronta.then(() => {
        preencherDataHoraPassagem();
        atualizarSugestoesPassagem();
    });
}

async function montarPassagem() {
    exibirFolhaPassagem(passagemFolha, await carregarFolhaPassagem(passagemFolha));
    definirTurnoPassagem(turnoSaindoPassagem());
}

// Busca o modelo e a letra da folha e desenha o fundo, sem mexer no que está na tela
async function carregarFolhaPassagem(folha) {
    const resposta = await fetch(folha.url);
    if (!resposta.ok) throw new Error(`Modelo não encontrado (${resposta.status})`);
    const bytes = await resposta.arrayBuffer();
    const fonte = await folha.embutirFonte(await PDFLib.PDFDocument.create());

    pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const pagina = await pdf.getPage(1);
    const viewport = pagina.getViewport({ scale: 2.5 });
    const fundo = document.createElement('canvas');
    fundo.width = viewport.width;
    fundo.height = viewport.height;
    await pagina.render({ canvasContext: fundo.getContext('2d'), viewport }).promise;
    return { fonte, fundo };
}

function exibirFolhaPassagem(folha, { fonte, fundo }) {
    passagemFolha = folha;
    passagemFonte = fonte;
    const canvas = passagemEl('canvas');
    canvas.width = fundo.width;
    canvas.height = fundo.height;
    canvas.getContext('2d').drawImage(fundo, 0, 0);

    const legada = folha === PASSAGEM_VERSOES.legada;
    const moldura = canvas.parentElement;
    moldura.classList.toggle('legada', legada);
    moldura.style.setProperty('--folha-largura', folha.largura);
    moldura.style.setProperty('--folha-altura', folha.altura);
    moldura.style.setProperty('--folha-fonte', folha.fonte);
    moldura.style.setProperty('--folha-linha', folha.descricao.alturaLinha);
    passagemEl('versao-nome').textContent = legada ? 'Nova versão' : 'Versão legada';
    criarCamposPassagem();
}

// A Tahoma não vem com o pdf-lib: a letra e o leitor de fontes só são baixados ao abrir a folha antiga
let fonteLegadaPronta = null;
function carregarFonteLegada() {
    if (!fonteLegadaPronta) {
        fonteLegadaPronta = (async () => {
            await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'vendor/fontkit.umd.min.js';
                script.onload = resolve;
                script.onerror = () => reject(new Error('Leitor de fontes não encontrado'));
                document.head.appendChild(script);
            });
            const resposta = await fetch('assets/passagem_plantao/FonteLegada.ttf');
            if (!resposta.ok) throw new Error(`Fonte não encontrada (${resposta.status})`);
            const bytes = await resposta.arrayBuffer();
            document.fonts.add(await new FontFace('Folha Legada', bytes.slice(0), { weight: '700' }).load());
            return { motor: window.fontkit, bytes };
        })().catch(erro => {
            fonteLegadaPronta = null;
            throw erro;
        });
    }
    return fonteLegadaPronta;
}

// --- Troca de versão ---
let passagemGuardados = {}; // O que foi digitado em cada campo, para não se perder na troca

async function trocarVersaoPassagem() {
    if (!passagemEl('data')) return;
    const botao = document.getElementById('btn-passagem-versao');
    const destino = passagemFolha === PASSAGEM_VERSOES.nova ? PASSAGEM_VERSOES.legada : PASSAGEM_VERSOES.nova;
    botao.disabled = true;
    try {
        const pronta = await carregarFolhaPassagem(destino);
        guardarCamposPassagem();
        exibirFolhaPassagem(destino, pronta);
        atualizarSugestoesPassagem();
        restaurarCamposPassagem();
        definirTurnoPassagem(passagemTurno);
        atualizarMarcacoesPassagem();
        preencherDataHoraPassagem();
    } catch (erro) {
        console.error('Erro ao trocar a versão da passagem de plantão:', erro);
        avisoPassagem('Não foi possível trocar a versão. Tente de novo.', true);
    } finally {
        botao.disabled = false;
    }
}

// À noite a mesma lacuna pode ser de outra função (raio-x, caixa), e cada função guarda o seu nome
const chaveGuardadaPassagem = campo => `${campo.id}|${celulaPassagem(campo).grupo || ''}`;

function guardarCamposPassagem() {
    [...passagemFolha.campos, passagemFolha.descricao].forEach(campo => {
        const el = passagemEl(campo.id);
        passagemGuardados[chaveGuardadaPassagem(campo)] = {
            // Situação dos exames: guarda a posição na lista, porque o texto muda de uma folha para a outra
            valor: campo.opcoes ? campo.opcoes.indexOf(el.value) : el.value,
            dados: { ...el.dataset }
        };
    });
}

function restaurarCamposPassagem() {
    [...passagemFolha.campos, passagemFolha.descricao].forEach(campo => {
        const guardado = passagemGuardados[chaveGuardadaPassagem(campo)];
        if (!guardado) return;
        const el = passagemEl(campo.id);
        el.value = campo.opcoes ? (campo.opcoes[guardado.valor] || '') : guardado.valor;
        Object.assign(el.dataset, guardado.dados);
    });
}

function posicionarNaFolha(el, x, y, w, h) {
    el.style.left = (x / passagemFolha.largura * 100) + '%';
    el.style.top = (y / passagemFolha.altura * 100) + '%';
    el.style.width = (w / passagemFolha.largura * 100) + '%';
    el.style.height = (h / passagemFolha.altura * 100) + '%';
}

function criarCamposPassagem() {
    const camada = passagemEl('campos');
    camada.innerHTML = '';

    const adicionarTexto = (campo, tag, altura) => {
        const el = document.createElement(tag);
        el.id = 'passagem-' + campo.id;
        el.className = 'passagem-campo';
        el.autocomplete = 'off';
        if (campo.dica) el.placeholder = campo.dica;
        if (campo.opcoes) {
            el.add(new Option('Selecionar', ''));
            campo.opcoes.forEach(opcao => el.add(new Option(opcao, opcao)));
            el.classList.add('vazio');
        }
        if (passagemEmMaiusculas(campo)) el.style.textTransform = 'uppercase';
        if (campo.centro) el.style.textAlign = 'center';
        if (campo.margem !== undefined) el.style.paddingInline = `calc(${campo.margem} * var(--pt))`;
        const area = areaPassagem(campo);
        posicionarNaFolha(el, area.x, campo.y, area.w, altura);
        const aoDigitar = evento => {
            // Durante a composição de acentos o texto ainda não está pronto
            if (evento.isComposing) return;
            delete el.dataset.daEscala;
            el.dataset.manual = '1';
            validarCampoPassagem(campo);
        };
        el.addEventListener('input', aoDigitar);
        el.addEventListener('compositionend', aoDigitar);
        camada.appendChild(el);

        if (campo.doisPontos) {
            const sinal = document.createElement('span');
            sinal.className = 'passagem-dois-pontos';
            sinal.textContent = ':';
            sinal.setAttribute('aria-hidden', 'true');
            posicionarNaFolha(sinal, campo.doisPontos, campo.y, 4, altura);
            camada.appendChild(sinal);
        }
    };

    const adicionarObjeto = objeto => {
        ['sim', 'nao'].forEach(opcao => {
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.id = `passagem-${objeto.id}-${opcao}`;
            botao.className = 'passagem-marcacao';
            botao.setAttribute('aria-label', `${objeto.label}: ${opcao === 'sim' ? 'sim' : 'não'}`);
            botao.setAttribute('aria-pressed', 'false');
            posicionarNaFolha(botao, objeto[opcao] - 10, objeto.y - 6.5, 20, 13);
            botao.addEventListener('click', () => {
                // Clicar de novo na mesma opção desmarca
                passagemMarcacoes[objeto.id] = passagemMarcacoes[objeto.id] === opcao ? '' : opcao;
                atualizarMarcacoesPassagem();
            });
            camada.appendChild(botao);
        });
    };

    // A ordem de criação define a ordem do Tab: equipe, objetos, pendências, descrição
    passagemFolha.campos.filter(c => c.y < 300).forEach(c => adicionarTexto(c, 'input', c.h));
    passagemFolha.objetos.forEach(adicionarObjeto);
    passagemFolha.campos.filter(c => c.y > 300).forEach(c => adicionarTexto(c, c.opcoes ? 'select' : 'input', c.h));
    Object.entries(passagemFolha.celulasNoite).forEach(([id, celula]) => {
        const campo = passagemFolha.campos.find(c => c.id === id);
        const rotulo = document.createElement('div');
        rotulo.className = 'passagem-rotulo-noite';
        rotulo.textContent = celula.rotulo;
        posicionarNaFolha(rotulo, celula.x, campo.y, celula.w, campo.h);
        camada.appendChild(rotulo);
    });
    adicionarTexto(passagemFolha.descricao, 'textarea', passagemFolha.descricao.linhas * passagemFolha.descricao.alturaLinha);
}

// Automáticas: acertadas ao abrir a tela e de novo no clique de imprimir.
// O que a pessoa digitou à mão fica; se ela apagar, volta a ser automático.
function preencherDataHoraPassagem() {
    if (!passagemEl('data')) return;
    const agora = new Date();
    const valores = {
        data: agora.toLocaleDateString('pt-BR'),
        horario: agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
    Object.entries(valores).forEach(([id, valor]) => {
        const el = passagemEl(id);
        if (!el.dataset.manual || !el.value.trim()) {
            delete el.dataset.manual;
            el.value = valor;
        }
    });
}

function atualizarMarcacoesPassagem() {
    passagemFolha.objetos.forEach(objeto => ['sim', 'nao'].forEach(opcao => {
        const marcado = passagemMarcacoes[objeto.id] === opcao;
        const botao = passagemEl(`${objeto.id}-${opcao}`);
        botao.textContent = marcado ? 'X' : '';
        botao.setAttribute('aria-pressed', String(marcado));
    }));
}

// Sugestões de nomes: reaproveita os profissionais que a Escala Diária já aprendeu
function atualizarSugestoesPassagem() {
    const area = passagemEl('listas');
    area.innerHTML = '';
    new Set([...passagemFolha.campos, ...Object.values(passagemFolha.celulasNoite)].map(c => c.grupo).filter(Boolean)).forEach(grupo => {
        const lista = document.createElement('datalist');
        lista.id = 'passagem-lista-' + grupo;
        (profissionaisCadastrados[grupo] || []).forEach(nome => {
            const opcao = document.createElement('option');
            opcao.value = nome;
            lista.appendChild(opcao);
        });
        area.appendChild(lista);
    });
}

// --- Medição de texto ---
// Remove o que a fonte do PDF não consegue escrever (emojis, por exemplo)
function limparTextoPassagem(texto) {
    const aceitos = new Set(passagemFonte.getCharacterSet());
    return Array.from(texto.replace(/\t/g, ' ')).filter(caractere => {
        if (caractere === '\n') return true;
        return aceitos.has(caractere.codePointAt(0));
    }).join('');
}

// Área horizontal do campo. A observação começa logo depois da situação escolhida
function areaPassagem(campo, textoVazio = 'Selecionar') {
    if (!campo.depoisDe) return { x: campo.x, w: campo.w };
    const situacao = passagemFolha.campos.find(c => c.id === campo.depoisDe);
    const texto = passagemEl(situacao.id).value || textoVazio;
    const largura = passagemFonte.widthOfTextAtSize(texto, passagemFolha.fonte);
    const x = texto ? situacao.x + PASSAGEM_MARGEM + largura + PASSAGEM_MARGEM : situacao.x;
    return { x, w: passagemFolha.bordaDireita - x };
}

// Maior fonte em que o texto cabe na célula, ou null se nem a menor resolver
function tamanhoFontePassagem(texto, largura, { fonte: maior = passagemFolha.fonte, margem = PASSAGEM_MARGEM } = {}) {
    const larguraUtil = largura - margem * 2;
    for (let tamanho = maior; tamanho >= PASSAGEM_FONTE_MINIMA; tamanho -= 0.5) {
        if (passagemFonte.widthOfTextAtSize(texto, tamanho) <= larguraUtil) return tamanho;
    }
    return null;
}

function quebrarDescricaoPassagem(texto) {
    const larguraUtil = passagemFolha.descricao.w - PASSAGEM_MARGEM * 2;
    const cabe = trecho => passagemFonte.widthOfTextAtSize(trecho, passagemFolha.fonte) <= larguraUtil;
    const linhas = [];

    texto.trimEnd().split('\n').forEach(paragrafo => {
        let linha = '';
        paragrafo.split(' ').forEach((palavra, indice) => {
            const tentativa = indice === 0 ? palavra : linha + ' ' + palavra;
            if (cabe(tentativa)) {
                linha = tentativa;
                return;
            }
            if (linha) linhas.push(linha);
            linha = '';
            // Palavra maior que a linha inteira: quebra letra por letra
            Array.from(palavra).forEach(letra => {
                if (!cabe(linha + letra)) {
                    linhas.push(linha);
                    linha = '';
                }
                linha += letra;
            });
        });
        linhas.push(linha);
    });
    return linhas;
}

// Ajusta a fonte na tela e marca em vermelho o que não cabe na folha
function validarCampoPassagem(campo) {
    const el = passagemEl(campo.id);
    const limpo = limparTextoPassagem(el.value);
    if (limpo !== el.value) el.value = limpo;
    if (campo.opcoes) {
        el.classList.toggle('vazio', !el.value);
        const observacao = passagemFolha.campos.find(c => c.depoisDe === campo.id);
        if (passagemEl(observacao.id)) validarCampoPassagem(observacao);
    }

    let cabe;
    if (campo === passagemFolha.descricao) {
        cabe = quebrarDescricaoPassagem(limpo).length <= campo.linhas;
    } else {
        const area = areaPassagem(campo);
        posicionarNaFolha(el, area.x, campo.y, area.w, campo.h);
        const tamanho = tamanhoFontePassagem(textoPassagem(campo, limpo), area.w, campo);
        cabe = tamanho !== null;
        el.style.setProperty('--fonte', tamanho || PASSAGEM_FONTE_MINIMA);
    }
    el.classList.toggle('nao-cabe', !cabe);
    const { label } = celulaPassagem(campo);
    el.setAttribute('aria-label', label);
    el.title = cabe ? label : `${label}: o texto não cabe na folha`;
    return cabe;
}

// --- Puxar equipe da Escala Diária ---
// Quem passa o plantão é a equipe que está saindo. A troca é às 7h e às 19h, e até
// 1h30 depois dela ainda vale a equipe anterior (mesma folga do lembrete da escala).
function turnoSaindoPassagem(agora = new Date()) {
    const hora = new Date(agora.getTime() - 90 * 60 * 1000).getHours();
    return hora >= 7 && hora < 19 ? 'T' : 'N';
}

// Nome curto para dividir uma lacuna: "Ana Souza" vira "Ana" e "Dr. Caio Lima" vira "Dr. Caio"
function primeiroNomePassagem(nome) {
    const partes = nome.split(/\s+/);
    const temTitulo = /^(dra?|enfa?|t[eé]c)\.?$/i.test(partes[0]);
    return partes.slice(0, temTitulo ? 2 : 1).join(' ');
}

// Uma pessoa por lacuna, na ordem; quem sobrar divide a última pelo primeiro nome
function distribuirEquipePassagem(nomes, quantidade) {
    const lacunas = nomes.slice(0, quantidade - 1);
    const ultima = nomes.slice(quantidade - 1);
    if (ultima.length > 1) {
        const curtos = ultima.map(primeiroNomePassagem);
        const repetidos = new Set(curtos.map(n => n.toLowerCase())).size < curtos.length;
        lacunas.push((repetidos ? ultima : curtos).join(' / '));
    } else {
        lacunas.push(...ultima);
    }
    return lacunas;
}

// Deixa a folha no formato do turno: rótulos, sugestões e ícone aceso
function definirTurnoPassagem(turno) {
    const mudou = turno !== passagemTurno;
    passagemTurno = turno;
    passagemEl('campos').classList.toggle('noite', turno === 'N');
    document.querySelectorAll('.passagem-lateral .btn-turno-img').forEach(botao => {
        botao.classList.toggle('active', botao.dataset.sufixo === turno);
    });

    [...passagemFolha.campos, passagemFolha.descricao].forEach(campo => {
        const el = passagemEl(campo.id);
        // Sai quem é do outro turno e quem ficaria embaixo de um rótulo que não é o seu
        if (mudou && (el.dataset.daEscala || passagemFolha.celulasNoite[campo.id])) {
            el.value = '';
            delete el.dataset.daEscala;
        }
        const { grupo } = celulaPassagem(campo);
        if (grupo) el.setAttribute('list', 'passagem-lista-' + grupo);
        validarCampoPassagem(campo);
    });
}

function equipeDaEscala(turno) {
    // De manhã, "noite" é a do dia anterior, que a escala de hoje já não guarda
    const noitePassada = turno === 'N' && new Date().getHours() < 12 ? obterNoiteAnteriorEscala() : null;
    const dados = noitePassada || escalaDados;
    return passagemFolha.equipe[turno].map(({ de, para }) => ({
        para,
        nomes: de.map(base => (dados[base + turno] || '').trim()).filter(Boolean)
    }));
}

// Os nomes surgem de um blur, um depois do outro, na ordem de leitura da folha.
// É só visual: o valor já está no campo, então dá para imprimir ou digitar na hora.
function revelarEquipePassagem(ids) {
    const campos = passagemFolha.campos.filter(c => ids.includes(c.id)).sort((a, b) => a.y - b.y || a.x - b.x);
    campos.forEach(campo => passagemEl(campo.id).getAnimations().forEach(animacao => animacao.cancel()));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    campos.filter(campo => passagemEl(campo.id).value).forEach((campo, ordem) => {
        passagemEl(campo.id).animate([
            { opacity: 0, filter: 'blur(10px)', transform: 'scale(1.12)' },
            { opacity: 1, filter: 'blur(0)', transform: 'none' }
        ], { duration: 750, delay: ordem * 80, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' });
    });
}

function puxarEscalaParaPassagem(turno = turnoSaindoPassagem()) {
    if (!passagemFonte || !passagemEl('data')) return;
    definirTurnoPassagem(turno);

    const temNomes = equipe => equipe.some(grupo => grupo.nomes.length);
    const equipe = equipeDaEscala(turno);
    if (!temNomes(equipe)) {
        const outro = turno === 'T' ? 'N' : 'T';
        avisoPassagem(`A Escala Diária está sem nomes no turno da ${PASSAGEM_TURNOS[turno]}. ` + (temNomes(equipeDaEscala(outro))
            ? `Só tem no da ${PASSAGEM_TURNOS[outro]}.`
            : 'Preencha a escala primeiro.'), true);
        return;
    }

    equipe.forEach(({ para, nomes }) => {
        const lacunas = distribuirEquipePassagem(nomes, para.length);
        para.forEach((id, indice) => {
            const el = passagemEl(id);
            if (lacunas[indice]) {
                el.value = lacunas[indice];
                el.dataset.daEscala = '1';
            } else if (el.dataset.daEscala) {
                // Nome que saiu da escala desde a última vez; o que foi digitado à mão fica
                el.value = '';
                delete el.dataset.daEscala;
            }
            validarCampoPassagem(passagemFolha.campos.find(c => c.id === id));
        });
    });
    revelarEquipePassagem(equipe.flatMap(grupo => grupo.para));
    avisoPassagem(`Equipe da ${PASSAGEM_TURNOS[turno]} preenchida. Confira os nomes.`);
}

// --- Limpeza ---
function passagemTemConteudo() {
    if (!passagemEl('data')) return false;
    return Object.values(passagemMarcacoes).some(Boolean) ||
        Object.entries(passagemGuardados).some(([chave, { valor }]) => !passagemEl(chave.split('|')[0]) && String(valor).trim()) ||
        [...passagemFolha.campos.filter(c => c.id !== 'data' && c.id !== 'horario'), passagemFolha.descricao]
            .some(c => passagemEl(c.id).value.trim());
}

function alternarPopoverLimparPassagem(abrir = passagemEl('popover-limpar').hidden) {
    passagemEl('popover-limpar').hidden = !abrir;
}

// Clicar fora fecha a confirmação
document.addEventListener('click', evento => {
    if (!evento.target.closest('#passagem-popover-limpar, #btn-passagem-limpar')) alternarPopoverLimparPassagem(false);
});

function limparPassagem() {
    if (!passagemEl('data')) return;
    alternarPopoverLimparPassagem(false);
    [...passagemFolha.campos, passagemFolha.descricao].forEach(campo => {
        passagemEl(campo.id).value = '';
        delete passagemEl(campo.id).dataset.daEscala;
        validarCampoPassagem(campo);
    });
    passagemMarcacoes = {};
    passagemGuardados = {};
    atualizarMarcacoesPassagem();
    preencherDataHoraPassagem();
}

// Como nada é salvo, avisa antes de recarregar ou fechar com a folha preenchida
window.addEventListener('beforeunload', evento => {
    if (passagemTemConteudo()) {
        evento.preventDefault();
        evento.returnValue = '';
    }
});

// --- Geração do PDF ---
async function gerarPdfPassagem() {
    const resposta = await fetch(passagemFolha.url);
    if (!resposta.ok) throw new Error(`Modelo não encontrado (${resposta.status})`);
    const pdfDoc = await PDFLib.PDFDocument.load(await resposta.arrayBuffer());
    const fonte = await passagemFolha.embutirFonte(pdfDoc);
    const pagina = pdfDoc.getPage(0);

    // O modelo foi recortado, então a origem da página não é (0, 0)
    const recorte = pagina.getCropBox();
    const escrever = (texto, x, yCentro, tamanho) => pagina.drawText(texto, {
        x: recorte.x + x,
        y: recorte.y + recorte.height - yCentro - tamanho * passagemFolha.meiaMaiuscula,
        size: tamanho,
        font: fonte
    });

    if (passagemTurno === 'N') {
        Object.entries(passagemFolha.celulasNoite).forEach(([id, celula]) => {
            const { y, h } = passagemFolha.campos.find(c => c.id === id);
            // Cobre o rótulo impresso sem encostar nas linhas da tabela
            pagina.drawRectangle({
                x: recorte.x + celula.x + 0.75,
                y: recorte.y + recorte.height - y - h + 0.75,
                width: celula.w - 1.5,
                height: h - 1.5,
                color: PDFLib.rgb(1, 1, 1)
            });
            const largura = fonte.widthOfTextAtSize(celula.rotulo, passagemFolha.fonte);
            escrever(celula.rotulo, celula.x + (celula.w - largura) / 2, y + h / 2, passagemFolha.fonte);
        });
    }

    passagemFolha.campos.forEach(campo => {
        if (campo.doisPontos) escrever(':', campo.doisPontos, campo.y + campo.h / 2, passagemFolha.fonte);
        const texto = textoPassagem(campo, passagemEl(campo.id).value.trim());
        if (!texto) return;
        const area = areaPassagem(campo, '');
        const tamanho = tamanhoFontePassagem(texto, area.w, campo);
        const x = campo.centro
            ? area.x + (area.w - fonte.widthOfTextAtSize(texto, tamanho)) / 2
            : area.x + (campo.margem ?? PASSAGEM_MARGEM);
        escrever(texto, x, campo.y + campo.h / 2, tamanho);
    });

    passagemFolha.objetos.forEach(objeto => {
        const opcao = passagemMarcacoes[objeto.id];
        if (opcao) escrever('X', objeto[opcao] - fonte.widthOfTextAtSize('X', passagemFolha.fonte) / 2, objeto.y, passagemFolha.fonte);
    });

    const d = passagemFolha.descricao;
    quebrarDescricaoPassagem(passagemEl(d.id).value).map(l => l.trim()).forEach((linha, i) => {
        const x = d.x + (d.w - fonte.widthOfTextAtSize(linha, passagemFolha.fonte)) / 2;
        if (linha) escrever(linha, x, d.y + d.alturaLinha * (i + 0.5), passagemFolha.fonte);
    });

    return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

// Impressão direta pelo iframe oculto, igual às guias SADT
async function imprimirPassagem() {
    if (!passagemFonte || !passagemEl('data')) return;
    preencherDataHoraPassagem();

    const invalidos = [...passagemFolha.campos, passagemFolha.descricao].filter(c => !validarCampoPassagem(c));
    if (invalidos.length) {
        passagemEl(invalidos[0].id).focus();
        avisoPassagem(`O texto não cabe na folha: ${invalidos.map(c => celulaPassagem(c).label).join(', ')}.`, true);
        return;
    }

    const botao = document.getElementById('btn-passagem-imprimir');
    botao.disabled = true;
    try {
        const url = URL.createObjectURL(await gerarPdfPassagem());
        const iframe = obterIframeImpressao();
        iframe.onload = () => setTimeout(() => {
            try {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
            } catch (e) {
                window.open(url, '_blank');
            }
        }, 300);
        iframe.src = url;
    } catch (erro) {
        console.error('Erro ao imprimir a passagem de plantão:', erro);
        avisoPassagem('Não foi possível imprimir. Tente de novo.', true);
    } finally {
        botao.disabled = false;
    }
}

// --- Aviso flutuante ---
function avisoPassagem(mensagem, erro = false) {
    document.querySelectorAll('.toast-whatsapp').forEach(t => t.remove());
    const toast = document.createElement('div');
    toast.className = 'toast-whatsapp passagem-aviso';
    toast.setAttribute('role', 'status');
    toast.style.color = erro ? '#dc3545' : '#198754';
    toast.style.fontSize = '0.9rem';
    toast.style.fontWeight = '600';
    toast.textContent = mensagem;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}
