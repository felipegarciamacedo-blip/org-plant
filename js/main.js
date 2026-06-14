/**
 * ============================================================
 *  ORG PLANT — main.js
 *  Script principal do painel interativo para o Concurso Agrinho
 * ============================================================
 */

// ---- ESTADO DA APLICAÇÃO ----------------------------------
const state = {
  selectedPlant: { emoji: '🌽', name: 'Milho' },
  lots: [],                // Array de objetos { id, planted, plant, name }
  totalLots: 25,
  darkMode: false,
  bigFont: false,
};

// ---- MOCK DATA: preços de mercado -------------------------
const marketData = [
  { crop: '🌽 Milho',     price: 87.50,  variation: +2.3,  trend: 'up'   },
  { crop: '🍅 Tomate',    price: 132.00, variation: -1.8,  trend: 'down' },
  { crop: '🍓 Morango',   price: 210.00, variation: +0.5,  trend: 'up'   },
  { crop: '🥕 Cenoura',   price: 68.00,  variation: 0.0,   trend: 'flat' },
  { crop: '🌱 Soja',  price: 145.00, variation: +3.1,  trend: 'up'   },
  { crop: '🫘 Feijão',    price: 320.00, variation: -0.9,  trend: 'down' },
];

// Mapa de preços por nome (para a calculadora)
const priceMap = {
  Milho:    87.50,
  Tomate:   132.00,
  Morango:  210.00,
  Cenoura:  68.00,
  Girassol: 145.00,
  Feijão:   320.00,
};

// Mock de alertas climáticos por cultura
const climateAlerts = {
  Milho: [
    { type: 'warn',   icon: '💨', msg: 'Ventos fortes previstos. Risco de acamamento na lavoura de Milho.' },
    { type: 'ok',     icon: '☀️', msg: 'Temperatura dentro da faixa ideal para desenvolvimento do Milho.' },
  ],
  Tomate: [
    { type: 'danger', icon: '❄️', msg: 'Alerta de geada para os próximos dias na sua cultura de Tomate!' },
    { type: 'warn',   icon: '🌧️', msg: 'Chuvas intensas podem favorecer doenças fúngicas no Tomate. Monitore.' },
  ],
  Morango: [
    { type: 'warn',   icon: '🌡️', msg: 'Temperatura elevada acima de 30°C pode reduzir a produção de Morango.' },
    { type: 'ok',     icon: '💧', msg: 'Umidade do solo adequada para o desenvolvimento do Morango.' },
  ],
  Cenoura: [
    { type: 'ok',     icon: '🌤️', msg: 'Condições climáticas favoráveis para a Cenoura nessa semana.' },
    { type: 'warn',   icon: '🌧️', msg: 'Solo encharcado pode deformar raízes. Verifique a drenagem.' },
  ],
  Girassol: [
    { type: 'ok',     icon: '☀️', msg: 'Insolação elevada é ótima para o Girassol. Continue o monitoramento.' },
    { type: 'warn',   icon: '💨', msg: 'Rajadas de vento podem tombar plantas jovens de Girassol.' },
  ],
  Feijão: [
    { type: 'danger', icon: '🌧️', msg: 'Excesso de chuva no período de floração pode comprometer o Feijão!' },
    { type: 'ok',     icon: '🌡️', msg: 'Temperatura noturna adequada para fixação de vagens no Feijão.' },
  ],
};

// ---- SELETORES DE ELEMENTOS DO DOM ------------------------
const producerNameInput = document.getElementById('producerName');
const welcomeNameEl     = document.getElementById('welcomeName');
const toggleDarkBtn     = document.getElementById('toggleDark');
const toggleFontBtn     = document.getElementById('toggleFont');
const navBtns           = document.querySelectorAll('.nav-btn');
const tabPanels         = document.querySelectorAll('.tab-panel');
const fieldGrid         = document.getElementById('fieldGrid');
const plantBtns         = document.querySelectorAll('.plant-btn');
const plantedCountEl    = document.getElementById('plantedCount');
const statPlantedEl     = document.getElementById('statPlanted');
const statEmptyEl       = document.getElementById('statEmpty');
const clearFieldBtn     = document.getElementById('clearFieldBtn');
const weatherForm       = document.getElementById('weatherForm');
const weatherResultEl   = document.getElementById('weatherResult');
const priceTableBody    = document.getElementById('priceTableBody');
const calcCropEl        = document.getElementById('calcCrop');
const calcBagsEl        = document.getElementById('calcBags');
const calcCostEl        = document.getElementById('calcCost');
const grossRevenueEl    = document.getElementById('grossRevenue');
const totalCostEl       = document.getElementById('totalCost');
const netProfitEl       = document.getElementById('netProfit');
const refreshPricesBtn  = document.getElementById('refreshPricesBtn');

// ==========================================================
// MÓDULO 1 — NOME DO PRODUTOR
// ==========================================================
function initProducerName() {
  producerNameInput.addEventListener('input', () => {
    const name = producerNameInput.value.trim();
    welcomeNameEl.textContent = name !== '' ? name : 'Produtor';
    saveState();
  });
}

// ==========================================================
// MÓDULO 2 — CONFIGURAÇÕES VISUAIS
// ==========================================================
function initDarkMode() {
  toggleDarkBtn.addEventListener('click', () => {
    state.darkMode = !state.darkMode;
    document.body.classList.toggle('dark-mode', state.darkMode);
    toggleDarkBtn.textContent = state.darkMode ? '☀️' : '🌙';
    saveState();
  });
}

function initFontToggle() {
  toggleFontBtn.addEventListener('click', () => {
    state.bigFont = !state.bigFont;
    document.body.classList.toggle('big-font', state.bigFont);
    toggleFontBtn.textContent = state.bigFont ? '🔡' : '🔤';
    saveState();
  });
}

// ==========================================================
// MÓDULO 3 — NAVEGAÇÃO
// ==========================================================
function initTabs() {
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      navBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      tabPanels.forEach((panel) => panel.classList.remove('active'));
      document.getElementById(`tab-${targetTab}`).classList.add('active');
    });
  });
}

// ==========================================================
// MÓDULO 4 — GESTÃO DO TERRENO
// ==========================================================
function initLots() {
  state.lots = Array.from({ length: state.totalLots }, (_, i) => ({
    id: i, 
    planted: false, 
    plantImg: null, // Garanta que a propriedade exista desde o início
    name: null
  }));
}
function renderFieldGrid() {
  fieldGrid.innerHTML = '';
  state.lots.forEach((lot) => {
    const cell = document.createElement('div');
    cell.classList.add('lot');
    
    // Verificação de segurança: só mostra a imagem se ela existir
    if (lot.planted && lot.plantImg) {
      cell.classList.add('planted');
      cell.innerHTML = `<img src="${lot.plantImg}" class="plant-icon"><span>${lot.name}</span>`;
    }
    
    cell.addEventListener('click', () => handleLotClick(lot.id));
    fieldGrid.appendChild(cell);
  });
  updateCounters();
}

function handleLotClick(id) {
  const lot = state.lots[id];
  // Mudamos a lógica de comparação para usar a imagem (plantImg)
  if (lot.planted && lot.plantImg === state.selectedPlant.img) {
    lot.planted = false; lot.plantImg = null; lot.name = null;
  } else {
    lot.planted = true; 
    lot.plantImg = state.selectedPlant.img; 
    lot.name = state.selectedPlant.name;
  }
  renderFieldGrid();
  saveState();
}
function initPlantSelector() {
  plantBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      plantBtns.forEach((b) => b.classList.remove('active-plant'));
      btn.classList.add('active-plant');
      
      // Captura o elemento de imagem dentro do botão
      const imgEl = btn.querySelector('img');
      
      if (imgEl) {
        // Pega exatamente o caminho que está no HTML (ex: assets/tomate.jpg)
        state.selectedPlant = { 
          img: imgEl.getAttribute('src'), 
          name: btn.dataset.name 
        };
      }
    });
  });
}

function initClearField() {
  clearFieldBtn.addEventListener('click', () => {
    if (confirm('Limpar tudo?')) {
      state.lots.forEach(l => { 
        l.planted = false; 
        l.plantImg = null; // Corrigido
        l.name = null; 
      });
      renderFieldGrid();
      saveState();
    }
  });
}

function updateCounters() {
  const planted = state.lots.filter(l => l.planted).length;
  plantedCountEl.textContent = planted;
  statPlantedEl.textContent = planted;
  statEmptyEl.textContent = state.totalLots - planted;
}

// // ==========================================================
// MÓDULO 5 — CLIMA (CORRIGIDO)
// ==========================================================
function initWeatherForm() {
  const weatherForm = document.getElementById('weatherForm');
  if (weatherForm) { // Verifica se o formulário existe no HTML
    weatherForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const crop = document.getElementById('cropSelect').value;
      const date = document.getElementById('plantingDate').value;
      if (!date) {
        weatherResultEl.innerHTML = '<div class="weather-alert">📅 Informe a data!</div>';
      } else {
        const alerts = climateAlerts[crop] || [];
        weatherResultEl.innerHTML = alerts.length === 0 ? `<div>✅ Nenhuma restrição para ${crop}.</div>` : 
                                    alerts.map(a => `<div>${a.icon} ${a.msg}</div>`).join('');
      }
      weatherResultEl.hidden = false;
    });
  }
}
//==========================================================
// MÓDULO 6 — MERCADO
// ==========================================================
function renderPriceTable() {
  priceTableBody.innerHTML = marketData.map(item => `
    <tr>
      <td><strong>${item.crop}</strong></td>
      <td>R$ ${item.price.toFixed(2).replace('.', ',')}</td>
      <td class="${item.variation > 0 ? 'variation-up' : 'variation-down'}">${item.variation > 0 ? '+' : ''}${item.variation.toFixed(1)}%</td>
      <td>${item.trend === 'up' ? '📈' : '📉'}</td>
    </tr>
  `).join('');
}

function initProfitCalculator() {
  const calc = () => {
    const crop = calcCropEl.value;
    const bags = Math.max(0, parseFloat(calcBagsEl.value) || 0);
    const cost = Math.max(0, parseFloat(calcCostEl.value) || 0);
    const price = priceMap[crop] || 0;
    const gross = bags * price;
    const net = gross - cost;
    grossRevenueEl.textContent = formatCurrency(gross);
    totalCostEl.textContent = formatCurrency(cost);
    netProfitEl.textContent = formatCurrency(net);
    netProfitEl.style.color = net < 0 ? 'var(--clr-red)' : 'var(--clr-green-dark)';
  };
  [calcCropEl, calcBagsEl, calcCostEl].forEach(el => el.addEventListener('input', calc));
}

function initRefreshPrices() {
  refreshPricesBtn.addEventListener('click', () => {
    marketData.forEach(item => {
      const v = (Math.random() * 4 - 2);
      item.variation = v; item.price *= (1 + v/100);
      priceMap[item.crop.split(' ')[1]] = item.price;
    });
    renderPriceTable();
    refreshPricesBtn.textContent = '✅ Atualizado!';
    setTimeout(() => refreshPricesBtn.textContent = '🔄 Atualizar Preços', 1500);
  });
}

function formatCurrency(v) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ==========================================================
// MÓDULO 7 — PERSISTÊNCIA
// ==========================================================
function saveState() {
  localStorage.setItem('orgPlantState', JSON.stringify({
    producerName: producerNameInput.value,
    lots: state.lots,
    darkMode: state.darkMode,
    bigFont: state.bigFont,
  }));
}

function loadState() {
  const saved = localStorage.getItem('orgPlantState');
  if (saved) {
    const data = JSON.parse(saved);
    producerNameInput.value = data.producerName || '';
    welcomeNameEl.textContent = data.producerName || 'Produtor';
    state.lots = data.lots || [];
    state.darkMode = !!data.darkMode;
    state.bigFont = !!data.bigFont;
    document.body.classList.toggle('dark-mode', state.darkMode);
    document.body.classList.toggle('big-font', state.bigFont);
    toggleDarkBtn.textContent = state.darkMode ? '☀️' : '🌙';
    toggleFontBtn.textContent = state.bigFont ? '🔡' : '🔤';
  }
}

function init() {
  loadState();
  initProducerName(); initDarkMode(); initFontToggle(); initTabs();
  if (state.lots.length === 0) initLots();
  renderFieldGrid(); initPlantSelector(); initClearField();
  initWeatherForm(); renderPriceTable(); initProfitCalculator(); initRefreshPrices();
}

document.addEventListener('DOMContentLoaded', init);

const dropdownBtn = document.getElementById('dropdownBtn');
const dropdownContent = document.getElementById('dropdownContent');
const selectedText = document.getElementById('selectedText');

// Alterna a abertura do menu
dropdownBtn.addEventListener('click', () => {
    dropdownContent.classList.toggle('show');
});

// Captura a escolha do item
document.querySelectorAll('.dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
        selectedText.innerHTML = item.innerHTML; // Atualiza o botão com a imagem e texto
        dropdownContent.classList.remove('show'); // Fecha o menu
        
        // Dica: use o atributo 'data-value' para salvar no seu banco de dados
        const valorEscolhido = item.getAttribute('data-value');
        console.log("Cultura selecionada:", valorEscolhido);
    });
});

