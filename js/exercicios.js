/* Gera os exercícios. Tudo é criado na hora, então nunca acaba e nunca repete igual. */
const Exercicios = (() => {

  /* ---------- ajudinhas ---------- */
  const sorteio = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
  const pegaUm  = arr => arr[Math.floor(Math.random()*arr.length)];
  const embaralha = arr => arr.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(p=>p[1]);

  /* monta as 4 alternativas a partir da resposta certa + erros, e diz onde ficou a certa */
  function alternativas(certa, erros){
    const lista = embaralha([certa, ...erros]);
    return { opcoes: lista, correta: lista.indexOf(certa) };
  }

  /* Três respostas erradas, sem repetir e sem travar: tenta a sugestão algumas vezes e,
     se não der, completa com os vizinhos válidos mais próximos da resposta certa. */
  function tresErros(certa, sugere, valido = () => true){
    const erros = new Set();
    let tentativas = 0;
    while (erros.size < 3 && tentativas++ < 150) {
      const e = sugere();
      if (e !== certa && valido(e)) erros.add(e);
    }
    for (let d = 1; erros.size < 3 && d <= 500; d++) {
      for (const e of [certa + d, certa - d]) {
        if (erros.size < 3 && e !== certa && valido(e)) erros.add(e);
      }
    }
    return [...erros];
  }

  /* ============ 1. SEQUÊNCIAS NUMÉRICAS ============ */
  const regras = [
    { min:1, faz(){ const a=sorteio(1,20), k=sorteio(2,9);
      return { termos:n=>a+k*n, texto:`sempre soma ${k}` }; } },
    { min:1, faz(){ const a=sorteio(60,99), k=sorteio(2,9);
      return { termos:n=>a-k*n, texto:`sempre diminui ${k}` }; } },
    { min:3, faz(){ const a=sorteio(1,6), k=sorteio(2,3);
      return { termos:n=>a*Math.pow(k,n), texto:`sempre multiplica por ${k}` }; } },
    { min:3, faz(){ const a=sorteio(1,9);
      return { termos:n=>a + n*(n+1)/2, texto:'soma 1, depois 2, depois 3... aumentando de 1 em 1' }; } },
    { min:5, faz(){ const a=sorteio(5,20), s=sorteio(4,9), d=sorteio(1,3);
      return { termos:n=>a + Math.ceil(n/2)*s - Math.floor(n/2)*d,
               texto:`soma ${s}, depois diminui ${d}, e vai alternando` }; } },
    { min:5, faz(){ const a=sorteio(1,4), b=sorteio(2,6); const seq=[a,b];
      return { termos:n=>{ while(seq.length<=n) seq.push(seq[seq.length-1]+seq[seq.length-2]); return seq[n]; },
               texto:'cada número é a soma dos dois anteriores' }; } },
    { min:7, faz(){ const a=sorteio(1,5);
      return { termos:n=>Math.pow(a+n,2), texto:`são os quadrados: ${a}×${a}, ${a+1}×${a+1}, e assim por diante` }; } },
    { min:7, faz(){ const a=sorteio(1,5), k=sorteio(1,4);
      return { termos:n=>{ let v=a; for(let i=0;i<n;i++) v=v*2+k; return v; },
               texto:`multiplica por 2 e soma ${k}` }; } },
    { min:9, faz(){ const a=sorteio(2,6), k=sorteio(2,4), s=sorteio(3,8);
      return { termos:n=>{ let v=a; for(let i=0;i<n;i++) v = (i%2===0) ? v*k : v+s; return v; },
               texto:`multiplica por ${k}, depois soma ${s}, e vai alternando` }; } }
  ];

  function sequencia(nivel){
    const possiveis = regras.filter(r => r.min <= nivel);
    let r, mostrados, certa, tentativas = 0;
    do {
      r = pegaUm(possiveis).faz();
      mostrados = [0,1,2,3,4].map(n => r.termos(n));
      certa = r.termos(5);
      tentativas++;
    } while (tentativas < 20 && (certa > 100000 || mostrados.some(v => !Number.isFinite(v) || v < -99)));

    const passo = Math.max(1, Math.abs(certa - mostrados[4]));
    const erros = tresErros(
      certa,
      () => certa + pegaUm([-2,-1,1,2,3]) * Math.max(1, Math.round(passo*Math.random()*0.9)) + sorteio(-1,1),
      e => !mostrados.includes(e) && e > -50
    );
    const { opcoes, correta } = alternativas(certa, erros);
    return {
      tipo:'sequencias',
      pergunta:'Qual é o próximo número da sequência?',
      corpo:`<div class="sequencia">${mostrados.join('  ·  ')}  ·  ?</div>`,
      opcoes: opcoes.map(String),
      correta,
      explicacao:`A resposta é ${certa}. A regra é: ${r.texto}.`
    };
  }

  /* ============ 2. FIGURAS (raciocínio abstrato) ============ */
  function desenha(f){
    const { lados, giro, cheio, pontos } = f;
    const cor = '#4338ca';
    let corpo = '';
    if (lados) {
      const pts = [];
      for (let i = 0; i < lados; i++) {
        const ang = (Math.PI*2*i/lados) - Math.PI/2 + (giro||0)*Math.PI/180;
        pts.push(`${(50+34*Math.cos(ang)).toFixed(1)},${(50+34*Math.sin(ang)).toFixed(1)}`);
      }
      corpo += `<polygon points="${pts.join(' ')}" fill="${cheio?cor:'none'}" stroke="${cor}" stroke-width="4" stroke-linejoin="round"/>`;
    }
    if (pontos) {
      for (let i = 0; i < pontos; i++) {
        const ang = (Math.PI*2*i/Math.max(pontos,1)) - Math.PI/2;
        corpo += `<circle cx="${(50+22*Math.cos(ang)).toFixed(1)}" cy="${(50+22*Math.sin(ang)).toFixed(1)}" r="6" fill="${cor}"/>`;
      }
    }
    return `<svg class="figura" viewBox="0 0 100 100" aria-hidden="true">${corpo}</svg>`;
  }

  function figuras(nivel){
    const base = { lados: sorteio(3,5), giro: 0, cheio: false, pontos: 0 };
    const disponiveis = ['giro','lados','cheio','pontos'];
    const quantas = nivel >= 6 ? 2 : 1;
    const usadas = embaralha(disponiveis).slice(0, quantas);

    const passoGiro = pegaUm([30,45,60,90]);
    const desc = [];
    const passo = (f, n) => {
      const novo = Object.assign({}, f);
      if (usadas.includes('giro'))   novo.giro   = (base.giro + passoGiro*n) % 360;
      if (usadas.includes('lados'))  novo.lados  = base.lados + n;
      if (usadas.includes('cheio'))  novo.cheio  = n % 2 === 1;
      if (usadas.includes('pontos')) novo.pontos = (base.pontos || 1) + n;
      return novo;
    };
    if (usadas.includes('giro'))   desc.push(`a figura gira ${passoGiro}° a cada passo`);
    if (usadas.includes('lados'))  desc.push('ganha um lado a cada passo');
    if (usadas.includes('cheio'))  desc.push('alterna entre vazia e preenchida');
    if (usadas.includes('pontos')) desc.push('ganha uma bolinha a cada passo');

    const mostradas = [0,1,2,3].map(n => passo(base, n));
    const certa = passo(base, 4);

    const erros = [];
    const jaTem = f => erros.concat([certa]).some(e => JSON.stringify(e) === JSON.stringify(f));
    let tentativas = 0;
    while (erros.length < 3 && tentativas++ < 60) {
      const f = Object.assign({}, certa);
      const muda = pegaUm(disponiveis);
      if (muda === 'giro')   f.giro   = (f.giro + pegaUm([passoGiro, -passoGiro, 180])) % 360;
      if (muda === 'lados')  f.lados  = Math.max(3, f.lados + pegaUm([-1,1]));
      if (muda === 'cheio')  f.cheio  = !f.cheio;
      if (muda === 'pontos') f.pontos = Math.max(0, f.pontos + pegaUm([-1,1]));
      if (!jaTem(f)) erros.push(f);
    }
    while (erros.length < 3) erros.push(Object.assign({}, certa, { lados: sorteio(3,8), giro: sorteio(0,350) }));

    const lista = embaralha([certa, ...erros]);
    return {
      tipo:'figuras',
      pergunta:'Qual figura continua a sequência?',
      corpo:`<div class="linha-figuras">${mostradas.map(desenha).join('')}<span class="interrogacao">?</span></div>`,
      opcoes: lista.map(desenha),
      correta: lista.indexOf(certa),
      explicacao:`Regra da sequência: ${desc.join(' e ')}.`
    };
  }

  /* ============ 3. MEMÓRIA DE TRABALHO ============ */
  function memoria(nivel){
    const tamanho = Math.min(3 + Math.floor(nivel/1.6), 9);
    const inverso = nivel >= 5 && Math.random() < 0.4;
    let s = '';
    for (let i = 0; i < tamanho; i++) s += sorteio(0,9);
    return {
      tipo:'memoria',
      sequencia: s,
      inverso,
      segundos: Math.max(1.4, 0.9 * tamanho - nivel*0.15),
      pergunta: inverso ? 'Digite os números de TRÁS PARA FRENTE' : 'Digite os números na mesma ordem',
      resposta: inverso ? s.split('').reverse().join('') : s
    };
  }

  /* ============ 4. ANALOGIAS (raciocínio verbal) ============ */
  const banco = [
    // [A, B, C, certa, erro1, erro2, erro3, nível mínimo]
    ['Pássaro','Asa','Peixe','Nadadeira','Água','Escama','Rio',1],
    ['Médico','Hospital','Professor','Escola','Aluno','Livro','Prova',1],
    ['Sapato','Pé','Luva','Mão','Dedo','Braço','Roupa',1],
    ['Quente','Frio','Alto','Baixo','Grande','Longe','Rápido',1],
    ['Carro','Estrada','Trem','Trilho','Estação','Vagão','Viagem',1],
    ['Caneta','Escrever','Tesoura','Cortar','Papel','Afiada','Metal',1],
    ['Cachorro','Latir','Gato','Miar','Rato','Pelo','Bigode',1],
    ['Fome','Comer','Sede','Beber','Água','Copo','Sal',1],
    ['Dia','Noite','Verão','Inverno','Sol','Calor','Chuva',2],
    ['Abelha','Mel','Vaca','Leite','Pasto','Boi','Queijo',2],
    ['Livro','Ler','Música','Ouvir','Rádio','Cantor','Nota',2],
    ['Semente','Árvore','Ovo','Galinha','Ninho','Casca','Pena',2],
    ['Chave','Fechadura','Senha','Conta','Celular','Segredo','Número',3],
    ['Palavra','Frase','Tijolo','Parede','Casa','Cimento','Pedreiro',3],
    ['Relógio','Tempo','Balança','Peso','Massa','Cozinha','Medida',3],
    ['Autor','Livro','Compositor','Música','Piano','Orquestra','Show',3],
    ['Triângulo','Três','Quadrado','Quatro','Lados','Forma','Reta',3],
    ['Remédio','Doença','Lei','Crime','Juiz','Prisão','Ordem',4],
    ['Termômetro','Temperatura','Régua','Comprimento','Papel','Traço','Escola',4],
    ['Fumaça','Fogo','Sintoma','Doença','Febre','Remédio','Tosse',4],
    ['Filhote','Adulto','Broto','Árvore','Folha','Raiz','Terra',4],
    ['Mapa','Território','Retrato','Pessoa','Foto','Moldura','Câmera',5],
    ['Gota','Chuva','Grão','Areia','Praia','Deserto','Pedra',5],
    ['Silêncio','Barulho','Vazio','Cheio','Nada','Espaço','Caixa',5],
    ['Ilha','Mar','Oásis','Deserto','Areia','Camelo','Água',5],
    ['Farinha','Pão','Barro','Tijolo','Casa','Forno','Terra',6],
    ['Poupança','Dinheiro','Memória','Lembrança','Cérebro','Passado','Foto',6],
    ['Raiz','Planta','Alicerce','Prédio','Concreto','Andar','Obra',6],
    ['Ensaio','Peça','Rascunho','Texto','Caneta','Autor','Livro',7],
    ['Vacina','Doença','Poupança','Aperto','Banco','Juros','Salário',7],
    ['Bússola','Direção','Dicionário','Significado','Palavra','Letra','Livro',7],
    ['Semáforo','Trânsito','Regra','Comportamento','Lei','Multa','Polícia',8],
    ['Escultor','Mármore','Escritor','Palavras','Livro','Caneta','História',8],
    ['Fome','Alimento','Curiosidade','Conhecimento','Escola','Pergunta','Dúvida',8],
    ['Represa','Rio','Paciência','Impulso','Calma','Raiva','Tempo',9],
    ['Cicatriz','Ferida','Ruína','Construção','Pedra','História','Tempo',9],
    ['Metáfora','Comparação','Retrato','Semelhança','Arte','Tinta','Rosto',10]
  ];

  function analogia(nivel){
    const faixa = banco.filter(x => x[7] <= nivel && x[7] >= nivel - 3);
    const q = pegaUm(faixa.length ? faixa : banco.filter(x => x[7] <= nivel));
    const { opcoes, correta } = alternativas(q[3], [q[4], q[5], q[6]]);
    return {
      tipo:'analogias',
      pergunta:'Complete a frase',
      corpo:`<div class="sequencia" style="font-size:20px; line-height:1.6">
        ${q[0]} está para ${q[1]}<br>assim como<br>${q[2]} está para <b style="color:#4338ca">?</b></div>`,
      opcoes,
      correta,
      explicacao:`A relação entre ${q[0]} e ${q[1]} é a mesma entre ${q[2]} e ${q[3]}.`
    };
  }

  /* ============ 5. ATENÇÃO E VELOCIDADE ============ */
  const simbolos = ['●','▲','■','◆','★','✚','♥','♦'];

  function atencao(nivel){
    if (Math.random() < 0.5) {
      // contar quantas vezes um símbolo aparece
      const qtd = Math.min(12 + nivel*4, 42);
      const usados = embaralha(simbolos).slice(0, Math.min(2 + Math.floor(nivel/2), 6));
      const alvo = pegaUm(usados);
      const grade = [];
      for (let i = 0; i < qtd; i++) grade.push(pegaUm(usados));
      const certa = grade.filter(x => x === alvo).length;
      const erros = tresErros(certa, () => certa + pegaUm([-3,-2,-1,1,2,3]), e => e >= 0);
      const { opcoes, correta } = alternativas(certa, erros);
      return {
        tipo:'atencao',
        pergunta:`Quantas vezes aparece o símbolo  ${alvo}  ?`,
        corpo:`<div class="grade-simbolos">${grade.map(s=>`<span>${s}</span>`).join('')}</div>`,
        opcoes: opcoes.map(String),
        correta,
        explicacao:`O símbolo ${alvo} aparece ${certa} vezes.`
      };
    }
    // achar o par de números diferente
    const tamanho = 4 + Math.floor(nivel/2);
    let a = ''; for (let i=0;i<tamanho;i++) a += sorteio(0,9);
    const pos = sorteio(0, tamanho-1);
    let b = a.split(''); b[pos] = String((Number(b[pos]) + sorteio(1,9)) % 10); b = b.join('');
    const iguais = [a, a, a, a]; iguais[sorteio(0,3)] = b;
    const idx = iguais.indexOf(b);
    return {
      tipo:'atencao',
      pergunta:'Qual destes é DIFERENTE dos outros?',
      corpo:`<div class="sequencia" style="font-size:22px">${a}</div><p class="enunciado" style="margin-top:8px">Compare com o número acima</p>`,
      opcoes: iguais,
      correta: idx,
      explicacao:`A diferença está na posição ${pos+1}: ${a} contra ${b}.`
    };
  }

  /* ============ 6. CÁLCULO MENTAL ============ */
  function calculo(nivel){
    let texto, certa;
    if (nivel <= 2) {
      const op = pegaUm(['+','-']);
      let a = sorteio(10,60), b = sorteio(5,40);
      if (op === '-' && b > a) { const troca = a; a = b; b = troca; }  // nunca dar resultado negativo
      certa = op === '+' ? a+b : a-b; texto = `${a} ${op} ${b}`;
    } else if (nivel <= 4) {
      const a = sorteio(3,12), b = sorteio(3,12), c = sorteio(1,20);
      certa = a*b + c; texto = `${a} × ${b} + ${c}`;
    } else if (nivel <= 6) {
      const b = sorteio(3,12), r = sorteio(2,12);
      certa = r; texto = `${b*r} ÷ ${b}`;
    } else if (nivel <= 8) {
      // n é sempre múltiplo de 100/p, para a porcentagem dar um número redondo
      const p = pegaUm([10,20,25,50]);
      const n = sorteio(2,20) * (100/p);
      certa = n*p/100; texto = `${p}% de ${n}`;
    } else {
      const a = sorteio(11,29), b = sorteio(11,19);
      certa = a*b; texto = `${a} × ${b}`;
    }
    const erros = tresErros(
      certa,
      () => certa + pegaUm([-10,-5,-2,-1,1,2,5,10]) * (certa > 100 ? sorteio(1,4) : 1),
      e => e >= 0
    );
    const { opcoes, correta } = alternativas(certa, erros);
    return {
      tipo:'calculo',
      pergunta:'Calcule de cabeça (sem papel!)',
      corpo:`<div class="sequencia" style="font-size:32px">${texto} = ?</div>`,
      opcoes: opcoes.map(String),
      correta,
      explicacao:`${texto} = ${certa}.`
    };
  }

  /* ============ catálogo ============ */
  const tipos = {
    sequencias: { nome:'Sequências numéricas', emoji:'🔢', descricao:'Descobrir a regra escondida nos números', gera: sequencia },
    figuras:    { nome:'Raciocínio com figuras', emoji:'🔷', descricao:'O clássico dos testes de QI', gera: figuras },
    memoria:    { nome:'Memória',               emoji:'🧩', descricao:'Guardar e repetir sequências', gera: memoria },
    analogias:  { nome:'Analogias verbais',     emoji:'💬', descricao:'Relações entre palavras e ideias', gera: analogia },
    atencao:    { nome:'Atenção e foco',        emoji:'👁️', descricao:'Enxergar detalhes sem se perder', gera: atencao },
    calculo:    { nome:'Cálculo mental',        emoji:'⚡', descricao:'Contas rápidas de cabeça', gera: calculo }
  };

  const gerar = (tipo, nivel) => tipos[tipo].gera(nivel);

  return { tipos, gerar };
})();
