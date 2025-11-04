// Sistema de Gerenciamento - Conserta Fácil

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// Estado da aplicação
let currentUser = null;
let orders = [];
let users = [];

// Inicializar aplicação
function initializeApp() {
    loadData();
    setupEventListeners();
    checkAuth();
}

// Carregar dados do localStorage
function loadData() {
    const savedOrders = localStorage.getItem('orders');
    const savedUsers = localStorage.getItem('users');
    
    orders = savedOrders ? JSON.parse(savedOrders) : [];
    users = savedUsers ? JSON.parse(savedUsers) : [];
    
    // Criar usuários padrão se não existirem
    if (users.length === 0) {
        createDefaultUsers();
    }
}

// Criar usuários padrão
function createDefaultUsers() {
    const defaultUsers = [
        {
            id: '1',
            name: 'João Cliente',
            email: 'cliente@teste.com',
            password: '123456',
            role: 'cliente'
        },
        {
            id: '2',
            name: 'Maria Técnica',
            email: 'tecnico@teste.com',
            password: '123456',
            role: 'tecnico'
        },
        {
            id: '3',
            name: 'Pedro Gestor',
            email: 'gestor@teste.com',
            password: '123456',
            role: 'gestor'
        }
    ];
    
    users = defaultUsers;
    saveData();
}

// Salvar dados no localStorage
function saveData() {
    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('users', JSON.stringify(users));
}

// Configurar event listeners
function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('register-screen');
    });
    
    // Registro
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('login-screen');
    });
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    document.getElementById('logout-btn-tecnico').addEventListener('click', handleLogout);
    document.getElementById('logout-btn-gestor').addEventListener('click', handleLogout);
    
    // Planilha de controle (apenas se os elementos existirem)
    const filterStatus = document.getElementById('filter-status');
    const refreshSheet = document.getElementById('refresh-sheet');
    if (filterStatus) {
        filterStatus.addEventListener('change', () => loadControlSheet());
    }
    if (refreshSheet) {
        refreshSheet.addEventListener('click', () => loadControlSheet());
    }
    
    // Novo pedido
    document.getElementById('new-order-btn').addEventListener('click', () => {
        showModal('new-order-modal');
    });
    
    document.getElementById('new-order-form').addEventListener('submit', handleNewOrder);
    
    // Tabs técnico
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            loadTecnicoOrders(e.target.dataset.tab);
        });
    });
    
    // Fechar modais
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            closeModal();
        });
    });
    
    // Fechar modal ao clicar fora
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    });
}

// Verificar autenticação
function checkAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showScreen('login-screen');
    }
}

// Manipular login
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showNotification('Login realizado com sucesso!', 'success');
        showDashboard();
    } else {
        showNotification('Email ou senha incorretos!', 'error');
    }
}

// Manipular registro
function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    
    // Verificar se email já existe
    if (users.find(u => u.email === email)) {
        showNotification('Email já cadastrado!', 'error');
        return;
    }
    
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        role
    };
    
    users.push(newUser);
    saveData();
    
    showNotification('Conta criada com sucesso!', 'success');
    showScreen('login-screen');
    document.getElementById('login-email').value = email;
}

// Manipular logout
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showScreen('login-screen');
    showNotification('Logout realizado com sucesso!', 'info');
}

// Mostrar dashboard baseado no tipo de usuário
function showDashboard() {
    if (!currentUser) return;
    
    switch(currentUser.role) {
        case 'cliente':
            document.getElementById('cliente-name').textContent = currentUser.name;
            showScreen('cliente-screen');
            loadClienteOrders();
            break;
        case 'tecnico':
            document.getElementById('tecnico-name').textContent = currentUser.name;
            showScreen('tecnico-screen');
            loadTecnicoOrders('pendentes');
            break;
        case 'gestor':
            document.getElementById('gestor-name').textContent = currentUser.name;
            showScreen('gestor-screen');
            loadGestorDashboard();
            break;
    }
}

// Mostrar tela específica
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Carregar pedidos do cliente
function loadClienteOrders() {
    const clienteOrders = orders.filter(o => o.clienteId === currentUser.id);
    const container = document.getElementById('cliente-orders');
    
    if (clienteOrders.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Você ainda não possui pedidos. Crie um novo pedido!</p></div>';
        return;
    }
    
    container.innerHTML = clienteOrders.map(order => createOrderCard(order)).join('');
    
    // Adicionar event listeners
    document.querySelectorAll('.order-card').forEach(card => {
        card.addEventListener('click', () => {
            const orderId = card.dataset.orderId;
            showOrderDetails(orderId);
        });
    });
}

// Carregar pedidos do técnico
function loadTecnicoOrders(filter = 'pendentes') {
    let tecnicoOrders = [];
    
    switch(filter) {
        case 'pendentes':
            tecnicoOrders = orders.filter(o => 
                o.status === 'pendente' || 
                o.status === 'diagnostico' || 
                o.status === 'orcamento'
            );
            break;
        case 'em-andamento':
            tecnicoOrders = orders.filter(o => 
                o.status === 'aprovado' || 
                o.status === 'em-conserto'
            );
            break;
        case 'concluidos':
            tecnicoOrders = orders.filter(o => 
                o.status === 'concluido' || 
                o.status === 'pronto' ||
                o.status === 'reparo-recusado'
            );
            break;
    }
    
    const container = document.getElementById('tecnico-orders');
    
    if (tecnicoOrders.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Nenhum pedido encontrado.</p></div>';
        return;
    }
    
    container.innerHTML = tecnicoOrders.map(order => createOrderCard(order)).join('');
    
    // Adicionar event listeners
    document.querySelectorAll('.order-card').forEach(card => {
        card.addEventListener('click', () => {
            const orderId = card.dataset.orderId;
            showOrderDetails(orderId, 'tecnico');
        });
    });
}

// Carregar dashboard do gestor
function loadGestorDashboard() {
    // Atualizar estatísticas
    document.getElementById('total-orders').textContent = orders.length;
    document.getElementById('pending-orders').textContent = 
        orders.filter(o => o.status === 'pendente' || o.status === 'diagnostico').length;
    document.getElementById('in-progress-orders').textContent = 
        orders.filter(o => o.status === 'aprovado' || o.status === 'em-conserto').length;
    document.getElementById('completed-orders').textContent = 
        orders.filter(o => o.status === 'concluido' || o.status === 'pronto').length;
    
    // Carregar planilha de controle
    loadControlSheet();
    
    // Carregar todos os pedidos
    const container = document.getElementById('gestor-orders');
    
    if (orders.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Nenhum pedido cadastrado ainda.</p></div>';
        return;
    }
    
    container.innerHTML = orders.map(order => createOrderCard(order)).join('');
    
    // Adicionar event listeners
    document.querySelectorAll('.order-card').forEach(card => {
        card.addEventListener('click', () => {
            const orderId = card.dataset.orderId;
            showOrderDetails(orderId, 'gestor');
        });
    });
}

// Verificar se cliente tem direito a desconto (3º pedido)
function hasDiscount(clienteId, currentOrderId = null) {
    const clienteOrders = orders.filter(o => 
        o.clienteId === clienteId && 
        o.id !== currentOrderId && // Excluir o pedido atual
        (o.status === 'concluido' || o.pagamentoRealizado)
    );
    return clienteOrders.length === 2; // Se já tem 2 concluídos, o próximo é o 3º
}

// Calcular valor com desconto
function calculateDiscount(order) {
    if (!order.orcamento) return { valorOriginal: 0, desconto: 0, valorFinal: 0, temDesconto: false };
    
    const valorOriginal = order.orcamento.valor;
    const temDesconto = hasDiscount(order.clienteId, order.id) && order.status === 'pronto';
    const desconto = temDesconto ? valorOriginal * 0.25 : 0;
    const valorFinal = valorOriginal - desconto;
    
    return {
        valorOriginal,
        desconto,
        valorFinal,
        temDesconto
    };
}

// Carregar planilha de controle por modelo
function loadControlSheet() {
    const filterSelect = document.getElementById('filter-status');
    if (!filterSelect) return; // Se não estiver na tela do gestor, não carregar
    
    const filterStatus = filterSelect.value;
    
    // Filtrar pedidos baseado no status selecionado
    let filteredOrders = [];
    
    switch(filterStatus) {
        case 'all':
            filteredOrders = orders;
            break;
        case 'concluido':
            filteredOrders = orders.filter(o => o.status === 'concluido');
            break;
        case 'pronto':
            filteredOrders = orders.filter(o => o.status === 'pronto');
            break;
        case 'finalizados':
            filteredOrders = orders.filter(o => o.status === 'concluido' || o.status === 'pronto');
            break;
        case 'reparo-recusado':
            filteredOrders = orders.filter(o => o.status === 'reparo-recusado');
            break;
        default:
            filteredOrders = orders;
    }
    
    // Agrupar por modelo e contar
    const modelStats = {};
    
    filteredOrders.forEach(order => {
        const model = order.deviceModel || 'Não especificado';
        if (!modelStats[model]) {
            modelStats[model] = 0;
        }
        modelStats[model]++;
    });
    
    // Converter para array e ordenar por quantidade (decrescente)
    const modelArray = Object.entries(modelStats)
        .map(([model, count]) => ({ model, count }))
        .sort((a, b) => b.count - a.count);
    
    // Calcular total
    const total = modelArray.reduce((sum, item) => sum + item.count, 0);
    
    // Renderizar tabela
    const tbody = document.getElementById('sheet-body');
    const totalCell = document.getElementById('total-assistencias');
    
    if (modelArray.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    Nenhum pedido encontrado para o filtro selecionado.
                </td>
            </tr>
        `;
        totalCell.innerHTML = '<strong>0</strong>';
        return;
    }
    
    tbody.innerHTML = modelArray.map((item, index) => {
        const percentage = total > 0 ? ((item.count / total) * 100).toFixed(1) : 0;
        const isTop = index < 3; // Destacar os 3 primeiros
        const rowClass = isTop ? 'top-model' : '';
        const badge = index === 0 ? ' 🥇' : index === 1 ? ' 🥈' : index === 2 ? ' 🥉' : '';
        return `
            <tr class="${rowClass}">
                <td>${item.model}${badge}</td>
                <td>${item.count}</td>
                <td>
                    ${percentage}%
                    <div class="percentage-bar">
                        <div class="percentage-fill" style="width: ${percentage}%"></div>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    totalCell.innerHTML = `<strong>${total}</strong>`;
}

// Criar card de pedido
function createOrderCard(order) {
    const cliente = users.find(u => u.id === order.clienteId);
    const statusLabels = {
        'pendente': 'Pendente',
        'diagnostico': 'Em Diagnóstico',
        'orcamento': 'Aguardando Orçamento',
        'aprovado': 'Aprovado',
        'em-conserto': 'Em Conserto',
        'concluido': 'Concluído',
        'pronto': 'Aguardando Pagamento',
        'reparo-recusado': 'Reparo Recusado - Aguardando Retirada'
    };
    
    const isPaymentPending = order.status === 'pronto' && order.orcamento;
    let paymentBadge = '';
    if (isPaymentPending) {
        const discountInfo = calculateDiscount(order);
        if (discountInfo.temDesconto) {
            paymentBadge = `<div style="margin-top: 0.5rem; padding: 0.5rem; background: #d1fae5; border-radius: 6px; text-align: center; border-left: 3px solid var(--secondary-color);">
                <div style="margin-bottom: 0.25rem;">
                    <strong style="color: #065f46;">🎉 Desconto de 25%!</strong>
                </div>
                <div style="font-size: 0.875rem; color: #065f46; margin-bottom: 0.25rem;">
                    <span style="text-decoration: line-through; color: var(--text-secondary);">R$ ${discountInfo.valorOriginal.toFixed(2).replace('.', ',')}</span>
                    <span style="font-weight: 700; color: var(--secondary-color); margin-left: 0.5rem;">R$ ${discountInfo.valorFinal.toFixed(2).replace('.', ',')}</span>
                </div>
            </div>`;
        } else {
            paymentBadge = `<div style="margin-top: 0.5rem; padding: 0.5rem; background: #fef3c7; border-radius: 6px; text-align: center;">
                <strong style="color: #92400e;">💰 Pagamento Pendente: R$ ${order.orcamento.valor.toFixed(2).replace('.', ',')}</strong>
            </div>`;
        }
    }
    
    return `
        <div class="order-card ${isPaymentPending ? 'payment-pending' : ''}" data-order-id="${order.id}">
            <div class="order-header">
                <span class="order-id">#${order.id.slice(-6)}</span>
                <span class="order-status status-${order.status}">${statusLabels[order.status]}</span>
            </div>
            <div class="order-info">
                <h3>${order.deviceModel}</h3>
                <p>${order.problem.substring(0, 60)}${order.problem.length > 60 ? '...' : ''}</p>
            </div>
            ${paymentBadge}
            <div class="order-meta">
                <span>Cliente: ${cliente ? cliente.name : 'N/A'}</span>
                <span>${formatDate(order.createdAt)}</span>
            </div>
        </div>
    `;
}

// Manipular novo pedido
function handleNewOrder(e) {
    e.preventDefault();
    const deviceModel = document.getElementById('device-model').value;
    const problem = document.getElementById('device-problem').value;
    
    const newOrder = {
        id: Date.now().toString(),
        clienteId: currentUser.id,
        deviceModel,
        problem,
        status: 'pendente',
        createdAt: new Date().toISOString(),
        timeline: [
            {
                step: 'Pedido Criado',
                date: new Date().toISOString(),
                description: 'Pedido registrado no sistema',
                active: true
            }
        ],
        diagnostico: null,
        orcamento: null,
        tecnicoId: null
    };
    
    orders.push(newOrder);
    saveData();
    
    showNotification('Pedido criado com sucesso!', 'success');
    closeModal();
    document.getElementById('new-order-form').reset();
    loadClienteOrders();
    
    // Notificar técnicos
    notifyTecnicos('Novo pedido aguardando diagnóstico!');
}

// Mostrar detalhes do pedido
function showOrderDetails(orderId, viewType = 'cliente') {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const cliente = users.find(u => u.id === order.clienteId);
    const tecnico = order.tecnicoId ? users.find(u => u.id === order.tecnicoId) : null;
    
    const statusLabels = {
        'pendente': 'Pendente',
        'diagnostico': 'Em Diagnóstico',
        'orcamento': 'Aguardando Orçamento',
        'aprovado': 'Aprovado',
        'em-conserto': 'Em Conserto',
        'concluido': 'Concluído',
        'pronto': 'Aguardando Pagamento',
        'reparo-recusado': 'Reparo Recusado - Aguardando Retirada'
    };
    
    let detailsHTML = `
        <div class="order-details">
            <div class="detail-section">
                <h3>Informações do Pedido</h3>
                <div class="detail-row">
                    <label>ID do Pedido:</label>
                    <span>#${order.id.slice(-6)}</span>
                </div>
                <div class="detail-row">
                    <label>Status:</label>
                    <span class="order-status status-${order.status}">${statusLabels[order.status]}</span>
                </div>
                <div class="detail-row">
                    <label>Cliente:</label>
                    <span>${cliente ? cliente.name : 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <label>Modelo:</label>
                    <span>${order.deviceModel}</span>
                </div>
                <div class="detail-row">
                    <label>Problema:</label>
                    <span>${order.problem}</span>
                </div>
                <div class="detail-row">
                    <label>Data de Criação:</label>
                    <span>${formatDate(order.createdAt)}</span>
                </div>
            </div>
            
            <div class="detail-section">
                <h3>Linha do Tempo</h3>
                <div class="timeline">
    `;
    
    order.timeline.forEach((item, index) => {
        const isActive = index === order.timeline.length - 1;
        detailsHTML += `
            <div class="timeline-item ${isActive ? 'active' : ''}">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                    <h4>${item.step}</h4>
                    <p>${item.description}</p>
                    <p style="font-size: 0.75rem; color: var(--text-secondary);">${formatDate(item.date)}</p>
                </div>
            </div>
        `;
    });
    
    detailsHTML += `
                </div>
            </div>
    `;
    
    // Mostrar diagnóstico e orçamento se existirem
    if (order.diagnostico) {
        detailsHTML += `
            <div class="detail-section">
                <h3>Diagnóstico</h3>
                <p>${order.diagnostico}</p>
            </div>
        `;
    }
    
    if (order.orcamento) {
        detailsHTML += `
            <div class="detail-section">
                <h3>Orçamento</h3>
                <div class="detail-row">
                    <label>Valor:</label>
                    <span style="font-size: 1.5rem; font-weight: 700; color: var(--primary-color);">
                        R$ ${order.orcamento.valor.toFixed(2).replace('.', ',')}
                    </span>
                </div>
                <div class="detail-row">
                    <label>Prazo:</label>
                    <span>${order.orcamento.prazo} dias</span>
                </div>
                ${order.orcamento.descricao ? `<p style="margin-top: 1rem;">${order.orcamento.descricao}</p>` : ''}
            </div>
        `;
    }
    
    // Seção informativa para reparo recusado
    if (order.status === 'reparo-recusado') {
        detailsHTML += `
            <div class="detail-section" style="background: #fee2e2; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #991b1b;">
                <h3 style="color: #991b1b; margin-bottom: 1rem;">📦 Pedido Finalizado</h3>
                <div style="background: white; padding: 1rem; border-radius: 6px;">
                    <p style="color: #991b1b; margin: 0; font-weight: 600;">
                        O orçamento foi recusado. O pedido está finalizado e o aparelho está aguardando retirada na assistência técnica.
                    </p>
                    <p style="color: var(--text-secondary); margin-top: 0.5rem; margin-bottom: 0; font-size: 0.875rem;">
                        Entre em contato com a assistência técnica para agendar a retirada do seu aparelho.
                    </p>
                </div>
            </div>
        `;
    }
    
    // Seção destacada de pagamento pendente
    if (order.status === 'pronto' && order.orcamento) {
        const discountInfo = calculateDiscount(order);
        
        detailsHTML += `
            <div class="detail-section" style="background: #fef3c7; padding: 1.5rem; border-radius: 8px; border-left: 4px solid var(--warning-color);">
                <h3 style="color: #92400e; margin-bottom: 1rem;">💰 Pagamento Pendente</h3>
                <div style="background: white; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
                    ${discountInfo.temDesconto ? `
                        <div style="background: #d1fae5; padding: 0.75rem; border-radius: 6px; margin-bottom: 1rem; border-left: 4px solid var(--secondary-color);">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                <span style="font-size: 1.5rem;">🎉</span>
                                <strong style="color: #065f46;">Desconto de 25% Aplicado!</strong>
                            </div>
                            <p style="font-size: 0.875rem; color: #065f46; margin: 0;">
                                Parabéns! Este é seu 3º pedido. Você ganhou um desconto especial!
                            </p>
                        </div>
                    ` : ''}
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <span style="font-size: 0.875rem; color: var(--text-secondary);">Valor Original:</span>
                        <span style="font-size: 1.1rem; font-weight: 600; color: var(--text-secondary); ${discountInfo.temDesconto ? 'text-decoration: line-through;' : ''}">
                            R$ ${discountInfo.valorOriginal.toFixed(2).replace('.', ',')}
                        </span>
                    </div>
                    ${discountInfo.temDesconto ? `
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <span style="font-size: 0.875rem; color: var(--text-secondary);">Desconto (25%):</span>
                            <span style="font-size: 1.1rem; font-weight: 600; color: var(--secondary-color);">
                                - R$ ${discountInfo.desconto.toFixed(2).replace('.', ',')}
                            </span>
                        </div>
                    ` : ''}
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; padding-top: 0.5rem; border-top: 2px solid var(--border-color);">
                        <span style="font-size: 1rem; font-weight: 600; color: var(--text-primary);">Valor a Pagar:</span>
                        <span style="font-size: 2rem; font-weight: 700; color: ${discountInfo.temDesconto ? 'var(--secondary-color)' : 'var(--warning-color)'};">
                            R$ ${discountInfo.valorFinal.toFixed(2).replace('.', ',')}
                        </span>
                    </div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary); margin: 0;">
                        Seu aparelho está pronto para retirada. Realize o pagamento para finalizar.
                    </p>
                </div>
            </div>
        `;
    }
    
    // Ações baseadas no tipo de visualização
    detailsHTML += '<div class="action-buttons">';
    
    if (viewType === 'tecnico') {
        if (order.status === 'pendente') {
            detailsHTML += `
                <button class="btn btn-primary" onclick="iniciarDiagnostico('${order.id}')">
                    Iniciar Diagnóstico
                </button>
            `;
        } else if (order.status === 'diagnostico') {
            detailsHTML += `
                <button class="btn btn-primary" onclick="criarOrcamento('${order.id}')">
                    Criar Orçamento
                </button>
            `;
        } else if (order.status === 'aprovado') {
            detailsHTML += `
                <button class="btn btn-success" onclick="iniciarConserto('${order.id}')">
                    Iniciar Conserto
                </button>
            `;
        } else if (order.status === 'em-conserto') {
            detailsHTML += `
                <button class="btn btn-success" onclick="finalizarConserto('${order.id}')">
                    Finalizar Conserto
                </button>
            `;
        }
    } else if (viewType === 'cliente') {
        if (order.status === 'orcamento') {
            detailsHTML += `
                <button class="btn btn-success" onclick="aprovarOrcamento('${order.id}')">
                    Aprovar Orçamento
                </button>
                <button class="btn btn-danger" onclick="rejeitarOrcamento('${order.id}')">
                    Rejeitar
                </button>
            `;
        } else if (order.status === 'pronto') {
            const discountInfo = calculateDiscount(order);
            const valorPagamento = discountInfo.valorFinal.toFixed(2).replace('.', ',');
            const badgeDesconto = discountInfo.temDesconto ? ' 🎉' : '';
            detailsHTML += `
                <button class="btn btn-success" onclick="realizarPagamento('${order.id}')" style="font-size: 1.1rem; padding: 1rem; background: ${discountInfo.temDesconto ? 'var(--secondary-color)' : 'var(--secondary-color)'}; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);">
                    💳 Pagar R$ ${valorPagamento}${badgeDesconto}
                </button>
                ${discountInfo.temDesconto ? `
                    <p style="text-align: center; margin-top: 0.5rem; color: var(--secondary-color); font-size: 0.875rem; font-weight: 600;">
                        Desconto de 25% aplicado!
                    </p>
                ` : ''}
            `;
        } else if (order.status === 'reparo-recusado') {
            detailsHTML += `
                <div style="background: #fee2e2; padding: 1rem; border-radius: 8px; border-left: 4px solid #991b1b; text-align: center;">
                    <p style="margin: 0; color: #991b1b; font-weight: 600;">
                        📦 Pedido finalizado. Seu aparelho está aguardando retirada na assistência técnica.
                    </p>
                </div>
            `;
        }
    }
    
    detailsHTML += '</div></div>';
    
    document.getElementById('order-details-content').innerHTML = detailsHTML;
    showModal('order-details-modal');
}

// Ações do Técnico
function iniciarDiagnostico(orderId) {
    const diagnostico = prompt('Digite o diagnóstico do problema:');
    if (!diagnostico) return;
    
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'diagnostico';
    order.diagnostico = diagnostico;
    order.tecnicoId = currentUser.id;
    order.timeline.push({
        step: 'Diagnóstico Realizado',
        date: new Date().toISOString(),
        description: diagnostico,
        active: true
    });
    
    saveData();
    showNotification('Diagnóstico registrado com sucesso!', 'success');
    closeModal();
    loadTecnicoOrders('pendentes');
    notifyCliente(order.clienteId, 'Diagnóstico realizado! Verifique o orçamento.');
}

function criarOrcamento(orderId) {
    const valor = parseFloat(prompt('Digite o valor do conserto (R$):'));
    if (isNaN(valor) || valor <= 0) {
        showNotification('Valor inválido!', 'error');
        return;
    }
    
    const prazo = parseInt(prompt('Digite o prazo em dias:'));
    if (isNaN(prazo) || prazo <= 0) {
        showNotification('Prazo inválido!', 'error');
        return;
    }
    
    const descricao = prompt('Descrição do orçamento (opcional):') || '';
    
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'orcamento';
    order.orcamento = {
        valor,
        prazo,
        descricao
    };
    order.timeline.push({
        step: 'Orçamento Criado',
        date: new Date().toISOString(),
        description: `Orçamento de R$ ${valor.toFixed(2).replace('.', ',')} - Prazo: ${prazo} dias`,
        active: true
    });
    
    saveData();
    showNotification('Orçamento criado com sucesso!', 'success');
    closeModal();
    loadTecnicoOrders('pendentes');
    notifyCliente(order.clienteId, 'Orçamento disponível! Verifique e aprove ou rejeite.');
}

function iniciarConserto(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'em-conserto';
    order.timeline.push({
        step: 'Conserto Iniciado',
        date: new Date().toISOString(),
        description: 'Aparelho em conserto',
        active: true
    });
    
    saveData();
    showNotification('Conserto iniciado!', 'success');
    closeModal();
    loadTecnicoOrders('em-andamento');
    notifyCliente(order.clienteId, 'Seu aparelho está em conserto!');
}

function finalizarConserto(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'pronto';
    order.timeline.push({
        step: 'Conserto Finalizado',
        date: new Date().toISOString(),
        description: 'Conserto finalizado com sucesso. Aguardando pagamento.',
        active: true
    });
    order.timeline.push({
        step: 'Aguardando Pagamento',
        date: new Date().toISOString(),
        description: `Pagamento de R$ ${order.orcamento ? order.orcamento.valor.toFixed(2).replace('.', ',') : '0,00'} pendente`,
        active: true
    });
    
    // Verificar desconto antes de notificar
    const discountInfo = calculateDiscount(order);
    const valorPagar = discountInfo.valorFinal.toFixed(2).replace('.', ',');
    const mensagemNotificacao = discountInfo.temDesconto 
        ? `Conserto finalizado! 🎉 Você ganhou 25% de desconto por ser seu 3º pedido! Valor original: R$ ${discountInfo.valorOriginal.toFixed(2).replace('.', ',')}. Valor com desconto: R$ ${valorPagar}. Realize o pagamento para retirar seu aparelho.`
        : `Conserto finalizado! Realize o pagamento de R$ ${valorPagar} para retirar seu aparelho.`;
    
    saveData();
    showNotification('Conserto finalizado! Cliente pode realizar o pagamento.', 'success');
    closeModal();
    loadTecnicoOrders('concluidos');
    notifyCliente(order.clienteId, mensagemNotificacao);
}

function marcarPronto(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'pronto';
    order.timeline.push({
        step: 'Pronto para Retirada',
        date: new Date().toISOString(),
        description: 'Aparelho pronto para retirada. Aguardando pagamento.',
        active: true
    });
    
    // Verificar desconto antes de notificar
    const discountInfo = calculateDiscount(order);
    const valorPagar = discountInfo.valorFinal.toFixed(2).replace('.', ',');
    const mensagemNotificacao = discountInfo.temDesconto 
        ? `Seu aparelho está pronto para retirada! 🎉 Você ganhou 25% de desconto por ser seu 3º pedido! Valor original: R$ ${discountInfo.valorOriginal.toFixed(2).replace('.', ',')}. Valor com desconto: R$ ${valorPagar}.`
        : `Seu aparelho está pronto para retirada! Realize o pagamento de R$ ${valorPagar}.`;
    
    saveData();
    showNotification('Pedido marcado como pronto!', 'success');
    closeModal();
    loadTecnicoOrders('concluidos');
    notifyCliente(order.clienteId, mensagemNotificacao);
}

// Ações do Cliente
function aprovarOrcamento(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'aprovado';
    order.timeline.push({
        step: 'Orçamento Aprovado',
        date: new Date().toISOString(),
        description: 'Cliente aprovou o orçamento',
        active: true
    });
    
    saveData();
    showNotification('Orçamento aprovado!', 'success');
    closeModal();
    loadClienteOrders();
    notifyTecnicos('Orçamento aprovado! Inicie o conserto.');
}

function rejeitarOrcamento(orderId) {
    if (!confirm('Tem certeza que deseja rejeitar este orçamento? O pedido será finalizado e aguardará retirada do aparelho.')) return;
    
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = 'reparo-recusado';
    order.timeline.push({
        step: 'Reparo Recusado',
        date: new Date().toISOString(),
        description: 'Cliente rejeitou o orçamento. Aguardando retirada do aparelho.',
        active: true
    });
    
    saveData();
    showNotification('Orçamento rejeitado. Pedido finalizado. Aguardando retirada do aparelho.', 'info');
    closeModal();
    loadClienteOrders();
    notifyTecnicos('Orçamento rejeitado. Aparelho aguardando retirada pelo cliente.');
}

function realizarPagamento(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order || !order.orcamento) return;
    
    const discountInfo = calculateDiscount(order);
    const valorPago = discountInfo.valorFinal;
    const mensagemPagamento = discountInfo.temDesconto 
        ? `Confirmar pagamento de R$ ${valorPago.toFixed(2).replace('.', ',')}?\n\n🎉 Desconto de 25% aplicado!\nValor original: R$ ${discountInfo.valorOriginal.toFixed(2).replace('.', ',')}\nDesconto: R$ ${discountInfo.desconto.toFixed(2).replace('.', ',')}`
        : `Confirmar pagamento de R$ ${valorPago.toFixed(2).replace('.', ',')}?`;
    
    if (confirm(mensagemPagamento)) {
        order.status = 'concluido';
        order.pagamentoRealizado = true;
        order.valorPago = valorPago;
        order.descontoAplicado = discountInfo.temDesconto;
        if (discountInfo.temDesconto) {
            order.valorOriginal = discountInfo.valorOriginal;
            order.valorDesconto = discountInfo.desconto;
        }
        order.timeline.push({
            step: 'Pagamento Realizado',
            date: new Date().toISOString(),
            description: discountInfo.temDesconto 
                ? `Pagamento de R$ ${valorPago.toFixed(2).replace('.', ',')} realizado (com desconto de 25%)`
                : `Pagamento de R$ ${valorPago.toFixed(2).replace('.', ',')} realizado`,
            active: true
        });
        
        saveData();
        const mensagemSucesso = discountInfo.temDesconto 
            ? `🎉 Pagamento realizado com sucesso! Desconto de 25% aplicado!`
            : 'Pagamento realizado com sucesso!';
        showNotification(mensagemSucesso, 'success');
        closeModal();
        loadClienteOrders();
        notifyTecnicos('Pagamento realizado! Pedido finalizado.');
    }
}

// Utilitários
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('notifications-container');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <p>${message}</p>
        <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    container.appendChild(notification);
    
    // Remover automaticamente após 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function notifyCliente(clienteId, message) {
    const cliente = users.find(u => u.id === clienteId);
    if (cliente && cliente.role === 'cliente') {
        // Em produção, isso poderia ser um sistema de notificações push
        console.log(`Notificação para ${cliente.name}: ${message}`);
    }
}

function notifyTecnicos(message) {
    const tecnicos = users.filter(u => u.role === 'tecnico');
    tecnicos.forEach(tecnico => {
        console.log(`Notificação para ${tecnico.name}: ${message}`);
    });
}

// Disponibilizar funções globalmente
window.iniciarDiagnostico = iniciarDiagnostico;
window.criarOrcamento = criarOrcamento;
window.iniciarConserto = iniciarConserto;
window.finalizarConserto = finalizarConserto;
window.marcarPronto = marcarPronto;
window.aprovarOrcamento = aprovarOrcamento;
window.rejeitarOrcamento = rejeitarOrcamento;
window.realizarPagamento = realizarPagamento;
