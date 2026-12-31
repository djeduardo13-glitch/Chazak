  // Chazak — aba Palavras (secção "servicos")


  // ── SERVIÇOS ──
  let servFilter = 'todos';
  let servEditIdx = null;

  function setServTipo(el, f) {
    document.querySelectorAll('#sec-servicos .filter-chip').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    servFilter = f;
    renderServicos();
  }

  // Alias
  function setServFilter(el, f) { setServTipo(el, f); }

  let servBusca = '';

  function renderServicos() {
    const container = document.getElementById('servicos-list');
    if (!container) return;

    const hoje = new Date();

    let list = (db.servicos || []).slice().sort((a,b) => b.data.localeCompare(a.data));
    if (servFilter !== 'todos') list = list.filter(s => s.tipo === servFilter);

    // Busca geral
    if (servBusca.trim()) {
      const q = servBusca.trim().toLowerCase();
      list = list.filter(s =>
        (s.tipo||'').toLowerCase().includes(q) ||
        (s.local||'').toLowerCase().includes(q) ||
        (s.palavra||'').toLowerCase().includes(q) ||
        (s.notas||'').toLowerCase().includes(q) ||
        (s.data||'').includes(q)
      );
    }

    if (!list.length) {
      container.innerHTML = `<div class="empty-state" style="padding:40px 0">
        <div class="empty-icon">🙏</div>
        <div class="empty-title">Nenhum serviço${servBusca ? ' encontrado' : servFilter !== 'todos' ? ' — '+servFilter : ''}</div>
        <div class="empty-desc">${servBusca ? 'Tenta outra busca.' : 'Toca no + para registrar.'}</div>
      </div>`;
      return;
    }

    const COLOR = {'RDM':'#3A6EA8','RDJ':'#8B4A2E','Culto':'#3D6B4F',
      'Batismo':'#21699A','S. Ceia':'#7A5C9B','Ministerial':'#5F6B6C','Outro':'#5F6E70',
      'RMA':'#8B4A2E','RMN':'#D32F2F','RGI':'#C0392B','Busca dos Dons':'#8B6914',
      'Ensaio Regional':'#A0522D','Santa Ceia':'#7A5C9B','Reunião Ministerial / Conselhos':'#546E7A'};
    const MESES_FULL = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

    const linhaHtml = s => {
      const realIdx = db.servicos.indexOf(s);
      const color = COLOR[s.tipo] || '#6E6661';
      const detalhes = [s.local, s.recitativos ? s.recitativos + ' recitativos' : ''].filter(Boolean).map(esc).join(' · ');
      return `<div class="item">
        <div class="linha">
          ${dataTile(s.data, color)}
          <div class="linha-corpo">
            <div class="linha-palavra">${esc(s.palavra || s.tipo || 'Sem palavra')}</div>
            ${detalhes ? `<div class="linha-sub">${detalhes}</div>` : ''}
            ${s.notas ? `<div class="linha-nota">${esc(s.notas)}</div>` : ''}
          </div>
          <div class="linha-pills">
            ${s.tipo ? `<span class="pill" style="${corTile(color)}">${esc(s.tipo)}</span>` : ''}
            ${s._eventoRef ? '<span class="pill neutra">agenda</span>' : ''}
          </div>
          ${acoesBtn()}
        </div>
        ${acoesBar([
          { icone: 'editar', texto: 'Editar', onclick: `openEditServico(${realIdx})` },
          { icone: 'apagar', texto: 'Apagar', onclick: `delServico(${realIdx})`, classe: 'perigo' }
        ])}
      </div>`;
    };

    // ── Agrupar por mês (mais recente primeiro) ──
    const buscando = !!servBusca.trim();
    const mesesHtml = (itens, arquivado) => {
      const grupos = {};
      itens.forEach(s => (grupos[s.data.slice(0,7)] = grupos[s.data.slice(0,7)] || []).push(s)); // "2026-03"
      return Object.keys(grupos).sort((a,b) => b.localeCompare(a)).map(key => {
        const [ano, mesStr] = key.split('-').map(Number);
        const isPast = new Date(ano, mesStr, 1) <= hoje;
        return gaveta('palavras-' + key, MESES_FULL[mesStr - 1] + (arquivado ? '' : ' ' + ano),
          plural(grupos[key].length, 'registo', 'registos'), grupos[key].map(linhaHtml).join(''),
          { aberta: !arquivado && !isPast, forcar: buscando });
      }).join('');
    };

    container.innerHTML = porAno('palavras', list, s => s.data.slice(0,4), mesesHtml,
      n => plural(n, 'registo', 'registos'), buscando);
  }

  function openNovoServico() {
    servEditIdx = null;
    document.getElementById('serv-modal-title').textContent = 'Novo Serviço';
    document.getElementById('serv-tipo').value = 'Culto';
    document.getElementById('serv-data').value = new Date().toISOString().slice(0,10);
    document.getElementById('serv-local-input').value = 'Collechio (Parma)';
    document.getElementById('serv-palavra').value = '';
    document.getElementById('serv-recitativos').value = '';
    document.getElementById('serv-notas').value = '';
    openModal('modal-servico');
  }

  function openEditServico(idx) {
    servEditIdx = idx;
    const s = db.servicos[idx];
    document.getElementById('serv-modal-title').textContent = 'Editar Serviço';
    document.getElementById('serv-tipo').value = s.tipo;
    document.getElementById('serv-data').value = s.data;
    document.getElementById('serv-local-input').value = s.local||'';
    document.getElementById('serv-palavra').value = s.palavra||'';
    document.getElementById('serv-recitativos').value = s.recitativos||'';
    document.getElementById('serv-notas').value = s.notas||'';
    openModal('modal-servico');
  }

  function saveServico() {
    const data = document.getElementById('serv-data').value;
    if (!data) { chzAlert('Selecione uma data!'); return; }
    const s = {
      tipo: document.getElementById('serv-tipo').value,
      data,
      local: (document.getElementById('serv-local-input')||{}).value?.trim()||'',
      palavra: document.getElementById('serv-palavra').value.trim(),
      recitativos: document.getElementById('serv-recitativos').value.trim(),
      notas: document.getElementById('serv-notas').value.trim(),
    };
    // Preservar _eventoRef se editar um registo vindo da agenda
    if (servEditIdx !== null && db.servicos[servEditIdx]?._eventoRef) {
      s._eventoRef = db.servicos[servEditIdx]._eventoRef;
      // Sincronizar palavra de volta ao evento da agenda
      const evIdx = (db.eventos||[]).findIndex(e => e._eventoRef === s._eventoRef);
      if (evIdx >= 0) {
        db.eventos[evIdx].palavra = s.palavra;
        db.eventos[evIdx].notas = s.notas;
      }
    }
    if (!db.servicos) db.servicos = [];
    if (servEditIdx !== null) db.servicos[servEditIdx] = s;
    else db.servicos.unshift(s);
    saveDB(); closeModal('modal-servico'); renderServicos(); renderAgenda(); updateStats();
  }

  async function delServico(idx) {
    if (await chzConfirm('Remover este serviço?', 'Remover')) {
      db.servicos.splice(idx, 1);
      saveDB(); renderServicos(); updateStats();
    }
  }

