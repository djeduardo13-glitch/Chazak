  // Chazak — arranque da app (DOMContentLoaded) — carregado por último

  document.addEventListener('DOMContentLoaded', () => {
    // Registar Service Worker real (FASE 2 — PWA Offline)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }
    // Scroll-to-top listener
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.addEventListener('scroll', function() {
        const isMoc = document.getElementById('sec-mocidade')?.classList.contains('active');
        const isTracker = document.getElementById('moc-tracker')?.style.display !== 'none';
        const btn = document.getElementById('scroll-top-btn');
        if (btn) {
          if (isMoc && isTracker && this.scrollTop > 150) btn.classList.add('visible');
          else btn.classList.remove('visible');
        }
      });
    }

    // Restos da sincronização Supabase (removida na v5.9.0): apaga a sessão guardada
    ['chazak_sb_session','chazak_sb_remote_ts','chazak_sb_dirty','chazak_sb_last_sync']
      .forEach(k => { try { localStorage.removeItem(k); } catch {} });

    loadDB();
    initLuoghi();
    initJovens();
    migrarViagensEncontrosParaId();
    initEventos();
    setHeaderDate();
    renderCalendar();
    renderPlanner();
    renderTracker();
    renderServicos();
    updateStats();
    atualizarBadgeAniversarios();
    // Start on Agenda (home)
    switchTab('agenda');
    mostrarBoasVindasSeVazio();
  });

