/* Telas do app e o andamento das rodadas. */
const App = (() => {
  const tela    = document.getElementById('tela');
  const titulo  = document.getElementById('titulo');
  const voltar  = document.getElementById('btn-voltar');
  const canto   = document.getElementById('ofensiva');
  const menu    = document.getElementById('menu-baixo');

  let rodada = null;   // rodada em andamento (ou null)
  let relogio = null;  // cronômetro do simulado

  /* ---------- ferramentas de tela ---------- */
  function foco(ligado){ document.body.classList.toggle('focado', ligado); }

  function limparRodada(){
    if (rodada) rodada.cancelada = true;
    rodada = null;
    if (relogio) { clearInterval(relogio); relogio = null; }
  }

  function ir(nome, arg){
    limparRodada();
    foco(false);
    voltar.hidden = true;
    menu.querySelectorAll('button').forEach(b => b.classList.toggle('ativo', b.dataset.ir === nome));
    telas[nome](arg);
    window.scrollTo(0,0);
  }

  function mostrarOfensiva(){
    const n = Store.ofensiva();
    canto.textContent = n > 0 ? `🔥 ${n} ${n === 1 ? 'dia' : 'dias'}` : '';
  }

  const tempoBonito = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;

  /* ============ TELAS ============ */
  const telas = {};

  telas.inicio = () => {
    titulo.textContent = 'Treino Mental';
    mostrarOfensiva();
    const feito = Store.feitoHoje();
    const r = Store.resumo();
    tela.innerHTML = `
      <h2>Olá, Rodrigo 👋</h2>
      <p class="ajuda">${feito
        ? 'Você já treinou hoje. Se quiser fazer mais, ótimo — mas o combinado já está cumprido.'
        : 'Uns 5 minutos por dia já fazem diferença. Vamos?'}</p>

      <button class="grande" id="ir-diario">${feito ? 'Treinar mais um pouco' : '▶ Treino do dia'}</button>
      <p class="ajuda" style="text-align:center; margin:8px 0 20px">10 exercícios misturados · cerca de 5 minutos</p>

      <button class="treino" id="ir-simulado">
        <span class="emoji">📝</span>
        <span><b>Simulado</b><small>20 questões com tempo, no estilo teste de QI</small></span>
      </button>

      <button class="treino" data-ir-treinos>
        <span class="emoji">🧠</span>
        <span><b>Escolher um treino</b><small>Treinar só um tema por vez</small></span>
      </button>

      ${r.exercicios ? `
      <div class="cartao" style="margin-top:16px">
        <h3>Até agora</h3>
        <p>${r.exercicios} exercícios feitos · ${r.aproveitamento}% de acerto · ${r.dias} ${r.dias===1?'dia':'dias'} de treino</p>
      </div>` : ''}

      <p class="ajuda" style="font-size:13px; margin-top:20px">
        Este app é treino, não é exame. Ele não mede QI nem diagnostica nada.
        Se a sensação de que a cabeça não está funcionando bem for constante, vale conversar com um médico —
        sono ruim, estresse, tireoide e alguns remédios mexem muito com memória e atenção.
      </p>`;

    tela.querySelector('#ir-diario').onclick = () => comecar({ modo:'diario', total:10 });
    tela.querySelector('#ir-simulado').onclick = () => telas.aviso();
    tela.querySelector('[data-ir-treinos]').onclick = () => ir('treinos');
  };

  telas.treinos = () => {
    titulo.textContent = 'Treinos';
    mostrarOfensiva();
    tela.innerHTML = `
      <h2>Escolha um tema</h2>
      <p class="ajuda">Cada treino tem 10 exercícios. A dificuldade sobe sozinha conforme você acerta.</p>
      ${Object.entries(Exercicios.tipos).map(([id, t]) => `
        <button class="treino" data-tipo="${id}">
          <span class="emoji">${t.emoji}</span>
          <span><b>${t.nome}</b><small>${t.descricao}</small></span>
          <span class="nivel">Nível ${Store.nivel(id)}</span>
        </button>`).join('')}`;
    tela.querySelectorAll('[data-tipo]').forEach(b => {
      b.onclick = () => comecar({ modo:'treino', tipo: b.dataset.tipo, total:10 });
    });
  };

  telas.aviso = () => {
    limparRodada(); foco(true);
    titulo.textContent = 'Simulado';
    voltar.hidden = false; voltar.onclick = () => ir('inicio');
    const ult = Store.simulados().slice(-1)[0];
    tela.innerHTML = `
      <h2>Antes de começar</h2>
      <p class="ajuda">São 20 questões dos 6 temas, com o tempo contando. Durante a prova o app
      <b>não</b> mostra se você acertou — o resultado sai no final.</p>
      <div class="cartao">
        <h3>Combinado</h3>
        <p>Sem papel, sem calculadora, sem pressa de pausar. Se não souber, chute e siga em frente.</p>
      </div>
      ${ult ? `<div class="cartao"><h3>Seu último simulado</h3>
        <p>${ult.acertos} de ${ult.total} acertos em ${tempoBonito(ult.segundos)}</p></div>` : ''}
      <button class="grande" id="vai">Começar o simulado</button>
      <button class="grande secundario" id="depois">Agora não</button>`;
    tela.querySelector('#vai').onclick = () => comecar({ modo:'simulado', total:20 });
    tela.querySelector('#depois').onclick = () => ir('inicio');
  };

  telas.progresso = () => {
    titulo.textContent = 'Progresso';
    mostrarOfensiva();
    const r = Store.resumo();
    const sims = Store.simulados().slice(-5).reverse();
    tela.innerHTML = `
      <h2>Como você está indo</h2>
      <p class="ajuda">O que importa não é o número de hoje, e sim a linha subindo ao longo das semanas.</p>

      <div class="numeros">
        <div class="numero"><b>${r.exercicios}</b><small>${r.exercicios === 1 ? 'exercício feito' : 'exercícios feitos'}</small></div>
        <div class="numero"><b>${r.aproveitamento}%</b><small>de acerto</small></div>
        <div class="numero"><b>${r.dias}</b><small>${r.dias === 1 ? 'dia de treino' : 'dias de treino'}</small></div>
        <div class="numero"><b>${Store.ofensiva()}</b><small>${Store.ofensiva() === 1 ? 'dia seguido' : 'dias seguidos'}</small></div>
      </div>

      <div class="cartao">
        <h3>Últimos 7 dias</h3>
        <div class="semana">
          ${Store.ultimosDias(7).map(d => `<div><i class="${d.treinou?'ok':''}"></i>${d.letra}</div>`).join('')}
        </div>
      </div>

      <div class="cartao">
        <h3>Nível por tema</h3>
        ${Object.entries(Exercicios.tipos).map(([id,t]) => {
          const p = Store.porTipo(id);
          return `<p style="margin:8px 0; color:var(--texto)">
            ${t.emoji} ${t.nome} — <b>nível ${Store.nivel(id)}</b>
            <span style="color:var(--cinza)">${p.aproveitamento !== null ? ` · ${p.aproveitamento}% de acerto` : ' · ainda não treinado'}</span>
          </p>`;
        }).join('')}
      </div>

      ${sims.length ? `<div class="cartao">
        <h3>Simulados</h3>
        ${sims.map(s => `<p style="margin:6px 0; color:var(--texto)">
          ${s.data.split('-').reverse().join('/')} — <b>${s.acertos}/${s.total}</b>
          <span style="color:var(--cinza)"> · ${tempoBonito(s.segundos)}</span></p>`).join('')}
      </div>` : ''}

      <button class="grande secundario" id="apagar" style="margin-top:20px">Apagar meus dados</button>
      <p class="ajuda" style="font-size:13px; text-align:center; margin-top:10px">
        Tudo fica guardado só neste celular. Nada é enviado para lugar nenhum.</p>`;

    tela.querySelector('#apagar').onclick = () => {
      if (confirm('Apagar todo o seu histórico e voltar tudo ao nível 1?')) {
        Store.apagarTudo(); ir('progresso');
      }
    };
  };

  /* ============ RODADA DE EXERCÍCIOS ============ */
  function comecar({ modo, tipo, total }){
    limparRodada();
    foco(true);
    voltar.hidden = false;
    voltar.onclick = () => {
      if (rodada && rodada.indice > 0 && !confirm('Sair agora? Esta rodada não será salva.')) return;
      ir('inicio');
    };
    titulo.textContent = modo === 'simulado' ? 'Simulado'
                       : modo === 'diario'   ? 'Treino do dia'
                       : Exercicios.tipos[tipo].nome;

    rodada = {
      modo, tipo, total, indice: 0, acertos: 0,
      porTipo: {}, inicio: Date.now(), cancelada: false
    };

    if (modo === 'simulado') {
      canto.textContent = '0:00';
      relogio = setInterval(() => {
        if (!rodada) return;
        canto.textContent = tempoBonito(Math.floor((Date.now() - rodada.inicio)/1000));
      }, 1000);
    } else {
      canto.textContent = '';
    }
    proxima();
  }

  const todosOsTipos = Object.keys(Exercicios.tipos);

  function proxima(){
    if (!rodada || rodada.cancelada) return;
    if (rodada.indice >= rodada.total) return terminar();

    const tipo = rodada.tipo || todosOsTipos[Math.floor(Math.random()*todosOsTipos.length)];
    rodada.tipoAtual = tipo;
    rodada.ex = Exercicios.gerar(tipo, Store.nivel(tipo));
    rodada.ex.tipo === 'memoria' ? mostrarMemoria() : mostrarPergunta();
  }

  function barra(){
    return `<div class="barra"><i style="width:${(rodada.indice/rodada.total)*100}%"></i></div>
            <p class="ajuda" style="margin:-8px 0 12px; text-align:center">
              Questão ${rodada.indice+1} de ${rodada.total}</p>`;
  }

  function mostrarPergunta(){
    const ex = rodada.ex;
    tela.innerHTML = `
      ${barra()}
      <div class="pergunta">
        <p class="enunciado">${ex.pergunta}</p>
        ${ex.corpo}
      </div>
      <div class="opcoes">
        ${ex.opcoes.map((o,i) => `<button class="opcao" data-i="${i}">${o}</button>`).join('')}
      </div>
      <div id="area-resposta"></div>`;
    tela.querySelectorAll('.opcao').forEach(b => {
      b.onclick = () => responder(Number(b.dataset.i));
    });
  }

  function responder(escolha){
    const ex = rodada.ex;
    const certo = escolha === ex.correta;
    registrarResposta(certo);

    if (rodada.modo === 'simulado') { rodada.indice++; return proxima(); }

    const botoes = tela.querySelectorAll('.opcao');
    botoes.forEach((b,i) => {
      b.disabled = true;
      if (i === ex.correta) b.classList.add('certa');
      else if (i === escolha) b.classList.add('errada');
    });
    tela.querySelector('#area-resposta').innerHTML = `
      <div class="resposta">
        <b>${certo ? '✅ Isso mesmo!' : '❌ Não foi dessa vez'}</b>
        ${ex.explicacao}
      </div>
      <button class="grande" id="continuar">Continuar</button>`;
    tela.querySelector('#continuar').onclick = () => { rodada.indice++; proxima(); };
    tela.querySelector('#continuar').scrollIntoView({ behavior:'smooth', block:'nearest' });
  }

  function registrarResposta(certo){
    if (certo) rodada.acertos++;
    const t = rodada.tipoAtual;
    rodada.porTipo[t] = rodada.porTipo[t] || { a:0, t:0 };
    rodada.porTipo[t].t++;
    if (certo) rodada.porTipo[t].a++;
  }

  /* ---- memória: mostra os números, some, e ele digita ---- */
  function mostrarMemoria(){
    const ex = rodada.ex;
    const meu = rodada;
    tela.innerHTML = `
      ${barra()}
      <div class="pergunta">
        <p class="enunciado">Guarde estes números na cabeça</p>
        <div class="memoria-numero">${ex.sequencia}</div>
      </div>
      <div class="barra"><i id="conta" style="width:100%; transition:width ${ex.segundos}s linear"></i></div>`;
    requestAnimationFrame(() => { const c = tela.querySelector('#conta'); if (c) c.style.width = '0%'; });

    setTimeout(() => {
      if (!rodada || rodada !== meu || rodada.cancelada) return;
      tela.innerHTML = `
        ${barra()}
        <div class="pergunta">
          <p class="enunciado">${ex.pergunta}</p>
          <input class="campo" id="digitado" type="tel" inputmode="numeric" autocomplete="off" placeholder="• • • •">
        </div>
        <button class="grande" id="conferir">Conferir</button>
        <div id="area-resposta"></div>`;
      const campo = tela.querySelector('#digitado');
      campo.focus();
      const conferir = () => {
        const certo = campo.value.trim() === ex.resposta;
        registrarResposta(certo);
        if (rodada.modo === 'simulado') { rodada.indice++; return proxima(); }
        campo.disabled = true;
        campo.classList.add(certo ? 'certa' : 'errada');
        tela.querySelector('#conferir').remove();
        tela.querySelector('#area-resposta').innerHTML = `
          <div class="resposta">
            <b>${certo ? '✅ Certinho!' : '❌ Quase lá'}</b>
            ${certo ? `Você guardou ${ex.sequencia.length} números.`
                    : `O certo era <b>${ex.resposta}</b> (a sequência mostrada foi ${ex.sequencia}).`}
          </div>
          <button class="grande" id="continuar">Continuar</button>`;
        tela.querySelector('#continuar').onclick = () => { rodada.indice++; proxima(); };
      };
      tela.querySelector('#conferir').onclick = conferir;
      campo.addEventListener('keydown', e => { if (e.key === 'Enter') conferir(); });
    }, ex.segundos * 1000);
  }

  /* ============ FIM DA RODADA ============ */
  function frase(taxa){
    if (taxa >= 0.9) return 'Excelente. Da próxima vez o app vai pegar mais pesado.';
    if (taxa >= 0.7) return 'Muito bom. É exatamente assim que se ganha ritmo.';
    if (taxa >= 0.5) return 'Bom trabalho. Metade certa já é um treino de verdade.';
    return 'Errar bastante é sinal de que estava difícil, não de que você não consegue. O nível se ajusta sozinho.';
  }

  function terminar(){
    const r = rodada;
    const segundos = Math.floor((Date.now() - r.inicio)/1000);
    foco(true);
    canto.textContent = '';
    voltar.hidden = false;
    voltar.onclick = () => ir('inicio');

    if (r.modo === 'simulado') {
      Store.registrarSimulado({ acertos: r.acertos, total: r.total, segundos, porTipo: r.porTipo });
      const anterior = Store.ultimoSimulado();
      const notas = Object.entries(r.porTipo)
        .map(([t,v]) => ({ nome: Exercicios.tipos[t].nome, emoji: Exercicios.tipos[t].emoji, taxa: v.a/v.t, v }))
        .sort((a,b) => b.taxa - a.taxa);
      titulo.textContent = 'Resultado';
      tela.innerHTML = `
        <div class="placar">
          <div class="nota">${r.acertos}/${r.total}</div>
          <p class="frase">em ${tempoBonito(segundos)}</p>
          ${anterior ? `<p class="frase">No simulado anterior: ${anterior.acertos}/${anterior.total}${
            r.acertos > anterior.acertos ? ' — você melhorou 🎉' : ''}</p>` : ''}
        </div>
        <div class="cartao">
          <h3>Onde você foi melhor</h3>
          ${notas.map(n => `<p style="margin:6px 0; color:var(--texto)">
            ${n.emoji} ${n.nome} — <b>${n.v.a}/${n.v.t}</b></p>`).join('')}
        </div>
        <p class="ajuda" style="font-size:13px">
          Esta pontuação não é um QI. Serve para comparar você com você mesmo daqui a algumas semanas.</p>
        <button class="grande" id="inicio">Voltar ao início</button>`;
      tela.querySelector('#inicio').onclick = () => ir('inicio');
      rodada = null;
      return;
    }

    // treino comum ou treino do dia
    const subiu = [];
    Object.entries(r.porTipo).forEach(([t,v]) => {
      Store.registrar(t, v.a, v.t);
      if (v.t >= 3) {
        const m = Store.ajustarNivel(t, v.a, v.t);
        if (m.depois > m.antes) subiu.push(`${Exercicios.tipos[t].emoji} ${Exercicios.tipos[t].nome} → nível ${m.depois}`);
      }
    });
    const taxa = r.acertos / r.total;
    titulo.textContent = 'Fim do treino';
    tela.innerHTML = `
      <div class="placar">
        <div class="nota">${r.acertos}/${r.total}</div>
        <p class="frase">${frase(taxa)}</p>
      </div>
      ${subiu.length ? `<div class="cartao"><h3>🎉 Você subiu de nível</h3>
        ${subiu.map(s => `<p style="color:var(--texto); margin:4px 0">${s}</p>`).join('')}</div>` : ''}
      <div class="cartao">
        <h3>🔥 ${Store.ofensiva()} ${Store.ofensiva() === 1 ? 'dia seguido' : 'dias seguidos'}</h3>
        <p>Voltar amanhã vale mais do que treinar duas horas hoje.</p>
      </div>
      <button class="grande" id="denovo">Treinar de novo</button>
      <button class="grande secundario" id="inicio">Voltar ao início</button>`;
    const config = { modo: r.modo, tipo: r.tipo, total: r.total };
    rodada = null;
    tela.querySelector('#denovo').onclick = () => comecar(config);
    tela.querySelector('#inicio').onclick = () => ir('inicio');
  }

  /* ============ liga tudo ============ */
  menu.querySelectorAll('button').forEach(b => b.onclick = () => ir(b.dataset.ir));
  ir('inicio');

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));
  }

  return { ir };
})();
