/*
 * FREEZA'S GALACTIC EMPIRE — Telas e Central de Operações Imperiais (v11.0)
 */
let armySubTab = 'leader';
let opsSubTab = 'campaigns';
let campaignPhaseFilter = 'all';

function setCampaignPhaseFilter(filterKey) {
  campaignPhaseFilter = filterKey;
  render();
}
let selectedHangarUnitId = null;
let hangarOrderQty = 1;
let selectedBuildingId = null;
let showBuildingCurve = false;

function toggleBuildingCurve() {
  showBuildingCurve = !showBuildingCurve;
  render();
}

let expandedIntelReports = {};
let expandedBattleReports = {};

function toggleIntelReportExpand(planetId) {
  expandedIntelReports[planetId] = !expandedIntelReports[planetId];
  render();
}

function setAllIntelReportsExpanded(expandAll) {
  const list = Object.keys(state?.intelReports || {});
  list.forEach(pid => { expandedIntelReports[pid] = Boolean(expandAll); });
  render();
}

function toggleBattleReportExpand(reportId) {
  const key = String(reportId);
  expandedBattleReports[key] = !expandedBattleReports[key];
  render();
}

function setAllBattleReportsExpanded(expandAll) {
  const list = Array.isArray(state?.battleReports) ? state.battleReports : [];
  list.forEach(rep => { expandedBattleReports[String(rep.id)] = Boolean(expandAll); });
  render();
}

function setArmySubTab(tab) {
  armySubTab = tab;
  render();
}

function setOpsSubTab(tab) {
  opsSubTab = tab;
  render();
}

function selectHangarUnit(unitId) {
  if (selectedHangarUnitId === unitId) {
    selectedHangarUnitId = null;
  } else {
    selectedHangarUnitId = unitId;
    hangarOrderQty = 1;
  }
  render();
}

function setHangarQty(val) {
  const n = Math.max(1, Math.min(9999, Math.floor(Number(val) || 1)));
  hangarOrderQty = n;
  render();
}

function selectBuildingTile(bId) {
  selectedBuildingId = (selectedBuildingId === bId) ? null : bId;
  showBuildingCurve = false;
  render();
}

let selectedResearchId = null;

function selectResearchTech(techId) {
  selectedResearchId = (selectedResearchId === techId) ? null : techId;
  render();
}

function dashboardPage() {
  const activeCol = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  if (activeCol) {
    const cb = getActiveWorldBuildings();
    const cr = getActiveWorldResources();
    const cen = getEmpireEnergyStats(cb, cr, state.research);
    const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
    const plasmaLvl = state.research?.plasma_tech || 0;
    const prodMetal = Math.floor(getResourceProductionPerHour('metal', cb.metal || 1) * cen.factor * (1 + plasmaLvl * 0.01) * uSpeed);
    const prodCrystal = Math.floor(getResourceProductionPerHour('crystal', cb.crystal || 1) * cen.factor * (1 + plasmaLvl * 0.0066) * uSpeed);
    const prodFuel = Math.floor((getResourceProductionPerHour('fuel', cb.fuel || 1) * cen.factor * (1 + plasmaLvl * 0.0033) - cen.fusionFuelUse) * uSpeed);
    const colUnits = typeof getColonyTotalUnits === 'function' ? getColonyTotalUnits(activeCol) : 0;
    const colCap = typeof getColonyBarracksCapacity === 'function' ? getColonyBarracksCapacity(activeCol) : 200;
    const colBuildQ = getActiveWorldBuildQueue();
    const colTrainQ = Array.isArray(activeCol.barracksQueue) ? activeCol.barracksQueue : [];
    const usedFields = typeof getColonyUsedFields === 'function' ? getColonyUsedFields(activeCol) : 5;
    const maxFields = activeCol.fields || 160;
    const isStarter = Boolean(activeCol.isStarterPlanet || activeCol.planetId === 'freeza_outpost');
    const sellValue = typeof getPlanetSellValue === 'function' ? getPlanetSellValue(activeCol) : Math.max(5000, Number(activeCol.value) || 6500);

    return `
      ${renderColonyContextBanner()}
      <div class="genesis-banner" style="background-image:url('${SCENE_BACKDROPS.dashboard}');background-size:cover;background-position:center">
        <div class="banner-top">
          <h2>Visão Geral · ${activeCol.name} ${activeCol.coords}</h2>
          <span class="tag gold">Campos: ${usedFields} / ${maxFields} · Eficiência ${Math.round(cen.factor * 100)}%</span>
        </div>
        <div class="genesis-overlay">
          <div class="ov-row"><span>Campos do Planeta</span><strong class="${usedFields >= maxFields ? 'c-red' : 'c-cyan'}">${usedFields} / ${maxFields} campos ocupados (${Math.max(0, maxFields - usedFields)} livres)</strong></div>
          <div class="ov-row"><span>Estoque Local</span><strong>⛏ ${fmt(cr.metal)} · ⚡ ${fmt(cr.crystal)} · ♨ ${fmt(cr.fuel)}</strong></div>
          <div class="ov-row"><span>Energia Local</span><strong class="${cen.energyProd >= cen.energyUse ? 'c-green' : 'c-red'}">${fmt(cen.energyProd)} / ${fmt(cen.energyUse)}</strong></div>
          <div class="ov-row"><span>Guarnição Local</span><strong>${fmt(colUnits)} / ${fmt(colCap)} tropas</strong></div>
          <div class="ov-row"><span>Obras / Treino</span><strong>${colBuildQ.length}/3 obras · ${colTrainQ.length}/4 lotes</strong></div>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="small" onclick="renameColonyPlanet('${activeCol.planetId}')">✏️ Renomear Planeta</button>
            ${isStarter
              ? `<button type="button" class="small" disabled title="O planeta inicial concedido por Freeza não pode ser vendido">🔒 Planeta Inicial de Freeza</button>`
              : `<button type="button" class="small gold" onclick="sellColonyToEmpire('${activeCol.planetId}')">💰 Vender para o Império (+${fmt(sellValue)} Zeni)</button>`}
          </div>
        </div>
      </div>

      <div class="grid">
        <section class="card span-6">
          <h3>⛏️ Recursos & Produção (${activeCol.name})</h3>
          <div class="stack small">
            <div class="row"><span>Sintetizador Katchin</span><b>Nv. ${cb.metal || 1} (+${fmt(prodMetal)}/h)</b></div>
            <div class="row"><span>Fábrica Scouter</span><b>Nv. ${cb.crystal || 1} (+${fmt(prodCrystal)}/h)</b></div>
            <div class="row"><span>Extrator de Plasma</span><b>Nv. ${cb.fuel || 1} (${prodFuel >= 0 ? '+' : ''}${fmt(prodFuel)}/h)</b></div>
            <div class="row"><span>Reator de Ki / Fusão</span><b>Nv. ${cb.reactor || 1} / Nv. ${cb.fusion || 0}</b></div>
            <div class="row"><span>Armazéns (K/C/P)</span><b>Nv. ${cb.metal_storage || 0} / ${cb.crystal_storage || 0} / ${cb.fuel_storage || 0}</b></div>
          </div>
          <div style="margin-top:8px"><button type="button" class="small" onclick="showPage('base')">Abrir Recursos de ${activeCol.name}</button></div>
        </section>

        <section class="card span-6">
          <h3>🏭 Níveis de Instalações (${activeCol.name})</h3>
          <div class="stack small">
            <div class="row"><span>Fábrica de Autômatos</span><b>Nv. ${cb.robotics || 0}</b></div>
            <div class="row"><span>Quartel da Colônia</span><b>Nv. ${cb.barracks || 1} (${fmt(colUnits)}/${fmt(colCap)})</b></div>
            <div class="row"><span>Central de Tecnologia</span><b>Nv. ${cb.tech_lab || 0}</b></div>
            <div class="row"><span>Fábrica de Nanites</span><b>Nv. ${cb.nanite_factory || 0}</b></div>
            <div class="row"><span>Domo Imperial / Ferro</span><b>Nv. ${cb.imperial_dome || 0} / Nv. ${cb.iron_dome || 0}</b></div>
          </div>
          <div style="margin-top:8px;display:flex;gap:6px">
            <button type="button" class="small" onclick="showPage('facilities')">Abrir Instalações</button>
            <button type="button" class="small" onclick="showPage('barracks')">Abrir Quartel</button>
          </div>
        </section>
      </div>
    `;
  }
  const p = state.profile;
  const cmdRace = getRaceDef(p.race);
  const owned = state.planets.length;
  const xp = xpNeed(p.level);
  const cmdBusy = p.status !== 'Disponível';
  const b = state.buildings;
  const en = getEmpireEnergyStats(b);
  const energyUse = en.energyUse;
  const energyProd = en.energyProd;
  const activeCamps = state.campaigns.filter(c => c.status === 'active');
  const activeRecons = state.expeditions.filter(e => e.status === 'Em andamento');

  return `
    ${typeof renderColonyContextBanner === 'function' ? renderColonyContextBanner() : ''}
    <div class="genesis-banner" style="background-image:url('${SCENE_BACKDROPS.dashboard}');background-size:cover;background-position:center">
      <div class="banner-top">
        <h2>Visão Geral · Nave-Mãe Imperial [${state.mothershipCoords?.universe || 1}:${state.mothershipCoords?.galaxy || 1}:${state.mothershipCoords?.system || 1}]</h2>
        <span class="tag gold">Campos Orbitais: ${(typeof getMothershipFieldsInfo === 'function' ? getMothershipFieldsInfo().used : 3)} / ${(typeof getMothershipFieldsInfo === 'function' ? getMothershipFieldsInfo().max : 35)} · ${cmdRace.name}</span>
      </div>
      <div class="genesis-overlay">
        ${(() => {
          const msF = typeof getMothershipFieldsInfo === 'function' ? getMothershipFieldsInfo() : { used: 6, max: 10 };
          return `<div class="ov-row"><span>Campos da Nave-Mãe</span><strong class="${msF.used >= msF.max ? 'c-red' : 'c-cyan'}">${msF.used} / ${msF.max} campos orbitais (${Math.max(0, msF.max - msF.used)} livres)</strong></div>`;
        })()}
        <div class="ov-row"><span>Líder Supremo</span><strong style="color:#fff">${p.name}</strong></div>
        <div class="ov-row"><span>Nível / Reputação</span><strong>Nv.${p.level} · ${fmt(p.rep)} rep</strong></div>
        <div class="ov-row"><span>Poder Pessoal</span><strong>${fmt(commanderPower())}</strong></div>
        <div class="ov-row"><span>Pontuação no Ranking</span><strong class="c-gold">★ ${fmt(totalPower())} pts</strong></div>
        <div class="ov-row"><span>Ocupação do Quartel</span><strong>${fmt(totalBarracksCount())} / ${fmt(getBarracksCapacity())}</strong></div>
        <div class="ov-row"><span>Carga de Transporte</span><strong>${fmt(totalCargoCapacity())} tropas</strong></div>
        ${(() => {
          const zb = typeof getZeniTreasuryBonus === 'function' ? getZeniTreasuryBonus() : { tier: 'Tesouro Básico', prodBonus: 0, combatBonus: 0 };
          return `<div class="ov-row"><span>Tesouraria Zeni</span><strong class="c-gold">${zb.tier} (+${Math.round(zb.prodBonus * 100)}% prod · +${Math.round(zb.combatBonus * 100)}% combate)</strong></div>`;
        })()}
        <div class="bar"><i style="width:${Math.min(100, p.xp / xp * 100)}%"></i></div>
        <div class="ov-xp">XP: ${fmt(p.xp)} / ${fmt(xp)} · ${cmdBusy ? 'Em campanha' : 'Disponível'}</div>
      </div>
    </div>

    <div class="genesis-queues">
      <div class="q-box">
        <div class="q-head">RECURSOS &amp; ENERGIA</div>
        <div class="q-body">
          <div class="q-line"><span>Produção Energia</span><b class="c-green">${fmt(energyProd)}</b></div>
          <div class="q-line"><span>Consumo Base</span><b>${fmt(energyUse)}</b></div>
          <div class="q-line"><span>Domínios</span><b>${owned}</b></div>
          <div style="margin-top:auto"><button class="small-btn" onclick="showPage('facilities')">Abrir Instalações</button></div>
        </div>
      </div>

      <div class="q-box">
        <div class="q-head">OPERAÇÕES IMPERIAIS</div>
        <div class="q-body">
          ${activeCamps.length
            ? activeCamps.slice(0, 2).map(c => `<div class="q-line"><span>⚔ ${c.planetName}</span><b class="c-gold">Fase ${c.phase}/5</b></div>`).join('')
            : ''}
          ${activeRecons.length
            ? activeRecons.slice(0, 2).map(e => `<div class="q-line"><span>🕵️ ${e.planetName}</span><b class="c-cyan">${formatRemainingTime(Math.max(0, e.finish - now()))}</b></div>`).join('')
            : ''}
          ${!activeCamps.length && !activeRecons.length ? '<div class="muted small" style="text-align:center">Sem operações ativas.</div>' : ''}
          <div style="margin-top:auto"><button class="small-btn primary" onclick="showPage('expeditions')">Central de Operações</button></div>
        </div>
      </div>

      <div class="q-box">
        <div class="q-head">QUARTEL &amp; COMANDO</div>
        <div class="q-body">
          <div class="q-line"><span>Combatentes</span><b>${fmt(totalCombatantsCount())}</b></div>
          <div class="q-line"><span>Espiões / Naves</span><b>${state.barracks.spy || 0} · ${fmt(totalCargoCapacity())} cap</b></div>
          <div class="q-line"><span>Oficiais</span><b>${state.generals.length}/2 · ${state.specialForces.length}/5</b></div>
          <div style="margin-top:auto"><button class="small-btn" onclick="showPage('barracks')">Abrir Quartel</button></div>
        </div>
      </div>
    </div>

        <div class="footer-note">Versão 13.0 · Central de Operações Imperiais (Espionagem, Campanhas Táticas, Pacificação &amp; Comércio).</div>
  `;
}

function renderBuildingStage(defs, bannerTitle, tagText, stripHtml, sectionLabel, backdropKey = 'resources') {
  const selDef = defs.find(x => x.id === selectedBuildingId) || null;
  let topStageHtml = '';

  if (selDef) {
    const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage', 'robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome']);
    const worldBuildings = typeof getActiveWorldBuildings === 'function' ? getActiveWorldBuildings() : state.buildings;
    const lvl = worldBuildings[selDef.id] ?? (zeroStartIds.has(selDef.id) ? 0 : 1);
    const cost = buildingCost(selDef, lvl);
    const activeWorldRes = typeof getActiveWorldResources === 'function' ? getActiveWorldResources() : state.resources;
    const reqB = typeof checkBuildingRequirements === 'function' ? checkBuildingRequirements(selDef, worldBuildings) : { met: true, missing: [] };
    const affordable = reqB.met && (typeof canPayWorld === 'function' ? canPayWorld(cost, activeWorldRes) : canPay(cost));
    const buildSec = getBuildingBuildSeconds(selDef, lvl);
    const curProd = selDef.isResourceBuilding ? getResourceProductionPerHour(selDef.id, lvl) : 0;
    const nextProd = selDef.isResourceBuilding ? getResourceProductionPerHour(selDef.id, lvl + 1) : 0;
    const curCap = selDef.isStorageBuilding ? getStorageCapacity(selDef.storageResource, { [selDef.id]: lvl }) : 0;
    const nextCap = selDef.isStorageBuilding ? getStorageCapacity(selDef.storageResource, { [selDef.id]: lvl + 1 }) : 0;

    let secondaryMetricHtml = '';
    if (selDef.isResourceBuilding && selDef.id !== 'reactor' && selDef.id !== 'fusion') {
      const curEn = getResourceEnergyConsumption(selDef.id, lvl);
      const nextEn = getResourceEnergyConsumption(selDef.id, lvl + 1);
      const diffEn = Math.max(0, nextEn - curEn);
      secondaryMetricHtml = `Consumo de energia : <b class="c-red">⚡ ${fmt(nextEn)}</b> <span class="muted">(+${fmt(diffEn)})</span>`;
    } else if (selDef.id === 'reactor') {
      secondaryMetricHtml = `Geração de energia : <b class="c-green">⚡ +${fmt(nextProd)} Ki</b>`;
    } else if (selDef.id === 'fusion') {
      secondaryMetricHtml = `Energia : <b class="c-green">⚡ +${fmt(nextProd)} Ki</b> · Plasma : <b class="c-red">-${fmt(getFusionFuelConsumption(lvl + 1))}/h</b>`;
    } else if (selDef.isStorageBuilding) {
      secondaryMetricHtml = `Capacidade : <b class="c-green">${fmt(curCap)} → ${fmt(nextCap)}</b>`;
    } else if (selDef.id === 'robotics') {
      secondaryMetricHtml = `Velocidade obra : <b class="c-cyan">÷${1 + lvl} → ÷${1 + lvl + 1}</b>`;
    } else if (selDef.id === 'barracks') {
      const curCapB = typeof getActiveColonyObject === 'function' && getActiveColonyObject() ? getColonyBarracksCapacity(getActiveColonyObject()) : getBarracksCapacity();
      const stepCapB = typeof getActiveColonyObject === 'function' && getActiveColonyObject() ? 80 : 200;
      secondaryMetricHtml = `Vagas quartel : <b class="c-green">${fmt(curCapB)} → ${fmt(curCapB + stepCapB)}</b>`;
    } else if (selDef.id === 'tech_lab') {
      secondaryMetricHtml = `Velocidade pesquisa : <b class="c-cyan">+${lvl * 10}% → +${(lvl + 1) * 10}%</b>`;
    } else if (selDef.id === 'nanite_factory') {
      secondaryMetricHtml = `Redução global : <b class="c-cyan">÷${Math.pow(2, lvl)} → ÷${Math.pow(2, lvl + 1)}</b>`;
    } else if (selDef.id === 'imperial_dome') {
      secondaryMetricHtml = `Escudo orbital : <b class="c-cyan">${fmt(getImperialDomeDefense(lvl))} → ${fmt(getImperialDomeDefense(lvl + 1))}</b>`;
    } else if (selDef.id === 'iron_dome') {
      secondaryMetricHtml = `Interceptadores : <b class="c-gold">${fmt(getIronDomeInterceptors(lvl))} → ${fmt(getIronDomeInterceptors(lvl + 1))}</b>`;
    } else {
      secondaryMetricHtml = `Evolução : <b class="c-cyan">Nível ${lvl} → ${lvl + 1}</b>`;
    }

    const costLines = [];
    if ((cost.metal || 0) > 0) {
      const okM = (activeWorldRes?.metal || 0) >= cost.metal;
      costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge metal">⛏</span><b class="${okM ? '' : 'c-red'}">${fmt(cost.metal)}</b></div>`);
    }
    if ((cost.crystal || 0) > 0) {
      const okC = (activeWorldRes?.crystal || 0) >= cost.crystal;
      costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge crystal">⚡</span><b class="${okC ? '' : 'c-red'}">${fmt(cost.crystal)}</b></div>`);
    }
    if ((cost.fuel || 0) > 0) {
      const okF = (activeWorldRes?.fuel || 0) >= cost.fuel;
      costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge fuel">♨</span><b class="${okF ? '' : 'c-red'}">${fmt(cost.fuel)}</b></div>`);
    }

    const bullets = [selDef.desc];
    if (selDef.isResourceBuilding && !selDef.isStorageBuilding) {
      bullets.push(`Produção atual: <b>${fmt(curProd)}/h</b> · No Nível ${lvl + 1}: <b class="c-green">${fmt(nextProd)}/h</b> (+${fmt(nextProd - curProd)}/h).`);
    } else if (selDef.isStorageBuilding) {
      bullets.push(`Quando os armazéns atingem a capacidade máxima (<b>${fmt(curCap)}</b>), a extração planetária desse recurso é pausada.`);
    } else if (!reqB.met) {
      bullets.push(`<span class="c-red">Pré-requisitos pendentes: <b>${reqB.missing.join(' · ')}</b>.</span>`);
    } else {
      bullets.push(`Cada nível aprimora o desempenho operacional e reduz gargalos do Império Galáctico.`);
    }

    const minCurveLvl = Math.max(1, lvl - 5);
    const maxCurveLvl = Math.max(minCurveLvl + 6, lvl + 6);
    const curveLevels = [];
    for (let lv = minCurveLvl; lv <= maxCurveLvl; lv++) curveLevels.push(lv);
    const curMineEnergy = (selDef.isResourceBuilding && selDef.id !== 'reactor' && selDef.id !== 'fusion') ? getResourceEnergyConsumption(selDef.id, lvl) : 0;
    const curGenProd = (selDef.id === 'reactor' || selDef.id === 'fusion') ? getResourceProductionPerHour(selDef.id, lvl) : 0;
    const curMineProd = (selDef.isResourceBuilding && selDef.id !== 'reactor' && selDef.id !== 'fusion') ? getResourceProductionPerHour(selDef.id, lvl) : 0;

    topStageHtml = `
      <div class="ogx-ogame-submenu ogx-stage-slot">
        <div class="ogx-ogame-sub-main">
          <div class="ogx-ogame-sub-left">
            <div class="ogx-ogame-sub-art">${getUnitArtSvg(selDef.id)}</div>
            <button type="button" class="ogx-ogame-info-btn" onclick="toggleBuildingCurve()">
              <span>ℹ️</span> <span>${showBuildingCurve ? 'Ocultar info' : 'Mais info'}</span>
            </button>
          </div>

          <div class="ogx-ogame-sub-right">
            <div class="ogx-ogame-sub-header">
              <span class="ogx-ogame-sub-title">${selDef.name}</span>
              <div class="ogx-ogame-sub-lvl-wrap">
                <span class="ogx-ogame-sub-lvl">Nível: ${lvl}</span>
                <button type="button" class="ogx-ogame-close-btn" onclick="selectBuildingTile('${selDef.id}')" title="Fechar">✕</button>
              </div>
            </div>

            <div class="ogx-ogame-sub-body">
              <div class="ogx-ogame-sub-specs">
                <div class="ogx-ogame-sub-meta">
                  <span>Duração da construção : <b>${formatDurationSeconds(buildSec)}</b></span>
                  <span>${secondaryMetricHtml}</span>
                </div>
                <div class="ogx-ogame-req-label">Recursos necessários para nível ${lvl + 1}</div>
                <div class="ogx-ogame-res-list">
                  ${costLines.join('')}
                </div>
              </div>

              <div class="ogx-ogame-sub-actions">
                <button type="button" class="ogx-ogame-demolish-btn" onclick="demolishBuilding('${selDef.id}')" ${lvl <= 0 ? 'disabled' : ''}>Demolir</button>
                <div class="ogx-ogame-next-lvl-box">
                  <span class="ogx-ogame-next-arrow">Nível</span>
                  <span class="ogx-ogame-next-num">${lvl + 1}</span>
                </div>
                <button type="button" class="ogx-ogame-upgrade-btn" onclick="upgradeBuilding('${selDef.id}')" ${!affordable ? 'disabled' : ''}>
                  ${!reqB.met ? 'Bloqueado' : affordable ? 'Melhorar' : 'Sem Recursos'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <ul class="ogx-ogame-sub-bullets">
          ${bullets.map(line => `<li>${line}</li>`).join('')}
        </ul>

        ${showBuildingCurve ? `
          <div class="ogx-ogame-curve-drawer">
            <div class="row small" style="margin-bottom:5px">
              <b class="c-cyan">📈 Tabela de Evolução (${selDef.name} · Nv.${minCurveLvl} → Nv.${maxCurveLvl})</b>
              <button type="button" class="small" onclick="toggleBuildingCurve()">Fechar tabela</button>
            </div>
            <div class="stack" style="gap:3px;max-height:175px;overflow-y:auto">
              ${curveLevels.map(targetLvl => {
                const lvlCost = buildingCost(selDef, targetLvl - 1);
                let metricStr = '';
                if (selDef.isStorageBuilding) {
                  const capAt = getStorageCapacity(selDef.storageResource, { [selDef.id]: targetLvl });
                  metricStr = `Capacidade: <b class="c-green">${fmt(capAt)}</b>`;
                } else if (selDef.isResourceBuilding && selDef.id !== 'reactor' && selDef.id !== 'fusion') {
                  const prodAt = getResourceProductionPerHour(selDef.id, targetLvl);
                  const prodDiff = prodAt - curMineProd;
                  const enAt = getResourceEnergyConsumption(selDef.id, targetLvl);
                  const enDiff = enAt - curMineEnergy;
                  metricStr = `Prod: <b class="c-green">${fmt(prodAt)}/h</b> (${prodDiff >= 0 ? '+' : ''}${fmt(prodDiff)}) · Energia: <b class="c-red">-${fmt(enAt)} Ki</b> (${enDiff >= 0 ? '+' : ''}${fmt(enDiff)})`;
                } else if (selDef.id === 'reactor' || selDef.id === 'fusion') {
                  const prodAt = getResourceProductionPerHour(selDef.id, targetLvl);
                  const genDiff = prodAt - curGenProd;
                  metricStr = `Geração: <b class="c-green">+${fmt(prodAt)} Ki</b> (${genDiff >= 0 ? '+' : ''}${fmt(genDiff)})`;
                } else {
                  metricStr = `Nível <b>${targetLvl}</b>`;
                }
                const isCur = lvl === targetLvl;
                return `
                  <div class="row small" style="padding:3px 6px;background:${isCur ? 'rgba(250,204,21,0.16)' : 'rgba(15,23,42,0.75)'};border-left:3px solid ${isCur ? '#facc15' : 'transparent'};border-radius:3px">
                    <span><b class="${isCur ? 'c-gold' : ''}">Nv. ${targetLvl}</b> ${isCur ? '<span class="tag gold">Atual</span>' : ''}</span>
                    <span>${metricStr}</span>
                    <span class="muted">⛏${fmt(lvlCost.metal || 0)} · ⚡${fmt(lvlCost.crystal || 0)}${lvlCost.fuel ? ` · ♨${fmt(lvlCost.fuel)}` : ''}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  } else {
    const bgUrl = SCENE_BACKDROPS[backdropKey] || SCENE_BACKDROPS.resources;
    topStageHtml = `
      <div class="ogx-stage-banner ogx-stage-slot" style="background-image:url('${bgUrl}');background-size:cover;background-position:center">
        <div class="ogx-stage-banner-top">
          <h2>${bannerTitle}</h2>
          <span class="tag blue">${tagText}</span>
        </div>
        <div class="ogx-stage-banner-strip">${stripHtml}</div>
      </div>
    `;
  }

  const activeBuildQueue = typeof getActiveWorldBuildQueue === 'function' ? getActiveWorldBuildQueue() : (Array.isArray(state.buildQueue) ? state.buildQueue : []);
  const queueHtml = activeBuildQueue.length ? `
    <div class="card" style="margin-top:10px;border-color:rgba(56,189,248,0.45);background:rgba(15,23,42,0.85)">
      <div class="row" style="margin-bottom:6px">
        <b>🏗️ Fila de Construção (${activeBuildQueue.length}/3)</b>
        <span class="small muted">Obras executadas sequencialmente</span>
      </div>
      <div class="stack" style="gap:6px">
        ${activeBuildQueue.map((q, i) => {
          const remMs = Math.max(0, q.finish - now());
          const pct = i === 0 ? Math.min(100, Math.max(4, Math.round(((now() - q.start) / Math.max(1, q.duration)) * 100))) : 0;
          return `
            <div class="item" style="padding:7px 10px">
              <div style="flex:1">
                <div class="row small">
                  <span>${i === 0 ? '🔨 Em obra:' : '⏳ Na fila:'} <b>${q.name} → Nv.${q.targetLevel}</b></span>
                  <b class="c-cyan">${i === 0 ? formatRemainingTime(remMs) : 'Aguardando'}</b>
                </div>
                <div class="bar" style="margin-top:4px"><i style="width:${pct}%"></i></div>
              </div>
              ${i === 0 ? `<button class="small gold" style="margin-left:10px;white-space:nowrap" onclick="rushBuildQueueItem(${q.id})" ${(state.resources.credits || 0) < getRushZeniCost(remMs) ? 'disabled' : ''}>⚡ Concluir (${fmt(getRushZeniCost(remMs))} ◈)</button>` : ''}
              <button class="small" style="margin-left:6px" onclick="cancelBuildQueueItem(${q.id})">Cancelar</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  const renderTileCard = d => {
    const worldBuildings = typeof getActiveWorldBuildings === 'function' ? getActiveWorldBuildings() : state.buildings;
    const lvl = worldBuildings[d.id] ?? 0;
    const isSel = selectedBuildingId === d.id;
    const reqB = typeof checkBuildingRequirements === 'function' ? checkBuildingRequirements(d) : { met: true, missing: [] };
    return `
      <div class="ogx-pixel-box ${isSel ? 'selected' : ''}" style="${!reqB.met ? 'opacity:0.62;' : ''}" onclick="selectBuildingTile('${d.id}')" title="${d.name} · Nível ${lvl}${!reqB.met ? ` · Requer: ${reqB.missing.join(', ')}` : ''}">
        <div class="ogx-box-top-label">${d.name}</div>
        <div class="ogx-pixel-art">${getUnitArtSvg(d.id)}</div>
        <div class="ogx-box-bottom-bar">
          <span>Nv. ${lvl}</span>
          <span class="sub-tag">${!reqB.met ? '🔒 Req.' : formatDurationSeconds(getBuildingBuildSeconds(d, lvl))}</span>
        </div>
      </div>
    `;
  };

  let gridSectionHtml = '';
  if (backdropKey === 'resources' || backdropKey === 'facilities') {
    const blockAOrder = backdropKey === 'resources'
      ? ['metal', 'crystal', 'fuel', 'metal_storage', 'crystal_storage', 'fuel_storage']
      : ['robotics', 'barracks', 'tech_lab', 'nanite_factory', 'imperial_dome', 'iron_dome'];
    const blockBOrder = backdropKey === 'resources'
      ? ['reactor', 'fusion']
      : [];

    const blockAItems = blockAOrder.map(id => defs.find(x => x.id === id)).filter(Boolean);
    const blockBItems = blockBOrder.map(id => defs.find(x => x.id === id)).filter(Boolean);
    const extraItems = defs.filter(d => !blockAOrder.includes(d.id) && !blockBOrder.includes(d.id));

    const aSlots = [...blockAItems];
    while (aSlots.length < 6) aSlots.push(null);

    const bSlots = [...blockBItems, ...extraItems];
    while (bSlots.length < 6) bSlots.push(null);

    const renderBlockSlot = item => {
      if (item) return renderTileCard(item);
      return `<div class="ogx-pixel-box ogx-empty-slot" aria-hidden="true"></div>`;
    };

    gridSectionHtml = `
      <div class="ogx-res-dual-blocks">
        <div class="ogx-res-block">
          <div class="ogx-res-block-grid">
            ${aSlots.slice(0, 6).map(renderBlockSlot).join('')}
          </div>
        </div>
        <div class="ogx-res-block">
          <div class="ogx-res-block-grid">
            ${bSlots.slice(0, 6).map(renderBlockSlot).join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    gridSectionHtml = `
      <div class="ogx-pixel-grid">
        ${defs.map(renderTileCard).join('')}
      </div>
    `;
  }

  return `
    ${topStageHtml}

    <div class="ogx-section-bar">
      <h3>${sectionLabel}</h3>
      <span>Clique em um quadro para abrir detalhes no topo</span>
    </div>

    ${gridSectionHtml}

    ${queueHtml}
  `;
}

function basePage() {
  if (!(typeof getActiveColonyObject === 'function' && getActiveColonyObject())) {
    return `
      <div class="card">
        <h3>🛸 Nave-Mãe Imperial (Modo Lua)</h3>
        <p class="muted">A Nave-Mãe não possui minas de extração planetária. Selecione um planeta dominado (como a <b>Colônia Outpost-01 [1:1:4]</b> de 160 campos) no menu lateral <b>MUNDOS</b> para gerenciar minas, energia e armazéns.</p>
        <div class="actions" style="margin-top:10px">
          ${state.planets.length ? `<button class="primary" onclick="selectWorldContext('${state.planets[0].planetId}', 'base')">Ir para ${state.planets[0].name} (${state.planets[0].fields || 160} campos)</button>` : ''}
          <button onclick="showPage('facilities')">Abrir Instalações da Nave-Mãe</button>
        </div>
      </div>
    `;
  }

  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const b = col ? getActiveWorldBuildings() : state.buildings;
  const en = getEmpireEnergyStats(b);
  const energyUse = en.energyUse;
  const energyProd = en.energyProd;
  const okEnergy = energyProd >= energyUse;
  const planetTitle = col ? `${col.name} ${col.coords}` : 'Base Principal [1:1:1]';

  return `
    ${typeof renderColonyContextBanner === 'function' ? renderColonyContextBanner() : ''}
    ${renderBuildingStage(
      resourceBuildingDefs,
      `Recursos - ${planetTitle}`,
      okEnergy ? 'Eficiência 100%' : 'Energia Insuficiente',
      `<span>Energia: <b class="${okEnergy ? 'c-green' : 'c-red'}">${fmt(energyProd)}</b> / <b>${fmt(energyUse)}</b></span><span>Armazéns: <b>${fmt(getStorageCapacity('metal', b))}</b> / <b>${fmt(getStorageCapacity('crystal', b))}</b> / <b>${fmt(getStorageCapacity('fuel', b))}</b></span>`,
      col ? `Estruturas de Recursos (${col.name})` : 'Estruturas de Recursos',
      'resources'
    )}
  `;
}

function facilitiesPage() {
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  const b = col ? getActiveWorldBuildings() : (state.buildings || {});
  const robLvl = b.robotics || 0;
  const nanLvl = b.nanite_factory || 0;
  const domeDef = getImperialDomeDefense(b.imperial_dome || 0);
  const ironCap = getIronDomeInterceptors(b.iron_dome || 0);
  const cap = col && typeof getColonyBarracksCapacity === 'function' ? getColonyBarracksCapacity(col) : getBarracksCapacity();
  const defsList = col ? facilityBuildingDefs.filter(d => !d.mothershipOnly) : facilityBuildingDefs;
  const msF = !col && typeof getMothershipFieldsInfo === 'function' ? getMothershipFieldsInfo() : null;
  const titlePrefix = col ? `Instalações - ${col.name} ${col.coords}` : 'Instalações · Base Imperial, Robótica, Quartel & Tecnologia';
  const stripHtml = col
    ? `<span>Vagas: <b>${fmt(cap)}</b></span><span>Robôs: <b>÷${1 + robLvl}</b></span><span>Nanites: <b>÷${Math.pow(2, nanLvl)}</b></span><span>Domo: <b>${fmt(domeDef)}</b> · Ferro: <b>${fmt(ironCap)}</b></span>`
    : `<span>Campos: <b>${msF ? `${msF.used}/${msF.max}` : '6/10'}</b></span><span>Base Imperial: <b>Nv.${b.imperial_base || 0}</b></span><span>Vagas: <b>${fmt(cap)}</b></span><span>Robôs: <b>÷${1 + robLvl}</b></span><span>Nanites: <b>÷${Math.pow(2, nanLvl)}</b></span>`;
  return `
    ${typeof renderColonyContextBanner === 'function' ? renderColonyContextBanner() : ''}
    ${renderBuildingStage(
      defsList,
      titlePrefix,
      col ? `Quartel Nv.${b.barracks || 1} · Lab Nv.${b.tech_lab || 0}` : `Base Imperial Nv.${b.imperial_base || 0} · Campos ${msF ? `${msF.used}/${msF.max}` : '6/10'}`,
      stripHtml,
      col ? `🏭 Instalações de ${col.name}` : '🏭 Instalações da Nave-Mãe',
      'facilities'
    )}
  `;
}

function renderColonyContextBanner() {
  if (typeof isHomeworldActive === 'function' && isHomeworldActive()) return '';
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  if (!col) return '';
  return `
    <div class="ogx-colony-context-bar">
      <div class="ogx-colony-ctx-info">
        <span class="tag gold">MUNDO CONQUISTADO</span>
        <b>${col.name}</b>
        <span class="muted small">${col.coords} · Menus ativos: Visão Geral, Recursos, Instalações e Quartel</span>
      </div>
      <button type="button" class="small" onclick="selectWorldContext('homeworld', 'dashboard')">↩ Base Imperial</button>
    </div>
  `;
}

function barracksPage() {
  const col = typeof getActiveColonyObject === 'function' ? getActiveColonyObject() : null;
  if (col) {
    col.barracks = col.barracks || {};
    col.barracksQueue = Array.isArray(col.barracksQueue) ? col.barracksQueue : [];
    const cap = typeof getColonyBarracksCapacity === 'function' ? getColonyBarracksCapacity(col) : 200;
    const totalColUnits = typeof getColonyTotalUnits === 'function' ? getColonyTotalUnits(col) : 0;
    const queuedColUnits = typeof getColonyQueuedUnits === 'function' ? getColonyQueuedUnits(col) : 0;
    const freeSlots = Math.max(0, cap - totalColUnits - queuedColUnits);
    const activeTrainQueue = col.barracksQueue;

    const trainQueueHtml = activeTrainQueue.length ? `
      <div class="card" style="margin-bottom:10px;border-color:rgba(250,204,21,0.45);background:rgba(15,23,42,0.85)">
        <div class="row" style="margin-bottom:6px">
          <b>🛡️ Fila de Recrutamento · Quartel de ${col.name} (${activeTrainQueue.length}/4)</b>
          <span class="small muted">${fmt(queuedColUnits)} unidade(s) em formação</span>
        </div>
        <div class="stack" style="gap:6px">
          ${activeTrainQueue.map((q, i) => {
            const tNow = now();
            const dur = Math.max(1000, q.duration || (q.finish - q.start) || 1000);
            const remMs = Math.max(0, (q.finish || (tNow + dur)) - tNow);
            const pct = i === 0 ? Math.min(100, Math.max(4, Math.round(((tNow - (q.start || tNow)) / dur) * 100))) : 0;
            return `
              <div class="item" style="padding:7px 10px;gap:10px">
                <div style="flex:1;min-width:0">
                  <div class="row small">
                    <span>${i === 0 ? '⚔️ Formando:' : '⏳ Na fila:'} <b>+${fmt(q.qty)} ${q.name}</b></span>
                    <b class="c-gold">${i === 0 ? formatRemainingTime(remMs) : `Total: ${formatDurationSeconds(Math.ceil(dur / 1000))}`}</b>
                  </div>
                  <div class="bar" style="margin-top:5px"><i style="width:${pct}%"></i></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const selDef = allColonyBarracksDefs.find(x => x.id === selectedBarracksId) || null;
    let topStageHtml = '';
    if (selDef) {
      const qtyOwned = col.barracks[selDef.id] || 0;
      const colRes = getActiveWorldResources();
      const cost1 = selDef.cost || {};
      const durSec1 = Math.max(1, Math.round((8 + 2.5) / (1 + (Math.max(1, Number(col.buildings?.barracks) || 1) - 1) * 0.15) / (typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1)));
      const costLines = [];
      if ((cost1.metal || 0) > 0) {
        const okM = (colRes?.metal || 0) >= cost1.metal;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge metal">⛏</span><b class="${okM ? '' : 'c-red'}">${fmt(cost1.metal)}</b></div>`);
      }
      if ((cost1.crystal || 0) > 0) {
        const okC = (colRes?.crystal || 0) >= cost1.crystal;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge crystal">⚡</span><b class="${okC ? '' : 'c-red'}">${fmt(cost1.crystal)}</b></div>`);
      }
      if ((cost1.fuel || 0) > 0) {
        const okF = (colRes?.fuel || 0) >= cost1.fuel;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge fuel">♨</span><b class="${okF ? '' : 'c-red'}">${fmt(cost1.fuel)}</b></div>`);
      }
      topStageHtml = `
        <div class="ogx-ogame-submenu ogx-stage-slot">
          <div class="ogx-ogame-sub-main">
            <div class="ogx-ogame-sub-left">
              <div class="ogx-ogame-sub-art">${getUnitArtSvg(selDef.id)}</div>
            </div>
            <div class="ogx-ogame-sub-right">
              <div class="ogx-ogame-sub-header">
                <span class="ogx-ogame-sub-title">${selDef.icon} ${selDef.name} (${col.name})</span>
                <div class="ogx-ogame-sub-lvl-wrap">
                  <span class="ogx-ogame-sub-lvl">Guarnição: ${fmt(qtyOwned)}</span>
                  <button type="button" class="ogx-ogame-close-btn" onclick="selectBarracksUnit('${selDef.id}')" title="Fechar">✕</button>
                </div>
              </div>
              <div class="ogx-ogame-sub-body">
                <div class="ogx-ogame-sub-specs">
                  <div class="ogx-ogame-sub-meta">
                    <span>ATK : <b>${selDef.atk}</b> · Escudo : <b>${selDef.shield}</b></span>
                    <span>Tempo base (1x) : <b class="c-cyan">${formatDurationSeconds(durSec1)}</b></span>
                  </div>
                  <div class="ogx-ogame-req-label">Custo unitário de recrutamento</div>
                  <div class="ogx-ogame-res-list">${costLines.join('')}</div>
                </div>
                <div class="ogx-ogame-sub-actions">
                  <input id="qty_${selDef.id}" type="number" min="1" max="${Math.max(1, freeSlots)}" value="1" class="ogx-sub-qty-input">
                  <button type="button" class="ogx-ogame-upgrade-btn" onclick="recruitColonyUnit('${selDef.id}')">Recrutar</button>
                </div>
              </div>
            </div>
          </div>
          <ul class="ogx-ogame-sub-bullets">
            <li>${selDef.desc}</li>
            <li>Vagas livres no Quartel de <b>${col.name}</b>: <b class="c-green">${fmt(freeSlots)}</b> / ${fmt(cap)}.</li>
          </ul>
        </div>
      `;
    } else {
      topStageHtml = `
        <div class="ogx-stage-banner ogx-stage-slot" style="background-image:url('${SCENE_BACKDROPS.barracks}');background-size:cover;background-position:center">
          <div class="ogx-stage-banner-top">
            <h2>Quartel - ${col.name} ${col.coords}</h2>
            <span class="tag gold">Guarnição Local</span>
          </div>
          <div class="ogx-stage-banner-strip">
            <span>Vagas: <b>${fmt(totalColUnits + queuedColUnits)}/${fmt(cap)}</b></span>
            <span>Livres: <b class="c-green">${fmt(freeSlots)}</b></span>
            <span>Tropas Locais: <b>${fmt(totalColUnits)}</b></span>
            <span>Slots Dev: <b class="c-cyan">${colonyDevelopmentSlots.length}</b></span>
          </div>
        </div>
      `;
    }

    const renderColUnitBox = d => {
      const qty = col.barracks[d.id] || 0;
      const isSel = selectedBarracksId === d.id;
      return `
        <div class="ogx-pixel-box ${isSel ? 'selected' : ''}" onclick="selectBarracksUnit('${d.id}')" title="${d.name} · Guarnição: ${fmt(qty)}">
          <div class="ogx-box-top-label">${d.name}</div>
          <div class="ogx-pixel-art">${getUnitArtSvg(d.id)}</div>
          <div class="ogx-box-bottom-bar">
            <span>${fmt(qty)}</span>
            <span class="sub-tag">ATK ${d.atk}</span>
          </div>
        </div>
      `;
    };

    const renderDevSlotBox = slot => `
      <div class="ogx-pixel-box ogx-colony-dev-slot" title="${slot.note}">
        <div class="ogx-box-top-label">${slot.code}</div>
        <div class="ogx-pixel-art"><span class="ogx-dev-badge">⚙</span></div>
        <div class="ogx-box-bottom-bar">
          <span>${slot.label}</span>
          <span class="sub-tag">Em breve</span>
        </div>
      </div>
    `;

    return `
      ${renderColonyContextBanner()}
      ${topStageHtml}
      ${trainQueueHtml}
      <div class="ogx-hangar-matrix">
        <div class="ogx-hangar-group">
          <div class="ogx-rg-header">⚔️ Tropas do Domínio (${col.name})</div>
          <div class="ogx-hangar-grid">
            ${colonyCombatantDefs.map(renderColUnitBox).join('')}
            ${colonyCivilianDefs.map(renderColUnitBox).join('')}
          </div>
        </div>

        <div class="ogx-hangar-group">
          <div class="ogx-rg-header">🔧 Slots a Desenvolver · Novas Tropas de Colônia</div>
          <div class="ogx-hangar-grid">
            ${colonyDevelopmentSlots.map(renderDevSlotBox).join('')}
          </div>
        </div>
      </div>
    `;
  }
  const cap = getBarracksCapacity();
  const totalUnits = totalBarracksCount();
  const queuedUnits = typeof getQueuedBarracksCount === 'function' ? getQueuedBarracksCount() : 0;
  const freeSlots = Math.max(0, cap - totalUnits - queuedUnits);
  const activeTrainQueue = Array.isArray(state.barracksQueue) ? state.barracksQueue : [];
  const trainQueueHtml = activeTrainQueue.length ? `
    <div class="card" style="margin-bottom:10px;border-color:rgba(250,204,21,0.45);background:rgba(15,23,42,0.85)">
      <div class="row" style="margin-bottom:6px">
        <b>🛡️ Fila de Recrutamento do Quartel Imperial (${activeTrainQueue.length}/4)</b>
        <span class="small muted">${fmt(queuedUnits)} unidade(s) em treinamento</span>
      </div>
      <div class="stack" style="gap:6px">
        ${activeTrainQueue.map((q, i) => {
          const tNow = now();
          const effStart = i === 0 && q.start > tNow ? tNow : q.start;
          const dur = Math.max(1000, q.duration || (q.finish - q.start) || 1000);
          const effFinish = i === 0 && q.start > tNow ? tNow + dur : (q.finish || (effStart + dur));
          const remMs = Math.max(0, effFinish - tNow);
          const pct = i === 0 ? Math.min(100, Math.max(4, Math.round(((tNow - effStart) / dur) * 100))) : 0;
          return `
            <div class="item" style="padding:7px 10px;gap:10px">
              <div style="flex:1;min-width:0">
                <div class="row small">
                  <span>${i === 0 ? '⚔️ Treinando:' : '⏳ Na fila:'} <b>+${fmt(q.qty)} ${q.name}</b></span>
                  <b class="c-gold">${i === 0 ? formatRemainingTime(remMs) : `Total: ${formatDurationSeconds(Math.ceil(dur / 1000))}`}</b>
                </div>
                <div class="bar" style="margin-top:5px"><i style="width:${pct}%"></i></div>
              </div>
              ${i === 0 ? `<button type="button" class="small gold" style="flex:0 0 auto;width:auto;padding:4px 10px;white-space:nowrap" onclick="rushBarracksQueueItem(${q.id})" ${(state.resources.credits || 0) < getRushZeniCost(remMs) ? 'disabled' : ''}>⚡ Concluir (${fmt(getRushZeniCost(remMs))} ◈)</button>` : ''}
              <button type="button" class="small" style="flex:0 0 auto;width:auto;padding:4px 10px;white-space:nowrap" onclick="cancelBarracksQueueItem(${q.id})" title="Cancelar e recuperar 80% dos recursos">Cancelar</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';
  const selectedDef = allBarracksDefs.find(x => x.id === selectedHangarUnitId) || null;

  let submenuHtml = '';
  if (selectedDef) {
    const ownedCount = state.barracks[selectedDef.id] || 0;
    const qty = Math.max(1, Math.min(hangarOrderQty, Math.max(1, freeSlots)));
    const unitTimeSec = getBarracksUnitBuildSeconds(selectedDef, 1);
    const batchTimeSec = getBarracksUnitBuildSeconds(selectedDef, qty);
    const batchCost = {};
    Object.entries(selectedDef.cost).forEach(([k, v]) => { batchCost[k] = v * qty; });
    const fitsCap = (totalUnits + qty) <= cap;
    const affordable = canPay(batchCost);
    const reqCheck = checkUnitRequirements(selectedDef);
    const st = getUnitEffectiveStats(selectedDef);
    const canBuild = reqCheck.met && fitsCap && affordable && freeSlots > 0;

    const costLines = Object.entries(selectedDef.cost || {}).map(([k, v]) => {
      const tot = v * qty;
      const ok = (state.resources?.[k] || 0) >= tot;
      const badgeCls = k === 'metal' ? 'metal' : k === 'crystal' ? 'crystal' : 'fuel';
      const icon = k === 'metal' ? '⛏' : k === 'crystal' ? '⚡' : '♨';
      return `<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge ${badgeCls}">${icon}</span><b class="${ok ? '' : 'c-red'}">${fmt(tot)}</b> <span class="muted small">(${fmt(v)}/un.)</span></div>`;
    });

    const bullets = [
      selectedDef.desc,
      `Atributos (${fmt(st.atk)} ⚔️ · ${fmt(st.shield)} 🛡️ · ${fmt(st.integrity)} ⚡ Ki) · Velocidade <b>${fmt(st.speed)}</b> · Carga <b>${fmt(st.cargo)}</b> · Plasma <b>${fmt(st.fuelCost)}</b>.`,
      !reqCheck.met
        ? `<span class="c-red">🔒 Pré-requisitos pendentes: <b>${reqCheck.missing.join(' · ')}</b>.</span>`
        : `Vagas livres no Quartel: <b>${fmt(freeSlots)}</b> · Tempo do lote (${fmt(qty)} un.): <b class="c-cyan">${formatDurationSeconds(batchTimeSec)}</b>.`
    ];

    submenuHtml = `
      <div class="ogx-ogame-submenu ogx-stage-slot">
        <div class="ogx-ogame-sub-main">
          <div class="ogx-ogame-sub-left">
            <div class="ogx-ogame-sub-art">${getUnitArtSvg(selectedDef.id)}</div>
            <button type="button" class="ogx-ogame-info-btn" onclick="setHangarQty(${Math.max(1, Math.min(freeSlots || 1, qty * 5))})">
              <span>⚡</span> <span>Lote x5</span>
            </button>
          </div>

          <div class="ogx-ogame-sub-right">
            <div class="ogx-ogame-sub-header">
              <span class="ogx-ogame-sub-title">${selectedDef.name}</span>
              <div class="ogx-ogame-sub-lvl-wrap">
                <span class="ogx-ogame-sub-lvl">Disp.: ${fmt(ownedCount)}</span>
                <button type="button" class="ogx-ogame-close-btn" onclick="selectHangarUnit('${selectedDef.id}')" title="Fechar">✕</button>
              </div>
            </div>

            <div class="ogx-ogame-sub-body">
              <div class="ogx-ogame-sub-specs">
                <div class="ogx-ogame-sub-meta">
                  <span>Duração : <b>${formatDurationSeconds(batchTimeSec)}</b></span>
                  <span>Ataque / Escudo : <b class="c-gold">⚔️${fmt(st.atk)} / 🛡️${fmt(st.shield)}</b></span>
                </div>
                <div class="ogx-ogame-req-label">Recursos necessários (${fmt(qty)} un.)</div>
                <div class="ogx-ogame-res-list">
                  ${costLines.join('')}
                </div>
              </div>

              <div class="ogx-ogame-sub-actions">
                <div class="row" style="gap:4px;width:158px;justify-content:space-between">
                  <button type="button" class="small" style="padding:2px 6px" onclick="setHangarQty(1)">1</button>
                  <button type="button" class="small" style="padding:2px 6px" onclick="setHangarQty(10)">10</button>
                  <button type="button" class="small" style="padding:2px 6px" onclick="setHangarQty(Math.max(1, freeSlots))">Máx</button>
                </div>
                <div class="ogx-ogame-next-lvl-box">
                  <span class="ogx-ogame-next-arrow">Qtd</span>
                  <input type="number" class="ogx-ogame-next-num" style="width:100%;border:0;outline:none;text-align:center" min="1" max="${Math.max(1, freeSlots)}" value="${qty}" onchange="setHangarQty(this.value)">
                </div>
                <button type="button" class="ogx-ogame-upgrade-btn" onclick="recruitBarracksUnit('${selectedDef.id}', ${qty})" ${!canBuild ? 'disabled' : ''}>
                  ${!reqCheck.met ? 'Bloqueado' : freeSlots <= 0 ? 'Sem Vagas' : !fitsCap ? 'Excede Vagas' : !affordable ? 'Sem Recursos' : 'Recrutar'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <ul class="ogx-ogame-sub-bullets">
          ${bullets.map(line => `<li>${line}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  const renderBox = d => {
    if (d.isDevSlot) {
      return `
        <div class="ogx-pixel-box ogx-colony-dev-slot" onclick="toast('🔧 ${d.devCode || d.ogameEq}: Slot em desenvolvimento para próximas atualizações.')" title="${d.desc}">
          <div class="ogx-box-top-label">${d.devCode || d.ogameEq}</div>
          <div class="ogx-pixel-art">${getUnitArtSvg('dev_slot')}</div>
          <div class="ogx-box-bottom-bar">
            <span>Em Dev.</span>
            <span class="sub-tag">🔒 Em breve</span>
          </div>
        </div>
      `;
    }
    const count = state.barracks[d.id] || 0;
    const isSel = selectedHangarUnitId === d.id;
    const unitSec = getBarracksUnitBuildSeconds(d, 1);
    const reqCheck = checkUnitRequirements(d);
    return `
      <div class="ogx-pixel-box ${isSel ? 'selected' : ''}" style="${!reqCheck.met ? 'opacity:0.62;' : ''}" onclick="selectHangarUnit('${d.id}')" title="${d.name} (${d.ogameEq || ''})${!reqCheck.met ? ` · Requer: ${reqCheck.missing.join(', ')}` : ` · ${formatDurationSeconds(unitSec)}`}">
        <div class="ogx-box-top-label">${d.name}</div>
        <div class="ogx-pixel-art">${getUnitArtSvg(d.id)}</div>
        <div class="ogx-box-bottom-bar">
          <span>${fmt(count)}</span>
          <span class="sub-tag">${!reqCheck.met ? '🔒 Req.' : `⏱ ${formatDurationSeconds(unitSec)}`}</span>
        </div>
      </div>
    `;
  };

  const barracksMissingBanner = (Number(state?.buildings?.barracks) || 0) < 1
    ? `<div class="card" style="margin-bottom:10px;border-color:rgba(248,113,113,0.5)"><b class="c-red">⚠️ Quartel Imperial não construído:</b> <span class="small">Evolua a <b>Fábrica de Autômatos até o Nível 2</b> no menu <b>Instalações</b> e construa o <b>Quartel Imperial (Nível 1)</b> para liberar o recrutamento.</span></div>`
    : '';
  const activeBuildQueue = Array.isArray(state.buildQueue) ? state.buildQueue : [];
  const queueHtml = activeBuildQueue.length ? `
    <div class="card" style="margin-bottom:10px;border-color:rgba(56,189,248,0.45);background:rgba(15,23,42,0.85)">
      <div class="row" style="margin-bottom:6px">
        <b>🏗️ Fila de Construção (${activeBuildQueue.length}/3)</b>
        <span class="small muted">Obras executadas sequencialmente</span>
      </div>
      <div class="stack" style="gap:6px">
        ${activeBuildQueue.map((q, i) => {
          const remMs = Math.max(0, q.finish - now());
          const pct = i === 0 ? Math.min(100, Math.max(4, Math.round(((now() - q.start) / Math.max(1, q.duration)) * 100))) : 0;
          return `
            <div class="item" style="padding:7px 10px">
              <div style="flex:1">
                <div class="row small">
                  <span>${i === 0 ? '🔨 Em obra:' : '⏳ Na fila:'} <b>${q.name} → Nv.${q.targetLevel}</b></span>
                  <b class="c-cyan">${i === 0 ? formatRemainingTime(remMs) : 'Aguardando'}</b>
                </div>
                <div class="bar" style="margin-top:4px"><i style="width:${pct}%"></i></div>
              </div>
              ${i === 0 ? `<button class="small gold" style="margin-left:10px;white-space:nowrap" onclick="rushBuildQueueItem(${q.id})" ${(state.resources.credits || 0) < getRushZeniCost(remMs) ? 'disabled' : ''}>⚡ Concluir (${fmt(getRushZeniCost(remMs))} ◈)</button>` : ''}
              <button class="small" style="margin-left:6px" onclick="cancelBuildQueueItem(${q.id})">Cancelar</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  const topBarracksStageHtml = submenuHtml || `
    <div class="ogx-stage-banner ogx-stage-slot" style="background-image:url('${SCENE_BACKDROPS.barracks}');background-size:cover;background-position:center">
      <div class="ogx-stage-banner-top">
        <h2>Tropas &amp; Cápsulas Imperiais</h2>
        <span class="tag gold">Ocupação: ${fmt(totalUnits)} / ${fmt(cap)}</span>
      </div>
      <div class="ogx-stage-banner-strip">
        <span>Combatentes: <b class="c-gold">${fmt(totalCombatantsCount())}</b> (Poder: <b>${fmt(totalCombatantsPower())}</b>)</span>
        <span>Arcas (Transporte): <b class="c-cyan">${fmt(state.barracks.imperial_ark || 0)}</b> (<b>${fmt(getArkTroopSlotCapacity())}</b> slots de tropa)</span>
        <span>Vagas Quartel: <b>${fmt(freeSlots)}</b></span>
      </div>
    </div>
  `;

  return `
    ${topBarracksStageHtml}
    ${trainQueueHtml}
    ${queueHtml}

    <div class="ogx-hangar-matrix">
      <div class="ogx-hangar-group">
        <div class="ogx-rg-header">⚔️ Combatentes Imperiais</div>
        <div class="ogx-hangar-grid">
          ${combatantDefs.map(renderBox).join('')}
        </div>
      </div>

      <div class="ogx-hangar-group">
        <div class="ogx-rg-header">🛸 Inteligência &amp; Transporte</div>
        <div class="ogx-hangar-grid">
          ${civilianDefs.map(renderBox).join('')}
        </div>
      </div>
    </div>
  `;
}

function armyPage() {
  const tabs = [
    { id: 'leader', label: '♛ Líder Supremo' },
    { id: 'troop_intel', label: `🛡️ Poder das Tropas (${combatantDefs.length})` },
    { id: 'special', label: `⚡ Forças Especiais (${state.specialForces.length}/5)` },
    { id: 'generals', label: `⚔ Generais (${state.generals.length}/2)` }
  ];
  const tabsHtml = `<div class="tabs">${tabs.map(t => `<button class="${armySubTab === t.id ? 'active' : ''}" onclick="setArmySubTab('${t.id}')">${t.label}</button>`).join('')}</div>`;
  let body = '';
  if (armySubTab === 'leader') body = renderSupremeLeaderTab();
  else if (armySubTab === 'troop_intel') body = renderTroopCombatBreakdownTab();
  else if (armySubTab === 'special') body = renderSpecialForcesTab();
  else body = renderGeneralsTab();

  return head('Alto comando imperial', 'Comando & lideranças', 'Gerencie o Líder Supremo, as Forças Especiais e as doutrinas táticas dos seus 2 Generais.') + tabsHtml + body;
}

function renderSupremeLeaderTab() {
  const p = state.profile;
  const cmdRace = getRaceDef(p.race);
  const busy = p.status !== 'Disponível';
  const xp = xpNeed(p.level);
  const ranks = typeof ensureSupremeTrainRanks === 'function'
    ? ensureSupremeTrainRanks()
    : { atk: 0, def: 0, hp: 0, spd: 0, acc: 0, ki: 0 };
  const totalTrainRanks = Object.values(ranks).reduce((a, b) => a + b, 0);
  const credits = Math.floor(Number(state.resources?.credits) || 0);

  const statValues = {
    atk: `${p.atk}`,
    def: `${p.def}`,
    hp: `${p.hp} / ${p.maxHp}`,
    spd: `${p.spd}`,
    acc: `${p.acc}%`,
    ki: `${p.ki}`
  };

  const trainingRowsHtml = (typeof SUPREME_DBZ_TRAINING_DEFS !== 'undefined' ? SUPREME_DBZ_TRAINING_DEFS : []).map(def => {
    const curRank = ranks[def.id] || 0;
    const cost = typeof getSupremeStatTrainCost === 'function' ? getSupremeStatTrainCost(def.id) : 45;
    const canAfford = credits >= cost && !busy;
    const isAccMaxed = def.id === 'acc' && (Number(p.acc) || 0) >= 100;
    const nextBonusLabel = isAccMaxed ? '+6 Atk Crítico' : `+${def.gainPerRank} ${def.statLabel}`;
    const barPct = Math.min(100, Math.round(((curRank % 10) / 10) * 100) || (curRank > 0 ? 100 : 8));

    return `
      <div class="item" style="flex-direction:column;align-items:stretch;gap:6px;padding:10px 12px;border-color:rgba(250,204,21,0.22)">
        <div class="row">
          <div>
            <div style="font-size:14px">
              <span>${def.icon}</span>
              <b style="color:#fff">${def.name}</b>
              <span class="tag gold" style="margin-left:6px">Grau ${curRank}</span>
            </div>
            <div class="small c-cyan" style="margin-top:2px">🐉 ${def.dbzTheme}</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:15px;font-weight:700;color:#facc15">${statValues[def.id]}</div>
            <div class="small c-green">Próximo: ${nextBonusLabel}</div>
          </div>
        </div>

        <div class="bar" style="height:6px"><i style="width:${barPct}%"></i></div>

        <div class="row small">
          <span class="muted">${def.desc}</span>
          <button type="button" class="primary small" style="white-space:nowrap;margin-left:10px"
            onclick="trainSupremeAttribute('${def.id}')" ${!canAfford ? 'disabled' : ''}>
            🥋 Treinar (${fmt(cost)} Zeni)
          </button>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="grid">
      <section class="card span-12">
        <div class="row">
          <div class="row" style="gap:12px">
            <div class="soldier-avatar lg">${getRacePortraitSvg(p.race)}</div>
            <div>
              <div class="eyebrow">Abaixo apenas de Freeza</div>
              <h2 style="color:#fff;margin:2px 0 4px">${p.name}</h2>
              <div class="actions" style="justify-content:flex-start">
                <span class="tag gold">Líder Supremo</span>
                <span class="tag blue">${cmdRace.name}</span>
                <span class="tag ${busy ? 'gold' : 'green'}">${p.status || 'Disponível'}</span>
                <span class="tag">Grau Marcial Total: ${totalTrainRanks}</span>
              </div>
            </div>
          </div>
          <div style="text-align:right">
            <div class="stat c-gold">${fmt(commanderPower())}</div>
            <div class="stat-label">Poder de Luta</div>
          </div>
        </div>
        <div class="row small muted" style="margin-top:10px">
          <span>Nível ${p.level} · ${cmdRace.origin}</span>
          <span class="c-cyan">⚡ Ceifeira RF: Nativos x12 · Torres x10 · Guardas Elite x6</span>
          <span>${fmt(p.xp)} / ${fmt(xp)} XP</span>
        </div>
        <div class="bar"><i style="width:${Math.min(100, p.xp / xp * 100)}%"></i></div>
      </section>

      <section class="card span-8">
        <div class="row" style="margin-bottom:8px">
          <div>
            <div class="eyebrow">Câmara de Gravidade &amp; Artes Marciais DBZ</div>
            <h3>Treinamento Individual de Atributos</h3>
          </div>
          <span class="tag gold">Saldo: ${fmt(credits)} Zeni Imperial</span>
        </div>
        <p class="small muted" style="margin-bottom:10px">
          Escolha qual atributo marcial evoluir individualmente. A cada grau treinado no mesmo atributo, o custo em <b>Zeni Imperial</b> aumenta progressivamente (desconto ativo pelo nível do Quartel Imperial).
        </p>
        <div class="stack">
          ${trainingRowsHtml}
        </div>
      </section>

      <div class="span-4 stack">
        ${card('Ficha de Combate do Líder', `<div class="stack">
          <div class="row"><span>⚔ Ataque</span><b>${p.atk} <span class="muted small">(Grau ${ranks.atk})</span></b></div>
          <div class="row"><span>🛡 Defesa</span><b>${p.def} <span class="muted small">(Grau ${ranks.def})</span></b></div>
          <div class="row"><span>❤ Vida</span><b>${p.hp} / ${p.maxHp} <span class="muted small">(Grau ${ranks.hp})</span></b></div>
          <div class="row"><span>⚡ Velocidade</span><b>${p.spd} <span class="muted small">(Grau ${ranks.spd})</span></b></div>
          <div class="row"><span>◉ Precisão</span><b>${p.acc}% <span class="muted small">(Grau ${ranks.acc})</span></b></div>
          <div class="row"><span>✧ Ki Supremo</span><b>${p.ki} <span class="muted small">(Grau ${ranks.ki})</span></b></div>
        </div>`, '')}

        ${card('Resumo do Quartel', `<div class="stack">
          <div class="row"><span>Combatentes</span><b>${fmt(totalCombatantsCount())}</b></div>
          <div class="row"><span>Espiões / Civis</span><b>${fmt(totalCiviliansCount())}</b></div>
          <div class="row"><span>Carga Total</span><b>${fmt(totalCargoCapacity())} tropas</b></div>
          <div class="row"><span>Missões / Vitórias</span><b>${p.missions || 0} / ${p.victories || 0}</b></div>
        </div>`, '')}
      </div>
    </div>
  `;
}

function renderTroopCombatBreakdownTab() {
  const r = state.research || {};
  const wpnPct = (Number(r.weapons_tech) || 0) * 10;
  const shdPct = (Number(r.shielding_tech) || 0) * 10;
  const armPct = (Number(r.armour_tech) || 0) * 10;
  const enemyNames = {
    nativeSoldiers: 'Soldados Nativos',
    squires: 'Escudeiros',
    plasmaShooters: 'Atiradores de Plasma',
    eliteGuards: 'Guardas de Elite',
    turrets: 'Baterias de Defesa',
    shieldDome: 'Cúpula de Escudo',
    commander: 'Comandante Local',
    spy: 'Sondas/Espiões'
  };
  const lStats = typeof getSupremeLeaderCombatStats === 'function' ? getSupremeLeaderCombatStats() : { atk: 180, shield: 140, integrity: 400, power: 450, reaperRapidFire: rapidFireRules?.supreme_leader || {} };

  return `
    <div class="stack">
      <section class="card span-12" style="border-color:rgba(250,204,21,0.45)">
        <div class="row">
          <div>
            <div class="eyebrow">Comando Supremo · Estilo Ceifeira (Reaper OGame)</div>
            <h3>👑 ${state.profile?.name || 'Líder Supremo'} — Poder em Batalha</h3>
          </div>
          <span class="tag gold">Poder: ${fmt(lStats.power)}</span>
        </div>
        <div class="ogx-submenu-stats" style="margin-top:8px">
          <div class="ogx-substat-box"><small>Ataque (c/ Armas +${wpnPct}%)</small><b class="c-gold">⚔️ ${fmt(lStats.atk)}</b></div>
          <div class="ogx-substat-box"><small>Escudo (c/ Escudos +${shdPct}%)</small><b class="c-cyan">🛡️ ${fmt(lStats.shield)}</b></div>
          <div class="ogx-substat-box"><small>Integridade (c/ Blindagem +${armPct}%)</small><b class="c-green">❤️ ${fmt(lStats.integrity)}</b></div>
          <div class="ogx-substat-box"><small>Dominação pelo Medo (Rep + Poder)</small><b class="c-cyan">${Object.entries(lStats.reaperRapidFire || {}).map(([k, v]) => `${enemyNames[k] || k} x${v}`).join(' · ')}</b></div>
        </div>
      </section>

      <section class="card span-12">
        <div class="row" style="margin-bottom:8px">
          <div>
            <div class="eyebrow">Simulador Tático de Unidades (Estilo OGame)</div>
            <h3>🛡️ Detalhamento de Poder, Escudo &amp; Integridade</h3>
          </div>
          <span class="small muted">Techs: Armas +${wpnPct}% · Escudos +${shdPct}% · Blindagem +${armPct}%</span>
        </div>
        <div class="stack" style="gap:8px">
          ${combatantDefs.map(def => {
            const qty = Number(state.barracks?.[def.id]) || 0;
            const st = typeof getUnitEffectiveStats === 'function' ? getUnitEffectiveStats(def) : {
              atk: Math.round((def.atk || 20) * (1 + wpnPct / 100)),
              shield: Math.round((def.shield || 10) * (1 + shdPct / 100)),
              integrity: Math.round((((def.cost?.metal || 200) + (def.cost?.crystal || 100)) / 10) * (1 + armPct / 100)),
              speed: def.speed || 5000,
              cargo: def.cargo || 50
            };
            const rfMap = (typeof rapidFireRules !== 'undefined' && rapidFireRules[def.id]) ? rapidFireRules[def.id] : {};
            const rfTxt = Object.keys(rfMap).length
              ? Object.entries(rfMap).map(([tk, rv]) => `${enemyNames[tk] || tk}: <b>x${rv}</b> (${Math.round(((rv - 1) / rv) * 100)}%)`).join(' · ')
              : '<span class="muted">Sem bônus de tiro rápido</span>';
            return `
              <div class="item" style="flex-direction:column;align-items:stretch;background:rgba(15,23,42,0.82)">
                <div class="row">
                  <div class="row" style="gap:10px">
                    <div class="ogx-submenu-art" style="width:42px;height:42px">${getUnitArtSvg(def.id)}</div>
                    <div>
                      <b>${def.icon} ${def.name}</b> <span class="tag">No Quartel: ${fmt(qty)}</span>
                      <div class="item-sub">${def.role}</div>
                    </div>
                  </div>
                  <div class="small" style="text-align:right">
                    <div>⚔️ Atq: <b class="c-gold">${fmt(st.atk)}</b> · 🛡️ Esc: <b class="c-cyan">${fmt(st.shield)}</b></div>
                    <div class="muted">❤️ Int: <b>${fmt(st.integrity)}</b> · 🚀 Vel: <b>${fmt(st.speed)}</b> · 📦 Carga: <b>${fmt(st.cargo)}</b></div>
                  </div>
                </div>
                <div class="small c-cyan" style="margin-top:6px;padding:4px 7px;background:rgba(8,14,26,0.75);border-radius:4px">
                  ⚡ <b>Tiro Rápido:</b> ${rfTxt}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;
}

function renderSpecialForcesTab() {
  const members = state.specialForces;
  const canRecruit = members.length < 5 && state.resources.credits >= 420;
  const canTrain = state.resources.credits >= 45;

  return `
    <div class="grid">
      <section class="card span-12">
        <div class="row">
          <div>
            <div class="eyebrow">Guarda Pessoal · Bônus em Ataques Cirúrgicos</div>
            <div class="stat">${members.length} / 5 Mutantes</div>
          </div>
          <button class="primary" onclick="recruitSpecialForce()" ${!canRecruit ? 'disabled' : ''}>${members.length >= 5 ? 'Esquadrão completo' : 'Recrutar mutante · 420 Zeni Imperial'}</button>
        </div>
      </section>
      ${members.length ? members.map(m => {
        const race = getRaceDef(m.race);
        return `
          <section class="card span-6">
            <div class="row">
              <div class="row" style="gap:10px">
                <div class="soldier-avatar">${getRacePortraitSvg(m.race)}</div>
                <div>
                  <b>${m.name}</b>
                  <div class="item-sub">${race.name} · ${m.specialty} · Nv.${m.level}</div>
                </div>
              </div>
              <span class="tag ${m.isLeader ? 'gold' : 'blue'}">${m.isLeader ? 'Líder' : 'Elite'}</span>
            </div>
            <div class="row small" style="margin-top:8px"><span>Poder</span><b>${fmt(unitPower(m))}</b></div>
            <div class="actions" style="margin-top:8px">
              ${!m.isLeader ? `<button class="good" onclick="setSpecialForceLeader(${m.id})">Nomear Líder</button>` : ''}
              <button onclick="trainUnit(${m.id})" ${!canTrain || m.status !== 'Disponível' ? 'disabled' : ''}>Treinar · 45 cr</button>
            </div>
          </section>
        `;
      }).join('') : '<div class="card span-12 empty">Nenhuma Força Especial contratada ainda.</div>'}
    </div>
  `;
}

function renderGeneralsTab() {
  const rightHand = state.generals.find(g => g.role === 'right_hand');
  const leftHand = state.generals.find(g => g.role === 'left_hand');
  const slots = [
    { role: 'right_hand', label: 'Braço Direito', gen: rightHand },
    { role: 'left_hand', label: 'Braço Esquerdo', gen: leftHand }
  ];
  const canTrain = state.resources.credits >= 45;
  const rouletteCost = typeof GENERAL_ROULETTE_COST !== 'undefined' ? GENERAL_ROULETTE_COST : 750;

  return `
    <div class="grid">
      <section class="card span-12" style="border-color:rgba(250,204,21,0.45)">
        <div class="row">
          <div>
            <div class="eyebrow">Roleta &amp; Provação de Comando DBZ</div>
            <h3>🎰 Sorteio de Generais &amp; Contratos por Desafio</h3>
          </div>
          <button class="primary" onclick="openGeneralRouletteModal()" ${state.resources.credits < rouletteCost ? 'disabled' : ''}>
            🎰 Girar Roleta (${fmt(rouletteCost)} Zeni)
          </button>
        </div>
        <p class="small muted" style="margin-top:6px">
          Cada general sorteado na roleta permanece por apenas <b>3 combates iniciais</b>. Para selecioná-lo oficialmente por <b>5 combates</b>, você precisa completar o <b>Desafio de Conquista</b> dele e pagar sua taxa de contratação em Zeni Imperial.
        </p>
      </section>

      ${slots.map(slot => {
        const g = slot.gen;
        if (!g) {
          return `
            <section class="card span-6">
              <div class="row"><h3>⚔ Vaga: ${slot.label}</h3><span class="tag red">Vago</span></div>
              <p class="muted small">Nenhum General designado para ${slot.label}.</p>
              <button class="primary" onclick="openGeneralRouletteModal('${slot.role}')" ${state.resources.credits < rouletteCost ? 'disabled' : ''}>
                🎰 Sortear para ${slot.label} (${fmt(rouletteCost)} Zeni)
              </button>
            </section>
          `;
        }
        if (typeof ensureGeneralContractFields === 'function') ensureGeneralContractFields(g);
        const race = getRaceDef(g.race);
        const spec = getGeneralSpecialty(g);
        const busy = g.status !== 'Disponível';
        const remBattles = Math.max(0, Number(g.battlesRemaining) || 0);
        const isHired = g.contractMode === 'hired';
        const challengeDone = Boolean(g.challenge?.completed);
        const hireCost = Math.max(600, Number(g.hireCost) || 1200);
        const progressText = typeof getGeneralChallengeProgressText === 'function' ? getGeneralChallengeProgressText(g) : '';

        return `
          <section class="card span-6" style="border-color:${isHired ? 'rgba(34,197,94,0.45)' : 'rgba(250,204,21,0.35)'}">
            <div class="row">
              <div class="row" style="gap:10px">
                <div class="soldier-avatar">${getRacePortraitSvg(g.race)}</div>
                <div>
                  <b>${g.name}</b>
                  <div class="item-sub">${slot.label} · ${race.name} · Nv.${g.level}</div>
                </div>
              </div>
              <div class="row" style="gap:5px;flex-wrap:wrap;justify-content:flex-end">
                <span class="tag ${remBattles > 0 ? (isHired ? 'green' : 'gold') : 'red'}">
                  ${isHired ? `Contratado: ${remBattles}/5 combates` : `Teste Inicial: ${remBattles}/3 combates`}
                </span>
                <span class="tag ${busy ? 'gold' : 'green'}">${g.status}</span>
              </div>
            </div>

            <div class="item" style="margin-top:8px;flex-direction:column;align-items:flex-start">
              <b>${spec.name}</b>
              <div class="item-sub">${g.bio || spec.desc}</div>
            </div>

            <div class="item" style="margin-top:6px;flex-direction:column;align-items:flex-start;background:rgba(15,23,42,0.85);border-color:${challengeDone ? 'rgba(34,197,94,0.45)' : 'rgba(168,85,247,0.35)'}">
              <div class="row small" style="width:100%">
                <b class="${challengeDone ? 'c-green' : 'c-gold'}">🏆 Desafio: ${g.challenge?.title || 'Provação'}</b>
                <span class="tag ${challengeDone ? 'green' : 'gold'}">${challengeDone ? 'Concluído ✓' : 'Em Progresso'}</span>
              </div>
              <div class="item-sub">${g.challenge?.desc || ''}</div>
              <div class="small" style="margin-top:4px;color:${challengeDone ? '#4ade80' : '#38bdf8'}">${progressText}</div>
            </div>

            <div class="row small" style="margin-top:8px"><span>Poder de Comando</span><b>${fmt(unitPower(g))}</b></div>

            <div class="actions" style="margin-top:8px;justify-content:flex-start">
              <button class="good" onclick="hireOrRenewGeneralContract(${g.id})" ${busy || !challengeDone || state.resources.credits < hireCost ? 'disabled' : ''}>
                ✍️ ${isHired ? 'Renovar' : 'Escolher'} (5 Combates · ${fmt(hireCost)} Zeni)
              </button>
              <button onclick="openGeneralRouletteModal('${slot.role}')" ${busy || state.resources.credits < rouletteCost ? 'disabled' : ''}>
                🎰 Trocar na Roleta (${fmt(rouletteCost)} Zeni)
              </button>
              <button onclick="trainUnit(${g.id})" ${busy || !canTrain ? 'disabled' : ''}>Treinar · 45 cr</button>
              <button onclick="dismissGeneral(${g.id})" ${busy ? 'disabled' : ''}>Dispensar</button>
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;
}

function setGalaxySectorView(u, g) {
  window.galaxyViewUniverse = Math.max(1, Math.min(MAX_UNIVERSES, Math.floor(Number(u) || 1)));
  window.galaxyViewGalaxy = Math.max(1, Math.min(MAX_GALAXIES, Math.floor(Number(g) || 1)));
  render();
}

function stepGalaxySector(deltaU, deltaG) {
  const ms = state?.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  let u = Number(window.galaxyViewUniverse ?? ms.universe) || 1;
  let g = Number(window.galaxyViewGalaxy ?? ms.galaxy) || 1;
  u = Math.max(1, Math.min(MAX_UNIVERSES, u + deltaU));
  g = g + deltaG;
  if (g < 1) {
    if (u > 1) { u -= 1; g = MAX_GALAXIES; } else { g = 1; }
  } else if (g > MAX_GALAXIES) {
    if (u < MAX_UNIVERSES) { u += 1; g = 1; } else { g = MAX_GALAXIES; }
  }
  setGalaxySectorView(u, g);
}

function galaxyPage() {
  const ms = state?.mothershipCoords || { universe: 1, galaxy: 1, system: 1 };
  const viewU = Math.max(1, Math.min(MAX_UNIVERSES, Math.floor(Number(window.galaxyViewUniverse ?? ms.universe) || 1)));
  const viewG = Math.max(1, Math.min(MAX_GALAXIES, Math.floor(Number(window.galaxyViewGalaxy ?? ms.galaxy) || 1)));
  window.galaxyViewUniverse = viewU;
  window.galaxyViewGalaxy = viewG;

  const availGens = state.generals.filter(g => g.status === 'Disponível' && (Number(g.battlesRemaining ?? 3) > 0)).length;
  const availCombatants = totalCombatantsCount();
  const availSpies = state.barracks.spy || 0;
  const availArks = Math.max(0, Number(state.barracks?.imperial_ark) || 0);
  const sectorPlanets = getGalaxySectorPlanets(viewU, viewG);
  const jumpCost = typeof getMothershipJumpFuelCost === 'function' ? getMothershipJumpFuelCost(viewU, viewG, 1) : 50;
  const msInThisSector = ms.universe === viewU && ms.galaxy === viewG;

  const rowsHtml = [];
  for (let slot = 1; slot <= GALAXY_SLOTS; slot++) {
    const isMsHere = ms.universe === viewU && ms.galaxy === viewG && ms.system === slot;
    const ownedCol = (state.planets || []).find(col => {
      const m = /^\[(\d+):(\d+):(\d+)\]$/.exec(col.coords || '');
      if (m) return Number(m[1]) === viewU && Number(m[2]) === viewG && Number(m[3]) === slot;
      return (col.universe === viewU && col.galaxy === viewG && (col.slot || col.system) === slot);
    });
    const rivalTargets = typeof getOtherPlayersAtSlot === 'function' ? getOtherPlayersAtSlot(viewU, viewG, slot) : [];
    const hostPlanet = sectorPlanets.find(p => (p.slot || p.system) === slot);

    if (rivalTargets.length > 0) {
      rivalTargets.forEach(rt => {
        const isMsTarget = rt.targetType === 'mothership';
        const colId = rt.colony?.planetId || '';
        rowsHtml.push(`
          <tr style="background:rgba(239,68,68,0.12)">
            <td><b>${slot}</b></td>
            <td>
              <b>${isMsTarget ? '🛸' : '🪐'} ${rt.label}</b>
              <span class="tag red" style="margin-left:4px">JOGADOR PvP</span>
              <div class="small muted">Comandante: <b>${rt.player.name}</b> · Nv.${rt.player.level || 1} · ★ ${fmt(rt.player.points || 0)} pts</div>
            </td>
            <td>
              <div class="small">${isMsTarget ? 'Nave-Mãe Rival' : `Colônia (${rt.colony?.usedFields || 5}/${rt.colony?.fields || 160} campos)`}</div>
              <div class="small muted">Domo Nv.${rt.imperialDome || 0} · Ferro Nv.${rt.ironDome || 0}</div>
            </td>
            <td><span class="tag gold">Comandante Rival</span></td>
            <td style="text-align:right;white-space:nowrap">
              <button class="small" onclick="executePvpEspionage('${rt.player.id}','${rt.targetType}','${colId}')" ${availSpies < 1 ? 'disabled' : ''} title="Espionar jogador">🕵️ Espionar</button>
              <button class="small primary" onclick="openPvpAttackModal('${rt.player.id}','${rt.targetType}','${colId}')" ${availArks < 1 ? 'disabled' : ''} title="Atacar e saquear recursos">⚔️ Atacar</button>
              <button class="small" onclick="openPvpMessageModal('${rt.player.id}')" title="Enviar mensagem">📨</button>
            </td>
          </tr>
        `);
      });
      continue;
    }

    if (isMsHere && !ownedCol && !hostPlanet) {
      rowsHtml.push(`
        <tr style="background:rgba(168,85,247,0.14)">
          <td><b>${slot}</b></td>
          <td>🛸 <b>Nave-Mãe Imperial</b> <span class="tag gold">Posição Atual [${viewU}:${viewG}:${slot}]</span></td>
          <td><span class="muted small">Base Móvel (Estilo Lua)</span></td>
          <td><span class="tag green">Comando Ativo</span></td>
          <td style="text-align:right"><button class="small" onclick="selectWorldContext('homeworld', 'dashboard')">Gerenciar Nave</button></td>
        </tr>
      `);
      continue;
    }

    if (ownedCol) {
      const usedF = typeof getColonyUsedFields === 'function' ? getColonyUsedFields(ownedCol) : 5;
      const maxF = ownedCol.fields || 160;
      rowsHtml.push(`
        <tr style="background:rgba(34,197,94,0.10)">
          <td><b>${slot}</b></td>
          <td>
            🪐 <b>${ownedCol.name}</b> <span class="muted small">[${viewU}:${viewG}:${slot}]</span>
            ${isMsHere ? '<span class="tag gold" style="margin-left:4px">🛸 Nave-Mãe em Órbita</span>' : ''}
          </td>
          <td><span class="small">${usedF}/${maxF} campos</span></td>
          <td><span class="tag green">Sob Domínio</span></td>
          <td style="text-align:right">
            <button class="small primary" onclick="selectWorldContext('${ownedCol.planetId}', 'base')">Administrar</button>
          </td>
        </tr>
      `);
      continue;
    }

    if (hostPlanet) {
      const p = hostPlanet;
      const sold = isPlanetSold(p.id);
      const activeCamp = state.campaigns.find(c => c.planetId === p.id && c.status === 'active');
      const activeRecon = state.expeditions.some(e => e.planetId === p.id && e.status === 'Em andamento');
      const intel = state.intelReports[p.id];
      const limits = getPlanetTroopLimits(p);
      const canPlan = !sold && !activeCamp && availGens >= 1;

      const statusBadge = sold
        ? '<span class="tag blue">Vendido</span>'
        : activeCamp
          ? `<span class="tag gold">Campanha Fase ${activeCamp.phase}/5</span>`
          : activeRecon
            ? '<span class="tag blue">Espionando...</span>'
            : `<span class="tag red">Hostil · ${p.defenderName}</span>`;

      rowsHtml.push(`
        <tr>
          <td><b>${slot}</b></td>
          <td>
            <div style="display:flex;align-items:center;gap:8px">
              <div style="width:26px;height:26px;flex-shrink:0">${getPlanetArtSvg(p.isProcedural ? 'kryos' : p.id)}</div>
              <div>
                <b>${p.name}</b> <span class="muted small">[${viewU}:${viewG}:${slot}] · ${p.fields || 170} campos</span>
                ${isMsHere ? '<span class="tag gold" style="margin-left:4px">🛸 Nave-Mãe em Órbita</span>' : ''}
                <div class="small muted">${p.kind}${p.unlocksTech ? ` · <b class="c-cyan">Desbloqueia: ${p.unlocksTech}</b>` : ''}</div>
              </div>
            </div>
          </td>
          <td>
            <div class="small"><b>${fmt(limits.area)} km²</b> (${limits.minTroops}–${limits.maxTroops} tropas)</div>
            <div class="small muted">Poder: ${intel ? `<b class="c-gold">${fmt(intel.estimatedPower)}</b>` : 'Desconhecido'}</div>
          </td>
          <td>${statusBadge}</td>
          <td style="text-align:right;white-space:nowrap">
            ${!sold && !activeCamp ? `<button class="small" onclick="openReconModal('${p.id}')" ${activeRecon || availSpies < 1 ? 'disabled' : ''}>🕵️ Espionar</button>` : ''}
            ${sold
              ? '<button class="small" disabled>Vendido</button>'
              : activeCamp
                ? `<button class="small primary" onclick="showPage('expeditions')">Fase ${activeCamp.phase}</button>`
                : `<button class="small primary" onclick="openExpeditionModal('${p.id}')" ${!canPlan ? 'disabled' : ''}>⚔️ Invadir (${availArks} Arcas)</button>`}
          </td>
        </tr>
      `);
      continue;
    }

    rowsHtml.push(`
      <tr style="opacity:0.55">
        <td>${slot}</td>
        <td colspan="3" class="small muted">— Espaço profundo [${viewU}:${viewG}:${slot}] —</td>
        <td style="text-align:right">
          <button class="small" onclick="moveMothership(${viewU}, ${viewG}, ${slot})" title="Posicionar Nave-Mãe nesta órbita">🛸 Posicionar Aqui</button>
        </td>
      </tr>
    `);
  }

  return `
    <div class="ogx-sec-banner" style="background-image:url('${SCENE_BACKDROPS.galaxy}');background-size:cover;background-position:center">
      <div class="banner-top">
        <h2>Galáxia · 7 Universos × 400 Galáxias</h2>
        <span class="tag gold">🛸 Nave-Mãe em [${ms.universe}:${ms.galaxy}:${ms.system}]</span>
      </div>
      <div class="ogx-sec-strip">
        <span>Espiões: <b>${availSpies}</b></span>
        <span>Combatentes: <b>${fmt(availCombatants)}</b></span>
        <span>Arcas: <b>${availArks}</b> (<b>${fmt(getArkTroopSlotCapacity())}</b> slots)</span>
        <span>Comandantes Online: <b>${Object.keys(window.mpState?.players || {}).length || 1}</b></span>
        <button type="button" class="small gold" onclick="openGlobalRankingModal()">🏆 Ranking PvP</button>
        <button type="button" class="small" onclick="mpSyncNow(false)">🔄 Sincronizar</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:12px">
      <div class="row" style="flex-wrap:wrap;gap:10px;align-items:center">
        <div class="row" style="gap:6px;align-items:center">
          <span class="small muted">Universo (1–7):</span>
          <button class="small" onclick="stepGalaxySector(-1, 0)">◀</button>
          <input type="number" min="1" max="7" value="${viewU}" style="width:58px;text-align:center" onchange="setGalaxySectorView(this.value, ${viewG})">
          <button class="small" onclick="stepGalaxySector(1, 0)">▶</button>
        </div>

        <div class="row" style="gap:6px;align-items:center">
          <span class="small muted">Galáxia (1–400):</span>
          <button class="small" onclick="stepGalaxySector(0, -1)">◀</button>
          <input type="number" min="1" max="400" value="${viewG}" style="width:74px;text-align:center" onchange="setGalaxySectorView(${viewU}, this.value)">
          <button class="small" onclick="stepGalaxySector(0, 1)">▶</button>
        </div>

        <div class="actions" style="margin-left:auto">
          <button class="small" onclick="setGalaxySectorView(${ms.universe}, ${ms.galaxy})">📍 Ir para Nave-Mãe [${ms.universe}:${ms.galaxy}]</button>
          <button class="small gold" onclick="moveMothership(${viewU}, ${viewG}, 1)" ${msInThisSector ? 'disabled' : ''}>
            ${msInThisSector ? '🛸 Nave-Mãe neste Setor' : `🛸 Mover Nave-Mãe para [${viewU}:${viewG}:1] (${fmt(jumpCost)} ♨)`}
          </button>
        </div>
      </div>

      <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.18)">
        <div class="small muted" style="margin-bottom:6px">🧭 <b>Mundos Estratégicos &amp; Desbloqueio de Pesquisas</b> (clique para navegar até o setor):</div>
        <div class="actions" style="justify-content:flex-start;flex-wrap:wrap;gap:6px">
          ${corePlanetDefs.map(cp => {
            const isOwned = (state.planets || []).some(x => x.planetId === cp.id);
            return `<button class="small ${isOwned ? 'green' : ''}" onclick="setGalaxySectorView(${cp.universe}, ${cp.galaxy})" title="${cp.unlocksTech || cp.kind}">${isOwned ? '✔ ' : '🪐 '}${cp.name} [${cp.universe}:${cp.galaxy}:${cp.slot}]</button>`;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="row" style="margin-bottom:8px">
        <h3>Sistema Estelar [${viewU}:${viewG}] · Posições 1 a 15</h3>
        <span class="small muted">Mover a Nave-Mãe para o setor reduz o combustível e tempo de voo das missões</span>
      </div>
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr class="small muted" style="text-align:left;border-bottom:1px solid rgba(148,163,184,0.2)">
              <th style="padding:6px 4px">Pos.</th>
              <th style="padding:6px 4px">Planeta / Nave-Mãe</th>
              <th style="padding:6px 4px">Dimensão &amp; Defesa</th>
              <th style="padding:6px 4px">Estado</th>
              <th style="padding:6px 4px;text-align:right">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml.join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function expeditionsPage() {
  processExpeditions();
  const activeCamps = state.campaigns.filter(c => c.status === 'active');
  const activeRecons = state.expeditions.filter(e => e.status === 'Em andamento');
  const intelList = Object.values(state.intelReports);
  const battleList = Array.isArray(state.battleReports) ? state.battleReports : [];
  const tabs = [
    { id: 'campaigns', label: `⚔ Campanhas & Ocupação (${activeCamps.length})` },
    { id: 'combat_reports', label: `📊 Relatórios de Combate (${battleList.length})` },
    { id: 'recon', label: `🕵️ Relatórios de Inteligência (${intelList.length})` },
    { id: 'logs', label: '📜 Histórico Imperial' }
  ];
  const tabsHtml = `<div class="tabs">${tabs.map(t => `<button class="${opsSubTab === t.id ? 'active' : ''}" onclick="setOpsSubTab('${t.id}')">${t.label}</button>`).join('')}</div>`;
  let body = '';
  if (opsSubTab === 'campaigns') body = renderCampaignsTab(activeCamps);
  else if (opsSubTab === 'combat_reports') body = renderBattleReportsTab(battleList);
  else if (opsSubTab === 'recon') body = renderIntelTab(intelList, activeRecons);
  else body = renderHistoryTab();
  return head('Central de Operações Imperiais', 'Comando de Campanhas Planetárias', 'Gerencie espionagem, batalhas por objetivos, ocupação territorial e avaliação comercial.') + tabsHtml + body;
}

function renderCampaignsTab(activeCamps) {
  if (!activeCamps.length) {
    return `
      <div class="card span-12 empty">
        Nenhuma campanha militar ativa no momento.<br><br>
        <button class="primary" onclick="showPage('galaxy')">Ir para a Galáxia iniciar Reconhecimento ou Invasão</button>
      </div>
    `;
  }

  const classifyCamp = c => {
    if (c.phase === 3 && typeof isCampaignInTransit === 'function' && isCampaignInTransit(c)) return 'transit';
    if (c.phase === 3) return 'combat';
    return 'pacification';
  };
  const filteredCamps = activeCamps.length >= 2 && campaignPhaseFilter !== 'all'
    ? activeCamps.filter(c => classifyCamp(c) === campaignPhaseFilter)
    : activeCamps;

  const filterBarHtml = activeCamps.length >= 2 ? `
    <div class="card" style="padding:8px 10px">
      <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
        <span class="small muted">Operações simultâneas: <b>${activeCamps.length}</b> · Filtrar por etapa:</span>
        <div class="actions" style="gap:5px">
          <button type="button" class="small ${campaignPhaseFilter === 'all' ? 'primary' : ''}" onclick="setCampaignPhaseFilter('all')">Todas (${activeCamps.length})</button>
          <button type="button" class="small ${campaignPhaseFilter === 'transit' ? 'primary' : ''}" onclick="setCampaignPhaseFilter('transit')">🚀 Em Trânsito (${activeCamps.filter(x => classifyCamp(x) === 'transit').length})</button>
          <button type="button" class="small ${campaignPhaseFilter === 'combat' ? 'primary' : ''}" onclick="setCampaignPhaseFilter('combat')">⚔️ Em Combate (${activeCamps.filter(x => classifyCamp(x) === 'combat').length})</button>
          <button type="button" class="small ${campaignPhaseFilter === 'pacification' ? 'primary' : ''}" onclick="setCampaignPhaseFilter('pacification')">🕊️ Pacificação (${activeCamps.filter(x => classifyCamp(x) === 'pacification').length})</button>
        </div>
      </div>
    </div>
  ` : '';

  if (!filteredCamps.length) {
    return `<div class="stack">${filterBarHtml}<div class="card span-12 empty">Nenhuma campanha nesta categoria de filtro.</div></div>`;
  }

  return `<div class="stack">${filterBarHtml}${filteredCamps.map(c => {
    const strat = strategyDefs.find(s => s.id === c.strategyId) || strategyDefs[0];
    const totalTroops = getCampaignTotalTroops(c);
    const troopBadges = combatantDefs
      .filter(d => (c.units[d.id] || 0) > 0)
      .map(d => `<span class="tag">${d.icon} ${d.name}: ${c.units[d.id]}</span>`)
      .join(' ');

    // FASE 3: DESLOCAMENTO EM CÁPSULAS & SUPRESSÃO TERRESTRE
    if (c.phase === 3) {
      const inTransit = typeof isCampaignInTransit === 'function' && isCampaignInTransit(c);
      if (inTransit) {
        const remTransit = Math.max(0, (c.transitFinish || now()) - now());
        const tDur = Math.max(1000, c.transitDuration || 10000);
        const tPct = Math.min(100, Math.max(5, Math.round(((now() - (c.transitStart || now())) / tDur) * 100)));
        const pods = c.podsCount || Math.max(1, Math.ceil(totalTroops / 5));
        return `
          <section class="card span-12" style="border-color:rgba(56,189,248,0.5)">
            <div class="row">
              <div>
                <div class="eyebrow">Deslocamento Espacial → Inserção Terrestre</div>
                <h3>🚀 Rota Base [1:1:1] → ${c.planetName} ${c.coords || ''} · General ${c.generalName}</h3>
              </div>
              <span class="tag cyan">Em Trânsito · ${pods} Cápsula(s)</span>
            </div>
            <p class="small muted" style="margin:8px 0">
              Suas tropas estão viajando em <b>${pods} Cápsula(s) de Assalto</b> rumo à superfície de <b>${c.planetName}</b>. O combate terrestre começa assim que o pouso for concluído.
            </p>
            <div class="row small"><span>Progresso da rota</span><b>Chegada em ${formatRemainingTime(remTransit)}</b></div>
            <div class="bar" style="margin:6px 0 10px"><i style="width:${tPct}%"></i></div>
            <div class="row small"><span>Legião embarcada</span><b>${fmt(totalTroops)} combatentes · ${troopBadges || 'Unidades'}</b></div>
            <div class="log-box" style="margin-top:8px">${(c.battleLog || []).map(x => `<div class="log">${x}</div>`).join('')}</div>
          </section>
        `;
      }
      if (typeof ensureCampaignCombatState === 'function') ensureCampaignCombatState(c);
      const nextObj = c.objectives.find(o => !o.done);
      const defList = Object.values(c.defenders || {});
      const debrisM = Math.floor(c.debris?.metal || 0);
      const debrisC = Math.floor(c.debris?.crystal || 0);
      const hasDebris = debrisM > 0 || debrisC > 0;
      const rep = c.lastBattleReport;
      return `
        <section class="card span-12">
          <div class="row">
            <div>
              <div class="eyebrow">Fase 3 de 5 · Combate Tático em Rodadas (Estilo OGame)</div>
              <h3>Operação ${c.planetName} · General ${c.generalName}</h3>
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap">
              <span class="tag green">🎯 Pouso concluído — pronto para simular combate</span>
              <span class="tag gold">${strat.icon} ${strat.name}</span>
            </div>
          </div>

          <div class="grid" style="margin-top:8px">
            <div class="span-6">
              <div class="row small"><span>Resistência Planetária</span><b>${c.resistanceHp}%</b></div>
              <div class="bar"><i style="width:${Math.max(0, Math.min(100, c.resistanceHp))}%"></i></div>
            </div>
            <div class="span-6">
              <div class="row small"><span>Integridade da Infraestrutura</span><b>${c.infrastructureHealth}%</b></div>
              <div class="bar"><i style="width:${Math.max(0, Math.min(100, c.infrastructureHealth))}%"></i></div>
            </div>
          </div>

          <div class="grid" style="margin-top:8px">
            <div class="span-6">
              <div class="item" style="height:100%;flex-direction:column;align-items:flex-start">
                ${(() => {
                  const ri = typeof getConqueredRacesCount === 'function' ? getConqueredRacesCount() : { displayCount: 0, powerBonus: 0 };
                  const lStats = c.includeCommander && typeof getSupremeLeaderCombatStats === 'function' ? getSupremeLeaderCombatStats() : null;
                  const cmdTag = lStats ? ` · 👑 <b>${state.profile?.name || 'Líder Supremo'}</b> (⚔️${fmt(lStats.atk)}/🛡️${fmt(lStats.shield)} · Dominação pelo Medo)` : '';
                  return `<b>🛡️ Força Imperial em Campo (${fmt(totalTroops)} combatentes · ${ri.displayCount} Raças Conquistadas +${Math.round(ri.powerBonus * 100)}%${cmdTag}):</b>`;
                })()}
                <div class="actions" style="justify-content:flex-start;margin-top:5px">${troopBadges || '<span class="muted small">Sem tropas</span>'}</div>
                <div class="item-sub" style="margin-top:6px">
                  Saque acumulado: <b>⛏ ${fmt(c.lootedTotal?.metal || 0)} · ⚡ ${fmt(c.lootedTotal?.crystal || 0)} · ♨ ${fmt(c.lootedTotal?.fuel || 0)}</b>
                </div>
              </div>
            </div>
            <div class="span-6">
              <div class="item" style="height:100%;flex-direction:column;align-items:flex-start">
                <b>🗼 Guarnição &amp; Defesas de ${c.planetName}:</b>
                <div class="stack" style="gap:4px;margin-top:5px;width:100%">
                  ${defList.map(d => `
                    <div class="row small" style="padding:3px 6px;background:rgba(15,23,42,0.72);border-radius:4px">
                      <span>${d.icon} <b class="${d.count > 0 ? 'c-red' : 'muted'}">${d.name}: ${d.count}/${d.maxCount}</b></span>
                      <span class="muted">⚔️ <b class="c-gold">${fmt(d.atk || 0)}</b> · 🛡️ <b class="c-cyan">${fmt(d.shield || 0)}</b></span>
                    </div>
                  `).join('')}
                </div>
                <div class="item-sub" style="margin-top:6px">
                  Campo de Destroços: <b class="c-cyan">⛏ ${fmt(debrisM)} · ⚡ ${fmt(debrisC)}</b>
                </div>
              </div>
            </div>
          </div>

          <div class="item" style="margin:8px 0;flex-direction:column;align-items:flex-start">
            <b>Objetivos Militares:</b>
            <div style="margin-top:5px">
              ${c.objectives.map(o => `<div class="small" style="margin-bottom:3px">${o.done ? '✅' : '🎯'} <span class="${o.done ? 'muted' : ''}">${o.name}</span></div>`).join('')}
            </div>
            <div class="item-sub" style="margin-top:4px">
              Próximo Alvo: <b>${nextObj ? nextObj.name : 'Finalizando'}</b> · Unidades recomendadas: <b>${nextObj ? nextObj.recommended : 'Todas'}</b>
            </div>
          </div>

          <div class="actions" style="justify-content:flex-start;margin-bottom:8px">
            <button class="primary" onclick="advanceCampaignBattle(${c.id}, 'assault')">⚔ Simular Combate (5 Rodadas)</button>
            <button class="good" onclick="collectCampaignDebris(${c.id})" ${!hasDebris ? 'disabled' : ''}>♻️ Reciclar Destroços (${fmt(debrisM)}⛏ / ${fmt(debrisC)}⚡ · ${fmt(state.barracks?.recycler || 0)} Recicl.)</button>
            <button onclick="reinforceCampaign(${c.id})" ${state.resources.fuel < 60 ? 'disabled' : ''}>🚀 Reforços (60 ♨)</button>
            <button onclick="advanceCampaignBattle(${c.id}, 'freeza')" ${c.freezaIntervened || state.resources.credits < 1200 ? 'disabled' : ''}>☠️ Intervenção de Freeza (1.200 cr)</button>
            <button onclick="retreatCampaign(${c.id})">🏳️ Recuar</button>
          </div>

          ${rep ? `
            <div class="card" style="margin-bottom:8px;background:#080c14;border-color:rgba(56,189,248,0.4)">
              <div class="row" style="margin-bottom:6px">
                <b>📊 Relatório de Combate (${rep.roundsCount} rodadas · ${rep.timestamp})</b>
                <div class="row" style="gap:6px">
                  ${rep.id ? `<button class="small" onclick="openBattleReportModal(${rep.id})">Abrir Relatório OGame</button>` : ''}
                  <span class="tag ${rep.outcome === 'Vitória Decisiva' ? 'green' : 'gold'}">${rep.outcome}</span>
                </div>
              </div>
              <div class="stack" style="gap:4px;margin-bottom:6px">
                ${(rep.rounds || []).map(rd => `
                  <div class="row small" style="padding:3px 6px;background:rgba(15,23,42,0.75);border-radius:4px">
                    <span><b>Rodada ${rd.round}:</b> ${rd.totalShotsFired ? `<b>${fmt(rd.totalShotsFired)}</b> tiros (<span class="c-cyan">+${fmt(rd.extraRapidShots || 0)} tiro rápido</span>) · ` : ''}Império dispara <b class="c-gold">${fmt(rd.atkFired)}</b> (escudos absorvem ${fmt(rd.enemyShieldAbsorbed)}, dano direto <b class="c-green">${fmt(rd.enemyHullHit)}</b>)</span>
                    <span>Defesa revida <b class="c-red">${fmt(rd.defFired)}</b> (escudos absorvem ${fmt(rd.alliedShieldAbsorbed)})</span>
                  </div>
                `).join('')}
                ${rep.rapidFireTriggers && Object.keys(rep.rapidFireTriggers).length ? `
                  <div class="small c-cyan" style="padding:4px 6px;background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.25);border-radius:4px">
                    ⚡ <b>Tiro Rápido ativado:</b> ${Object.entries(rep.rapidFireTriggers).map(([k, v]) => `${k} (+${fmt(v)} tiros)`).join(' · ')}
                  </div>
                ` : ''}
              </div>
              <div class="row small" style="flex-wrap:wrap;gap:8px">
                <span>Defesas abatidas: <b class="c-green">${Object.keys(rep.enemyLosses || {}).length ? Object.entries(rep.enemyLosses).map(([k, v]) => `${v}x ${k}`).join(', ') : 'Nenhuma'}</b></span>
                <span>Baixas imperiais: <b class="c-red">${Object.keys(rep.alliedLosses || {}).length ? Object.entries(rep.alliedLosses).map(([k, v]) => `${v}x ${k}`).join(', ') : '0 baixas'}</b></span>
              </div>
            </div>
          ` : ''}

          <div class="small muted" style="margin-bottom:5px">Alterar abordagem tática em campo:</div>
          <div class="actions" style="justify-content:flex-start;margin-bottom:8px">
            ${strategyDefs.map(s => `<button class="${s.id === c.strategyId ? 'primary' : ''}" style="padding:3px 7px;font-size:11px" onclick="switchCampaignStrategy(${c.id}, '${s.id}')">${s.icon} ${s.name}</button>`).join('')}
          </div>

          <div class="small muted" style="margin-bottom:4px">Diário de Combate:</div>
          <div class="stack">
            ${(c.battleLog || []).slice(0, 4).map(l => `<div class="log">${l}</div>`).join('')}
          </div>
        </section>
      `;
    }

    // FASE 4: OCUPAÇÃO E PACIFICAÇÃO (PATRULHA COM ESPIÃO + TROPAS x TEMPO)
    if (c.phase === 4) {
      const pDef = findPlanetDefById(c.planetId);
      const limits = pDef ? getPlanetTroopLimits(pDef) : { minTroops: 12, maxTroops: 45, area: 4000 };
      const pt = c.activePatrol && c.activePatrol.finish > now() ? c.activePatrol : null;

      let patrolPanelHtml = '';
      if (pt) {
        const remMs = Math.max(0, pt.finish - now());
        const pct = Math.min(100, Math.max(3, Math.round(((now() - pt.start) / Math.max(1, pt.durationMs)) * 100)));
        patrolPanelHtml = `
          <div class="card" style="margin:10px 0;border-color:rgba(56,189,248,0.55);background:rgba(15,23,42,0.85)">
            <div class="row" style="margin-bottom:6px">
              <b>🕵️ Patrulha de Pacificação em Andamento</b>
              <b class="c-cyan">⏱ ${formatRemainingTime(remMs)}</b>
            </div>
            <div class="row small" style="margin-bottom:4px">
              <span>Efetivo Destacado: <b>${pt.spies} Espião(ões) + ${fmt(pt.troopCount)} tropas</b> (${pt.durationSec}s)</span>
              <span>Chance de Sucesso: <b class="${pt.successChance >= 65 ? 'c-green' : 'c-gold'}">${pt.successChance}%</b></span>
            </div>
            <div class="bar"><i style="width:${pct}%"></i></div>
            <div class="small muted" style="margin-top:6px">
              Previsão ao encerrar o tempo: <b class="c-green">+${pt.estGainPos}% controle</b> (se positivo) ou <b class="c-red">-${pt.estLossNeg}% controle e risco de emboscada</b> (se negativo).
            </div>
          </div>
        `;
      } else {
        const draft = getPacificationDraft(c.id);
        const calc = calculatePacificationPatrolOutcome(c, pDef, draft);
        const availSpies = Math.max(0, Math.floor(Number(state.barracks?.spy) || 0));
        const troopRows = combatantDefs
          .filter(d => (c.units?.[d.id] || 0) > 0)
          .map(d => {
            const avail = Math.max(0, Math.floor(Number(c.units?.[d.id]) || 0));
            const curVal = Math.max(0, Math.floor(Number(draft.units?.[d.id]) || 0));
            return `
              <div class="row small" style="padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.12)">
                <span>${d.icon} <b>${d.name}</b> <span class="muted">(na guarnição: ${avail})</span></span>
                <div style="display:flex;align-items:center;gap:6px">
                  <input type="number" min="0" max="${avail}" value="${curVal}" style="width:68px;text-align:center"
                    onchange="setPacificationDraftUnit(${c.id}, '${d.id}', this.value)">
                  <button type="button" class="small" onclick="setPacificationDraftUnit(${c.id}, '${d.id}', ${avail})">Máx</button>
                </div>
              </div>
            `;
          }).join('');

        const canLaunch = availSpies >= 1 && calc.spies >= 1 && calc.troopCount >= calc.minTroops && calc.troopCount <= calc.maxTroops;

        patrolPanelHtml = `
          <div class="card" style="margin:10px 0;border-color:rgba(250,204,21,0.35)">
            <div class="row" style="margin-bottom:6px">
              <b>🛡️ Configurar Patrulha de Pacificação</b>
              <span class="tag gold">Capacidade do Planeta: ${calc.minTroops} a ${calc.maxTroops} tropas</span>
            </div>
            <p class="small muted" style="margin-bottom:8px">
              Monte uma patrulha com <b>no mínimo 1 Espião</b> (para mapear células rebeldes) + <b>tropas da guarnição</b> respeitando a capacidade de <b>${c.planetName}</b>, e escolha o <b>tempo de patrulha</b>.
            </p>

            <div class="grid" style="margin-bottom:8px">
              <div class="span-6">
                <div class="row small" style="margin-bottom:4px">
                  <span>🕵️ <b>Espiões na Patrulha</b> (mín. 1 · Quartel: ${availSpies})</span>
                </div>
                <input type="number" min="1" max="${Math.max(1, availSpies)}" value="${draft.spies}" style="width:100%"
                  onchange="setPacificationDraftSpies(${c.id}, this.value)">
              </div>
              <div class="span-6">
                <div class="row small" style="margin-bottom:4px">
                  <span>⏱ <b>Tempo de Patrulha no Planeta</b></span>
                </div>
                <select style="width:100%" onchange="setPacificationDraftDuration(${c.id}, this.value)">
                  ${PACIFICATION_DURATIONS.map(opt => `<option value="${opt.sec}" ${draft.durationSec === opt.sec ? 'selected' : ''}>${opt.label} (×${opt.timeMult.toFixed(2)})</option>`).join('')}
                </select>
              </div>
            </div>

            <div style="margin-bottom:8px">
              <div class="row small" style="margin-bottom:4px">
                <span>⚔️ <b>Tropas Escaladas (${calc.troopCount} / ${calc.maxTroops} máx · mín. ${calc.minTroops})</b></span>
                <button type="button" class="small" onclick="autoFillPacificationDraft(${c.id})">Preencher Capacidade Ideal</button>
              </div>
              ${troopRows || '<div class="small c-red">Nenhuma tropa disponível na guarnição local.</div>'}
            </div>

            <div class="item" style="flex-direction:column;align-items:stretch;gap:4px;margin-bottom:8px;background:rgba(15,23,42,0.7)">
              <div class="row small">
                <span>Índice de Força (Tropas × Espiões × Tempo)</span>
                <b>${fmt(calc.effectivePatrolScore)} / ${fmt(calc.requiredScore)} req.</b>
              </div>
              <div class="row small">
                <span>Probabilidade de Retorno Positivo</span>
                <b class="${calc.successChance >= 70 ? 'c-green' : calc.successChance >= 45 ? 'c-gold' : 'c-red'}">${calc.successChance}%</b>
              </div>
              <div class="row small">
                <span>Retorno Estimado ao Encerrar o Tempo</span>
                <span><b class="c-green">+${calc.estGainPos}% pacificação</b> vs <b class="c-red">-${calc.estLossNeg}% (emboscada)</b></span>
              </div>
            </div>

            <div class="actions" style="justify-content:flex-start">
              <button type="button" class="primary" onclick="startPacificationPatrol(${c.id})" ${!canLaunch ? 'disabled' : ''}>
                🕵️ Iniciar Patrulha (${calc.spies} Espião + ${calc.troopCount} Tropas · ${calc.durationSec}s)
              </button>
              ${c.lastBattleReport?.id ? `<button type="button" onclick="openBattleReportModal(${c.lastBattleReport.id})">📊 Relatório de Combate</button>` : ''}
            </div>
            ${availSpies < 1 ? '<div class="small c-red" style="margin-top:6px">⚠️ Treine pelo menos 1 Espião no Quartel da Nave-Mãe para iniciar a patrulha.</div>' : ''}
            ${calc.troopCount < calc.minTroops ? `<div class="small c-red" style="margin-top:6px">⚠️ Selecione pelo menos ${calc.minTroops} tropas para patrulhar este planeta.</div>` : ''}
            ${calc.troopCount > calc.maxTroops ? `<div class="small c-red" style="margin-top:6px">⚠️ Reduza o efetivo para no máximo ${calc.maxTroops} tropas.</div>` : ''}
          </div>
        `;
      }

      return `
        <section class="card span-12">
          <div class="row">
            <div>
              <div class="eyebrow">Fase 4 de 5 · Administração Militar &amp; Patrulha</div>
              <h3>Ocupação e Pacificação — ${c.planetName}</h3>
            </div>
            <span class="tag green">Capacidade: ${limits.minTroops}–${limits.maxTroops} tropas</span>
          </div>

          <div class="grid" style="margin-top:8px">
            <div class="span-6">
              <div class="row small"><span>Controle Imperial</span><b>${c.pacification}%</b></div>
              <div class="bar"><i style="width:${Math.max(0, Math.min(100, c.pacification))}%"></i></div>
            </div>
            <div class="span-6">
              <div class="row small"><span>Infraestrutura Preservada</span><b>${c.infrastructureHealth}%</b></div>
              <div class="bar"><i style="width:${Math.max(0, Math.min(100, c.infrastructureHealth))}%"></i></div>
            </div>
          </div>

          <div class="row small" style="margin:6px 0">
            <span>Resistência Clandestina</span>
            <b class="c-gold">${c.undergroundResistance}%</b>
          </div>

          <div class="item" style="margin:8px 0;flex-direction:column;align-items:flex-start">
            <b>Guarnição Ativa no Planeta (${fmt(totalTroops)} tropas):</b>
            <div class="actions" style="justify-content:flex-start;margin-top:5px">${troopBadges || '<span class="muted small">Sem tropas</span>'}</div>
          </div>

          ${patrolPanelHtml}

          <div class="stack">
            ${(c.battleLog || []).slice(0, 4).map(l => `<div class="log">${l}</div>`).join('')}
          </div>
        </section>
      `;
    }

    // FASE 5: AVALIAÇÃO COMERCIAL E DESTINO DO PLANETA
    const evalData = calculatePlanetEvaluation(c);
    return `
      <section class="card span-12">
        <div class="row">
          <div>
            <div class="eyebrow">Fase 5 de 5 · Avaliação Comercial Imperial</div>
            <h3>${c.planetName} — Aprovado para Comercialização</h3>
          </div>
          <span class="tag gold">Avaliação: ${fmt(evalData.total)} Zeni Imperial</span>
        </div>

        <div class="eval-box">
          <div class="row small"><span>Recursos minerais e energéticos</span><b class="c-green">+${fmt(evalData.resourcesVal)}</b></div>
          <div class="row small"><span>Infraestrutura preservada (${c.infrastructureHealth}%)</span><b class="c-green">+${fmt(evalData.infraVal)}</b></div>
          <div class="row small"><span>População produtiva</span><b class="c-green">+${fmt(evalData.popVal)}</b></div>
          <div class="row small"><span>Nível de pacificação (${c.pacification}%)</span><b class="c-green">+${fmt(evalData.pacificationVal)}</b></div>
          <div class="row small"><span>Instalações industriais intactas</span><b class="c-green">+${fmt(evalData.facilitiesVal)}</b></div>
          <div class="row small"><span>Danos causados durante a invasão</span><b class="c-red">-${fmt(evalData.warDamage)}</b></div>
          <div class="row eval-total"><span>VALOR TOTAL DE MERCADO</span><b class="c-gold">${fmt(evalData.total)} Zeni Imperial</b></div>
        </div>

        <div class="actions" style="justify-content:flex-start">
          <button class="good" onclick="finalizeCampaignDecision(${c.id}, 'keep')">◉ Manter como Colônia (Produção contínua)</button>
          <button class="primary" onclick="finalizeCampaignDecision(${c.id}, 'sell')">◈ Vender ao Império (+${fmt(evalData.total)} Zeni Imperial)</button>
        </div>
      </section>
    `;
  }).join('')}</div>`;
}

function renderIntelTab(intelList, activeRecons) {
  const curLoot = typeof getCommanderLootRate === 'function' ? getCommanderLootRate() : { rate: 0.50, label: '50% (Padrão)' };
  return `
    <div class="stack">
      ${activeRecons.length ? `
        <section class="card span-12">
          <h3>🕵️ Sondas de Espionagem em Missão</h3>
          <div class="stack">
            ${activeRecons.map(e => `<div class="item"><div><b>${e.planetName}</b><div class="item-sub">${e.spiesSent} sonda(s) em aproximação</div></div><span class="tag blue">${formatRemainingTime(Math.max(0, e.finish - now()))}</span></div>`).join('')}
          </div>
        </section>
      ` : ''}

      ${intelList.length ? `
        <div class="row" style="justify-content:space-between;align-items:center">
          <span class="small muted">Relatórios coletados: <b>${intelList.length}</b> (clique em Expandir/Recolher para abrir ou fechar os detalhes)</span>
          <div class="actions" style="gap:6px">
            <button type="button" class="small" onclick="setAllIntelReportsExpanded(true)">▼ Expandir Todos</button>
            <button type="button" class="small" onclick="setAllIntelReportsExpanded(false)">▲ Recolher Todos</button>
          </div>
        </div>
        <div class="grid">
          ${intelList.map(r => {
            const pDef = planetDefs.find(x => x.id === r.planetId) || { metal: 1200, crystal: 500, fuel: 350, difficulty: 120, bases: 3, defenderName: 'Comandante' };
            const ownedPlanet = (state.planets || []).find(x => x.planetId === r.planetId);
            const soldPlanet = typeof isPlanetSold === 'function' && isPlanetSold(r.planetId);
            const activeCamp = (state.campaigns || []).find(c => c.planetId === r.planetId && c.status === 'active');
            const myEmpirePower = totalPower();
            const targetPower = Math.max(1, Number(r.estimatedPower) || Number(pDef.difficulty) || 1);
            const ratio = myEmpirePower / targetPower;
            const advLabel = ratio >= 1.35 ? 'Vantagem Esmagadora' : ratio >= 0.95 ? 'Força Equilibrada' : 'Alvo Fortificado';
            const advClass = ratio >= 1.35 ? 'green' : ratio >= 0.95 ? 'gold' : 'red';
            const advPct = Math.min(100, Math.max(12, Math.round((myEmpirePower / Math.max(1, myEmpirePower + targetPower)) * 100)));

            const stock = r.stock || { metal: pDef.metal, crystal: pDef.crystal, fuel: pDef.fuel };
            const lootRate = curLoot.rate;
            const lootM = Math.floor(stock.metal * lootRate);
            const lootC = Math.floor(stock.crystal * lootRate);
            const lootF = Math.floor(stock.fuel * lootRate);
            const depth = r.intelDepth || (r.quality === 'detailed' ? 4 : r.quality === 'incomplete' ? 2 : 1);
            const isExpanded = Boolean(expandedIntelReports[r.planetId]);
            const curEspLvl = Math.max(0, Number(state?.research?.espionage_tech) || 0);
            const scanEspLvl = Math.max(0, Number(r.espionageTechAtScan) || 0);
            const canUpgradeScan = curEspLvl > scanEspLvl;
            const prev = r.prevSnapshot || null;
            const prevStockTotal = prev?.stock ? ((prev.stock.metal || 0) + (prev.stock.crystal || 0) + (prev.stock.fuel || 0)) : 0;
            const curStockTotal = (stock.metal || 0) + (stock.crystal || 0) + (stock.fuel || 0);

            return `
            <section class="card ${isExpanded ? 'span-12' : 'span-6'}" style="border-color:rgba(56,189,248,0.35)">
              <div class="row" style="align-items:flex-start;gap:8px">
                <div style="flex:1;min-width:0">
                  <div class="eyebrow">Relatório de Espionagem OGame · Varredura Nv.${depth}/4</div>
                  <h3>📡 ${r.planetName} ${r.coords || ''}</h3>
                </div>
                <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">
                  ${ownedPlanet ? '<span class="tag green">Sob Domínio</span>' : soldPlanet ? '<span class="tag blue">Vendido</span>' : ''}
                  ${r.stale ? `<span class="tag red" title="${r.staleReason || 'Relatório desatualizado'}">⚠️ Desatualizado</span>` : ''}
                  ${canUpgradeScan ? `<span class="tag cyan" title="Sua Tecnologia de Espionagem subiu para Nv.${curEspLvl} desde esta varredura">⬆️ Espionagem Nv.${curEspLvl}</span>` : ''}
                  <span class="tag ${depth >= 4 ? 'green' : depth >= 2 ? 'gold' : 'red'}">${depth >= 4 ? 'Completo' : depth >= 2 ? 'Parcial' : 'Básico'}</span>
                  <button type="button" class="small" onclick="toggleIntelReportExpand('${r.planetId}')">${isExpanded ? '▲ Recolher' : '▼ Expandir'}</button>
                </div>
              </div>

              ${ownedPlanet ? `
                <div class="item" style="margin:8px 0;padding:7px 9px;background:rgba(16,185,129,0.12);border-color:rgba(16,185,129,0.35)">
                  <div class="row small" style="width:100%">
                    <span class="c-green"><b>✓ Planeta conquistado e integrado ao Império</b></span>
                    <span class="tag green">Colônia Nv.${ownedPlanet.level || 1}</span>
                  </div>
                </div>
              ` : soldPlanet ? `
                <div class="item" style="margin:8px 0;padding:7px 9px;background:rgba(56,189,248,0.10);border-color:rgba(56,189,248,0.35)">
                  <div class="row small" style="width:100%">
                    <span class="c-cyan"><b>Território já negociado e vendido ao Império</b></span>
                  </div>
                </div>
              ` : `
                <div class="item" style="margin:8px 0;padding:7px 9px;background:rgba(15,23,42,0.75)" title="Compara o Poder Total do seu Império (Líder Supremo + Generais + Forças Especiais + Tropas) contra a Resistência Planetária Base do alvo.">
                  <div style="width:100%">
                    <div class="row small">
                      <span>Poder do Império (<b>${fmt(myEmpirePower)}</b>) vs Resistência do Alvo (<b>${fmt(targetPower)}</b>)</span>
                      <span class="tag ${advClass}">${advLabel} (${ratio.toFixed(2)}x)</span>
                    </div>
                    <div class="bar" style="margin-top:5px"><i style="width:${advPct}%"></i></div>
                  </div>
                </div>
              `}

              ${!isExpanded ? `
                <div class="row small muted" style="padding:4px 2px;flex-wrap:wrap;gap:8px">
                  <span>📦 Recursos: <b>⛏${fmt(stock.metal)} · ⚡${fmt(stock.crystal)} · ♨${fmt(stock.fuel)}</b></span>
                  <span>💰 Saque (${Math.round(lootRate * 100)}%): <b class="c-green">+${fmt(lootM + lootC + lootF)}</b></span>
                  ${r.stale ? `<span class="c-red">⚠️ ${r.staleReason || 'Dados anteriores a ação recente'}</span>` : ''}
                </div>
              ` : `
                ${(r.stale || prev) ? `
                  <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch;background:rgba(15,23,42,0.88);border-color:rgba(250,204,21,0.3)">
                    ${r.stale ? `<div class="small c-red" style="margin-bottom:4px">⚠️ <b>Inteligência Desatualizada:</b> ${r.staleReason || 'Planeta alterado após a última varredura'}. Recomenda-se nova sonda.</div>` : ''}
                    ${prev ? `
                      <div class="small">
                        <b class="c-gold">🔄 Comparativo (Varredura Anterior → Atual):</b>
                        <span class="muted">
                          Varredura Nv.${prev.intelDepth}/4 → <b>Nv.${depth}/4</b> ·
                          Poder Alvo ${fmt(prev.estimatedPower)} → <b>${fmt(targetPower)}</b> ·
                          Estoque Total ${fmt(prevStockTotal)} → <b>${fmt(curStockTotal)}</b>
                        </span>
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
                ${depth >= 4 ? `
                  <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch;background:rgba(15,23,42,0.85);border-color:rgba(168,85,247,0.35)">
                    <div class="row small">
                      <span>Doutrina Defensiva Detectada: <b class="c-gold">${r.doctrineIcon || '🛡️'} ${r.doctrineName || 'Perímetro Fortificado'}</b></span>
                      ${r.showStrategyGuidance ? '<span class="tag green">✨ Análise Tática Rara (5%)</span>' : '<span class="tag">100% Dados · Sem orientação automática</span>'}
                    </div>
                    ${r.showStrategyGuidance ? (() => {
                      const recS = strategyDefs.find(s => s.id === r.recommendedStrategyId);
                      const avS = strategyDefs.find(s => s.id === r.avoidStrategyId);
                      return `
                        <div class="actions" style="justify-content:flex-start;margin-top:5px">
                          ${recS ? `<span class="tag green">▲ Estratégia Recomendada: ${recS.icon} ${recS.name}</span>` : ''}
                          ${avS ? `<span class="tag red">▼ Estratégia Desfavorável: ${avS.icon} ${avS.name}</span>` : ''}
                        </div>
                      `;
                    })() : '<div class="item-sub" style="margin-top:3px">Analise a doutrina e a guarnição acima para escolher a abordagem ideal.</div>'}
                  </div>
                ` : ''}
                <!-- 1. RECURSOS NO PLANETA & SAQUE ESTIMADO -->
                <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch;background:rgba(8,14,26,0.9)">
                  <div class="row small" style="margin-bottom:4px">
                    <b class="c-cyan">📦 Recursos no Planeta (Momento da Varredura)</b>
                    <span class="tag gold">Saque: ${Math.round(lootRate * 100)}%</span>
                  </div>
                  <div class="row small"><span>⛏️ Metal (Katchin): <b>${fmt(stock.metal)}</b></span><span class="c-green">Roubo est.: <b>+${fmt(lootM)}</b></span></div>
                  <div class="row small"><span>⚡ Cristal de Ki: <b>${fmt(stock.crystal)}</b></span><span class="c-green">Roubo est.: <b>+${fmt(lootC)}</b></span></div>
                  <div class="row small"><span>♨️ Plasma (Combustível): <b>${fmt(stock.fuel)}</b></span><span class="c-green">Roubo est.: <b>+${fmt(lootF)}</b></span></div>
                  <div class="item-sub" style="margin-top:4px">Taxa de pilhagem: <b>${curLoot.label}</b> · Carga mínima recomendada: <b>${fmt(r.suggestedTroops || Math.ceil((lootM + lootC + lootF) / 60))} combatentes</b></div>
                </div>

                <!-- 2. COMBATENTES & DEFESAS DO PLANETA -->
                <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch">
                  <div class="row small" style="margin-bottom:4px">
                    <b class="c-gold">⚔️ Combatentes &amp; Defesas Detectadas</b>
                    <span class="small muted">Comandante: ${r.defenderName}</span>
                  </div>
                  ${Array.isArray(r.troops) ? `
                    <div class="stack" style="gap:4px;margin-top:4px">
                      ${r.troops.map(t => `
                        <div class="row small" style="padding:3px 6px;background:rgba(15,23,42,0.7);border-radius:4px">
                          <span><b>${fmt(t.count)} ${t.name}</b></span>
                          <span class="muted">⚔️ Atq: <b class="c-gold">${fmt(t.atk || 0)}</b> · 🛡️ Esc: <b class="c-cyan">${fmt(t.shield || 0)}</b></span>
                        </div>
                      `).join('')}
                      ${(r.defenses || []).map(d => `
                        <div class="row small" style="padding:3px 6px;background:rgba(127,29,29,0.22);border:1px solid rgba(239,68,68,0.25);border-radius:4px">
                          <span><b class="c-red">${fmt(d.count)} ${d.name}</b></span>
                          <span class="muted">⚔️ Atq: <b class="c-gold">${fmt(d.atk || 0)}</b> · 🛡️ Esc: <b class="c-cyan">${fmt(d.shield || 0)}</b></span>
                        </div>
                      `).join('')}
                    </div>
                  ` : `<div class="small muted">🔒 Dados ocultos — envie mais sondas ou evolua <b>Tecnologia de Espionagem</b>.</div>`}
                </div>

                <!-- 3. NÍVEL DE RECURSOS -->
                <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch">
                  <b class="small" style="color:#93c5fd;margin-bottom:3px">🏭 Nível de Recursos</b>
                  ${Array.isArray(r.resourceLevels)
                    ? `<div class="row small" style="flex-wrap:wrap;gap:8px">${r.resourceLevels.map(x => `<span>${x.name}: <b>Nv.${x.level}</b></span>`).join('')}</div>`
                    : `<div class="small muted">🔒 Requer Varredura Nível 3+ (eleve Espionagem ou envie 2+ sondas).</div>`}
                </div>

                <!-- 4. NÍVEL DE INSTALAÇÕES -->
                <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch">
                  <b class="small" style="color:#93c5fd;margin-bottom:3px">🏗️ Nível de Instalações</b>
                  ${Array.isArray(r.facilityLevels)
                    ? `<div class="row small" style="flex-wrap:wrap;gap:8px">${r.facilityLevels.map(x => `<span>${x.name}: <b>Nv.${x.level}</b></span>`).join('')}</div>`
                    : `<div class="small muted">🔒 Requer Varredura Nível 3+ (eleve Espionagem ou envie 2+ sondas).</div>`}
                </div>

                <!-- 5. NÍVEL DE PESQUISAS -->
                <div class="item" style="margin-bottom:6px;flex-direction:column;align-items:stretch">
                  <b class="small" style="color:#c4b5fd;margin-bottom:3px">🔬 Nível de Pesquisas</b>
                  ${Array.isArray(r.researchLevels)
                    ? `<div class="row small" style="flex-wrap:wrap;gap:8px">${r.researchLevels.map(x => `<span>${x.name}: <b>Nv.${x.level}</b></span>`).join('')}</div>`
                    : `<div class="small muted">🔒 Requer Varredura Nível 4 (eleve Tecnologia de Espionagem ou envie 3+ sondas).</div>`}
                </div>

                <div class="row small muted" style="margin-top:4px">
                  <span>Chance de contra-espionagem: <b>${r.counterChance ?? 15}%</b></span>
                  <span>Sondas perdidas: <b>${r.spiesLost ?? 0}</b></span>
                </div>
              `}

              <div class="actions" style="margin-top:8px">
                <button type="button" onclick="toggleIntelReportExpand('${r.planetId}')">${isExpanded ? '▲ Recolher Relatório' : '▼ Expandir Detalhes'}</button>
                ${ownedPlanet
                  ? `<button class="good" onclick="showPage('planets')">Gerenciar em Domínios</button>`
                  : soldPlanet
                    ? `<button disabled>Território vendido</button>`
                    : activeCamp
                      ? `<button class="primary" onclick="setOpsSubTab('campaigns')">Comandar Campanha (Fase ${activeCamp.phase})</button>`
                      : `<button onclick="openReconModal('${r.planetId}')">Espionar Novamente</button>
                         <button class="primary" onclick="openExpeditionModal('${r.planetId}')">Planejar Invasão</button>`}
              </div>
            </section>
          `;
          }).join('')}
        </div>
      ` : '<div class="card span-12 empty">Nenhum relatório de espionagem coletado. Envie sondas pela tela da Galáxia.</div>'}
    </div>
  `;
}

function formatBattleReportHtml(rep) {
  if (!rep) return '<div class="empty">Relatório indisponível.</div>';
  const techs = rep.techs || { weapons: 0, shielding: 0, armour: 0 };
  const initA = rep.initialAllied || [];
  const finA = rep.finalAllied || [];
  const initE = rep.initialEnemy || [];
  const finE = rep.finalEnemy || [];
  const loot = rep.looted || { metal: 0, crystal: 0, fuel: 0 };
  const deb = rep.debrisAdded || { metal: 0, crystal: 0 };

  return `
    <div class="stack" style="gap:8px">
      <div class="item" style="background:rgba(8,14,26,0.92);border-color:rgba(56,189,248,0.4);flex-direction:column;align-items:stretch">
        <div class="row">
          <div>
            <div class="eyebrow">Relatório de Combate OGame · ${rep.dateStr || rep.timestamp}</div>
            <h3 style="margin:2px 0">⚔️ ${rep.planetName} ${rep.coords || ''} · ${rep.roundsCount} Rodada(s)</h3>
          </div>
          <span class="tag ${rep.outcome === 'Vitória Decisiva' ? 'green' : rep.outcome === 'Derrota Imperial' ? 'red' : 'gold'}">${rep.outcome}</span>
        </div>
        <div class="row small muted" style="margin-top:4px;flex-wrap:wrap;gap:8px">
          <span>Comandante: <b class="c-gold">${rep.generalName || 'Alto Comando'}</b> (${rep.strategyName || 'Assalto'})</span>
          <span>Tecnologias Imperiais: <b>Armas +${techs.weapons * 10}% · Escudos +${techs.shielding * 10}% · Blindagem +${techs.armour * 10}%</b></span>
        </div>
      </div>

      <!-- COMPARATIVO DE FORÇAS (ANTES vs DEPOIS) -->
      <div class="grid">
        <div class="span-6">
          <div class="item" style="height:100%;flex-direction:column;align-items:stretch;background:rgba(15,23,42,0.85)">
            <b class="small c-cyan" style="margin-bottom:5px">🛡️ Frota / Legião Imperial (Inicial → Sobreviventes)</b>
            ${initA.length ? initA.map(u => {
              const after = finA.find(x => x.id === u.id);
              const rem = after ? after.count : 0;
              const lost = Math.max(0, u.count - rem);
              return `
                <div class="row small" style="padding:3px 6px;background:rgba(6,10,18,0.75);border-radius:4px;margin-bottom:3px">
                  <span>${u.icon || '⚔️'} <b>${u.name}</b></span>
                  <span><b>${fmt(u.count)}</b> → <b class="${rem > 0 ? 'c-green' : 'c-red'}">${fmt(rem)}</b> ${lost > 0 ? `<span class="c-red">(-${fmt(lost)})</span>` : ''}</span>
                </div>
              `;
            }).join('') : '<div class="small muted">Sem tropas registradas</div>'}
          </div>
        </div>

        <div class="span-6">
          <div class="item" style="height:100%;flex-direction:column;align-items:stretch;background:rgba(15,23,42,0.85)">
            <b class="small c-red" style="margin-bottom:5px">🗼 Guarnição &amp; Defesas Planetárias (Inicial → Restante)</b>
            ${initE.length ? initE.map(d => {
              const after = finE.find(x => x.id === d.id);
              const rem = after ? after.count : 0;
              const lost = Math.max(0, d.count - rem);
              return `
                <div class="row small" style="padding:3px 6px;background:rgba(6,10,18,0.75);border-radius:4px;margin-bottom:3px">
                  <span>${d.icon || '🛡️'} <b>${d.name}</b> <span class="muted">(⚔️${fmt(d.atk || 0)}/🛡️${fmt(d.shield || 0)})</span></span>
                  <span><b>${fmt(d.count)}</b> → <b class="${rem === 0 ? 'c-green' : 'c-gold'}">${fmt(rem)}</b> ${lost > 0 ? `<span class="c-green">(-${fmt(lost)})</span>` : ''}</span>
                </div>
              `;
            }).join('') : '<div class="small muted">Sem defesas registradas</div>'}
          </div>
        </div>
      </div>

      <!-- RODADA A RODADA -->
      <div class="item" style="flex-direction:column;align-items:stretch;background:rgba(8,12,20,0.9)">
        <b class="small" style="margin-bottom:6px">⚡ Resumo Visual Rodada a Rodada (${rep.roundsCount} Rodada(s))</b>
        <div class="stack" style="gap:6px">
          ${(rep.rounds || []).map(rd => `
            <div style="padding:6px 8px;background:rgba(15,23,42,0.82);border:1px solid rgba(148,163,184,0.16);border-radius:6px">
              <div class="row small" style="flex-wrap:wrap;gap:6px;margin-bottom:4px">
                <span>
                  <b class="c-gold">Rodada ${rd.round}</b>
                  ${rd.reaperActive ? ' <span class="tag cyan">👑 Ceifeira Ativa</span>' : ''}
                  ${rd.freezaUsed ? ` <span class="tag red">☠️ Freeza (+${fmt(rd.freezaBurst || 0)} rajada)</span>` : ''}
                </span>
                <span>
                  <span class="c-green">Defesas baixadas: <b>-${fmt(rd.enemyLost || 0)}</b></span> ·
                  <span class="c-red">Baixas imperiais: <b>-${fmt(rd.alliedLost || 0)}</b></span>
                </span>
              </div>
              <div class="row small muted" style="flex-wrap:wrap;gap:6px">
                <span>${rd.totalShotsFired ? `<b>${fmt(rd.totalShotsFired)}</b> tiros (<span class="c-cyan">+${fmt(rd.extraRapidShots || 0)} tiro rápido</span>) · ` : ''}Ataque <b>${fmt(rd.atkFired)}</b> (escudos ${fmt(rd.enemyShieldAbsorbed)} · casco <b class="c-green">${fmt(rd.enemyHullHit)}</b>)</span>
                <span>Defesa revida <b>${fmt(rd.defFired)}</b> (escudos ${fmt(rd.alliedShieldAbsorbed)} · casco <b class="c-red">${fmt(rd.alliedHullHit || 0)}</b>)</span>
              </div>
            </div>
          `).join('')}
        </div>
        ${rep.rapidFireTriggers && Object.keys(rep.rapidFireTriggers).length ? `
          <div class="small c-cyan" style="margin-top:6px;padding:5px 7px;background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.25);border-radius:4px">
            ⚡ <b>Tiro Rápido ativado:</b> ${Object.entries(rep.rapidFireTriggers).map(([k, v]) => `${k} (+${fmt(v)} tiros)`).join(' · ')}
          </div>
        ` : ''}
      </div>

      <!-- RESULTADO: SAQUE & CAMPO DE DESTROÇOS -->
      <div class="item" style="background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.35);flex-direction:column;align-items:stretch">
        <div class="row small" style="flex-wrap:wrap;gap:8px">
          <span>💰 <b>Recursos Pilhados:</b> <b class="c-green">⛏ +${fmt(loot.metal)} · ⚡ +${fmt(loot.crystal)} · ♨ +${fmt(loot.fuel)}</b></span>
          <span>♻️ <b>Destroços Gerados:</b> <b class="c-cyan">⛏ ${fmt(deb.metal)} · ⚡ ${fmt(deb.crystal)}</b></span>
        </div>
      </div>
    </div>
  `;
}

function openBattleReportModal(reportId) {
  const list = Array.isArray(state?.battleReports) ? state.battleReports : [];
  const rep = list.find(x => x.id === reportId) || list[0];
  if (!rep) { toast('Relatório de combate não encontrado.'); return; }
  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal-card" style="max-width:780px;width:95%">
        <div class="row" style="margin-bottom:8px">
          <div><div class="eyebrow">Arquivo Tático Imperial</div><h3>📊 Relatório Completo de Combate</h3></div>
          <button onclick="closeModal()">Fechar</button>
        </div>
        ${formatBattleReportHtml(rep)}
        <div class="actions" style="margin-top:10px">
          <button onclick="closeModal();showPage('operations');setOpsSubTab('combat_reports')">Ver Todos os Relatórios</button>
          <button class="primary" onclick="closeModal()">Concluir</button>
        </div>
      </div>
    </div>
  `;
}

function renderBattleReportsTab(battleList) {
  if (!battleList.length) {
    return `
      <div class="card span-12 empty">
        Nenhum relatório de combate registrado ainda.<br>
        <span class="small muted">Inicie uma campanha na Galáxia e simule uma batalha na Fase 3 para gerar o relatório estilo OGame.</span>
      </div>
    `;
  }
  return `
    <div class="stack">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="small muted">Relatórios de combate registrados: <b>${battleList.length}</b></span>
        <div class="actions" style="gap:6px">
          <button type="button" class="small" onclick="setAllBattleReportsExpanded(true)">▼ Expandir Todos</button>
          <button type="button" class="small" onclick="setAllBattleReportsExpanded(false)">▲ Recolher Todos</button>
        </div>
      </div>
      ${battleList.map((rep, idx) => {
        const key = String(rep.id ?? idx);
        const isExpanded = Boolean(expandedBattleReports[key]);
        const loot = rep.looted || { metal: 0, crystal: 0, fuel: 0 };
        return `
          <section class="card span-12" style="border-color:rgba(56,189,248,0.32)">
            <div class="row" style="align-items:center;gap:8px">
              <div>
                <div class="eyebrow">Relatório de Combate OGame · ${rep.dateStr || rep.timestamp || ''}</div>
                <h3 style="margin:2px 0">⚔️ ${rep.planetName} ${rep.coords || ''} · ${rep.roundsCount} Rodada(s)</h3>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <span class="tag ${rep.outcome === 'Vitória Decisiva' ? 'green' : rep.outcome === 'Derrota Imperial' ? 'red' : 'gold'}">${rep.outcome}</span>
                <button type="button" class="small" onclick="toggleBattleReportExpand('${key}')">${isExpanded ? '▲ Recolher' : '▼ Expandir'}</button>
              </div>
            </div>
            ${!isExpanded ? `
              <div class="row small muted" style="margin-top:6px;flex-wrap:wrap;gap:10px">
                <span>Comandante: <b class="c-gold">${rep.generalName || 'Alto Comando'}</b> (${rep.strategyName || 'Assalto'})</span>
                <span>💰 Saque: <b class="c-green">⛏ +${fmt(loot.metal)} · ⚡ +${fmt(loot.crystal)} · ♨ +${fmt(loot.fuel)}</b></span>
              </div>
            ` : `
              <div style="margin-top:8px">${formatBattleReportHtml(rep)}</div>
            `}
          </section>
        `;
      }).join('')}
    </div>
  `;
}

function renderHistoryTab() {
  return `<div class="card"><h3>📜 Registros das Operações Imperiais</h3>${state.reports.length ? state.reports.map(x => `<div class="log">${x}</div>`).join('') : '<div class="empty">Nenhum registro encontrado.</div>'}</div>`;
}

function researchPage() {
  const r = state.research || {};
  const labLvl = Math.max(0, Number(state?.buildings?.tech_lab) || 0);
  const effLab = typeof getEffectiveLabLevel === 'function' ? getEffectiveLabLevel() : labLvl;
  const rq = state.researchQueue;
  const activePlanetObj = window.selectedColonyId
    ? (state.planets || []).find(x => x.planetId === window.selectedColonyId)
    : null;
  const planetTitle = activePlanetObj ? activePlanetObj.name : 'Base Principal [1:1:1]';

  let activeQueueHtml = '';
  if (rq) {
    const remMs = Math.max(0, rq.finish - now());
    const pct = Math.min(100, Math.max(4, Math.round(((now() - rq.start) / Math.max(1, rq.duration)) * 100)));
    activeQueueHtml = `
      <div class="card" style="margin-bottom:10px;border-color:rgba(168,85,247,0.55);background:rgba(15,23,42,0.88)">
        <div class="row" style="margin-bottom:6px">
          <b>🔬 Pesquisa em Andamento na Central de Tecnologia</b>
          <b class="c-cyan">⏱ ${formatRemainingTime(remMs)}</b>
        </div>
        <div class="item" style="padding:7px 10px">
          <div style="flex:1">
            <div class="row small">
              <span>Estudando: <b>${rq.name} → Nível ${rq.targetLevel}</b></span>
              <span>${pct}% concluído</span>
            </div>
            <div class="bar" style="margin-top:4px"><i style="width:${pct}%"></i></div>
          </div>
          <button class="small gold" style="margin-left:10px;white-space:nowrap" onclick="rushResearchQueue()" ${(state.resources.credits || 0) < getRushZeniCost(remMs) ? 'disabled' : ''}>⚡ Concluir (${fmt(getRushZeniCost(remMs))} ◈)</button>
          <button class="small" style="margin-left:6px" onclick="cancelResearchQueue()">Cancelar</button>
        </div>
      </div>
    `;
  }

  const selDef = researchDefs.find(x => x.id === selectedResearchId) || null;
  let submenuHtml = '';
  if (selDef) {
    const curLvl = r[selDef.id] || 0;
    const maxed = curLvl >= selDef.max;
    const cost = maxed ? {} : researchCost(selDef, curLvl);
    const durSec = getResearchBuildSeconds(selDef, curLvl);
    const req = checkResearchRequirements(selDef);
    const affordable = !maxed && req.met && !rq && canPayResearch(cost);

    const costLines = [];
    if (!maxed) {
      if ((cost.metal || 0) > 0) {
        const okM = (state.resources?.metal || 0) >= cost.metal;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge metal">⛏</span><b class="${okM ? '' : 'c-red'}">${fmt(cost.metal)}</b></div>`);
      }
      if ((cost.crystal || 0) > 0) {
        const okC = (state.resources?.crystal || 0) >= cost.crystal;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge crystal">⚡</span><b class="${okC ? '' : 'c-red'}">${fmt(cost.crystal)}</b></div>`);
      }
      if ((cost.fuel || 0) > 0) {
        const okF = (state.resources?.fuel || 0) >= cost.fuel;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge fuel">♨</span><b class="${okF ? '' : 'c-red'}">${fmt(cost.fuel)}</b></div>`);
      }
      if ((cost.energy || 0) > 0) {
        const okE = (en.freeEnergy || 0) >= cost.energy;
        costLines.push(`<div class="ogx-ogame-res-row"><span class="ogx-ogame-res-badge crystal">🔋</span><b class="${okE ? '' : 'c-red'}">${fmt(cost.energy)} Ki livre</b></div>`);
      }
    }

    const bullets = [
      selDef.desc,
      `Categoria: <b>${selDef.category}</b> · Nível atual: <b class="c-gold">${curLvl}</b> / <b>${selDef.max}</b>.`,
      !req.met
        ? `<span class="c-red">🔒 Pré-requisitos pendentes: <b>${req.missing.join(' · ')}</b>.</span>`
        : maxed
          ? `<span class="c-green">✔ Pesquisa no nível máximo atingido.</span>`
          : `Laboratório de Tecnologia: <b>Nv.${labLvl}</b> · Tempo estimado: <b class="c-cyan">${formatDurationSeconds(durSec)}</b>.`
    ];

    submenuHtml = `
      <div class="ogx-ogame-submenu ogx-stage-slot">
        <div class="ogx-ogame-sub-main">
          <div class="ogx-ogame-sub-left">
            <div class="ogx-ogame-sub-art">${getUnitArtSvg(selDef.id)}</div>
            <button type="button" class="ogx-ogame-info-btn" onclick="showPage('wiki')">
              <span>ℹ️</span> <span>Wiki / Info</span>
            </button>
          </div>

          <div class="ogx-ogame-sub-right">
            <div class="ogx-ogame-sub-header">
              <span class="ogx-ogame-sub-title">${selDef.icon} ${selDef.name}</span>
              <div class="ogx-ogame-sub-lvl-wrap">
                <span class="ogx-ogame-sub-lvl">Nível: ${curLvl}/${selDef.max}</span>
                <button type="button" class="ogx-ogame-close-btn" onclick="selectResearchTech('${selDef.id}')" title="Fechar">✕</button>
              </div>
            </div>

            <div class="ogx-ogame-sub-body">
              <div class="ogx-ogame-sub-specs">
                <div class="ogx-ogame-sub-meta">
                  <span>Duração : <b>${maxed ? 'Concluída' : formatDurationSeconds(durSec)}</b></span>
                  <span>Categoria : <b class="c-cyan">${selDef.category}</b></span>
                </div>
                <div class="ogx-ogame-req-label">${maxed ? 'Nível máximo atingido' : `Recursos necessários para nível ${curLvl + 1}`}</div>
                <div class="ogx-ogame-res-list">
                  ${maxed ? '<div class="small c-green">Nenhuma melhoria pendente</div>' : costLines.join('')}
                </div>
              </div>

              <div class="ogx-ogame-sub-actions">
                <button type="button" class="ogx-ogame-demolish-btn" disabled>Nv. Máx ${selDef.max}</button>
                <div class="ogx-ogame-next-lvl-box">
                  <span class="ogx-ogame-next-arrow">Nível</span>
                  <span class="ogx-ogame-next-num">${maxed ? selDef.max : curLvl + 1}</span>
                </div>
                <button type="button" class="ogx-ogame-upgrade-btn" onclick="upgradeResearch('${selDef.id}')" ${!affordable ? 'disabled' : ''}>
                  ${maxed ? 'Concluída' : !req.met ? 'Bloqueado' : rq ? 'Ocupado' : !affordable ? 'Sem Recursos' : 'Pesquisar'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <ul class="ogx-ogame-sub-bullets">
          ${bullets.map(line => `<li>${line}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  const renderResearchTile = d => {
    const curLvl = r[d.id] || 0;
    const isSel = selectedResearchId === d.id;
    const req = checkResearchRequirements(d);
    const durSec = getResearchBuildSeconds(d, curLvl);
    const maxed = curLvl >= d.max;
    const isResearching = rq && rq.id === d.id;
    const remStr = isResearching ? formatRemainingTime(Math.max(0, rq.finish - now())) : '';

    return `
      <div class="ogx-res-tile ${isSel ? 'selected' : ''} ${!req.met ? 'locked' : ''} ${isResearching ? 'researching' : ''}"
           onclick="selectResearchTech('${d.id}')"
           title="${d.name} (Nível ${curLvl}/${d.max})${!req.met ? ` · Requer: ${req.missing.join(', ')}` : maxed ? ' · Nível Máximo' : ` · ${formatDurationSeconds(durSec)}`}">
        <div class="ogx-res-tile-art">${getUnitArtSvg(d.id)}</div>
        ${!req.met ? '<span class="ogx-res-tile-lock">🔒</span>' : ''}
        ${isResearching ? `
          <span class="ogx-res-tile-target">${rq.targetLevel}</span>
          <div class="ogx-res-tile-timer">${remStr}</div>
        ` : ''}
        <div class="ogx-res-tile-lvl">${curLvl}</div>
      </div>
    `;
  };

  const basicItems = researchDefs.filter(d => d.category === 'Básicas');
  const driveItems = researchDefs.filter(d => d.category === 'Propulsão');
  const advItems = researchDefs.filter(d => d.category === 'Avançadas');
  const combatItems = researchDefs.filter(d => d.category === 'Combate');

  const topResearchStageHtml = submenuHtml || `
    <div class="ogx-stage-banner ogx-stage-slot" style="background-image:url('${SCENE_BACKDROPS.research}');background-size:cover;background-position:center">
      <div class="ogx-stage-banner-top">
        <h2>Pesquisa - ${planetTitle}</h2>
        <span class="tag blue">Central Nv.${labLvl} ${effLab > labLvl ? `(Rede: Nv.${effLab})` : ''}</span>
      </div>
      <div class="ogx-stage-banner-strip">
        <span>Armamento: <b>+${(r.weapons_tech || 0) * 10}%</b></span>
        <span>Escudos: <b>+${(r.shielding_tech || 0) * 10}%</b></span>
        <span>Blindagem: <b>+${(r.armour_tech || 0) * 10}%</b></span>
        <span>Scouters: <b>+${(r.espionage_tech || 0) * 12}%</b></span>
        <span>Frotas: <b>${1 + (r.computer_tech || 0)}</b></span>
      </div>
    </div>
  `;

  return `
    ${topResearchStageHtml}
    ${labLvl === 0 ? `<div class="card" style="margin-bottom:10px;border-color:rgba(248,113,113,0.5)"><b class="c-red">⚠️ Central de Tecnologia não construída:</b> <span class="small">Acesse o menu <b>Instalações</b> e construa a <b>Central de Tecnologia (Nível 1)</b> para iniciar suas pesquisas.</span></div>` : ''}
    ${activeQueueHtml}

    <div class="ogx-research-matrix">
      <!-- LINHA 1: PESQUISA BÁSICA (5) + PESQUISA DE PROPULSÃO (3) -->
      <div class="ogx-research-row-pair">
        <div class="ogx-research-group ogx-rg-5">
          <div class="ogx-rg-header">Pesquisa Básica</div>
          <div class="ogx-rg-grid ogx-rg-grid-5">
            ${basicItems.map(renderResearchTile).join('')}
          </div>
        </div>
        <div class="ogx-research-group ogx-rg-3">
          <div class="ogx-rg-header">Pesquisa de Propulsão</div>
          <div class="ogx-rg-grid ogx-rg-grid-3">
            ${driveItems.map(renderResearchTile).join('')}
          </div>
        </div>
      </div>

      <!-- LINHA 2: PESQUISAS AVANÇADAS (5) + PESQUISA DE COMBATE (3) -->
      <div class="ogx-research-row-pair">
        <div class="ogx-research-group ogx-rg-5">
          <div class="ogx-rg-header">Pesquisas Avançadas</div>
          <div class="ogx-rg-grid ogx-rg-grid-5">
            ${advItems.map(renderResearchTile).join('')}
          </div>
        </div>
        <div class="ogx-research-group ogx-rg-3">
          <div class="ogx-rg-header">Pesquisa de Combate</div>
          <div class="ogx-rg-grid ogx-rg-grid-3">
            ${combatItems.map(renderResearchTile).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function getDirectivePortraitSvg(portraitKey) {
  const map = {
    nova: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dNovaBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="96" height="96" fill="url(#dNovaBg)"/><circle cx="48" cy="36" r="18" fill="#f5cfa8"/><path d="M26 32 Q32 10 64 12 Q74 22 70 38 Q62 24 48 22 Q34 22 26 32 Z" fill="#4c1d95"/><path d="M22 92 C24 64 72 64 74 92 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><circle cx="42" cy="36" r="2.2" fill="#0f172a"/><circle cx="54" cy="36" r="2.2" fill="#0f172a"/><path d="M43 44 Q48 48 53 44" fill="none" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/></svg>`,
    metal: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#181b22"/><rect x="16" y="44" width="64" height="36" rx="4" fill="#334155" stroke="#64748b" stroke-width="2"/><polygon points="24,44 36,20 56,20 68,44" fill="#475569" stroke="#94a3b8" stroke-width="2"/><circle cx="48" cy="60" r="10" fill="#f97316"/><circle cx="48" cy="60" r="4" fill="#fef08a"/></svg>`,
    crystal: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#0c1d33"/><polygon points="48,12 68,42 60,82 36,82 28,42" fill="#22d3ee" stroke="#0891b2" stroke-width="2.5"/><polygon points="48,12 48,82 36,82 28,42" fill="#67e8f9" fill-opacity="0.65"/></svg>`,
    reactor: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#1c1917"/><circle cx="48" cy="48" r="28" fill="#292524" stroke="#f59e0b" stroke-width="3"/><circle cx="48" cy="48" r="14" fill="#facc15"/><path d="M48 14 V24 M48 72 V82 M14 48 H24 M72 48 H82" stroke="#fbbf24" stroke-width="3"/></svg>`,
    fuel: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#0d2421"/><rect x="30" y="20" width="36" height="58" rx="8" fill="#134e4a" stroke="#2dd4bf" stroke-width="2.5"/><path d="M48 34 C58 46 60 56 48 66 C36 56 38 46 48 34 Z" fill="#34d399"/></svg>`,
    storage: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#172030"/><rect x="18" y="26" width="60" height="48" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="2.5"/><line x1="18" y1="50" x2="78" y2="50" stroke="#38bdf8" stroke-width="2.5"/><rect x="40" y="42" width="16" height="16" rx="2" fill="#facc15"/></svg>`,
    robotics: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#181e2c"/><rect x="24" y="20" width="48" height="36" rx="6" fill="#475569" stroke="#cbd5e1" stroke-width="2.5"/><circle cx="38" cy="38" r="6" fill="#38bdf8"/><circle cx="58" cy="38" r="6" fill="#38bdf8"/><rect x="32" y="60" width="32" height="18" rx="3" fill="#334155"/></svg>`,
    tech_lab: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#141b33"/><circle cx="48" cy="46" r="24" fill="none" stroke="#818cf8" stroke-width="3"/><ellipse cx="48" cy="46" rx="32" ry="11" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="48" cy="46" r="7" fill="#facc15"/></svg>`,
    research: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#1e1433"/><polygon points="48,14 74,48 48,82 22,48" fill="#6d28d9" stroke="#c084fc" stroke-width="2.5"/><circle cx="48" cy="48" r="10" fill="#fef08a"/></svg>`,
    barracks: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#231629"/><rect x="20" y="34" width="56" height="42" rx="4" fill="#3f2b47" stroke="#c084fc" stroke-width="2.5"/><polygon points="28,34 48,16 68,34" fill="#7e22ce"/></svg>`,
    troop: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#1e1b2e"/><circle cx="48" cy="36" r="16" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><path d="M24 84 C26 60 70 60 72 84 Z" fill="#475569" stroke="#facc15" stroke-width="2"/></svg>`,
    spy: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#0f2326"/><circle cx="48" cy="48" r="24" fill="#164e63" stroke="#22d3ee" stroke-width="2.5"/><circle cx="48" cy="48" r="9" fill="#ef4444"/></svg>`,
    general: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#291829"/><polygon points="48,14 58,34 80,36 64,51 68,73 48,62 28,73 32,51 16,36 38,34" fill="#facc15" stroke="#ca8a04" stroke-width="2"/></svg>`,
    conquest: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#111827"/><circle cx="48" cy="48" r="26" fill="#2563eb" stroke="#93c5fd" stroke-width="2.5"/><ellipse cx="48" cy="48" rx="38" ry="10" transform="rotate(-20 48 48)" fill="none" stroke="#facc15" stroke-width="2.5"/></svg>`,
    dome: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#0c2238"/><path d="M18 72 A30 30 0 0 1 78 72 Z" fill="#0284c7" fill-opacity="0.45" stroke="#38bdf8" stroke-width="3"/><rect x="14" y="70" width="68" height="8" rx="2" fill="#475569"/></svg>`,
    empire: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="#1f102b"/><circle cx="48" cy="48" r="28" fill="#7e22ce" stroke="#e879f9" stroke-width="2.5"/><polygon points="48,22 54,40 72,40 58,51 63,69 48,58 33,69 38,51 24,40 42,40" fill="#facc15"/></svg>`
  };
  return map[portraitKey] || map.nova;
}

function getDirectiveRewardArtSvg(reward) {
  if (reward?.credits) {
    return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><circle cx="24" cy="24" r="19" fill="#0f2942" stroke="#38bdf8" stroke-width="2.5"/><circle cx="24" cy="24" r="10" fill="#22d3ee" opacity="0.75"/><circle cx="24" cy="24" r="4" fill="#ffffff"/></svg>`;
  }
  if (reward?.crystal) {
    return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><polygon points="24,6 36,22 31,42 17,42 12,22" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/></svg>`;
  }
  if (reward?.fuel) {
    return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="10" width="20" height="28" rx="5" fill="#0d9488" stroke="#5eead4" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#fef08a"/></svg>`;
  }
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><polygon points="10,36 18,18 32,18 24,36" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/><polygon points="22,36 30,18 42,18 34,36" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/></svg>`;
}

function getDirectiveMissionTip(missionId) {
  const tips = {
    d1_m1: 'Basta abrir esta aba Diretivas para validar o objetivo e clicar em "Coletar Recompensa" logo abaixo.',
    d1_m2: 'Vá em Recursos (menu lateral) e evolua o Sintetizador Katchin até o Nível 2; garanta Energia positiva se necessário.',
    d1_m3: 'Acesse Recursos e suba a Fábrica Scouter para o Nível 2 ou superior usando Metal e energia disponíveis.',
    d2_m1: 'Em Recursos, aumente o nível do Reator de Ki para elevar a geração de energia da sua base.',
    d2_m2: 'Vá em Recursos e melhore o Extrator de Plasma para o Nível 2+ para ampliar sua reserva de combustível.',
    d2_m3: 'Em Recursos, construa ou evolua qualquer Armazém / Tanque (Katchin, Scouter ou Plasma) para o Nível 1+.',
    d3_m1: 'Vá em Instalações e evolua a Fábrica de Autômatos para o Nível 2 para acelerar construções e cumprir a meta.',
    d3_m2: 'Em Instalações, construa a Central de Tecnologia (Nível 1) para liberar pesquisas imperiais.',
    d3_m3: 'Abra Pesquisa, conclua qualquer tecnologia até o Nível 1 e aguarde a barra da fila terminar.',
    d4_m1: 'Vá em Instalações e construa o Quartel Imperial (Nível 1) para desbloquear o recrutamento.',
    d4_m2: 'Abra Quartel, selecione uma unidade, clique em treinar e espere a fila de construção concluir.',
    d5_m1: 'Vá em Alto Comando e nomeie seu Braço Direito — você recebe de volta os 450 Zeni Imperial e ganha suprimentos para operar em outros planetas.',
    d5_m2: 'Com Quartel Nv.1, Propulsão de Cápsula Nv.1 e Rede de Scouters Nv.1 (na Pesquisa), treine 1 Espião (Cápsula) no Quartel e envie o Reconhecimento na Galáxia.',
    d5_m3: 'Vá ao Quartel e conclua o treinamento de pelo menos 15 unidades/combatentes antes de avançar sobre novos planetas.',
    d6_m1: 'Na Galáxia ou em Operações, domine ao menos 1 planeta para adicioná-lo aos seus Domínios.',
    d7_m1: 'Em Instalações, construa a Cúpula Imperial ou Cúpula de Ferro no Nível 1+.',
    d8_m1: 'Evolua o nível do seu Líder Supremo para o Nível 2+ ou conquiste seu 2º planeta na Galáxia.'
  };
  return tips[missionId] || 'Acompanhe os pré-requisitos na tela correspondente e clique em Coletar Recompensa ao concluir.';
}

function directivesPage() {
  const ds = state.directivesState || { tab: 'I', claimed: [], hidden: [], expanded: {} };
  const activeTab = ds.tab || 'I';
  const currentDir = ogameDirectivesDefs.find(d => d.numeral === activeTab) || ogameDirectivesDefs[0];
  const visibleMissions = currentDir.missions.filter(m => !ds.hidden.includes(m.id));
  const hiddenCount = currentDir.missions.filter(m => ds.hidden.includes(m.id)).length;

  return `
    <div class="ogx-dir-shell">
      <div class="ogx-dir-topbar">
        <span>Diretivas</span>
        <button class="ogx-dir-close" onclick="showPage('dashboard')" title="Fechar Diretivas">✕</button>
      </div>

      <div class="ogx-dir-tabs">
        ${ogameDirectivesDefs.map(d => {
          const isAct = d.numeral === currentDir.numeral;
          const allDone = d.missions.every(m => ds.claimed.includes(m.id));
          return `
            <button class="ogx-dir-tab ${isAct ? 'active' : ''} ${allDone && !isAct ? 'completed-tab' : ''}" onclick="setDirectiveTab('${d.numeral}')">
              ${d.numeral}${allDone ? ' ✓' : ''}
            </button>
          `;
        }).join('')}
      </div>

      <div class="ogx-dir-heading">${currentDir.title}</div>

      <div class="ogx-dir-list">
        ${visibleMissions.length ? visibleMissions.map(m => {
          const isDone = isDirectiveMissionCompleted(m.id);
          const isClaimed = ds.claimed.includes(m.id);
          const isExpanded = ds.expanded[m.id] !== false;
          const progText = isClaimed || isDone ? '1 / 1' : '0 / 1';
          const statusLabel = isClaimed
            ? '<span class="c-green">Coletado</span>'
            : isDone
              ? '<span class="c-gold">Disponível</span>'
              : '<span class="c-gold">Esconder Missão</span>';

          return `
            <div class="ogx-dir-accordion">
              <div class="ogx-dir-acc-head" onclick="toggleDirectiveExpand('${m.id}')">
                <div class="ogx-dir-acc-left">
                  <span class="ogx-dir-arrow">${isExpanded ? '▲' : '▼'}</span>
                  <span>${m.header}</span>
                  ${isClaimed ? '<span class="c-green">✓</span>' : ''}
                </div>
                <div class="ogx-dir-acc-mid">${progText}</div>
                <div class="ogx-dir-acc-right" onclick="event.stopPropagation()">
                  ${!isClaimed && !isDone
                    ? `<button class="ogx-dir-link-btn" onclick="hideDirectiveMission('${m.id}')">${statusLabel}</button>`
                    : `<span>${statusLabel}</span>`
                  }
                </div>
              </div>

              ${isExpanded ? `
                <div class="ogx-dir-acc-body">
                  <div class="ogx-dir-briefing">
                    <div class="ogx-dir-portrait">${getDirectivePortraitSvg(m.portrait)}</div>
                    <p>${m.text}</p>
                  </div>

                  <div class="ogx-dir-cols">
                    <div class="ogx-dir-col-left">
                      <div class="ogx-dir-col-title">Complete as seguintes missões:</div>
                      <ul class="ogx-dir-tasks">
                        ${m.tasks.map(t => `
                          <li>
                            <span>${t}</span>
                            ${(isDone || isClaimed) ? '<span class="c-green" style="margin-left:6px">✓</span>' : ''}
                          </li>
                        `).join('')}
                      </ul>
                      <div class="ogx-dir-tip">
                        <b>💡 Dica para concluir:</b> ${getDirectiveMissionTip(m.id)}
                      </div>
                    </div>

                    <div class="ogx-dir-col-right">
                      <div class="ogx-dir-col-title">Ao completar a missão você recebe:</div>
                      <div class="ogx-dir-reward-box">
                        ${getDirectiveRewardArtSvg(m.reward)}
                        <b>${m.rewardLabel}</b>
                      </div>
                    </div>
                  </div>

                  <div class="ogx-dir-action-row">
                    ${isClaimed
                      ? `<button class="ogx-dir-btn claimed" disabled>Coletado</button>`
                      : isDone
                        ? `<button class="ogx-dir-btn ready" onclick="claimOgameDirective('${m.id}')">Coletar Recompensa</button>`
                        : `<button class="ogx-dir-btn locked" disabled>Coletar</button>`
                    }
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('') : `
          <div class="ogx-dir-empty">
            <p>Todas as missões desta diretiva foram ocultadas.</p>
            <button class="ogx-dir-link-btn" onclick="restoreHiddenDirectives()">Exibir missões ocultas</button>
          </div>
        `}
      </div>

      ${hiddenCount > 0 && visibleMissions.length > 0 ? `
        <div class="ogx-dir-footer-note">
          <span>${hiddenCount} missão(ões) ocultada(s) nesta diretiva.</span>
          <button class="ogx-dir-link-btn" onclick="restoreHiddenDirectives()">Restaurar missões</button>
        </div>
      ` : ''}
    </div>
  `;
}

function planetsPage() {
  const scoreData = typeof getEmpireScoreBreakdown === 'function'
    ? getEmpireScoreBreakdown()
    : { totalPoints: totalPower(), coloniesPoints: 0, buildingsPoints: 0, researchPoints: 0, fleetPoints: 0 };

  const renderColonyMiniGrid = (col, idsList, titleText) => {
    const zeroStartIds = new Set(['fusion', 'metal_storage', 'crystal_storage', 'fuel_storage']);
    const slots = [];
    for (let i = 0; i < 6; i++) {
      const bId = idsList[i] || null;
      if (!bId) {
        slots.push(`<div class="ogx-col-mini-tile is-empty" aria-hidden="true"></div>`);
        continue;
      }
      const def = (typeof resourceBuildingDefs !== 'undefined' ? resourceBuildingDefs : []).find(d => d.id === bId);
      if (!def) {
        slots.push(`<div class="ogx-col-mini-tile is-empty" aria-hidden="true"></div>`);
        continue;
      }
      const curLvl = col.buildings[bId] ?? (zeroStartIds.has(bId) ? 0 : 1);
      const cost = buildingCost(def, curLvl);
      const canAfford = typeof canPayWorld === 'function' ? canPayWorld(cost, col.resources) : false;
      const costTip = [
        cost.metal ? `Metal: ${fmt(cost.metal)}` : '',
        cost.crystal ? `Cristal: ${fmt(cost.crystal)}` : '',
        cost.fuel ? `Combustível: ${fmt(cost.fuel)}` : ''
      ].filter(Boolean).join(' · ');

      slots.push(`
        <button
          type="button"
          class="ogx-col-mini-tile ${canAfford ? 'can-upgrade' : 'no-res'}"
          onclick="upgradeColonyResourceBuildingQuick('${col.planetId}', '${bId}')"
          title="Evoluir ${def.name} para Nv.${curLvl + 1} (${costTip})"
        >
          <div class="ogx-col-mini-art">${getUnitArtSvg(bId)}</div>
          <span class="ogx-col-mini-name">${def.name.split(' ')[0]}</span>
          <span class="ogx-col-mini-lvl">Nv.${curLvl}</span>
        </button>
      `);
    }
    return `
      <div class="ogx-col-grid-block">
        <div class="ogx-col-grid-label">${titleText}</div>
        <div class="ogx-col-mini-grid">${slots.join('')}</div>
      </div>
    `;
  };

  return head(
    'Administração territorial',
    'Domínios do Império',
    `Pontuação Global: ${fmt(scoreData.totalPoints)} pts (1 pt = 1.000 recursos investidos · Colônias: ${fmt(scoreData.coloniesPoints)} pts). Clique nos mini-ícones das minas e depósitos para evoluí-los com os recursos locais.`
  ) + `<div class="grid">${state.planets.length ? state.planets.map(rawP => {
    const p = typeof createColonyObject === 'function' ? createColonyObject(rawP) : rawP;
    const ext = getPlanetExtractStatus(p);
    const cb = p.buildings || {};
    const cr = p.resources || { metal: 0, crystal: 0, fuel: 0, energy: 0 };
    const cen = getEmpireEnergyStats(cb, cr, state.research);
    const uSpeed = typeof getUniverseSpeed === 'function' ? getUniverseSpeed() : 1;
    const plasmaLvl = state.research?.plasma_tech || 0;
    const prod = {
      metal: Math.floor(getResourceProductionPerHour('metal', cb.metal || 1) * cen.factor * (1 + plasmaLvl * 0.01) * uSpeed),
      crystal: Math.floor(getResourceProductionPerHour('crystal', cb.crystal || 1) * cen.factor * (1 + plasmaLvl * 0.0066) * uSpeed),
      fuel: Math.floor((getResourceProductionPerHour('fuel', cb.fuel || 1) * cen.factor * (1 + plasmaLvl * 0.0033) - cen.fusionFuelUse) * uSpeed)
    };
    const colPts = typeof getColonyScore === 'function' ? getColonyScore(p) : 0;
    const sellVal = typeof getPlanetSellValue === 'function' ? getPlanetSellValue(p) : (Number(p.value) || 0);
    const loot = { metal: Math.floor(Math.max(12, prod.metal) * 4), crystal: Math.floor(Math.max(6, prod.crystal) * 4), fuel: Math.floor(Math.max(5, prod.fuel) * 4) };

    return `
      <section class="card span-6" style="${window.activeWorldId === p.planetId ? 'border-color:#a855f7;box-shadow:0 0 18px rgba(168,85,247,0.35)' : ''}">
        <div class="planet-hero">
          <div class="planet-orb-art">${getPlanetArtSvg(p.planetId)}</div>
          <div class="planet-label">${p.name} <span class="muted small">${p.coords || ''}</span></div>
        </div>

        <div class="row" style="margin-bottom:6px">
          <span class="tag green">Sob domínio</span>
          <span class="tag gold">★ ${fmt(colPts)} pts</span>
          <b class="c-gold">${fmt(sellVal)} Zeni Imperial</b>
        </div>

        <div class="ogx-col-stats-box">
          <div class="row small">
            <span>Estoque Local</span>
            <b>⛏ ${fmt(cr.metal)} · ⚡ ${fmt(cr.crystal)} · ♨ ${fmt(cr.fuel)}</b>
          </div>
          <div class="row small">
            <span>Produção / Hora</span>
            <b class="c-green">+${fmt(prod.metal)} ⛏ · +${fmt(prod.crystal)} ⚡ · ${prod.fuel >= 0 ? '+' : ''}${fmt(prod.fuel)} ♨</b>
          </div>
          <div class="row small">
            <span>Energia Local</span>
            <b class="${cen.energyProd >= cen.energyUse ? 'c-green' : 'c-red'}">⚡ ${fmt(cen.energyProd)} / ${fmt(cen.energyUse)} (${Math.round(cen.factor * 100)}%)</b>
          </div>
          <div class="row small">
            <span>Imposto Imperial (4h)</span>
            <b>${ext.ready ? `Pronto (+${fmt(loot.metal)} ⛏ / +${fmt(loot.crystal)} ⚡ / +${fmt(loot.fuel)} ♨)` : `Acumulando (${formatRemainingTime(ext.remainingMs)})`}</b>
          </div>
          <div class="bar" style="margin-top:4px"><i style="width:${ext.percent}%"></i></div>
        </div>

        <div class="ogx-col-dual-grids">
          ${renderColonyMiniGrid(p, ['metal', 'crystal', 'fuel', 'reactor', 'fusion', null], 'Minas & Geradores (Clique para evoluir)')}
          ${renderColonyMiniGrid(p, ['metal_storage', 'crystal_storage', 'fuel_storage', null, null, null], 'Depósitos & Armazéns (Clique para evoluir)')}
        </div>

        <div class="actions" style="margin-top:8px">
          <button onclick="extractPlanet('${p.planetId}')" ${!ext.ready ? 'disabled' : ''}>${ext.ready ? '💰 Coletar Imposto' : '⏳ Acumulando Imposto'}</button>
          <button class="primary" onclick="sellPlanet('${p.planetId}')" title="Valor base ${fmt(p.value)} + ${fmt(colPts)} Zeni pelos pontos da colônia">Vender ao Império (${fmt(sellVal)} cr)</button>
        </div>
      </section>
    `;
  }).join('') : '<div class="card span-12 empty">Nenhum planeta dominado ainda.</div>'}</div>`;
}

function getTraderResourceArtwork(resKey) {
  if (resKey === 'metal') {
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="trMetalBg" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#334155"/><stop offset="60%" stop-color="#0f172a"/><stop offset="100%" stop-color="#090d16"/>
        </radialGradient>
        <linearGradient id="trMetalOre" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f1f5f9"/><stop offset="45%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#trMetalBg)"/>
      <polygon points="18,92 34,54 58,62 46,96" fill="url(#trMetalOre)" stroke="#cbd5e1" stroke-width="1.5"/>
      <polygon points="44,96 56,42 84,50 74,98" fill="url(#trMetalOre)" stroke="#e2e8f0" stroke-width="1.5"/>
      <polygon points="70,98 82,60 106,68 96,98" fill="#64748b" stroke="#94a3b8" stroke-width="1.5"/>
      <polygon points="28,62 46,32 68,42 54,66" fill="#cbd5e1" stroke="#ffffff" stroke-width="1.2"/>
      <circle cx="48" cy="44" r="3" fill="#ffffff" opacity="0.85"/>
      <circle cx="72" cy="56" r="2.5" fill="#ffffff" opacity="0.7"/>
    </svg>`;
  }
  if (resKey === 'crystal') {
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="trCrysBg" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stop-color="#1e3a8a"/><stop offset="70%" stop-color="#0a1633"/><stop offset="100%" stop-color="#050b1a"/>
        </radialGradient>
        <linearGradient id="trCrysShard" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/><stop offset="40%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#trCrysBg)"/>
      <polygon points="62,14 82,48 70,104 46,104 38,48" fill="url(#trCrysShard)" stroke="#bfdbfe" stroke-width="2"/>
      <polygon points="62,14 62,104 46,104 38,48" fill="#93c5fd" opacity="0.55"/>
      <polygon points="26,52 42,66 36,104 18,104" fill="#3b82f6" stroke="#93c5fd" stroke-width="1.5"/>
      <polygon points="94,46 106,66 94,104 76,104" fill="#2563eb" stroke="#bfdbfe" stroke-width="1.5"/>
      <line x1="62" y1="14" x2="54" y2="62" stroke="#ffffff" stroke-width="1.8" opacity="0.9"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="trFuelBg" cx="45%" cy="40%" r="75%">
        <stop offset="0%" stop-color="#22d3ee"/><stop offset="55%" stop-color="#0891b2"/><stop offset="100%" stop-color="#083344"/>
      </radialGradient>
      <radialGradient id="trDrop" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#a5f3fc"/><stop offset="75%" stop-color="#0e7490"/><stop offset="100%" stop-color="#042f2e"/>
      </radialGradient>
    </defs>
    <rect width="120" height="120" fill="url(#trFuelBg)"/>
    <ellipse cx="38" cy="36" rx="14" ry="18" fill="url(#trDrop)"/>
    <ellipse cx="82" cy="34" rx="11" ry="13" fill="url(#trDrop)"/>
    <ellipse cx="62" cy="64" rx="18" ry="15" fill="url(#trDrop)"/>
    <ellipse cx="32" cy="84" rx="12" ry="14" fill="url(#trDrop)"/>
    <ellipse cx="88" cy="82" rx="15" ry="12" fill="url(#trDrop)"/>
  </svg>`;
}

function marketPage() {
  const ts = state.traderState || { sellResource: null, getA: 0, getB: 0 };
  const sellRes = ['metal', 'crystal', 'fuel'].includes(ts.sellResource) ? ts.sellResource : null;
  const resMeta = {
    metal: { label: 'Metal', full: 'Metal (Katchin)' },
    crystal: { label: 'Cristal', full: 'Cristal de Ki' },
    fuel: { label: 'Plasma', full: 'Plasma (Combustível)' }
  };

  let step2Html = '';
  if (sellRes) {
    const [resA, resB] = getTraderOtherResources(sellRes);
    const amtA = Math.max(0, Math.floor(Number(ts.getA) || 0));
    const amtB = Math.max(0, Math.floor(Number(ts.getB) || 0));
    const sellCost = computeTraderSellCost(sellRes, amtA, amtB);
    const availSell = Math.floor(state.resources?.[sellRes] || 0);
    const availZeni = Math.floor(state.resources?.credits || 0);
    const hasEnoughSell = availSell >= sellCost && sellCost > 0;
    const hasEnoughZeni = availZeni >= TRADER_ZENI_COST;
    const canTrade = hasEnoughSell && hasEnoughZeni;

    step2Html = `
      <div class="ogx-trader-divider"></div>
      <div class="ogx-trader-step">
        <div class="ogx-trader-step-title">2. Escolha quanto você deseja receber de cada recurso.</div>
        <div class="ogx-trader-rate">(Taxa de câmbio : 1 Plasma = 2 Cristal = 3 Metal)</div>

        <div class="ogx-trader-exchange-box">
          <div class="ogx-trader-row">
            <div class="ogx-trader-row-art">${getTraderResourceArtwork(resA)}</div>
            <div class="ogx-trader-row-name">${resMeta[resA].label}</div>
            <div class="ogx-trader-row-input">
              <input type="number" min="0" step="10" value="${amtA}" oninput="updateTraderAmount('A', this.value)" />
              <button type="button" class="ogx-trader-max-btn" onclick="setTraderMax('A')" title="Preencher máximo disponível">Máx</button>
            </div>
          </div>

          <div class="ogx-trader-row">
            <div class="ogx-trader-row-art">${getTraderResourceArtwork(resB)}</div>
            <div class="ogx-trader-row-name">${resMeta[resB].label}</div>
            <div class="ogx-trader-row-input">
              <input type="number" min="0" step="10" value="${amtB}" oninput="updateTraderAmount('B', this.value)" />
              <button type="button" class="ogx-trader-max-btn" onclick="setTraderMax('B')" title="Preencher máximo disponível">Máx</button>
            </div>
          </div>

          <div class="ogx-trader-cost-line">
            Custo : <b id="ogx-trader-cost-val" class="${availSell >= sellCost ? 'c-gold' : 'c-red'}">${fmt(sellCost)}</b> ${resMeta[sellRes].label}
            <span class="muted small" style="margin-left:6px">(Disponível: ${fmt(availSell)})</span>
          </div>
        </div>

        <div class="ogx-trader-action-wrap">
          <button id="ogx-trader-submit-btn" class="ogx-trader-trade-btn" onclick="executeResourceTrade()" ${!canTrade ? 'disabled' : ''}>
            <span class="ogx-trader-sync">↻</span>
            <span class="ogx-trader-btn-txt">
              <b>Trocar</b>
              <small class="${hasEnoughZeni ? '' : 'c-red'}">Custo : ${fmt(TRADER_ZENI_COST)} Zeni Imperial</small>
            </span>
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="ogx-trader-stage">
      <div class="ogx-trader-top-tab">Mercador de recursos</div>

      <div class="ogx-trader-panel">
        <div class="ogx-trader-panel-header">Troque seus recursos</div>

        <div class="ogx-trader-step">
          <div class="ogx-trader-step-title">1. Escolha o que você deseja vender.</div>

          <div class="ogx-trader-cards-well">
            ${['metal', 'crystal', 'fuel'].map(key => {
              const isSel = sellRes === key;
              return `
                <button type="button" class="ogx-trader-res-card ${isSel ? 'selected' : ''}" onclick="selectTraderSellResource('${key}')">
                  <div class="ogx-trader-res-thumb">${getTraderResourceArtwork(key)}</div>
                  <div class="ogx-trader-res-label">${resMeta[key].label}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${step2Html}

        <div class="ogx-trader-divider"></div>
        <div class="ogx-trader-step">
          <div class="ogx-trader-step-title">3. Contratos de Suprimento Emergencial (Compra direta com Zeni Imperial)</div>
          <div class="ogx-trader-rate">Entrega imediata nos armazéns da Base Principal sem precisar trocar outros recursos.</div>
          <div class="ogx-supply-grid">
            <div class="ogx-supply-card">
              <b>⛏️ Carga de Metal</b>
              <div class="small muted">+600 Metal imediato</div>
              <button class="primary" onclick="buyEmergencySupply('metal', 1)" ${(state.resources.credits || 0) < 120 ? 'disabled' : ''}>Comprar · 120 ◈</button>
            </div>
            <div class="ogx-supply-card">
              <b>⚡ Carga de Cristal</b>
              <div class="small muted">+400 Cristal imediato</div>
              <button class="primary" onclick="buyEmergencySupply('crystal', 1)" ${(state.resources.credits || 0) < 130 ? 'disabled' : ''}>Comprar · 130 ◈</button>
            </div>
            <div class="ogx-supply-card">
              <b>♨️ Tanque de Plasma</b>
              <div class="small muted">+260 Plasma imediato</div>
              <button class="primary" onclick="buyEmergencySupply('fuel', 1)" ${(state.resources.credits || 0) < 140 ? 'disabled' : ''}>Comprar · 140 ◈</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
