// Elementos da DOM
const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('fromCurrency');
const toCurrency = document.getElementById('toCurrency');
const swapBtn = document.getElementById('swapBtn');
const resultDisplay = document.getElementById('resultDisplay');
const feedback = document.getElementById('feedback');

// Mapeamento de moedas para Locales (para formatar certinho com Intl)
const currencyLocales = {
    BRL: 'pt-BR',
    USD: 'en-US',
    EUR: 'de-DE',
    GBP: 'en-GB',
    JPY: 'ja-JP'
};

// --- HACKER NÍVEL 3: LocalStorage ---
// Carrega as últimas moedas escolhidas ao abrir o site
document.addEventListener('DOMContentLoaded', () => {
    const savedFrom = localStorage.getItem('fromCurrency');
    const savedTo = localStorage.getItem('toCurrency');

    if (savedFrom) fromCurrency.value = savedFrom;
    if (savedTo) toCurrency.value = savedTo;
});

// Salva as moedas no LocalStorage sempre que houver mudança
function saveToLocalStorage() {
    localStorage.setItem('fromCurrency', fromCurrency.value);
    localStorage.setItem('toCurrency', toCurrency.value);
}

// --- HACKER NÍVEL 1: Botão de Inversão ---
swapBtn.addEventListener('click', () => {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    
    saveToLocalStorage();
    convertCurrency(); // Recalcula na hora
});

// A Função Principal de Conversão
async function convertCurrency() {
    const amount = amountInput.value;
    const from = fromCurrency.value;
    const to = toCurrency.value;

    // Prevenção de Erros (Critério de Aceite)
    if (amount === '' || isNaN(amount) || amount <= 0) {
        feedback.innerText = "Insira um valor válido.";
        resultDisplay.innerText = "---";
        resultDisplay.classList.remove('loading');
        return;
    }

    // Feedback Visual de Carregamento (Critério de Aceite)
    feedback.innerText = "Consultando o mercado financeiro...";
    resultDisplay.innerText = "Calculando...";
    resultDisplay.classList.add('loading');

    try {
        // Fase 1 e 3: Fetch na API (Usando endpoint público grátis com base no USD)
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await response.json();

        // O DESAFIO MATEMÁTICO (Cross-Rate Math)
        // A API retorna tudo com base no Dólar (USD). 
        // 1. Descobrimos quanto vale 1 USD na Moeda de Origem e na de Destino.
        const rateFrom = data.rates[from]; 
        const rateTo = data.rates[to];

        // 2. Lógica: Converte o valor de origem para Dólar (divisão) 
        // e depois do Dólar para a Moeda de Destino (multiplicação).
        const amountInUSD = amount / rateFrom;
        const convertedAmount = amountInUSD * rateTo;

        // Fase 4: Polimento com Intl.NumberFormat
        const locale = currencyLocales[to];
        const formattedResult = new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: to
        }).format(convertedAmount);

        // Exibe o resultado final
        feedback.innerText = `1 ${from} = ${(rateTo / rateFrom).toFixed(4)} ${to}`;
        resultDisplay.innerText = formattedResult;
        resultDisplay.classList.remove('loading');

    } catch (error) {
        console.error("Erro na API:", error);
        feedback.innerText = "Erro ao buscar taxas de câmbio.";
        resultDisplay.innerText = "Erro";
        resultDisplay.classList.remove('loading');
    }
}

// --- HACKER NÍVEL 2: Reatividade Total ---
// Usando 'debounce' (um pequeno atraso) para não derrubar a API enquanto o usuário digita rápido
let timeoutId;
amountInput.addEventListener('input', () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(convertCurrency, 500); // Aguarda 500ms após parar de digitar
});

// Atualiza imediatamente se o usuário trocar a moeda nos Selects
fromCurrency.addEventListener('change', () => {
    saveToLocalStorage();
    convertCurrency();
});

toCurrency.addEventListener('change', () => {
    saveToLocalStorage();
    convertCurrency();
});