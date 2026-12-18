const formulario = document.getElementById("formulario");
const campCarga = document.getElementById("carga");
const campFaltas = document.getElementById("faltas");
const saidaFrequencia = document.getElementById("frequencia");
const barra = document.getElementById("barra");
const parSituacao = document.getElementById("situacao");
const parLimite = document.getElementById("limite");
const parMensagem = document.getElementById("mensagem");

function limparResultados() {

    saidaFrequencia.textContent = "";
    barra.value = 0;
    parSituacao.textContent = "";
    parLimite.textContent = "";
    parSituacao.classList.remove(
        "situacao--ok",
        "situacao--alerta",
        "situacao--reprovado"
    );
}

function mostrarErro(msg) {
    limparResultados();
    parMensagem.textContent = msg;
}

formulario.addEventListener("submit", function (evento) {

    /*Aciona o preventdefault ao submeter o evento(acionado pelo addEventListener) - iten f) */
    evento.preventDefault();
    parMensagem.textContent = ""; 

    const textoCarga = campCarga.value.trim();
    const textoFaltas = campFaltas.value.trim();

    /*Os if abaixo verificam se os dados atendem os critérios e caso sejam tido com verdadeiros são representados pela função mostraErro que transcreve as mensagens de erros no <p> com id mensagem */
    if (textoCarga === "" || textoFaltas === "") {
        mostrarErro("Preencha todos os campos.");
        return;
    }

    const carga = Number(textoCarga);
    const faltas = Number(textoFaltas);

    if (isNaN(carga) || isNaN(faltas)) {
        mostrarErro("Os valores informados devem ser números.");
        return;
    }

    if (!Number.isInteger(carga) || !Number.isInteger(faltas)) {
        mostrarErro("Os valores devem ser números inteiros.");
        return;
    }

    if (carga < 1) {
        mostrarErro("A carga horária deve ser de no mínimo 1 hora.");
        return;
    }

    if (faltas < 0) {
        mostrarErro("O número de faltas não pode ser negativo.");
        return;
    }

    if (faltas > carga) {
        mostrarErro("O número de faltas não pode ser maior que a carga horária.");
        return;
    }

    /*Calcula a frquencia com base na formula informada na questão, formata para uma casa decimal após a virgula(com minimumFractionDigits) e atualiza o progresso - iten c) */
    const frequencia = ((carga - faltas) / carga) * 100;

    saidaFrequencia.textContent =
        frequencia.toLocaleString("pt-BR", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
        }) + "%";

    barra.value = frequencia;

    /*Altera a situação com base na frequencia obtida anteriormente - itens d) e f)*/
    if (frequencia >= 75) {
        parSituacao.textContent = "Frequência suficiente";
    } else {
        parSituacao.textContent = "Reprovado(a) por falta";
    }

    const limiteFaltas = Math.floor((carga * 25) / 100);

    if (faltas <= limiteFaltas) {
        const restante = limiteFaltas - faltas;
        parLimite.textContent =
            "Você ainda pode faltar " + restante + " hora(s).";
    } else {
        const excedente = faltas - limiteFaltas;
        parLimite.textContent =
            "Limite de faltas ultrapassado em " + excedente + " hora(s).";
    }

    parSituacao.classList.remove(
        "situacao--ok",
        "situacao--alerta",
        "situacao--reprovado"
    );

    if (frequencia >= 80) {
        parSituacao.classList.add("situacao--ok");
    } else if (frequencia >= 75) {
        parSituacao.classList.add("situacao--alerta");
    } else {
        parSituacao.classList.add("situacao--reprovado");
    }
});