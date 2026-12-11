/*
 * FREEZA'S GALACTIC EMPIRE — Núcleo da aplicação (v11.0 Central de Operações Imperiais)
 */
const fmt = n => Math.floor(n).toLocaleString('pt-BR');
const now = () => Date.now();
let state = null, currentPage = 'dashboard', timer = null, uiTimer = null;


function getSupremeLeaderCombatStats() {
  const p = state?.profile || {};
  const r = state?.research || {};
  const wpnMult = 1 + (Number(r.weapons_tech) || 0) * 0.10;
  const shdMult = 1 + (Number(r.shielding_tech) || 0) * 0.10;
  const armMult = 1 + (Number(r.armour_tech) || 0) * 0.10;

  const basePower = typeof commanderPower === 'function' ? commanderPower() : 450;
  const atk = Math.max(80, Math.round(((Number(p.atk) || 120) + (Number(p.ki) || 95) * 0.75 + basePower * 0.35) * wpnMult));
  const shield = Math.max(60, Math.round(((Number(p.def) || 105) * 1.4 + (Number(p.ki) || 95) * 0.8) * shdMult));
  const integrity = Math.max(240, Math.round(((Number(p.hp) || 450) * 0.85 + (Number(p.def) || 105) * 1.2) * armMult));
  return {
    power: basePower,
    atk,
    shield,
    integrity,
    reaperRapidFire: rapidFireRules?.supreme_leader || {}
  };
}

function save() {
  if (!state) return;
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(KEY, serialized);
    if (state.profile?.name && typeof makeCommanderId === 'function') {
      localStorage.setItem(`${KEY}_${makeCommanderId(state.profile.name)}`, serialized);
    }
  } catch (e) {
    console.error('Falha ao salvar:', e);
    toast('Não foi possível salvar no navegador.');
  }
}

function load() {
  try {
    const current = localStorage.getItem(KEY);
    if (current) return normalizeSave(JSON.parse(current));
    for (const oldKey of OLD_KEYS) {
      const raw = localStorage.getItem(oldKey);
      if (raw) {
        const migrated = normalizeSave(JSON.parse(raw));
        localStorage.setItem(KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
    return null;
  } catch (e) {
    console.error('Save inválido:', e);
    return null;
  }
}

function updateClockDisplay() {
  const clockEl = document.getElementById('server-clock');
  if (clockEl) {
    const d = new Date();
    clockEl.innerHTML = `${d.toLocaleDateString('pt-BR').replace(/\//g, '.')}<br>${d.toLocaleTimeString('pt-BR')}`;
  }
}

function startLoops() {
  if (timer) clearInterval(timer);
  if (uiTimer) clearInterval(uiTimer);
  timer = setInterval(() => {
    tick();
    processQueues();
    processExpeditions();
    renderResources();
  }, 5000);
  uiTimer = setInterval(() => {
    if (!state) return;
    updateClockDisplay();
    const queueDone = typeof processQueues === 'function' ? processQueues() : false;
    const hadActive = state.expeditions.some(e => e.status === 'Em andamento' && e.finish <= now());
    if (hadActive || queueDone) {
      processExpeditions();
      render();
      return;
    }
    const hasRunningQueues = (state.buildQueue && state.buildQueue.length > 0) || (state.barracksQueue && state.barracksQueue.length > 0) || Boolean(state.researchQueue);
    if (hasRunningQueues && (currentPage === 'base' || currentPage === 'facilities' || currentPage === 'barracks' || currentPage === 'research' || currentPage === 'dashboard')) {
      render();
      return;
    }
    if (currentPage === 'planets' || currentPage === 'expeditions' || currentPage === 'dashboard') render();
  }, 1000);
}

window.selectedLoginUniverseSpeed = window.selectedLoginUniverseSpeed || 1;

function getUniverseSpeed() {
  const sp = Number(state?.universeSpeed ?? window.selectedLoginUniverseSpeed ?? 1);
  return [1, 2, 4, 8, 16].includes(sp) ? sp : 1;
}

function selectLoginUniverseSpeed(speed) {
  const valid = [1, 2, 4, 8, 16];
  const chosen = valid.includes(Number(speed)) ? Number(speed) : 1;
  window.selectedLoginUniverseSpeed = chosen;

  document.querySelectorAll('#universeSpeedSelector .ogx-speed-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.speed) === chosen);
  });

  const hintEl = document.getElementById('universeSpeedHint');
  if (hintEl) {
    const descriptions = {
      1: 'Velocidade 1x: ritmo clássico com produção de recursos e tempos de construção/pesquisa/frota normais.',
      2: 'Velocidade 2x: produção de recursos, construções, pesquisas e missões 2x mais rápidas.',
      4: 'Velocidade 4x: economia e operações 4x aceleradas para expansão rápida.',
      8: 'Velocidade 8x: ritmo acelerado de alto rendimento para testes e campanhas intensas.',
      16: 'Velocidade 16x: velocidade máxima (16x) em produção, obras, pesquisas e deslocamentos.'
    };
    hintEl.textContent = descriptions[chosen] || descriptions[1];
  }

  if (state) {
    state.universeSpeed = chosen;
    save();
    if (document.getElementById('app')?.style.display !== 'none') {
      render();
    }
  }
}

async function login() {
  const n = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  const selectedRace = document.getElementById('commanderRace')?.value || 'saiyan';
  if (!n || !p) { toast('Informe nome e senha para entrar.'); return; }
  const chosenSpeed = [1, 2, 4, 8, 16].includes(Number(window.selectedLoginUniverseSpeed))
    ? Number(window.selectedLoginUniverseSpeed)
    : 1;

  if (typeof mpLoginAndConnect === 'function') {
    const ok = await mpLoginAndConnect(n, p, selectedRace, chosenSpeed);
    if (!ok) return;
  } else {
    const s = load();
    if (s && s.profile.name.toLowerCase() === n.toLowerCase()) {
      state = s;
      state.universeSpeed = chosenSpeed;
      save();
    } else {
      state = fresh(n, selectedRace);
      state.universeSpeed = chosenSpeed;
      save();
    }
  }

  document.getElementById('login').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  tick();
  if (typeof processQueues === 'function') processQueues();
  processExpeditions();
  render();
  updateClockDisplay();
  startLoops();
  if (window.mpSyncTimer) clearInterval(window.mpSyncTimer);
  window.mpSyncTimer = setInterval(() => {
    if (typeof mpSyncNow === 'function') mpSyncNow(true);
  }, 8000);
}

function logout() {
  save();
  if (timer) clearInterval(timer);
  if (uiTimer) clearInterval(uiTimer);
  closeModal();
  document.getElementById('app').style.display = 'none';
  document.getElementById('login').style.display = 'grid';
}

function tick() {
  if (!state) return;
  const t = now();
  const hours = Math.min(12, Math.max(0, (t - state.lastTick) / 3600000));
  const b = state.buildings, r = state.resources;
  const en = getEmpireEnergyStats(b, r, state.research);
  const plasmaLvl = state.research?.plasma_tech || 0;
  const crawlerBonus = typeof getCrawlerProductionBonus === 'function' ? getCrawlerProductionBonus() : 0;
  const metalBonus = 1 + plasmaLvl * 0.01 + crawlerBonus;
  const crystalBonus = 1 + plasmaLvl * 0.0066 + crawlerBonus;
  const fuelBonus = 1 + plasmaLvl * 0.0033 + crawlerBonus;
  const capMetal = getStorageCapacity('metal', b);
  const capCrystal = getStorageCapacity('crystal', b);
  const capFuel = getStorageCapacity('fuel', b);

  const uSpeed = getUniverseSpeed();
  r.energy = Math.max(0, en.balance);

  state.planets.forEach(p => {
    p.resources = p.resources || { metal: 600, crystal: 350, fuel: 200, energy: 0 };
    const cb = p.buildings || { metal: 1, crystal: 1, fuel: 1, reactor: 1, fusion: 0 };
    const cen = getEmpireEnergyStats(cb, p.resources, state.research);
    const cCapM = getStorageCapacity('metal', cb);
    const cCapC = getStorageCapacity('crystal', cb);
    const cCapF = getStorageCapacity('fuel', cb);
    const cMetalRate = getResourceProductionPerHour('metal', cb.metal || 1) * cen.factor * metalBonus * uSpeed;
    const cCrystalRate = getResourceProductionPerHour('crystal', cb.crystal || 1) * cen.factor * crystalBonus * uSpeed;
    const cFuelRate = Math.max(0, getResourceProductionPerHour('fuel', cb.fuel || 1) * cen.factor * fuelBonus - cen.fusionFuelUse) * uSpeed;

    if (p.resources.metal < cCapM) p.resources.metal = Math.min(cCapM, p.resources.metal + hours * cMetalRate);
    if (p.resources.crystal < cCapC) p.resources.crystal = Math.min(cCapC, p.resources.crystal + hours * cCrystalRate);
    if (p.resources.fuel < cCapF) p.resources.fuel = Math.min(cCapF, p.resources.fuel + hours * cFuelRate);
    p.resources.energy = cen.balance;
  });
  state.lastTick = t;
  save();
}

function renderResources() {
  if (!state) return;
  const activeCol = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const r = activeCol ? getActiveWorldResources() : state.resources;
  const b = activeCol ? getActiveWorldBuildings() : state.buildings;
  const en = getEmpireEnergyStats(b, r, state.research);
  const energyProd = en.energyProd;
  const plasmaLvl = state.research?.plasma_tech || 0;
  const crawlerBonus = typeof getCrawlerProductionBonus === 'function' ? getCrawlerProductionBonus() : 0;
  const metalBonus = 1 + plasmaLvl * 0.01 + crawlerBonus;
  const crystalBonus = 1 + plasmaLvl * 0.0066 + crawlerBonus;
  const fuelBonus = 1 + plasmaLvl * 0.0033 + crawlerBonus;
  const capMetal = getStorageCapacity('metal', b);
  const capCrystal = getStorageCapacity('crystal', b);
  const capFuel = getStorageCapacity('fuel', b);
  const uSpeed = getUniverseSpeed();
  const isMothership = !activeCol;
  const metalRate = isMothership ? 0 : (r.metal >= capMetal ? 0 : Math.floor(getResourceProductionPerHour('metal', b.metal || 1) * en.factor * metalBonus * uSpeed));
  const circuitRate = isMothership ? 0 : (r.crystal >= capCrystal ? 0 : Math.floor(getResourceProductionPerHour('crystal', b.crystal || 1) * en.factor * crystalBonus * uSpeed));
  const rawFuelRate = isMothership ? 0 : Math.floor((getResourceProductionPerHour('fuel', b.fuel || 1) * en.factor * fuelBonus - en.fusionFuelUse) * uSpeed);
  const fuelRate = isMothership ? 0 : (r.fuel >= capFuel ? 0 : rawFuelRate);

  const nowDate = new Date();
  const dateStr = nowDate.toLocaleDateString('pt-BR').replace(/\//g, '.');
  const timeStr = nowDate.toLocaleTimeString('pt-BR');

  const topbarEl = document.getElementById('ogx-topbar');
  if (topbarEl) {
    const miniMetalSvg = `<svg viewBox="0 0 28 28"><polygon points="4,22 7,12 15,10 17,20" fill="#cbd5e1" stroke="#090d16" stroke-width="1.6"/><polygon points="14,22 17,9 24,11 23,21" fill="#64748b" stroke="#090d16" stroke-width="1.6"/><polygon points="9,14 14,5 21,8 17,16" fill="#f8fafc" stroke="#090d16" stroke-width="1.6"/><polygon points="13,11 15,7 17,11 15,14" fill="#a855f7"/></svg>`;
    const miniCrystalSvg = `<svg viewBox="0 0 28 28"><polygon points="14,2 22,10 18,25 10,25 6,10" fill="#c084fc" stroke="#090d16" stroke-width="1.6"/><polygon points="14,2 14,25 10,25 6,10" fill="#f3e8ff" opacity="0.65"/></svg>`;
    const miniFuelSvg = `<svg viewBox="0 0 28 28"><rect x="7" y="4" width="14" height="20" rx="3" fill="#334155" stroke="#090d16" stroke-width="1.6"/><rect x="9" y="7" width="10" height="14" rx="2" fill="#06b6d4"/><ellipse cx="14" cy="14" rx="3" ry="5" fill="#cffafe"/></svg>`;
    const miniEnergySvg = `<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="9" fill="#a855f7" opacity="0.35"/><circle cx="14" cy="14" r="5" fill="#facc15" stroke="#090d16" stroke-width="1.4"/><line x1="4" y1="4" x2="10" y2="10" stroke="#fef08a" stroke-width="2"/><line x1="24" y1="4" x2="18" y2="10" stroke="#fef08a" stroke-width="2"/><line x1="4" y1="24" x2="10" y2="18" stroke="#fef08a" stroke-width="2"/><line x1="24" y1="24" x2="18" y2="18" stroke="#fef08a" stroke-width="2"/></svg>`;
    const purpleCrystalSvg = `<svg viewBox="0 0 36 36"><polygon points="18,3 29,13 24,32 12,32 7,13" fill="#a855f7" stroke="#090d16" stroke-width="2"/><polygon points="18,3 18,32 12,32 7,13" fill="#d8b4fe"/><polygon points="18,8 23,15 18,27 13,15" fill="#f3e8ff" opacity="0.65"/></svg>`;

    topbarEl.innerHTML = `
      <!-- 1. Imperador Freeza à Esquerda -->
      <div class="fge-hero-left" title="Imperador Freeza">
        <svg viewBox="0 0 130 124" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="fgeHeroBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#581c87"/>
              <stop offset="100%" stop-color="#140726"/>
            </linearGradient>
          </defs>
          <rect width="130" height="124" fill="url(#fgeHeroBg)"/>
          <circle cx="64" cy="64" r="54" fill="#c084fc" opacity="0.24"/>
          <!-- Chifres Imperiais -->
          <path d="M38 46 Q12 32 8 10 Q25 22 44 35 Z" fill="#1e1b4b" stroke="#090d16" stroke-width="2.6"/>
          <path d="M90 46 Q116 32 120 10 Q103 22 84 35 Z" fill="#1e1b4b" stroke="#090d16" stroke-width="2.6"/>
          <!-- Rosto / Crânio Freeza -->
          <path d="M38 46 Q38 88 64 95 Q90 88 90 46 Q90 22 64 22 Q38 22 38 46 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.8"/>
          <ellipse cx="64" cy="35" rx="20" ry="11" fill="#7e22ce" stroke="#090d16" stroke-width="2.2"/>
          <!-- Ouvidos Mecânicos -->
          <circle cx="35" cy="59" r="7" fill="#cbd5e1" stroke="#090d16" stroke-width="2"/>
          <circle cx="93" cy="59" r="7" fill="#cbd5e1" stroke="#090d16" stroke-width="2"/>
          <!-- Olhos Vermelhos Frios -->
          <polyline points="44,53 58,57 46,60" fill="#dc2626" stroke="#090d16" stroke-width="1.8"/>
          <polyline points="84,53 70,57 82,60" fill="#dc2626" stroke="#090d16" stroke-width="1.8"/>
          <path d="M50 61 L48 74 M78 61 L80 74" stroke="#64748b" stroke-width="1.6"/>
          <!-- Sorriso Confiante -->
          <path d="M54 79 Q64 84 74 79" fill="none" stroke="#090d16" stroke-width="2.3" stroke-linecap="round"/>
          <!-- Armadura de Batalha -->
          <path d="M16 124 L30 93 L98 93 L112 124 Z" fill="#1e293b" stroke="#090d16" stroke-width="2.8"/>
          <polygon points="36,93 92,93 86,124 42,124" fill="#7e22ce" stroke="#090d16" stroke-width="2.2"/>
          <polygon points="12,90 44,95 36,112 8,105" fill="#d97706" stroke="#090d16" stroke-width="2.5"/>
          <polygon points="116,90 84,95 92,112 120,105" fill="#d97706" stroke="#090d16" stroke-width="2.5"/>
        </svg>
      </div>

      <!-- 2. Recursos (Grade 2x2 Limpa e Sem Redundância) -->
      <div class="fge-res-wrapper">
        <div class="fge-res-grid">
          <div class="fge-res-item" title="Produção: +${fmt(metalRate)}/h · Armazém: ${fmt(r.metal)} / ${fmt(capMetal)}">
            <div class="fge-res-ico">${miniMetalSvg}</div>
            <div class="fge-res-data">
              <small>Metal <span class="c-green">+${fmt(metalRate)}/h</span></small>
              <strong class="${r.metal >= capMetal ? 'c-red' : ''}">${fmt(r.metal)}</strong>
            </div>
          </div>
          <div class="fge-res-item" title="Produção: +${fmt(circuitRate)}/h · Armazém: ${fmt(r.crystal)} / ${fmt(capCrystal)}">
            <div class="fge-res-ico">${purpleCrystalSvg}</div>
            <div class="fge-res-data">
              <small>Cristal de Ki <span class="c-green">+${fmt(circuitRate)}/h</span></small>
              <strong class="${r.crystal >= capCrystal ? 'c-red' : ''}">${fmt(r.crystal)}</strong>
            </div>
          </div>
          <div class="fge-res-item" title="Produção líquida: ${fuelRate >= 0 ? '+' : ''}${fmt(fuelRate)}/h · Tanque: ${fmt(r.fuel)} / ${fmt(capFuel)}">
            <div class="fge-res-ico">${miniFuelSvg}</div>
            <div class="fge-res-data">
              <small>Combustível <span class="c-green">+${fmt(fuelRate)}/h</span></small>
              <strong class="${r.fuel >= capFuel ? 'c-red' : ''}">${fmt(r.fuel)}</strong>
            </div>
          </div>
          <div class="fge-res-item" title="Balanço de Energia (${fmt(energyProd)} cap.)">
            <div class="fge-res-ico">${miniEnergySvg}</div>
            <div class="fge-res-data">
              <small>Energia <span class="muted">(${fmt(energyProd)})</span></small>
              <strong class="c-energy">${fmt(r.energy)}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Emblema Central (Escudo Imperial Freeza's Galactic Empire) -->
      <div class="fge-center-crest">
        <div class="fge-crest-shield">
          <svg viewBox="0 0 64 68" xmlns="http://www.w3.org/2000/svg">
            <polygon points="32,3 57,17 49,54 32,65 15,54 7,17" fill="#170b2b" stroke="#e2e8f0" stroke-width="2.5"/>
            <polygon points="32,7 52,19 45,51 32,60 19,51 12,19" fill="#581c87" stroke="#c084fc" stroke-width="1.5"/>
            <circle cx="32" cy="25" r="12" fill="#090d16" stroke="#f8fafc" stroke-width="2.2"/>
            <path d="M21 28 Q32 37 43 28" fill="none" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round"/>
            <polygon points="24,42 32,54 40,42 32,46" fill="#f8fafc"/>
          </svg>
        </div>
        <div class="fge-crest-title">
          FREEZA'S
          <span>GALACTIC EMPIRE</span>
        </div>
      </div>

      <!-- 4. Comandante & Zeni Imperial (Moeda do Império) -->
      <div class="fge-player-col">
        <div class="fge-player-box" onclick="openGlobalRankingModal()" title="Abrir Ranking Galáctico Online (PvP)">
          <div class="fge-player-meta">
            <span class="fge-player-name">${state.profile.name}</span>
            <span class="fge-player-pts"><span>🏆</span> ${fmt(totalPower())}</span>
          </div>
          <div class="fge-mini-avatar">${getRacePortraitSvg(state.profile.race)}</div>
        </div>
        <div class="fge-dm-box" onclick="showPage('market')" title="Zeni Imperial — Moeda Oficial do Império de Freeza">
          <div class="fge-dm-meta">
            <small>Zeni Imperial</small>
            <strong>${fmt(r.credits)}</strong>
          </div>
          <div class="fge-dm-gem">${purpleCrystalSvg}</div>
        </div>
      </div>

      <!-- 5. Relógio, Ícones de Sistema (Mensagens/Backup, Troféu/Diretivas, Config/Restaurar, Sair) e Wiki -->
      <div class="fge-right-col">
        <div class="fge-sys-row">
          <div class="ogx-clock" id="server-clock" title="Velocidade do Universo: ${getUniverseSpeed()}x">${dateStr} · <b class="c-cyan">${getUniverseSpeed()}x</b><br>${timeStr}</div>
          <div class="fge-sys-btns">
            <button onclick="exportBackup()" title="Mensagens / Exportar Backup">✉</button>
            <button onclick="showPage('directives')" title="Conquistas &amp; Diretivas">🏆</button>
            <button onclick="document.getElementById('backupFile').click()" title="Configurações / Restaurar Save">⚙</button>
            <button onclick="logout()" title="Encerrar Sessão">⏻</button>
          </div>
        </div>
        <button class="fge-wiki-btn" onclick="openWikiModal()">
          <span>Wiki</span>
          <span style="font-size:16px">📖</span>
        </button>
      </div>
    `;
  }

  normalizeColoniesState();
  const isHome = isHomeworldActive();
  document.querySelectorAll('#left-menu .nav').forEach(btn => {
    const pg = btn.getAttribute('data-page');
    const allowed = isHome || COLONY_ALLOWED_PAGES.has(pg);
    btn.classList.toggle('colony-locked', !allowed);
    if (!allowed) {
      btn.setAttribute('title', 'Disponível apenas na Base Imperial');
    } else {
      btn.removeAttribute('title');
    }
  });
  renderRightPlanets();
}

function focusColonyPlanet(planetId) {
  window.selectedColonyId = planetId;
  showPage('planets');
}

function syncWorldNavigationLocks() {
  const isHome = isHomeworldActive();
  const resBtn = document.getElementById('nav-resources');
  if (resBtn) {
    resBtn.style.display = isHome ? 'none' : '';
  }
  document.querySelectorAll('#left-menu .nav').forEach(btn => {
    const pg = btn.getAttribute('data-page');
    const allowed = isPageAllowedOnActiveWorld(pg);
    btn.classList.toggle('colony-locked', !allowed);
    if (!allowed) {
      btn.setAttribute('title', isHome ? 'Disponível apenas nos planetas dominados' : 'Disponível apenas na Nave-Mãe');
    } else {
      btn.removeAttribute('title');
    }
  });
}

function renderRightPlanets() {
  const listEl = document.getElementById('right-planet-list');
  const countEl = document.getElementById('right-planet-count');
  if (!listEl || !state) return;
  normalizeColoniesState();
  syncWorldNavigationLocks();
  const total = 1 + state.planets.length;
  if (countEl) countEl.textContent = total;

  const isHome = isHomeworldActive();
  const mc = state.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  const msCoords = `[${mc.universe}:${mc.galaxy}:${mc.system}]`;
  const qCount = (state.buildQueue?.length || 0) + (state.barracksQueue?.length || 0);
  const msFields = typeof getMothershipFieldsInfo === 'function' ? getMothershipFieldsInfo() : { used: 6, max: 10 };
  const mothershipSvg = `
    <svg viewBox="0 0 64 64" width="38" height="38" style="display:block;margin:0 auto;filter:drop-shadow(0 0 8px rgba(168,85,247,0.75))">
      <defs>
        <radialGradient id="msHullGrad" cx="40%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#f3e8ff"/>
          <stop offset="50%" stop-color="#9333ea"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </radialGradient>
        <linearGradient id="msRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="50%" stop-color="#e879f9"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="36" rx="28" ry="8.5" fill="none" stroke="url(#msRingGrad)" stroke-width="3"/>
      <path d="M12 34 C12 20, 52 20, 52 34 C52 44, 42 49, 32 49 C22 49, 12 44, 12 34 Z" fill="url(#msHullGrad)" stroke="#c084fc" stroke-width="1.5"/>
      <ellipse cx="32" cy="24" rx="10" ry="5.5" fill="#e0f2fe" opacity="0.9"/>
      <polygon points="32,8 28,18 36,18" fill="#facc15"/>
      <circle cx="20" cy="36" r="2.2" fill="#38bdf8"/>
      <circle cx="32" cy="38" r="2.5" fill="#facc15"/>
      <circle cx="44" cy="36" r="2.2" fill="#38bdf8"/>
      <path d="M24 49 L21 56 L27 51 Z" fill="#a855f7"/>
      <path d="M40 49 L43 56 L37 51 Z" fill="#a855f7"/>
    </svg>
  `;
  let html = `<div class="planet-item ${isHome ? 'active' : ''}" onclick="selectWorldContext('homeworld')" title="Nave-Mãe Imperial ${msCoords} · ${msFields.used}/${msFields.max} campos orbitais · Estilo Lua (sem minas)">
    <div style="width:42px;height:42px;margin:0 auto 2px;display:flex;align-items:center;justify-content:center">${mothershipSvg}</div>
    <div class="p-name">Nave-Mãe</div>
    <div class="p-coords">${msCoords} ${qCount ? `· ⏳${qCount}` : ''}</div>
    <div class="p-mini-rate">${msFields.used}/${msFields.max} campos</div>
  </div>`;

  html += state.planets.map(p => {
    const col = createColonyObject(p);
    const coords = col.coords || '[1:1:4]';
    const ext = typeof getPlanetExtractStatus === 'function' ? getPlanetExtractStatus(col) : { ready: false };
    const prod = typeof getPlanetHourlyProduction === 'function' ? getPlanetHourlyProduction(col) : { metal: 0, crystal: 0, fuel: 0 };
    const isSelected = !isHome && window.activeWorldId === col.planetId;
    const colQ = (Array.isArray(col.barracksQueue) ? col.barracksQueue.length : 0) + (Array.isArray(col.buildQueue) ? col.buildQueue.length : 0);
    const usedF = typeof getColonyUsedFields === 'function' ? getColonyUsedFields(col) : 5;
    const maxF = col.fields || 160;
    return `<div class="planet-item ${isSelected ? 'active' : ''}" onclick="selectWorldContext('${col.planetId}')" title="${col.name} ${coords} · ${usedF}/${maxF} campos · Recursos, Instalações e Quartel · +${fmt(prod.metal)}⛏ +${fmt(prod.crystal)}⚡ +${fmt(prod.fuel)}♨/h">
      <div class="planet-thumb colony-world"></div>
      <div class="p-name">${col.name}</div>
      <div class="p-coords">${coords} ${colQ ? `· ⏳${colQ}` : ''} ${ext.ready ? '<span class="c-green">●</span>' : ''}</div>
      <div class="p-mini-rate">${usedF}/${maxF} campos</div>
    </div>`;
  }).join('');

  listEl.innerHTML = html;
}

function render() {
  if (!state) return;
  if (typeof syncWorldNavigationLocks === 'function') syncWorldNavigationLocks();
  renderResources();
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.dataset.page === currentPage));
  const pages = {
    dashboard: dashboardPage,
    base: basePage,
    facilities: facilitiesPage,
    barracks: barracksPage,
    army: armyPage,
    galaxy: galaxyPage,
    expeditions: expeditionsPage,
    planets: planetsPage,
    market: marketPage,
    research: researchPage,
    directives: directivesPage};
  const fn = pages[currentPage] || dashboardPage;
  document.getElementById('content').innerHTML = fn();
  bindDynamic();
}


const COLONY_ALLOWED_PAGES = new Set(['dashboard', 'base', 'facilities', 'barracks']);

window.activeWorldId = window.activeWorldId || 'homeworld';

function createColonyObject(defOrExisting, extra = {}) {
  const def = typeof defOrExisting === 'string'
    ? planetDefs.find(x => x.id === defOrExisting)
    : (defOrExisting?.planetId ? planetDefs.find(x => x.id === defOrExisting.planetId) || defOrExisting : defOrExisting);

  const planetId = extra.planetId || defOrExisting?.planetId || def?.id || 'colony_world';
  const coords = extra.coords || defOrExisting?.coords || (def ? `[${def.galaxy}:${def.system}:4]` : '[1:12:4]');
  const name = extra.name || defOrExisting?.name || def?.name || 'Mundo Conquistado';

  const baseProd = extra.baseProd || defOrExisting?.baseProd || {
    metal: Math.max(20, Math.floor((def?.metal || 300) * 0.065)),
    crystal: Math.max(10, Math.floor((def?.crystal || 180) * 0.055)),
    fuel: Math.max(8, Math.floor((def?.fuel || 120) * 0.055))
  };

  const defaultBuildings = {
    metal: 1, crystal: 1, fuel: 1, reactor: 1, fusion: 0,
    metal_storage: 0, crystal_storage: 0, fuel_storage: 0,
    robotics: 0, barracks: 1, tech_lab: 0,
    nanite_factory: 0, imperial_dome: 0, iron_dome: 0
  };

  const existingBuildings = (defOrExisting && typeof defOrExisting.buildings === 'object' && defOrExisting.buildings)
    ? defOrExisting.buildings
    : {};

  const mergedBuildings = {
    ...defaultBuildings,
    ...existingBuildings,
    metal: Math.max(1, Number(existingBuildings.metal ?? defOrExisting?.mineMetal ?? extra.mineMetal ?? 1) || 1),
    crystal: Math.max(1, Number(existingBuildings.crystal ?? defOrExisting?.mineCrystal ?? extra.mineCrystal ?? 1) || 1),
    fuel: Math.max(1, Number(existingBuildings.fuel ?? defOrExisting?.mineFuel ?? extra.mineFuel ?? 1) || 1),
    barracks: Math.max(1, Number(existingBuildings.barracks ?? 1) || 1)
  };

  const existingBarracks = (defOrExisting && typeof defOrExisting.barracks === 'object' && defOrExisting.barracks)
    ? defOrExisting.barracks
    : {};

  return {
    id: planetId,
    planetId,
    name,
    coords,
    type: 'conquered_colony',
    isHomeworld: false,
    unlockedMenus: ['dashboard', 'base', 'facilities', 'barracks'],
    value: Number(extra.value ?? defOrExisting?.value ?? def?.difficulty ?? 250) || 250,
    conquered: Number(extra.conquered ?? defOrExisting?.conquered ?? Date.now()) || Date.now(),
    lastExtracted: Number(extra.lastExtracted ?? defOrExisting?.lastExtracted ?? 0) || 0,
    fields: Math.max(120, Number(extra.fields ?? defOrExisting?.fields ?? def?.fields ?? 160) || 160),
    isStarterPlanet: Boolean(extra.isStarterPlanet ?? defOrExisting?.isStarterPlanet),
    infraLevel: Math.max(1, Number(extra.infraLevel ?? defOrExisting?.infraLevel ?? 1) || 1),
    mineMetal: mergedBuildings.metal,
    mineCrystal: mergedBuildings.crystal,
    mineFuel: mergedBuildings.fuel,
    baseProd: { ...baseProd },
    production: { ...(extra.production || defOrExisting?.production || baseProd) },
    buildings: mergedBuildings,
    resources: {
      metal: Math.max(0, Number(defOrExisting?.resources?.metal ?? extra?.resources?.metal ?? 600) || 0),
      crystal: Math.max(0, Number(defOrExisting?.resources?.crystal ?? extra?.resources?.crystal ?? 350) || 0),
      fuel: Math.max(0, Number(defOrExisting?.resources?.fuel ?? extra?.resources?.fuel ?? 200) || 0),
      energy: Number(defOrExisting?.resources?.energy ?? extra?.resources?.energy ?? 0) || 0
    },
    buildQueue: Array.isArray(defOrExisting?.buildQueue) ? defOrExisting.buildQueue : [],
    barracks: {
      colony_militia: Number(existingBarracks.colony_militia) || 0,
      colony_shock: Number(existingBarracks.colony_shock) || 0,
      colony_hauler: Number(existingBarracks.colony_hauler) || 0
    },
    barracksQueue: Array.isArray(defOrExisting?.barracksQueue) ? defOrExisting.barracksQueue : []
  };
}

function getActiveWorldResources() {
  const col = getActiveColonyObject();
  if (col) {
    col.resources = col.resources || { metal: 600, crystal: 350, fuel: 200, energy: 0 };
    return col.resources;
  }
  return state?.resources || {};
}

function getActiveWorldBuildings() {
  const col = getActiveColonyObject();
  if (col) {
    col.buildings = col.buildings || {
      metal: 1, crystal: 1, fuel: 1, reactor: 1, fusion: 0,
      metal_storage: 0, crystal_storage: 0, fuel_storage: 0,
      robotics: 0, barracks: 1, tech_lab: 0,
      nanite_factory: 0, imperial_dome: 0, iron_dome: 0
    };
    return col.buildings;
  }
  return state?.buildings || {};
}

function getActiveWorldBuildQueue() {
  const col = getActiveColonyObject();
  if (col) {
    if (!Array.isArray(col.buildQueue)) col.buildQueue = [];
    return col.buildQueue;
  }
  if (!Array.isArray(state.buildQueue)) state.buildQueue = [];
  return state.buildQueue;
}

function normalizeColoniesState() {
  if (!state) return;
  if (!Array.isArray(state.planets)) state.planets = [];
  state.planets = state.planets.map(p => createColonyObject(p));
  if (window.activeWorldId !== 'homeworld') {
    const found = state.planets.find(p => p.planetId === window.activeWorldId || p.id === window.activeWorldId);
    if (!found) {
      window.activeWorldId = 'homeworld';
    }
  }
}

function isHomeworldActive() {
  return !window.activeWorldId || window.activeWorldId === 'homeworld';
}

function getActiveColonyObject() {
  if (!state || isHomeworldActive()) return null;
  return (state.planets || []).find(p => p.planetId === window.activeWorldId || p.id === window.activeWorldId) || null;
}

function isPageAllowedOnActiveWorld(pageId) {
  if (isHomeworldActive()) {
    return pageId !== 'base';
  }
  return COLONY_ALLOWED_PAGES.has(pageId);
}

function selectWorldContext(worldId, desiredPage = null) {
  normalizeColoniesState();
  if (!worldId || worldId === 'homeworld') {
    window.activeWorldId = 'homeworld';
    window.selectedColonyId = null;
    const nextPg = desiredPage || (currentPage === 'base' ? 'dashboard' : currentPage);
    currentPage = nextPg === 'base' ? 'dashboard' : nextPg;
    render();
    return;
  }
  const col = (state.planets || []).find(p => p.planetId === worldId || p.id === worldId);
  if (!col) {
    window.activeWorldId = 'homeworld';
    currentPage = 'dashboard';
    render();
    return;
  }
  window.activeWorldId = col.planetId;
  window.selectedColonyId = col.planetId;
  if (desiredPage && COLONY_ALLOWED_PAGES.has(desiredPage)) {
    currentPage = desiredPage;
  } else if (!COLONY_ALLOWED_PAGES.has(currentPage)) {
    currentPage = 'dashboard';
  }
  render();
}

function showPage(p) {
  closeModal();
  normalizeColoniesState();
  if (p === 'planets') {
    p = 'dashboard';
  }
  if (!isPageAllowedOnActiveWorld(p)) {
    if (isHomeworldActive() && p === 'base') {
      toast('🛸 Nave-Mãe não possui minas de recursos (estilo Lua). Selecione um planeta dominado para acessar Recursos.');
      currentPage = 'dashboard';
      render();
      return;
    }
    const col = getActiveColonyObject();
    toast(`🔒 ${col ? col.name : 'Mundo Conquistado'}: apenas Visão Geral, Recursos, Instalações e Quartel estão disponíveis.`);
    currentPage = COLONY_ALLOWED_PAGES.has(currentPage) ? currentPage : 'dashboard';
    render();
    return;
  }
  currentPage = p;
  render();
}

function head(kicker, title, desc) {
  return `<div class="page-head"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><div class="muted">${desc}</div></div></div>`;
}

function card(title, body, span = 'span-6') {
  return `<section class="card ${span}"><h3>${title}</h3>${body}</section>`;
}

function xpNeed(l) { return 100 * l * l; }

function totalBarracksCount() {
  const b = state?.barracks || {};
  return allBarracksDefs.reduce((acc, d) => acc + (b[d.id] || 0), 0);
}

function totalCombatantsCount() {
  const b = state?.barracks || {};
  const list = typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot);
  return list.reduce((acc, d) => acc + (b[d.id] || 0), 0);
}

function totalCiviliansCount() {
  const b = state?.barracks || {};
  return civilianDefs.reduce((acc, d) => acc + (b[d.id] || 0), 0);
}

function getArkTroopSlotCapacity(arkQty = null) {
  const count = arkQty !== null ? Math.max(0, Math.floor(Number(arkQty) || 0)) : Math.max(0, Math.floor(Number(state?.barracks?.imperial_ark) || 0));
  return count * 25;
}

function totalCombatantsPower() {
  const b = state?.barracks || {};
  const list = typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot);
  return list.reduce((acc, d) => {
    const qty = Number(b[d.id]) || 0;
    if (qty <= 0) return acc;
    let unitPwr = Number(d.power);
    if (!Number.isFinite(unitPwr) || unitPwr <= 0) {
      if (typeof getUnitEffectiveStats === 'function') {
        const st = getUnitEffectiveStats(d);
        unitPwr = Number(st.power) || Math.floor((st.atk || 0) + (st.shield || 0) + (st.integrity || 0) / 4);
      } else {
        const m = Number(d.cost?.metal) || 0;
        const c = Number(d.cost?.crystal) || 0;
        unitPwr = Math.floor((Number(d.atk) || 0) + (Number(d.shield) || 0) + Math.floor((m + c) / 10) / 4);
      }
    }
    return acc + qty * (Number.isFinite(unitPwr) && unitPwr > 0 ? unitPwr : 18);
  }, 0);
}

function totalCargoCapacity() {
  const b = state?.barracks || {};
  const baseCap = civilianDefs.reduce((acc, d) => {
    if (d.id === 'spy' || d.id === 'solar_satellite' || d.id === 'crawler') return acc;
    return acc + (b[d.id] || 0) * (d.cargo || 0);
  }, 0);
  return Math.floor(baseCap * (1 + (state?.research?.hyperspace_tech || 0) * 0.05));
}

function getInvestedBuildingResources(buildingsObj, queueArr = []) {
  const b = buildingsObj || {};
  const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage', 'robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome']);
  const allDefs = [...(typeof resourceBuildingDefs !== 'undefined' ? resourceBuildingDefs : []), ...(typeof facilityBuildingDefs !== 'undefined' ? facilityBuildingDefs : [])];
  let total = 0;

  allDefs.forEach(def => {
    const startLvl = zeroStartIds.has(def.id) ? 0 : 1;
    const curLvl = Math.max(startLvl, Math.floor(Number(b[def.id]) || startLvl));
    for (let lv = startLvl; lv < curLvl; lv++) {
      const c = typeof buildingCost === 'function' ? buildingCost(def, lv) : {};
      total += (Number(c.metal) || 0) + (Number(c.crystal) || 0) + (Number(c.fuel) || 0);
    }
  });

  if (Array.isArray(queueArr)) {
    queueArr.forEach(item => {
      const def = allDefs.find(x => x.id === item?.buildingId);
      const targetLvl = Math.max(1, Math.floor(Number(item?.targetLevel) || 1));
      if (def) {
        const c = typeof buildingCost === 'function' ? buildingCost(def, targetLvl - 1) : {};
        total += (Number(c.metal) || 0) + (Number(c.crystal) || 0) + (Number(c.fuel) || 0);
      }
    });
  }

  return total;
}

function getInvestedResearchResources() {
  const resObj = state?.research || {};
  const defs = typeof researchDefs !== 'undefined' ? researchDefs : [];
  let total = 0;

  defs.forEach(def => {
    const curLvl = Math.max(0, Math.floor(Number(resObj[def.id]) || 0));
    for (let lv = 0; lv < curLvl; lv++) {
      const c = typeof researchCost === 'function' ? researchCost(def, lv) : {};
      total += (Number(c.metal) || 0) + (Number(c.crystal) || 0) + (Number(c.fuel) || 0);
    }
  });

  const rq = state?.researchQueue;
  if (rq && rq.techId) {
    const def = defs.find(x => x.id === rq.techId);
    const targetLvl = Math.max(1, Math.floor(Number(rq.targetLevel) || 1));
    if (def) {
      const c = typeof researchCost === 'function' ? researchCost(def, targetLvl - 1) : {};
      total += (Number(c.metal) || 0) + (Number(c.crystal) || 0) + (Number(c.fuel) || 0);
    }
  }

  return total;
}

function getInvestedEmpireFleetResources() {
  const br = state?.barracks || {};
  const defs = [
    ...(typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)),
    ...(typeof civilianDefs !== 'undefined' ? civilianDefs : [])
  ];
  let total = 0;

  defs.forEach(def => {
    const qty = Math.max(0, Math.floor(Number(br[def.id]) || 0));
    if (qty > 0 && def.cost) {
      const unitRes = (Number(def.cost.metal) || 0) + (Number(def.cost.crystal) || 0) + (Number(def.cost.fuel) || 0);
      total += qty * unitRes;
    }
  });

  if (Array.isArray(state?.barracksQueue)) {
    state.barracksQueue.forEach(item => {
      const def = defs.find(x => x.id === item?.unitId);
      const rem = Math.max(0, Math.floor(Number(item?.remaining) || 0));
      if (def && rem > 0 && def.cost) {
        const unitRes = (Number(def.cost.metal) || 0) + (Number(def.cost.crystal) || 0) + (Number(def.cost.fuel) || 0);
        total += rem * unitRes;
      }
    });
  }

  return total;
}

function getColonyInvestedResources(col) {
  if (!col) return 0;
  const bRes = getInvestedBuildingResources(col.buildings || {}, col.buildQueue || []);
  const colDefs = typeof allColonyBarracksDefs !== 'undefined' ? allColonyBarracksDefs : [];
  const cb = col.barracks || {};
  let troopRes = 0;

  colDefs.forEach(def => {
    const qty = Math.max(0, Math.floor(Number(cb[def.id]) || 0));
    if (qty > 0 && def.cost) {
      const unitRes = (Number(def.cost.metal) || 0) + (Number(def.cost.crystal) || 0) + (Number(def.cost.fuel) || 0);
      troopRes += qty * unitRes;
    }
  });

  if (Array.isArray(col.barracksQueue)) {
    col.barracksQueue.forEach(item => {
      const def = colDefs.find(x => x.id === item?.unitId);
      const rem = Math.max(0, Math.floor(Number(item?.remaining) || 0));
      if (def && rem > 0 && def.cost) {
        const unitRes = (Number(def.cost.metal) || 0) + (Number(def.cost.crystal) || 0) + (Number(def.cost.fuel) || 0);
        troopRes += rem * unitRes;
      }
    });
  }

  return bRes + troopRes;
}

function getColonyScore(col) {
  return Math.max(0, Math.floor(getColonyInvestedResources(col) / 1000));
}

function getPlanetSellValue(p) {
  const baseVal = Math.max(0, Math.floor(Number(p?.value) || 6500));
  const colPts = getColonyScore(p);
  return baseVal + colPts; // 1 ponto = +1 Zeni Imperial
}

function getEmpireScoreBreakdown() {
  const homeBuildingsRes = getInvestedBuildingResources(state?.buildings || {}, state?.buildQueue || []);
  const researchRes = getInvestedResearchResources();
  const homeFleetRes = getInvestedEmpireFleetResources();
  const coloniesRes = (state?.planets || []).reduce((acc, p) => acc + getColonyInvestedResources(p), 0);
  const totalResources = homeBuildingsRes + researchRes + homeFleetRes + coloniesRes;
  return {
    buildingsPoints: Math.floor(homeBuildingsRes / 1000),
    researchPoints: Math.floor(researchRes / 1000),
    fleetPoints: Math.floor(homeFleetRes / 1000),
    coloniesPoints: Math.floor(coloniesRes / 1000),
    totalResources,
    totalPoints: Math.max(0, Math.floor(totalResources / 1000))
  };
}

function totalPower() {
  return getEmpireScoreBreakdown().totalPoints;
}

window.addEventListener('beforeunload', save);

function getColonyUsedFields(col) {
  if (!col || !col.buildings) return 0;
  return Object.values(col.buildings).reduce((acc, v) => acc + Math.max(0, Math.floor(Number(v) || 0)), 0);
}

function getMothershipFieldsInfo() {
  const b = state?.buildings || {};
  const facilityIds = ['imperial_base', 'metal_storage', 'crystal_storage', 'fuel_storage', 'robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome'];
  const used = facilityIds.reduce((acc, id) => acc + Math.max(0, Math.floor(Number(b[id]) || 0)), 0);
  const baseLvl = Math.max(0, Math.floor(Number(b.imperial_base) || 0));
  const max = 10 + baseLvl * 3;
  return { used, max, baseLvl };
}

function renameColonyPlanet(planetId) {
  if (!state || !Array.isArray(state.planets)) return;
  const target = state.planets.find(p => p.planetId === planetId || p.id === planetId);
  if (!target) return;
  const currentName = target.name || 'Colônia Imperial';
  const raw = window.prompt('Digite o novo nome para este planeta dominado:', currentName);
  if (raw === null) return;
  const clean = String(raw).trim().replace(/[<>]/g, '').slice(0, 28);
  if (!clean) {
    toast('⚠️ Informe um nome válido para o planeta.');
    return;
  }
  const oldName = target.name;
  target.name = clean;
  addReport(`✏️ Planeta ${oldName} ${target.coords || ''} renomeado para ${clean}.`);
  save();
  render();
  toast(`✏️ Planeta renomeado para "${clean}"!`);
}

function sellColonyToEmpire(planetId) {
  if (!state || !Array.isArray(state.planets)) return;
  const idx = state.planets.findIndex(p => p.planetId === planetId || p.id === planetId);
  if (idx === -1) return;
  const target = state.planets[idx];
  if (target.isStarterPlanet || target.planetId === 'freeza_outpost') {
    toast('⚠️ O planeta inicial concedido por Freeza não pode ser vendido.');
    return;
  }
  const sellVal = typeof getPlanetSellValue === 'function' ? getPlanetSellValue(target) : Math.max(5000, Number(target.value) || 6500);
  const ok = window.confirm(
    `Vender "${target.name}" ${target.coords || ''} ao Alto Império de Freeza por ${fmt(sellVal)} Zeni Imperial?\n\n` +
    `Atenção: você perderá o controle administrativo, minas e guarnição local deste planeta em troca do pagamento imediato em Zeni.`
  );
  if (!ok) return;

  state.planets.splice(idx, 1);
  if (!Array.isArray(state.soldPlanets)) state.soldPlanets = [];
  if (!state.soldPlanets.includes(target.planetId)) {
    state.soldPlanets.push(target.planetId);
  }
  state.resources.credits = (Number(state.resources.credits) || 0) + sellVal;
  addReport(`💰 Domínio ${target.name} ${target.coords || ''} vendido ao Império por +${fmt(sellVal)} Zeni Imperial.`);
  window.activeWorldId = 'homeworld';
  window.selectedColonyId = null;
  currentPage = 'dashboard';
  save();
  render();
  toast(`💰 ${target.name} vendido por +${fmt(sellVal)} Zeni Imperial!`);
}

window.addEventListener('DOMContentLoaded', () => {
  if (typeof getConfiguredFirebaseUrl === 'function') {
    const url = getConfiguredFirebaseUrl();
    const inp = document.getElementById('mpFirebaseUrlInput');
    if (inp && url) inp.value = url;
    if (typeof updateMpLoginBadge === 'function') updateMpLoginBadge();
  }
});
