/*
 * FREEZA'S GALACTIC EMPIRE — Enciclopédia Imperial & Fórmulas Oficiais (v11.0)
 */

let wikiActiveTab = 'economy';

function setWikiTab(tabId) {
  wikiActiveTab = tabId;
  openWikiModal();
}

function openWikiModal() {
  const tabs = [
    { id: 'economy', label: '⛏ Economia & Energia' },
    { id: 'timers', label: '⏱ Construção & Tropas' },
    { id: 'combat', label: '⚔ Combate & Campanhas' },
    { id: 'colonies', label: '🪐 Planetas & Colônias' },
    { id: 'progression', label: '👑 Patentes & XP' }
  ];

  const tabsHtml = `
    <div class="tabs" style="margin:10px 0 12px">
      ${tabs.map(t => `<button class="${wikiActiveTab === t.id ? 'active' : ''}" onclick="setWikiTab('${t.id}')">${t.label}</button>`).join('')}
    </div>
  `;

  let bodyHtml = '';

  if (wikiActiveTab === 'economy') {
    bodyHtml = `
      <div class="stack">
        <div class="item">
          <div>
            <b>1. Produção Horária das Estruturas de Recursos</b>
            <div class="item-sub"><code>Produção/h = floor(Base × Nível × 1,1^Nível) × FatorEnergia × (1 + 0,08 × Nv_Extração)</code></div>
            <div class="item-sub" style="margin-top:4px">
              • <b>Sintetizador Katchin (Metal):</b> Base <code>30/h</code> · <b>Fábrica Scouter (Cristal):</b> Base <code>20/h</code> · <b>Extrator de Plasma:</b> Base <code>10/h</code>
            </div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>2. Fontes de Energia (Reator de Ki &amp; Planta de Fusão)</b>
            <div class="item-sub">• <b>Reator de Ki:</b> <code>floor(20 × Nv × 1,1^Nv)</code> (sem consumo de combustível).</div>
            <div class="item-sub" style="margin-top:3px">• <b>Planta de Fusão de Plasma:</b> <code>floor(30 × Nv × (1,05 + 0,01 × Nv_Extração)^Nv)</code> — consome <code>ceil(10 × Nv × 1,1^Nv)</code> de Plasma/h.</div>
            <div class="item-sub" style="margin-top:3px">• <b>Consumo das Minas:</b> <code>ceil(Fator × Nv × 1,1^Nv)</code> (Fator <code>10</code> para Metal/Cristal e <code>20</code> para Plasma).</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>3. Armazéns &amp; Capacidade de Estoque</b>
            <div class="item-sub"><code>Capacidade = 5.000 × floor(2,5 × e^(20 × Nível / 33))</code> (Nv. 0 = <code>10.000</code> · Nv. 1 = <code>20.000</code> · Nv. 2 = <code>40.000</code> · Nv. 3 = <code>75.000</code>).</div>
            <div class="item-sub" style="margin-top:3px">• <b>Custos Base (Fator 2,0×):</b> Armazém de Katchin (<code>1.000 Metal</code>), Armazém de Cristal (<code>1.000 Metal / 500 Cristal</code>), Tanque de Plasma (<code>1.000 Metal / 1.000 Cristal</code>).</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>4. Custos das Minas &amp; Fontes de Energia (Sem Zeni Imperial)</b>
            <div class="item-sub">• <b>Sintetizador Katchin:</b> <code>60 Metal / 15 Cristal</code> (<code>1,5×</code>) · <b>Fábrica Scouter:</b> <code>48 Metal / 24 Cristal</code> (<code>1,6×</code>) · <b>Extrator de Plasma:</b> <code>225 Metal / 75 Cristal</code> (<code>1,5×</code>) · <b>Reator de Ki:</b> <code>75 Metal / 30 Cristal</code> (<code>1,5×</code>) · <b>Planta de Fusão:</b> <code>900 Metal / 360 Cristal / 180 Plasma</code> (<code>1,8×</code>).</div>
          </div>
        </div>
      </div>
    `;
  } else if (wikiActiveTab === 'timers') {
    bodyHtml = `
      <div class="stack">
        <div class="item">
          <div>
            <b>1. Tempo de Construção das Minas &amp; Instalações</b>
            <div class="item-sub"><code>TempoMinas(s) = max(6, round(((Metal + Cristal) / (45 × (1 + 0,15 × (Nv_Domo - 1)))) × 8))</code></div>
            <div class="item-sub" style="margin-top:4px">• Escala diretamente conforme o custo acumulado em Metal e Cristal da estrutura. Até <b>3 obras</b> podem ser enfileiradas sequencialmente (cancelamento reembolsa <b>80%</b>).</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>2. Tempo de Produção no Quartel Imperial</b>
            <div class="item-sub"><code>TempoLote(s) = round(TempoUnitário × Qtd / (1 + 0,12 × (Nv_Domo - 1)))</code></div>
            <div class="item-sub" style="margin-top:4px">• Evoluir o <b>Domo da Força Freeza</b> aumenta a capacidade em <code>+200 vagas/nível</code> e acelera o treinamento em <code>+12%/nível</code>.</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>3. Capacidade do Quartel e Consumo de Combustível</b>
            <div class="item-sub"><code>Capacidade Total = 100 + (Nv_Domo × 200)</code></div>
            <div class="item-sub" style="margin-top:4px">• <b>Plataforma de Cápsulas:</b> reduz o custo de Plasma das invasões em <code>4% por nível</code> (máximo de <code>35%</code>).</div>
          </div>
        </div>
      </div>
    `;
  } else if (wikiActiveTab === 'combat') {
    bodyHtml = `
      <div class="stack">
        <div class="item">
          <div>
            <b>1. Poder de Unidade e do Líder Supremo</b>
            <div class="item-sub"><code>PoderUnidade = floor((ATQ + DEF + HP/4 + KI + VEL + PREC) × (1 + BônusPatente) × BônusLíder)</code></div>
            <div class="item-sub" style="margin-top:4px">• O <b>Líder Supremo</b> recebe multiplicador base <code>1,25×</code> somado a <code>+0,35 × Reputação</code>.</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>2. Poder Total da Legião de Invasão</b>
            <div class="item-sub"><code>PoderBase = PoderGeneral×(1+Doutrina) + PoderLíder(opcional) + floor(QtdTropas × PoderMédio × MultEstratégia)</code></div>
            <div class="item-sub" style="margin-top:4px">• Na batalha (Fase 3), aplicam-se ainda bônus das <b>Forças Especiais</b> (<code>+6%</code> por membro, até <code>+35%</code>) e <b>Doutrina de Combate</b> (<code>+4%/nível</code>).</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>3. Dano à Resistência, Baixas e Equipe Médica</b>
            <div class="item-sub"><code>DanoResistência = clamp(round((PoderAssalto / PoderObjetivo) × 34), 12%, 65%)</code></div>
            <div class="item-sub" style="margin-top:4px">• Cada <b>Equipe Médica</b> reduz as baixas do turno em <code>3%</code> (até <code>45%</code> de proteção máxima).</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>4. Espionagem &amp; Precisão de Relatório</b>
            <div class="item-sub"><code>ScoreIntel = (Espiões × 22) + (Nv_RedeInteligência × 12) + Aleatório(0..35)</code></div>
            <div class="item-sub" style="margin-top:4px">• <code>≥ 52</code>: Detalhado (0 perdas) · <code>28–51</code>: Parcial · <code>&lt; 28</code>: Comprometido (risco de perda de espiões).</div>
          </div>
        </div>
      </div>
    `;
  } else if (wikiActiveTab === 'colonies') {
    bodyHtml = `
      <div class="stack">
        <div class="item">
          <div>
            <b>1. Limite de Tropas por Área do Planeta</b>
            <div class="item-sub"><code>Setores = Área / 4.000 km²</code> &nbsp;|&nbsp; <code>Mínimo = Setores × 12 tropas</code> &nbsp;|&nbsp; <code>Máximo = Setores × 45 tropas</code></div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>2. Produção Horária de Colônias Conquistadas</b>
            <div class="item-sub"><code>ProduçãoColônia/h = ProduçãoBaseColônia × (1 + 0,30 × (Nv_Infraestrutura - 1))</code></div>
            <div class="item-sub" style="margin-top:4px">• A produção base inicial depende da saúde da infraestrutura preservada ao fim da invasão.</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>3. Exploração de Reserva (A cada 4 horas) e Venda</b>
            <div class="item-sub"><code>Coleta 4h = 8 × ProduçãoHoráriaAtual</code> (Metal, Cristal e Plasma instantâneos).</div>
            <div class="item-sub" style="margin-top:4px">• Na Fase 5 ou na aba <b>Domínios</b>, você pode vender o planeta ao Império por <b>Zeni Imperial</b> proporcional ao valor base, recursos e infraestrutura.</div>
          </div>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="stack">
        <div class="item">
          <div>
            <b>1. Experiência (XP) para Subir de Nível</b>
            <div class="item-sub"><code>XP Necessário = 100 × (NívelAtual)²</code> (aplica-se ao Líder Supremo, Generais e Forças Especiais).</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>2. Ganho de atributos por Nível</b>
            <div class="item-sub">• <b>Líder Supremo:</b> <code>+14 ATQ · +11 DEF · +45 HP · +12 KI · +4 VEL · +2 PREC</code> por nível.</div>
            <div class="item-sub" style="margin-top:4px">• <b>Generais &amp; Elite:</b> <code>+9 ATQ · +7 DEF · +28 HP · +6 KI · +3 VEL</code> por nível.</div>
          </div>
        </div>
        <div class="item">
          <div>
            <b>3. Hierarquia de Patentes Militares</b>
            <div class="item-sub">Recruta (Nv.1) → Soldado (Nv.2) → Cabo (Nv.3) → Sargento (Nv.5) → Tenente (Nv.7) → Capitão (Nv.9) → Comandante (Nv.11) → General (Nv.14) → General Supremo (Nv.18).</div>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal-card" style="max-width:740px">
        <div class="row">
          <div>
            <div class="eyebrow">Enciclopédia &amp; Banco de Dados Imperial</div>
            <h3>Wiki Oficial &amp; Fórmulas do Jogo (v11.0)</h3>
          </div>
          <button onclick="closeModal()">Fechar</button>
        </div>
        ${tabsHtml}
        ${bodyHtml}
      </div>
    </div>
  `;
}
