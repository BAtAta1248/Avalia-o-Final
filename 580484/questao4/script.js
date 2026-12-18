let playlist = [];
let proximoId = 1;

function converterDuracao(texto) {
  const partes = texto.split(":");

  if (partes.length !== 2) {
    return NaN;
  }

  if (partes[0] === "" || partes[1] === "") {
    return NaN;
  }

  const minutos = Number(partes[0]);
  const segundos = Number(partes[1]);

  if (!Number.isInteger(minutos) || !Number.isInteger(segundos)) {
    return NaN;
  }

  if (segundos < 0 || segundos > 59) {
    return NaN;
  }

  if (minutos < 0) {
    return NaN;
  }

  return minutos * 60 + segundos;
}

/*Converte a duração com o math dividindo o valores inseridos e incluindo-os ao variavel segundo - item b) */
function formatarDuracao(total) {
  const horas = Math.floor(total / 3600);
  const minutos = Math.floor((total % 3600) / 60);
  const segundos = total % 60;

  const mm = String(minutos).padStart(2, "0");
  const ss = String(segundos).padStart(2, "0");

  if (horas > 0) {
    return horas + ":" + mm + ":" + ss;
  }
  return mm + ":" + ss;
}

function renderizar() {
  const lista = document.getElementById("lista");

  lista.replaceChildren();

  let maiorSegundos = -1;
  for (let i = 0; i < playlist.length; i++) {
    if (playlist[i].segundos > maiorSegundos) {
      maiorSegundos = playlist[i].segundos;
    }
  }

  for (let i = 0; i < playlist.length; i++) {
    const musica = playlist[i];

    const li = document.createElement("li");
    li.dataset.id = musica.id;

    if (musica.segundos === maiorSegundos) {
      li.classList.add("mais-longa");
    }

    const span = document.createElement("span");
    span.textContent =
      musica.titulo + " - " + musica.artista +
      " (" + formatarDuracao(musica.segundos) + ")";
    li.append(span);

    const btnSubir = document.createElement("button");
    btnSubir.textContent = "Subir";
    btnSubir.dataset.acao = "subir";
    if (i === 0) {
      btnSubir.disabled = true;
    }
    li.append(btnSubir);

    // Botão Descer
    const btnDescer = document.createElement("button");
    btnDescer.textContent = "Descer";
    btnDescer.dataset.acao = "descer";
    if (i === playlist.length - 1) {
      btnDescer.disabled = true;
    }
    li.append(btnDescer);

    // Botão Remover
    const btnRemover = document.createElement("button");
    btnRemover.textContent = "Remover";
    btnRemover.dataset.acao = "remover";
    li.append(btnRemover);

    lista.append(li);
  }

  atualizarTotal();
}

function atualizarTotal() {
  let totalSegundos = 0;

  for (let i = 0; i < playlist.length; i++) {
    totalSegundos = totalSegundos + playlist[i].segundos;
  }

  const qtd = playlist.length;
  const textoQtd = qtd === 1 ? "1 faixa" : qtd + " faixas";

  document.getElementById("total").textContent =
    textoQtd + " - duração total: " + formatarDuracao(totalSegundos);
}

function salvar() {
  localStorage.setItem("playlist", JSON.stringify(playlist));
}

function carregar() {
  try {
    const texto = localStorage.getItem("playlist");
    if (texto === null) {
      return;
    }

    const dados = JSON.parse(texto);
    if (!Array.isArray(dados)) {
      playlist = [];
      return;
    }

    playlist = [];
    for (let i = 0; i < dados.length; i++) {
      const item = dados[i];

      if (
        item &&
        typeof item.id === "number" &&
        typeof item.titulo === "string" &&
        typeof item.artista === "string" &&
        typeof item.segundos === "number"
      ) {
        playlist.push(item);
        if (item.id >= proximoId) {
          proximoId = item.id + 1;
        }
      }
    }
  } catch (erro) {
    playlist = [];
  }
}

const form = document.getElementById("form-musica");
const pErros = document.getElementById("erros");

form.addEventListener("submit", function (event) {
  event.preventDefault();
  pErros.textContent = "";

  const titulo = document.getElementById("titulo").value.trim();
  const artista = document.getElementById("artista").value.trim();
  const duracaoTexto = document.getElementById("duracao").value.trim();

  let erros = "";

  /*Verifica se o titulo inserido atende aos criterios - item a)*/
  if (titulo === "") {
    erros = erros + "Informe o título. ";
  }
  if (artista === "") {
    erros = erros + "Informe o artista. ";
  }

  const segundos = converterDuracao(duracaoTexto);
  if (Number.isNaN(segundos)) {
    erros = erros + "Duração inválida. Use mm:ss (ex.: 03:45).";
  }

  if (erros !== "") {
    pErros.textContent = erros;
    return;
  }

  playlist.push({
    id: proximoId,
    titulo: titulo,
    artista: artista,
    segundos: segundos
  });
  proximoId = proximoId + 1;

  salvar();
  renderizar();
  form.reset();
});

const listaOl = document.getElementById("lista");

listaOl.addEventListener("click", function (event) {
  /*valida as mudanças na ordem da playlist/realiza o evento - item c) */
  let alvo = event.target;
  if (alvo.tagName !== "BUTTON") {
    return;
  }

  const li = alvo.parentElement;
  const id = Number(li.dataset.id);
  const acao = alvo.dataset.acao;

  let indice = -1;
  for (let i = 0; i < playlist.length; i++) {
    if (playlist[i].id === id) {
      indice = i;
      break;
    }
  }

  if (indice === -1) {
    return;
  }

  if (acao === "subir" && indice > 0) {
    const aux = playlist[indice - 1];
    playlist[indice - 1] = playlist[indice];
    playlist[indice] = aux;
  } else if (acao === "descer" && indice < playlist.length - 1) {
    const aux = playlist[indice + 1];
    playlist[indice + 1] = playlist[indice];
    playlist[indice] = aux;
  } else if (acao === "remover") {
    // Remove do array com laço simples (sem splice)
    const novaLista = [];
    for (let i = 0; i < playlist.length; i++) {
      if (i !== indice) {
        novaLista.push(playlist[i]);
      }
    }
    playlist = novaLista;
  } else {
    return;
  }

  salvar();
  renderizar();
});

const dialogo = document.getElementById("dialogo");
const btnLimpar = document.getElementById("btn-limpar");
const btnCancelar = document.getElementById("btn-cancelar");
const btnConfirmar = document.getElementById("btn-confirmar");

btnLimpar.addEventListener("click", function () {
  dialogo.showModal();
});

btnCancelar.addEventListener("click", function () {
  dialogo.close();
});

btnConfirmar.addEventListener("click", function () {
  playlist = [];
  salvar();
  renderizar();
  dialogo.close();
});

carregar();
renderizar();