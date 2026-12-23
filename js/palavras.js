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
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();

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

    // ── Agrupar por ano-mês ──
    const grupos = {};
    list.forEach(s => {
      const key = s.data.slice(0,7); // "2026-03"
      if (!grupos[key]) grupos[key] = [];
      grupos[key].push(s);
    });
    const keys = Object.keys(grupos).sort((a,b) => b.localeCompare(a)); // mais recente primeiro

    container.innerHTML = '';
    keys.forEach(key => {
      const [ano, mesStr] = key.split('-');
      const mesIdx = parseInt(mesStr) - 1;
      const isCurrent = mesIdx === mesAtual && parseInt(ano) === anoAtual;
      const isPast = new Date(parseInt(ano), mesIdx+1, 1) <= hoje;
      const isOpen = isCurrent || !isPast || !!servBusca.trim();

      const section = document.createElement('div');
      section.className = 'grupo' + (isOpen ? ' aberto' : '');

      // Cabeçalho do mês (abre e fecha)
      const header = document.createElement('button');
      header.className = 'grupo-cab';
      header.setAttribute('aria-expanded', String(isOpen));
      header.innerHTML = `
        <span class="grupo-nome">${MESES_FULL[mesIdx]} ${ano}</span>
        <span class="grupo-n">${grupos[key].length} registo${grupos[key].length!==1?'s':''}</span>
        <span class="grupo-seta">${ic('baixo')}</span>`;

      const body = document.createElement('div');
      body.className = 'grupo-corpo';

      grupos[key].forEach(s => {
        const realIdx = db.servicos.indexOf(s);
        const color = COLOR[s.tipo] || '#6E6661';
        const detalhes = [s.local, s.recitativos ? s.recitativos + ' recitativos' : ''].filter(Boolean).map(esc).join(' · ');
        const row = document.createElement('div');
        row.className = 'item';
        row.innerHTML = `
          <div class="linha">
            ${dataTile(s.data, color)}
            <div class="linha-corpo">
              <div class="linha-palavra">${esc(s.palavra || s.tipo || 'Sem palavra')}</div>
              ${detalhes ? `<div class="linha-sub">${detalhes}</div>` : ''}
              ${s.notas ? `<div class="linha-nota">${esc(s.notas)}</div>` : ''}
              <div class="linha-tags">
                ${s.tipo ? `<span class="pill" style="${corTile(color)}">${esc(s.tipo)}</span>` : ''}
                ${s._eventoRef ? '<span class="pill neutra">agenda</span>' : ''}
              </div>
            </div>
            ${acoesBtn()}
          </div>
          ${acoesBar([
            { icone: 'editar', texto: 'Editar', onclick: `openEditServico(${realIdx})` },
            { icone: 'apagar', texto: 'Apagar', onclick: `delServico(${realIdx})`, classe: 'perigo' }
          ])}`;
        body.appendChild(row);
      });

      header.onclick = () => {
        const aberto = section.classList.toggle('aberto');
        header.setAttribute('aria-expanded', String(aberto));
      };

      section.appendChild(header);
      section.appendChild(body);
      container.appendChild(section);
    });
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

