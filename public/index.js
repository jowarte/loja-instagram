/* ==========================================================================
   Noé I.A - Interactive Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initFAQ();
    initKanbanClickFallback();
    loadDynamicPlans();
});

/* ==========================================================================
   1. Interactive Tabs System
   ========================================================================== */
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');

            // Remove active states
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active states to current tab
            btn.classList.add('active');
            const targetContent = document.getElementById(tabId);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

/* ==========================================================================
   2. WhatsApp Simulator Widget Logic
   ========================================================================== */
const chatBody = document.getElementById('chat-body');
const chatInput = document.getElementById('chat-input');
const phoneStatus = document.querySelector('.phone-status');

// Predefined answers from the AI representing TechCorp
const botAnswers = {
    "Qual o valor da mensalidade da TechCorp?": "Nossa mensalidade para a TechCorp começa em R$ 97 no Plano Iniciante, mas o Plano Growth (nosso mais vendido) custa R$ 197 e inclui 3 agentes de IA e CRM completo! Qual o tamanho da sua equipe?",
    "Vocês dão garantia no serviço?": "Com certeza! Oferecemos 7 dias de garantia incondicional no Noé I.A. Se você não notar uma melhora nítida na velocidade de atendimento e organização, devolvemos 100% do seu dinheiro. Quer começar um teste?",
    "Como faço para contratar agora?": "Perfeito! Você pode escolher um plano logo abaixo na seção de Preços e terá acesso imediato ao painel. Deseja que eu te envie o link direto para o Plano Growth?"
};

function formatTime() {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
}

function handleChatSubmit(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function sendQuickMessage(text) {
    chatInput.value = text;
    sendMessage();
}

function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Add user message (Outgoing)
    appendMessage(text, 'outgoing');
    chatInput.value = '';

    // Simulate Typing Status
    phoneStatus.textContent = 'digitando...';

    // Scroll to bottom
    scrollToBottom();

    // Determine Response
    let responseText = "Excelente pergunta! Como sou o Noé I.A, eu aprendo sobre a empresa com base nos manuais de treinamento carregados. Qualquer dúvida que tiver sobre nossos serviços, funis ou automações, estou aqui para responder 24h por dia!";
    
    // Check if user message matches any key exactly or partially
    for (const key in botAnswers) {
        if (text.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(text.toLowerCase())) {
            responseText = botAnswers[key];
            break;
        }
    }

    // Delay response to feel natural
    setTimeout(() => {
        appendMessage(responseText, 'incoming');
        phoneStatus.textContent = 'Online';
        scrollToBottom();
    }, 1500);
}

function appendMessage(text, type) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;
    
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = text;
    
    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = formatTime();
    
    msgDiv.appendChild(textDiv);
    msgDiv.appendChild(timeSpan);
    chatBody.appendChild(msgDiv);
}

function scrollToBottom() {
    chatBody.scrollTop = chatBody.scrollHeight;
}

/* ==========================================================================
   3. CRM Kanban Widget Logic (Drag & Drop + Click Fallback)
   ========================================================================== */
function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.id);
}

function drop(ev, columnId) {
    ev.preventDefault();
    const data = ev.dataTransfer.getData("text");
    const card = document.getElementById(data);
    moveCard(card, columnId);
}

function moveCard(card, columnId) {
    const targetColumn = document.getElementById(columnId);
    if (card && targetColumn) {
        const cardsContainer = targetColumn.querySelector('.kanban-cards');
        cardsContainer.appendChild(card);
        
        // Update column counts
        updateKanbanCounts();
        
        // Trigger specific events based on destination
        const crmLog = document.getElementById('crm-log');
        const leadName = card.querySelector('h5').textContent;
        
        if (columnId === 'col-won') {
            crmLog.innerHTML = `🎉 <strong>Sucesso:</strong> Lead <strong>${leadName}</strong> movido para <strong>Contratado</strong>! <br><span style="color: var(--accent-teal)">Gatilho Disparado: Mensagem de Boas-vindas e dados de acesso enviados via WhatsApp!</span>`;
            crmLog.style.borderLeftColor = 'var(--accent-teal)';
            crmLog.style.backgroundColor = 'rgba(20, 184, 166, 0.08)';
        } else if (columnId === 'col-contact') {
            crmLog.innerHTML = `💬 Lead <strong>${leadName}</strong> movido para <strong>Em Contato</strong>. <br>Gatilho: Iniciado sequência de mensagens de nutrição pela IA.`;
            crmLog.style.borderLeftColor = 'var(--accent-blue)';
            crmLog.style.backgroundColor = 'rgba(99, 102, 241, 0.08)';
        } else {
            crmLog.innerHTML = `Leads organizados no CRM. Mova um cartão para "Contratado" para testar o gatilho automático.`;
            crmLog.style.borderLeftColor = 'var(--accent-blue)';
            crmLog.style.backgroundColor = 'rgba(99, 102, 241, 0.08)';
        }
    }
}

function initKanbanClickFallback() {
    const cards = document.querySelectorAll('.kanban-card');
    const columns = document.querySelectorAll('.kanban-column');

    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            e.stopPropagation(); // Evita clique na coluna
            
            const wasSelected = card.classList.contains('selected');
            
            // Limpa seleções anteriores
            cards.forEach(c => {
                c.classList.remove('selected');
                c.style.borderColor = '';
            });
            
            if (!wasSelected) {
                card.classList.add('selected');
                card.style.borderColor = 'var(--accent-purple)'; // visual feedback
            }
        });
    });

    columns.forEach(col => {
        col.addEventListener('click', () => {
            const selectedCard = document.querySelector('.kanban-card.selected');
            if (selectedCard) {
                moveCard(selectedCard, col.id);
                selectedCard.classList.remove('selected');
                selectedCard.style.borderColor = '';
            }
        });
    });
}

function updateKanbanCounts() {
    const cols = ['col-new', 'col-contact', 'col-won'];
    cols.forEach(colId => {
        const col = document.getElementById(colId);
        const countSpan = document.getElementById(`count-${colId.split('-')[1]}`);
        if (col && countSpan) {
            const cards = col.querySelectorAll('.kanban-card');
            countSpan.textContent = cards.length;
        }
    });
}

/* ==========================================================================
   4. Quiz Funnel Widget Logic
   ========================================================================== */
let quizData = {
    faturamento: '',
    gargalo: '',
    nome: '',
    email: '',
    whatsapp: ''
};

function nextQuizStep(step, val) {
    if (step === 1) {
        quizData.faturamento = val;
        document.getElementById('step-1').classList.remove('active');
        document.getElementById('step-2').classList.add('active');
        document.getElementById('quiz-progress').style.width = '60%';
    } else if (step === 2) {
        quizData.gargalo = val;
        document.getElementById('step-2').classList.remove('active');
        document.getElementById('step-3').classList.add('active');
        document.getElementById('quiz-progress').style.width = '90%';
    }
}

function finishQuiz() {
    const nameInput = document.getElementById('quiz-name').value.trim();
    const emailInput = document.getElementById('quiz-email').value.trim();
    const phoneInput = document.getElementById('quiz-phone').value.trim();
    
    if (!nameInput || !emailInput || !phoneInput) {
        alert('Por favor, preencha todos os campos para receber o diagnóstico.');
        return;
    }
    
    quizData.nome = nameInput;
    quizData.email = emailInput;
    quizData.whatsapp = phoneInput;
    
    // Classify lead based on billing
    const badge = document.getElementById('lead-badge');
    const feedbackText = document.getElementById('quiz-feedback-text');
    
    if (quizData.faturamento === 'Mais de R$ 50 mil') {
        badge.textContent = 'CLASSIFICAÇÃO: LEADS PREMIUM (Alta Prioridade)';
        badge.className = 'lead-class-badge';
        badge.style.backgroundColor = 'rgba(20, 184, 166, 0.15)';
        badge.style.color = 'var(--accent-teal)';
        feedbackText.innerHTML = `Olá, <strong>${quizData.nome}</strong>. Seu diagnóstico aponta que sua empresa perde em média <strong>R$ 15.000/mês</strong> por falta de automação. <br>Um especialista da nossa equipe entrará em contato em menos de 5 minutos!`;
    } else {
        badge.textContent = 'CLASSIFICAÇÃO: LEADS EM ESCALA';
        badge.className = 'lead-class-badge';
        badge.style.backgroundColor = 'rgba(99, 102, 241, 0.15)';
        badge.style.color = 'var(--accent-blue)';
        feedbackText.innerHTML = `Olá, <strong>${quizData.nome}</strong>. Obrigado por responder! Identificamos gargalos em <strong>"${quizData.gargalo}"</strong>. Acabamos de disparar os materiais de apoio e o link de teste para seu WhatsApp.`;
    }
    
    document.getElementById('step-3').classList.remove('active');
    document.getElementById('step-result').classList.add('active');
    document.getElementById('quiz-progress').style.width = '100%';
}

function resetQuiz() {
    // Clear inputs
    document.getElementById('quiz-name').value = '';
    document.getElementById('quiz-email').value = '';
    document.getElementById('quiz-phone').value = '';
    
    // Reset state
    document.getElementById('step-result').classList.remove('active');
    document.getElementById('step-1').classList.add('active');
    document.getElementById('quiz-progress').style.width = '25%';
}

/* ==========================================================================
   5. Pricing Toggle (Monthly vs Yearly)
   ========================================================================== */
function toggleBilling() {
    const isYearly = document.getElementById('billing-checkbox').checked;
    
    const priceIniciante = document.getElementById('price-iniciante');
    const priceGrowth = document.getElementById('price-growth');
    const priceScale = document.getElementById('price-scale');
    
    const labelMonthly = document.getElementById('billing-monthly');
    const labelYearly = document.getElementById('billing-yearly');
    
    if (isYearly) {
        // 20% discount applied to annual billing
        priceIniciante.textContent = '78';
        priceGrowth.textContent = '158';
        priceScale.textContent = '318';
        
        labelYearly.classList.add('active');
        labelMonthly.classList.remove('active');
    } else {
        priceIniciante.textContent = '97';
        priceGrowth.textContent = '197';
        priceScale.textContent = '397';
        
        labelMonthly.classList.add('active');
        labelYearly.classList.remove('active');
    }
}

/* ==========================================================================
   6. FAQ Accordion Logic
   ========================================================================== */
function initFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(q => {
        q.addEventListener('click', () => {
            const faqItem = q.parentElement;
            
            // Toggle current item
            faqItem.classList.toggle('active');
            
            // Close others
            const allItems = document.querySelectorAll('.faq-item');
            allItems.forEach(item => {
                if (item !== faqItem) {
                    item.classList.remove('active');
                }
            });
        });
    });
}

/* ==========================================================================
   Load Dynamic Plans
   ========================================================================== */
async function loadDynamicPlans() {
    try {
        const response = await fetch('/api/public/plans');
        const data = await response.json();
        
        if (data.success && data.plans && data.plans.length > 0) {
            const pricingGrid = document.querySelector('.pricing-grid');
            if (!pricingGrid) return;
            
            pricingGrid.innerHTML = '';
            
            data.plans.forEach(plan => {
                const isRecommended = plan.popular ? 'recommended' : '';
                const badge = plan.popular ? '<div class="badge-recommended">MAIS VENDIDO</div>' : '';
                const btnClass = plan.popular ? 'btn-primary glowing-btn' : 'btn-outline';
                
                let featuresHtml = '';
                
                const addFeature = (condition, text) => {
                    if (condition) {
                        featuresHtml += `<li><i class="ph ph-check"></i> ${text}</li>`;
                    } else {
                        featuresHtml += `<li><i class="ph ph-x text-red"></i> <span class="text-zinc-500">${text}</span></li>`;
                    }
                };

                addFeature(plan.maxAgents > 0, plan.maxAgents + ' Agente(s) de IA');
                addFeature(plan.hasCRM, 'CRM Inteligente');
                addFeature(plan.hasFunnelAndCRM, 'Funis de Quiz Interativos');
                addFeature(plan.hasWpFake, 'Simulador de WhatsApp');
                addFeature(plan.hasRotation, 'Rodízio de Números');
                addFeature(plan.hasVipSupport, 'Suporte Prioritário');
                
                const card = `
                    <div class="pricing-card ${isRecommended}">
                        ${badge}
                        <div class="plan-header">
                            <h3>${plan.title}</h3>
                            <p>${plan.description || 'Impulsione sua operação.'}</p>
                            <div class="plan-price">
                                <span class="currency">R$</span>
                                <span class="price-val">${plan.priceMonthly || 0}</span>
                                <span class="period">/mês</span>
                            </div>
                        </div>
                        <ul class="plan-features">
                            ${featuresHtml}
                        </ul>
                        <div class="plan-action">
                            <a href="/auth/login?signup=true&plan=${plan.id}" class="btn ${btnClass} btn-full">Começar Agora</a>
                        </div>
                    </div>
                `;
                pricingGrid.innerHTML += card;
            });
        }
    } catch (error) {
        console.error('Erro ao carregar planos:', error);
    }
}
