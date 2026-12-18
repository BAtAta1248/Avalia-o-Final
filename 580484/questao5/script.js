
const horas = [
  { rotulo: "HTML", valor: 6 },
  { rotulo: "CSS", valor: 9 },
  { rotulo: "JavaScript", valor: 14 },
  { rotulo: "Design", valor: 5 },
  { rotulo: "Projetos", valor: 8 }
];

// 

const canvas = document.getElementById("grafico");
const ctx = canvas.getContext("2d");

const formAdicionar = document.getElementById("adicionar");
const inputRotulo = document.getElementById("rotulo");
const inputCarga = document.getElementById("carga");
const elErros = document.getElementById("erros");
const tbody = document.querySelector("#tabela-dados tbody");

const modoRosca = document.getElementById("modo-rosca");
const btnBaixar = document.getElementById("baixar");

let largura = 400;
let altura = 400;

let centroX = largura / 2;
let centroY = altura / 2;
let raio = Math.min(largura, altura) / 2 - 10;

let setorDestaque = -1;
let mouseX = 0;
let mouseY = 0;

let tooltipVisivel = false;


//Ajusta o tamanho do canvas conforme a tela - item e)

function ajustarCanvas() {

  const rect = canvas.getBoundingClientRect();

  const dpr = window.devicePixelRatio || 1;

  largura = rect.width;
  altura = rect.height;

  canvas.width = Math.round(largura * dpr);
  canvas.height = Math.round(altura * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  centroX = largura / 2;
  centroY = altura / 2;

  raio = Math.min(largura, altura) / 2 - 10;

  desenharGrafico();
}


//Localiza o mouse e inclui a tag por meio do tooltip - item c)

canvas.addEventListener("mousemove", (event) => {

  const rect = canvas.getBoundingClientRect();

  mouseX = event.clientX - rect.left;
  mouseY = event.clientY - rect.top;

  const dx = mouseX - centroX;
  const dy = mouseY - centroY;

  const distancia = Math.sqrt(dx * dx + dy * dy);

  const total = horas.reduce((soma, item) => soma + item.valor, 0);

  const rosca = modoRosca.checked;

  setorDestaque = -1;
  tooltipVisivel = false;

  // Ignora o espaço fora do gráfico e o furo central da rosca

  if (
    distancia > raio ||
    (rosca && distancia < raio / 2) ||
    total === 0
  ) {
    desenharGrafico();
    return;
  }

  let anguloMouse = Math.atan2(dy, dx);

  anguloMouse += Math.PI / 2;

  if (anguloMouse < 0) {
    anguloMouse += 2 * Math.PI;
  }

  let anguloAcumulado = 0;

  horas.forEach((item, indice) => {

    const fracao = item.valor / total;
    const angulo = fracao * 2 * Math.PI;

    if (
      anguloMouse >= anguloAcumulado &&
      anguloMouse < anguloAcumulado + angulo
    ) {
      setorDestaque = indice;
      tooltipVisivel = true;
    }

    anguloAcumulado += angulo;

  });

  desenharGrafico();

});


// Remove o destaque quando o mouse sai do gráfico

canvas.addEventListener("mouseleave", () => {

  setorDestaque = -1;
  tooltipVisivel = false;

  desenharGrafico();

});


// Alterna entre gráfico de setores e rosca - item d)

modoRosca.addEventListener("change", () => {

  setorDestaque = -1;
  tooltipVisivel = false;

  desenharGrafico();

});


// Redimensiona o gráfico quando a janela muda de tamanho - item e)

window.addEventListener("resize", ajustarCanvas);


// Exportação do gráfico em PNG - item f)

btnBaixar.addEventListener("click", () => {

  const imagem = document.createElement("canvas");

  imagem.width = canvas.width;
  imagem.height = canvas.height;

  const imagemCtx = imagem.getContext("2d");

  imagemCtx.fillStyle = "#ffffff";
  imagemCtx.fillRect(0, 0, imagem.width, imagem.height);

  imagemCtx.drawImage(canvas, 0, 0);

  const link = document.createElement("a");

  link.download = "grafico-estudo.png";
  link.href = imagem.toDataURL("image/png");

  link.click();

});


function renderizarTabela() {

  tbody.innerHTML = "";

  horas.forEach((item, indice) => {

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${item.rotulo}</td>
      <td>${item.valor}</td>
      <td><button type="button" data-indice="${indice}">Remover</button></td>
    `;

    tbody.appendChild(tr);

  });

}


// Remove os dados da tabela

tbody.addEventListener("click", (event) => {

  const btn = event.target.closest("button[data-indice]");

  if (!btn) return;

  const indice = Number(btn.dataset.indice);

  horas.splice(indice, 1);

  renderizarTabela();
  desenharGrafico();

});


// Adiciona novos dados ao gráfico

formAdicionar.addEventListener("submit", (event) => {

  event.preventDefault();

  elErros.textContent = "";

  const rotulo = inputRotulo.value.trim();
  const valor = Number(inputCarga.value);

  if (rotulo === "") {

    elErros.textContent = "Informe um rótulo.";
    return;

  }

  if (!Number.isFinite(valor) || valor <= 0) {

    elErros.textContent = "Informe uma carga horária válida (> 0).";
    return;

  }

  horas.push({ rotulo, valor });

  formAdicionar.reset();

  inputRotulo.focus();

  renderizarTabela();
  desenharGrafico();

});

function desenharGrafico() {

  ctx.clearRect(0, 0, largura, altura);

  const total = horas.reduce((soma, item) => soma + item.valor, 0);

  if (total === 0) {

    return;

  }

  let anguloInicial = -Math.PI / 2;

  horas.forEach(function (item, indice) {

    const fracao = item.valor / total;

    const angulo = fracao * 2 * Math.PI;

    const anguloFinal = anguloInicial + angulo;

    // Desloca o setor selecionado alguns pixels para fora

    let deslocamentoX = 0;
    let deslocamentoY = 0;

    const anguloMedio = anguloInicial + angulo / 2;

    if (indice === setorDestaque) {

      deslocamentoX = Math.cos(anguloMedio) * 8;
      deslocamentoY = Math.sin(anguloMedio) * 8;

    }

    const cx = centroX + deslocamentoX;
    const cy = centroY + deslocamentoY;

    ctx.beginPath();

    if (modoRosca.checked) {


      ctx.arc(cx, cy, raio, anguloInicial, anguloFinal);

      ctx.arc(cx, cy, raio / 2, anguloFinal, anguloInicial, true);
      
      ctx.closePath();
      
    } else {

      ctx.moveTo(cx, cy);

      ctx.arc(cx, cy, raio, anguloInicial, anguloFinal);


    }

    ctx.fillStyle = corDoIndice(indice);

    ctx.fill();


    if (indice === setorDestaque) {

      ctx.lineWidth = 3;
      ctx.strokeStyle = "#222222";
      ctx.stroke();

    }

    const xTexto = cx + Math.cos(anguloMedio) * (raio * 0.75);

    const yTexto = cy + Math.sin(anguloMedio) * (raio * 0.75);

const percentual = (fracao * 100).toFixed(1).replace(".", ",") + "%";

    ctx.fillStyle = "#ffffff";

    ctx.font = "14px sans-serif";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillText(percentual, xTexto, yTexto);

    anguloInicial = anguloFinal;

  });


  // Escreve o total de horas no centro da rosca - item d)

  if (modoRosca.checked) {

    ctx.fillStyle = "#222222";

    ctx.font = "bold 18px sans-serif";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillText(total + "h", centroX, centroY);

  }


  // Desenha a caixa de dica - item c)

  if (tooltipVisivel && setorDestaque !== -1) {

    desenharTooltip(total);

  }

  desenharLegenda(total);

}


// Desenha o tooltip com rótulo, horas e percentual

function desenharTooltip(total) {

  const item = horas[setorDestaque];

  const percentual = ((item.valor / total) * 100).toFixed(1);

  const texto = item.rotulo + ": " + item.valor + "h (" + percentual + "%)";

  ctx.font = "13px sans-serif";

  const larguraCaixa = ctx.measureText(texto).width + 20;
  const alturaCaixa = 32;

  let x = mouseX + 12;
  let y = mouseY + 12;

  // Evita que a caixa ultrapasse os limites do canvas

  if (x + larguraCaixa > largura) {

    x = mouseX - larguraCaixa - 12;

  }

  if (y + alturaCaixa > altura) {

    y = mouseY - alturaCaixa - 12;

  }

  ctx.fillStyle = "#222222";

  ctx.fillRect(x, y, larguraCaixa, alturaCaixa);

  ctx.fillStyle = "#ffffff";

  ctx.textAlign = "center";

  ctx.textBaseline = "middle";

  ctx.fillText(
    texto,
    x + larguraCaixa / 2,
    y + alturaCaixa / 2
  );

}


function corDoIndice(indice) {

  const paleta = [
    "#e63946",
    "#f4a261",
    "#2a9d8f",
    "#457b9d",
    "#9d4edd",
    "#06a77d",
    "#ff006e",
    "#8ac926"
  ];

  return paleta[indice % paleta.length];

}


function desenharLegenda(total) {

  const legenda = document.getElementById("legenda");

legenda.replaceChildren();

  horas.forEach(function (item, indice) {

    const linha = document.createElement("div");

    linha.className = "legenda-item";

    const cor = document.createElement("span");

    cor.className = "legenda-cor";

    cor.style.backgroundColor = corDoIndice(indice);

    const texto = document.createElement("span");

    const percentual = total > 0
      ? Math.round((item.valor / total) * 100)
      : 0;

    texto.textContent = item.rotulo + " — " + item.valor + "h (" + percentual + "%)";

    linha.appendChild(cor);

    linha.appendChild(texto);

    legenda.appendChild(linha);

  });

}



ajustarCanvas();
renderizarTabela();

