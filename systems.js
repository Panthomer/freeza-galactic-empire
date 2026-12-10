/*
 * FREEZA'S GALACTIC EMPIRE — Sistemas e Central de Operações (v7.4)
 */

// researchDefs definido em js/data.js

function getStorageCapacity(resKey, buildingsObj) {
  const b = buildingsObj || state?.buildings || {};
  const map = { metal: 'metal_storage', crystal: 'crystal_storage', fuel: 'fuel_storage' };
  const bId = map[resKey];
  if (!bId) return Infinity;
  const lvl = Math.max(0, Math.floor(Number(b[bId]) || 0));
  // Classic exponential storage curve: 5000 * floor(2.5 * e^(20 * lvl / 33))
  return 5000 * Math.floor(2.5 * Math.exp((20 * lvl) / 33));
}

function getFusionFuelConsumption(level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  if (lvl <= 0) return 0;
  return Math.ceil(10 * lvl * Math.pow(1.1, lvl));
}

function getResourceProductionPerHour(buildingId, level, researchObj) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  if (lvl <= 0) return 0;
  const def = resourceBuildingDefs.find(x => x.id === buildingId);
  if (!def || def.isStorageBuilding) return 0;
  if (buildingId === 'reactor') {
    return Math.floor(def.rate * lvl * Math.pow(1.14, lvl));
  }
  if (buildingId === 'fusion') {
    const r = researchObj || state?.research || {};
    const energyTechLvl = Math.max(0, Number(r.energy_tech) || 0);
    return Math.floor(30 * lvl * Math.pow(1.05 + energyTechLvl * 0.01, lvl));
  }
  return Math.floor(def.rate * lvl * Math.pow(1.1, lvl));
}

function getResourceEnergyConsumption(buildingId, level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  if (lvl <= 0) return 0;
  const def = resourceBuildingDefs.find(x => x.id === buildingId);
  if (!def || !def.energyFactor) return 0;
  return Math.ceil(def.energyFactor * lvl * Math.pow(1.1, lvl));
}

function getSolarSatelliteEnergy(buildingsObj = null) {
  const isHome = !buildingsObj || buildingsObj === state?.buildings;
  if (!isHome) return 0;
  const sats = Math.max(0, Math.floor(Number(state?.barracks?.solar_satellite) || 0));
  return sats * 35;
}

function getCrawlerProductionBonus() {
  const crawlers = Math.max(0, Math.floor(Number(state?.barracks?.crawler) || 0));
  const b = state?.buildings || {};
  const maxCrawlers = Math.max(0, ((Number(b.metal) || 0) + (Number(b.crystal) || 0) + (Number(b.fuel) || 0)) * 8);
  const effectiveCrawlers = Math.min(crawlers, maxCrawlers);
  return Math.min(0.50, effectiveCrawlers * 0.005);
}

function getRequiredArksForTroops(troopCount) {
  const count = Math.max(0, Math.floor(Number(troopCount) || 0));
  if (count <= 0) return 0;
  return Math.ceil(count / 25);
}

function getEmpireEnergyStats(buildingsObj, resourcesObj, researchObj) {
  const b = buildingsObj || state?.buildings || {};
  const res = resourcesObj || state?.resources || {};
  const r = researchObj || state?.research || {};
  const energyUse =
    getResourceEnergyConsumption('metal', b.metal || 0) +
    getResourceEnergyConsumption('crystal', b.crystal || 0) +
    getResourceEnergyConsumption('fuel', b.fuel || 0);
  const reactorEnergy = getResourceProductionPerHour('reactor', b.reactor || 0, r);
  const fusionLvl = Math.max(0, Math.floor(Number(b.fusion) || 0));
  const fusionFuelUse = getFusionFuelConsumption(fusionLvl);
  const fusionActive = fusionLvl > 0 && ((res.fuel || 0) > 0 || getResourceProductionPerHour('fuel', b.fuel || 0, r) >= fusionFuelUse);
  const fusionEnergy = fusionActive ? getResourceProductionPerHour('fusion', fusionLvl, r) : 0;
  const satelliteEnergy = getSolarSatelliteEnergy(b);
  const energyProd = reactorEnergy + fusionEnergy + satelliteEnergy;
  const factor = energyUse > energyProd ? (energyProd / Math.max(1, energyUse)) : 1;
  return {
    energyUse,
    reactorEnergy,
    fusionEnergy,
    satelliteEnergy,
    fusionFuelUse: fusionActive ? fusionFuelUse : 0,
    energyProd,
    balance: energyProd - energyUse,
    factor,
    efficiencyPct: Math.min(100, Math.round(factor * 100))
  };
}

function getZeniTreasuryBonus(creditsVal) {
  const cr = Math.max(0, Number(creditsVal ?? state?.resources?.credits) || 0);
  if (cr >= 15000) return { tier: 'Tesouro Supremo', prodBonus: 0.25, combatBonus: 0.12, nextAt: null };
  if (cr >= 6000) return { tier: 'Reserva de Elite', prodBonus: 0.16, combatBonus: 0.08, nextAt: 15000 };
  if (cr >= 2500) return { tier: 'Cofre Imperial', prodBonus: 0.10, combatBonus: 0.05, nextAt: 6000 };
  if (cr >= 800) return { tier: 'Fundo Operacional', prodBonus: 0.05, combatBonus: 0.02, nextAt: 2500 };
  return { tier: 'Tesouro Básico', prodBonus: 0, combatBonus: 0, nextAt: 800 };
}

function getRushZeniCost(remMs) {
  const secs = Math.max(1, Math.ceil((Number(remMs) || 0) / 1000));
  return Math.max(15, Math.min(2500, Math.ceil(secs / 8) * 10));
}

function rushBuildQueueItem(queueId) {
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const targetQueue = col ? getActiveWorldBuildQueue() : state.buildQueue;
  const worldLabel = col ? ` (${col.name})` : '';
  if (!Array.isArray(targetQueue) || !targetQueue.length) return;
  const idx = targetQueue.findIndex(q => q.id === queueId);
  if (idx !== 0) { toast('Apenas a obra atualmente em execução pode ser concluída na hora.'); return; }
  const item = targetQueue[0];
  const remMs = Math.max(1000, item.finish - now());
  const cost = getRushZeniCost(remMs);
  if ((state.resources.credits || 0) < cost) {
    toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários).`);
    return;
  }
  state.resources.credits -= cost;
  item.finish = now() - 10;
  processQueues();
  addReport(`⚡ Obra acelerada com Zeni Imperial (-${fmt(cost)} ◈)${worldLabel}: ${item.name} Nv.${item.targetLevel} concluída.`);
  save();
  render();
  toast(`⚡ ${item.name}${worldLabel} Nv.${item.targetLevel} concluída imediatamente!`);
}

function rushBarracksQueueItem(queueId) {
  if (!Array.isArray(state.barracksQueue) || !state.barracksQueue.length) return;
  const idx = state.barracksQueue.findIndex(q => q.id === queueId);
  if (idx !== 0) { toast('Apenas o lote atualmente em treinamento pode ser concluído na hora.'); return; }
  const item = state.barracksQueue[0];
  const remMs = Math.max(1000, item.finish - now());
  const cost = getRushZeniCost(remMs);
  if ((state.resources.credits || 0) < cost) {
    toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários).`);
    return;
  }
  state.resources.credits -= cost;
  item.finish = now() - 10;
  processQueues();
  addReport(`⚡ Treinamento acelerado com Zeni Imperial (-${fmt(cost)} ◈): +${fmt(item.qty)} ${item.name}.`);
  save();
  render();
  toast(`⚡ +${fmt(item.qty)} ${item.name} prontos imediatamente!`);
}

function rushResearchQueue() {
  if (!state.researchQueue) return;
  const rq = state.researchQueue;
  const remMs = Math.max(1000, rq.finish - now());
  const cost = getRushZeniCost(remMs);
  if ((state.resources.credits || 0) < cost) {
    toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários).`);
    return;
  }
  state.resources.credits -= cost;
  rq.finish = now() - 10;
  processQueues();
  addReport(`⚡ Pesquisa acelerada com Zeni Imperial (-${fmt(cost)} ◈): ${rq.name} Nv.${rq.targetLevel}.`);
  save();
  render();
  toast(`⚡ Pesquisa ${rq.name} Nv.${rq.targetLevel} concluída!`);
}

function buyEmergencySupply(resKey, packMult = 1) {
  const packs = {
    metal: { name: 'Metal (Katchin)', amount: 600 * packMult, zeniCost: 120 * packMult },
    crystal: { name: 'Cristal de Ki', amount: 400 * packMult, zeniCost: 130 * packMult },
    fuel: { name: 'Plasma (Combustível)', amount: 260 * packMult, zeniCost: 140 * packMult }
  };
  const pack = packs[resKey];
  if (!pack) return;
  if ((state.resources.credits || 0) < pack.zeniCost) {
    toast(`Zeni Imperial insuficiente (${fmt(pack.zeniCost)} necessários).`);
    return;
  }
  const cap = getStorageCapacity(resKey, state.buildings);
  const cur = Number(state.resources[resKey]) || 0;
  if (cur >= cap) {
    toast(`Armazém de ${pack.name} já está lotado!`);
    return;
  }
  state.resources.credits -= pack.zeniCost;
  const added = Math.min(pack.amount, cap - cur);
  state.resources[resKey] = cur + added;
  addReport(`📦 Contrato Imperial (-${fmt(pack.zeniCost)} ◈): +${fmt(added)} ${pack.name} entregues na Base.`);
  save();
  render();
  toast(`📦 +${fmt(added)} ${pack.name} recebidos!`);
}

function bribePlanetDefenses(planetId) {
  const p = findPlanetDefById(planetId);
  if (!p) return;
  const cost = Math.max(220, Math.round(p.difficulty * 1.4));
  if ((state.resources.credits || 0) < cost) {
    toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários).`);
    return;
  }
  state.planetBribes = state.planetBribes || {};
  if (state.planetBribes[planetId]) {
    toast(`A guarnição de ${p.name} já foi subornada para a próxima invasão.`);
    return;
  }
  state.resources.credits -= cost;
  state.planetBribes[planetId] = true;
  addReport(`💰 Suborno Imperial em ${p.name} (-${fmt(cost)} ◈): oficiais locais aceitaram sabotar 25% das defesas na próxima invasão!`);
  if (document.getElementById('modalRoot')?.innerHTML) renderReconModal();
  save();
  render();
  if (state.intelReports?.[planetId]) {
    state.intelReports[planetId].stale = true;
    state.intelReports[planetId].staleReason = 'Suborno imperial aplicado (-25% defesas)';
  }
  toast(`💰 Defesas de ${p.name} sabotadas por suborno (-25% resistência inicial)!`);
}

function getImperialDomeDefense(level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  if (lvl <= 0) return 0;
  const shieldBonus = 1 + (state?.research?.shielding_tech || 0) * 0.10;
  return Math.floor(500 * (1 + (lvl - 1) * 0.20) * shieldBonus);
}

function getIronDomeInterceptors(level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  return lvl * 10;
}

function getBuildingBuildSeconds(def, currentLvl, buildingsObj = null) {
  const lvl = Math.max(0, Number(currentLvl) || 0);
  const b = buildingsObj || (typeof getActiveWorldBuildings === 'function' ? getActiveWorldBuildings() : (state?.buildings || {}));
  const robLvl = Math.max(0, Number(b.robotics) || 0);
  const naniteLvl = Math.max(0, Number(b.nanite_factory) || 0);
  const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  const speedDivisor = (1 + robLvl) * Math.pow(2, naniteLvl);

  if (def && (def.isResourceBuilding || def.isStorageBuilding || def.isFacilityBuilding)) {
    const cost = buildingCost(def, lvl);
    const metalVal = cost.metal || 0;
    const crystalVal = cost.crystal || 0;
    const rawHours = (metalVal + crystalVal) / (2500 * speedDivisor);
    const sec = Math.round(rawHours * 3600);
    return Math.max(1, Math.round((sec * 0.15) / uSpeed));
  }
  const baseSec = Number(def?.buildSec) || 12;
  return Math.max(1, Math.round((baseSec * Math.pow(1.25, Math.max(1, lvl) - 1)) / (Math.max(1, speedDivisor) * uSpeed)));
}

function getUnitEffectiveStats(def) {
  if (!def) return { integrity: 0, atk: 0, shield: 0, speed: 0, cargo: 0, fuelCost: 0, power: 0 };
  const r = state?.research || {};
  const m = Number(def.cost?.metal) || 0;
  const c = Number(def.cost?.crystal) || 0;
  const baseIntegrity = Math.floor((m + c) / 10);
  const integrity = Math.floor(baseIntegrity * (1 + (r.armour_tech || 0) * 0.10));
  const atk = Math.floor((Number(def.atk) || 0) * (1 + (r.weapons_tech || 0) * 0.10));
  const shield = Math.floor((Number(def.shield) || 0) * (1 + (r.shielding_tech || 0) * 0.10));

  let driveBonus = 0;
  if (def.reqTech?.hyperspace_drive) driveBonus = (r.hyperspace_drive || 0) * 0.30;
  else if (def.reqTech?.impulse_drive) driveBonus = (r.impulse_drive || 0) * 0.20;
  else driveBonus = (r.combustion_drive || 0) * 0.10;

  const speed = Math.floor((Number(def.speed) || 0) * (1 + driveBonus));
  const cargo = Math.floor((Number(def.cargo) || 0) * (1 + (r.hyperspace_tech || 0) * 0.05));
  const fuelCost = Number(def.fuelCost) || 0;
  const power = Math.max(1, Math.floor((integrity / 10) + atk + (shield * 0.5)));
  return { baseIntegrity, integrity, atk, shield, speed, cargo, fuelCost, power };
}

function checkUnitRequirements(def) {
  const missing = [];
  const b = state?.buildings || {};
  const r = state?.research || {};
  const reqB = def.reqBuildings || (def.reqBarracks ? { barracks: def.reqBarracks } : {});
  Object.entries(reqB).forEach(([bid, reqLvl]) => {
    const cur = Number(b[bid]) || 0;
    if (cur < reqLvl) {
      const bDef = buildingDefs.find(x => x.id === bid);
      missing.push(`${bDef ? bDef.name : bid} Nv.${reqLvl}`);
    }
  });
  const reqT = def.reqTech || {};
  Object.entries(reqT).forEach(([tid, reqLvl]) => {
    const cur = Number(r[tid]) || 0;
    if (cur < reqLvl) {
      const tDef = researchDefs.find(x => x.id === tid);
      missing.push(`${tDef ? tDef.name : tid} Nv.${reqLvl}`);
    }
  });
  return { met: missing.length === 0, missing };
}

function getBarracksUnitBuildSeconds(def, qty = 1) {
  const m = Number(def?.cost?.metal) || 0;
  const c = Number(def?.cost?.crystal) || 0;
  const b = state?.buildings || {};
  const barLvl = Math.max(1, Number(b.barracks) || 1);
  const naniteLvl = Math.max(0, Number(b.nanite_factory) || 0);
  const divisor = (1 + barLvl) * Math.pow(2, naniteLvl);
  // Proportional OGame unit construction time formula (rebalanced 1:10 scale)
  const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  const rawHours = (m + c) / (250 * divisor);
  const unitSec = Math.max(1, Math.round((rawHours * 3600 * 0.15) / uSpeed));
  return Math.max(2, unitSec * Math.max(1, Number(qty) || 1));
}

function formatDurationSeconds(totalSec) {
  const sec = Math.max(1, Math.floor(Number(totalSec) || 1));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h}h ${rm}m`;
}

function getGeneralSpecialty(g) {
  return generalSpecialties.find(sp => sp.id === g?.specialtyId) || generalSpecialties[0];
}

function cycleGeneralSpecialty(genId) {
  toast('Cada General DBZ possui sua própria doutrina fixa. Gire a Roleta de Generais para buscar outras doutrinas!');
}

function ensureGeneralContractFields(g) {
  if (!g) return g;
  if (!g.tplId) {
    const matched = dbzGeneralPool.find(x => x.name === g.name) || dbzGeneralPool[0];
    g.tplId = matched.tplId;
    g.title = g.title || matched.title;
    g.bio = g.bio || matched.bio;
    g.hireCost = g.hireCost || matched.hireCost;
    if (!generalSpecialties.some(sp => sp.id === g.specialtyId)) {
      g.specialtyId = matched.specialtyId;
    }
    if (!g.challenge) {
      g.challenge = {
        ...matched.challenge,
        progressWins: 0,
        progressDmg: 0,
        progressKills: 0,
        progressEliteKills: 0,
        progressFlawless: 0,
        progressCmdKills: 0,
        progressLoot: 0,
        progressRep: 0,
        completed: false
      };
    }
  }
  if (!g.contractMode) g.contractMode = 'trial';
  if (typeof g.battlesRemaining !== 'number') {
    g.battlesRemaining = g.contractMode === 'hired' ? 5 : 3;
  }
  return g;
}

function buildDbzGeneralFromTemplate(tpl, role = 'right_hand') {
  const m = tpl.mods || { atk: 12, def: 10, hp: 35, spd: 8, acc: 10, ki: 18 };
  const baseAtk = Math.max(85, 102 + m.atk + Math.floor(Math.random() * 10));
  const baseDef = Math.max(70, 86 + m.def + Math.floor(Math.random() * 10));
  const baseHp = Math.max(290, 360 + m.hp + Math.floor(Math.random() * 25));
  const baseSpd = Math.max(36, 48 + m.spd + Math.floor(Math.random() * 6));
  const baseAcc = Math.max(75, 88 + m.acc + Math.floor(Math.random() * 5));
  const baseKi = Math.max(60, 80 + m.ki + Math.floor(Math.random() * 10));
  return {
    id: state.nextId++,
    category: 'general',
    role,
    roleLabel: role === 'right_hand' ? 'Braço Direito' : 'Braço Esquerdo',
    tplId: tpl.tplId,
    specialtyId: tpl.specialtyId,
    name: tpl.name,
    title: tpl.title,
    bio: tpl.bio,
    race: tpl.race,
    hireCost: tpl.hireCost || 1200,
    contractMode: 'trial',
    battlesRemaining: 3,
    challenge: {
      ...tpl.challenge,
      progressWins: 0,
      progressDmg: 0,
      progressKills: 0,
      progressEliteKills: 0,
      progressFlawless: 0,
      progressCmdKills: 0,
      progressLoot: 0,
      progressRep: 0,
      completed: false
    },
    rank: getRankByLevel(1).name,
    level: 1, xp: 0,
    atk: baseAtk, def: baseDef, hp: baseHp, maxHp: baseHp, spd: baseSpd, acc: baseAcc, ki: baseKi,
    baseAtk, baseDef, baseHp, baseSpd, baseAcc, baseKi,
    status: 'Disponível', missions: 0, kills: 0
  };
}

function makeGeneral(role = 'right_hand') {
  const usedTplIds = new Set((state?.generals || []).map(g => g.tplId));
  const pool = dbzGeneralPool.filter(t => !usedTplIds.has(t.tplId));
  const list = pool.length ? pool : dbzGeneralPool;
  const tpl = list[Math.floor(Math.random() * list.length)];
  return buildDbzGeneralFromTemplate(tpl, role);
}

function getGeneralChallengeProgressText(g) {
  ensureGeneralContractFields(g);
  const ch = g.challenge;
  if (!ch) return 'Sem desafio';
  if (ch.completed) return '✅ Desafio Concluído — Pronto para Contratação (5 Combates)';
  switch (ch.type) {
    case 'frontal_wins_and_dmg':
      return `Vitórias Frontais: ${ch.progressWins || 0}/${ch.targetWins} · Dano: ${fmt(ch.progressDmg || 0)}/${fmt(ch.targetDmg)}`;
    case 'frontal_kills':
      return `Vitórias Frontais: ${ch.progressWins || 0}/${ch.targetWins} · Abates: ${ch.progressKills || 0}/${ch.targetKills}`;
    case 'surgical_mastery':
      return `Ataques Cirúrgicos: ${ch.progressWins || 0}/${ch.targetWins} · Comandantes/Guardas: ${ch.progressEliteKills || 0}/${ch.targetEliteKills}`;
    case 'flawless_or_cmd':
      return `Vitórias s/ Baixas: ${ch.progressFlawless || 0}/${ch.targetFlawless} OU Comandantes: ${ch.progressCmdKills || 0}/${ch.targetCmdKills}`;
    case 'infiltration_clean':
      return `Infiltrações (Infra ≥ ${ch.minInfra}%): ${ch.progressWins || 0}/${ch.targetWins}`;
    case 'infiltration_loot':
      return `Infiltrações: ${ch.progressWins || 0}/${ch.targetWins} · Saque: ${fmt(ch.progressLoot || 0)}/${fmt(ch.targetLoot)}`;
    case 'infiltration_lowloss':
      return `Infiltrações (≤ ${ch.maxLosses} baixa/batalha): ${ch.progressWins || 0}/${ch.targetWins}`;
    case 'terror_wins':
      return `Dominações pelo Medo com sucesso: ${ch.progressWins || 0}/${ch.targetWins}`;
    case 'terror_rep':
      return `Dominações pelo Medo: ${ch.progressWins || 0}/${ch.targetWins} · Rep ganha: +${ch.progressRep || 0}/+${ch.targetRep}`;
    default:
      return `${ch.progressWins || 0}/3`;
  }
}

function recordGeneralBattleOutcome(gen, ctx) {
  if (!gen) return;
  ensureGeneralContractFields(gen);
  const ch = gen.challenge;
  if (ch && !ch.completed) {
    const {
      stratId, won, dmgDealt = 0, enemyKilled = 0,
      alliedLost = 0, eliteKilled = 0, cmdKilled = 0,
      infraHealth = 100, lootTotal = 0, repGained = 0
    } = ctx;

    if (ch.type === 'frontal_wins_and_dmg') {
      if (stratId === 'frontal' && won) ch.progressWins = (ch.progressWins || 0) + 1;
      if (stratId === 'frontal') ch.progressDmg = (ch.progressDmg || 0) + dmgDealt;
      if ((ch.progressWins || 0) >= ch.targetWins && (ch.progressDmg || 0) >= ch.targetDmg) ch.completed = true;
    } else if (ch.type === 'frontal_kills') {
      if (stratId === 'frontal' && won) ch.progressWins = (ch.progressWins || 0) + 1;
      if (stratId === 'frontal') ch.progressKills = (ch.progressKills || 0) + enemyKilled;
      if ((ch.progressWins || 0) >= ch.targetWins && (ch.progressKills || 0) >= ch.targetKills) ch.completed = true;
    } else if (ch.type === 'surgical_mastery') {
      if (stratId === 'surgical' && won) ch.progressWins = (ch.progressWins || 0) + 1;
      ch.progressEliteKills = (ch.progressEliteKills || 0) + eliteKilled;
      if ((ch.progressWins || 0) >= ch.targetWins && (ch.progressEliteKills || 0) >= ch.targetEliteKills) ch.completed = true;
    } else if (ch.type === 'flawless_or_cmd') {
      if (won && alliedLost === 0) ch.progressFlawless = (ch.progressFlawless || 0) + 1;
      ch.progressCmdKills = (ch.progressCmdKills || 0) + cmdKilled;
      if ((ch.progressFlawless || 0) >= ch.targetFlawless || (ch.progressCmdKills || 0) >= ch.targetCmdKills) ch.completed = true;
    } else if (ch.type === 'infiltration_clean') {
      if (stratId === 'infiltration' && won && infraHealth >= (ch.minInfra || 90)) {
        ch.progressWins = (ch.progressWins || 0) + 1;
      }
      if ((ch.progressWins || 0) >= ch.targetWins) ch.completed = true;
    } else if (ch.type === 'infiltration_loot') {
      if (stratId === 'infiltration' && won) ch.progressWins = (ch.progressWins || 0) + 1;
      ch.progressLoot = (ch.progressLoot || 0) + lootTotal;
      if ((ch.progressWins || 0) >= ch.targetWins && (ch.progressLoot || 0) >= ch.targetLoot) ch.completed = true;
    } else if (ch.type === 'infiltration_lowloss') {
      if (stratId === 'infiltration' && won && alliedLost <= (ch.maxLosses ?? 1)) {
        ch.progressWins = (ch.progressWins || 0) + 1;
      }
      if ((ch.progressWins || 0) >= ch.targetWins) ch.completed = true;
    } else if (ch.type === 'terror_wins') {
      if (stratId === 'terror' && won) ch.progressWins = (ch.progressWins || 0) + 1;
      if ((ch.progressWins || 0) >= ch.targetWins) ch.completed = true;
    } else if (ch.type === 'terror_rep') {
      if (stratId === 'terror' && won) ch.progressWins = (ch.progressWins || 0) + 1;
      if (repGained > 0) ch.progressRep = (ch.progressRep || 0) + repGained;
      if ((ch.progressWins || 0) >= ch.targetWins && (ch.progressRep || 0) >= ch.targetRep) ch.completed = true;
    }

    if (ch.completed) {
      addReport(`🏆 Desafio de ${gen.name} (${ch.title}) CONCLUÍDO! Agora você pode contratá-lo por 5 combates.`);
      toast(`🏆 ${gen.name} concluiu "${ch.title}"!`);
    }
  }

  gen.battlesRemaining = Math.max(0, (Number(gen.battlesRemaining) || 0) - 1);
}

function checkExpiredGeneralsAfterCampaign(c) {
  if (!c) return;
  const gIdx = (state.generals || []).findIndex(x => x.id === c.generalId);
  if (gIdx === -1) return;
  const gen = state.generals[gIdx];
  ensureGeneralContractFields(gen);
  if (gen.battlesRemaining <= 0) {
    if (gen.contractMode === 'trial') {
      state.generals.splice(gIdx, 1);
      addReport(`⌛ Os 3 combates iniciais de ${gen.name} terminaram sem contratação e ele deixou o Império!`);
      toast(`⌛ ${gen.name} cumpriu seus 3 combates e foi embora!`);
    } else {
      gen.battlesRemaining = 0;
      gen.contractExpired = true;
      addReport(`📜 Contrato de 5 combates de ${gen.name} encerrou! Pague em Zeni Imperial para renovar por mais 5 combates ou dispense-o.`);
      toast(`📜 Contrato de ${gen.name} encerrou (0 combates restantes).`);
    }
  }
}

function hireOrRenewGeneralContract(genId) {
  const gen = (state.generals || []).find(g => g.id === genId);
  if (!gen) return;
  ensureGeneralContractFields(gen);
  if (!gen.challenge?.completed) {
    toast(`Conclua primeiro o desafio "${gen.challenge?.title}" deste general!`);
    return;
  }
  const cost = Math.max(600, Number(gen.hireCost) || 1200);
  if ((state.resources.credits || 0) < cost) {
    toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários).`);
    return;
  }
  state.resources.credits -= cost;
  gen.contractMode = 'hired';
  gen.contractExpired = false;
  gen.battlesRemaining = 5;
  addReport(`✍️ ${gen.name} foi escolhido oficialmente (-${fmt(cost)} Zeni Imperial) por um período de 5 combates!`);
  save();
  render();
  toast(`✍️ ${gen.name} contratado por 5 combates!`);
}

function dismissGeneral(genId) {
  const idx = (state.generals || []).findIndex(g => g.id === genId);
  if (idx === -1) return;
  const gen = state.generals[idx];
  if (gen.status !== 'Disponível') {
    toast('Não é possível dispensar um general que está em campanha.');
    return;
  }
  state.generals.splice(idx, 1);
  addReport(`🚪 ${gen.name} foi dispensado do Alto Comando Imperial.`);
  save();
  render();
  toast(`${gen.name} dispensado.`);
}

let generalRouletteState = {
  targetRole: 'right_hand',
  lastRolledTpl: null
};

function openGeneralRouletteModal(role = null) {
  const rightHand = state.generals.find(g => g.role === 'right_hand');
  const leftHand = state.generals.find(g => g.role === 'left_hand');
  const chosenRole = role || (!rightHand ? 'right_hand' : !leftHand ? 'left_hand' : 'right_hand');
  generalRouletteState.targetRole = chosenRole;
  renderGeneralRouletteModal();
}

function setGeneralRouletteRole(role) {
  generalRouletteState.targetRole = role;
  renderGeneralRouletteModal();
}

function spinGeneralRoulette() {
  const cost = GENERAL_ROULETTE_COST;
  if ((state.resources.credits || 0) < cost) {
    toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários para girar a roleta).`);
    return;
  }
  const role = generalRouletteState.targetRole || 'right_hand';
  const existing = state.generals.find(g => g.role === role);
  if (existing && existing.status !== 'Disponível') {
    toast(`O general atual de ${role === 'right_hand' ? 'Braço Direito' : 'Braço Esquerdo'} está em campanha.`);
    return;
  }

  state.resources.credits -= cost;

  const activeTplIds = new Set((state.generals || []).map(g => g.tplId));
  const candidates = dbzGeneralPool.filter(t => !activeTplIds.has(t.tplId));
  const pool = candidates.length ? candidates : dbzGeneralPool;
  const pickedTpl = pool[Math.floor(Math.random() * pool.length)];

  const newGen = buildDbzGeneralFromTemplate(pickedTpl, role);
  if (existing) {
    const idx = state.generals.findIndex(g => g.id === existing.id);
    state.generals[idx] = newGen;
  } else if (role === 'right_hand') {
    state.generals.unshift(newGen);
  } else {
    state.generals.push(newGen);
  }

  generalRouletteState.lastRolledTpl = pickedTpl;
  dailyCount('recruit');
  addReport(`🎰 Roleta Imperial (-${fmt(cost)} Zeni): ${newGen.name} (${getGeneralSpecialty(newGen).name}) assumiu ${newGen.roleLabel} por 3 combates de teste!`);
  save();
  render();
  renderGeneralRouletteModal();
  toast(`🎰 Sorteado: ${newGen.name} (3 combates iniciais)!`);
}

function renderGeneralRouletteModal() {
  const role = generalRouletteState.targetRole || 'right_hand';
  const roleLabel = role === 'right_hand' ? 'Braço Direito' : 'Braço Esquerdo';
  const currentInSlot = state.generals.find(g => g.role === role);
  const canSpin = (state.resources.credits || 0) >= GENERAL_ROULETTE_COST && (!currentInSlot || currentInSlot.status === 'Disponível');
  const lastTpl = generalRouletteState.lastRolledTpl;

  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal-card" style="max-width:680px">
        <div class="row">
          <div>
            <div class="eyebrow">Recrutamento Aleatório do Império</div>
            <h3>🎰 Roleta de Generais DBZ</h3>
          </div>
          <button onclick="closeModal()">✕</button>
        </div>

        <p class="small muted" style="margin:6px 0 10px">
          Gaste <b>${fmt(GENERAL_ROULETTE_COST)} Zeni Imperial</b> para girar a roleta. Todo general sorteado permanece por <b>3 combates iniciais</b>; para escolhê-lo oficialmente por <b>5 combates</b>, você precisa concluir seu <b>Desafio de Conquista</b> e pagar sua contratação em Zeni.
        </p>

        <div class="row" style="gap:8px;margin-bottom:10px">
          <button class="${role === 'right_hand' ? 'primary' : ''}" style="flex:1" onclick="setGeneralRouletteRole('right_hand')">
            Vaga: Braço Direito ${state.generals.find(g => g.role === 'right_hand') ? `(${state.generals.find(g => g.role === 'right_hand').name})` : '(Vago)'}
          </button>
          <button class="${role === 'left_hand' ? 'primary' : ''}" style="flex:1" onclick="setGeneralRouletteRole('left_hand')">
            Vaga: Braço Esquerdo ${state.generals.find(g => g.role === 'left_hand') ? `(${state.generals.find(g => g.role === 'left_hand').name})` : '(Vago)'}
          </button>
        </div>

        ${currentInSlot ? `<div class="small c-gold" style="margin-bottom:8px">⚠️ Girar para <b>${roleLabel}</b> substituirá <b>${currentInSlot.name}</b>.</div>` : ''}

        ${lastTpl ? (() => {
          const sp = generalSpecialties.find(x => x.id === lastTpl.specialtyId) || generalSpecialties[0];
          const rc = getRaceDef(lastTpl.race);
          return `
            <div class="item" style="margin-bottom:10px;border-color:#facc15;background:rgba(250,204,21,0.10)">
              <div class="row" style="gap:10px">
                <div class="soldier-avatar">${getRacePortraitSvg(lastTpl.race)}</div>
                <div>
                  <div class="eyebrow c-gold">Último Sorteado</div>
                  <b>${lastTpl.name}</b> <span class="tag blue">${rc.name}</span> <span class="tag gold">${sp.name}</span>
                  <div class="item-sub">Desafio: <b>${lastTpl.challenge.title}</b> — ${lastTpl.challenge.desc}</div>
                </div>
              </div>
            </div>
          `;
        })() : ''}

        <div class="small" style="margin-bottom:5px"><b>Elenco Disponível na Roleta (4 Doutrinas):</b></div>
        <div class="stack" style="max-height:230px;overflow-y:auto;gap:5px;margin-bottom:10px">
          ${dbzGeneralPool.map(tpl => {
            const sp = generalSpecialties.find(x => x.id === tpl.specialtyId) || generalSpecialties[0];
            const rc = getRaceDef(tpl.race);
            return `
              <div class="item" style="padding:6px 9px">
                <div class="row" style="gap:8px;flex:1;min-width:0">
                  <div class="soldier-avatar" style="width:34px;height:34px">${getRacePortraitSvg(tpl.race)}</div>
                  <div style="min-width:0">
                    <b>${tpl.name}</b> <span class="tag">${rc.name}</span> <span class="tag gold">${sp.name}</span>
                    <div class="item-sub">🏆 <b>${tpl.challenge.title}:</b> ${tpl.challenge.desc} · Contratação: <b>${fmt(tpl.hireCost)} Zeni</b></div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="actions">
          <button onclick="closeModal()">Fechar</button>
          <button class="primary" onclick="spinGeneralRoulette()" ${!canSpin ? 'disabled' : ''}>
            🎰 Girar Roleta (${fmt(GENERAL_ROULETTE_COST)} Zeni · disp. ${fmt(state.resources.credits)})
          </button>
        </div>
      </div>
    </div>
  `;
}

function makeSpecialForceMember(templateIdx = 0, isLeader = false) {
  const usedNames = new Set((state?.specialForces || []).map(x => x.name));
  const tpl = specialForceTemplates.find(t => !usedNames.has(t.name)) || specialForceTemplates[templateIdx % specialForceTemplates.length];
  const race = getRaceDef(tpl.race);
  const m = race.mods;
  const baseAtk = Math.max(75, 102 + m.atk + Math.floor(Math.random() * 12));
  const baseDef = Math.max(62, 82 + m.def + Math.floor(Math.random() * 12));
  const baseHp = Math.max(270, 350 + m.hp + Math.floor(Math.random() * 28));
  const baseSpd = Math.max(35, 48 + m.spd + Math.floor(Math.random() * 8));
  const baseAcc = Math.max(72, 88 + m.acc + Math.floor(Math.random() * 6));
  const baseKi = Math.max(55, 78 + m.ki + Math.floor(Math.random() * 12));
  return {
    id: state.nextId++,
    category: 'special',
    name: tpl.name,
    race: race.id,
    specialty: tpl.specialty,
    style: tpl.style,
    isLeader: Boolean(isLeader),
    rank: getRankByLevel(1).name,
    level: 1, xp: 0,
    atk: baseAtk, def: baseDef, hp: baseHp, maxHp: baseHp, spd: baseSpd, acc: baseAcc, ki: baseKi,
    baseAtk, baseDef, baseHp, baseSpd, baseAcc, baseKi,
    status: 'Disponível', missions: 0, kills: 0
  };
}

function buildingCost(d, l) {
  const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage', 'robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome']);
  const minLvl = zeroStartIds.has(d?.id) ? 0 : 1;
  const lvl = Math.max(minLvl, Math.floor(Number(l) || 0));
  if (d && (d.isResourceBuilding || d.isStorageBuilding || d.isFacilityBuilding)) {
    const factor = Number(d.costFactor) || 1.5;
    const exp = lvl;
    const out = {};
    const m = Math.floor((d.baseMetal || 0) * Math.pow(factor, exp));
    const c = Math.floor((d.baseCrystal || 0) * Math.pow(factor, exp));
    const f = Math.floor((d.baseFuel || 0) * Math.pow(factor, exp));
    if (m > 0) out.metal = m;
    if (c > 0) out.crystal = c;
    if (f > 0) out.fuel = f;
    return out;
  }
  return {
    metal: Math.floor(d.base * Math.pow(1.55, lvl)),
    crystal: Math.floor(d.base * 0.45 * Math.pow(1.48, lvl)),
    credits: Math.floor(d.base * 0.35 * Math.pow(1.5, lvl))
  };
}

function canPay(c) {
  return Object.keys(c).every(k => (state.resources[k] || 0) >= c[k]);
}

function pay(c) {
  Object.keys(c).forEach(k => { state.resources[k] -= c[k]; });
}

function canPayWorld(cost, worldRes = null) {
  const res = worldRes || (typeof getActiveWorldResources === 'function' ? getActiveWorldResources() : state.resources);
  return Object.keys(cost).every(k => {
    const pool = k === 'credits' ? (state.resources?.credits || 0) : (res[k] || 0);
    return pool >= (cost[k] || 0);
  });
}

function payWorld(cost, worldRes = null) {
  const res = worldRes || (typeof getActiveWorldResources === 'function' ? getActiveWorldResources() : state.resources);
  Object.keys(cost).forEach(k => {
    if (k === 'credits') {
      state.resources.credits = Math.max(0, (state.resources.credits || 0) - (cost[k] || 0));
    } else {
      res[k] = Math.max(0, (res[k] || 0) - (cost[k] || 0));
    }
  });
}


function formatCostHtml(cost) {
  const icons = { metal: '⛏', crystal: '⚡', fuel: '♨', credits: '◈' };
  return Object.entries(cost).map(([k, v]) => {
    const ok = (state.resources[k] || 0) >= v;
    return `<span class="${ok ? 'c-green' : 'c-red'}">${icons[k] || ''} ${fmt(v)} ${resourceName(k)}</span>`;
  }).join(' · ');
}

function processQueues() {
  if (typeof processColonyBarracksQueues === 'function') processColonyBarracksQueues(now());
  if (typeof processColonyBuildQueues === 'function' && processColonyBuildQueues(now())) changed = true;
  if (typeof processPacificationPatrols === 'function' && processPacificationPatrols(now())) changed = true;
  if (!state) return;
  let changed = false;
  const t = now();

  if (Array.isArray(state.buildQueue) && state.buildQueue.length) {
    while (state.buildQueue.length && state.buildQueue[0].finish <= t) {
      const item = state.buildQueue.shift();
      const d = buildingDefs.find(x => x.id === item.buildingId);
      state.buildings[item.buildingId] = Math.max(0, Number(state.buildings[item.buildingId]) || 0) + 1;
      dailyCount('upgrade');
      const newLvl = state.buildings[item.buildingId];
      addReport(`🏗️ ${d ? d.name : item.buildingId} concluída! Elevada ao nível ${newLvl}.`);
      toast(`🏗️ ${d ? d.name : 'Construção'} Nv.${newLvl} concluída!`);
      changed = true;
    }
    if (state.buildQueue.length && state.buildQueue[0].start > t) {
      const cur = state.buildQueue[0];
      const dur = cur.duration || 10000;
      cur.start = t;
      cur.finish = t + dur;
      changed = true;
    }
  }

  if (Array.isArray(state.barracksQueue) && state.barracksQueue.length) {
    if (state.barracksQueue[0].start > t) {
      const cur = state.barracksQueue[0];
      const dur = Math.max(1000, cur.duration || (cur.finish - cur.start) || 10000);
      cur.start = t;
      cur.finish = t + dur;
      for (let idx = 1; idx < state.barracksQueue.length; idx++) {
        const prevFinish = state.barracksQueue[idx - 1].finish;
        const itemDur = Math.max(1000, state.barracksQueue[idx].duration || (state.barracksQueue[idx].finish - state.barracksQueue[idx].start) || 10000);
        state.barracksQueue[idx].start = prevFinish;
        state.barracksQueue[idx].finish = prevFinish + itemDur;
      }
      changed = true;
    }
    while (state.barracksQueue.length && state.barracksQueue[0].finish <= t) {
      const item = state.barracksQueue.shift();
      const def = allBarracksDefs.find(x => x.id === item.unitId);
      state.barracks[item.unitId] = (state.barracks[item.unitId] || 0) + item.qty;
      dailyCount('recruit');
      addReport(`🛡️ Quartel: +${fmt(item.qty)} ${def ? def.name : item.unitId} concluídos!`);
      toast(`🛡️ +${fmt(item.qty)} ${def ? def.name : 'Unidades'} prontos!`);
      changed = true;
    }
    if (state.barracksQueue.length && state.barracksQueue[0].start > t) {
      const cur = state.barracksQueue[0];
      const dur = Math.max(1000, cur.duration || 10000);
      cur.start = t;
      cur.finish = t + dur;
      changed = true;
    }
  }

  if (state.researchQueue && state.researchQueue.finish <= t) {
    const rq = state.researchQueue;
    const def = researchDefs.find(x => x.id === rq.techId);
    state.research[rq.techId] = (state.research[rq.techId] || 0) + 1;
    state.researchQueue = null;
    dailyCount('upgrade');
    addReport(`🔬 Pesquisa concluída: ${def ? def.name : rq.techId} (Nível ${state.research[rq.techId]}).`);
    toast(`🔬 ${def ? def.name : 'Pesquisa'} Nv.${state.research[rq.techId]} concluída!`);
    changed = true;
  }

  if (changed) save();
  return changed;
}

function getQueuedBuildingLevel(id, buildingsObj = null, queueArr = null) {
  const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage', 'robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome']);
  const b = buildingsObj || (typeof getActiveWorldBuildings === 'function' ? getActiveWorldBuildings() : (state?.buildings || {}));
  const qList = queueArr || (typeof getActiveWorldBuildQueue === 'function' ? getActiveWorldBuildQueue() : (state?.buildQueue || []));
  const baseLvl = b[id] ?? (zeroStartIds.has(id) ? 0 : 1);
  const queued = qList.filter(q => q.buildingId === id).length;
  return baseLvl + queued;
}

function getQueuedBarracksCount() {
  return (state?.barracksQueue || []).reduce((acc, q) => acc + (q.qty || 0), 0);
}

function checkBuildingRequirements(d, buildingsObj = null) {
  if (!d) return { met: true, missing: [] };
  const missing = [];
  const b = buildingsObj || (typeof getActiveWorldBuildings === 'function' ? getActiveWorldBuildings() : (state?.buildings || {}));
  const r = state?.research || {};
  Object.entries(d.reqBuildings || {}).forEach(([bid, reqLvl]) => {
    const cur = Number(b[bid]) || 0;
    if (cur < reqLvl) {
      const bDef = buildingDefs.find(x => x.id === bid);
      missing.push(`${bDef ? bDef.name : bid} Nv.${reqLvl}`);
    }
  });
  Object.entries(d.reqTech || {}).forEach(([tid, reqLvl]) => {
    const cur = Number(r[tid]) || 0;
    if (cur < reqLvl) {
      const tDef = researchDefs.find(x => x.id === tid);
      missing.push(`${tDef ? tDef.name : tid} Nv.${reqLvl}`);
    }
  });
  return { met: missing.length === 0, missing };
}

function demolishBuilding(id) {
  const d = buildingDefs.find(x => x.id === id);
  if (!d) return;
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const targetBuildings = col ? getActiveWorldBuildings() : state.buildings;
  const worldLabel = col ? ` (${col.name})` : '';
  const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage', 'robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome']);
  const curLvl = targetBuildings[id] ?? (zeroStartIds.has(id) ? 0 : 1);
  if (curLvl <= 0) {
    toast(`${d.name} já está no Nível 0.`);
    return;
  }
  const prevCost = buildingCost(d, curLvl - 1);
  const refundMetal = Math.floor((prevCost.metal || 0) * 0.5);
  const refundCrystal = Math.floor((prevCost.crystal || 0) * 0.5);
  const refundFuel = Math.floor((prevCost.fuel || 0) * 0.5);
  targetBuildings[id] = curLvl - 1;
  const targetRes = col ? getActiveWorldResources() : state.resources;
  if (col) {
    col.mineMetal = targetBuildings.metal || 1;
    col.mineCrystal = targetBuildings.crystal || 1;
    col.mineFuel = targetBuildings.fuel || 1;
  }
  targetRes.metal = (targetRes.metal || 0) + refundMetal;
  targetRes.crystal = (targetRes.crystal || 0) + refundCrystal;
  targetRes.fuel = (targetRes.fuel || 0) + refundFuel;
  addReport(`🧨 Demolição${worldLabel}: ${d.name} reduzido para Nível ${curLvl - 1} (reembolso: +${fmt(refundMetal)}⛏ +${fmt(refundCrystal)}⚡${refundFuel ? ` +${fmt(refundFuel)}♨` : ''}).`);
  toast(`🧨 ${d.name}${worldLabel} demolido para Nv.${curLvl - 1}.`);
  save();
  render();
}

function upgradeBuilding(id) {
  const d = buildingDefs.find(x => x.id === id);
  if (!d) return;
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const targetBuildings = col ? getActiveWorldBuildings() : state.buildings;
  const targetQueue = col ? getActiveWorldBuildQueue() : (Array.isArray(state.buildQueue) ? state.buildQueue : (state.buildQueue = []));
  const worldLabel = col ? ` (${col.name})` : '';

  const reqB = checkBuildingRequirements(d, targetBuildings);
  if (!reqB.met) {
    toast(`Pré-requisitos pendentes para ${d.name}: ${reqB.missing.join(', ')}.`);
    return;
  }
  if (targetQueue.length >= 3) {
    toast(`Fila de construção${worldLabel} cheia (máximo 3 obras simultâneas).`);
    return;
  }
  if (col) {
    if (d.mothershipOnly) {
      toast('🛸 A Base Imperial é exclusiva da Nave-Mãe.');
      return;
    }
    const usedFields = typeof getColonyUsedFields === 'function' ? getColonyUsedFields(col) : 0;
    const maxFields = col.fields || 160;
    if ((usedFields + targetQueue.length) >= maxFields) {
      toast(`⚠️ Limite de campos atingido em ${col.name} (${usedFields}/${maxFields} campos ocupados).`);
      return;
    }
  } else if (typeof getMothershipFieldsInfo === 'function') {
    const msF = getMothershipFieldsInfo();
    const pendingBaseExpansions = targetQueue.filter(q => q.id === 'imperial_base').length * 3;
    const effectiveMax = msF.max + pendingBaseExpansions;
    if (d.id !== 'imperial_base' && (msF.used + targetQueue.length) >= effectiveMax) {
      toast(`⚠️ Limite de campos da Nave-Mãe atingido (${msF.used}/${effectiveMax}). Evolua a Base Imperial (+3 campos/nível).`);
      return;
    }
  }
  const targetFromLvl = getQueuedBuildingLevel(id, targetBuildings, targetQueue);
  const c = buildingCost(d, targetFromLvl);
  const targetRes = col ? getActiveWorldResources() : state.resources;
  tick();
  if (!canPayWorld(c, targetRes)) { toast(`Recursos insuficientes${worldLabel} para esta melhoria.`); return; }
  payWorld(c, targetRes);
  const buildSec = getBuildingBuildSeconds(d, targetFromLvl, targetBuildings);
  const duration = buildSec * 1000;
  const lastFinish = targetQueue.length ? targetQueue[targetQueue.length - 1].finish : now();
  targetQueue.push({
    id: state.nextId++,
    buildingId: id,
    name: d.name,
    targetLevel: targetFromLvl + 1,
    start: lastFinish,
    finish: lastFinish + duration,
    duration
  });
  addReport(`🔨 Obra iniciada${worldLabel}: ${d.name} Nv.${targetFromLvl + 1} (${formatDurationSeconds(buildSec)}).`);
  save();
  render();
  toast(`🔨 ${d.name}${worldLabel} Nv.${targetFromLvl + 1} na fila (${formatDurationSeconds(buildSec)})!`);
}

function cancelBuildQueueItem(queueId) {
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const targetQueue = col ? getActiveWorldBuildQueue() : state.buildQueue;
  const worldLabel = col ? ` (${col.name})` : '';
  if (!Array.isArray(targetQueue)) return;
  const idx = targetQueue.findIndex(q => q.id === queueId);
  if (idx === -1) return;
  const item = targetQueue[idx];
  const d = buildingDefs.find(x => x.id === item.buildingId);
  if (d) {
    const targetRes = col ? getActiveWorldResources() : state.resources;
    const refund = buildingCost(d, item.targetLevel - 1);
    Object.entries(refund).forEach(([k, v]) => {
      targetRes[k] = (targetRes[k] || 0) + Math.floor(v * 0.8);
    });
  }
  targetQueue.splice(idx, 1);
  let cursor = now();
  targetQueue.forEach(q => {
    const rem = Math.max(1000, q.finish - Math.max(q.start, cursor));
    q.start = cursor;
    q.finish = cursor + rem;
    cursor = q.finish;
  });
  addReport(`Obra cancelada${worldLabel}: ${item.name} Nv.${item.targetLevel} (80% reembolsado).`);
  save();
  render();
  toast('Obra cancelada (80% dos recursos devolvidos).');
}

function unitPower(u) {
  const raw = u.atk + u.def + u.hp / 4 + u.ki + u.spd + u.acc;
  const rankBonus = getRankByLevel(u.level).bonus;
  const leaderMult = u.isLeader ? 1.12 : 1;
  return Math.floor(raw * (1 + rankBonus) * leaderMult);
}

function commanderPower() {
  const p = state?.profile;
  if (!p) return 450;
  const raw = p.atk + p.def + p.hp / 4 + p.ki + p.spd + p.acc;
  return Math.floor(raw * 1.25 + Math.floor((p.rep || 0) * 0.35));
}

function getBarracksCapacityAtLevel(level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  return 100 + lvl * 200;
}

function getBarracksCapacity() {
  return 100 + (state?.buildings?.barracks || 1) * 200;
}

function getPlanetTroopLimits(p) {
  const area = Math.max(4000, Math.min(32000, Number(p?.area) || 4000));
  const sectors = Math.max(1, Math.round(area / 4000));
  return {
    area,
    sectors,
    minTroops: sectors * 12,
    maxTroops: sectors * 45
  };
}

function recruitGeneral(role = 'right_hand') {
  openGeneralRouletteModal(role);
}

function recruitSpecialForce() {
  if (state.specialForces.length >= 5) { toast('As Forças Especiais já possuem 5 mutantes.'); return; }
  const cost = 420;
  if (state.resources.credits < cost) { toast(`Zeni Imperial insuficiente (${fmt(cost)} necessários).`); return; }
  state.resources.credits -= cost;
  const isFirst = state.specialForces.length === 0;
  const member = makeSpecialForceMember(state.specialForces.length, isFirst);
  state.specialForces.push(member);
  dailyCount('recruit');
  addReport(`${member.name} ingressou nas Forças Especiais!`);
  save();
  render();
  toast(`${member.name} recrutado!`);
}

function setSpecialForceLeader(id) {
  const target = state.specialForces.find(x => x.id === id);
  if (!target) return;
  state.specialForces.forEach(m => { m.isLeader = (m.id === id); });
  addReport(`${target.name} assumiu a liderança das Forças Especiais.`);
  save();
  render();
  toast(`${target.name} lidera as Forças Especiais!`);
}

function recruitBarracksUnit(unitId, qty) {
  const def = allBarracksDefs.find(t => t.id === unitId);
  const amount = Math.max(1, Math.floor(Number(qty) || 1));
  if (!def) return;
  if ((Number(state?.buildings?.barracks) || 0) < 1) {
    toast('Construa o Quartel Imperial (Nível 1) no menu Instalações antes de recrutar tropas.');
    return;
  }
  const reqCheck = checkUnitRequirements(def);
  if (!reqCheck.met) {
    toast(`Pré-requisitos pendentes para ${def.name}: ${reqCheck.missing.join(', ')}.`);
    return;
  }
  if (!Array.isArray(state.barracksQueue)) state.barracksQueue = [];
  if (state.barracksQueue.length >= 4) {
    toast('Fila de treinamento do Quartel cheia (máximo 4 lotes).');
    return;
  }
  const cap = getBarracksCapacity();
  const currentTotal = totalBarracksCount() + getQueuedBarracksCount();
  if (currentTotal + amount > cap) {
    toast(`Capacidade do Quartel insuficiente (${fmt(currentTotal)}/${fmt(cap)} incluindo fila).`);
    return;
  }
  const totalCost = {};
  Object.entries(def.cost).forEach(([k, v]) => { totalCost[k] = v * amount; });
  if (!canPay(totalCost)) {
    toast('Recursos ou créditos insuficientes.');
    return;
  }
  const buildSec = getBarracksUnitBuildSeconds(def, amount);
  const duration = buildSec * 1000;
  pay(totalCost);
  const lastFinish = state.barracksQueue.length ? state.barracksQueue[state.barracksQueue.length - 1].finish : now();
  state.barracksQueue.push({
    id: state.nextId++,
    unitId,
    name: def.name,
    qty: amount,
    start: lastFinish,
    finish: lastFinish + duration,
    duration
  });
  addReport(`⏳ Treinamento iniciado: +${fmt(amount)} ${def.name} (${formatDurationSeconds(buildSec)}).`);
  save();
  render();
  toast(`⏳ +${fmt(amount)} ${def.name} na fila (${formatDurationSeconds(buildSec)})!`);
}

function cancelBarracksQueueItem(queueId) {
  if (!Array.isArray(state.barracksQueue)) return;
  const idx = state.barracksQueue.findIndex(x => x.id === queueId);
  if (idx === -1) return;
  const removed = state.barracksQueue.splice(idx, 1)[0];
  const def = allBarracksDefs.find(x => x.id === removed.unitId);
  if (def && def.cost) {
    Object.entries(def.cost).forEach(([k, v]) => {
      state.resources[k] = (state.resources[k] || 0) + Math.floor(v * removed.qty * 0.8);
    });
  }
  let cursorTime = now();
  for (let i = 0; i < state.barracksQueue.length; i++) {
    const item = state.barracksQueue[i];
    const dur = Math.max(1000, item.duration || (item.finish - item.start) || 1000);
    item.start = cursorTime;
    item.finish = cursorTime + dur;
    cursorTime = item.finish;
  }
  addReport(`Quartel: treinamento de +${fmt(removed.qty)} ${def ? def.name : removed.unitId} cancelado (80% devolvido).`);
  save();
  render();
  toast('Treinamento cancelado (80% dos recursos devolvidos).');
}

function applyUnitLevelUps(u) {
  while (u.xp >= xpNeed(u.level)) {
    u.xp -= xpNeed(u.level);
    u.level++;
    u.baseAtk += 9; u.atk += 9;
    u.baseDef += 7; u.def += 7;
    u.baseHp += 28; u.maxHp += 28; u.hp = u.maxHp;
    u.baseKi += 6; u.ki += 6;
    u.baseSpd += 3; u.spd += 3;
  }
  u.rank = getRankByLevel(u.level).name;
}

function levelCommander() {
  const p = state.profile;
  while (p.xp >= xpNeed(p.level)) {
    p.xp -= xpNeed(p.level);
    p.level++;
    p.baseAtk += 14; p.atk += 14;
    p.baseDef += 11; p.def += 11;
    p.baseHp += 45; p.maxHp += 45; p.hp = p.maxHp;
    p.baseKi += 12; p.ki += 12;
    p.baseSpd += 4; p.spd += 4;
    p.baseAcc += 2; p.acc += 2;
  }
}

function trainUnit(targetId) {
  const trainCost = 45;
  if (state.resources.credits < trainCost) { toast(`Zeni Imperial insuficiente (${trainCost} necessários).`); return; }
  if (targetId === 'commander') {
    const p = state.profile;
    if (p.status !== 'Disponível') { toast('O Líder Supremo está em operação.'); return; }
    state.resources.credits -= trainCost;
    p.xp += 65 + (state.buildings.barracks || 0) * 10;
    levelCommander();
    addReport(`${p.name} concluiu treinamento intensivo.`);
    save();
    render();
    toast('Treinamento concluído!');
    return;
  }
  const unit = state.generals.find(g => g.id === targetId) || state.specialForces.find(sf => sf.id === targetId);
  if (!unit) return;
  if (unit.status !== 'Disponível') { toast('Unidade em operação.'); return; }
  state.resources.credits -= trainCost;
  unit.xp += 55 + (state.buildings.barracks || 0) * 10;
  applyUnitLevelUps(unit);
  addReport(`${unit.name} concluiu treinamento de combate.`);
  save();
  render();
  toast(`Treinamento de ${unit.name} concluído!`);
}

function closeModal() {
  const root = document.getElementById('modalRoot');
  if (root) root.innerHTML = '';
}

function isPlanetSold(id) {
  return Array.isArray(state.soldPlanets) && state.soldPlanets.includes(id);
}

function formatRemainingTime(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

function getPlanetExtractStatus(p) {
  if (!p || !p.lastExtracted) return { ready: true, remainingMs: 0, percent: 100 };
  const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  const effectiveCooldownMs = Math.max(5000, Math.round(EXTRACT_COOLDOWN_MS / uSpeed));
  const elapsed = Math.max(0, now() - p.lastExtracted);
  const remainingMs = Math.max(0, effectiveCooldownMs - elapsed);
  const percent = Math.min(100, Math.floor((elapsed / effectiveCooldownMs) * 100));
  return { ready: remainingMs === 0, remainingMs, percent };
}

function getMothershipCoords() {
  return state?.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
}

function getMothershipSectorDistance(target) {
  const ms = getMothershipCoords();
  const tu = Math.max(1, Number(target?.universe) || 1);
  const tg = Math.max(1, Number(target?.galaxy) || 1);
  const ts = Math.max(1, Number(target?.slot ?? target?.system) || 1);
  const du = Math.abs(ms.universe - tu);
  const dg = Math.abs(ms.galaxy - tg);
  const ds = Math.abs(ms.system - ts);
  return { du, dg, ds, score: du * 25 + dg * 1.5 + ds * 0.25 };
}

function getMothershipJumpFuelCost(targetUniverse, targetGalaxy, targetSystem = 1) {
  const dist = getMothershipSectorDistance({ universe: targetUniverse, galaxy: targetGalaxy, system: targetSystem });
  const driveLvl = Math.max(0, Number(state?.research?.hyperspace_drive) || 0) + Math.max(0, Number(state?.research?.impulse_drive) || 0);
  const discount = Math.min(0.55, driveLvl * 0.04);
  const raw = 45 + dist.du * 320 + dist.dg * 6 + dist.ds * 3;
  return Math.max(25, Math.floor(raw * (1 - discount)));
}

function moveMothership(targetUniverse, targetGalaxy, targetSystem = 1) {
  if (!state) return;
  const u = Math.max(1, Math.min(MAX_UNIVERSES, Math.floor(Number(targetUniverse) || 1)));
  const g = Math.max(1, Math.min(MAX_GALAXIES, Math.floor(Number(targetGalaxy) || 1)));
  const s = Math.max(1, Math.min(GALAXY_SLOTS, Math.floor(Number(targetSystem) || 1)));
  const cur = getMothershipCoords();
  if (cur.universe === u && cur.galaxy === g && cur.system === s) {
    toast(`🛸 A Nave-Mãe já está posicionada em [${u}:${g}:${s}].`);
    return;
  }
  const fuelCost = getMothershipJumpFuelCost(u, g, s);
  if ((state.resources?.fuel || 0) < fuelCost) {
    toast(`♨ Plasma insuficiente para deslocar a Nave-Mãe (requer ${fmt(fuelCost)} Plasma).`);
    return;
  }
  state.resources.fuel -= fuelCost;
  state.mothershipCoords = { universe: u, galaxy: g, system: s };
  window.galaxyViewUniverse = u;
  window.galaxyViewGalaxy = g;
  addReport(`🛸 Nave-Mãe Imperial deslocada para o setor [${u}:${g}:${s}] (custo: ${fmt(fuelCost)} Plasma).`);
  save();
  render();
  toast(`🛸 Nave-Mãe posicionada em [${u}:${g}:${s}]!`);
}

function expeditionFuelCost(p, troopCount, includeCommander = false) {
  const count = Math.max(0, Number(troopCount) || 0);
  const dist = getMothershipSectorDistance(p);
  const barracksLvl = Math.max(1, Number(state?.buildings?.barracks) || 1);
  const raw = 60 + Math.ceil(count * 2) + (includeCommander ? 45 : 0) + Math.round(dist.score * 18);
  const hangarDiscount = Math.min(0.35, Math.max(0, (barracksLvl - 1) * 0.04));
  return Math.max(25, Math.floor(raw * (1 - hangarDiscount)));
}

/* ============================================================================
 * FASE 1: ESPIONAGEM E RECONHECIMENTO
 * ========================================================================== */
let reconModalState = { planetId: null, spiesCount: 1 };

function openReconModal(planetId) {
  const p = findPlanetDefById(planetId);
  if (!p) return;
  if ((state.planets || []).some(x => x.planetId === planetId)) {
    toast(`${p.name} já está sob seu domínio imperial.`);
    return;
  }
  if (typeof isPlanetSold === 'function' && isPlanetSold(planetId)) {
    toast(`${p.name} já foi vendido ao Império.`);
    return;
  }
  const availSpies = state.barracks.spy || 0;
  if (availSpies < 1) { toast('Recrute ao menos 1 Espião (Cápsula) no Quartel Imperial.'); return; }
  reconModalState = { planetId, spiesCount: 1 };
  renderReconModal();
}

function adjustReconSpies(delta) {
  const availSpies = state.barracks.spy || 0;
  reconModalState.spiesCount = Math.max(1, Math.min(Math.max(1, availSpies), reconModalState.spiesCount + delta));
  renderReconModal();
}

function renderReconModal() {
  const p = findPlanetDefById(reconModalState.planetId);
  if (!p) return;
  const availSpies = state.barracks.spy || 0;
  const count = Math.max(1, Math.min(availSpies, reconModalState.spiesCount));
  const distScore = typeof getMothershipSectorDistance === "function" ? getMothershipSectorDistance(p).score : (p.galaxy || 1); const fuelReq = Math.max(15, 18 + count * 8 + Math.round(distScore * 6));
  const espBonus = (state.research?.espionage_tech || 0) * 12;
  const detailChance = Math.min(95, 45 + count * 18 + espBonus);

  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal-card">
        <div class="row">
          <div><div class="eyebrow">Fase 1 · Inteligência Orbital</div><h3>Reconhecimento em ${p.name}</h3></div>
          <button onclick="closeModal()">Fechar</button>
        </div>
        <p class="muted small" style="margin:8px 0">Espiões revelam força defensiva, comandante local, bases e recursos antes da invasão.</p>
        <div class="item" style="margin-bottom:10px">
          <div><b>Espiões destacados</b><div class="item-sub">Disponíveis no Quartel: ${availSpies}</div></div>
          <div class="actions">
            <button onclick="adjustReconSpies(-1)">-1</button>
            <span class="tag blue">${count}</span>
            <button onclick="adjustReconSpies(1)">+1</button>
          </div>
        </div>
        <div class="card" style="background:#080c14;margin-bottom:12px">
          <div class="row small"><span>Precisão estimada</span><b class="c-green">${detailChance}%</b></div>
          <div class="row small"><span>Combustível necessário</span><b class="${state.resources.fuel >= fuelReq ? 'c-green' : 'c-red'}">♨ ${fmt(fuelReq)} (disp. ${fmt(state.resources.fuel)})</b></div>
        </div>
        ${(() => {
          const bribeCost = Math.max(220, Math.round(p.difficulty * 1.4));
          const alreadyBribed = Boolean(state.planetBribes?.[p.id]);
          return `
            <div class="item" style="margin-bottom:10px;border-color:rgba(250,204,21,0.4)">
              <div>
                <b>💰 Suborno &amp; Sabotagem Pré-Invasão</b>
                <div class="item-sub">${alreadyBribed ? '✅ Guarnição já sabotada (-25% defesas iniciais)' : 'Reduz em 25% as defesas planetárias na próxima invasão.'}</div>
              </div>
              <button class="gold" onclick="bribePlanetDefenses('${p.id}')" ${alreadyBribed || (state.resources.credits || 0) < bribeCost ? 'disabled' : ''}>
                ${alreadyBribed ? 'Sabotado' : `Subornar (${fmt(bribeCost)} ◈)`}
              </button>
            </div>
          `;
        })()}
        <div class="actions">
          <button onclick="closeModal()">Cancelar</button>
          <button class="primary" onclick="launchReconMission()" ${availSpies < count || state.resources.fuel < fuelReq ? 'disabled' : ''}>Enviar Espiões</button>
        </div>
      </div>
    </div>
  `;
}

function launchReconMission() {
  const p = findPlanetDefById(reconModalState.planetId);
  const availSpies = state.barracks.spy || 0;
  const count = Math.max(1, Math.min(availSpies, reconModalState.spiesCount));
  if (!p || availSpies < count) return;
  const distScore = typeof getMothershipSectorDistance === "function" ? getMothershipSectorDistance(p).score : (p.galaxy || 1); const fuelReq = Math.max(15, 18 + count * 8 + Math.round(distScore * 6));
  if (state.resources.fuel < fuelReq) { toast('Combustível insuficiente.'); return; }

  state.resources.fuel -= fuelReq;
  state.barracks.spy -= count;
  const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  const baseReconMs = Math.max(12000, Math.round(25000 * (1 - Math.min(0.65, (state.research?.hyperspace_drive || 0) * 0.05))));
  const duration = Math.max(1000, Math.round(baseReconMs / uSpeed));
  state.expeditions.push({
    id: state.nextId++,
    type: 'recon',
    planetId: p.id,
    planetName: p.name,
    spiesSent: count,
    start: now(),
    finish: now() + duration,
    duration,
    status: 'Em andamento'
  });
  addReport(`🛰️ Cápsula de Reconhecimento enviada para ${p.name} com ${count} espião(ões) em trânsito.`);
  closeModal();
  save();
  render();
  toast('🛰️ Cápsula de Reconhecimento em trânsito até o alvo!');
}

/* ============================================================================
 * FASE 2 & 3: PLANEJAMENTO, ESTRATÉGIAS E CAMPANHA POR OBJETIVOS
 * ========================================================================== */
let expeditionModalState = {
  planetId: null,
  generalId: null,
  strategyId: 'frontal',
  includeCommander: false,
  selectedCount: 0
};


function getConqueredRacesCount() {
  const unitQty = Math.max(0, Number(state?.barracks?.conquered) || 0);
  const ownedPlanets = Array.isArray(state?.planets) ? state.planets.length : 0;
  const soldPlanets = Array.isArray(state?.soldPlanets) ? state.soldPlanets.length : 0;
  const conqueredCampaigns = Array.isArray(state?.campaigns)
    ? state.campaigns.filter(c => c.status === 'completed' || c.phase >= 5).length
    : 0;
  const subjugationScore = ownedPlanets + soldPlanets + conqueredCampaigns + Math.floor(unitQty / 10);
  return {
    unitQty,
    subjugationScore,
    displayCount: Math.max(unitQty, subjugationScore),
    powerBonus: Math.min(0.45, subjugationScore * 0.025)
  };
}

function buildPlanetDefenderRoster(p, bribed = false, intelSnap = null) {
  const snap = intelSnap || (typeof generatePlanetIntelSnapshot === 'function' ? generatePlanetIntelSnapshot(p) : null);
  const mult = bribed ? 0.72 : 1.0;

  const findUnit = (arr, name, fallback) => {
    const found = Array.isArray(arr) ? arr.find(x => x.name === name) : null;
    const base = found || fallback;
    const cnt = Math.max(1, Math.round((Number(base.count) || 1) * mult));
    return {
      count: cnt,
      maxCount: cnt,
      atk: Math.max(1, Math.round((Number(base.atk) || 10) * (bribed ? 0.90 : 1))),
      shield: Math.max(0, Math.round((Number(base.shield) || 5) * (bribed ? 0.85 : 1))),
      integrity: Math.max(10, Math.round((Number(base.integrity) || 30) * (bribed ? 0.85 : 1)))
    };
  };

  const diff = Math.max(100, Number(p?.difficulty) || 120);
  const scale = diff / 120;
  const bases = Math.max(2, Number(p?.bases) || 3);

  const domeData = findUnit(snap?.defenses, 'Cúpula de Escudo Local', {
    count: 1,
    atk: Math.round(22 * Math.pow(scale, 0.40)),
    shield: Math.round(140 * Math.pow(scale, 0.52)),
    integrity: Math.round(220 * Math.pow(scale, 0.50))
  });
  const turretData = findUnit(snap?.defenses, 'Baterias de Defesa', {
    count: Math.max(3, bases * Math.max(1, Math.round(Math.pow(scale, 0.35)))),
    atk: Math.round(44 * Math.pow(scale, 0.44)),
    shield: Math.round(28 * Math.pow(scale, 0.42)),
    integrity: Math.round(95 * Math.pow(scale, 0.46))
  });
  const nativeData = findUnit(snap?.troops, 'Soldados Nativos', {
    count: Math.max(12, Math.round(24 * Math.pow(scale, 0.52))),
    atk: Math.round(16 * Math.pow(scale, 0.38)),
    shield: Math.round(6 * Math.pow(scale, 0.36)),
    integrity: Math.round(38 * Math.pow(scale, 0.40))
  });
  const squireData = findUnit(snap?.troops, 'Escudeiros Planetários', {
    count: Math.max(6, Math.round(11 * Math.pow(scale, 0.50))),
    atk: Math.round(22 * Math.pow(scale, 0.40)),
    shield: Math.round(18 * Math.pow(scale, 0.42)),
    integrity: Math.round(58 * Math.pow(scale, 0.42))
  });
  const plasmaData = findUnit(snap?.troops, 'Atiradores de Plasma', {
    count: Math.max(3, Math.round(6 * Math.pow(scale, 0.48))),
    atk: Math.round(48 * Math.pow(scale, 0.44)),
    shield: Math.round(14 * Math.pow(scale, 0.38)),
    integrity: Math.round(66 * Math.pow(scale, 0.44))
  });
  const eliteData = findUnit(snap?.troops, 'Guardas de Elite', {
    count: Math.max(1, Math.round(2 * Math.pow(scale, 0.45))),
    atk: Math.round(68 * Math.pow(scale, 0.46)),
    shield: Math.round(36 * Math.pow(scale, 0.44)),
    integrity: Math.round(125 * Math.pow(scale, 0.48))
  });
  const cmdName = p?.defenderName || 'Comandante Local';
  const cmdData = findUnit(snap?.defenses, cmdName, {
    count: 1,
    atk: Math.round(75 * Math.pow(scale, 0.48)),
    shield: Math.round(55 * Math.pow(scale, 0.48)),
    integrity: Math.round(260 * Math.pow(scale, 0.52))
  });

  return {
    shieldDome: { id: 'shieldDome', name: 'Cúpula de Escudo Local', icon: '🔵', ...domeData },
    turrets: { id: 'turrets', name: 'Baterias de Defesa', icon: '🗼', ...turretData },
    nativeSoldiers: { id: 'nativeSoldiers', name: 'Soldados Nativos', icon: '🪖', ...nativeData },
    squires: { id: 'squires', name: 'Escudeiros Planetários', icon: '🛡️', ...squireData },
    plasmaShooters: { id: 'plasmaShooters', name: 'Atiradores de Plasma', icon: '🔫', ...plasmaData },
    eliteGuards: { id: 'eliteGuards', name: 'Guardas de Elite', icon: '⚔️', ...eliteData },
    commander: { id: 'commander', name: cmdName, icon: '👑', ...cmdData }
  };
}

function getDefenderRemainingPower(defendersObj) {
  if (!defendersObj || typeof defendersObj !== 'object') return 0;
  return Object.values(defendersObj).reduce((sum, d) => {
    const cnt = Math.max(0, Number(d?.count) || 0);
    if (cnt <= 0) return sum;
    const atk = Math.max(0, Number(d?.atk) || 0);
    const shd = Math.max(0, Number(d?.shield) || 0);
    const hp = Math.max(0, Number(d?.integrity) || 0);
    return sum + cnt * (atk + shd * 0.5 + hp * 0.25);
  }, 0);
}

function buildCampaignObjectives(p) {
  const bases = Math.max(2, Number(p?.bases) || 3);
  const defName = p?.defenderName || 'Comandante Planetário';
  return [
    {
      id: 'orbital',
      name: 'Quebrar Cúpula & Perímetro Orbital',
      title: 'Quebrar Cúpula & Perímetro Orbital',
      desc: 'Neutralizar o escudo local e reduzir as baterias defensivas.',
      recommended: 'Atiradores de Plasma & Soldados Rasos',
      done: false
    },
    {
      id: 'bases',
      name: `Subjugar ${bases} Complexos Planetários`,
      title: `Subjugar ${bases} Complexos Planetários`,
      desc: 'Eliminar a guarnição terrestre e assumir os pontos estratégicos.',
      recommended: 'Raças Conquistadas, Soldados Rasos & Guardas de Elite',
      done: false
    },
    {
      id: 'leader',
      name: `Derrotar ${defName}`,
      title: `Derrotar ${defName}`,
      desc: 'Quebrar o comando central da resistência planetária.',
      recommended: 'General Comandante, Guardas de Elite & Líder Supremo',
      done: false
    }
  ];
}

function ensureCampaignCombatState(c) {
  if (!c) return;
  const p = findPlanetDefById(c.planetId) || { id: c.planetId, name: c.planetName || 'Planeta', difficulty: 120, bases: 3, defenderName: 'Comandante Local', metal: 1200, crystal: 500, fuel: 350 };
  if (!c.defenders || typeof c.defenders !== 'object' || !c.defenders.nativeSoldiers) {
    c.defenders = buildPlanetDefenderRoster(p, Boolean(c.bribed), state?.intelReports?.[p.id] || null);
  }
  if (!Array.isArray(c.objectives) || !c.objectives.length) {
    c.objectives = buildCampaignObjectives(p);
  } else {
    const fallbackObjs = buildCampaignObjectives(p);
    c.objectives = c.objectives.map((o, idx) => {
      const fb = fallbackObjs[idx] || fallbackObjs[0];
      return {
        ...fb,
        ...o,
        name: o?.name || o?.title || fb.name,
        recommended: o?.recommended || fb.recommended
      };
    });
  }
  if (!c.debris || typeof c.debris !== 'object') {
    c.debris = { metal: 0, crystal: 0 };
  }
  if (!c.lootPool || typeof c.lootPool !== 'object') {
    const rate = typeof getCommanderLootRate === 'function' ? getCommanderLootRate().rate : 0.50;
    const snap = state?.intelReports?.[p.id] || (typeof generatePlanetIntelSnapshot === 'function' ? generatePlanetIntelSnapshot(p) : { stock: { metal: p.metal || 1200, crystal: p.crystal || 500, fuel: p.fuel || 350 } });
    c.lootPool = {
      metal: Math.floor(snap.stock.metal * rate),
      crystal: Math.floor(snap.stock.crystal * rate),
      fuel: Math.floor(snap.stock.fuel * rate)
    };
  }
  if (!c.lootedTotal || typeof c.lootedTotal !== 'object') {
    c.lootedTotal = { metal: 0, crystal: 0, fuel: 0 };
  }
  if (!Array.isArray(c.battleLog)) {
    c.battleLog = [];
  }
}

function getSelectedCampaignUnitsMap() {
  const raw = expeditionModalState?.selectedUnits || {};
  const clean = {};
  const list = typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot);
  list.forEach(def => {
    const avail = Math.max(0, Number(state?.barracks?.[def.id]) || 0);
    const val = Math.max(0, Math.min(avail, Math.floor(Number(raw[def.id]) || 0)));
    if (val > 0) clean[def.id] = val;
  });
  return clean;
}

function getSelectedCampaignTroopsCount() {
  const units = getSelectedCampaignUnitsMap();
  return Object.values(units).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

function getCampaignTransitDurationMs(p, selectedUnitsMap = null) {
  const uSpeed = typeof getUniverseSpeed === 'function' ? Math.max(1, Number(getUniverseSpeed()) || 1) : 1;
  const r = state?.research || {};
  const driveLvl = Math.max(
    Number(r.hyperspace_drive) || 0,
    Number(r.impulse_drive) || 0,
    Math.floor((Number(r.combustion_drive) || 0) * 0.5)
  );
  // Velocidade da tropa mais lenta selecionada (estilo OGame)
  let slowestSpeed = 12000;
  if (selectedUnitsMap) {
    Object.entries(selectedUnitsMap).forEach(([uid, qty]) => {
      if ((Number(qty) || 0) <= 0) return;
      const def = combatantDefs.find(d => d.id === uid);
      if (!def) return;
      const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(def) : { speed: def.speed || 5000 };
      if (st.speed > 0 && st.speed < slowestSpeed) slowestSpeed = st.speed;
    });
  }
  const speedFactor = Math.max(0.55, Math.min(1.45, 7000 / Math.max(2500, slowestSpeed)));
  const gal = Math.max(1, Number(p?.galaxy) || 1);
  const sys = Math.max(1, Number(p?.system) || 1);
  const orbit = Math.max(1, Number(p?.orbit) || 1);
  const baseDistanceMs = 12000 + gal * 6000 + (sys - 1) * 1500 + (orbit - 1) * 2000;
  const driveReduction = 1 - Math.min(0.60, driveLvl * 0.04);
  const rawTransitMs = baseDistanceMs * speedFactor * driveReduction;
  return Math.max(2000, Math.round(rawTransitMs / uSpeed));
}

function calculateCampaignMissionEstimate(p, gen, strat, includeCommander, selectedUnitsMap) {
  const spec = gen ? getGeneralSpecialty(gen) : generalSpecialties[0];
  const specMult = gen && spec.preferredStrategy === strat.id ? (1 + (Number(spec.bonusPower) || 0)) : 1;
  const ri = typeof getConqueredRacesCount === 'function' ? getConqueredRacesCount() : { powerBonus: 0 };
  const zb = typeof getZeniTreasuryBonus === 'function' ? getZeniTreasuryBonus() : { combatBonus: 0 };
  const sfBonus = 1 + (Number(ri.powerBonus) || 0) + (Number(zb.combatBonus) || 0);
  const stratPowerMult = Number(strat?.powerMult) || 1;

  const genPower = gen ? Math.floor(unitPower(gen) * specMult) : 0;
  const leaderStats = includeCommander
    ? (typeof getSupremeLeaderCombatStats === 'function'
        ? getSupremeLeaderCombatStats()
        : { power: commanderPower(), atk: 180, shield: 140, integrity: 400 })
    : null;
  const cmdPower = leaderStats ? Math.floor(leaderStats.power * stratPowerMult * sfBonus) : 0;

  let troopsPower = 0;
  let totalTroops = 0;
  let unitFuelExtra = 0;
  (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)).forEach(def => {
    const qty = Math.max(0, Number(selectedUnitsMap?.[def.id]) || 0);
    if (qty <= 0) return;
    totalTroops += qty;
    const st = typeof getUnitEffectiveStats === 'function'
      ? getUnitEffectiveStats(def)
      : { atk: Number(def.atk) || 20, shield: Number(def.shield) || 10, integrity: 20, fuelCost: Number(def.fuelCost) || 2 };
    const unitCombatPower = (st.atk + st.shield * 0.5 + st.integrity * 0.25) * stratPowerMult * sfBonus;
    troopsPower += qty * unitCombatPower;
    unitFuelExtra += qty * Math.max(1, Math.round((Number(st.fuelCost) || Number(def.fuelCost) || 4) * 0.25));
  });

  const totalAttackerPower = Math.max(0, Math.floor(genPower + cmdPower + troopsPower));

  // Poder estimado do defensor (usa relatório de inteligência se houver, senão calcula sobre a guarnição real do planeta)
  const intel = state?.intelReports?.[p.id];
  const bribed = Boolean(state?.planetBribes?.[p.id]);
  let defenderPower = 0;
  let defenderSourceLabel = '';
  if (intel && Number(intel.estimatedPower) > 0) {
    defenderPower = Math.floor(Number(intel.estimatedPower) * (bribed ? 0.72 : 1));
    defenderSourceLabel = intel.quality === 'detailed' ? 'Intel Detalhada' : intel.quality === 'incomplete' ? 'Intel Parcial' : 'Intel Comprometida';
  } else {
    const roster = buildPlanetDefenderRoster(p, bribed, null);
    defenderPower = Object.values(roster).reduce((acc, d) => {
      const cnt = Number(d?.count) || 0;
      const atk = Number(d?.atk) || 0;
      const shd = Number(d?.shield) || 0;
      const hp = Number(d?.integrity) || 0;
      return acc + cnt * (atk + shd * 0.5 + hp * 0.25);
    }, 0);
    defenderPower = Math.max(Math.floor(Number(p.difficulty) || 100), Math.floor(defenderPower));
    defenderSourceLabel = 'Estimativa Orbital';
  }

  const baseFuel = expeditionFuelCost(p, totalTroops, includeCommander);
  const fuelCost = Math.max(25, Math.floor(baseFuel + unitFuelExtra * 0.35));
  const transitMs = getCampaignTransitDurationMs(p, selectedUnitsMap);
  const podsCount = Math.max(1, Math.ceil(totalTroops / 5));

  return {
    genPower,
    cmdPower,
    troopsPower: Math.floor(troopsPower),
    totalAttackerPower,
    defenderPower,
    defenderSourceLabel,
    totalTroops,
    fuelCost,
    transitMs,
    podsCount
  };
}

function openExpeditionModal(id) {
  const p = findPlanetDefById(id);
  if (!p) return;
  if ((state.planets || []).some(x => x.planetId === id)) {
    toast(`${p.name} já está sob seu domínio imperial.`);
    return;
  }
  if (typeof isPlanetSold === 'function' && isPlanetSold(id)) {
    toast(`${p.name} já foi vendido ao Império.`);
    return;
  }
  if ((state.campaigns || []).some(c => c.planetId === id && c.status === 'active')) {
    toast(`Já existe uma campanha ativa em ${p.name}.`);
    return;
  }
  const availGens = state.generals.filter(g => {
    ensureGeneralContractFields(g);
    return g.status === 'Disponível' && (Number(g.battlesRemaining) || 0) > 0;
  });
  if (!availGens.length) { toast('Recrute ao menos 1 General disponível para liderar a invasão.'); return; }
  const limits = getPlanetTroopLimits(p);
  const availCombatants = totalCombatantsCount();
  const availArks = Math.max(0, Number(state.barracks?.imperial_ark) || 0);
  const arkSlotCap = getArkTroopSlotCapacity(availArks);
  const bestGen = availGens[0];
  const spec = getGeneralSpecialty(bestGen);

  // Pré-seleciona automaticamente respeitando os slots disponíveis nas Arcas (25 slots/Arca)
  const initialUnits = {};
  const list = typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot);
  let rem = Math.min(availCombatants, limits.minTroops, arkSlotCap);
  list.forEach(def => {
    const avail = Math.max(0, Number(state.barracks?.[def.id]) || 0);
    if (avail > 0 && rem > 0) {
      const take = Math.min(avail, rem);
      initialUnits[def.id] = take;
      rem -= take;
    }
  });

  expeditionModalState = {
    planetId: id,
    step: 1,
    generalId: bestGen.id,
    strategyId: spec.preferredStrategy || 'frontal',
    includeCommander: false,
    selectedUnits: initialUnits
  };
  renderExpeditionModal();
}

function setExpeditionStep(stepNum) {
  const s = Math.max(1, Math.min(4, Math.floor(Number(stepNum) || 1)));
  expeditionModalState.step = s;
  renderExpeditionModal();
}

function selectExpeditionGeneral(genId) {
  expeditionModalState.generalId = genId;
  const gen = state.generals.find(g => g.id === genId);
  if (gen) {
    const spec = getGeneralSpecialty(gen);
    if (spec?.preferredStrategy) expeditionModalState.strategyId = spec.preferredStrategy;
  }
  renderExpeditionModal();
}


function getPlanetDefenseDoctrine(p, bribed = false) {
  if (bribed) return defenseDoctrineDefs.low_morale;
  const docId = p?.doctrine || 'fortified';
  return defenseDoctrineDefs[docId] || defenseDoctrineDefs.fortified;
}

function getStrategyCounterMatchup(strategyId, planetOrDoctrine) {
  const doc = (planetOrDoctrine && planetOrDoctrine.weakTo)
    ? planetOrDoctrine
    : getPlanetDefenseDoctrine(planetOrDoctrine, Boolean(state?.planetBribes?.[planetOrDoctrine?.id]));
  if (doc.weakTo === strategyId) {
    return {
      status: 'advantage',
      label: '▲ Vantagem Tática (+25% Dano · -20% Baixas)',
      shortLabel: 'Vantagem Tática',
      atkMult: 1.25,
      casualtyMult: 0.80,
      shieldPierce: 0.15,
      repBonus: 10
    };
  }
  if (doc.strongAgainst === strategyId) {
    return {
      status: 'disadvantage',
      label: '▼ Desvantagem Tática (-20% Dano · +25% Baixas)',
      shortLabel: 'Desvantagem Tática',
      atkMult: 0.80,
      casualtyMult: 1.25,
      shieldPierce: 0,
      repBonus: -10
    };
  }
  return {
    status: 'neutral',
    label: '● Abordagem Neutra (100% Base)',
    shortLabel: 'Abordagem Neutra',
    atkMult: 1.0,
    casualtyMult: 1.0,
    shieldPierce: 0,
    repBonus: 0
  };
}

function getAvailableSpecialForcesSquad() {
  return (state?.specialForces || []).filter(sf => !sf.status || sf.status === 'Disponível');
}

function getSpecialForcesSquadPower(squadList) {
  const list = Array.isArray(squadList) ? squadList : getAvailableSpecialForcesSquad();
  if (!list.length) return 0;
  return list.reduce((sum, m) => {
    const base = typeof unitPower === 'function' ? unitPower(m) : ((m.atk || 90) + (m.def || 70));
    return sum + Math.floor(base * (m.isLeader ? 1.20 : 1.0));
  }, 0);
}

function calculateTerrorDominationChance(p, gen, selectedUnitsMap, bribed = false) {
  const leaderPwr = typeof commanderPower === 'function' ? commanderPower() : 450;
  const leaderRep = Math.max(0, Number(state?.profile?.rep) || 0);

  let heavyTroopBonus = 0;
  (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)).forEach(def => {
    const qty = Math.max(0, Number(selectedUnitsMap?.[def.id]) || 0);
    if (qty <= 0) return;
    const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(def) : { atk: def.atk || 0 };
    if (st.atk >= 399) {
      heavyTroopBonus += qty * Math.floor(st.atk * 0.25);
    }
  });

  const impScore = leaderPwr + Math.floor(leaderRep * 1.5) + heavyTroopBonus;

  const snap = state?.intelReports?.[p?.id] || null;
  const roster = buildPlanetDefenderRoster(p, bribed, snap);
  const cmdPower = roster.commander
    ? ((roster.commander.atk || 80) + (roster.commander.shield || 40) + Math.floor((roster.commander.integrity || 200) * 0.35))
    : Math.floor((Number(p?.difficulty) || 120) * 0.6);
  const defLeaderRep = Math.floor((Number(p?.difficulty) || 120) * 0.85 + (Number(p?.galaxy) || 1) * 90);
  const rawDefScore = cmdPower + defLeaderRep + Math.floor((Number(p?.difficulty) || 120) * 0.75);
  const defScore = Math.max(80, Math.floor(rawDefScore * (bribed ? 0.75 : 1.0)));

  const spec = gen ? getGeneralSpecialty(gen) : null;
  const genBonus = (spec && (spec.preferredStrategy === 'terror' || spec.preferredStrategy === 'frontal')) ? 8 : 0;
  const matchup = getStrategyCounterMatchup('terror', p);
  const matchupBonus = matchup.status === 'advantage' ? 12 : (matchup.status === 'disadvantage' ? -12 : 0);

  const ratio = impScore / Math.max(1, impScore + defScore);
  const chance = Math.max(10, Math.min(95, Math.round(ratio * 115 + genBonus + matchupBonus)));
  return {
    chance,
    impScore,
    defScore,
    leaderPwr,
    leaderRep,
    defLeaderRep,
    cmdPower
  };
}

function getStrategyReputationDelta(strategyId, success = true, matchupStatus = 'neutral') {
  let base = 0;
  if (strategyId === 'terror') base = success ? 45 : -25;
  else if (strategyId === 'surgical') base = success ? 30 : -15;
  else if (strategyId === 'frontal') base = success ? 15 : -10;
  else if (strategyId === 'infiltration') base = success ? -10 : -15;

  if (success && matchupStatus === 'advantage') base += 10;
  if (matchupStatus === 'disadvantage') base -= 10;
  return base;
}

function getStrategyTroopCapForPlanet(p, stratId) {
  const limits = getPlanetTroopLimits(p);
  if (stratId === 'frontal') return { min: limits.minTroops, max: limits.maxTroops, specialForcesOnly: false, minAtk: 0 };
  if (stratId === 'infiltration') return { min: limits.minTroops, max: limits.minTroops, specialForcesOnly: false, minAtk: 0 };
  if (stratId === 'terror') return { min: limits.minTroops, max: limits.minTroops, specialForcesOnly: false, minAtk: 399 };
  if (stratId === 'surgical') return { min: 0, max: 0, specialForcesOnly: true, minAtk: 0 };
  return { min: limits.minTroops, max: limits.maxTroops, specialForcesOnly: false, minAtk: 0 };
}

function isUnitEligibleForStrategy(def, stratId) {
  if (!def) return false;
  if (stratId === 'surgical') return false;
  if (stratId === 'terror') {
    const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(def) : { atk: def.atk || 0 };
    return (Number(st.atk) || 0) >= 399;
  }
  return true;
}

function selectExpeditionStrategy(stratId) {
  expeditionModalState.strategyId = stratId;
  // Dominação pelo Medo é o único modo em que o Líder Supremo é escalado
  if (stratId === 'terror') {
    expeditionModalState.includeCommander = state.profile.status === 'Disponível';
  } else {
    expeditionModalState.includeCommander = false;
  }

  const p = findPlanetDefById(expeditionModalState.planetId);
  if (p) {
    if (stratId === 'surgical') {
      expeditionModalState.selectedUnits = {};
    } else {
      const cap = getStrategyTroopCapForPlanet(p, stratId);
      const cleaned = {};
      let used = 0;
      (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)).forEach(def => {
        if (!isUnitEligibleForStrategy(def, stratId)) return;
        const avail = Math.max(0, Number(state.barracks?.[def.id]) || 0);
        const cur = Math.max(0, Number(expeditionModalState?.selectedUnits?.[def.id]) || 0);
        const take = Math.min(avail, cur, Math.max(0, cap.max - used));
        if (take > 0) {
          cleaned[def.id] = take;
          used += take;
        }
      });
      expeditionModalState.selectedUnits = cleaned;
    }
  }
  renderExpeditionModal();
}

function toggleExpeditionCommander() {
  if (expeditionModalState.strategyId !== 'terror') {
    toast('O Líder Supremo só é escalado na estratégia Dominação pelo Medo.');
    return;
  }
  if (state.profile.status !== 'Disponível') return;
  expeditionModalState.includeCommander = !expeditionModalState.includeCommander;
  renderExpeditionModal();
}

function setExpeditionUnitQty(unitId, rawVal) {
  const p = findPlanetDefById(expeditionModalState.planetId);
  if (!p) return;
  const stratId = expeditionModalState.strategyId || 'frontal';
  const def = combatantDefs.find(d => d.id === unitId);
  if (!isUnitEligibleForStrategy(def, stratId)) {
    toast(stratId === 'terror' ? 'Dominação pelo Medo exige tropas com Ataque ≥ 399.' : 'Ataque Cirúrgico escala apenas as Forças Especiais.');
    return;
  }
  const cap = getStrategyTroopCapForPlanet(p, stratId);
  const avail = Math.max(0, Number(state.barracks?.[unitId]) || 0);
  if (!expeditionModalState.selectedUnits) expeditionModalState.selectedUnits = {};
  const currentOther = Object.entries(expeditionModalState.selectedUnits)
    .reduce((sum, [k, v]) => k === unitId ? sum : sum + (Number(v) || 0), 0);
  const maxAllowedForUnit = Math.max(0, Math.min(avail, cap.max - currentOther));
  const clamped = Math.max(0, Math.min(maxAllowedForUnit, Math.floor(Number(rawVal) || 0)));
  expeditionModalState.selectedUnits[unitId] = clamped;
  renderExpeditionModal();
}

function adjustExpeditionUnitQty(unitId, delta) {
  const cur = Math.max(0, Number(expeditionModalState?.selectedUnits?.[unitId]) || 0);
  setExpeditionUnitQty(unitId, cur + delta);
}

function applyExpeditionTroopPreset(mode) {
  const p = findPlanetDefById(expeditionModalState.planetId);
  if (!p) return;
  const stratId = expeditionModalState.strategyId || 'frontal';
  if (stratId === 'surgical' || mode === 'clear') {
    expeditionModalState.selectedUnits = {};
    renderExpeditionModal();
    return;
  }
  const cap = getStrategyTroopCapForPlanet(p, stratId);
  const units = {};
  const targetTotal = mode === 'min' ? cap.min : cap.max;
  let rem = targetTotal;
  const baseList = typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot);
  const orderedDefs = mode === 'max' ? [...baseList].reverse() : baseList;
  orderedDefs.forEach(def => {
    if (!isUnitEligibleForStrategy(def, stratId)) return;
    const avail = Math.max(0, Number(state.barracks?.[def.id]) || 0);
    if (avail > 0 && rem > 0) {
      const take = Math.min(avail, rem);
      units[def.id] = take;
      rem -= take;
    }
  });
  expeditionModalState.selectedUnits = units;
  renderExpeditionModal();
}

function renderExpeditionModal() {
  const p = findPlanetDefById(expeditionModalState.planetId);
  if (!p) return;
  const step = Math.max(1, Math.min(4, Number(expeditionModalState.step) || 1));
  const limits = getPlanetTroopLimits(p);
  const availGens = state.generals.filter(g => {
    ensureGeneralContractFields(g);
    return g.status === 'Disponível' && (Number(g.battlesRemaining) || 0) > 0;
  });
  const gen = availGens.find(g => g.id === expeditionModalState.generalId) || availGens[0];
  const strat = strategyDefs.find(s => s.id === expeditionModalState.strategyId) || strategyDefs[0];
  const stratId = strat.id;
  const cap = getStrategyTroopCapForPlanet(p, stratId);
  const availSfSquad = getAvailableSpecialForcesSquad();

  // Garantir consistência das regras da estratégia
  if (stratId === 'terror' && state.profile.status === 'Disponível') {
    expeditionModalState.includeCommander = true;
  } else if (stratId !== 'terror') {
    expeditionModalState.includeCommander = false;
  }

  const selectedUnits = stratId === 'surgical' ? {} : getSelectedCampaignUnitsMap();
  const qty = getSelectedCampaignTroopsCount();

  const availArks = Math.max(0, Number(state.barracks?.imperial_ark) || 0);
  const maxArkSlots = getArkTroopSlotCapacity(availArks);
  const reqArks = stratId === 'surgical' ? 0 : getRequiredArksForTroops(qty);
  const hasEnoughArkSlots = stratId === 'surgical' ? true : (qty <= maxArkSlots && reqArks <= availArks);

  let validTroopRule = false;
  let troopValidationMsg = '';
  if (stratId === 'surgical') {
    validTroopRule = availSfSquad.length >= 1;
    if (!validTroopRule) troopValidationMsg = 'Recrute ao menos 1 membro disponível nas Forças Especiais (Alto Comando).';
  } else if (stratId === 'terror') {
    const leaderOk = state.profile.status === 'Disponível' && expeditionModalState.includeCommander;
    validTroopRule = leaderOk && qty === cap.min && hasEnoughArkSlots;
    if (!leaderOk) troopValidationMsg = 'Dominação pelo Medo exige o Líder Supremo disponível em campo.';
    else if (qty !== cap.min) troopValidationMsg = `Dominação pelo Medo exige exatamente o contingente mínimo de ${cap.min} tropas com Ataque ≥ 399 (atual: ${qty}).`;
    else if (!hasEnoughArkSlots) troopValidationMsg = `Slots de Arca insuficientes: ${qty} tropas exigem ${reqArks} Arca(s) Imperial(is) (${maxArkSlots} slots disponíveis).`;
  } else if (stratId === 'infiltration') {
    validTroopRule = qty === cap.min && hasEnoughArkSlots;
    if (!validTroopRule) troopValidationMsg = `Infiltração Tática permite apenas o contingente mínimo de ${cap.min} tropas (atual: ${qty}).`;
    else if (!hasEnoughArkSlots) troopValidationMsg = `Slots de Arca insuficientes: ${qty} tropas exigem ${reqArks} Arca(s) Imperial(is) (${maxArkSlots} slots disponíveis).`;
  } else {
    validTroopRule = qty >= cap.min && qty <= cap.max && hasEnoughArkSlots;
    if (qty < cap.min || qty > cap.max) troopValidationMsg = `Ataque Frontal exige entre ${cap.min} e ${cap.max} combatentes (atual: ${qty}).`;
    else if (!hasEnoughArkSlots) troopValidationMsg = `Slots de Arca insuficientes: ${qty} tropas exigem ${reqArks} Arca(s) Imperial(is) (${maxArkSlots} slots disponíveis).`;
  }

  const est = calculateCampaignMissionEstimate(p, gen, strat, expeditionModalState.includeCommander, selectedUnits);
  const sfSquadPower = stratId === 'surgical' ? getSpecialForcesSquadPower(availSfSquad) : 0;
  const displayAttackerPower = stratId === 'surgical'
    ? Math.floor((gen ? unitPower(gen) : 0) + sfSquadPower * strat.powerMult)
    : est.totalAttackerPower;

  const terrorCalc = stratId === 'terror'
    ? calculateTerrorDominationChance(p, gen, selectedUnits, Boolean(state.planetBribes?.[p.id]))
    : null;

  const intel = state.intelReports?.[p.id];
  const showIntelGuidance = Boolean(intel && (intel.intelDepth || 0) >= 4 && intel.showStrategyGuidance);
  const hasFuel = state.resources.fuel >= est.fuelCost;
  const canLaunch = Boolean(gen) && validTroopRule && hasFuel;

  const stepLabels = [
    { num: 1, title: '1. General' },
    { num: 2, title: '2. Estratégia' },
    { num: 3, title: stratId === 'surgical' ? '3. Forças Especiais' : '3. Tropas' },
    { num: 4, title: '4. Resumo' }
  ];

  const stepperHtml = `
    <div class="row" style="gap:6px;margin:8px 0 10px">
      ${stepLabels.map(st => `
        <div style="flex:1;padding:6px 8px;border-radius:6px;text-align:center;font-size:12px;font-weight:700;
          background:${step === st.num ? 'rgba(250,204,21,0.18)' : step > st.num ? 'rgba(34,197,94,0.14)' : 'rgba(15,23,42,0.75)'};
          border:1px solid ${step === st.num ? '#facc15' : step > st.num ? 'rgba(34,197,94,0.45)' : 'rgba(148,163,184,0.2)'};
          color:${step === st.num ? '#facc15' : step > st.num ? '#4ade80' : '#94a3b8'}">
          ${step > st.num ? '✓ ' : ''}${st.title}
        </div>
      `).join('')}
    </div>
  `;

  let stepBodyHtml = '';
  let footerActionsHtml = '';

  if (step === 1) {
    stepBodyHtml = `
      <div class="small" style="margin-bottom:6px"><b>Etapa 1 — Selecione o General Comandante do Ataque:</b></div>
      <div class="stack" style="margin-bottom:10px">
        ${availGens.map(g => {
          const gSpec = getGeneralSpecialty(g);
          const isSel = gen && g.id === gen.id;
          return `
            <div class="item" style="${isSel ? 'border-color:#facc15;background:rgba(250,204,21,0.08)' : ''}">
              <div>
                <b>${g.name}</b> <span class="tag gold">${g.roleLabel}</span>
                <div class="item-sub">Especialidade: <b>${gSpec.name}</b> (+${Math.round((gSpec.bonusPower || 0) * 100)}%) · Poder: <b>${fmt(unitPower(g))}</b></div>
              </div>
              <button class="${isSel ? 'primary' : ''}" onclick="selectExpeditionGeneral(${g.id})">${isSel ? 'Selecionado ✓' : 'Selecionar'}</button>
            </div>
          `;
        }).join('')}
      </div>
      <div class="small muted">Nota: O <b>Líder Supremo</b> participa exclusivamente quando você escolhe a estratégia <b>☠️ Dominação pelo Medo</b> na Etapa 2.</div>
    `;
    footerActionsHtml = `
      <button onclick="closeModal()">Cancelar</button>
      <button class="primary" onclick="setExpeditionStep(2)" ${!gen ? 'disabled' : ''}>Avançar para Estratégia →</button>
    `;
  } else if (step === 2) {
    const spec = gen ? getGeneralSpecialty(gen) : generalSpecialties[0];
    const stratRulesDesc = {
      frontal: `Libera até o máximo de tropas do planeta (${limits.minTroops}–${limits.maxTroops} tropas). Vantagem contra Perímetro Fortificado.`,
      infiltration: `Libera apenas o contingente mínimo do planeta (${limits.minTroops} tropas) para abordagem furtiva. Vantagem contra Rede Automatizada.`,
      terror: `Único modo com o Líder Supremo em campo + mínimo de tropas (${limits.minTroops}) com Ataque ≥ 399. Vantagem contra Guarnição de Baixa Moral.`,
      surgical: `Escala apenas o esquadrão Forças Especiais (${availSfSquad.length} disp.) travado diretamente contra o Comandante da Resistência e sua Guarda.`
    };
    stepBodyHtml = `
      <div class="small" style="margin-bottom:6px">
        <b>Etapa 2 — Selecione a Estratégia da Campanha</b> (Comandante: <b class="c-gold">${gen ? gen.name : '-'}</b>):
      </div>
      ${showIntelGuidance ? `<div class="small c-cyan" style="margin-bottom:6px">🛰️ <b>Insight Raro de Espionagem (5%):</b> orientações táticas detectadas para ${p.name}!</div>` : ''}
      <div class="stack" style="margin-bottom:10px">
        ${strategyDefs.map(s => {
          const isSel = s.id === strat.id;
          const isPreferred = spec?.preferredStrategy === s.id;
          const matchup = showIntelGuidance ? getStrategyCounterMatchup(s.id, p) : null;
          return `
            <div class="item" style="${isSel ? 'border-color:#facc15;background:rgba(250,204,21,0.08)' : ''}">
              <div>
                <b>${s.icon} ${s.name}</b>
                ${isPreferred ? `<span class="tag green">Afinidade (+${Math.round((spec.bonusPower || 0) * 100)}%)</span>` : ''}
                ${matchup && matchup.status !== 'neutral' ? `<span class="tag ${matchup.status === 'advantage' ? 'green' : 'red'}">${matchup.label}</span>` : ''}
                <div class="item-sub">${stratRulesDesc[s.id] || s.desc}</div>
              </div>
              <button class="${isSel ? 'primary' : ''}" onclick="selectExpeditionStrategy('${s.id}')">${isSel ? 'Ativa ✓' : 'Escolher'}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    footerActionsHtml = `
      <button onclick="setExpeditionStep(1)">← Voltar (Comandante)</button>
      <button class="primary" onclick="setExpeditionStep(3)">Avançar para Escalação →</button>
    `;
  } else if (step === 3) {
    if (stratId === 'surgical') {
      stepBodyHtml = `
        <div class="row small" style="margin-bottom:6px">
          <span><b>Etapa 3 — Esquadrão Forças Especiais (Ataque Cirúrgico):</b></span>
          <span class="tag ${availSfSquad.length > 0 ? 'green' : 'red'}">${availSfSquad.length} Membro(s) Disponível(is)</span>
        </div>
        <p class="muted small" style="margin-bottom:8px">
          No <b>Ataque Cirúrgico</b>, tropas comuns não participam. O esquadrão <b>Forças Especiais</b> viaja em <b>Cápsulas Esféricas próprias (0 slots de Arca)</b> e é travado diretamente contra <b>${p.defenderName}</b> e sua <b>Guarda de Elite</b>.
        </p>
        ${availSfSquad.length ? `
          <div class="stack" style="max-height:260px;overflow-y:auto;gap:6px;margin-bottom:10px">
            ${availSfSquad.map(sf => `
              <div class="item" style="padding:7px 10px;border-color:rgba(168,85,247,0.45)">
                <div>
                  <b>⚡ ${sf.name}</b> ${sf.isLeader ? '<span class="tag gold">Líder do Esquadrão</span>' : ''}
                  <div class="item-sub">${sf.specialty} · Poder: <b>${fmt(unitPower(sf))}</b></div>
                </div>
                <span class="tag green">Escalado ✓</span>
              </div>
            `).join('')}
          </div>
        ` : `<div class="small c-red" style="margin-bottom:8px">⚠️ ${troopValidationMsg}</div>`}
      `;
    } else {
      const eligibleTotal = (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot))
        .filter(d => isUnitEligibleForStrategy(d, stratId))
        .reduce((s, d) => s + (Number(state.barracks?.[d.id]) || 0), 0);

      stepBodyHtml = `
        <div class="row small" style="margin-bottom:6px">
          <span><b>Etapa 3 — Selecione os Combatentes (${strat.name}):</b></span>
          <span class="tag ${validTroopRule ? 'green' : 'red'}">Tropas: ${fmt(qty)} (${cap.min === cap.max ? `Exato: ${cap.min}` : `Mín: ${cap.min} · Máx: ${cap.max}`}) · Arcas: ${reqArks}/${availArks} (${fmt(maxArkSlots)} slots)</span>
        </div>
        ${stratId === 'terror' ? `
          <div class="item" style="margin-bottom:8px;border-color:rgba(250,204,21,0.45);background:rgba(250,204,21,0.06)">
            <div style="width:100%">
              <div class="row small">
                <span>👑 <b>${state.profile.name}</b> (Líder Supremo Escalado · Rep: <b>${fmt(state.profile.rep)}</b>)</span>
                <span class="tag gold">Chance de Sucesso: <b>${terrorCalc ? terrorCalc.chance : 50}%</b></span>
              </div>
              <div class="item-sub">Apenas tropas com <b>Ataque ≥ 399</b> podem acompanhar o Líder Supremo (máx. ${cap.max} tropas).</div>
            </div>
          </div>
        ` : ''}
        <div class="actions" style="justify-content:flex-start;margin-bottom:8px">
          <button type="button" class="small" onclick="applyExpeditionTroopPreset('min')">Preencher Mínimo (${cap.min})</button>
          ${cap.max > cap.min ? `<button type="button" class="small" onclick="applyExpeditionTroopPreset('max')">Força Máxima (${Math.min(eligibleTotal, cap.max)})</button>` : ''}
          <button type="button" class="small" onclick="applyExpeditionTroopPreset('clear')">Limpar Tudo</button>
        </div>
        <div class="stack" style="max-height:250px;overflow-y:auto;gap:6px;margin-bottom:10px">
          ${(typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)).map(def => {
            const avail = Math.max(0, Number(state.barracks?.[def.id]) || 0);
            const curSel = Math.max(0, Number(selectedUnits[def.id]) || 0);
            const st = typeof getUnitEffectiveStats === 'function'
              ? getUnitEffectiveStats(def)
              : { atk: def.atk || 20, shield: def.shield || 10 };
            const eligible = isUnitEligibleForStrategy(def, stratId);
            return `
              <div class="item" style="padding:7px 10px;opacity:${avail > 0 && eligible ? '1' : '0.45'}">
                <div style="flex:1;min-width:0">
                  <b>${def.icon} ${def.name}</b> <span class="tag">Disp.: ${fmt(avail)}</span>
                  ${!eligible ? '<span class="tag red">Bloqueada (Atq &lt; 399)</span>' : ''}
                  <div class="item-sub">⚔️ Atq: ${fmt(st.atk)} · 🛡️ Esc: ${fmt(st.shield)}</div>
                </div>
                <div class="actions" style="gap:4px;flex-wrap:nowrap">
                  <button type="button" class="small" onclick="adjustExpeditionUnitQty('${def.id}', -5)" ${!eligible || curSel <= 0 ? 'disabled' : ''}>-5</button>
                  <button type="button" class="small" onclick="adjustExpeditionUnitQty('${def.id}', -1)" ${!eligible || curSel <= 0 ? 'disabled' : ''}>-1</button>
                  <input type="number" min="0" max="${avail}" value="${curSel}"
                    style="width:58px;text-align:center;padding:4px;background:#080c14;color:#fff;border:1px solid rgba(148,163,184,0.35);border-radius:4px"
                    onchange="setExpeditionUnitQty('${def.id}', this.value)" ${!eligible || avail <= 0 ? 'disabled' : ''} />
                  <button type="button" class="small" onclick="adjustExpeditionUnitQty('${def.id}', 1)" ${!eligible || avail <= 0 || qty >= cap.max || curSel >= avail ? 'disabled' : ''}>+1</button>
                  <button type="button" class="small" onclick="adjustExpeditionUnitQty('${def.id}', 5)" ${!eligible || avail <= 0 || qty >= cap.max || curSel >= avail ? 'disabled' : ''}>+5</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${!validTroopRule ? `<div class="small c-red" style="margin-bottom:6px">⚠️ ${troopValidationMsg}</div>` : ''}
      `;
    }

    footerActionsHtml = `
      <button onclick="setExpeditionStep(2)">← Voltar (Estratégia)</button>
      <button class="primary" onclick="setExpeditionStep(4)" ${!validTroopRule ? 'disabled' : ''}>Avançar para Resumo →</button>
    `;
  } else {
    const selectedListHtml = stratId === 'surgical'
      ? availSfSquad.map(sf => `<span class="tag">⚡ ${sf.name} (Pwr ${fmt(unitPower(sf))})</span>`).join(' ')
      : (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot))
          .filter(def => (selectedUnits[def.id] || 0) > 0)
          .map(def => `<span class="tag">${def.icon} ${def.name}: <b>${fmt(selectedUnits[def.id])}</b></span>`)
          .join(' ');
    const advantage = displayAttackerPower >= est.defenderPower;
    const repPreview = getStrategyReputationDelta(stratId, true, 'neutral');

    stepBodyHtml = `
      <div class="small" style="margin-bottom:6px"><b>Etapa 4 — Resumo da Operação &amp; Análise Tática:</b></div>
      <div class="card" style="background:#080c14;margin-bottom:10px">
        <div class="row small"><span>Alvo da Invasão</span><b>🪐 ${p.name} [${p.galaxy || 1}:${p.system || 1}:4] (${fmt(limits.area)} km²)</b></div>
        <div class="row small"><span>General Comandante</span><b class="c-gold">⚔ ${gen ? gen.name : '-'} (${gen ? gen.roleLabel : ''})</b></div>
        <div class="row small"><span>Transporte Orbital</span><b>${stratId === 'surgical' ? '🛸 Cápsulas Esféricas (0 slots de Arca necessários)' : `🏛️ ${reqArks} Arca(s) Imperial(is) (${fmt(qty)} / ${fmt(reqArks * 25)} slots ocupados)`}</b></div>
        <div class="row small"><span>Líder Supremo em Campo</span><b>${stratId === 'terror' ? `👑 ${state.profile.name} (Escalado · Dominação pelo Medo)` : 'Não escalado neste modo'}</b></div>
        <div class="row small"><span>Estratégia Selecionada</span><b>${strat.icon} ${strat.name}</b></div>
        <div class="row small"><span>Impacto Base na Reputação</span><b class="${repPreview >= 0 ? 'c-green' : 'c-red'}">${repPreview >= 0 ? `+${repPreview}` : repPreview} rep (ajustado pelo contra-jogo)</b></div>
        ${terrorCalc ? `
          <div class="row small">
            <span>Probabilidade de Sucesso (Medo)</span>
            <b class="${terrorCalc.chance >= 55 ? 'c-green' : 'c-gold'}">${terrorCalc.chance}% (Império ${fmt(terrorCalc.impScore)} vs Resistência ${fmt(terrorCalc.defScore)})</b>
          </div>
        ` : ''}
        <div style="margin-top:6px">
          <div class="small muted" style="margin-bottom:4px">Contingente Mobilizado:</div>
          <div class="actions" style="justify-content:flex-start">${selectedListHtml || '<span class="muted small">Nenhuma unidade</span>'}</div>
        </div>
      </div>

      <div class="card" style="background:#080c14;margin-bottom:10px;border-color:${advantage ? 'rgba(34,197,94,0.45)' : 'rgba(248,113,113,0.45)'}">
        <div class="row small">
          <span>Poder de Luta Estimado (Atacante)</span>
          <b class="${advantage ? 'c-green' : 'c-gold'}">⚔️ ${fmt(displayAttackerPower)}</b>
        </div>
        <div class="row small">
          <span>Poder Estimado do Defensor (${est.defenderSourceLabel})</span>
          <b class="c-red">🛡️ ${fmt(est.defenderPower)}</b>
        </div>
        <div class="row small">
          <span>Tempo de Deslocamento</span>
          <b class="c-cyan">⏱ ${formatDurationSeconds(Math.ceil(est.transitMs / 1000))}</b>
        </div>
        <div class="row small">
          <span>Custo de Combustível (Plasma)</span>
          <b class="${hasFuel ? 'c-green' : 'c-red'}">♨ ${fmt(est.fuelCost)} (disp. ${fmt(state.resources.fuel)})</b>
        </div>
      </div>
      ${!hasFuel ? `<div class="small c-red" style="margin-bottom:6px">⚠️ Combustível insuficiente para lançar a operação.</div>` : ''}
    `;
    footerActionsHtml = `
      <button onclick="setExpeditionStep(3)">← Voltar (Escalação)</button>
      <button onclick="closeModal()">Cancelar</button>
      <button class="primary" onclick="confirmExpeditionLaunch()" ${!canLaunch ? 'disabled' : ''}>🚀 Iniciar Campanha</button>
    `;
  }

  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal-card">
        <div class="row">
          <div><div class="eyebrow">Fase 2 · Planejamento de Campanha</div><h3>Invasão de ${p.name}</h3></div>
          <button onclick="closeModal()">✕</button>
        </div>

        ${stepperHtml}
        ${stepBodyHtml}

        <div class="actions" style="margin-top:8px">
          ${footerActionsHtml}
        </div>
      </div>
    </div>
  `;
}

function confirmExpeditionLaunch() {
  const p = findPlanetDefById(expeditionModalState.planetId);
  const gen = state.generals.find(g => g.id === expeditionModalState.generalId && g.status === 'Disponível');
  if (!p || !gen) return;
  ensureGeneralContractFields(gen);
  if ((Number(gen.battlesRemaining) || 0) <= 0) {
    toast(`O contrato de ${gen.name} encerrou! Renove por 5 combates ou gire a roleta.`);
    return;
  }
  const strat = strategyDefs.find(s => s.id === expeditionModalState.strategyId) || strategyDefs[0];
  const stratId = strat.id;
  const cap = getStrategyTroopCapForPlanet(p, stratId);
  const availSfSquad = getAvailableSpecialForcesSquad();

  let selectedUnits = {};
  let sfIdsDeployed = [];

  if (stratId === 'surgical') {
    if (!availSfSquad.length) {
      toast('Recrute ao menos 1 membro nas Forças Especiais para Ataque Cirúrgico.');
      return;
    }
    sfIdsDeployed = availSfSquad.map(sf => sf.id);
  } else {
    selectedUnits = getSelectedCampaignUnitsMap();
    const qty = getSelectedCampaignTroopsCount();
    if (qty < cap.min || qty > cap.max || qty > totalCombatantsCount()) {
      toast('Contingente inválido para a estratégia selecionada.');
      return;
    }
    for (const [uid, count] of Object.entries(selectedUnits)) {
      const def = combatantDefs.find(d => d.id === uid);
      if (!isUnitEligibleForStrategy(def, stratId)) {
        toast('Uma das tropas selecionadas não atende aos requisitos da estratégia.');
        return;
      }
      if ((Number(state.barracks?.[uid]) || 0) < count) {
        toast('Quantidade insuficiente no quartel para uma das tropas selecionadas.');
        return;
      }
    }
  }

  const includeLeader = stratId === 'terror' && state.profile.status === 'Disponível';
  if (stratId === 'terror' && !includeLeader) {
    toast('O Líder Supremo precisa estar disponível para Dominação pelo Medo.');
    return;
  }

  const qtyPlanned = Object.values(selectedUnits).reduce((a, b) => a + b, 0);
  const arksNeeded = stratId === 'surgical' ? 0 : getRequiredArksForTroops(qtyPlanned);
  if (arksNeeded > (Number(state.barracks?.imperial_ark) || 0)) {
    toast(`São necessárias ${arksNeeded} Arca(s) Imperial(is) (25 slots/Arca) para embarcar ${qtyPlanned} tropas.`);
    return;
  }

  const est = calculateCampaignMissionEstimate(p, gen, strat, includeLeader, selectedUnits);
  if (state.resources.fuel < est.fuelCost) return;

  state.resources.fuel -= est.fuelCost;
  if (arksNeeded > 0) {
    state.barracks.imperial_ark = Math.max(0, (Number(state.barracks.imperial_ark) || 0) - arksNeeded);
  }
  Object.entries(selectedUnits).forEach(([uid, count]) => {
    state.barracks[uid] = Math.max(0, (Number(state.barracks[uid]) || 0) - count);
  });
  if (sfIdsDeployed.length) {
    state.specialForces.forEach(sf => {
      if (sfIdsDeployed.includes(sf.id)) sf.status = 'Em campanha';
    });
  }
  gen.status = 'Em campanha';
  if (includeLeader) state.profile.status = 'Em campanha';

  const tStart = now();
  const bribed = Boolean(state.planetBribes?.[p.id]);
  const qtyTotal = Object.values(selectedUnits).reduce((a, b) => a + b, 0);
  const camp = {
    id: state.nextId++,
    planetId: p.id,
    planetName: p.name,
    coords: `[${p.galaxy || 1}:${p.system || 1}:4]`,
    generalId: gen.id,
    generalName: gen.name,
    strategyId: strat.id,
    includeCommander: includeLeader,
    specialForcesIds: sfIdsDeployed,
    arksDeployed: arksNeeded,
    units: { ...selectedUnits },
    basePower: stratId === 'surgical' ? (unitPower(gen) + getSpecialForcesSquadPower(availSfSquad)) : est.totalAttackerPower,
    podsCount: stratId === 'surgical' ? 1 : est.podsCount,
    transitStart: tStart,
    transitFinish: tStart + est.transitMs,
    transitDuration: est.transitMs,
    phase: 3,
    resistanceHp: 100,
    infrastructureHealth: Math.max(60, 100 - Math.floor(strat.infraDamage * 0.45)),
    pacification: 0,
    undergroundResistance: 35,
    freezaIntervened: false,
    defenders: buildPlanetDefenderRoster(p, bribed, state.intelReports?.[p.id] || null),
    bribed,
    debris: { metal: 0, crystal: 0 },
    lootPool: (() => {
      const rate = typeof getCommanderLootRate === 'function' ? getCommanderLootRate().rate : 0.50;
      const snap = state.intelReports?.[p.id] || (typeof generatePlanetIntelSnapshot === 'function' ? generatePlanetIntelSnapshot(p) : { stock: { metal: p.metal || 1200, crystal: p.crystal || 500, fuel: p.fuel || 350 } });
      return {
        metal: Math.floor(snap.stock.metal * rate),
        crystal: Math.floor(snap.stock.crystal * rate),
        fuel: Math.floor(snap.stock.fuel * rate)
      };
    })(),
    lootedTotal: { metal: 0, crystal: 0, fuel: 0 },
    lastBattleReport: null,
    objectives: buildCampaignObjectives(p),
    battleLog: [
      stratId === 'surgical'
        ? `⚡ Esquadrão Forças Especiais (${sfIdsDeployed.length} mutantes) inserido em ${p.name} sob ${gen.name} para Ataque Cirúrgico contra ${p.defenderName}.`
        : `🚀 Cápsulas de Assalto (${est.podsCount}) lançadas para ${p.name} com ${qtyTotal} combatentes sob ${gen.name} (${strat.name}).`
    ],
    status: 'active'
  };

  if (bribed) {
    camp.battleLog.unshift(`💰 Suborno Imperial ativo: defesas locais de ${p.name} iniciam sabotadas!`);
    delete state.planetBribes[p.id];
  }
  state.campaigns.push(camp);
  addReport(`🚀 Operação (${strat.name}) em trânsito para ${p.name} sob ${gen.name}.`);
  closeModal();
  currentPage = 'expeditions';
  opsSubTab = 'campaigns';
  save();
  render();
  toast(`🚀 Operação lançada para ${p.name}!`);
}

function isCampaignInTransit(c) {
  if (!c) return false;
  const fin = Number(c.transitFinish || 0);
  if (!fin || now() >= fin) {
    if (c.transitFinish && !c._landedLogged) {
      c._landedLogged = true;
      c.battleLog = Array.isArray(c.battleLog) ? c.battleLog : [];
      c.battleLog.unshift(`🛬 Cápsulas de Assalto pousaram em ${c.planetName}! Combate terrestre liberado.`);
    }
    return false;
  }
  return true;
}

function getCampaignTotalTroops(c) {
  return Object.values(c?.units || {}).reduce((a, b) => a + (Number(b) || 0), 0);
}

function switchCampaignStrategy(campId, stratId) {
  const c = state.campaigns.find(x => x.id === campId && x.status === 'active');
  const strat = strategyDefs.find(s => s.id === stratId);
  if (!c || !strat || c.phase !== 3) return;
  if (typeof isCampaignInTransit === 'function' && isCampaignInTransit(c)) {
    toast('🚀 Cápsulas ainda em trânsito até o planeta alvo!');
    return;
  }
  c.strategyId = strat.id;
  c.battleLog.unshift(`Estratégia alterada para ${strat.icon} ${strat.name}.`);
  save();
  render();
}

function reinforceCampaign(campId) {
  const c = state.campaigns.find(x => x.id === campId && x.status === 'active');
  if (!c || c.phase !== 3) return;
  if (state.resources.fuel < 60) { toast('Combustível insuficiente (60 necessários).'); return; }
  const extra = Math.min(15, state.barracks.grunts || 0);
  state.resources.fuel -= 60;
  if (extra > 0) {
    state.barracks.grunts -= extra;
    c.units.grunts = (c.units.grunts || 0) + extra;
  }
  c.basePower += 220 + extra * 15;
  c.battleLog.unshift(`Reforços orbitais chegaram (+${extra} Soldados Rasos · +220 poder).`);
  save();
  render();
  toast('Reforços enviados!');
}

function retreatCampaign(campId) {
  const c = state.campaigns.find(x => x.id === campId && x.status === 'active');
  if (!c) return;
  releaseCampaignPersonnel(c, 0.75);
  c.status = 'aborted';
  addReport(`Campanha em ${c.planetName} encerrada por retirada estratégica.`);
  save();
  render();
  toast('Retirada concluída.');
}

function releaseCampaignPersonnel(c, survivalRatio = 0.85) {
  const gen = state.generals.find(g => g.id === c.generalId);
  if (gen) {
    gen.status = 'Disponível';
    gen.missions = (gen.missions || 0) + 1;
    applyUnitLevelUps(gen);
  }
  if (c.includeCommander) {
    state.profile.status = 'Disponível';
    state.profile.missions = (state.profile.missions || 0) + 1;
  }
  if (Array.isArray(c.specialForcesIds) && c.specialForcesIds.length && Array.isArray(state.specialForces)) {
    state.specialForces.forEach(sf => {
      if (c.specialForcesIds.includes(sf.id)) {
        sf.status = 'Disponível';
        sf.xp = (sf.xp || 0) + 60;
        applyUnitLevelUps(sf);
      }
    });
  }
  if ((Number(c.arksDeployed) || 0) > 0) {
    state.barracks.imperial_ark = (Number(state.barracks.imperial_ark) || 0) + Math.max(0, Math.floor(Number(c.arksDeployed) || 0));
  }
  Object.entries(c.units || {}).forEach(([k, v]) => {
    const ret = Math.max(0, Math.floor((Number(v) || 0) * survivalRatio));
    state.barracks[k] = (state.barracks[k] || 0) + ret;
  });
  checkExpiredGeneralsAfterCampaign(c);
}

function collectCampaignDebris(campId) {
  const c = state.campaigns.find(x => x.id === campId);
  if (!c) return;
  ensureCampaignCombatState(c);
  const dm = Math.max(0, Math.floor(c.debris?.metal || 0));
  const dc = Math.max(0, Math.floor(c.debris?.crystal || 0));
  if (dm <= 0 && dc <= 0) { toast('Nenhum destroço disponível para coleta.'); return; }
  const recyclers = Math.max(0, Math.floor(Number(state.barracks?.recycler) || 0));
  if (recyclers < 1) {
    toast('Construa ao menos 1 Reciclador no Quartel Imperial para recolher destroços!');
    return;
  }
  const maxCap = recyclers * 20000;
  const takeM = Math.min(dm, Math.floor(maxCap * 0.65));
  const takeC = Math.min(dc, maxCap - takeM);
  state.resources.metal += takeM;
  state.resources.crystal += takeC;
  c.debris = { metal: dm - takeM, crystal: dc - takeC };
  c.battleLog.unshift(`♻️ Recicladores (${recyclers}) recolheram destroços em ${c.planetName}: +${fmt(takeM)} Metal · +${fmt(takeC)} Cristal.`);
  addReport(`♻️ Destroços reciclados em ${c.planetName}: +${fmt(takeM)} Metal, +${fmt(takeC)} Cristal.`);
  save();
  render();
  toast(`♻️ +${fmt(takeM)} Metal e +${fmt(takeC)} Cristal reciclados!`);
}

function advanceCampaignBattle(campId, mode = 'assault') {
  const c = state.campaigns.find(x => x.id === campId && x.status === 'active');
  const p = findPlanetDefById(c?.planetId);
  if (!c || !p || c.phase !== 3) return;
  if (typeof isCampaignInTransit === 'function' && isCampaignInTransit(c)) {
    toast('🚀 Aguarde o pouso das Cápsulas de Assalto para iniciar o combate.');
    return;
  }

  ensureCampaignCombatState(c);
  const strat = strategyDefs.find(s => s.id === c.strategyId) || strategyDefs[0];
  const stratId = strat.id;
  const matchup = getStrategyCounterMatchup(stratId, p);
  const gen = state.generals.find(g => g.id === c.generalId);
  const spec = gen ? getGeneralSpecialty(gen) : generalSpecialties[0];
  const specMult = spec.preferredStrategy === strat.id ? (1 + spec.bonusPower) : 1;
  const zeniBonus = typeof getZeniTreasuryBonus === 'function' ? getZeniTreasuryBonus().combatBonus : 0;
  const raceInfo = typeof getConqueredRacesCount === 'function' ? getConqueredRacesCount() : { powerBonus: 0 };
  const sfBonus = (1 + Math.min(0.35, (state.specialForces?.length || 0) * 0.06)) * (1 + zeniBonus) * (1 + raceInfo.powerBonus);

  const r = state.research || {};
  const wpnMult = 1 + (r.weapons_tech || 0) * 0.10;
  const shdMult = 1 + (r.shielding_tech || 0) * 0.10;
  const armMult = 1 + (r.armour_tech || 0) * 0.10;

  let freezaBurst = 0;
  if (mode === 'freeza') {
    if (c.freezaIntervened) { toast('Freeza já interveio nesta campanha.'); return; }
    if (state.resources.credits < 1200) { toast('Zeni Imperial insuficiente (1.200 necessários).'); return; }
    state.resources.credits -= 1200;
    c.freezaIntervened = true;
    freezaBurst = Math.floor(p.difficulty * 1.55);
    c.battleLog.unshift('☠️ O próprio Imperador Freeza desceu ao campo de batalha com rajada planetária!');
  }

  // MODO ESPECIAL 1: DOMINAÇÃO PELO MEDO (Líder Supremo + Tropas Atq >= 399 | Cálculo Poder + Reputação vs Líder da Resistência)
  if (stratId === 'terror' && mode !== 'freeza') {
    const terrorCalc = calculateTerrorDominationChance(p, gen, c.units || {}, Boolean(c.bribed));
    const roll = Math.random() * 100;
    const terrorSuccess = roll < terrorCalc.chance;
    const repDelta = getStrategyReputationDelta('terror', terrorSuccess, matchup.status);
    state.profile.rep = Math.max(0, (Number(state.profile.rep) || 0) + repDelta);

    if (terrorSuccess) {
      // Intimidação bem-sucedida quebra a moral da resistência e reduz drasticamente a guarnição
      Object.values(c.defenders || {}).forEach(d => {
        if (d && d.count > 0) {
          d.count = Math.max(0, Math.floor(d.count * 0.25));
        }
      });
      if (c.defenders.commander) c.defenders.commander.count = 0;
      c.objectives.forEach(o => { o.done = true; });
      c.resistanceHp = 0;
      c.infrastructureHealth = Math.max(30, c.infrastructureHealth - Math.max(4, Math.round(strat.infraDamage * 0.35)));
      c.phase = 4;
      c.pacification = matchup.status === 'advantage' ? 60 : 48;
      c.battleLog.unshift(
        `☠️ DOMINAÇÃO PELO MEDO BEM-SUCEDIDA (${terrorCalc.chance}% chance · rolagem ${Math.round(roll)})! ${state.profile.name} subjuga ${p.defenderName} pelo terror (${repDelta >= 0 ? `+${repDelta}` : repDelta} rep).`
      );
      if (gen) {
        gen.xp += 80;
        applyUnitLevelUps(gen);
        recordGeneralBattleOutcome(gen, {
          stratId: 'terror',
          won: true,
          dmgDealt: Math.floor(p.difficulty * 2),
          enemyKilled: 10,
          alliedLost: 0,
          eliteKilled: 1,
          cmdKilled: 1,
          infraHealth: c.infrastructureHealth,
          lootTotal: 0,
          repGained: repDelta
        });
      }
      state.profile.xp = (Number(state.profile.xp) || 0) + 90;
      if (typeof levelCommander === 'function') levelCommander();
      save();
      render();
      toast(`☠️ Terror imposto em ${p.name}! (${repDelta >= 0 ? `+${repDelta}` : repDelta} rep)`);
      return;
    } else {
      // Falha na intimidação causa desgaste nas tropas e perda de reputação
      c.battleLog.unshift(
        `⚠️ Dominação pelo Medo resistida (${terrorCalc.chance}% chance · rolagem ${Math.round(roll)})! ${p.defenderName} manteve a guarnição firme (${repDelta} rep).`
      );
    }
  }

  // Líder Supremo só é escalado na estratégia Dominação pelo Medo
  const leaderStats = (stratId === 'terror' && c.includeCommander)
    ? (typeof getSupremeLeaderCombatStats === 'function'
        ? getSupremeLeaderCombatStats()
        : { power: commanderPower(), atk: 180, shield: 140, integrity: 400 })
    : null;

  const isSurgical = stratId === 'surgical';
  const deployedSf = isSurgical
    ? (state.specialForces || []).filter(sf => Array.isArray(c.specialForcesIds) && c.specialForcesIds.includes(sf.id))
    : [];

  const genPowerTotal = gen ? Math.floor(unitPower(gen) * specMult) : 0;
  const leaderPowerTotal = leaderStats ? Math.floor(leaderStats.power * strat.powerMult * matchup.atkMult * sfBonus) : 0;
  const sfSquadPowerTotal = isSurgical ? Math.floor(getSpecialForcesSquadPower(deployedSf) * strat.powerMult * matchup.atkMult) : 0;

  let atkShieldPool = (leaderStats ? leaderStats.shield : 0) + (isSurgical ? deployedSf.reduce((s, m) => s + (m.def || 70) * 2, 0) : 0);
  let totalCargoCap = (leaderStats ? 1200 : 0) + (isSurgical ? deployedSf.length * 250 : 0);

  if (!isSurgical) {
    (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)).forEach(def => {
      const qty = Math.max(0, Number(c.units[def.id]) || 0);
      if (qty <= 0) return;
      const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(def) : {
        atk: Math.floor((def.atk || 20) * wpnMult),
        shield: Math.floor((def.shield || 10) * shdMult),
        cargo: def.cargo || 30
      };
      atkShieldPool += qty * st.shield;
      totalCargoCap += qty * (st.cargo || 30);
    });
  }

  const initialAlliedSnapshot = [];
  if (leaderStats) {
    initialAlliedSnapshot.push({
      id: 'supreme_leader',
      name: `${state.profile?.name || 'Líder Supremo'}`,
      icon: '👑',
      count: 1,
      atk: leaderStats.atk,
      shield: leaderStats.shield
    });
  }
  if (isSurgical) {
    deployedSf.forEach(sf => {
      initialAlliedSnapshot.push({
        id: `sf_${sf.id}`,
        name: `${sf.name} (Forças Especiais)`,
        icon: '⚡',
        count: 1,
        atk: Math.floor((sf.atk || 100) * 1.4),
        shield: Math.floor((sf.def || 80) * 1.2)
      });
    });
  } else {
    combatantDefs
      .filter(d => (Number(c.units[d.id]) || 0) > 0)
      .forEach(d => {
        const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(d) : { atk: d.atk || 20, shield: d.shield || 10 };
        initialAlliedSnapshot.push({ id: d.id, name: d.name, icon: d.icon, count: Number(c.units[d.id]) || 0, atk: st.atk, shield: st.shield });
      });
  }

  // No Ataque Cirúrgico, as Forças Especiais são travadas diretamente contra o Comandante da Resistência e sua Guarda
  const targetDefOrder = isSurgical
    ? ['commander', 'eliteGuards', 'plasmaShooters', 'squires', 'nativeSoldiers', 'turrets', 'shieldDome']
    : ['shieldDome', 'turrets', 'nativeSoldiers', 'squires', 'plasmaShooters', 'eliteGuards', 'commander'];

  const initialEnemySnapshot = targetDefOrder
    .map(k => c.defenders[k])
    .filter(d => d && (d.count || 0) > 0)
    .map(d => ({ id: d.id, name: d.name, icon: d.icon, count: d.count, atk: d.atk, shield: d.shield }));

  // Simulação em até 5 rodadas (SEM Rapid Fire, conforme solicitado)
  const rounds = [];
  const maxRounds = 5;
  let totalEnemyDmgDealt = 0;
  let totalEnemyDmgTaken = 0;
  const enemyLossesSummary = {};
  const alliedLossesSummary = {};
  let debrisMetalAdded = 0;
  let debrisCrystalAdded = 0;

  const unitFrontOrder = ['grunts', 'veterans', 'elite_soldiers', 'field_officers', 'elite_guards', 'vice_admiral'];

  for (let round = 1; round <= maxRounds; round++) {
    const aliveDefs = targetDefOrder.filter(k => (c.defenders[k]?.count || 0) > 0);
    const aliveUnits = isSurgical ? deployedSf.length : getCampaignTotalTroops(c);
    if (!aliveDefs.length || (aliveUnits <= 0 && !leaderStats)) break;
    if (isSurgical && (c.defenders.commander?.count || 0) === 0 && (c.defenders.eliteGuards?.count || 0) === 0) break;

    let totalShotsFired = 0;
    let roundAtkPower = (genPowerTotal * strat.powerMult * matchup.atkMult * sfBonus + freezaBurst) * (0.92 + Math.random() * 0.16);
    let roundAlliedShield = 0;

    if (leaderStats) {
      totalShotsFired += 1;
      roundAlliedShield += leaderStats.shield;
      roundAtkPower += (leaderStats.atk + leaderPowerTotal * 0.45) * strat.powerMult * matchup.atkMult * sfBonus * (0.94 + Math.random() * 0.12);
    }

    if (isSurgical) {
      totalShotsFired += deployedSf.length;
      roundAlliedShield += deployedSf.reduce((s, m) => s + (m.def || 80), 0);
      roundAtkPower += (sfSquadPowerTotal * 1.35) * (0.94 + Math.random() * 0.12);
    } else {
      (typeof activeCombatantDefs !== 'undefined' ? activeCombatantDefs : combatantDefs.filter(d => !d.isDevSlot)).forEach(def => {
        const qty = Math.max(0, Number(c.units[def.id]) || 0);
        if (qty <= 0) return;
        const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(def) : {
          atk: Math.floor((def.atk || 20) * wpnMult),
          shield: Math.floor((def.shield || 10) * shdMult)
        };
        roundAlliedShield += qty * st.shield;
        totalShotsFired += qty;
        roundAtkPower += qty * st.atk * strat.powerMult * matchup.atkMult * sfBonus * (0.90 + Math.random() * 0.20);
      });
    }

    const volAtk = roundAtkPower;
    let defShieldCap = 0;
    const activeTargets = isSurgical
      ? aliveDefs.filter(k => k === 'commander' || k === 'eliteGuards')
      : aliveDefs;
    const effectiveTargets = activeTargets.length ? activeTargets : aliveDefs;

    effectiveTargets.forEach(k => {
      const d = c.defenders[k];
      defShieldCap += d.count * d.shield;
    });

    const shieldAbsorbRate = Math.max(0.10, 0.35 - (matchup.shieldPierce || 0));
    const shieldAbsorbedByEnemy = Math.min(defShieldCap, Math.floor(volAtk * shieldAbsorbRate));
    const hullDmgToEnemy = Math.max(15, Math.floor(volAtk - shieldAbsorbedByEnemy));
    totalEnemyDmgDealt += hullDmgToEnemy;

    let remDmg = hullDmgToEnemy;
    let roundEnemyLost = 0;
    for (const k of effectiveTargets) {
      if (remDmg <= 0) break;
      const d = c.defenders[k];
      if (!d || d.count <= 0) continue;
      const effectiveHp = Math.max(12, Math.floor(d.integrity * 0.70));
      const killed = Math.min(d.count, Math.floor(remDmg / effectiveHp));
      if (killed > 0) {
        d.count -= killed;
        remDmg -= killed * effectiveHp;
        roundEnemyLost += killed;
        enemyLossesSummary[d.name] = (enemyLossesSummary[d.name] || 0) + killed;
        debrisMetalAdded += killed * (k === 'turrets' ? 65 : k === 'shieldDome' ? 110 : 22);
        debrisCrystalAdded += killed * (k === 'turrets' ? 30 : k === 'shieldDome' ? 75 : 10);
      } else if (remDmg > effectiveHp * 0.45 && Math.random() < 0.45) {
        d.count -= 1;
        remDmg = 0;
        roundEnemyLost += 1;
        enemyLossesSummary[d.name] = (enemyLossesSummary[d.name] || 0) + 1;
      }
    }

    // Contra-ataque inimigo (no Ataque Cirúrgico, apenas Comandante e Guarda revidam contra as Forças Especiais)
    let remEnemyAtk = 0;
    let defShotsFired = 0;
    const counterAttackers = isSurgical ? ['commander', 'eliteGuards'] : targetDefOrder;
    counterAttackers.forEach(k => {
      const d = c.defenders[k];
      if (d && d.count > 0) {
        remEnemyAtk += d.count * d.atk;
        defShotsFired += d.count;
      }
    });

    const leaderMitigation = leaderStats ? 0.85 : 1.0;
    const volDef = remEnemyAtk * (mode === 'freeza' ? 0.25 : 0.85 * strat.casualtyMult * matchup.casualtyMult * leaderMitigation) * (0.90 + Math.random() * 0.20);
    const medics = isSurgical ? 0 : (c.units.medics || 0);
    const medicSave = Math.min(0.45, medics * 0.03);
    const alliedShieldAbsorbed = Math.min(roundAlliedShield * 0.45, Math.floor(volDef * 0.42));
    const netHullDmgToAllies = Math.max(0, Math.floor((volDef - alliedShieldAbsorbed) * (1 - medicSave)));
    totalEnemyDmgTaken += netHullDmgToAllies;

    let remAlliedDmg = netHullDmgToAllies;
    let roundAlliedLost = 0;
    if (!isSurgical) {
      for (const uKey of unitFrontOrder) {
        if (remAlliedDmg <= 0) break;
        const cur = c.units[uKey] || 0;
        if (cur <= 0) continue;
        const uDef = combatantDefs.find(x => x.id === uKey);
        const uHp = Math.max(18, Math.floor((((uDef?.cost?.metal || 200) + (uDef?.cost?.crystal || 100)) / 10) * armMult * 0.70));
        const lost = Math.min(cur, Math.floor(remAlliedDmg / uHp));
        if (lost > 0) {
          c.units[uKey] = cur - lost;
          remAlliedDmg -= lost * uHp;
          roundAlliedLost += lost;
          const uName = uDef ? uDef.name : uKey;
          alliedLossesSummary[uName] = (alliedLossesSummary[uName] || 0) + lost;
          debrisMetalAdded += Math.floor(lost * (uDef?.cost?.metal || 200) * 0.30);
          debrisCrystalAdded += Math.floor(lost * (uDef?.cost?.crystal || 100) * 0.30);
        }
      }
    }

    rounds.push({
      round,
      totalShotsFired,
      extraRapidShots: 0,
      atkFired: Math.floor(volAtk),
      enemyShieldAbsorbed: shieldAbsorbedByEnemy,
      enemyHullHit: hullDmgToEnemy,
      enemyLost: roundEnemyLost,
      defShotsFired,
      defFired: Math.floor(volDef),
      alliedShieldAbsorbed,
      alliedHullHit: netHullDmgToAllies,
      alliedLost: roundAlliedLost,
      freezaUsed: mode === 'freeza' && round === 1 && freezaBurst > 0,
      freezaBurst: mode === 'freeza' && round === 1 ? freezaBurst : 0,
      reaperActive: false
    });
  }

  c.debris.metal = (c.debris.metal || 0) + debrisMetalAdded;
  c.debris.crystal = (c.debris.crystal || 0) + debrisCrystalAdded;

  const initialDefPower = Math.max(1, getDefenderRemainingPower(buildPlanetDefenderRoster(p)));
  const currentDefPower = getDefenderRemainingPower(c.defenders);
  const newResPct = Math.max(0, Math.min(100, Math.round((currentDefPower / initialDefPower) * 100)));
  const dmgRes = Math.max(5, c.resistanceHp - newResPct);
  c.resistanceHp = currentDefPower <= 0 ? 0 : newResPct;

  const infraLoss = mode === 'freeza' ? 4 : Math.max(1, Math.round(strat.infraDamage * 0.25));
  c.infrastructureHealth = Math.max(30, c.infrastructureHealth - infraLoss);

  const cmdLootRate = typeof getCommanderLootRate === 'function' ? getCommanderLootRate().rate : 0.50;
  const lootShare = Math.min(cmdLootRate, Math.max(0.18, cmdLootRate * (0.45 + dmgRes / 120)));
  let capLeft = Math.max(100, totalCargoCap);
  const lootedNow = { metal: 0, crystal: 0, fuel: 0 };
  ['metal', 'crystal', 'fuel'].forEach(rk => {
    const avail = Math.max(0, Number(c.lootPool?.[rk]) || 0);
    const take = Math.min(avail, Math.floor(avail * lootShare), Math.floor(capLeft / 3));
    if (take > 0) {
      c.lootPool[rk] -= take;
      c.lootedTotal[rk] = (c.lootedTotal[rk] || 0) + take;
      lootedNow[rk] = take;
      state.resources[rk] += take;
      capLeft -= take;
    }
  });

  const nextObj = c.objectives.find(o => !o.done);
  if ((c.defenders.shieldDome?.count || 0) === 0 && (c.defenders.turrets?.count || 0) <= Math.floor((c.defenders.turrets?.maxCount || 3) * 0.4)) {
    const o1 = c.objectives.find(o => o.id === 'orbital');
    if (o1) o1.done = true;
  }
  const remPlanetTroops = ['nativeSoldiers', 'squires', 'plasmaShooters', 'eliteGuards'].reduce((s, k) => s + (c.defenders[k]?.count || 0), 0);
  if (remPlanetTroops === 0 && (c.defenders.turrets?.count || 0) === 0) {
    const o2 = c.objectives.find(o => o.id === 'bases');
    if (o2) o2.done = true;
  }
  // No Ataque Cirúrgico, neutralizar o Comandante e sua Guarda colapsa a cadeia de comando planetária
  if ((c.defenders.commander?.count || 0) === 0 && (!isSurgical || (c.defenders.eliteGuards?.count || 0) === 0)) {
    c.objectives.forEach(o => { o.done = true; });
    c.resistanceHp = 0;
  }

  const lostTotal = Object.values(alliedLossesSummary).reduce((a, b) => a + b, 0);
  const enemyLostTotal = Object.values(enemyLossesSummary).reduce((a, b) => a + b, 0);

  const finalAlliedSnapshot = [];
  if (leaderStats) {
    finalAlliedSnapshot.push({
      id: 'supreme_leader',
      name: `${state.profile?.name || 'Líder Supremo'}`,
      icon: '👑',
      count: 1
    });
  }
  if (isSurgical) {
    deployedSf.forEach(sf => {
      finalAlliedSnapshot.push({ id: `sf_${sf.id}`, name: `${sf.name} (Forças Especiais)`, icon: '⚡', count: 1 });
    });
  } else {
    combatantDefs
      .map(d => ({ id: d.id, name: d.name, icon: d.icon, count: Math.max(0, Number(c.units[d.id]) || 0) }))
      .filter(x => x.count > 0 || initialAlliedSnapshot.some(init => init.id === x.id))
      .forEach(x => finalAlliedSnapshot.push(x));
  }
  const finalEnemySnapshot = targetDefOrder
    .map(k => c.defenders[k])
    .filter(d => d && (d.count > 0 || initialEnemySnapshot.some(init => init.id === d.id)))
    .map(d => ({ id: d.id, name: d.name, icon: d.icon, count: Math.max(0, d.count || 0), atk: d.atk, shield: d.shield }));

  const wonBattle = c.resistanceHp === 0;
  const fullCombatReport = {
    id: state.nextId++,
    planetId: p.id,
    planetName: p.name,
    coords: `[${p.galaxy || 1}:${p.system || 1}:4]`,
    generalName: c.generalName,
    strategyName: `${strat.name} (${matchup.shortLabel})`,
    techs: {
      weapons: r.weapons_tech || 0,
      shielding: r.shielding_tech || 0,
      armour: r.armour_tech || 0
    },
    dateStr: new Date().toLocaleString('pt-BR'),
    timestamp: new Date().toLocaleTimeString('pt-BR'),
    roundsCount: rounds.length,
    rounds,
    initialAllied: initialAlliedSnapshot,
    finalAllied: finalAlliedSnapshot,
    initialEnemy: initialEnemySnapshot,
    finalEnemy: finalEnemySnapshot,
    totalEnemyDmgDealt,
    totalEnemyDmgTaken,
    enemyLosses: enemyLossesSummary,
    alliedLosses: alliedLossesSummary,
    rapidFireTriggers: {},
    looted: lootedNow,
    debrisAdded: { metal: debrisMetalAdded, crystal: debrisCrystalAdded },
    outcome: wonBattle ? 'Vitória Decisiva' : ((!isSurgical && getCampaignTotalTroops(c) <= 0) ? 'Derrota Imperial' : 'Confronto em Curso')
  };

  c.lastBattleReport = fullCombatReport;
  state.battleReports = Array.isArray(state.battleReports) ? state.battleReports : [];
  state.battleReports.unshift(fullCombatReport);
  if (state.battleReports.length > 30) state.battleReports.length = 30;

  c.battleLog.unshift(
    `⚔️ Combate (${strat.name} · ${matchup.shortLabel}) em ${rounds.length} rodada(s): ${enemyLostTotal} alvos abatidos, ${lostTotal} baixas imperiais` +
    (lootedNow.metal + lootedNow.crystal + lootedNow.fuel > 0 ? ` · Saque: +${fmt(lootedNow.metal)}⛏ +${fmt(lootedNow.crystal)}⚡ +${fmt(lootedNow.fuel)}♨` : '') + '.'
  );

  if (gen) {
    if (enemyLostTotal > 0 || nextObj?.done) {
      gen.xp += 65 + rounds.length * 10;
      gen.kills = (gen.kills || 0) + Math.max(1, enemyLostTotal);
      applyUnitLevelUps(gen);
    }
    const eliteKilledNow = (enemyLossesSummary['Guarda de Elite'] || 0) + (enemyLossesSummary[p.defenderName] || 0);
    const cmdKilledNow = enemyLossesSummary[p.defenderName] || 0;
    const lootNowSum = (lootedNow.metal || 0) + (lootedNow.crystal || 0) + (lootedNow.fuel || 0);
    recordGeneralBattleOutcome(gen, {
      stratId,
      won: Boolean(wonBattle),
      dmgDealt: totalEnemyDmgDealt,
      enemyKilled: enemyLostTotal,
      alliedLost: lostTotal,
      eliteKilled: eliteKilledNow,
      cmdKilled: cmdKilledNow,
      infraHealth: c.infrastructureHealth,
      lootTotal: lootNowSum,
      repGained: wonBattle ? getStrategyReputationDelta(stratId, true, matchup.status) : 0
    });
  }
  if (c.includeCommander && state.profile && (enemyLostTotal > 0 || nextObj?.done)) {
    state.profile.xp = (Number(state.profile.xp) || 0) + 55 + rounds.length * 10;
    if (typeof levelCommander === 'function') levelCommander();
  }

  if (state.intelReports?.[p.id]) {
    state.intelReports[p.id].stale = true;
    state.intelReports[p.id].staleReason = 'Combate realizado após varredura';
  }
  const allDone = c.objectives.every(o => o.done) || c.resistanceHp <= 0;
  if (allDone) {
    c.objectives.forEach(o => { o.done = true; });
    c.resistanceHp = 0;
    c.phase = 4;
    c.pacification = 35;
    const repDelta = getStrategyReputationDelta(stratId, true, matchup.status);
    state.profile.rep = Math.max(0, (Number(state.profile.rep) || 0) + repDelta);
    c.battleLog.unshift(`🏛️ Guarnição e ${p.defenderName} derrotados! Reputação do Líder Supremo: ${repDelta >= 0 ? `+${repDelta}` : repDelta} rep. Iniciando Fase 4: Pacificação.`);
  }

  save();
  render();
  toast(allDone ? `Resistência de ${p.name} neutralizada!` : `Rodadas concluídas em ${p.name}!`);
}

const PACIFICATION_DURATIONS = [
  { sec: 15, label: '15s · Ronda Rápida', timeMult: 0.65 },
  { sec: 30, label: '30s · Patrulha Padrão', timeMult: 1.00 },
  { sec: 60, label: '1 min · Varredura Tática', timeMult: 1.45 },
  { sec: 120, label: '2 min · Cerco Prolongado', timeMult: 2.00 },
  { sec: 300, label: '5 min · Ocupação Total', timeMult: 2.85 }
];

function getPacificationDraft(campId) {
  window.pacificationDrafts = window.pacificationDrafts || {};
  const c = state?.campaigns?.find(x => x.id === campId);
  const p = c ? findPlanetDefById(c.planetId) : null;
  const limits = p ? getPlanetTroopLimits(p) : { minTroops: 12, maxTroops: 45 };
  if (!window.pacificationDrafts[campId] && c) {
    const initUnits = {};
    let totalPicked = 0;
    const cap = limits.maxTroops;
    combatantDefs.forEach(d => {
      const avail = Math.max(0, Math.floor(Number(c.units?.[d.id]) || 0));
      if (avail > 0 && totalPicked < cap) {
        const take = Math.min(avail, cap - totalPicked);
        initUnits[d.id] = take;
        totalPicked += take;
      } else {
        initUnits[d.id] = 0;
      }
    });
    window.pacificationDrafts[campId] = {
      spies: 1,
      durationSec: 30,
      units: initUnits
    };
  }
  return window.pacificationDrafts[campId];
}

function setPacificationDraftDuration(campId, sec) {
  const draft = getPacificationDraft(campId);
  if (!draft) return;
  draft.durationSec = Math.max(15, Math.min(300, Math.floor(Number(sec) || 30)));
  render();
}

function setPacificationDraftSpies(campId, val) {
  const draft = getPacificationDraft(campId);
  if (!draft) return;
  const maxSpies = Math.max(1, Math.min(50, Math.floor(Number(state?.barracks?.spy) || 1)));
  draft.spies = Math.max(1, Math.min(maxSpies, Math.floor(Number(val) || 1)));
  render();
}

function setPacificationDraftUnit(campId, unitId, val) {
  const c = state?.campaigns?.find(x => x.id === campId);
  const p = c ? findPlanetDefById(c.planetId) : null;
  const draft = getPacificationDraft(campId);
  if (!c || !p || !draft) return;
  const limits = getPlanetTroopLimits(p);
  const avail = Math.max(0, Math.floor(Number(c.units?.[unitId]) || 0));
  const otherTotal = Object.entries(draft.units || {}).reduce((acc, [k, v]) => k === unitId ? acc : acc + Math.max(0, Math.floor(Number(v) || 0)), 0);
  const maxAllowedForThis = Math.max(0, Math.min(avail, limits.maxTroops - otherTotal));
  draft.units[unitId] = Math.max(0, Math.min(maxAllowedForThis, Math.floor(Number(val) || 0)));
  render();
}

function autoFillPacificationDraft(campId) {
  const c = state?.campaigns?.find(x => x.id === campId);
  const p = c ? findPlanetDefById(c.planetId) : null;
  const draft = getPacificationDraft(campId);
  if (!c || !p || !draft) return;
  const limits = getPlanetTroopLimits(p);
  let remaining = limits.maxTroops;
  draft.units = {};
  combatantDefs.forEach(d => {
    const avail = Math.max(0, Math.floor(Number(c.units?.[d.id]) || 0));
    const take = Math.min(avail, remaining);
    draft.units[d.id] = take;
    remaining -= take;
  });
  draft.spies = Math.max(1, Math.min(3, Math.floor(Number(state?.barracks?.spy) || 1)));
  render();
}

function calculatePacificationPatrolOutcome(c, p, draft) {
  const limits = getPlanetTroopLimits(p);
  const spies = Math.max(0, Math.floor(Number(draft?.spies) || 0));
  const durationSec = Math.max(15, Math.floor(Number(draft?.durationSec) || 30));
  const durObj = PACIFICATION_DURATIONS.find(d => d.sec === durationSec) || { sec: durationSec, label: `${durationSec}s`, timeMult: Math.pow(durationSec / 30, 0.72) };

  let troopCount = 0;
  let troopCombatScore = 0;
  combatantDefs.forEach(d => {
    const qty = Math.max(0, Math.floor(Number(draft?.units?.[d.id]) || 0));
    troopCount += qty;
    const unitWeight = (Number(d.atk) || 15) + (Number(d.def) || 10) * 0.6;
    troopCombatScore += qty * unitWeight;
  });

  const espLvl = Math.max(0, Number(state?.research?.espionage_tech) || 0);
  const weaponsLvl = Math.max(0, Number(state?.research?.weapons_tech) || 0);
  const spyIntelBonus = 1 + Math.min(0.60, spies * 0.08 + espLvl * 0.05);
  const effectivePatrolScore = troopCombatScore * (1 + weaponsLvl * 0.06) * spyIntelBonus * durObj.timeMult;

  const resistance = Math.max(5, Number(c?.undergroundResistance) || 35);
  const planetDiff = Math.max(100, Number(p?.difficulty) || 120);
  const requiredScore = (planetDiff * 4.2 + resistance * 28) * (limits.minTroops / 12);

  const ratio = effectivePatrolScore / Math.max(1, requiredScore);
  const successChance = Math.max(12, Math.min(97, Math.round(ratio * 62)));

  const estGainPos = Math.max(18, Math.min(65, Math.round(16 + ratio * 24 * Math.sqrt(durObj.timeMult))));
  const estLossNeg = Math.max(6, Math.min(24, Math.round(14 - ratio * 5)));

  return {
    spies,
    troopCount,
    minTroops: limits.minTroops,
    maxTroops: limits.maxTroops,
    durationSec,
    durLabel: durObj.label,
    timeMult: durObj.timeMult,
    effectivePatrolScore: Math.round(effectivePatrolScore),
    requiredScore: Math.round(requiredScore),
    ratio,
    successChance,
    estGainPos,
    estLossNeg
  };
}

function startPacificationPatrol(campId) {
  const c = state.campaigns.find(x => x.id === campId && x.status === 'active');
  const p = c ? findPlanetDefById(c.planetId) : null;
  if (!c || !p || c.phase !== 4) return;

  if (c.activePatrol && c.activePatrol.finish > now()) {
    toast('⏳ Já existe uma patrulha de pacificação em andamento neste planeta.');
    return;
  }

  const draft = getPacificationDraft(campId);
  const calc = calculatePacificationPatrolOutcome(c, p, draft);

  if ((state.barracks?.spy || 0) < 1 || calc.spies < 1) {
    toast('🕵️ É obrigatório enviar no mínimo 1 Espião para guiar a patrulha!');
    return;
  }
  if ((state.barracks?.spy || 0) < calc.spies) {
    toast(`🕵️ Espiões insuficientes no Quartel (disponível: ${state.barracks?.spy || 0}).`);
    return;
  }
  if (calc.troopCount < calc.minTroops) {
    toast(`⚔️ Tropas insuficientes para patrulhar ${p.name} (mínimo: ${calc.minTroops} tropas).`);
    return;
  }
  if (calc.troopCount > calc.maxTroops) {
    toast(`⚠️ Limite planetário excedido: ${p.name} comporta no máximo ${calc.maxTroops} tropas em patrulha.`);
    return;
  }

  // Validate troop availability in campaign garrison
  for (const d of combatantDefs) {
    const need = Math.max(0, Math.floor(Number(draft.units?.[d.id]) || 0));
    const avail = Math.max(0, Math.floor(Number(c.units?.[d.id]) || 0));
    if (need > avail) {
      toast(`⚠️ Quantidade inválida de ${d.name} selecionada.`);
      return;
    }
  }

  // Reserve spies from barracks during patrol
  state.barracks.spy = Math.max(0, (Number(state.barracks.spy) || 0) - calc.spies);

  const tStart = now();
  const durMs = calc.durationSec * 1000;
  c.activePatrol = {
    start: tStart,
    finish: tStart + durMs,
    durationMs: durMs,
    durationSec: calc.durationSec,
    spies: calc.spies,
    units: { ...draft.units },
    troopCount: calc.troopCount,
    successChance: calc.successChance,
    estGainPos: calc.estGainPos,
    estLossNeg: calc.estLossNeg,
    effectivePatrolScore: calc.effectivePatrolScore,
    requiredScore: calc.requiredScore
  };

  c.battleLog.unshift(`🕵️ Patrulha destacada em ${p.name}: ${calc.spies} Espião(ões) + ${calc.troopCount} tropas por ${calc.durationSec}s (chance estimada: ${calc.successChance}%).`);
  addReport(`🕊️ Patrulha de pacificação iniciada em ${p.name} (${calc.spies} espiões, ${calc.troopCount} tropas, ${calc.durationSec}s).`);
  save();
  render();
  toast(`🕊️ Patrulha enviada em ${p.name} (${calc.durationSec}s)!`);
}

function resolvePacificationPatrol(c, p) {
  const pt = c?.activePatrol;
  if (!pt) return;

  const roll = Math.random() * 100;
  const isPositive = roll <= pt.successChance;

  if (isPositive) {
    // Return all spies safely
    state.barracks.spy = (Number(state.barracks.spy) || 0) + Math.max(1, Number(pt.spies) || 1);

    const variance = 0.9 + Math.random() * 0.25;
    const gain = Math.max(15, Math.min(75, Math.round(pt.estGainPos * variance)));
    const resDrop = Math.max(8, Math.round(gain * 0.55));
    c.pacification = Math.min(100, (Number(c.pacification) || 0) + gain);
    c.undergroundResistance = Math.max(0, (Number(c.undergroundResistance) || 0) - resDrop);

    const logMsg = `✅ PATRULHA POSITIVA (${pt.spies} espiões + ${pt.troopCount} tropas · ${pt.durationSec}s): +${gain}% Controle Imperial, -${resDrop}% Resistência Clandestina (rolagem ${Math.round(roll)}% ≤ ${pt.successChance}%).`;
    c.battleLog.unshift(logMsg);
    addReport(`✅ [${p ? p.name : c.planetName}] Patrulha bem-sucedida (+${gain}% pacificação).`);
    toast(`✅ Patrulha positiva em ${c.planetName}: +${gain}% controle!`);
  } else {
    // Negative return: ambush! Possible spy/troop casualties & sabotage
    const spyLost = pt.spies > 1 && Math.random() < 0.45 ? 1 : 0;
    const spiesBack = Math.max(0, (Number(pt.spies) || 1) - spyLost);
    state.barracks.spy = (Number(state.barracks.spy) || 0) + spiesBack;

    // 5% to 12% troop casualties among patrollers
    const lossRate = 0.05 + Math.random() * 0.07;
    let totalLost = 0;
    Object.entries(pt.units || {}).forEach(([uId, qty]) => {
      const q = Math.max(0, Math.floor(Number(qty) || 0));
      if (q > 0 && c.units && c.units[uId] > 0) {
        const lost = Math.min(c.units[uId], Math.floor(q * lossRate));
        if (lost > 0) {
          c.units[uId] -= lost;
          totalLost += lost;
        }
      }
    });

    const pacLoss = Math.max(5, Math.min(18, Number(pt.estLossNeg) || 10));
    const infraLoss = 4 + Math.floor(Math.random() * 5);
    c.pacification = Math.max(0, (Number(c.pacification) || 0) - pacLoss);
    c.infrastructureHealth = Math.max(20, (Number(c.infrastructureHealth) || 80) - infraLoss);
    c.undergroundResistance = Math.min(100, (Number(c.undergroundResistance) || 20) + 10);

    const logMsg = `❌ PATRULHA NEGATIVA — EMBOSCADA (${pt.durationSec}s): -${pacLoss}% Controle Imperial, -${infraLoss}% Infraestrutura, +10% Resistência${totalLost > 0 ? `, ${totalLost} baixas` : ''}${spyLost > 0 ? ', 1 espião abatido' : ''} (rolagem ${Math.round(roll)}% > ${pt.successChance}%).`;
    c.battleLog.unshift(logMsg);
    addReport(`❌ [${p ? p.name : c.planetName}] Patrulha sofreu emboscada (-${pacLoss}% controle).`);
    toast(`❌ Retorno negativo na patrulha de ${c.planetName}!`);
  }

  c.activePatrol = null;

  if (c.pacification >= 100) {
    c.pacification = 100;
    c.undergroundResistance = 0;
    c.phase = 5;
    c.battleLog.unshift(`📊 ${c.planetName} 100% pacificado! Encaminhado para Fase 5: Avaliação Comercial.`);
    toast(`🎉 ${c.planetName} totalmente pacificado!`);
  }
}

function processPacificationPatrols(tNow = now()) {
  if (!state || !Array.isArray(state.campaigns)) return false;
  let changed = false;
  state.campaigns.forEach(c => {
    if (c.status === 'active' && c.phase === 4 && c.activePatrol && c.activePatrol.finish <= tNow) {
      const p = findPlanetDefById(c.planetId);
      resolvePacificationPatrol(c, p);
      changed = true;
    }
  });
  return changed;
}

/* ============================================================================
 * FASE 5: AVALIAÇÃO COMERCIAL E DESTINO DO PLANETA
 * ========================================================================== */
function calculatePlanetEvaluation(c) {
  const p = findPlanetDefById(c.planetId) || { value: 60000, metal: 5000, crystal: 4000, fuel: 3000 };
  const resourcesVal = Math.floor((p.metal * 1.2 + p.crystal * 2.0 + p.fuel * 1.5) * 0.65);
  const infraVal = Math.floor(p.value * 0.28 * ((c.infrastructureHealth || 70) / 100));
  const popVal = Math.floor(p.value * 0.22);
  const pacificationVal = Math.floor(p.value * 0.18 * ((c.pacification || 100) / 100));
  const facilitiesVal = Math.floor(p.value * 0.16 * ((c.infrastructureHealth || 70) / 100));
  const warDamage = Math.max(0, Math.floor(p.value * 0.25 * ((100 - (c.infrastructureHealth || 70)) / 100)));
  const total = Math.max(15000, resourcesVal + infraVal + popVal + pacificationVal + facilitiesVal - warDamage);
  return { resourcesVal, infraVal, popVal, pacificationVal, facilitiesVal, warDamage, total };
}

function finalizeCampaignDecision(campId, decision) {
  const c = state.campaigns.find(x => x.id === campId && x.status === 'active');
  const p = findPlanetDefById(c?.planetId);
  if (!c || !p || c.phase !== 5) return;

  const evalData = calculatePlanetEvaluation(c);
  releaseCampaignPersonnel(c, 0.90);
  c.status = 'completed';

  const gen = state.generals.find(g => g.id === c.generalId);
  if (gen) {
    gen.xp += 120;
    applyUnitLevelUps(gen);
  }

  const xpGain = Math.floor((140 + p.galaxy * 45) * (1 + (state.research?.armour_tech || 0) * 0.08));
  state.profile.xp += xpGain;
  state.profile.rep += 40 + p.galaxy * 12;
  if (c.includeCommander) state.profile.victories = (state.profile.victories || 0) + 1;
  levelCommander();
  dailyCount('victory');

  if (decision === 'sell') {
    state.resources.credits += evalData.total;
    if (!state.soldPlanets.includes(p.id)) state.soldPlanets.push(p.id);
    addReport(`💎 ${p.name} vendido ao Império por ${fmt(evalData.total)} Zeni Imperial após pacificação!`);
    toast(`${p.name} vendido por +${fmt(evalData.total)} Zeni Imperial!`);
  } else {
    const infraFactor = (c.infrastructureHealth || 75) / 100;
    state.resources.metal += Math.floor(p.metal * 0.5);
    state.resources.crystal += Math.floor(p.crystal * 0.5);
    state.resources.fuel += Math.floor(p.fuel * 0.5);
    if (!state.planets.some(x => x.planetId === p.id)) {
      const effFactor = Math.max(0.65, infraFactor);
      const baseProdObj = {
        metal: Math.max(20, Math.floor(p.metal * 0.065 * effFactor)),
        crystal: Math.max(10, Math.floor(p.crystal * 0.055 * effFactor)),
        fuel: Math.max(8, Math.floor(p.fuel * 0.055 * effFactor))
      };
      const colonyObj = typeof createColonyObject === 'function'
        ? createColonyObject(p, {
            coords: `[${p.universe || 1}:${p.galaxy || 1}:${p.slot || p.system || 4}]`, universe: p.universe || 1, galaxy: p.galaxy || 1, system: p.slot || p.system || 4, fields: p.fields || 180,
            value: evalData.total,
            conquered: now(),
            lastExtracted: 0,
            infraLevel: 1,
            mineMetal: 1,
            mineCrystal: 1,
            mineFuel: 1,
            baseProd: baseProdObj,
            production: { ...baseProdObj }
          })
        : {
            id: p.id,
            planetId: p.id,
            name: p.name,
            coords: `[${p.universe || 1}:${p.galaxy || 1}:${p.slot || p.system || 4}]`, universe: p.universe || 1, galaxy: p.galaxy || 1, system: p.slot || p.system || 4, fields: p.fields || 180,
            isHomeworld: false,
            unlockedMenus: ['dashboard', 'base', 'facilities', 'barracks'],
            value: evalData.total,
            conquered: now(),
            lastExtracted: 0,
            infraLevel: 1,
            mineMetal: 1,
            mineCrystal: 1,
            mineFuel: 1,
            baseProd: baseProdObj,
            production: { ...baseProdObj },
            buildings: { metal: 1, crystal: 1, fuel: 1, reactor: 1, barracks: 1 },
            barracks: { colony_militia: 0, colony_shock: 0, colony_hauler: 0 },
            barracksQueue: []
          };
      state.planets.push(colonyObj);
    }
    addReport(`◉ ${p.name} anexado como Colônia Imperial (Avaliação: ${fmt(evalData.total)} cr).`);
    toast(`${p.name} anexado ao Império!`);
  }

  save();
  render();
}

function processExpeditions() {
  if (!state) return;
  const t = now();
  state.expeditions.filter(e => e.status === 'Em andamento' && e.finish <= t).forEach(e => resolveReconMission(e));
}

function getCommanderLootRate() {
  const raceId = state?.profile?.race || state?.profile?.raceId || 'saiyan';
  const cmdLvl = Math.max(1, Number(state?.profile?.level) || 1);
  // Linhagem Imperial (Clã Freeza / Saiyajin) ou Comandante Nv.3+ pilham 75%; padrão 50%
  if (raceId === 'changeling' || raceId === 'saiyan' || cmdLvl >= 3) {
    return { rate: 0.75, label: '75% (Doutrina de Pilhagem Imperial)' };
  }
  return { rate: 0.50, label: '50% (Padrão de Saque)' };
}

function generatePlanetIntelSnapshot(p) {
  const diff = Math.max(100, Number(p?.difficulty) || 120);
  const scale = diff / 120;
  const bases = Math.max(2, Number(p?.bases) || 3);

  // Recursos atuais no planeta no momento da varredura (com leve flutuação ativa)
  const stockMult = 1.15 + Math.pow(scale, 0.25) * 0.25;
  const curMetal = Math.floor((Number(p.metal) || 1200) * stockMult);
  const curCrystal = Math.floor((Number(p.crystal) || 500) * stockMult);
  const curFuel = Math.floor((Number(p.fuel) || 350) * stockMult);

  // Combatentes & Defesas discriminados por classe com Ataque, Escudo e Integridade
  const troops = [
    {
      name: 'Soldados Nativos',
      count: Math.max(12, Math.round(24 * Math.pow(scale, 0.52))),
      atk: Math.round(16 * Math.pow(scale, 0.38)),
      shield: Math.round(6 * Math.pow(scale, 0.36)),
      integrity: Math.round(38 * Math.pow(scale, 0.40))
    },
    {
      name: 'Escudeiros Planetários',
      count: Math.max(6, Math.round(11 * Math.pow(scale, 0.50))),
      atk: Math.round(22 * Math.pow(scale, 0.40)),
      shield: Math.round(18 * Math.pow(scale, 0.42)),
      integrity: Math.round(58 * Math.pow(scale, 0.42))
    },
    {
      name: 'Atiradores de Plasma',
      count: Math.max(3, Math.round(6 * Math.pow(scale, 0.48))),
      atk: Math.round(48 * Math.pow(scale, 0.44)),
      shield: Math.round(14 * Math.pow(scale, 0.38)),
      integrity: Math.round(66 * Math.pow(scale, 0.44))
    },
    {
      name: 'Guardas de Elite',
      count: Math.max(1, Math.round(2 * Math.pow(scale, 0.45))),
      atk: Math.round(68 * Math.pow(scale, 0.46)),
      shield: Math.round(36 * Math.pow(scale, 0.44)),
      integrity: Math.round(125 * Math.pow(scale, 0.48))
    }
  ];

  const defenses = [
    {
      name: 'Baterias de Defesa',
      count: Math.max(3, bases * Math.max(1, Math.round(Math.pow(scale, 0.35)))),
      atk: Math.round(44 * Math.pow(scale, 0.44)),
      shield: Math.round(28 * Math.pow(scale, 0.42)),
      integrity: Math.round(95 * Math.pow(scale, 0.46))
    },
    {
      name: 'Cúpula de Escudo Local',
      count: 1,
      atk: Math.round(22 * Math.pow(scale, 0.40)),
      shield: Math.round(140 * Math.pow(scale, 0.52)),
      integrity: Math.round(220 * Math.pow(scale, 0.50))
    },
    {
      name: p.defenderName || 'Comandante Local',
      count: 1,
      atk: Math.round(75 * Math.pow(scale, 0.48)),
      shield: Math.round(55 * Math.pow(scale, 0.48)),
      integrity: Math.round(260 * Math.pow(scale, 0.52))
    }
  ];

  // Níveis de Recursos, Instalações e Pesquisas do planeta alvo
  const baseLvl = Math.max(1, Math.round(1 + Math.log2(Math.max(1, scale)) * 2.2));
  const resourceLevels = [
    { name: 'Sintetizador Katchin', level: baseLvl + 1 },
    { name: 'Fábrica Scouter', level: baseLvl },
    { name: 'Refinaria de Plasma', level: Math.max(1, baseLvl - 1) },
    { name: 'Reator de Energia', level: baseLvl + 1 }
  ];

  const facilityLevels = [
    { name: 'Fábrica de Autômatos', level: Math.max(1, baseLvl) },
    { name: 'Quartel Planetário', level: Math.max(1, Math.round(baseLvl * 0.9)) },
    { name: 'Central de Tecnologia', level: Math.max(1, Math.round(baseLvl * 0.85)) },
    { name: 'Complexos Defensivos', level: bases }
  ];

  const techBase = Math.max(1, Math.round(Math.log2(Math.max(1, scale)) * 1.8));
  const researchLevels = [
    { name: 'Tecnologia de Armas', level: techBase + 1 },
    { name: 'Tecnologia de Escudos', level: techBase },
    { name: 'Blindagem Reforçada', level: techBase + 1 },
    { name: 'Tecnologia de Espionagem', level: Math.max(1, techBase) }
  ];

  return {
    stock: { metal: curMetal, crystal: curCrystal, fuel: curFuel },
    troops,
    defenses,
    resourceLevels,
    facilityLevels,
    researchLevels
  };
}

function resolveReconMission(e) {
  const p = findPlanetDefById(e.planetId);
  e.status = 'Concluída';
  if (!p) return;

  const espLvl = Math.max(0, Number(state.research?.espionage_tech) || 0);
  const probes = Math.max(1, Number(e.spiesSent) || 1);
  const pLimits = getPlanetTroopLimits(p);
  const planetDefenseTech = Math.max(1, (Number(p.galaxy) || 1) + Math.floor(pLimits.sectors / 2));
  // Fórmula estilo OGame respeitando área/setores do planeta e diferença de espionagem:
  const espDiff = espLvl - planetDefenseTech;
  const effectiveIntelScore = espDiff + Math.floor(Math.sqrt(probes) * 1.6);
  const intelDepth = effectiveIntelScore >= 3 ? 4 : effectiveIntelScore >= 1 ? 3 : effectiveIntelScore >= -1 ? 2 : 1;
  // Quando 100% dos dados do oponente (Nv.4/4) são obtidos, há apenas 5% de probabilidade de exibir badges de orientação estratégica
  const showStrategyGuidance = intelDepth >= 4 && (Math.random() < 0.05);
  const docObj = getPlanetDefenseDoctrine(p, Boolean(state.planetBribes?.[p.id]));
  const quality = intelDepth >= 4 ? 'detailed' : intelDepth >= 2 ? 'incomplete' : 'compromised';
  const counterChance = Math.max(5, 32 - espLvl * 4 - probes * 3);
  const spiesLost = Math.random() * 100 < counterChance ? Math.min(probes, 1) : 0;
  const returned = Math.max(0, probes - spiesLost);
  state.barracks.spy = (state.barracks.spy || 0) + returned;

  const snap = generatePlanetIntelSnapshot(p);
  const lootInfo = getCommanderLootRate();
  const lootable = {
    metal: Math.floor(snap.stock.metal * lootInfo.rate),
    crystal: Math.floor(snap.stock.crystal * lootInfo.rate),
    fuel: Math.floor(snap.stock.fuel * lootInfo.rate)
  };
  const totalLootable = lootable.metal + lootable.crystal + lootable.fuel;
  const suggestedTroops = Math.max(5, Math.ceil(totalLootable / 60));

  const prevReport = state.intelReports?.[p.id] ? {
    intelDepth: state.intelReports[p.id].intelDepth || 1,
    estimatedPower: state.intelReports[p.id].estimatedPower || 0,
    stock: state.intelReports[p.id].stock ? { ...state.intelReports[p.id].stock } : null,
    updatedAt: state.intelReports[p.id].updatedAt || 0
  } : null;

  state.intelReports[p.id] = {
    prevSnapshot: prevReport,
    stale: false,
    staleReason: '',
    espionageTechAtScan: espLvl,
    planetId: p.id,
    planetName: p.name,
    coords: `[${p.galaxy || 1}:${p.system || 1}:4]`,
    quality,
    intelDepth,
    showStrategyGuidance,
    doctrineId: docObj.id,
    doctrineName: intelDepth >= 4 ? docObj.name : 'Doutrina oculta (requer 100% dos dados)',
    doctrineIcon: docObj.icon,
    recommendedStrategyId: showStrategyGuidance ? docObj.weakTo : null,
    avoidStrategyId: showStrategyGuidance ? docObj.strongAgainst : null,
    probesSent: probes,
    spiesLost,
    counterChance,
    population: p.population,
    estimatedPower: (() => {
      const rosterPower = [...(snap.troops || []), ...(snap.defenses || [])].reduce((sum, u) => {
        const cnt = Math.max(0, Number(u?.count) || 0);
        const atk = Math.max(0, Number(u?.atk) || 0);
        const shd = Math.max(0, Number(u?.shield) || 0);
        const hp = Math.max(0, Number(u?.integrity) || 0);
        return sum + cnt * (atk + shd * 0.5 + hp * 0.25);
      }, 0);
      return Math.max(Math.floor(Number(p.difficulty) || 120), Math.round(rosterPower));
    })(),
    defenderName: intelDepth >= 2 ? p.defenderName : 'Identidade oculta (eleve Espionagem)',
    bases: p.bases,
    stock: snap.stock,
    lootRate: lootInfo.rate,
    lootRateLabel: lootInfo.label,
    lootable,
    suggestedTroops,
    resources: `⛏ ${fmt(snap.stock.metal)} · ⚡ ${fmt(snap.stock.crystal)} · ♨ ${fmt(snap.stock.fuel)}`,
    troops: intelDepth >= 2 ? snap.troops : null,
    defenses: intelDepth >= 2 ? snap.defenses : null,
    resourceLevels: intelDepth >= 3 ? snap.resourceLevels : null,
    facilityLevels: intelDepth >= 3 ? snap.facilityLevels : null,
    researchLevels: intelDepth >= 4 ? snap.researchLevels : null,
    updatedAt: now()
  };

  addReport(`🛰️ Relatório de Espionagem de ${p.name}: Nível de Varredura ${intelDepth}/4 (${returned}/${probes} sondas retornaram).`);
  toast(`🛰️ Relatório de Espionagem de ${p.name} concluído (Nível ${intelDepth}/4)!`);
  save();
}

function extractPlanet(id) {
  const p = state.planets.find(x => x.planetId === id);
  if (!p) return;
  const st = getPlanetExtractStatus(p);
  if (!st.ready) { toast(`Aguarde ${formatRemainingTime(st.remainingMs)}.`); return; }
  const prod = getPlanetHourlyProduction(p);
  state.resources.metal += Math.floor(prod.metal * 8);
  state.resources.crystal += Math.floor(prod.crystal * 8);
  state.resources.fuel += Math.floor(prod.fuel * 8);
  p.lastExtracted = now();
  addReport(`Imposto imperial coletado em ${p.name}.`);
  save();
  render();
  toast('Imposto coletado com sucesso!');
}

function sellPlanet(id) {
  const idx = state.planets.findIndex(x => x.planetId === id);
  if (idx < 0) return;
  const p = state.planets[idx];
  const colPts = typeof getColonyScore === 'function' ? getColonyScore(p) : 0;
  const sellVal = typeof getPlanetSellValue === 'function' ? getPlanetSellValue(p) : (Number(p.value) || 0);
  if (!confirm(`Vender ${p.name} por ${fmt(sellVal)} Zeni Imperial?\n(Base: ${fmt(p.value)} + ${fmt(colPts)} pts da colônia · Você perderá ${fmt(colPts)} pontos no Ranking)`)) return;
  state.resources.credits += sellVal;
  state.profile.rep += 50;
  if (!state.soldPlanets.includes(id)) state.soldPlanets.push(id);
  if (window.activeWorldId === id) window.activeWorldId = 'home';
  if (window.selectedColonyId === id) window.selectedColonyId = null;
  state.planets.splice(idx, 1);
  addReport(`${p.name} vendido ao Império por ${fmt(sellVal)} Zeni Imperial (-${fmt(colPts)} pts no Ranking).`);
  save();
  render();
  toast(`${p.name} vendido (+${fmt(sellVal)} Zeni | -${fmt(colPts)} pts)`);
}

function resourceName(k) {
  return ({ metal: 'ligas metálicas', crystal: 'circuitos elétricos', fuel: 'combustível', credits: 'Zeni Imperial' })[k] || k;
}

function getEffectiveLabLevel() {
  const baseLab = Math.max(0, Number(state?.buildings?.tech_lab) || 0);
  const netLvl = Math.max(0, Number(state?.research?.intergalactic_network) || 0);
  if (netLvl <= 0 || !Array.isArray(state?.planets)) return baseLab;
  const colonyLabs = state.planets
    .map(p => Math.max(0, Number(p.infraLevel) || 0))
    .sort((a, b) => b - a)
    .slice(0, netLvl)
    .reduce((a, b) => a + b, 0);
  return baseLab + colonyLabs;
}

function getResearchBuildSeconds(d, level) {
  const cost = researchCost(d, level);
  const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  if (cost.energy) return Math.max(1, Math.round(15 / uSpeed));
  const labLvl = Math.max(1, getEffectiveLabLevel());
  const rawHours = ((cost.metal || 0) + (cost.crystal || 0)) / (150 * (1 + labLvl));
  const sec = Math.max(1, Math.round((rawHours * 3600 * 0.15) / uSpeed));
  return sec;
}

function getResearchBuildSeconds(d, level) {
  const cost = researchCost(d, level);
  const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  if (cost.energy) return Math.max(1, Math.round(15 / uSpeed));
  const labLvl = Math.max(1, getEffectiveLabLevel());
  const rawHours = ((cost.metal || 0) + (cost.crystal || 0)) / (150 * (1 + labLvl));
  const sec = Math.max(1, Math.round((rawHours * 3600 * 0.15) / uSpeed));
  return sec;
}

function checkResearchRequirements(d) {
  const labLvl = Math.max(0, Number(state?.buildings?.tech_lab) || 0);
  const missing = [];
  if (d.reqPlanet) {
    const hasPlanet = Array.isArray(state?.planets) && state.planets.some(p => p.planetId === d.reqPlanet || p.id === d.reqPlanet);
    if (!hasPlanet) {
      missing.push(`Dominar ${d.reqPlanetName || d.reqPlanet}`);
    }
  }
  if (d.reqLab && labLvl < d.reqLab) {
    missing.push(`Central de Tecnologia Nv.${d.reqLab}`);
  }
  if (d.reqTech) {
    Object.entries(d.reqTech).forEach(([tid, reqLvl]) => {
      const cur = state?.research?.[tid] || 0;
      if (cur < reqLvl) {
        const tDef = researchDefs.find(x => x.id === tid);
        missing.push(`${tDef ? tDef.name : tid} Nv.${reqLvl}`);
      }
    });
  }
  return { met: missing.length === 0, missing };
}

function researchCost(d, level) {
  const lvl = Math.max(0, Math.floor(Number(level) || 0));
  const factor = Number(d.factor) || 2.0;
  const out = {};
  if (d.baseMetal) out.metal = Math.floor(d.baseMetal * Math.pow(factor, lvl));
  if (d.baseCrystal) out.crystal = Math.floor(d.baseCrystal * Math.pow(factor, lvl));
  if (d.baseFuel) out.fuel = Math.floor(d.baseFuel * Math.pow(factor, lvl));
  if (d.baseEnergy) out.energy = Math.floor(d.baseEnergy * Math.pow(factor, lvl));
  return out;
}

function canPayResearch(cost) {
  if (cost.energy) {
    const en = getEmpireEnergyStats(state.buildings, state.resources, state.research);
    return en.energyProd >= cost.energy;
  }
  return canPay(cost);
}

function formatResearchCostHtml(cost) {
  if (cost.energy) {
    const en = getEmpireEnergyStats(state.buildings, state.resources, state.research);
    const ok = en.energyProd >= cost.energy;
    return `<span class="${ok ? 'c-green' : 'c-red'}">🔋 ${fmt(cost.energy)} Energia Total (Atual: ${fmt(en.energyProd)})</span>`;
  }
  return formatCostHtml(cost);
}

function upgradeResearch(id) {
  const d = researchDefs.find(x => x.id === id);
  const l = state.research[id] || 0;
  if (!d || l >= d.max) return;
  if (state.researchQueue) {
    toast('Já existe uma pesquisa em andamento na Central de Tecnologia.');
    return;
  }
  const req = checkResearchRequirements(d);
  if (!req.met) {
    toast(`Pré-requisitos pendentes: ${req.missing.join(', ')}.`);
    return;
  }
  const cost = researchCost(d, l);
  tick();
  if (!canPayResearch(cost)) {
    toast(cost.energy ? 'Produção total de Energia insuficiente.' : 'Recursos insuficientes para esta pesquisa.');
    return;
  }
  if (!cost.energy) pay(cost);
  const durSec = getResearchBuildSeconds(d, l);
  state.researchQueue = {
    techId: id,
    name: d.name,
    targetLevel: l + 1,
    start: now(),
    finish: now() + durSec * 1000,
    duration: durSec * 1000
  };
  addReport(`🔬 Pesquisa iniciada: ${d.name} → Nv.${l + 1} (${formatDurationSeconds(durSec)}).`);
  save();
  render();
  toast(`🔬 Pesquisando ${d.name} Nv.${l + 1} (${formatDurationSeconds(durSec)})!`);
}

function cancelResearchQueue() {
  if (!state.researchQueue) return;
  const rq = state.researchQueue;
  const d = researchDefs.find(x => x.id === rq.techId);
  if (d) {
    const refund = researchCost(d, rq.targetLevel - 1);
    if (!refund.energy) {
      Object.entries(refund).forEach(([k, v]) => {
        state.resources[k] = (state.resources[k] || 0) + Math.floor(v * 0.8);
      });
    }
  }
  state.researchQueue = null;
  addReport(`Pesquisa cancelada: ${rq.name} Nv.${rq.targetLevel}.`);
  save();
  render();
  toast('Pesquisa cancelada (80% dos recursos devolvidos).');
}

function dailyCount(type) {
  if (!state.daily || state.daily.date !== dayKey()) state.daily = { date: dayKey(), counts: { recruit: 0, victory: 0, upgrade: 0 }, claimed: [] };
  state.daily.counts[type] = (state.daily.counts[type] || 0) + 1;
}

function isDirectiveMissionCompleted(missionId) {
  const b = state?.buildings || {};
  const r = state?.research || {};
  const p = state?.profile || {};
  const totalTroops = Object.values(state?.barracks || {}).reduce((a, v) => a + (Number(v) || 0), 0);
  const reconCount = (state?.expeditions || []).filter(e => e.type === 'recon').length + Object.keys(state?.intelReports || {}).length;
  const maxTech = Object.values(r).reduce((a, v) => Math.max(a, Number(v) || 0), 0);
  const storageLvl = Math.max(Number(b.metal_storage) || 0, Number(b.crystal_storage) || 0, Number(b.fuel_storage) || 0);
  const domeLvl = Math.max(Number(b.imperial_dome) || 0, Number(b.iron_dome) || 0);

  switch (missionId) {
    case 'd1_m1': return true;
    case 'd1_m2': return (Number(b.metal) || 0) >= 2;
    case 'd1_m3': return (Number(b.crystal) || 0) >= 2;
    case 'd2_m1': return (Number(b.reactor) || 0) >= 2;
    case 'd2_m2': return (Number(b.fuel) || 0) >= 2;
    case 'd2_m3': return storageLvl >= 1;
    case 'd3_m1': return (Number(b.robotics) || 0) >= 2;
    case 'd3_m2': return (Number(b.tech_lab) || 0) >= 1;
    case 'd3_m3': return maxTech >= 1;
    case 'd4_m1': return (Number(b.barracks) || 0) >= 1;
    case 'd4_m2': return totalTroops >= 1;
    case 'd5_m1': return (state?.generals || []).some(g => g.role === 'right_hand') || (state?.generals?.length || 0) >= 1;
    case 'd5_m2': return reconCount >= 1;
    case 'd5_m3': return totalTroops >= 15;
    case 'd6_m1': return (state?.planets?.length || 0) >= 1;
    case 'd7_m1': return domeLvl >= 1;
    case 'd8_m1': return (Number(p.level) || 1) >= 2 || (state?.planets?.length || 0) >= 2;
    default: return false;
  }
}

function setDirectiveTab(numeral) {
  state.directivesState = state.directivesState || { tab: 'I', claimed: [], hidden: [], expanded: {} };
  state.directivesState.tab = numeral;
  save();
  render();
}

function toggleDirectiveExpand(missionId) {
  state.directivesState = state.directivesState || { tab: 'I', claimed: [], hidden: [], expanded: {} };
  const cur = state.directivesState.expanded[missionId];
  state.directivesState.expanded[missionId] = cur === false ? true : false;
  save();
  render();
}

function hideDirectiveMission(missionId) {
  state.directivesState = state.directivesState || { tab: 'I', claimed: [], hidden: [], expanded: {} };
  if (!state.directivesState.hidden.includes(missionId)) {
    state.directivesState.hidden.push(missionId);
  }
  save();
  render();
  toast('Missão ocultada.');
}

function restoreHiddenDirectives() {
  state.directivesState = state.directivesState || { tab: 'I', claimed: [], hidden: [], expanded: {} };
  state.directivesState.hidden = [];
  save();
  render();
  toast('Missões ocultas exibidas novamente.');
}

function claimOgameDirective(missionId) {
  state.directivesState = state.directivesState || { tab: 'I', claimed: [], hidden: [], expanded: {} };
  if (state.directivesState.claimed.includes(missionId)) return;
  if (!isDirectiveMissionCompleted(missionId)) {
    toast('Complete os objetivos da missão antes de coletar.');
    return;
  }
  let found = null;
  for (const d of ogameDirectivesDefs) {
    const m = d.missions.find(x => x.id === missionId);
    if (m) { found = m; break; }
  }
  if (!found) return;
  tick();
  Object.entries(found.reward || {}).forEach(([k, v]) => {
    if (k === 'troops' && v && typeof v === 'object') {
      state.barracks = state.barracks || {};
      Object.entries(v).forEach(([unitId, qty]) => {
        state.barracks[unitId] = (Number(state.barracks[unitId]) || 0) + (Number(qty) || 0);
      });
    } else {
      state.resources[k] = (state.resources[k] || 0) + (Number(v) || 0);
    }
  });
  state.directivesState.claimed.push(missionId);
  addReport(`🏆 Diretiva coletada: ${found.header} (${found.rewardLabel}).`);
  save();
  render();
  toast(`🏆 Recompensa coletada: ${found.rewardLabel}!`);
}


function addReport(t) {
  state.reports.unshift(new Date().toLocaleString('pt-BR') + ' — ' + t);
  state.reports = state.reports.slice(0, 30);
}

function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2600);
}

function bindDynamic() {}

const TRADER_ZENI_COST = 500;
const TRADER_RATES = {
  metal: 3,    // 3 Metal = 2 Cristal = 1 Plasma
  crystal: 2,
  fuel: 1
};

function getTraderOtherResources(sellRes) {
  if (sellRes === 'metal') return ['crystal', 'fuel'];
  if (sellRes === 'crystal') return ['metal', 'fuel'];
  if (sellRes === 'fuel') return ['metal', 'crystal'];
  return [];
}

function selectTraderSellResource(resKey) {
  if (!['metal', 'crystal', 'fuel'].includes(resKey)) return;
  state.traderState = state.traderState || { sellResource: null, getA: 0, getB: 0 };
  if (state.traderState.sellResource !== resKey) {
    state.traderState.sellResource = resKey;
    state.traderState.getA = 0;
    state.traderState.getB = 0;
  }
  save();
  render();
}

function computeTraderSellCost(sellRes, amountA, amountB) {
  const others = getTraderOtherResources(sellRes);
  if (others.length !== 2) return 0;
  const [resA, resB] = others;
  const sellWeight = TRADER_RATES[sellRes];
  const costA = (Math.max(0, Number(amountA) || 0) * sellWeight) / TRADER_RATES[resA];
  const costB = (Math.max(0, Number(amountB) || 0) * sellWeight) / TRADER_RATES[resB];
  return Math.ceil(costA + costB);
}

function updateTraderAmount(slot, rawVal) {
  state.traderState = state.traderState || { sellResource: null, getA: 0, getB: 0 };
  const val = Math.max(0, Math.floor(Number(rawVal) || 0));
  if (slot === 'A') state.traderState.getA = val;
  if (slot === 'B') state.traderState.getB = val;
  const sellRes = state.traderState.sellResource;
  const costEl = document.getElementById('ogx-trader-cost-val');
  const btnEl = document.getElementById('ogx-trader-submit-btn');
  if (sellRes && costEl) {
    const sellCost = computeTraderSellCost(sellRes, state.traderState.getA, state.traderState.getB);
    const hasRes = (state.resources?.[sellRes] || 0) >= sellCost && sellCost > 0;
    const hasZeni = (state.resources?.credits || 0) >= TRADER_ZENI_COST;
    costEl.textContent = fmt(sellCost);
    costEl.className = (state.resources?.[sellRes] || 0) >= sellCost ? 'c-gold' : 'c-red';
    if (btnEl) btnEl.disabled = !(hasRes && hasZeni);
  }
}

function setTraderMax(slot) {
  state.traderState = state.traderState || { sellResource: null, getA: 0, getB: 0 };
  const sellRes = state.traderState.sellResource;
  if (!sellRes) return;
  tick();
  const others = getTraderOtherResources(sellRes);
  const [resA, resB] = others;
  const availSell = Math.floor(state.resources?.[sellRes] || 0);
  const sellWeight = TRADER_RATES[sellRes];

  if (slot === 'A') {
    const usedForB = Math.ceil((state.traderState.getB * sellWeight) / TRADER_RATES[resB]);
    const remSell = Math.max(0, availSell - usedForB);
    const maxA = Math.floor((remSell * TRADER_RATES[resA]) / sellWeight);
    state.traderState.getA = Math.max(0, maxA);
  } else {
    const usedForA = Math.ceil((state.traderState.getA * sellWeight) / TRADER_RATES[resA]);
    const remSell = Math.max(0, availSell - usedForA);
    const maxB = Math.floor((remSell * TRADER_RATES[resB]) / sellWeight);
    state.traderState.getB = Math.max(0, maxB);
  }
  save();
  render();
}

function executeResourceTrade() {
  state.traderState = state.traderState || { sellResource: null, getA: 0, getB: 0 };
  const sellRes = state.traderState.sellResource;
  if (!sellRes) {
    toast('Selecione primeiro qual recurso deseja vender.');
    return;
  }
  tick();
  const amtA = Math.max(0, Math.floor(Number(state.traderState.getA) || 0));
  const amtB = Math.max(0, Math.floor(Number(state.traderState.getB) || 0));
  if (amtA <= 0 && amtB <= 0) {
    toast('Informe a quantidade que deseja receber.');
    return;
  }
  const sellCost = computeTraderSellCost(sellRes, amtA, amtB);
  if ((state.resources?.[sellRes] || 0) < sellCost) {
    toast(`Quantidade insuficiente de ${resourceName(sellRes)} para esta troca.`);
    return;
  }
  if ((state.resources?.credits || 0) < TRADER_ZENI_COST) {
    toast(`São necessários ${fmt(TRADER_ZENI_COST)} Zeni Imperial para acionar o Mercador.`);
    return;
  }

  const [resA, resB] = getTraderOtherResources(sellRes);
  state.resources[sellRes] -= sellCost;
  state.resources.credits -= TRADER_ZENI_COST;
  state.resources[resA] = (state.resources[resA] || 0) + amtA;
  state.resources[resB] = (state.resources[resB] || 0) + amtB;

  const gainedParts = [];
  if (amtA > 0) gainedParts.push(`${fmt(amtA)} ${resourceName(resA)}`);
  if (amtB > 0) gainedParts.push(`${fmt(amtB)} ${resourceName(resB)}`);
  addReport(`💱 Mercador de Recursos: trocou ${fmt(sellCost)} ${resourceName(sellRes)} por ${gainedParts.join(' e ')} (-${fmt(TRADER_ZENI_COST)} Zeni Imperial).`);

  state.traderState.getA = 0;
  state.traderState.getB = 0;
  save();
  render();
  toast(`Troca concluída! Recebeu ${gainedParts.join(' e ')}.`);
}

function sellResource(resKey, amount) {
  const info = marketPrices[resKey];
  const qty = Math.max(1, Math.floor(Number(amount) || 0));
  if (!info) return;
  if ((state.resources[resKey] || 0) < qty) { toast('Estoque insuficiente.'); return; }
  const totalGain = Math.floor(qty * info.sell);
  state.resources[resKey] -= qty;
  state.resources.credits = (state.resources.credits || 0) + totalGain;
  addReport(`Mercado: vendeu ${fmt(qty)} ${info.name} por ${fmt(totalGain)} Zeni Imperial.`);
  save();
  render();
  toast(`Vendeu ${fmt(qty)} ${info.name}!`);
}

function upgradePlanetInfra(planetId) {
  const p = state.planets.find(x => x.planetId === planetId);
  if (!p) return;
  const cost = getPlanetUpgradeCost(p);
  tick();
  if (!canPay(cost)) { toast('Recursos insuficientes.'); return; }
  pay(cost);
  p.infraLevel = getPlanetInfraLevel(p) + 1;
  p.value = Math.floor((Number(p.value) || 6500) * 1.10);
  dailyCount('upgrade');
  addReport(`Colônia em ${p.name} elevada ao Nv.${p.infraLevel} (+14% produção · +10% valor patrimonial).`);
  save();
  render();
}


function upgradeColonyResourceBuildingQuick(planetId, buildingId) {
  const p = state.planets.find(x => x.planetId === planetId);
  if (!p) return;
  const col = typeof createColonyObject === 'function' ? createColonyObject(p) : p;
  const def = (typeof resourceBuildingDefs !== 'undefined' ? resourceBuildingDefs : []).find(d => d.id === buildingId);
  if (!def) return;
  const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage']);
  const curLvl = col.buildings[buildingId] ?? (zeroStartIds.has(buildingId) ? 0 : 1);
  const cost = buildingCost(def, curLvl);
  tick();
  if (!canPayWorld(cost, col.resources)) {
    toast(`Recursos insuficientes em ${col.name} para evoluir ${def.name}.`);
    return;
  }
  payWorld(cost, col.resources);
  const nextLvl = curLvl + 1;
  col.buildings[buildingId] = nextLvl;
  if (buildingId === 'metal') col.mineMetal = nextLvl;
  if (buildingId === 'crystal') col.mineCrystal = nextLvl;
  if (buildingId === 'fuel') col.mineFuel = nextLvl;
  dailyCount('upgrade');
  addReport(`⛏️ ${def.name} em ${col.name} evoluído para Nv.${nextLvl}.`);
  save();
  render();
  toast(`${col.name}: ${def.name} Nv.${nextLvl}!`);
}

function upgradePlanetMine(planetId, kind) {
  if (!['metal', 'crystal', 'fuel'].includes(kind)) return;
  const p = state.planets.find(x => x.planetId === planetId);
  if (!p) return;
  const cost = getPlanetMineUpgradeCost(p, kind);
  tick();
  if (!canPay(cost)) { toast('Recursos insuficientes.'); return; }
  pay(cost);
  const mines = getPlanetMineLevels(p);
  const nextLvl = mines[kind] + 1;
  if (kind === 'metal') p.mineMetal = nextLvl;
  if (kind === 'crystal') p.mineCrystal = nextLvl;
  if (kind === 'fuel') p.mineFuel = nextLvl;
  p.value = Math.floor((Number(p.value) || 6500) * 1.05);
  const labelMap = { metal: 'Mina de Metal', crystal: 'Mina de Cristal', fuel: 'Extrator de Plasma' };
  dailyCount('upgrade');
  addReport(`${labelMap[kind]} em ${p.name} elevada ao Nv.${nextLvl}.`);
  save();
  render();
}


function getColonyUnitDef(unitId) {
  return (typeof allColonyBarracksDefs !== 'undefined' ? allColonyBarracksDefs : []).find(d => d.id === unitId) || null;
}

function getColonyBarracksCapacity(col) {
  const bLvl = Math.max(1, Number(col?.buildings?.barracks) || 1);
  return 120 + bLvl * 80;
}

function getColonyTotalUnits(col) {
  const b = col?.barracks || {};
  return Object.values(b).reduce((acc, v) => acc + (Number(v) || 0), 0);
}

function getColonyQueuedUnits(col) {
  const q = Array.isArray(col?.barracksQueue) ? col.barracksQueue : [];
  return q.reduce((acc, item) => acc + (Number(item.qty) || 0), 0);
}

function processColonyBarracksQueues(tNow = now()) {
  if (!state || !Array.isArray(state.planets)) return;
  state.planets.forEach(col => {
    if (!Array.isArray(col.barracksQueue) || !col.barracksQueue.length) return;
    col.barracks = col.barracks || {};
    let changed = false;
    while (col.barracksQueue.length) {
      const head = col.barracksQueue[0];
      if ((head.finish || 0) <= tNow) {
        const finished = col.barracksQueue.shift();
        col.barracks[finished.unitId] = (col.barracks[finished.unitId] || 0) + (finished.qty || 0);
        changed = true;
      } else {
        break;
      }
    }
    if (changed && col.barracksQueue.length) {
      const next = col.barracksQueue[0];
      const dur = Math.max(1000, next.duration || 1000);
      if (next.start > tNow) {
        next.start = tNow;
        next.finish = tNow + dur;
      }
    }
  });
}

function recruitColonyUnit(unitId, qtyOverride = null) {
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  if (!col) {
    toast('Selecione um mundo conquistado para recrutar tropas locais.');
    return;
  }
  const def = getColonyUnitDef(unitId);
  if (!def) return;

  col.barracks = col.barracks || {};
  col.barracksQueue = Array.isArray(col.barracksQueue) ? col.barracksQueue : [];
  if (col.barracksQueue.length >= 4) {
    toast(`Fila do Quartel de ${col.name} cheia (máx. 4 lotes).`);
    return;
  }

  const inputEl = document.getElementById('qty_' + unitId);
  const rawQty = qtyOverride !== null ? qtyOverride : (inputEl ? Number(inputEl.value) : 1);
  const qty = Math.max(1, Math.floor(rawQty || 1));

  const cap = getColonyBarracksCapacity(col);
  const freeSlots = Math.max(0, cap - getColonyTotalUnits(col) - getColonyQueuedUnits(col));
  if (qty > freeSlots) {
    toast(`Vagas insuficientes no Quartel de ${col.name} (${freeSlots} livres).`);
    return;
  }

  const unitCost = {
    metal: (def.cost?.metal || 0) * qty,
    crystal: (def.cost?.crystal || 0) * qty,
    fuel: (def.cost?.fuel || 0) * qty
  };

  const colRes = getActiveWorldResources();
  if (!canPayWorld(unitCost, colRes)) {
    toast(`Recursos insuficientes em ${col.name} para este recrutamento.`);
    return;
  }

  payWorld(unitCost, colRes);
  const sp = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
  const bLvl = Math.max(1, Number(col.buildings?.barracks) || 1);
  const durMs = Math.max(1000, Math.round(((8 + qty * 2.5) * 1000) / (1 + (bLvl - 1) * 0.15) / sp));
  const tNow = now();
  const prevFinish = col.barracksQueue.length ? (col.barracksQueue[col.barracksQueue.length - 1].finish || tNow) : tNow;
  const startMs = Math.max(tNow, prevFinish);

  col.barracksQueue.push({
    id: Date.now() + Math.floor(Math.random() * 1000),
    unitId: def.id,
    name: def.name,
    qty,
    start: startMs,
    duration: durMs,
    finish: startMs + durMs
  });

  save();
  render();
  toast(`⚔️ +${fmt(qty)} ${def.name} adicionado à fila de ${col.name}.`);
}


function processColonyBuildQueues(tNow = now()) {
  if (!state || !Array.isArray(state.planets)) return false;
  let anyChanged = false;
  state.planets.forEach(col => {
    if (!Array.isArray(col.buildQueue) || !col.buildQueue.length) return;
    col.buildings = col.buildings || { metal: 1, crystal: 1, fuel: 1, reactor: 1, barracks: 1 };
    while (col.buildQueue.length && col.buildQueue[0].finish <= tNow) {
      const item = col.buildQueue.shift();
      const d = buildingDefs.find(x => x.id === item.buildingId);
      col.buildings[item.buildingId] = Math.max(0, Number(col.buildings[item.buildingId]) || 0) + 1;
      col.mineMetal = col.buildings.metal || 1;
      col.mineCrystal = col.buildings.crystal || 1;
      col.mineFuel = col.buildings.fuel || 1;
      const newLvl = col.buildings[item.buildingId];
      addReport(`🏗️ [${col.name}] ${d ? d.name : item.buildingId} concluída! Elevada ao nível ${newLvl}.`);
      toast(`🏗️ [${col.name}] ${d ? d.name : 'Construção'} Nv.${newLvl} concluída!`);
      anyChanged = true;
    }
    if (col.buildQueue.length && col.buildQueue[0].start > tNow) {
      const cur = col.buildQueue[0];
      const dur = cur.duration || 10000;
      cur.start = tNow;
      cur.finish = tNow + dur;
      anyChanged = true;
    }
  });
  return anyChanged;
}

const SUPREME_DBZ_TRAINING_DEFS = [
  {
    id: 'atk',
    icon: '⚔',
    name: 'Força Física & Impacto',
    dbzTheme: 'Treino de Gravidade Aumentada (10G → 100G)',
    statLabel: 'Ataque',
    gainPerRank: 8,
    baseCost: 40,
    growth: 1.24,
    desc: 'Amplia permanentemente o poder bruto dos golpes corpo a corpo e rajadas físicas.'
  },
  {
    id: 'def',
    icon: '🛡',
    name: 'Guarda & Bloqueio de Aura',
    dbzTheme: 'Defesa Contra Rajadas de Ki Contínuas',
    statLabel: 'Defesa',
    gainPerRank: 7,
    baseCost: 40,
    growth: 1.24,
    desc: 'Endurece a resistência corporal e reduz o dano absorvido em duelos e invasões.'
  },
  {
    id: 'hp',
    icon: '❤',
    name: 'Vitalidade & Regeneração Z',
    dbzTheme: 'Imersão na Câmara Médica Imperial',
    statLabel: 'Vida Máxima',
    gainPerRank: 35,
    baseCost: 35,
    growth: 1.22,
    desc: 'Aumenta a vitalidade máxima e restaura instantaneamente os pontos de vida.'
  },
  {
    id: 'spd',
    icon: '⚡',
    name: 'Agilidade & Zanzoken',
    dbzTheme: 'Esquiva Supersônica com Pesos de Treino',
    statLabel: 'Velocidade',
    gainPerRank: 5,
    baseCost: 45,
    growth: 1.25,
    desc: 'Aumenta a iniciativa em combate e a velocidade de deslocamento tático.'
  },
  {
    id: 'acc',
    icon: '◉',
    name: 'Reflexo & Leitura de Ki',
    dbzTheme: 'Combate Vendado por Sensor de Ki',
    statLabel: 'Precisão',
    gainPerRank: 2,
    baseCost: 50,
    growth: 1.28,
    desc: 'Aprimora a taxa de acerto crítico e garante golpes precisos contra alvos velozes.'
  },
  {
    id: 'ki',
    icon: '✧',
    name: 'Controle de Ki & Aura Suprema',
    dbzTheme: 'Concentração de Energia Vital & Explosão de Aura',
    statLabel: 'Ki Supremo',
    gainPerRank: 9,
    baseCost: 45,
    growth: 1.25,
    desc: 'Eleva a reserva de Ki Supremo, potencializando técnicas especiais e Poder de Luta.'
  }
];

function ensureSupremeTrainRanks() {
  if (!state || !state.profile) return { atk: 0, def: 0, hp: 0, spd: 0, acc: 0, ki: 0 };
  if (!state.profile.trainRanks || typeof state.profile.trainRanks !== 'object') {
    state.profile.trainRanks = { atk: 0, def: 0, hp: 0, spd: 0, acc: 0, ki: 0 };
  }
  ['atk', 'def', 'hp', 'spd', 'acc', 'ki'].forEach(k => {
    state.profile.trainRanks[k] = Math.max(0, Math.floor(Number(state.profile.trainRanks[k]) || 0));
  });
  return state.profile.trainRanks;
}

function getSupremeStatTrainCost(statId) {
  const def = SUPREME_DBZ_TRAINING_DEFS.find(x => x.id === statId);
  if (!def) return 999999;
  const ranks = ensureSupremeTrainRanks();
  const curRank = ranks[statId] || 0;
  const barracksLvl = Math.max(1, Number(state?.buildings?.barracks) || 1);
  // Desconto de até 25% conforme nível do Quartel Imperial
  const discount = Math.max(0.75, 1 - (barracksLvl - 1) * 0.02);
  return Math.max(25, Math.round(def.baseCost * Math.pow(def.growth, curRank) * discount));
}

function trainSupremeAttribute(statId) {
  const p = state?.profile;
  if (!p) return;
  if (p.status !== 'Disponível') {
    toast('⚠️ O Líder Supremo está em operação no momento.');
    return;
  }
  const def = SUPREME_DBZ_TRAINING_DEFS.find(x => x.id === statId);
  if (!def) return;

  const ranks = ensureSupremeTrainRanks();
  const cost = getSupremeStatTrainCost(statId);
  if ((state.resources?.credits || 0) < cost) {
    toast(`⚠️ Zeni Imperial insuficiente (${fmt(cost)} necessários).`);
    return;
  }

  state.resources.credits -= cost;
  ranks[statId] = (ranks[statId] || 0) + 1;

  let gainText = '';
  if (statId === 'atk') {
    p.atk = (Number(p.atk) || 100) + def.gainPerRank;
    gainText = `+${def.gainPerRank} Ataque`;
  } else if (statId === 'def') {
    p.def = (Number(p.def) || 100) + def.gainPerRank;
    gainText = `+${def.gainPerRank} Defesa`;
  } else if (statId === 'hp') {
    p.maxHp = (Number(p.maxHp) || 450) + def.gainPerRank;
    p.hp = Math.min(p.maxHp, (Number(p.hp) || p.maxHp) + def.gainPerRank);
    gainText = `+${def.gainPerRank} Vida Máx.`;
  } else if (statId === 'spd') {
    p.spd = (Number(p.spd) || 95) + def.gainPerRank;
    gainText = `+${def.gainPerRank} Velocidade`;
  } else if (statId === 'acc') {
    const curAcc = Number(p.acc) || 90;
    if (curAcc < 100) {
      const actualGain = Math.min(def.gainPerRank, 100 - curAcc);
      p.acc = curAcc + actualGain;
      gainText = `+${actualGain} Precisão`;
    } else {
      // Ao atingir 100% de precisão, converte o treino em dano crítico / ataque refinado
      p.atk = (Number(p.atk) || 100) + 6;
      gainText = `Precisão Máx. (100%) → +6 Ataque Crítico`;
    }
  } else if (statId === 'ki') {
    p.ki = (Number(p.ki) || 95) + def.gainPerRank;
    gainText = `+${def.gainPerRank} Ki Supremo`;
  }

  const xpGain = 35 + ranks[statId] * 6 + (state.buildings?.barracks || 1) * 5;
  p.xp = (Number(p.xp) || 0) + xpGain;
  if (typeof levelCommander === 'function') levelCommander();

  addReport(`🥋 [${p.name}] ${def.name} (Grau ${ranks[statId]}): ${gainText} e +${xpGain} XP (-${fmt(cost)} Zeni).`);
  save();
  render();
  toast(`🥋 ${def.statLabel} evoluído! ${gainText}`);
}
