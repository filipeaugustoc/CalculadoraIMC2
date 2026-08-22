const form = document.getElementById('imc-form');
const pesoInput = document.getElementById('peso');
const alturaInput = document.getElementById('altura');
const idadeInput = document.getElementById('idade');
const limparBtn = document.getElementById('limpar-btn');
const historicoList = document.getElementById('historico-list');

const imcValor = document.getElementById('imc-valor');
const imcCategoria = document.getElementById('imc-categoria');
const classificacao = document.getElementById('classificacao');
const pesoIdeal = document.getElementById('peso-ideal');
const adviceBox = document.getElementById('advice-box');

const STORAGE_KEY = 'imc-historico';

function calcularImc(peso, alturaCm) {
  const alturaM = alturaCm / 100;
  return peso / (alturaM * alturaM);
}

function getCategoria(imc) {
  if (imc < 18.5) {
    return {
      label: 'Abaixo do peso',
      mensagem: 'Seu peso está abaixo do recomendado. Procure manter uma alimentação mais energética e equilibrada.',
      cor: '#fbbf24'
    };
  }

  if (imc < 25) {
    return {
      label: 'Peso normal',
      mensagem: 'Parabéns! Seu peso está dentro do intervalo saudável para a maioria das pessoas.',
      cor: '#4ade80'
    };
  }

  if (imc < 30) {
    return {
      label: 'Sobrepeso',
      mensagem: 'Há um leve excesso de peso. Pequenas mudanças na rotina e alimentação podem ajudar bastante.',
      cor: '#fbbf24'
    };
  }

  if (imc < 35) {
    return {
      label: 'Obesidade grau I',
      mensagem: 'O IMC indica obesidade leve. Vale a pena buscar orientação para melhorar a saúde.',
      cor: '#f97316'
    };
  }

  if (imc < 40) {
    return {
      label: 'Obesidade grau II',
      mensagem: 'O IMC está em um nível mais elevado. Atenção especial com alimentação, exercício e acompanhamento profissional.',
      cor: '#fb7185'
    };
  }

  return {
    label: 'Obesidade grau III',
    mensagem: 'O IMC está em um nível crítico. É importante buscar avaliação médica e suporte profissional.',
    cor: '#ef4444'
  };
}

function calcularPesoIdeal(alturaCm, sexo) {
  const alturaM = alturaCm / 100;
  const faixaMin = sexo === 'feminino' ? 19.5 : 20.5;
  const faixaMax = sexo === 'feminino' ? 24.9 : 24.9;
  const pesoMin = faixaMin * alturaM * alturaM;
  const pesoMax = faixaMax * alturaM * alturaM;
  return {
    min: pesoMin,
    max: pesoMax
  };
}

function salvarHistorico(item) {
  const atual = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  const atualizado = [item, ...atual].slice(0, 5);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(atualizado));
  renderHistorico();
}

function renderHistorico() {
  const dados = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

  if (!dados.length) {
    historicoList.innerHTML = '<li class="empty-state">Nenhum cálculo salvo ainda.</li>';
    return;
  }

  historicoList.innerHTML = dados
    .map(
      (item) => `
        <li>
          <div>
            <strong>${item.imc.toFixed(1)}</strong>
            <span> · ${item.categoria}</span>
          </div>
          <span>${item.data}</span>
        </li>
      `
    )
    .join('');
}

function atualizarResultado(imc, categoria) {
  imcValor.textContent = imc.toFixed(1);
  imcCategoria.textContent = categoria.label;
  imcCategoria.style.color = categoria.cor;
  classificacao.textContent = categoria.label;
  classificacao.style.color = categoria.cor;
  adviceBox.textContent = categoria.mensagem;
  adviceBox.style.background = 'rgba(255,255,255,0.03)';
  adviceBox.style.borderColor = 'rgba(255,255,255,0.1)';
  adviceBox.style.color = '#edf6ff';
}

function exibirPesoIdeal(alturaCm, sexo) {
  const ideal = calcularPesoIdeal(alturaCm, sexo);
  pesoIdeal.textContent = `${ideal.min.toFixed(1)} kg - ${ideal.max.toFixed(1)} kg`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const peso = Number(pesoInput.value);
  const alturaCm = Number(alturaInput.value);
  const sexo = document.querySelector('input[name="sexo"]:checked').value;

  if (!peso || !alturaCm || peso <= 0 || alturaCm <= 0) {
    alert('Informe valores válidos para peso e altura.');
    return;
  }

  const imc = calcularImc(peso, alturaCm);
  const categoria = getCategoria(imc);

  atualizarResultado(imc, categoria);
  exibirPesoIdeal(alturaCm, sexo);

  const agora = new Date();
  const item = {
    imc,
    categoria: categoria.label,
    data: agora.toLocaleDateString('pt-BR')
  };

  salvarHistorico(item);
});

limparBtn.addEventListener('click', () => {
  form.reset();
  document.querySelector('input[name="sexo"][value="masculino"]').checked = true;
  imcValor.textContent = '--';
  imcCategoria.textContent = 'Aguardando dados';
  classificacao.textContent = '--';
  pesoIdeal.textContent = '--';
  adviceBox.textContent = 'Preencha os dados e calcule seu IMC para obter uma análise rápida.';
  adviceBox.style.background = 'rgba(251, 191, 36, 0.08)';
  adviceBox.style.borderColor = 'rgba(251, 191, 36, 0.2)';
  adviceBox.style.color = '#fef3c7';
  imcCategoria.style.color = '#a7c1d8';
  classificacao.style.color = '#edf6ff';
});

renderHistorico();
