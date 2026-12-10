/*
 * FREEZA'S GALACTIC EMPIRE — Backup e restauração (v10.37 Central de Operações Imperiais)
 */
function exportBackup() {
  if (!state) { toast('Entre no jogo antes de exportar o progresso.'); return; }
  save();
  const payload = { app: 'Freeza Galactic Empire', version: 7, exportedAt: new Date().toISOString(), save: state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  const safeName = (state.profile.name || 'comandante').replace(/[^a-z0-9_-]/gi, '_');
  a.href = url; a.download = `freeza-empire-v7_4-${safeName}-backup.json`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  toast('Backup v10.37 exportado com sucesso.');
}

function importBackupFile(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast('Arquivo muito grande. Limite: 5 MB.'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const candidate = parsed && parsed.save ? parsed.save : parsed;
      if (!candidate || !candidate.profile || !candidate.resources) throw new Error('Formato de backup inválido.');
      if (!confirm(`Restaurar o progresso de ${candidate.profile.name || 'Comandante'}?`)) return;
      restoreBackup(candidate);
    } catch (err) { console.error(err); toast(err.message || 'Falha ao ler backup.'); }
  };
  reader.readAsText(file);
}

function restoreBackup(candidate) {
  try {
    const restored = normalizeSave(JSON.parse(JSON.stringify(candidate)));
    state = restored; currentPage = 'dashboard'; save();
    closeModal();
    document.getElementById('login').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    tick();
    processExpeditions();
    render();
    startLoops();
    toast('Progresso restaurado com sucesso.');
  } catch (err) { console.error(err); toast('Backup incompatível ou corrompido.'); }
}
