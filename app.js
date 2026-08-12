if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch((error) => {
            console.error('Erro ao registrar o service worker:', error);
        });
    });
}

const STORAGE_KEY = 'patrimonios';
let patrimonios = [];
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;

    const installBtn = document.getElementById('installBtn');
    if (installBtn) {
        installBtn.hidden = false;
    }
});

// Carregando
document.addEventListener('DOMContentLoaded', () => {
    carregaPatrimonios();
    renderizaPatrimonios();

    const patrimonioForm = document.getElementById('patrimonioForm');
    if (patrimonioForm) {
        patrimonioForm.addEventListener('submit', adicionarPatrimonio);
    }

    const installBtn = document.getElementById('installBtn');
    if (installBtn) {
        installBtn.addEventListener('click', async () => {
            if (!deferredPrompt) return;

            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            installBtn.hidden = true;
        });
    }
});

// carrega Patrimonios do localStorage
function carregaPatrimonios() {
    const dados = localStorage.getItem(STORAGE_KEY);
    patrimonios = dados ? JSON.parse(dados) : [];
}

// renderiza Patrimonios na tela
function renderizaPatrimonios() {
    const lista = document.getElementById('patrimonioList');
    if (!lista) return;

    if (patrimonios.length === 0) {
        lista.innerHTML = '<p class="empty">Nenhum patrimônio registrado.</p>';
        return;
    }

    lista.innerHTML = patrimonios.map((p) => `
        <div class="patrimonio-item">
            <strong>${escapeHtml(p.numero)}</strong>
            <p>${escapeHtml(p.descricao)}</p>
            <div class="patrimonio-actions">
                <button class="btn ${p.conferido ? 'btn-success checked' : 'btn-warning'}"
                    onclick="alterarConferencia('${p.id}')">
                    ${p.conferido ? 'Conferido' : 'não Conferido'}
                </button>

                <button class="btn btn-delete" onclick="deletarPatrimonio('${p.id}')">
                    Remover
                </button>
            </div>
        </div>
    `).join('');
}

// alternar TOGGLE do formulário
function toggleSection() {
    const formSection = document.getElementById('formSection');
    if (!formSection) return;

    formSection.classList.toggle('visible');

    if (formSection.classList.contains('visible')) {
        const numeroInput = document.getElementById('numeroPatrimonio');
        if (numeroInput) numeroInput.focus();
    }
}

function toggleFormSection() {
    toggleSection();
}

function togleFormSection() {
    toggleSection();
}

// Notificação temporária
function mostrarNotificacao(mensagem) {
    const el = document.createElement('div');
    el.textContent = mensagem;
    el.className = 'toast';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}

// grava no localStorage
function salvarPatrimonios() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patrimonios));
}

// adiciona novo registro
function adicionarPatrimonio(e) {
    e.preventDefault();

    const numeroPatrimonio = document.getElementById('numeroPatrimonio')?.value.trim() || '';
    const descricao = document.getElementById('descricao')?.value.trim() || '';

    if (!numeroPatrimonio || !descricao) {
        alert('Preencha todos os campos!');
        return;
    }

    if (patrimonios.some((p) => p.numero === numeroPatrimonio)) {
        alert('Já existe um patrimônio com este número!');
        return;
    }

    const novoPatrimonio = {
        id: Date.now(),
        numero: numeroPatrimonio,
        descricao,
        conferido: false,
        dataCriacao: new Date().toLocaleString('pt-BR'),
        dataConferencia: null,
    };

    patrimonios.push(novoPatrimonio);
    salvarPatrimonios();

    const patrimonioForm = document.getElementById('patrimonioForm');
    if (patrimonioForm) patrimonioForm.reset();

    toggleSection();
    renderizaPatrimonios();
    mostrarNotificacao('Patrimônio adicionado!');
}

function alterarConferencia(id) {
    const patrimonio = patrimonios.find((p) => String(p.id) === String(id));
    if (!patrimonio) return;

    patrimonio.conferido = !patrimonio.conferido;
    patrimonio.dataConferencia = patrimonio.conferido ? new Date().toLocaleString('pt-BR') : null;

    salvarPatrimonios();
    renderizaPatrimonios();

    const status = patrimonio.conferido ? 'conferido' : 'marcado como não conferido';
    mostrarNotificacao(`Patrimônio ${status}`);
}

// Deletar
function deletarPatrimonio(id) {
    if (confirm('Tem certeza que deseja apagar este patrimônio?')) {
        patrimonios = patrimonios.filter((p) => String(p.id) !== String(id));
        salvarPatrimonios();
        renderizaPatrimonios();
        mostrarNotificacao('Patrimônio removido com sucesso!');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}