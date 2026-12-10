/*
 * FREEZA'S GALACTIC EMPIRE — Multiplayer Online Persistente (v13.0)
 * Suporta:
 *  - Modo Online Persistente via Firebase Realtime Database (URL configurável direto na tela de Login ou no jogo)
 *  - Modo Universo Compartilhado Local (fallback automático caso a URL Firebase ainda não tenha sido inserida, permitindo testar múltiplas contas no mesmo navegador)
 *  - Login Simples (Nome do Comandante + Senha/PIN)
 *  - Presença em tempo real nos 7 Universos x 400 Galáxias x 15 Posições (Naves-Mães + Colônias de jogadores)
 *  - Interações PvP na Galáxia: Espionar Comandantes, Atacar/Saquear Colônias & Naves-Mães, Mensagens Imperiais & Ranking Global ao vivo!
 */

const MP_CONFIG_KEY = 'fge_mp_firebase_url_v13';
const MP_REGISTRY_KEY = 'fge_mp_local_universe_v13';
const DEFAULT_FIREBASE_DB_URL = 'https://freeza-galactic-empire-default-rtdb.firebaseio.com'; // Cole aqui sua URL do Firebase Realtime Database (ex.: https://seu-projeto-default-rtdb.firebaseio.com) para ativar automaticamente para todos os jogadores!

window.mpState = {
  connected: false,
  mode: 'local_shared', // 'firebase' | 'local_shared'
  dbUrl: '',
  playerId: '',
  players: {},
  inbox: [],
  lastSync: 0,
  syncError: ''
};

function normalizeFirebaseUrl(raw) {
  let u = String(raw || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  u = u.replace(/\/+$/, '');
  return u;
}

function getConfiguredFirebaseUrl() {
  const saved = localStorage.getItem(MP_CONFIG_KEY);
  if (saved && saved.trim()) return normalizeFirebaseUrl(saved);
  return normalizeFirebaseUrl(DEFAULT_FIREBASE_DB_URL);
}

function setConfiguredFirebaseUrl(rawUrl) {
  const clean = normalizeFirebaseUrl(rawUrl);
  if (clean) {
    localStorage.setItem(MP_CONFIG_KEY, clean);
  } else {
    localStorage.removeItem(MP_CONFIG_KEY);
  }
  window.mpState.dbUrl = clean;
  window.mpState.mode = clean ? 'firebase' : 'local_shared';
  const inputEl = document.getElementById('mpFirebaseUrlInput');
  if (inputEl && inputEl.value !== clean) inputEl.value = clean;
  updateMpLoginBadge();
}

function makeCommanderId(name) {
  return String(name || 'comandante')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 24) || 'cmd_' + Date.now();
}

function simplePassHash(pass) {
  const str = String(pass || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'fge_' + (h >>> 0).toString(16);
}

function updateMpLoginBadge() {
  const badge = document.getElementById('mpLoginStatusBadge');
  const url = getConfiguredFirebaseUrl();
  if (!badge) return;
  if (url) {
    badge.className = 'tag green';
    badge.textContent = '🌐 Online Persistente (Firebase Conectado)';
  } else {
    badge.className = 'tag gold';
    badge.textContent = '🛰️ Universo Compartilhado (Pronto p/ Firebase)';
  }
}

function toggleMpServerConfigBox() {
  const box = document.getElementById('mpServerConfigBox');
  if (!box) return;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

// Low-level storage adapter (Firebase REST JSON API or localStorage shared registry)
async function mpReadPath(path) {
  const url = getConfiguredFirebaseUrl();
  if (url) {
    const res = await fetch(`${url}/${path}.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  const all = JSON.parse(localStorage.getItem(MP_REGISTRY_KEY) || '{"players":{},"inbox":{}}');
  const parts = path.split('/').filter(Boolean);
  let cur = all;
  for (const p of parts) {
    if (!cur || typeof cur !== 'object') return null;
    cur = cur[p];
  }
  return cur ?? null;
}

async function mpWritePath(path, data) {
  const url = getConfiguredFirebaseUrl();
  if (url) {
    const res = await fetch(`${url}/${path}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  const all = JSON.parse(localStorage.getItem(MP_REGISTRY_KEY) || '{"players":{},"inbox":{}}');
  const parts = path.split('/').filter(Boolean);
  let cur = all;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = data;
  localStorage.setItem(MP_REGISTRY_KEY, JSON.stringify(all));
  return data;
}

async function mpPushInboxEvent(targetPlayerId, eventObj) {
  const evtId = 'evt_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
  const payload = { id: evtId, timestamp: Date.now(), read: false, ...eventObj };
  await mpWritePath(`inbox/${targetPlayerId}/${evtId}`, payload);
  return payload;
}

// Assign a free slot in Universe 1 so new online commanders don't collide on [1:1:1]
function findFreeStartingCoords(existingPlayers) {
  const occupied = new Set();
  Object.values(existingPlayers || {}).forEach(pl => {
    if (pl?.mothership) {
      occupied.add(`${pl.mothership.universe}:${pl.mothership.galaxy}:${pl.mothership.system}`);
    }
    (pl?.colonies || []).forEach(c => {
      occupied.add(`${c.universe}:${c.galaxy}:${c.system}`);
    });
  });

  // Prefer empty slots (not occupied by NPC planets or other players) in Universe 1
  for (let g = 1; g <= 50; g++) {
    const sectorPlanets = typeof getGalaxySectorPlanets === 'function' ? getGalaxySectorPlanets(1, g) : [];
    const npcSlots = new Set(sectorPlanets.map(p => p.slot || p.system));
    for (let s = 1; s <= 15; s++) {
      const key = `1:${g}:${s}`;
      if (!occupied.has(key) && !npcSlots.has(s)) {
        return { universe: 1, galaxy: g, system: s };
      }
    }
  }
  return { universe: 1, galaxy: 1, system: 2 };
}

function buildPublicPlayerSnapshot() {
  if (!state || !state.profile) return null;
  const p = state.profile;
  const ms = state.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  const cmdId = window.mpState.playerId || makeCommanderId(p.name);
  const colonies = (state.planets || []).map(col => {
    const m = /^\[(\d+):(\d+):(\d+)\]$/.exec(col.coords || '');
    const u = m ? Number(m[1]) : (Number(col.universe) || 1);
    const g = m ? Number(m[2]) : (Number(col.galaxy) || 1);
    const s = m ? Number(m[3]) : (Number(col.slot || col.system) || 4);
    const colUnits = col.units || {};
    const troopTotal = Object.values(colUnits).reduce((a, b) => a + Math.max(0, Math.floor(Number(b) || 0)), 0);
    return {
      planetId: col.planetId,
      name: col.name,
      coords: `[${u}:${g}:${s}]`,
      universe: u,
      galaxy: g,
      system: s,
      fields: col.fields || 160,
      usedFields: typeof getColonyUsedFields === 'function' ? getColonyUsedFields(col) : 5,
      resources: {
        metal: Math.floor(Number(col.resources?.metal) || 0),
        crystal: Math.floor(Number(col.resources?.crystal) || 0),
        fuel: Math.floor(Number(col.resources?.fuel) || 0)
      },
      buildings: {
        barracks: Number(col.buildings?.barracks) || 1,
        imperial_dome: Number(col.buildings?.imperial_dome) || 0,
        iron_dome: Number(col.buildings?.iron_dome) || 0
      },
      units: colUnits,
      troopTotal
    };
  });

  const homeUnits = {};
  (typeof combatantDefs !== 'undefined' ? combatantDefs : []).forEach(d => {
    const q = Math.max(0, Math.floor(Number(state.barracks?.[d.id]) || 0));
    if (q > 0) homeUnits[d.id] = q;
  });

  return {
    id: cmdId,
    name: p.name,
    passHash: p.passHash || '',
    race: p.race || 'saiyan',
    level: Number(p.level) || 1,
    rep: Number(p.rep) || 0,
    points: typeof totalPower === 'function' ? totalPower() : 0,
    commanderPower: typeof commanderPower === 'function' ? commanderPower() : 450,
    espionageTech: Number(state.research?.espionage_tech) || 0,
    weaponsTech: Number(state.research?.weapons_tech) || 0,
    shieldingTech: Number(state.research?.shielding_tech) || 0,
    armourTech: Number(state.research?.armour_tech) || 0,
    mothership: {
      universe: Number(ms.universe) || 1,
      galaxy: Number(ms.galaxy) || 1,
      system: Number(ms.system) || 1,
      coords: `[${ms.universe || 1}:${ms.galaxy || 1}:${ms.system || 1}]`,
      imperialDome: Number(state.buildings?.imperial_dome) || 0,
      ironDome: Number(state.buildings?.iron_dome) || 0,
      units: homeUnits,
      resources: {
        metal: Math.floor(Number(state.resources?.metal) || 0),
        crystal: Math.floor(Number(state.resources?.crystal) || 0),
        fuel: Math.floor(Number(state.resources?.fuel) || 0)
      }
    },
    colonies,
    updatedAt: Date.now()
  };
}

async function mpLoginAndConnect(username, password, selectedRace, chosenSpeed) {
  const cmdId = makeCommanderId(username);
  const pHash = simplePassHash(password);
  window.mpState.dbUrl = getConfiguredFirebaseUrl();
  window.mpState.mode = window.mpState.dbUrl ? 'firebase' : 'local_shared';

  let existingPlayers = {};
  try {
    existingPlayers = (await mpReadPath('players')) || {};
  } catch (err) {
    console.warn('Falha ao ler registro multiplayer, usando fallback local:', err);
    window.mpState.syncError = err.message || 'Erro de conexão';
  }

  const remoteAccount = existingPlayers[cmdId];
  if (remoteAccount && remoteAccount.passHash && remoteAccount.passHash !== pHash) {
    toast('❌ Senha incorreta para este Comandante no universo online!');
    return false;
  }

  // Load local per-commander save if available
  const perUserKey = `${KEY}_${cmdId}`;
  let loadedState = null;
  try {
    const rawUser = localStorage.getItem(perUserKey);
    if (rawUser) loadedState = normalizeSave(JSON.parse(rawUser));
  } catch (e) { /* ignore */ }

  if (!loadedState) {
    const legacy = load();
    if (legacy && legacy.profile?.name?.toLowerCase() === username.toLowerCase()) {
      loadedState = legacy;
    }
  }

  if (loadedState) {
    state = loadedState;
    state.profile.passHash = pHash;
    state.universeSpeed = chosenSpeed;
    if (remoteAccount?.mothership) {
      state.mothershipCoords = {
        universe: remoteAccount.mothership.universe || 1,
        galaxy: remoteAccount.mothership.galaxy || 1,
        system: remoteAccount.mothership.system || 1
      };
    }
  } else {
    state = fresh(username, selectedRace);
    state.profile.passHash = pHash;
    state.universeSpeed = chosenSpeed;
    if (remoteAccount?.mothership) {
      state.mothershipCoords = {
        universe: remoteAccount.mothership.universe || 1,
        galaxy: remoteAccount.mothership.galaxy || 1,
        system: remoteAccount.mothership.system || 1
      };
    } else {
      state.mothershipCoords = findFreeStartingCoords(existingPlayers);
    }
  }

  window.mpState.playerId = cmdId;
  window.mpState.players = existingPlayers;
  save();

  await mpSyncNow(true);
  return true;
}

async function mpSyncNow(silent = false) {
  if (!state || !state.profile) return;
  const cmdId = window.mpState.playerId || makeCommanderId(state.profile.name);
  window.mpState.playerId = cmdId;

  try {
    const snap = buildPublicPlayerSnapshot();
    if (snap) {
      await mpWritePath(`players/${cmdId}`, snap);
    }
    const allPlayers = (await mpReadPath('players')) || {};
    window.mpState.players = allPlayers;
    window.mpState.connected = true;
    window.mpState.lastSync = Date.now();
    window.mpState.syncError = '';

    // Check incoming PvP events (espionage alerts, incoming attacks, messages)
    const inboxObj = (await mpReadPath(`inbox/${cmdId}`)) || {};
    const events = Object.values(inboxObj).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    window.mpState.inbox = events;

    const unread = events.filter(e => !e.read);
    if (unread.length > 0) {
      for (const ev of unread) {
        applyIncomingPvpEvent(ev);
        ev.read = true;
        await mpWritePath(`inbox/${cmdId}/${ev.id}`, ev);
      }
      save();
      if (document.getElementById('app')?.style.display !== 'none') {
        render();
      }
    } else if (!silent && document.getElementById('app')?.style.display !== 'none') {
      render();
    }
  } catch (err) {
    window.mpState.connected = false;
    window.mpState.syncError = err.message || 'Offline';
  }
}

function applyIncomingPvpEvent(ev) {
  if (!ev || !state) return;
  if (ev.type === 'pvp_spy') {
    addReport(`🕵️ ALERTA PvP: Espiões do Comandante ${ev.fromName} ${ev.fromCoords || ''} sondaram ${ev.targetLabel}!`);
    toast(`🕵️ Alerta: ${ev.fromName} espionou ${ev.targetLabel}!`);
  } else if (ev.type === 'pvp_attack') {
    // Apply loot loss & defender casualties on victim side
    const loss = ev.loot || { metal: 0, crystal: 0, fuel: 0 };
    if (ev.targetType === 'colony') {
      const col = (state.planets || []).find(c => c.planetId === ev.targetPlanetId);
      if (col && col.resources) {
        col.resources.metal = Math.max(0, (col.resources.metal || 0) - (loss.metal || 0));
        col.resources.crystal = Math.max(0, (col.resources.crystal || 0) - (loss.crystal || 0));
        col.resources.fuel = Math.max(0, (col.resources.fuel || 0) - (loss.fuel || 0));
        if (ev.defenderCasualties && col.units) {
          Object.entries(ev.defenderCasualties).forEach(([uId, dead]) => {
            col.units[uId] = Math.max(0, (col.units[uId] || 0) - dead);
          });
        }
      }
    } else {
      state.resources.metal = Math.max(0, (state.resources.metal || 0) - (loss.metal || 0));
      state.resources.crystal = Math.max(0, (state.resources.crystal || 0) - (loss.crystal || 0));
      state.resources.fuel = Math.max(0, (state.resources.fuel || 0) - (loss.fuel || 0));
      if (ev.defenderCasualties && state.barracks) {
        Object.entries(ev.defenderCasualties).forEach(([uId, dead]) => {
          state.barracks[uId] = Math.max(0, (state.barracks[uId] || 0) - dead);
        });
      }
    }
    const summary = ev.attackerWon
      ? `⚔️ ATAQUE PvP SOFRIDO: ${ev.fromName} atacou ${ev.targetLabel} e saqueou ${fmt(loss.metal)} Metal, ${fmt(loss.crystal)} Cristal, ${fmt(loss.fuel)} Plasma!`
      : `🛡️ DEFESA PvP VITORIOSA: Suas forças repeliram o ataque de ${ev.fromName} em ${ev.targetLabel}!`;
    addReport(summary);
    toast(summary);
  } else if (ev.type === 'pvp_msg') {
    addReport(`📨 Mensagem de ${ev.fromName} ${ev.fromCoords || ''}: "${ev.message}"`);
    toast(`📨 Nova mensagem de ${ev.fromName}!`);
  }
}

function getOtherPlayersAtSlot(u, g, slot) {
  const myId = window.mpState.playerId || makeCommanderId(state?.profile?.name);
  const results = [];
  Object.values(window.mpState.players || {}).forEach(pl => {
    if (!pl || pl.id === myId) return;
    if (pl.mothership && pl.mothership.universe === u && pl.mothership.galaxy === g && pl.mothership.system === slot) {
      results.push({
        targetType: 'mothership',
        player: pl,
        label: `Nave-Mãe de ${pl.name}`,
        coords: `[${u}:${g}:${slot}]`,
        resources: pl.mothership.resources || { metal: 0, crystal: 0, fuel: 0 },
        units: pl.mothership.units || {},
        imperialDome: pl.mothership.imperialDome || 0,
        ironDome: pl.mothership.ironDome || 0
      });
    }
    (pl.colonies || []).forEach(col => {
      if (col.universe === u && col.galaxy === g && col.system === slot) {
        results.push({
          targetType: 'colony',
          player: pl,
          colony: col,
          label: `${col.name} (Colônia de ${pl.name})`,
          coords: `[${u}:${g}:${slot}]`,
          resources: col.resources || { metal: 0, crystal: 0, fuel: 0 },
          units: col.units || {},
          imperialDome: col.buildings?.imperial_dome || 0,
          ironDome: col.buildings?.iron_dome || 0
        });
      }
    });
  });
  return results;
}

// PvP Action 1: Spy on another player's Mothership or Colony
async function executePvpEspionage(targetPlayerId, targetType, targetPlanetId = '') {
  const rival = window.mpState.players?.[targetPlayerId];
  if (!rival) { toast('⚠️ Comandante rival não encontrado.'); return; }
  const availSpies = Math.max(0, Math.floor(Number(state.barracks?.spy) || 0));
  if (availSpies < 1) {
    toast('🕵️ Você precisa de pelo menos 1 Espião no Quartel.');
    return;
  }

  const col = targetType === 'colony'
    ? (rival.colonies || []).find(c => c.planetId === targetPlanetId)
    : null;
  const targetLabel = col ? `${col.name} (${rival.name})` : `Nave-Mãe de ${rival.name}`;
  const res = col ? (col.resources || {}) : (rival.mothership?.resources || {});
  const units = col ? (col.units || {}) : (rival.mothership?.units || {});
  const domeLvl = col ? (col.buildings?.imperial_dome || 0) : (rival.mothership?.imperialDome || 0);
  const ironLvl = col ? (col.buildings?.iron_dome || 0) : (rival.mothership?.ironDome || 0);

  const myEsp = (Number(state.research?.espionage_tech) || 0) + Math.min(5, availSpies);
  const rivalEsp = Number(rival.espionageTech) || 0;
  const diff = myEsp - rivalEsp;

  // Counter-espionage check
  const detectChance = Math.max(10, Math.min(85, 35 - diff * 10));
  const detected = Math.random() * 100 < detectChance;
  if (detected && availSpies > 0 && Math.random() < 0.35) {
    state.barracks.spy = Math.max(0, availSpies - 1);
  }

  const troopLines = Object.entries(units)
    .filter(([, q]) => q > 0)
    .map(([uId, q]) => {
      const def = combatantDefs.find(d => d.id === uId);
      return `${def ? def.icon + ' ' + def.name : uId}: <b>${fmt(q)}</b>`;
    });

  const myMs = state.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  await mpPushInboxEvent(rival.id, {
    type: 'pvp_spy',
    fromId: window.mpState.playerId,
    fromName: state.profile.name,
    fromCoords: `[${myMs.universe}:${myMs.galaxy}:${myMs.system}]`,
    targetLabel
  });

  addReport(`🕵️ Relatório PvP (${targetLabel}): Metal ${fmt(res.metal || 0)}, Cristal ${fmt(res.crystal || 0)}, Plasma ${fmt(res.fuel || 0)}.`);
  save();
  render();

  const modal = document.getElementById('modalRoot');
  if (modal) {
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="closeModal()">
        <div class="modal" onclick="event.stopPropagation()" style="max-width:560px">
          <div class="row" style="margin-bottom:8px">
            <h3>🕵️ Relatório de Espionagem PvP</h3>
            <button class="small" onclick="closeModal()">✕</button>
          </div>
          <p class="small muted">Alvo: <b style="color:#fff">${targetLabel}</b> · Comandante <b>${rival.name}</b> (Nv.${rival.level} · ★ ${fmt(rival.points)} pts)</p>
          <div class="card" style="margin:8px 0">
            <div class="eyebrow">Recursos Detectados</div>
            <div class="row small" style="margin-top:6px">
              <span>⛏ Metal: <b>${fmt(res.metal || 0)}</b></span>
              <span>⚡ Cristal: <b>${fmt(res.crystal || 0)}</b></span>
              <span>♨ Plasma: <b>${fmt(res.fuel || 0)}</b></span>
            </div>
          </div>
          <div class="card" style="margin:8px 0">
            <div class="eyebrow">Guarnição &amp; Defesas</div>
            <div class="small" style="margin-top:6px">
              ${diff >= -1
                ? (troopLines.length ? troopLines.join(' · ') : '<span class="muted">Nenhuma tropa estacionada.</span>')
                : '<span class="c-red">Tecnologia de Espionagem insuficiente para ler a frota.</span>'}
            </div>
            <div class="small muted" style="margin-top:6px">
              Domo Imperial: <b>Nv.${domeLvl}</b> · Domo de Ferro: <b>Nv.${ironLvl}</b>
            </div>
          </div>
          <div class="small ${detected ? 'c-red' : 'c-green'}">
            ${detected ? '⚠️ Seus espiões foram detectados pelos sensores inimigos!' : '✅ Varredura concluída sem detecção.'}
          </div>
          <div class="actions" style="margin-top:10px">
            <button class="primary" onclick="closeModal();openPvpAttackModal('${rival.id}','${targetType}','${targetPlanetId}')">⚔️ Preparar Ataque PvP</button>
            <button onclick="closeModal()">Fechar</button>
          </div>
        </div>
      </div>
    `;
  }
}

// PvP Action 2: Open Attack & Loot Modal against another player
function openPvpAttackModal(targetPlayerId, targetType, targetPlanetId = '') {
  const rival = window.mpState.players?.[targetPlayerId];
  if (!rival) { toast('⚠️ Comandante rival não encontrado.'); return; }
  const col = targetType === 'colony'
    ? (rival.colonies || []).find(c => c.planetId === targetPlanetId)
    : null;
  const targetLabel = col ? `${col.name} (${rival.name})` : `Nave-Mãe de ${rival.name}`;
  const availArks = Math.max(0, Math.floor(Number(state.barracks?.imperial_ark) || 0));
  const slotCap = typeof getArkTroopSlotCapacity === 'function' ? getArkTroopSlotCapacity(availArks) : availArks * 25;

  const unitInputs = combatantDefs
    .filter(d => (state.barracks?.[d.id] || 0) > 0)
    .map(d => {
      const maxQ = Math.floor(Number(state.barracks[d.id]) || 0);
      const defSend = Math.min(maxQ, 10);
      return `
        <div class="row small" style="padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.12)">
          <span>${d.icon} <b>${d.name}</b> <span class="muted">(disp: ${maxQ})</span></span>
          <input type="number" class="pvp-unit-input" data-unit="${d.id}" min="0" max="${maxQ}" value="${defSend}" style="width:72px;text-align:center">
        </div>
      `;
    }).join('');

  const modal = document.getElementById('modalRoot');
  if (!modal) return;
  modal.innerHTML = `
    <div class="modal-backdrop" onclick="closeModal()">
      <div class="modal" onclick="event.stopPropagation()" style="max-width:560px">
        <div class="row" style="margin-bottom:8px">
          <h3>⚔️ Incursão PvP · Atacar &amp; Saquear</h3>
          <button class="small" onclick="closeModal()">✕</button>
        </div>
        <p class="small muted">Alvo: <b style="color:#fff">${targetLabel}</b> · Capacidade das Arcas: <b>${availArks} Arcas (${slotCap} slots)</b></p>
        <div style="max-height:240px;overflow-y:auto;margin:8px 0">
          ${unitInputs || '<div class="small c-red">Você não possui tropas de combate disponíveis no Quartel.</div>'}
        </div>
        <div class="small muted" style="margin-bottom:10px">
          Vencendo o combate, suas tropas saqueiam até <b>50%</b> dos recursos armazenados no alvo (limitado pela capacidade de carga das suas Arcas).
        </div>
        <div class="actions">
          <button class="primary" onclick="launchPvpAttack('${rival.id}','${targetType}','${targetPlanetId}')" ${!unitInputs || availArks < 1 ? 'disabled' : ''}>🚀 Lançar Ataque PvP</button>
          <button onclick="closeModal()">Cancelar</button>
        </div>
      </div>
    </div>
  `;
}

async function launchPvpAttack(targetPlayerId, targetType, targetPlanetId = '') {
  const rival = window.mpState.players?.[targetPlayerId];
  if (!rival) { toast('⚠️ Alvo não encontrado.'); return; }
  const availArks = Math.max(0, Math.floor(Number(state.barracks?.imperial_ark) || 0));
  if (availArks < 1) {
    toast('⚠️ Você precisa de pelo menos 1 Arca Imperial no Quartel para transportar tropas!');
    return;
  }

  const inputs = document.querySelectorAll('.pvp-unit-input');
  const sentUnits = {};
  let totalSent = 0;
  inputs.forEach(inp => {
    const uId = inp.getAttribute('data-unit');
    const maxAvail = Math.max(0, Math.floor(Number(state.barracks?.[uId]) || 0));
    const qty = Math.max(0, Math.min(maxAvail, Math.floor(Number(inp.value) || 0)));
    if (qty > 0) {
      sentUnits[uId] = qty;
      totalSent += qty;
    }
  });

  const slotCap = typeof getArkTroopSlotCapacity === 'function' ? getArkTroopSlotCapacity(availArks) : availArks * 25;
  if (totalSent < 1) { toast('⚠️ Selecione pelo menos 1 tropa para atacar.'); return; }
  if (totalSent > slotCap) {
    toast(`⚠️ Capacidade máxima das suas Arcas excedida (${totalSent}/${slotCap} slots).`);
    return;
  }

  const col = targetType === 'colony'
    ? (rival.colonies || []).find(c => c.planetId === targetPlanetId)
    : null;
  const targetLabel = col ? `${col.name} (${rival.name})` : `Nave-Mãe de ${rival.name}`;
  const defUnits = col ? (col.units || {}) : (rival.mothership?.units || {});
  const targetRes = col ? (col.resources || {}) : (rival.mothership?.resources || {});
  const domeLvl = col ? (col.buildings?.imperial_dome || 0) : (rival.mothership?.imperialDome || 0);

  // Calculate Attacker vs Defender combat power
  const wpnMult = 1 + (Number(state.research?.weapons_tech) || 0) * 0.10;
  const shdMult = 1 + (Number(state.research?.shielding_tech) || 0) * 0.10;
  let atkPower = 0;
  Object.entries(sentUnits).forEach(([uId, q]) => {
    const d = combatantDefs.find(x => x.id === uId);
    atkPower += q * ((Number(d?.atk) || 15) * wpnMult + (Number(d?.def) || 10) * shdMult * 0.5);
  });

  const rWpn = 1 + (Number(rival.weaponsTech) || 0) * 0.10;
  const rShd = 1 + (Number(rival.shieldingTech) || 0) * 0.10;
  let defPower = domeLvl * 280;
  Object.entries(defUnits).forEach(([uId, q]) => {
    const d = combatantDefs.find(x => d.id === uId);
    defPower += q * ((Number(d?.atk) || 15) * rWpn + (Number(d?.def) || 10) * rShd * 0.6);
  });

  const attackerWon = atkPower >= Math.max(1, defPower * (0.9 + Math.random() * 0.2));
  const atkLossRatio = attackerWon ? Math.min(0.35, (defPower / Math.max(1, atkPower)) * 0.28) : (0.45 + Math.random() * 0.25);
  const defLossRatio = attackerWon ? (0.40 + Math.random() * 0.25) : Math.min(0.30, (atkPower / Math.max(1, defPower)) * 0.22);

  // Apply attacker troop casualties
  Object.entries(sentUnits).forEach(([uId, q]) => {
    const lost = Math.min(q, Math.floor(q * atkLossRatio));
    state.barracks[uId] = Math.max(0, (state.barracks[uId] || 0) - lost);
  });

  const defenderCasualties = {};
  Object.entries(defUnits).forEach(([uId, q]) => {
    const dead = Math.min(q, Math.floor(q * defLossRatio));
    if (dead > 0) defenderCasualties[uId] = dead;
  });

  // Loot up to 50% of target resources capped by Ark cargo
  const loot = { metal: 0, crystal: 0, fuel: 0 };
  if (attackerWon) {
    let cargoLeft = availArks * 5000;
    const takeM = Math.min(Math.floor((targetRes.metal || 0) * 0.5), Math.floor(cargoLeft / 3));
    const takeC = Math.min(Math.floor((targetRes.crystal || 0) * 0.5), Math.floor(cargoLeft / 3));
    const takeF = Math.min(Math.floor((targetRes.fuel || 0) * 0.5), Math.floor(cargoLeft / 3));
    loot.metal = Math.max(0, takeM);
    loot.crystal = Math.max(0, takeC);
    loot.fuel = Math.max(0, takeF);

    state.resources.metal = (state.resources.metal || 0) + loot.metal;
    state.resources.crystal = (state.resources.crystal || 0) + loot.crystal;
    state.resources.fuel = (state.resources.fuel || 0) + loot.fuel;
    state.profile.rep = (state.profile.rep || 0) + 25;
    state.profile.victories = (state.profile.victories || 0) + 1;
  }

  const myMs = state.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  await mpPushInboxEvent(rival.id, {
    type: 'pvp_attack',
    fromId: window.mpState.playerId,
    fromName: state.profile.name,
    fromCoords: `[${myMs.universe}:${myMs.galaxy}:${myMs.system}]`,
    targetType,
    targetPlanetId,
    targetLabel,
    attackerWon,
    loot,
    defenderCasualties
  });

  closeModal();
  save();
  await mpSyncNow(true);
  render();

  if (attackerWon) {
    addReport(`⚔️ VITÓRIA PvP contra ${targetLabel}! Saque: +${fmt(loot.metal)} Metal, +${fmt(loot.crystal)} Cristal, +${fmt(loot.fuel)} Plasma.`);
    toast(`🏆 Vitória PvP! +${fmt(loot.metal + loot.crystal + loot.fuel)} recursos saqueados!`);
  } else {
    addReport(`💀 DERROTA PvP contra ${targetLabel}: As defesas inimigas repeliram sua incursão.`);
    toast(`💀 Sua frota foi repelida em ${targetLabel}!`);
  }
}

// PvP Action 3: Direct Message between Commanders
async function openPvpMessageModal(targetPlayerId) {
  const rival = window.mpState.players?.[targetPlayerId];
  if (!rival) return;
  const msg = window.prompt(`Enviar mensagem diplomática/ameaça para o Comandante ${rival.name}:`);
  if (!msg || !msg.trim()) return;
  const clean = msg.trim().slice(0, 180);
  const myMs = state.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  await mpPushInboxEvent(rival.id, {
    type: 'pvp_msg',
    fromId: window.mpState.playerId,
    fromName: state.profile.name,
    fromCoords: `[${myMs.universe}:${myMs.galaxy}:${myMs.system}]`,
    message: clean
  });
  addReport(`📨 Mensagem enviada para ${rival.name}: "${clean}"`);
  toast(`📨 Mensagem enviada para ${rival.name}!`);
}

function openGlobalRankingModal() {
  const myId = window.mpState.playerId || makeCommanderId(state?.profile?.name);
  const playersList = Object.values(window.mpState.players || {})
    .sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));

  const rows = playersList.map((pl, idx) => {
    const isMe = pl.id === myId;
    const msCoords = pl.mothership ? `[${pl.mothership.universe}:${pl.mothership.galaxy}:${pl.mothership.system}]` : '[1:1:1]';
    const colCount = Array.isArray(pl.colonies) ? pl.colonies.length : 0;
    return `
      <tr style="${isMe ? 'background:rgba(250,204,21,0.14)' : ''}">
        <td><b>#${idx + 1}</b></td>
        <td>
          <b>${pl.name}</b> ${isMe ? '<span class="tag gold">Você</span>' : ''}
          <div class="small muted">Nv.${pl.level || 1} · Nave-Mãe ${msCoords} · ${colCount} colônias</div>
        </td>
        <td><b class="c-gold">★ ${fmt(pl.points || 0)} pts</b></td>
        <td style="text-align:right">
          ${!isMe ? `
            <button class="small" onclick="closeModal();jumpToCoords(${pl.mothership?.universe || 1},${pl.mothership?.galaxy || 1})">✧ Localizar</button>
            <button class="small" onclick="openPvpMessageModal('${pl.id}')">📨</button>
          ` : '<span class="small muted">Online</span>'}
        </td>
      </tr>
    `;
  }).join('');

  const modal = document.getElementById('modalRoot');
  if (!modal) return;
  modal.innerHTML = `
    <div class="modal-backdrop" onclick="closeModal()">
      <div class="modal" onclick="event.stopPropagation()" style="max-width:680px">
        <div class="row" style="margin-bottom:8px">
          <div>
            <div class="eyebrow">Multiplayer Persistente · ${window.mpState.mode === 'firebase' ? 'Firebase Cloud' : 'Universo Compartilhado'}</div>
            <h3>🏆 Ranking Galáctico de Comandantes (${playersList.length})</h3>
          </div>
          <div style="display:flex;gap:6px">
            <button class="small" onclick="mpSyncNow(false);openGlobalRankingModal()">🔄 Atualizar</button>
            <button class="small" onclick="closeModal()">✕</button>
          </div>
        </div>
        <div style="max-height:360px;overflow-y:auto">
          <table class="table">
            <thead><tr><th>Pos</th><th>Comandante</th><th>Pontuação</th><th style="text-align:right">Ações</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="4" class="muted">Nenhum comandante sincronizado ainda.</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function jumpToCoords(u, g) {
  window.galaxyViewUniverse = Math.max(1, Math.min(7, Number(u) || 1));
  window.galaxyViewGalaxy = Math.max(1, Math.min(400, Number(g) || 1));
  showPage('galaxy');
}
