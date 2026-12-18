const jogos = [
  { titulo: "Celeste", ano: 2018, genero: "Plataforma", nota: 9.4 },
  { titulo: "Hollow Knight", ano: 2017, genero: "Metroidvania", nota: 9.1 },
  { titulo: "Stardew Valley", ano: 2016, genero: "Simulação", nota: 8.9 },
  { titulo: "Undertale", ano: 2015, genero: "RPG", nota: 9.0 },
  { titulo: "Ori and the Blind Forest", ano: 2015, genero: "Metroidvania", nota: 8.8 },
  { titulo: "Dead Cells", ano: 2018, genero: "Ação", nota: 8.7 },
  { titulo: "Hades", ano: 2020, genero: "Ação", nota: 9.3 },
  { titulo: "Árvore do Saber", ano: 2021, genero: "Educativo", nota: 7.8 }
];

// Cria a função randerizar(lista) conforme o solicitado - iten a)
function renderizar(lista) {

  //a variavel corpo recebe o "corpo-tabela" que seria o tbody após isto é limpo com o replaceChildren - iten a)
  const corpo = document.getElementById("corpo-tabela");
  corpo.replaceChildren();

  //cria um elemento td(dado na tabela) com "Nenhum jogo encontrado" no caso de um iten vazio na lista - iten a)
  if (lista.length === 0) {

    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "Nenhum jogo encontrado";
    tr.append(td);
    corpo.append(tr);
    return;
  }

//classifica os jogos com base na nota, caso a nota nesta determinada linha seja > 9 recebe a classe "destaque" sendo estilizada - iten a)
  for (const jogo of lista) {

    const tr = document.createElement("tr");
    if (jogo.nota >= 9.0) tr.classList.add("destaque");

    const tdTitulo = document.createElement("td");
    tdTitulo.textContent = jogo.titulo;

    const tdAno = document.createElement("td");
    tdAno.textContent = jogo.ano;

    const tdGenero = document.createElement("td");
    tdGenero.textContent = jogo.genero;

    const tdNota = document.createElement("td");
    tdNota.textContent = jogo.nota.toFixed(1).replace(".", ",");

    tr.append(tdTitulo, tdAno, tdGenero, tdNota);
    corpo.append(tr);
  }
}

//função insertion sort - iten b)
function ordenarPorInsercao(lista, campo, crescente) {

  const copia = lista.map(j => ({ ...j }));
  let comparacoes = 0, deslocamentos = 0;

  //utiliza laços for e while para navegar no array novo(uma "copia" - iten b) )
  for (let i = 1; i < copia.length; i++) {
    const chave = copia[i];
    let j = i - 1;

    while (j >= 0) {
      //contabiliza as compações - iten b)
      comparacoes++;

      let cmp = campo === "titulo"
        ? copia[j].titulo.localeCompare(chave.titulo, "pt-BR")
        : copia[j][campo] - chave[campo];
      if (!crescente) cmp = -cmp;

      if (cmp <= 0) break;
      copia[j + 1] = copia[j];
      j--;

      //contabiliza deslocamentos  iten b)
      deslocamentos++;
    }

    //insere a chave na coluna titulo
    copia[j + 1] = chave;
  }

  return { lista: copia, comparacoes, deslocamentos };
}

//
function aplicarFiltros(lista, genero, busca) {

  const termo = busca.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const resultado = [];

  for (const jogo of lista) {
    if (genero !== "Todos" && jogo.genero !== genero) continue;
    const tituloNorm = jogo.titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (termo && !tituloNorm.includes(termo)) continue;
    resultado.push(jogo);
  }
  return resultado;
}

function popularGeneros(lista) {

  const select = document.getElementById("genero");
  select.append(new Option("Todos", "Todos"));
  const vistos = [];

  for (const jogo of lista) {

    if (!vistos.includes(jogo.genero)) {
      vistos.push(jogo.genero);
      select.append(new Option(jogo.genero, jogo.genero));
      
    }
  }
}

function atualizarResumo(lista) {

  const p = document.getElementById("resumo");
  if (lista.length === 0) {
    p.textContent = "Nenhum jogo listado."; return; 
  }

  let soma = 0, maisAntigo = lista[0];
  for (const jogo of lista) {
    soma += jogo.nota;
    if (jogo.ano < maisAntigo.ano) maisAntigo = jogo;
  }

  p.textContent = `Jogos: ${lista.length} | Média: ${(soma / lista.length).toFixed(2).replace(".", ",")} | Mais antigo: ${maisAntigo.titulo} (${maisAntigo.ano})`;
}

function atualizarTela() {

  const criterio = document.getElementById("criterio").value;
  const crescente = document.querySelector('input[name="sentido"]:checked').value === "crescente";
  const genero = document.getElementById("genero").value;
  const busca = document.getElementById("busca").value;

  const filtrada = aplicarFiltros(jogos, genero, busca);
  const { lista, comparacoes, deslocamentos } = ordenarPorInsercao(filtrada, criterio, crescente);

  document.getElementById("estatisticas").textContent =
    `Comparações: ${comparacoes} | Deslocamentos: ${deslocamentos}`;

  renderizar(lista);
  atualizarResumo(lista);
}

popularGeneros(jogos);
atualizarTela();

document.getElementById("criterio").addEventListener("change", atualizarTela);
document.querySelectorAll('input[name="sentido"]').forEach(r => r.addEventListener("change", atualizarTela));
document.getElementById("genero").addEventListener("change", atualizarTela);
document.getElementById("busca").addEventListener("input", atualizarTela);