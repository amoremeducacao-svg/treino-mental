/* Guarda tudo no próprio celular (localStorage). Nada sai daqui. */
const Store = (() => {
  const CHAVE = 'treino-mental-v1';

  const vazio = () => ({
    niveis: {},      // { sequencias: 3, memoria: 5, ... }
    sessoes: [],     // { data:'2026-07-16', tipo:'memoria', acertos:7, total:10 }
    dias: [],        // datas com treino feito: ['2026-07-16', ...]
    simulados: []    // { data, acertos, total, segundos, porTipo:{sequencias:{a,t}} }
  });

  let dados = carregar();

  function carregar(){
    try{
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? Object.assign(vazio(), JSON.parse(bruto)) : vazio();
    }catch(e){ return vazio(); }
  }
  function salvar(){
    try{ localStorage.setItem(CHAVE, JSON.stringify(dados)); }catch(e){}
  }

  const hoje = () => new Date().toISOString().slice(0,10);

  function nivel(tipo){ return dados.niveis[tipo] || 1; }
  function ajustarNivel(tipo, acertos, total){
    const atual = nivel(tipo);
    const taxa = total ? acertos/total : 0;
    let novo = atual;
    if (taxa >= 0.8) novo = Math.min(atual + 1, 10);
    else if (taxa < 0.4) novo = Math.max(atual - 1, 1);
    dados.niveis[tipo] = novo;
    salvar();
    return { antes: atual, depois: novo };
  }

  function registrar(tipo, acertos, total){
    dados.sessoes.push({ data: hoje(), tipo, acertos, total });
    if (dados.sessoes.length > 400) dados.sessoes = dados.sessoes.slice(-400);
    if (!dados.dias.includes(hoje())) dados.dias.push(hoje());
    salvar();
  }

  /* dias seguidos de treino, contando de hoje (ou de ontem) para trás */
  function ofensiva(){
    if (!dados.dias.length) return 0;
    const conjunto = new Set(dados.dias);
    const d = new Date();
    if (!conjunto.has(hoje())) d.setDate(d.getDate() - 1); // ontem ainda vale
    let n = 0;
    while (conjunto.has(d.toISOString().slice(0,10))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function ultimosDias(n){
    const saida = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0,10);
      saida.push({ iso, letra: ['D','S','T','Q','Q','S','S'][d.getDay()], treinou: dados.dias.includes(iso) });
    }
    return saida;
  }

  function resumo(){
    const total = dados.sessoes.reduce((s,x)=>s+x.total, 0);
    const acertos = dados.sessoes.reduce((s,x)=>s+x.acertos, 0);
    return {
      sessoes: dados.sessoes.length,
      exercicios: total,
      aproveitamento: total ? Math.round(acertos*100/total) : 0,
      dias: dados.dias.length
    };
  }

  function porTipo(tipo){
    const s = dados.sessoes.filter(x => x.tipo === tipo);
    const total = s.reduce((a,x)=>a+x.total,0);
    const acertos = s.reduce((a,x)=>a+x.acertos,0);
    return { sessoes: s.length, aproveitamento: total ? Math.round(acertos*100/total) : null };
  }

  function feitoHoje(){ return dados.dias.includes(hoje()); }

  function registrarSimulado(r){
    dados.simulados.push(Object.assign({ data: hoje() }, r));
    if (!dados.dias.includes(hoje())) dados.dias.push(hoje());
    salvar();
  }
  const simulados = () => dados.simulados.slice();
  const ultimoSimulado = () => dados.simulados.length > 1 ? dados.simulados[dados.simulados.length-2] : null;

  function apagarTudo(){ dados = vazio(); salvar(); }

  return { nivel, ajustarNivel, registrar, ofensiva, ultimosDias, resumo, porTipo, feitoHoje,
           registrarSimulado, simulados, ultimoSimulado, apagarTudo };
})();
