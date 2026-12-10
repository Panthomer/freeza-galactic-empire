/*
 * FREEZA'S GALACTIC EMPIRE — Dados e definições (v12.5 Câmara de Treino DBZ — Estilo Gladiatus)
 */
const KEY = 'fge_save_v7_7';
const OLD_KEYS = ['fge_save_v6', 'fge_save_v5', 'fge_save_v4', 'fge_save_v3', 'fge_save_v2', 'fge_save_v1'];
const SAVE_VERSION = 8;
const EXTRACT_COOLDOWN_MS = 4 * 60 * 60 * 1000;

const rankDefs = [
  { minLevel: 1, name: 'Operativo de Elite', bonus: 0 },
  { minLevel: 3, name: 'Oficial de Choque', bonus: 0.05 },
  { minLevel: 5, name: 'Comandante de Esquadrão', bonus: 0.10 },
  { minLevel: 8, name: 'Capitão Imperial', bonus: 0.15 },
  { minLevel: 12, name: 'Major de Setor', bonus: 0.20 },
  { minLevel: 16, name: 'Coronel de Assalto', bonus: 0.26 },
  { minLevel: 22, name: 'General de Divisão', bonus: 0.32 },
  { minLevel: 30, name: 'Alto General Imperial', bonus: 0.40 },
  { minLevel: 40, name: 'Grão-General de Freeza', bonus: 0.50 }
];

function getRankByLevel(level) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  let current = rankDefs[0];
  for (const r of rankDefs) {
    if (lvl >= r.minLevel) current = r;
  }
  return current;
}

const raceDefs = [
  { id: 'saiyan', name: 'Saiyajin', origin: 'Planeta Vegeta', weight: 20, commanderOnly: false, desc: 'Guerreiros natos com grande força ofensiva e elevado potencial de Ki.', mods: { atk: 14, def: 2, hp: 20, spd: 6, acc: 2, ki: 18 } },
  { id: 'appule', name: 'Raça de Appule', origin: 'Setor Galáctico 79', weight: 24, commanderOnly: false, desc: 'Infantaria padrão altamente disciplinada e versátil do Império de Freeza.', mods: { atk: 4, def: 6, hp: 15, spd: 4, acc: 8, ki: 4 } },
  { id: 'zarbonian', name: 'Zarboniano', origin: 'Planeta Zarbon', weight: 14, commanderOnly: false, desc: 'Combatentes elegantes de alta precisão, velocidade e domínio técnico.', mods: { atk: 8, def: 4, hp: 5, spd: 12, acc: 14, ki: 12 } },
  { id: 'dodoria', name: 'Alien de Dodoria', origin: 'Fronteira Exterior', weight: 14, commanderOnly: false, desc: 'Guerreiros robustos de força bruta e resistência física impressionante.', mods: { atk: 12, def: 16, hp: 55, spd: -4, acc: -2, ki: 4 } },
  { id: 'brench', name: 'Brench-seijin', origin: 'Sistema Brench', weight: 12, commanderOnly: false, desc: 'Linhagem famosa pela velocidade supersônica.', mods: { atk: 6, def: 2, hp: 0, spd: 20, acc: 10, ki: 8 } },
  { id: 'namekian', name: 'Namekuseijin Guerreiro', origin: 'Namekusei', weight: 8, commanderOnly: false, desc: 'Guerreiros de vitalidade superior, foco mental e controle de Ki.', mods: { atk: 6, def: 10, hp: 45, spd: 4, acc: 8, ki: 15 } },
  { id: 'litt', name: 'Litt-seijin', origin: 'Planeta Litt', weight: 8, commanderOnly: false, desc: 'Batedores ágeis especializados em reconhecimento.', mods: { atk: 2, def: 0, hp: -15, spd: 15, acc: 16, ki: 10 } },
  { id: 'human', name: 'Terráqueo (Humano)', origin: 'Terra', weight: 10, commanderOnly: false, desc: 'Combatentes versáteis com domínio técnico, controle de Ki e alta precisão tática.', mods: { atk: 8, def: 8, hp: 20, spd: 12, acc: 16, ki: 14 } },
  { id: 'tsufurujin', name: 'Tsufurujin', origin: 'Planeta Plant', weight: 6, commanderOnly: false, desc: 'Raça tecnologicamente avançada, especialista em infiltração, sensores e controle.', mods: { atk: 10, def: 10, hp: 25, spd: 14, acc: 18, ki: 18 } },
  { id: 'android', name: 'Androide Cibernético', origin: 'Laboratório Red Ribbon', weight: 4, commanderOnly: false, desc: 'Energia ilimitada, leitura fria de combate e imunidade a desgaste psicológico.', mods: { atk: 16, def: 16, hp: 40, spd: 12, acc: 16, ki: 22 } },
  { id: 'bio_android', name: 'Bio-Androide (Células Perfeitas)', origin: 'Cápsula Subterrânea', weight: 0, commanderOnly: true, desc: 'Fusão genética definitiva de Saiyajin, Namekuseijin e Arcosiano.', mods: { atk: 24, def: 17, hp: 62, spd: 15, acc: 16, ki: 30 } },
  { id: 'changeling', name: 'Arcosiano (Clã Freeza)', origin: 'Império Central', weight: 0, commanderOnly: true, desc: 'A linhagem imperial governante, dotada de poder devastador e Ki supremo.', mods: { atk: 22, def: 16, hp: 60, spd: 14, acc: 12, ki: 28 } }
];

const resourceBuildingDefs = [
  {
    id: 'metal',
    name: 'Sintetizador Katchin',
    desc: 'Refina ligas metálicas de alta densidade para construções, tropas e cápsulas imperiais.',
    baseMetal: 55, baseCrystal: 15, costFactor: 1.48,
    rate: 55, energyFactor: 10, buildSec: 10,
    isResourceBuilding: true,
    reqBuildings: {}, reqTech: {},
    icon: '⛏'
  },
  {
    id: 'crystal',
    name: 'Fábrica Scouter',
    desc: 'Produz cristais e circuitos de rastreamento de Ki para Scouters e pesquisas imperiais.',
    baseMetal: 45, baseCrystal: 20, costFactor: 1.55,
    rate: 36, energyFactor: 10, buildSec: 12,
    isResourceBuilding: true,
    reqBuildings: {}, reqTech: {},
    icon: '⚡'
  },
  {
    id: 'fuel',
    name: 'Extrator de Plasma',
    desc: 'Extrai plasma energético indispensável para propulsão de cápsulas e viagens espaciais.',
    baseMetal: 150, baseCrystal: 50, costFactor: 1.48,
    rate: 28, energyFactor: 18, buildSec: 14,
    isResourceBuilding: true,
    reqBuildings: {}, reqTech: {},
    icon: '♨'
  },
  {
    id: 'reactor',
    name: 'Reator de Ki',
    desc: 'Gera energia de Ki concentrada para manter todas as minas e instalações operando em 100%.',
    baseMetal: 70, baseCrystal: 25, costFactor: 1.48,
    rate: 45, energyFactor: 0, buildSec: 12,
    isResourceBuilding: true,
    reqBuildings: {}, reqTech: {},
    icon: '🔋'
  },
  {
    id: 'fusion',
    name: 'Planta de Fusão de Plasma',
    desc: 'Converte Combustível (Plasma) em energia de altíssima potência para grandes complexos industriais.',
    baseMetal: 450, baseCrystal: 180, baseFuel: 90, costFactor: 1.8,
    rate: 30, fuelFactor: 10, energyFactor: 0, buildSec: 24,
    isResourceBuilding: true,
    reqBuildings: { fuel: 5 }, reqTech: { energy_tech: 3 },
    icon: '⚛'
  },
  {
    id: 'metal_storage',
    name: 'Armazém de Katchin',
    desc: 'Silo blindado de alta capacidade para estocar Ligas Metálicas produzidas pelas minas.',
    baseMetal: 250, baseCrystal: 0, costFactor: 2.0,
    isStorageBuilding: true, storageResource: 'metal', buildSec: 14,
    reqBuildings: {}, reqTech: {},
    icon: '📦'
  },
  {
    id: 'crystal_storage',
    name: 'Armazém de Cristal de Ki',
    desc: 'Câmara isolada de contenção para armazenar Cristais de Ki e circuitos refinados.',
    baseMetal: 250, baseCrystal: 125, costFactor: 2.0,
    isStorageBuilding: true, storageResource: 'crystal', buildSec: 16,
    reqBuildings: {}, reqTech: {},
    icon: '💎'
  },
  {
    id: 'fuel_storage',
    name: 'Tanque de Plasma',
    desc: 'Reservatório criogênico pressurizado para armazenamento seguro de Combustível.',
    baseMetal: 250, baseCrystal: 250, costFactor: 2.0,
    isStorageBuilding: true, storageResource: 'fuel', buildSec: 18,
    reqBuildings: {}, reqTech: {},
    icon: '🛢️'
  }
];

const facilityBuildingDefs = [
  {
    id: 'imperial_base',
    name: 'Base Imperial',
    desc: 'Expansão estrutural da Nave-Mãe (estilo Base Lunar do OGame): cada nível libera +3 campos totais (consumindo 1 campo para a própria Base, resultando em +2 espaços livres por nível).',
    baseMetal: 20000, baseCrystal: 40000, baseFuel: 20000, costFactor: 2.0,
    buildSec: 36, isFacilityBuilding: true, mothershipOnly: true,
    reqBuildings: {}, reqTech: {},
    icon: '🛸'
  },
  {
    id: 'robotics',
    name: 'Fábrica de Autômatos',
    desc: 'Linha robótica de montagem (fábrica de robôs): reduz o tempo de construção das edificações em 1 / (1 + Nível).',
    baseMetal: 200, baseCrystal: 60, baseFuel: 100, costFactor: 2.0,
    buildSec: 20, isFacilityBuilding: true,
    reqBuildings: {}, reqTech: {},
    icon: '🤖'
  },
  {
    id: 'barracks',
    name: 'Quartel Imperial',
    desc: 'Aloja legiões imperiais (+200 vagas/nível), acelera o treinamento e desbloqueia classes avançadas de tropas.',
    baseMetal: 200, baseCrystal: 100, baseFuel: 50, costFactor: 2.0,
    buildSec: 18, isFacilityBuilding: true,
    reqBuildings: { robotics: 2 }, reqTech: {},
    icon: '♜'
  },
  {
    id: 'tech_lab',
    name: 'Central de Tecnologia',
    desc: 'Laboratório de pesquisas avançadas: habilita e acelera tecnologias de extração, combate, navegação e inteligência.',
    baseMetal: 150, baseCrystal: 250, baseFuel: 100, costFactor: 2.0,
    buildSec: 22, isFacilityBuilding: true,
    reqBuildings: {}, reqTech: {},
    icon: '🔬'
  },
  {
    id: 'nanite_factory',
    name: 'Fábrica de Nanites',
    desc: 'Enxames de montagem molecular: reduz o tempo de construção de todas as estruturas e tropas pela metade (÷ 2^Nível).',
    baseMetal: 50000, baseCrystal: 25000, baseFuel: 5000, costFactor: 2.0,
    buildSec: 45, isFacilityBuilding: true,
    reqBuildings: { robotics: 10 }, reqTech: { computer_tech: 10 },
    icon: '🧬'
  },
  {
    id: 'imperial_dome',
    name: 'Domo Imperial',
    desc: 'Campo de contenção energética (escudo planetário): cada nível aumenta em +20% a defesa do Domo (base 500 de escudo).',
    baseMetal: 1500, baseCrystal: 1000, baseFuel: 0, costFactor: 2.0,
    buildSec: 28, isFacilityBuilding: true,
    reqBuildings: { barracks: 2 }, reqTech: { shielding_tech: 2 },
    icon: '🛡️'
  },
  {
    id: 'iron_dome',
    name: 'Domo de Ferro',
    desc: 'Silo defensivo antimísseis (10 mísseis interceptadores por nível) e proteção contra bombardeios orbitais.',
    baseMetal: 3000, baseCrystal: 3000, baseFuel: 200, costFactor: 2.0,
    buildSec: 32, isFacilityBuilding: true,
    reqBuildings: { barracks: 4 }, reqTech: { impulse_drive: 1 },
    icon: '🚀'
  }
];

const buildingDefs = [...resourceBuildingDefs, ...facilityBuildingDefs];

const ogameDirectivesDefs = [
  {
    numeral: 'I',
    title: 'Diretiva I – Uma economia sólida',
    missions: [
      {
        id: 'd1_m1',
        header: 'Bem-vindo Comandante!',
        portrait: 'nova',
        text: 'Bem-vindo ao Império de Freeza! Sou a Oficial Nova e estou aqui para orientar você na expansão do seu domínio intergaláctico. Vamos começar pelas bases da nossa economia.',
        tasks: ['Acesse o menu Diretivas e confira suas missões ativas'],
        reward: { credits: 250 },
        rewardLabel: '250 Zeni Imperial'
      },
      {
        id: 'd1_m2',
        header: 'Recursos importantes',
        portrait: 'metal',
        text: 'O Metal (Katchin) é um dos seus recursos mais importantes. Você pode produzi-lo nos Sintetizadores de Katchin, mas eles precisam de Energia para operar.',
        tasks: ['Evolua o Sintetizador Katchin para o Nível 2 ou superior'],
        reward: { metal: 280, fuel: 80 },
        rewardLabel: '280 Metal · 80 Plasma'
      },
      {
        id: 'd1_m3',
        header: 'Cristais de Ki',
        portrait: 'crystal',
        text: 'Os Cristais de Ki alimentam Scouters, sistemas ópticos e pesquisas avançadas do Império.',
        tasks: ['Evolua a Fábrica Scouter para o Nível 2 ou superior'],
        reward: { crystal: 160, metal: 150 },
        rewardLabel: '160 Cristal · 150 Metal'
      }
    ]
  },
  {
    numeral: 'II',
    title: 'Diretiva II – Energia e armazenamento',
    missions: [
      {
        id: 'd2_m1',
        header: 'Reator de Ki',
        portrait: 'reactor',
        text: 'Sem energia suficiente, a eficiência de extração cai. Mantenha o Reator de Ki acompanhando suas instalações.',
        tasks: ['Evolua o Reator de Ki para o Nível 2 ou superior'],
        reward: { metal: 300, crystal: 120, fuel: 100 },
        rewardLabel: '300 Metal · 120 Cristal · 100 Plasma'
      },
      {
        id: 'd2_m2',
        header: 'Extrator de Plasma',
        portrait: 'fuel',
        text: 'O Plasma (Combustível) move cápsulas, motores espaciais e plantas de fusão.',
        tasks: ['Evolua o Extrator de Plasma para o Nível 2 ou superior'],
        reward: { fuel: 240, metal: 220, credits: 250 },
        rewardLabel: '240 Plasma · 220 Metal · 250 Zeni Imperial'
      },
      {
        id: 'd2_m3',
        header: 'Silagem imperial',
        portrait: 'storage',
        text: 'Garanta espaço seguro para acumular os estoques de Metal, Cristal e Plasma do seu planeta.',
        tasks: ['Construa ou evolua qualquer Armazém / Tanque para o Nível 1+'],
        reward: { metal: 380, crystal: 180, fuel: 140 },
        rewardLabel: '380 Metal · 180 Cristal · 140 Plasma'
      }
    ]
  },
  {
    numeral: 'III',
    title: 'Diretiva III – Indústria e tecnologia',
    missions: [
      {
        id: 'd3_m1',
        header: 'Automação fabril',
        portrait: 'robotics',
        text: 'A Fábrica de Autômatos acelera a linha de montagem de novas estruturas e libera o Quartel Imperial.',
        tasks: ['Construa ou evolua a Fábrica de Autômatos para o Nível 2'],
        reward: { metal: 420, fuel: 220 },
        rewardLabel: '420 Metal · 220 Plasma'
      },
      {
        id: 'd3_m2',
        header: 'Laboratório imperial',
        portrait: 'tech_lab',
        text: 'A Central de Tecnologia permite pesquisar motores, armamentos, escudos e redes de inteligência.',
        tasks: ['Construa a Central de Tecnologia (Nível 1+)'],
        reward: { crystal: 260, fuel: 220, credits: 300 },
        rewardLabel: '260 Cristal · 220 Plasma · 300 Zeni Imperial'
      },
      {
        id: 'd3_m3',
        header: 'Primeira pesquisa',
        portrait: 'research',
        text: 'Invista em pesquisa científica para dar vantagens permanentes às suas forças e propulsores.',
        tasks: ['Alcance Nível 1 em qualquer pesquisa na Central de Tecnologia'],
        reward: { crystal: 180, fuel: 100 },
        rewardLabel: '180 Cristal · 100 Plasma'
      }
    ]
  },
  {
    numeral: 'IV',
    title: 'Diretiva IV – Mobilização do Quartel',
    missions: [
      {
        id: 'd4_m1',
        header: 'Quartel Imperial',
        portrait: 'barracks',
        text: 'Com a Fábrica de Autômatos pronta, erga o Quartel Imperial para abrigar e treinar suas legiões.',
        tasks: ['Construa o Quartel Imperial (Nível 1+)'],
        reward: { metal: 260, crystal: 120 },
        rewardLabel: '260 Metal · 120 Cristal'
      },
      {
        id: 'd4_m2',
        header: 'Primeira tropa',
        portrait: 'troop',
        text: 'Recrute tropas ou naves no Quartel para compor sua força de intervenção.',
        tasks: ['Possua pelo menos 1 unidade recrutada no Quartel'],
        reward: { metal: 450, fuel: 250, credits: 350 },
        rewardLabel: '450 Metal · 250 Plasma · 350 Zeni Imperial'
      }
    ]
  },
  {
    numeral: 'V',
    title: 'Diretiva V – Comando, reconhecimento e preparação planetária',
    missions: [
      {
        id: 'd5_m1',
        header: 'Braço Direito do Comando',
        portrait: 'general',
        text: 'Para interagir e comandar campanhas em outros planetas, nomeie primeiro seu Braço Direito no Alto Comando — o Império devolve o investimento inicial em Zeni Imperial mais bônus de suprimentos.',
        tasks: ['Nomeie seu Braço Direito no Alto Comando'],
        reward: { credits: 450, metal: 250, crystal: 120 },
        rewardLabel: '450 Zeni Imperial · 250 Metal · 120 Cristal'
      },
      {
        id: 'd5_m2',
        header: 'Olhos no espaço',
        portrait: 'spy',
        text: 'Com seu Braço Direito nomeado, envie sondas de espionagem antes de invadir para revelar defesas, recursos e resistência planetária.',
        tasks: ['Realize ao menos 1 missão de reconhecimento / espionagem'],
        reward: { crystal: 220, fuel: 120 },
        rewardLabel: '220 Cristal · 120 Plasma'
      },
      {
        id: 'd5_m3',
        header: 'Legião pronta para a fronteira',
        portrait: 'conquest',
        text: 'Com liderança definida e inteligência mapeada, reúna forças suficientes no Quartel para avançar sobre outros mundos.',
        tasks: ['Acumule ao menos 15 combatentes/unidades prontas no Quartel Imperial'],
        reward: { troops: { grunts: 15 } },
        rewardLabel: '15 Soldados Rasos (Quartel)'
      }
    ]
  },
  {
    numeral: 'VI',
    title: 'Diretiva VI – Conquista planetária',
    missions: [
      {
        id: 'd6_m1',
        header: 'Subjugação de mundos',
        portrait: 'conquest',
        text: 'Expanda a fronteira do Império subjugando planetas e instalando bases sob seu comando.',
        tasks: ['Conquiste ao menos 1 planeta na Galáxia'],
        reward: { credits: 700, metal: 400, crystal: 250 },
        rewardLabel: '700 Zeni Imperial · 400 Metal · 250 Cristal'
      }
    ]
  },
  {
    numeral: 'VII',
    title: 'Diretiva VII – Defesa e fortificação',
    missions: [
      {
        id: 'd7_m1',
        header: 'Escudo do domínio',
        portrait: 'dome',
        text: 'Proteja suas instalações e colônias com escudos energéticos e sistemas defensivos.',
        tasks: ['Construa o Domo Imperial ou Domo de Ferro (Nível 1+)'],
        reward: { metal: 500, crystal: 350, fuel: 200 },
        rewardLabel: '500 Metal · 350 Cristal · 200 Plasma'
      }
    ]
  },
  {
    numeral: 'VIII',
    title: 'Diretiva VIII – Supremacia do Império',
    missions: [
      {
        id: 'd8_m1',
        header: 'Império consolidado',
        portrait: 'empire',
        text: 'Domine múltiplos setores e consolide uma economia autossuficiente digna do Império Galáctico.',
        tasks: ['Atinja Nível 2+ de Comandante ou conquiste 2+ planetas'],
        reward: { credits: 1200, metal: 800, crystal: 600, fuel: 400 },
        rewardLabel: '1.200 Zeni Imperial · 800 Metal · 600 Cristal · 400 Plasma'
      }
    ]
  }
];

const researchDefs = [
  // === TECNOLOGIAS BÁSICAS ===
  {
    id: 'energy_tech', category: 'Básicas', name: 'Controle de Fluxo de Ki', icon: '⚡',
    desc: 'Domínio energético de alto rendimento: otimiza a Planta de Fusão de Plasma (+1% no expoente por nível) e habilita redes avançadas.',
    baseMetal: 0, baseCrystal: 160, baseFuel: 80, factor: 2.0, reqLab: 1, reqTech: {}, max: 20
  },
  {
    id: 'laser_tech', category: 'Básicas', name: 'Feixes de Energia Arcosiana', icon: '🔦',
    desc: 'Concentração de raios de Ki de alta frequência: base para armamentos ópticos e sistemas de plasma.',
    baseMetal: 80, baseCrystal: 40, baseFuel: 0, factor: 2.0, reqLab: 1, reqTech: { energy_tech: 2 }, max: 20
  },
  {
    id: 'ion_tech', category: 'Básicas', name: 'Descarga de Íons Cósmicos', icon: '🌀',
    desc: 'Feixes ionizados desestabilizadores de escudos e matéria densa; reduz custos de desmobilização.',
    baseMetal: 250, baseCrystal: 90, baseFuel: 30, factor: 2.0, reqLab: 4, reqTech: { laser_tech: 5, energy_tech: 4 }, max: 20
  },
  {
    id: 'hyperspace_tech', category: 'Básicas', name: 'Dobra Dimensional', icon: '🌌',
    desc: 'Manipulação do espaço-tempo para viagens interestelares e ampliação da capacidade de carga das cápsulas (+5%/nível).',
    baseMetal: 0, baseCrystal: 800, baseFuel: 400, factor: 2.0, reqLab: 7, reqTech: { energy_tech: 5, shielding_tech: 5 }, max: 20
  },
  {
    id: 'plasma_tech', category: 'Básicas', name: 'Supernova de Plasma', icon: '☄️',
    desc: 'Refino e compressão extrema de plasma: aumenta a produção de Metal (+1%/nv), Cristal (+0,66%/nv) e Plasma (+0,33%/nv).',
    baseMetal: 400, baseCrystal: 800, baseFuel: 200, factor: 2.0, reqLab: 4, reqTech: { energy_tech: 8, laser_tech: 10, ion_tech: 5 }, max: 20
  },

  // === PROPULSÃO & TRANSPORTE ===
  {
    id: 'combustion_drive', category: 'Propulsão', name: 'Propulsão de Cápsula Orbital', icon: '🚀',
    desc: 'Motores de combustão rápida para naves leves e cápsulas de reconhecimento (+10% velocidade/nível).',
    baseMetal: 120, baseCrystal: 0, baseFuel: 180, factor: 2.0, reqLab: 1, reqTech: { energy_tech: 1 }, max: 20
  },
  {
    id: 'impulse_drive', category: 'Propulsão', name: 'Impulso de Sub-Luz Imperial', icon: '🛸',
    desc: 'Propulsão de choque de médio alcance para cruzadores e transportes pesados (+20% velocidade/nível).',
    baseMetal: 400, baseCrystal: 800, baseFuel: 120, factor: 2.0, reqLab: 2, reqTech: { energy_tech: 1 }, max: 20
  },
  {
    id: 'hyperspace_drive', category: 'Propulsão', name: 'Propulsão de Dobra Galáctica', icon: '✦',
    desc: 'Propulsores de salto profundo para frotas de elite e invasões distantes (+30% velocidade e -5% tempo de missão/nível).',
    baseMetal: 2000, baseCrystal: 4000, baseFuel: 1200, factor: 2.0, reqLab: 7, reqTech: { hyperspace_tech: 3 }, max: 20
  },

  // === TECNOLOGIAS AVANÇADAS ===
  {
    id: 'espionage_tech', category: 'Avançadas', name: 'Rede de Scouters Imperiais', icon: '🕵️',
    desc: 'Rastreadores de poder de luta de longo alcance: +12% precisão e detalhamento por nível nas missões de espionagem.',
    baseMetal: 40, baseCrystal: 110, baseFuel: 30, factor: 1.8, reqLab: 1, reqTech: {}, max: 20
  },
  {
    id: 'computer_tech', category: 'Avançadas', name: 'Central Tática de Comando', icon: '🖥️',
    desc: 'Processamento estratégico orbital: habilita +1 operação/frota simultânea por nível na Central de Operações.',
    baseMetal: 0, baseCrystal: 120, baseFuel: 180, factor: 2.0, reqLab: 1, reqTech: {}, max: 20
  },
  {
    id: 'astrophysics', category: 'Avançadas', name: 'Cartografia de Setores Galácticos', icon: '🪐',
    desc: 'Mapeamento de sistemas estelares: permite administrar +1 colônia adicional a cada 2 níveis e melhora expedições.',
    baseMetal: 800, baseCrystal: 1600, baseFuel: 800, factor: 1.75, reqLab: 3, reqTech: { espionage_tech: 4, impulse_drive: 3 }, max: 20
  },
  {
    id: 'intergalactic_network', category: 'Avançadas', name: 'Rede Neural do Império', icon: '🌐',
    desc: 'Interliga as Centrais de Tecnologia de múltiplos planetas conquistados para acelerar pesquisas globais.',
    baseMetal: 24000, baseCrystal: 40000, baseFuel: 16000, factor: 2.0, reqLab: 10, reqTech: { computer_tech: 8, hyperspace_tech: 8 }, max: 15
  },
  {
    id: 'graviton_tech', category: 'Avançadas', name: 'Singularidade de Gravidade 100G', icon: '🔮',
    desc: 'Geração de poços gravitacionais extremos capazes de destronar defesas planetárias inteiras (exige apenas Energia).',
    baseMetal: 0, baseCrystal: 0, baseFuel: 0, baseEnergy: 30000, factor: 3.0, reqLab: 12, reqTech: {}, max: 5
  },

  // === DOUTRINA DE COMBATE ===
  {
    id: 'weapons_tech', category: 'Combate', name: 'Armamento de Raios Mortais', icon: '⚔️',
    desc: 'Potencializa o poder ofensivo de todas as tropas, Generais e frotas imperiais em +10% por nível.',
    baseMetal: 200, baseCrystal: 60, baseFuel: 0, factor: 2.0, reqLab: 4, reqTech: {}, max: 20
  },
  {
    id: 'shielding_tech', category: 'Combate', name: 'Barreira de Contenção de Ki', icon: '🛡️',
    desc: 'Reforça os campos de energia e o Domo Imperial, ampliando a absorção de impacto em +10% por nível.',
    baseMetal: 60, baseCrystal: 180, baseFuel: 0, factor: 2.0, reqLab: 6, reqTech: { energy_tech: 3 }, max: 20
  },
  {
    id: 'armour_tech', category: 'Combate', name: 'Blindagem de Liga Katchin', icon: '🦾',
    desc: 'Revestimento ultradenso para armaduras de batalha e cápsulas: aumenta a resistência estrutural e reduz baixas (+10%/nv).',
    baseMetal: 250, baseCrystal: 0, baseFuel: 0, factor: 2.0, reqLab: 2, reqTech: {}, max: 20
  }
];

const combatantDefs = [
  {
    id: 'grunts',
    name: 'Soldado Raso',
    ogameEq: 'Caça Ligeiro',
    icon: '🔫',
    role: 'Caça Ligeiro · Vanguarda de assalto & ocupação',
    cost: { metal: 300, crystal: 100 },
    atk: 50, shield: 10, speed: 12500, cargo: 50, fuelCost: 8,
    reqBuildings: { barracks: 1 },
    reqTech: { combustion_drive: 1 },
    desc: 'Equivalente ao Caça Ligeiro: infantaria padrão da Força Freeza equipada com canhões de braço e armadura leve.'
  },
  {
    id: 'veterans',
    name: 'Soldado Experiente',
    ogameEq: 'Caça Pesado',
    icon: '⚔️',
    role: 'Caça Pesado · Ruptura blindada de linhas',
    cost: { metal: 600, crystal: 400 },
    atk: 150, shield: 25, speed: 10000, cargo: 100, fuelCost: 22,
    reqBuildings: { barracks: 3 },
    reqTech: { impulse_drive: 2, armour_tech: 2 },
    desc: 'Equivalente ao Caça Pesado: veteranos endurecidos em batalha com blindagem reforçada e alto poder ofensivo.'
  },
  {
    id: 'mothership_dev_cruiser',
    name: 'Slot em Desenvolvimento',
    ogameEq: 'Cruzador',
    isDevSlot: true,
    devCode: 'DEV · CRUZADOR',
    icon: '⚙️',
    role: 'Cruzador · Unidade em desenvolvimento',
    cost: { metal: 0, crystal: 0 },
    atk: 0, shield: 0, speed: 0, cargo: 0, fuelCost: 0,
    reqBuildings: {},
    reqTech: {},
    desc: 'Slot reservado para a futura classe equivalente ao Cruzador da Nave-Mãe.'
  },
  {
    id: 'mothership_dev_battleship',
    name: 'Slot em Desenvolvimento',
    ogameEq: 'Nave de Batalha',
    isDevSlot: true,
    devCode: 'DEV · NAVE DE BATALHA',
    icon: '⚙️',
    role: 'Nave de Batalha · Unidade em desenvolvimento',
    cost: { metal: 0, crystal: 0 },
    atk: 0, shield: 0, speed: 0, cargo: 0, fuelCost: 0,
    reqBuildings: {},
    reqTech: {},
    desc: 'Slot reservado para a futura classe equivalente à Nave de Batalha da Nave-Mãe.'
  },
  {
    id: 'elite_soldiers',
    name: 'Soldados de Elite',
    ogameEq: 'Interceptador',
    icon: '⚡',
    role: 'Interceptador · Ataque rápido contra forças pesadas',
    cost: { metal: 3000, crystal: 4000, fuel: 1500 },
    atk: 700, shield: 400, speed: 10000, cargo: 750, fuelCost: 75,
    reqBuildings: { barracks: 6 },
    reqTech: { hyperspace_tech: 4, hyperspace_drive: 4, laser_tech: 8 },
    desc: 'Equivalente ao Interceptador: guerreiros de elite de altíssima precisão especializados em neutralizar alvos blindados.'
  },
  {
    id: 'field_officers',
    name: 'Oficiais de Campo',
    ogameEq: 'Bombardeiro',
    icon: '💣',
    role: 'Bombardeiro · Devastação de defesas planetárias',
    cost: { metal: 5000, crystal: 2500, fuel: 1500 },
    atk: 1000, shield: 500, speed: 5000, cargo: 500, fuelCost: 115,
    reqBuildings: { barracks: 7 },
    reqTech: { impulse_drive: 6, plasma_tech: 5 },
    desc: 'Equivalente ao Bombardeiro: especialistas em bombardeio de Ki concentrado para pulverizar baterias e cúpulas inimigas.'
  },
  {
    id: 'elite_guards',
    name: 'Guarda-Costas Elite',
    ogameEq: 'Destruidor',
    icon: '🛡️',
    role: 'Destruidor · Supremacia tática & duelo de comando',
    cost: { metal: 6000, crystal: 5000, fuel: 1500 },
    atk: 2000, shield: 500, speed: 5000, cargo: 2000, fuelCost: 160,
    reqBuildings: { barracks: 8 },
    reqTech: { hyperspace_tech: 5, hyperspace_drive: 6 },
    desc: 'Equivalente ao Destruidor: guarda pessoal de elite com escudos de Ki colossais para esmagar fortificações.'
  },
  {
    id: 'mothership_dev_deathstar',
    name: 'Slot em Desenvolvimento',
    ogameEq: 'Estrela da Morte',
    isDevSlot: true,
    devCode: 'DEV · ESTRELA DA MORTE',
    icon: '⚙️',
    role: 'Estrela da Morte · Unidade em desenvolvimento',
    cost: { metal: 0, crystal: 0 },
    atk: 0, shield: 0, speed: 0, cargo: 0, fuelCost: 0,
    reqBuildings: {},
    reqTech: {},
    desc: 'Slot reservado para a futura arma suprema equivalente à Estrela da Morte na Nave-Mãe.'
  },
  {
    id: 'vice_admiral',
    name: 'Vice-Almirante',
    ogameEq: 'Ceifeira',
    icon: '♛',
    role: 'Ceifeira · Comando supremo & colheita de batalha',
    cost: { metal: 8500, crystal: 5500, fuel: 2000 },
    atk: 2800, shield: 700, speed: 7000, cargo: 10000, fuelCost: 210,
    reqBuildings: { barracks: 9 },
    reqTech: { hyperspace_tech: 6, hyperspace_drive: 7 },
    desc: 'Equivalente à Ceifeira: alto comandante imperial capaz de devastar linhas inimigas e recolher recursos em combate.'
  }
];

const civilianDefs = [
  {
    id: 'small_cargo',
    name: 'Cargueiro Pequeno',
    ogameEq: 'Cargueiro Pequeno',
    icon: '🛸',
    role: 'Cargueiro Pequeno · Transporte ágil de carga',
    cost: { metal: 200, crystal: 200 },
    atk: 5, shield: 10, speed: 5000, cargo: 5000, fuelCost: 5,
    troopSlots: 0,
    capacity: 0,
    reqBuildings: { barracks: 2 },
    reqTech: { combustion_drive: 2 },
    desc: 'Cargueiro Pequeno (5.000 de carga de recursos) ideal para incursões rápidas e coleta de saques.'
  },
  {
    id: 'large_cargo',
    name: 'Cargueiro Grande',
    ogameEq: 'Cargueiro Grande',
    icon: '🚀',
    role: 'Cargueiro Grande · Transporte pesado de carga',
    cost: { metal: 600, crystal: 600 },
    atk: 5, shield: 25, speed: 7500, cargo: 25000, fuelCost: 18,
    troopSlots: 0,
    capacity: 0,
    reqBuildings: { barracks: 4 },
    reqTech: { combustion_drive: 6 },
    desc: 'Cargueiro Grande (25.000 de carga de recursos) blindado para grandes operações logísticas.'
  },
  {
    id: 'imperial_ark',
    name: 'Arca Imperial',
    ogameEq: 'Nave de Colonização (Transporte de Tropas)',
    icon: '🏛️',
    role: 'Nave-Transporte · 25 slots de tropa por Arca',
    cost: { metal: 1000, crystal: 2000, fuel: 1000 },
    atk: 50, shield: 100, speed: 2500, cargo: 7500, fuelCost: 150,
    troopSlots: 25,
    capacity: 25,
    reqBuildings: { barracks: 3 },
    reqTech: { impulse_drive: 2 },
    desc: 'Nave de transporte de tropas da Nave-Mãe: cada Arca Imperial transporta até 25 tropas terrestres nas invasões.'
  },
  {
    id: 'recycler',
    name: 'Reciclador',
    ogameEq: 'Reciclador',
    icon: '♻️',
    role: 'Reciclador · Coleta de campos de destroços',
    cost: { metal: 1000, crystal: 600, fuel: 200 },
    atk: 1, shield: 10, speed: 2000, cargo: 20000, fuelCost: 30,
    troopSlots: 0,
    capacity: 0,
    reqBuildings: { barracks: 4 },
    reqTech: { combustion_drive: 6, shielding_tech: 2 },
    desc: 'Reciclador orbital (20.000 de capacidade de destroços) para recolher Metal e Cristal dos campos de batalha.'
  },
  {
    id: 'spy',
    name: 'Sonda de Espionagem',
    ogameEq: 'Sonda de Espionagem (Cápsula Esférica)',
    icon: '🛰️',
    role: 'Cápsula Esférica · Reconhecimento sem ocupar slots',
    cost: { crystal: 65 },
    atk: 0, shield: 0, speed: 100000000, cargo: 5, fuelCost: 1,
    troopSlots: 0,
    usesSphericalPod: true,
    capacity: 0,
    reqBuildings: { barracks: 1 },
    reqTech: { combustion_drive: 1, espionage_tech: 1 },
    desc: 'Sonda em cápsula esférica ultrarrápida: viaja de forma independente e não ocupa slots nas Arcas.'
  },
  {
    id: 'solar_satellite',
    name: 'Satélite Solar',
    ogameEq: 'Satélite Solar',
    icon: '☀️',
    role: 'Satélite Solar · Geração orbital de energia',
    cost: { crystal: 200, fuel: 50 },
    atk: 1, shield: 1, speed: 0, cargo: 0, fuelCost: 0,
    energyOutput: 35,
    troopSlots: 0,
    capacity: 0,
    reqBuildings: { barracks: 1 },
    reqTech: { energy_tech: 1 },
    desc: 'Satélite em órbita da Nave-Mãe que gera +35 de Energia por unidade construída.'
  },
  {
    id: 'crawler',
    name: 'Rastejador',
    ogameEq: 'Rastejador',
    icon: '🚜',
    role: 'Rastejador · +0,5% produção das minas por unidade',
    cost: { metal: 200, crystal: 200, fuel: 100 },
    atk: 1, shield: 1, speed: 0, cargo: 0, fuelCost: 0,
    mineProdBonus: 0.005,
    troopSlots: 0,
    capacity: 0,
    reqBuildings: { barracks: 3 },
    reqTech: { combustion_drive: 4, armour_tech: 4, laser_tech: 4 },
    desc: 'Unidade industrial pesada que amplia em +0,5% a extração de Metal, Cristal e Plasma (até +50%).'
  }
];

const activeCombatantDefs = combatantDefs.filter(d => !d.isDevSlot);
const allBarracksDefs = [...activeCombatantDefs, ...civilianDefs];

const colonyCombatantDefs = [
  {
    id: 'colony_militia',
    name: 'Milícia Local',
    icon: '🛡️',
    role: 'Guarnição leve de contenção planetária',
    cost: { metal: 140, crystal: 40 },
    atk: 32, shield: 20, speed: 9000, cargo: 40, fuelCost: 3,
    reqBuildings: { barracks: 1 },
    reqTech: {},
    desc: 'Força local recrutada no mundo conquistado para patrulhar setores e proteger extratoras.'
  },
  {
    id: 'colony_shock',
    name: 'Assaltante de Setor',
    icon: '⚔️',
    role: 'Infantaria de resposta rápida da colônia',
    cost: { metal: 260, crystal: 110, fuel: 20 },
    atk: 78, shield: 38, speed: 11000, cargo: 75, fuelCost: 7,
    reqBuildings: { barracks: 2 },
    reqTech: {},
    desc: 'Unidade de linha de frente treinada nas instalações locais do domínio conquistado.'
  }
];

const colonyCivilianDefs = [
  {
    id: 'colony_hauler',
    name: 'Transportador Local',
    icon: '📦',
    role: 'Logística interna e suporte de suprimentos',
    cost: { metal: 180, crystal: 90 },
    atk: 5, shield: 15, speed: 6500, cargo: 3500, fuelCost: 4,
    capacity: 40,
    reqBuildings: { barracks: 1 },
    reqTech: {},
    desc: 'Veículo de carga leve para movimentação regional e apoio à guarnição do mundo.'
  }
];

const colonyDevelopmentSlots = [
  { id: 'col_dev_1', code: 'SLOT DEV-01', label: 'Em Desenvolvimento', note: 'Nova linha de tropas da colônia em desenvolvimento.' },
  { id: 'col_dev_2', code: 'SLOT DEV-02', label: 'Em Desenvolvimento', note: 'Unidade especializada de domínio em desenvolvimento.' },
  { id: 'col_dev_3', code: 'SLOT DEV-03', label: 'Em Desenvolvimento', note: 'Esquadrão de suporte planetário em desenvolvimento.' },
  { id: 'col_dev_4', code: 'SLOT DEV-04', label: 'Em Desenvolvimento', note: 'Divisão de elite local em desenvolvimento.' }
];

const allColonyBarracksDefs = [...colonyCombatantDefs, ...colonyCivilianDefs];


const RAPID_FIRE_ENABLED = false;
const rapidFireRules = {};


const specialForceTemplates = [
  { name: 'Capitão Korg', race: 'brench', specialty: 'Líder Tático & Troca de Corpo', style: 'Mutante estrategista de velocidade relâmpago.' },
  { name: 'Rikuum-X', race: 'dodoria', specialty: 'Artilharia Pesada & Impacto', style: 'Colosso mutante especializado em explosões de Ki.' },
  { name: 'Burter-Z', race: 'brench', specialty: 'Velocidade Supersônica', style: 'Especialista em ataques múltiplos em alta velocidade.' },
  { name: 'Jeice-V', race: 'zarbonian', specialty: 'Esferas de Magma & Técnica', style: 'Mestre em rajadas concentradas de energia.' },
  { name: 'Guldo-M', race: 'litt', specialty: 'Paralisia Psíquica', style: 'Mutante telepata capaz de imobilizar alvos.' }
];

const strategyDefs = [
  { id: 'frontal', name: 'Ataque Frontal', icon: '💥', powerMult: 1.22, casualtyMult: 1.25, infraDamage: 18, intelBonus: 0, desc: '+22% poder ofensivo imediato, porém sofre +25% baixas e causa dano moderado à infraestrutura.' },
  { id: 'infiltration', name: 'Infiltração Tática', icon: '🥷', powerMult: 1.10, casualtyMult: 0.75, infraDamage: 4, intelBonus: 0.15, desc: 'Reduz baixas em 25% e preserva 96% do planeta. Requer relatório de espionagem detalhado.' },
  { id: 'surgical', name: 'Ataque Cirúrgico', icon: '🎯', powerMult: 1.16, casualtyMult: 0.85, infraDamage: 6, intelBonus: 0.08, desc: 'Focado em eliminar comandantes e bases-chave. Recebe bônus extra com Forças Especiais / Guarda-Costas.' },
  { id: 'terror', name: 'Dominação pelo Medo', icon: '☠️', powerMult: 1.28, casualtyMult: 0.90, infraDamage: 32, intelBonus: 0, desc: '+28% poder de intimidação e pacificação rápida, mas destrói até 32% do valor comercial do mundo.' }
];

const generalSpecialties = [
  { id: 'frontal_rupture', name: 'Doutrina da Ruptura Frontal', desc: '+22% poder ofensivo em Ataque Frontal e quebra de Perímetro Fortificado.', preferredStrategy: 'frontal', bonusPower: 0.22 },
  { id: 'infiltration_shadow', name: 'Doutrina da Infiltração & Sabotagem', desc: '+18% eficiência em Infiltração Tática, -15% baixas e vantagem contra Rede Automatizada.', preferredStrategy: 'infiltration', bonusPower: 0.18 },
  { id: 'surgical_duelist', name: 'Doutrina do Golpe Cirúrgico', desc: '+24% letalidade em Ataque Cirúrgico (Forças Especiais vs. Comandante e Guarda).', preferredStrategy: 'surgical', bonusPower: 0.24 },
  { id: 'terror_tyranny', name: 'Doutrina do Terror Tirânico', desc: '+15% chance de sucesso em Dominação pelo Medo e +20% poder de intimidação.', preferredStrategy: 'terror', bonusPower: 0.20 }
];

const GENERAL_ROULETTE_COST = 750;

const dbzGeneralPool = [
  {
    tplId: 'broly_z',
    name: 'Broly (Lendário)',
    race: 'saiyan',
    specialtyId: 'frontal_rupture',
    title: 'Saiyajin Lendário',
    bio: 'Poder de luta colossal e fúria incontrolável; esmaga linhas fortificadas na força bruta.',
    mods: { atk: 28, def: 12, hp: 70, spd: 8, acc: 2, ki: 32 },
    hireCost: 1650,
    challenge: {
      id: 'broly_rampage',
      title: 'Fúria Incontrolável',
      desc: 'Vença 3 combates usando Ataque Frontal e cause ao menos 6.500 de dano acumulado.',
      type: 'frontal_wins_and_dmg',
      targetWins: 3,
      targetDmg: 6500
    }
  },
  {
    tplId: 'nappa_elite',
    name: 'Nappa',
    race: 'saiyan',
    specialtyId: 'frontal_rupture',
    title: 'General de Choque Saiyajin',
    bio: 'Veterano brutal especializado em abrir crateras e varrer guarnições terrestres.',
    mods: { atk: 18, def: 10, hp: 45, spd: 4, acc: 4, ki: 16 },
    hireCost: 1050,
    challenge: {
      id: 'nappa_crush',
      title: 'Arrasar Defesas',
      desc: 'Destrua 40 unidades/defesas inimigas e vença 3 batalhas em Ataque Frontal.',
      type: 'frontal_kills',
      targetWins: 3,
      targetKills: 40
    }
  },
  {
    tplId: 'piccolo_tactician',
    name: 'Piccolo',
    race: 'namekian',
    specialtyId: 'surgical_duelist',
    title: 'Estrategista Namekuseijin',
    bio: 'Mente fria, regeneração e golpes perfurantes precisos para abater líderes.',
    mods: { atk: 16, def: 14, hp: 55, spd: 10, acc: 16, ki: 24 },
    hireCost: 1350,
    challenge: {
      id: 'piccolo_precision',
      title: 'Makankosappo Cirúrgico',
      desc: 'Conclua 3 combates com Ataque Cirúrgico (Forças Especiais) e abata 3 Comandantes/Guardas.',
      type: 'surgical_mastery',
      targetWins: 3,
      targetEliteKills: 3
    }
  },
  {
    tplId: 'vegeta_prince',
    name: 'Vegeta (Príncipe)',
    race: 'saiyan',
    specialtyId: 'surgical_duelist',
    title: 'Príncipe dos Saiyajins',
    bio: 'Orgulho guerreiro letal em duelos diretos contra comandantes de elite.',
    mods: { atk: 24, def: 12, hp: 48, spd: 14, acc: 15, ki: 28 },
    hireCost: 1550,
    challenge: {
      id: 'vegeta_pride',
      title: 'Orgulho do Príncipe',
      desc: 'Vença 3 combates sem sofrer NENHUMA baixa imperial OU abata 4 Comandantes inimigos.',
      type: 'flawless_or_cmd',
      targetFlawless: 3,
      targetCmdKills: 4
    }
  },
  {
    tplId: 'dr_gero',
    name: 'Dr. Gero (Androide 20)',
    race: 'android',
    specialtyId: 'infiltration_shadow',
    title: 'Cientista Cibernético',
    bio: 'Absorção de energia e leitura eletrônica capaz de sabotar qualquer rede automatizada.',
    mods: { atk: 14, def: 16, hp: 40, spd: 12, acc: 18, ki: 20 },
    hireCost: 1250,
    challenge: {
      id: 'gero_sabotage',
      title: 'Hackear Rede Orbital',
      desc: 'Conclua 3 combates em Infiltração Tática mantendo infraestrutura planetária ≥ 90%.',
      type: 'infiltration_clean',
      targetWins: 3,
      minInfra: 90
    }
  },
  {
    tplId: 'baby_tsufurujin',
    name: 'Baby (Tsufurujin)',
    race: 'tsufurujin',
    specialtyId: 'infiltration_shadow',
    title: 'Parasita Vingador Tsufurujin',
    bio: 'Infiltração silenciosa e controle biológico para subjugar mundos por dentro.',
    mods: { atk: 15, def: 11, hp: 38, spd: 16, acc: 17, ki: 22 },
    hireCost: 1300,
    challenge: {
      id: 'baby_parasite',
      title: 'Infiltração Parasita',
      desc: 'Vença 3 combates com Infiltração Tática e saqueie ao menos 4.500 recursos acumulados.',
      type: 'infiltration_loot',
      targetWins: 3,
      targetLoot: 4500
    }
  },
  {
    tplId: 'krillin_veteran',
    name: 'Kuririn (Tático)',
    race: 'human',
    specialtyId: 'infiltration_shadow',
    title: 'Mestre Humano do Kienzan',
    bio: 'Agilidade, ocultação de Ki e cortes precisos que superam inimigos muito maiores.',
    mods: { atk: 13, def: 10, hp: 32, spd: 15, acc: 19, ki: 18 },
    hireCost: 980,
    challenge: {
      id: 'krillin_kienzan',
      title: 'Corte Furtivo Kienzan',
      desc: 'Vença 3 combates com Infiltração Tática sofrendo no máximo 1 baixa por batalha.',
      type: 'infiltration_lowloss',
      targetWins: 3,
      maxLosses: 1
    }
  },
  {
    tplId: 'frieza_emperor',
    name: 'Freeza (Forma Final)',
    race: 'changeling',
    specialtyId: 'terror_tyranny',
    title: 'Imperador do Terror Galáctico',
    bio: 'Crueldade absoluta e aura opressora que faz civilizações inteiras se renderem pelo medo.',
    mods: { atk: 26, def: 18, hp: 65, spd: 16, acc: 14, ki: 34 },
    hireCost: 1850,
    challenge: {
      id: 'frieza_dread',
      title: 'Imperador do Medo',
      desc: 'Subjugue 3 planetas usando Dominação pelo Medo com sucesso.',
      type: 'terror_wins',
      targetWins: 3
    }
  },
  {
    tplId: 'cell_perfect',
    name: 'Cell (Perfeito)',
    race: 'bio_android',
    specialtyId: 'terror_tyranny',
    title: 'Ser Bio-Androide Perfeito',
    bio: 'Células de Saiyajins, Namekuseijins e Freeza combinadas em intimidação perfeita.',
    mods: { atk: 25, def: 17, hp: 62, spd: 15, acc: 16, ki: 30 },
    hireCost: 1750,
    challenge: {
      id: 'cell_games',
      title: 'Jogos de Cell',
      desc: 'Vença 3 combates em Dominação pelo Medo e acumule +120 de Reputação em campanha.',
      type: 'terror_rep',
      targetWins: 3,
      targetRep: 120
    }
  }
];

const defenseDoctrineDefs = {
  fortified: {
    id: 'fortified',
    name: 'Perímetro Fortificado',
    icon: '🏰',
    desc: 'Barricadas pesadas, cúpulas e baterias defensivas concentradas.',
    weakTo: 'frontal',
    strongAgainst: 'infiltration'
  },
  automated: {
    id: 'automated',
    name: 'Rede Automatizada',
    icon: '🤖',
    desc: 'Sensores orbitais, drones e torres autônomas sem medo psicológico.',
    weakTo: 'infiltration',
    strongAgainst: 'terror'
  },
  elite_command: {
    id: 'elite_command',
    name: 'Comando Centralizado',
    icon: '👑',
    desc: 'Guarda de elite e liderança tática que punem avanços frontais.',
    weakTo: 'surgical',
    strongAgainst: 'frontal'
  },
  low_morale: {
    id: 'low_morale',
    name: 'Guarnição de Baixa Moral',
    icon: '🏳️',
    desc: 'Clãs divididos e milícias instáveis suscetíveis ao terror imperial.',
    weakTo: 'terror',
    strongAgainst: 'surgical'
  }
};

const MAX_UNIVERSES = 7;
const MAX_GALAXIES = 400;
const GALAXY_SLOTS = 15;

const corePlanetDefs = [
  { id: 'kryos', name: 'Kryos-7', universe: 1, galaxy: 1, system: 12, slot: 6, fields: 175, area: 4000, difficulty: 120, value: 6500, metal: 1200, crystal: 500, fuel: 350, doctrine: 'fortified', kind: 'Mundo mineral', population: '1,8 milhão (Mineiros e milícias)', defenderName: 'Comandante Kael', bases: 3, desc: 'Crosta rica em ligas metálicas no Universo 1. Resistência local organizada em três complexos.' },
  { id: 'vegeta', name: 'Planeta Vegeta', universe: 1, galaxy: 2, system: 8, slot: 5, fields: 210, area: 9500, difficulty: 420, value: 16000, metal: 2400, crystal: 1600, fuel: 1200, doctrine: 'fortified', kind: 'Mundo Saiyajin', population: '3,6 milhões (Guerreiros Saiyajins)', defenderName: 'Rei Vegeta III', bases: 4, desc: 'Mundo natal dos Saiyajins com gravidade 10x. Dominá-lo libera todas as pesquisas avançadas de propulsão e dobra.' },
  { id: 'vega', name: 'Vega Prime', universe: 1, galaxy: 4, system: 18, slot: 8, fields: 195, area: 8000, difficulty: 680, value: 18500, metal: 1800, crystal: 2200, fuel: 950, doctrine: 'automated', kind: 'Mundo tecnológico', population: '4,2 milhões (Tecnocratas)', defenderName: 'Diretor Vex', bases: 4, desc: 'Antiga colônia industrial com escudos orbitais. Dominá-la desbloqueia pesquisas de cartografia e rede neural.' },
  { id: 'drax', name: 'Draxion', universe: 2, galaxy: 15, system: 25, slot: 7, fields: 185, area: 12000, difficulty: 1150, value: 24000, metal: 2600, crystal: 2100, fuel: 1900, doctrine: 'low_morale', kind: 'Mundo energético', population: '3,1 milhões (Clãs guerreiros)', defenderName: 'Lorde Korgon', bases: 4, desc: 'Planeta hostil no Universo 2 com depósitos de energia instáveis e fortalezas vulcânicas.' },
  { id: 'namek', name: 'Namek Secundário', universe: 3, galaxy: 42, system: 7, slot: 4, fields: 225, area: 16000, difficulty: 2400, value: 45000, metal: 3800, crystal: 5200, fuel: 2800, doctrine: 'elite_command', kind: 'Mundo Namekuseijin', population: '950 mil (Guerreiros místicos)', defenderName: 'Ancião Nail-Z', bases: 5, desc: 'Planeta de três sóis no Universo 3. Dominá-lo libera as tecnologias de Íons e Supernova de Plasma.' },
  { id: 'zarbon', name: 'Zarbon-Delta', universe: 4, galaxy: 110, system: 19, slot: 9, fields: 205, area: 24000, difficulty: 4800, value: 78000, metal: 6200, crystal: 5600, fuel: 4500, doctrine: 'fortified', kind: 'Mundo estratégico', population: '8,5 milhões (Hub comercial)', defenderName: 'Almirante Solis', bases: 5, desc: 'Ponto de passagem comercial fortificado no Universo 4 com baterias planetárias.' },
  { id: 'yardrat', name: 'Yardrat-Prime', universe: 5, galaxy: 215, system: 11, slot: 6, fields: 190, area: 20000, difficulty: 6500, value: 96000, metal: 7200, crystal: 8900, fuel: 6100, doctrine: 'automated', kind: 'Mundo dimensional', population: '1,4 milhão (Mestres do Teletransporte)', defenderName: 'Mestre Pybara', bases: 5, desc: 'Mundo misterioso no Universo 5 habitado por especialistas em deslocamento instantâneo.' },
  { id: 'new_vegeta', name: 'Novo Planeta Vegeta', universe: 6, galaxy: 308, system: 14, slot: 10, fields: 230, area: 28000, difficulty: 8600, value: 128000, metal: 10500, crystal: 9200, fuel: 8400, doctrine: 'fortified', kind: 'Fortaleza Saiyajin', population: '6,2 milhões (Guarda Real)', defenderName: 'General Paragus-X', bases: 6, desc: 'Colônia militarizada no Universo 6 com estaleiros orbitais e defesas pesadas.' },
  { id: 'cold', name: 'Cold Station', universe: 7, galaxy: 399, system: 3, slot: 12, fields: 250, area: 32000, difficulty: 11000, value: 165000, metal: 14000, crystal: 18000, fuel: 12000, doctrine: 'elite_command', kind: 'Setor imperial', population: '14 milhões (Guarnição de elite)', defenderName: 'General Frost-IX', bases: 6, desc: 'Fortaleza suprema no confim do Universo 7. Dominá-la desbloqueia a tecnologia de Gravidade 100G.' }
];

const PROCEDURAL_PLANET_PREFIXES = ['Frieza-', 'Katchin-', 'Zeni-', 'Arlia-', 'Kanassa-', 'Litt-', 'Brench-', 'Makyo-', 'Bas-', 'Shamo-', 'Gelbo-', 'Meat-'];
const PROCEDURAL_DOCTRINES = ['fortified', 'automated', 'low_morale', 'elite_command'];
const PROCEDURAL_KINDS = ['Mundo mineral', 'Posto fronteiriço', 'Mundo energético', 'Colônia industrial', 'Lua fortificada'];
const PROCEDURAL_DEFENDERS = ['Comandante Nappa-V', 'Capitão Orlen', 'Lorde Cui-IX', 'Sub-Comandante Malak', 'General Tagoma-R', 'Prefeito Sorbet-II'];

function buildProceduralSectorPlanets(universe, galaxy) {
  const u = Math.max(1, Math.min(MAX_UNIVERSES, Math.floor(Number(universe) || 1)));
  const g = Math.max(1, Math.min(MAX_GALAXIES, Math.floor(Number(galaxy) || 1)));
  const list = [];
  const seed = u * 1009 + g * 37;
  const count = 2 + (seed % 3);
  const usedSlots = new Set(corePlanetDefs.filter(p => p.universe === u && p.galaxy === g).map(p => p.slot));
  if (u === 1 && g === 1) {
    usedSlots.add(1);
    usedSlots.add(4);
  }
  for (let i = 0; i < count; i++) {
    const h = (seed * (i + 3) + i * 97) >>> 0;
    let slot = 2 + (h % 13);
    while (usedSlots.has(slot) && slot <= 15) slot++;
    if (slot > 15) continue;
    usedSlots.add(slot);
    const tier = (u - 1) * 400 + g;
    const scale = 1 + tier * 0.012;
    const pref = PROCEDURAL_PLANET_PREFIXES[(h + i) % PROCEDURAL_PLANET_PREFIXES.length];
    const numCode = ((u * 100 + g * 7 + slot) % 899) + 100;
    const fields = 140 + (h % 95);
    const diff = Math.round((110 + tier * 3.8 + slot * 14));
    list.push({
      id: `proc_u${u}_g${g}_s${slot}`,
      name: `${pref}${numCode}`,
      universe: u,
      galaxy: g,
      system: slot,
      slot,
      fields,
      area: fields * 45,
      difficulty: diff,
      value: Math.round(5200 * scale + slot * 450),
      metal: Math.round(950 * scale),
      crystal: Math.round(520 * scale),
      fuel: Math.round(340 * scale),
      doctrine: PROCEDURAL_DOCTRINES[(h + slot) % PROCEDURAL_DOCTRINES.length],
      kind: PROCEDURAL_KINDS[(h + u) % PROCEDURAL_KINDS.length],
      population: `${(0.8 + (h % 65) / 10).toFixed(1).replace('.', ',')} milhões (Guarnição local)`,
      defenderName: PROCEDURAL_DEFENDERS[(h + g) % PROCEDURAL_DEFENDERS.length],
      bases: Math.min(6, 3 + Math.floor(u / 2)),
      isProcedural: true,
      desc: `Mundo periférico no Universo ${u}, Galáxia ${g} (${fields} campos). Dominável para expansão contínua do Império.`
    });
  }
  return list;
}

function getGalaxySectorPlanets(universe, galaxy) {
  const u = Math.max(1, Math.min(MAX_UNIVERSES, Math.floor(Number(universe) || 1)));
  const g = Math.max(1, Math.min(MAX_GALAXIES, Math.floor(Number(galaxy) || 1)));
  const cores = corePlanetDefs.filter(p => p.universe === u && p.galaxy === g);
  const procs = buildProceduralSectorPlanets(u, g);
  return [...cores, ...procs].sort((a, b) => (a.slot || a.system || 1) - (b.slot || b.system || 1));
}

function findPlanetDefById(planetId) {
  if (!planetId) return null;
  const core = corePlanetDefs.find(x => x.id === planetId);
  if (core) return core;
  const m = /^proc_u(\d+)_g(\d+)_s(\d+)$/.exec(String(planetId));
  if (m) {
    const u = Number(m[1]), g = Number(m[2]), s = Number(m[3]);
    return getGalaxySectorPlanets(u, g).find(x => x.id === planetId) || null;
  }
  return null;
}

const planetDefs = corePlanetDefs;

const generalNames = ['Zarbon-II', 'Dodoria-X', 'Cui', 'Kewi', 'Appule-Prime', 'Ramon', 'Orlen', 'Malik'];

function getRaceDef(raceId) {
  return raceDefs.find(r => r.id === raceId) || raceDefs[1];
}

function pickRandomSoldierRace() {
  const pool = raceDefs.filter(r => !r.commanderOnly && r.weight > 0);
  const total = pool.reduce((a, r) => a + r.weight, 0);
  let roll = Math.random() * total;
  for (const r of pool) {
    roll -= r.weight;
    if (roll <= 0) return r;
  }
  return pool[0];
}

function getRacePortraitSvg(raceId) {
  const portraits = {
    saiyan: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgS" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f2766"/><stop offset="100%" stop-color="#181226"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgS)"/><path d="M12 30 L8 16 L19 20 L18 8 L29 16 L34 6 L39 16 L49 9 L47 21 L57 17 L52 31 Z" fill="#11131a"/><path d="M20 26 Q20 47 32 50 Q44 47 44 26 Z" fill="#e8b892"/><path d="M20 26 L25 33 L29 26 L33 34 L37 26 L44 28 L42 21 L22 21 Z" fill="#11131a"/><circle cx="26" cy="37" r="1.7" fill="#11131a"/><circle cx="38" cy="37" r="1.7" fill="#11131a"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#232c42"/></svg>`,
    changeling: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgC" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#532875"/><stop offset="100%" stop-color="#191026"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgC)"/><path d="M20 24 Q20 48 32 51 Q44 48 44 24 Q44 13 32 13 Q20 13 20 24 Z" fill="#f2f4fa"/><ellipse cx="32" cy="21" rx="7" ry="4.5" fill="#8f4ce0"/><circle cx="26.5" cy="35.5" r="1.8" fill="#e8384f"/><circle cx="37.5" cy="35.5" r="1.8" fill="#e8384f"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#2c243d"/></svg>`,
    zarbonian: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgZ" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1f4d5e"/><stop offset="100%" stop-color="#121e2b"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgZ)"/><path d="M21 24 Q21 46 32 49 Q43 46 43 24 Z" fill="#78c4b4"/><circle cx="26.5" cy="35" r="1.7" fill="#f2c94c"/><circle cx="37.5" cy="35" r="1.7" fill="#f2c94c"/><path d="M14 64 L20 50 L44 50 L50 64 Z" fill="#1e2738"/></svg>`,
    dodoria: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgD" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5e233b"/><stop offset="100%" stop-color="#21101b"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgD)"/><ellipse cx="32" cy="33" rx="16" ry="17" fill="#e66796"/><circle cx="25" cy="34" r="2" fill="#1a0d13"/><circle cx="39" cy="34" r="2" fill="#1a0d13"/><path d="M10 64 L16 50 L48 50 L54 64 Z" fill="#e3a93b"/></svg>`,
    brench: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1b3a6b"/><stop offset="100%" stop-color="#0f1729"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgB)"/><path d="M20 24 Q20 46 32 49 Q44 46 44 24 Z" fill="#4692db"/><circle cx="26" cy="35.5" r="1.8" fill="#fff"/><circle cx="38" cy="35.5" r="1.8" fill="#fff"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#232c42"/></svg>`,
    namekian: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgN" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a4d36"/><stop offset="100%" stop-color="#0d1f18"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgN)"/><path d="M20 23 Q20 47 32 50 Q44 47 44 23 Q44 14 32 14 Q20 14 20 23 Z" fill="#4cc97a"/><circle cx="26" cy="34.5" r="1.7" fill="#111"/><circle cx="38" cy="34.5" r="1.7" fill="#111"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#3a2854"/></svg>`,
    appule: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#482c66"/><stop offset="100%" stop-color="#171424"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgA)"/><path d="M20 28 Q19 9 32 9 Q45 9 44 28 Q44 47 32 50 Q20 47 20 28 Z" fill="#9a68c9"/><circle cx="26" cy="35.5" r="1.8" fill="#f2d38c"/><circle cx="38" cy="35.5" r="1.8" fill="#f2d38c"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#232c42"/></svg>`,
    litt: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgL" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#524124"/><stop offset="100%" stop-color="#1b1814"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgL)"/><path d="M21 27 Q21 46 32 49 Q43 46 43 27 Z" fill="#d9b76c"/><rect x="21" y="30" width="22" height="7" rx="2" fill="#f07178"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#2b3448"/></svg>`
  };
  portraits.human = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgH" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c3a1d"/><stop offset="100%" stop-color="#1f1410"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgH)"/><path d="M21 25 Q21 46 32 49 Q43 46 43 25 Q43 15 32 15 Q21 15 21 25 Z" fill="#f1c29b"/><circle cx="26.5" cy="34" r="1.7" fill="#18181b"/><circle cx="37.5" cy="34" r="1.7" fill="#18181b"/><circle cx="28" cy="24" r="1.3" fill="#b91c1c"/><circle cx="32" cy="24" r="1.3" fill="#b91c1c"/><circle cx="36" cy="24" r="1.3" fill="#b91c1c"/><path d="M13 64 L19 50 L45 50 L51 64 Z" fill="#ea580c"/></svg>`;
  portraits.tsufurujin = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgT" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#181029"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgT)"/><path d="M16 26 L24 12 L32 20 L40 12 L48 26 Z" fill="#e2e8f0"/><path d="M21 26 Q21 47 32 50 Q43 47 43 26 Z" fill="#cbd5e1"/><polygon points="24,33 30,35 24,37" fill="#06b6d4"/><polygon points="40,33 34,35 40,37" fill="#06b6d4"/><path d="M13 64 L19 50 L45 50 L51 64 Z" fill="#312e81"/></svg>`;
  portraits.android = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgA)"/><path d="M21 25 Q21 47 32 50 Q43 47 43 25 Z" fill="#e2c6a8"/><path d="M20 24 Q32 14 44 24 L42 18 L22 18 Z" fill="#f8fafc"/><circle cx="32" cy="18" r="3.5" fill="#ef4444"/><circle cx="26.5" cy="35" r="1.7" fill="#38bdf8"/><circle cx="37.5" cy="35" r="1.7" fill="#38bdf8"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#1e293b"/></svg>`;
  portraits.bio_android = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgBA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#091a10"/></linearGradient></defs><rect width="64" height="64" fill="url(#bgBA)"/><polygon points="16,12 25,26 19,32" fill="#166534"/><polygon points="48,12 39,26 45,32" fill="#166534"/><path d="M21 25 Q21 47 32 50 Q43 47 43 25 Z" fill="#bbf7d0"/><circle cx="26.5" cy="35" r="1.8" fill="#ec4899"/><circle cx="37.5" cy="35" r="1.8" fill="#ec4899"/><path d="M12 64 L18 50 L46 50 L52 64 Z" fill="#15803d"/></svg>`;
  return portraits[raceId] || portraits.appule;
}

function createStarterFreezaPlanet() {
  return {
    id: 'freeza_outpost',
    planetId: 'freeza_outpost',
    name: 'Colônia Outpost-01',
    coords: '[1:1:4]',
    universe: 1,
    galaxy: 1,
    system: 4,
    slot: 4,
    fields: 160,
    type: 'conquered_colony',
    isStarterPlanet: true,
    isHomeworld: false,
    unlockedMenus: ['dashboard', 'base', 'facilities', 'barracks'],
    value: 5000,
    conquered: now(),
    lastExtracted: 0,
    infraLevel: 1,
    mineMetal: 1,
    mineCrystal: 1,
    mineFuel: 1,
    baseProd: { metal: 42, crystal: 24, fuel: 16 },
    production: { metal: 42, crystal: 24, fuel: 16 },
    buildings: {
      metal: 1, crystal: 1, fuel: 1, reactor: 1, fusion: 0,
      metal_storage: 0, crystal_storage: 0, fuel_storage: 0,
      robotics: 0, barracks: 1, tech_lab: 0,
      nanite_factory: 0, imperial_dome: 0, iron_dome: 0
    },
    resources: { metal: 2400, crystal: 1300, fuel: 650, energy: 120 },
    buildQueue: [],
    barracks: { colony_militia: 0, colony_shock: 0, colony_hauler: 0 },
    barracksQueue: []
  };
}

function fresh(name, raceId = 'saiyan') {
  const race = getRaceDef(raceId);
  const m = race.mods;
  const baseAtk = Math.max(95, 120 + m.atk);
  const baseDef = Math.max(85, 105 + m.def);
  const baseHp = Math.max(380, 450 + m.hp);
  const baseSpd = Math.max(40, 52 + m.spd);
  const baseAcc = Math.max(80, 92 + m.acc);
  const baseKi = Math.max(70, 95 + m.ki);
  return {
    version: SAVE_VERSION,
    profile: {
      name,
      race: race.id,
      title: 'Líder Supremo (Abaixo apenas de Freeza)',
      level: 1, xp: 0, rep: 0, status: 'Disponível',
      atk: baseAtk, def: baseDef, hp: baseHp, maxHp: baseHp, spd: baseSpd, acc: baseAcc, ki: baseKi,
      baseAtk, baseDef, baseHp, baseSpd, baseAcc, baseKi,
      trainRanks: { atk: 0, def: 0, hp: 0, spd: 0, acc: 0, ki: 0 },
      missions: 0, victories: 0, created: now()
    },
    mothershipCoords: { universe: 1, galaxy: 1, system: 1 },
    resources: { metal: 1800, crystal: 1100, fuel: 900, energy: 250, credits: 1500 },
    buildings: { metal: 0, crystal: 0, fuel: 0, reactor: 0, fusion: 0, metal_storage: 1, crystal_storage: 1, fuel_storage: 1, imperial_base: 0, robotics: 1, barracks: 1, tech_lab: 1, nanite_factory: 0, imperial_dome: 0, iron_dome: 0 },
    research: {
      energy_tech: 0, laser_tech: 0, ion_tech: 0, hyperspace_tech: 0, plasma_tech: 0,
      combustion_drive: 0, impulse_drive: 0, hyperspace_drive: 0,
      espionage_tech: 0, computer_tech: 0, astrophysics: 0, intergalactic_network: 0, graviton_tech: 0,
      weapons_tech: 0, shielding_tech: 0, armour_tech: 0
    },
    daily: { date: dayKey(), counts: { recruit: 0, victory: 0, upgrade: 0 }, claimed: [] },
    directivesState: { tab: 'I', claimed: [], hidden: [], opened: true, expanded: {} },
    traderState: { sellResource: null, getA: 0, getB: 0 },
    universeSpeed: 1,
    generals: [],
    specialForces: [],
    barracks: {
      grunts: 0, veterans: 0, elite_soldiers: 0, field_officers: 0, elite_guards: 0, vice_admiral: 0,
      small_cargo: 0, large_cargo: 0, imperial_ark: 0, recycler: 0, spy: 0, solar_satellite: 0, crawler: 0
    },
    planets: [createStarterFreezaPlanet()],
    soldPlanets: [],
    expeditions: [],
    intelReports: {},
    battleReports: [],
    campaigns: [],
    reports: [
      '🛸 Nave-Mãe Imperial posicionada em [1:1:1] (Estilo Lua: apenas instalações orbitais, sem minas).',
      '🪐 Freeza concedeu o planeta inicial Colônia Outpost-01 [1:1:4] (160 campos) com suprimentos para iniciar a extração de recursos!'
    ],
    tutorialClaimed: [],
    buildQueue: [],
    barracksQueue: [],
    researchQueue: null,
    lastTick: now(),
    nextId: 1
  };
}

function dayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

function normalizeUnitStats(u, defaultName = 'Guerreiro') {
  if (!u.race || !raceDefs.some(r => r.id === u.race)) u.race = pickRandomSoldierRace().id;
  u.name = u.name || defaultName;
  u.level = Math.max(1, Math.floor(Number(u.level) || 1));
  u.xp = Math.max(0, Math.floor(Number(u.xp) || 0));
  u.rank = getRankByLevel(u.level).name;
  u.baseAtk = Math.max(1, Math.floor(Number(u.baseAtk ?? u.atk) || 85));
  u.baseDef = Math.max(1, Math.floor(Number(u.baseDef ?? u.def) || 70));
  u.baseHp = Math.max(50, Math.floor(Number(u.baseHp ?? u.maxHp) || 290));
  u.baseSpd = Math.max(1, Math.floor(Number(u.baseSpd ?? u.spd) || 40));
  u.baseAcc = Math.max(1, Math.floor(Number(u.baseAcc ?? u.acc) || 82));
  u.baseKi = Math.max(1, Math.floor(Number(u.baseKi ?? u.ki) || 60));
  u.atk = Math.max(1, Math.floor(Number(u.atk) || u.baseAtk));
  u.def = Math.max(1, Math.floor(Number(u.def) || u.baseDef));
  u.maxHp = Math.max(u.baseHp, Math.floor(Number(u.maxHp) || u.baseHp));
  u.hp = Math.max(1, Math.min(u.maxHp, Math.floor(Number(u.hp) || u.maxHp)));
  u.spd = Math.max(1, Math.floor(Number(u.spd) || u.baseSpd));
  u.acc = Math.max(1, Math.floor(Number(u.acc) || u.baseAcc));
  u.ki = Math.max(1, Math.floor(Number(u.ki) || u.baseKi));
  u.missions = Math.max(0, Math.floor(Number(u.missions) || 0));
  u.kills = Math.max(0, Math.floor(Number(u.kills) || 0));
  u.status = (u.status === 'Em expedição' || u.status === 'Em campanha') ? u.status : 'Disponível';
  return u;
}

function normalizeSave(s) {
  if (!s || typeof s !== 'object') return fresh('Líder Supremo');
  s.version = SAVE_VERSION;
  delete s.fleet;
  delete s.inventory;
  delete s.soldiers;
  s.research = s.research || {};
  if (s.research.mining && !s.research.plasma_tech) s.research.plasma_tech = s.research.mining;
  if (s.research.combat && !s.research.weapons_tech) s.research.weapons_tech = s.research.combat;
  if (s.research.logistics && !s.research.hyperspace_drive) s.research.hyperspace_drive = s.research.logistics;
  if (s.research.espionage && !s.research.espionage_tech) s.research.espionage_tech = s.research.espionage;
  if (s.research.training && !s.research.armour_tech) s.research.armour_tech = s.research.training;
  researchDefs.forEach(d => {
    s.research[d.id] = Math.max(0, Math.min(d.max || 20, Math.floor(Number(s.research[d.id]) || 0)));
  });
  s.researchQueue = s.researchQueue && typeof s.researchQueue === 'object' ? s.researchQueue : null;
  s.daily = s.daily || { date: dayKey(), counts: { recruit: 0, victory: 0, upgrade: 0 }, claimed: [] };
  s.daily.counts = s.daily.counts || { recruit: 0, victory: 0, upgrade: 0 };
  s.daily.claimed = Array.isArray(s.daily.claimed) ? s.daily.claimed : [];
  s.directivesState = s.directivesState && typeof s.directivesState === 'object' ? s.directivesState : {};
  s.directivesState.tab = ['I','II','III','IV','V','VI','VII','VIII'].includes(s.directivesState.tab) ? s.directivesState.tab : 'I';
  s.directivesState.claimed = Array.isArray(s.directivesState.claimed) ? s.directivesState.claimed : [];
  s.directivesState.hidden = Array.isArray(s.directivesState.hidden) ? s.directivesState.hidden : [];
  s.directivesState.expanded = s.directivesState.expanded && typeof s.directivesState.expanded === 'object' ? s.directivesState.expanded : {};
  s.traderState = s.traderState && typeof s.traderState === 'object' ? s.traderState : {};
  s.traderState.sellResource = ['metal', 'crystal', 'fuel'].includes(s.traderState.sellResource) ? s.traderState.sellResource : null;
  s.traderState.getA = Math.max(0, Math.floor(Number(s.traderState.getA) || 0));
  s.traderState.getB = Math.max(0, Math.floor(Number(s.traderState.getB) || 0));
  const validSpeeds = [1, 2, 4, 8, 16];
  s.universeSpeed = validSpeeds.includes(Number(s.universeSpeed)) ? Number(s.universeSpeed) : 1;
  s.mothershipCoords = (s.mothershipCoords && typeof s.mothershipCoords === 'object')
    ? {
        universe: Math.max(1, Math.min(7, Math.floor(Number(s.mothershipCoords.universe) || 1))),
        galaxy: Math.max(1, Math.min(400, Math.floor(Number(s.mothershipCoords.galaxy) || 1))),
        system: Math.max(1, Math.min(15, Math.floor(Number(s.mothershipCoords.system) || 1)))
      }
    : { universe: 1, galaxy: 1, system: 1 };
  s.buildings = s.buildings || {};
  ['metal', 'crystal', 'fuel', 'reactor', 'fusion'].forEach(mineId => { s.buildings[mineId] = 0; });
  const facilityZeroIds = new Set(['imperial_base', 'nanite_factory', 'imperial_dome', 'iron_dome']);
  facilityBuildingDefs.forEach(d => {
    const minLvl = facilityZeroIds.has(d.id) ? 0 : 1;
    const rawVal = s.buildings[d.id];
    s.buildings[d.id] = rawVal == null ? minLvl : Math.max(minLvl, Math.floor(Number(rawVal) || 0));
  });
  ['metal_storage', 'crystal_storage', 'fuel_storage'].forEach(stId => {
    s.buildings[stId] = Math.max(1, Math.floor(Number(s.buildings[stId]) || 1));
  });
  s.resources = s.resources || { metal: 1000, crystal: 500, fuel: 0, energy: 120, credits: 500 };
  ['metal', 'crystal', 'fuel', 'energy', 'credits'].forEach(k => { s.resources[k] = Math.max(0, Number(s.resources[k]) || 0); });
  s.nextId = Math.max(1, Math.floor(Number(s.nextId) || 1));

  s.barracks = s.barracks || {};
  if (s.barracks.conquered) {
    s.barracks.grunts = (Number(s.barracks.grunts) || 0) + (Number(s.barracks.conquered) || 0);
    delete s.barracks.conquered;
  }
  if (s.barracks.medics) {
    s.barracks.veterans = (Number(s.barracks.veterans) || 0) + (Number(s.barracks.medics) || 0);
    delete s.barracks.medics;
  }
  if (s.barracks.subcommanders) {
    s.barracks.elite_soldiers = (Number(s.barracks.elite_soldiers) || 0) + (Number(s.barracks.subcommanders) || 0);
    delete s.barracks.subcommanders;
  }
  allBarracksDefs.forEach(d => {
    s.barracks[d.id] = Math.max(0, Math.floor(Number(s.barracks[d.id]) || 0));
  });

  s.generals = Array.isArray(s.generals) ? s.generals.filter(Boolean).slice(0, 2) : [];
  s.generals.forEach((g, idx) => {
    normalizeUnitStats(g, 'General Imperial');
    g.role = idx === 0 ? 'right_hand' : 'left_hand';
    g.roleLabel = idx === 0 ? 'Braço Direito' : 'Braço Esquerdo';
    if (!g.specialtyId || !generalSpecialties.some(sp => sp.id === g.specialtyId)) {
      g.specialtyId = generalSpecialties[idx % generalSpecialties.length].id;
    }
  });

  s.specialForces = Array.isArray(s.specialForces) ? s.specialForces.filter(Boolean).slice(0, 5) : [];
  s.specialForces.forEach(sf => {
    normalizeUnitStats(sf, 'Mutante de Elite');
    sf.specialty = sf.specialty || 'Mutante Excêntrico de Elite';
    sf.isLeader = Boolean(sf.isLeader);
  });
  if (s.specialForces.length && !s.specialForces.some(x => x.isLeader)) {
    s.specialForces[0].isLeader = true;
  }

  s.planets = Array.isArray(s.planets) ? s.planets.filter(Boolean) : [];
  if (!s.planets.length && typeof createStarterFreezaPlanet === 'function') {
    s.planets.push(createStarterFreezaPlanet());
  }
  s.planets.forEach(p => {
    if (p.lastExtracted != null) p.lastExtracted = Math.max(0, Number(p.lastExtracted) || 0);
    p.infraLevel = Math.max(1, Math.floor(Number(p.infraLevel) || 1));
    p.fields = Math.max(120, Math.floor(Number(p.fields) || 160));
  });
  s.soldPlanets = Array.isArray(s.soldPlanets) ? [...new Set(s.soldPlanets.filter(Boolean))] : [];
  s.expeditions = Array.isArray(s.expeditions) ? s.expeditions.filter(Boolean) : [];
  s.intelReports = (s.intelReports && typeof s.intelReports === 'object') ? s.intelReports : {};
  s.campaigns = Array.isArray(s.campaigns) ? s.campaigns.filter(Boolean) : [];
  s.reports = Array.isArray(s.reports) ? s.reports : [];
  s.tutorialClaimed = Array.isArray(s.tutorialClaimed) ? s.tutorialClaimed : [];
  s.buildQueue = Array.isArray(s.buildQueue) ? s.buildQueue.filter(Boolean) : [];
  s.barracksQueue = Array.isArray(s.barracksQueue) ? s.barracksQueue.filter(Boolean) : [];

  s.profile = s.profile || { name: 'Líder Supremo', race: 'saiyan', level: 1, xp: 0, rep: 0, status: 'Disponível', created: now() };
  if (!s.profile.race || !raceDefs.some(r => r.id === s.profile.race)) s.profile.race = 'saiyan';
  const rMods = getRaceDef(s.profile.race).mods;
  s.profile.title = 'Líder Supremo (Abaixo apenas de Freeza)';
  s.profile.level = Math.max(1, Math.floor(Number(s.profile.level) || 1));
  s.profile.xp = Math.max(0, Math.floor(Number(s.profile.xp) || 0));
  s.profile.rep = Math.max(0, Math.floor(Number(s.profile.rep) || 0));
  s.profile.baseAtk = Math.max(95, Math.floor(Number(s.profile.baseAtk) || 120 + rMods.atk + (s.profile.level - 1) * 14));
  s.profile.baseDef = Math.max(85, Math.floor(Number(s.profile.baseDef) || 105 + rMods.def + (s.profile.level - 1) * 11));
  s.profile.baseHp = Math.max(380, Math.floor(Number(s.profile.baseHp) || 450 + rMods.hp + (s.profile.level - 1) * 45));
  s.profile.baseSpd = Math.max(40, Math.floor(Number(s.profile.baseSpd) || 52 + rMods.spd + (s.profile.level - 1) * 4));
  s.profile.baseAcc = Math.max(80, Math.floor(Number(s.profile.baseAcc) || 92 + rMods.acc + (s.profile.level - 1) * 2));
  s.profile.baseKi = Math.max(70, Math.floor(Number(s.profile.baseKi) || 95 + rMods.ki + (s.profile.level - 1) * 12));
  s.profile.atk = Math.max(1, Math.floor(Number(s.profile.atk) || s.profile.baseAtk));
  s.profile.def = Math.max(1, Math.floor(Number(s.profile.def) || s.profile.baseDef));
  s.profile.maxHp = Math.max(s.profile.baseHp, Math.floor(Number(s.profile.maxHp) || s.profile.baseHp));
  s.profile.hp = Math.max(1, Math.min(s.profile.maxHp, Math.floor(Number(s.profile.hp) || s.profile.maxHp)));
  s.profile.spd = Math.max(1, Math.floor(Number(s.profile.spd) || s.profile.baseSpd));
  s.profile.acc = Math.max(1, Math.floor(Number(s.profile.acc) || s.profile.baseAcc));
  s.profile.ki = Math.max(1, Math.floor(Number(s.profile.ki) || s.profile.baseKi));
  s.profile.missions = Math.max(0, Math.floor(Number(s.profile.missions) || 0));
  s.profile.victories = Math.max(0, Math.floor(Number(s.profile.victories) || 0));

  const commanderActive =
    s.expeditions.some(e => e.status === 'Em andamento' && e.includeCommander) ||
    s.campaigns.some(c => c.status === 'active' && c.includeCommander);
  s.profile.status = commanderActive ? 'Em campanha' : 'Disponível';

  s.lastTick = Number(s.lastTick) || now();
  if (s.daily.date !== dayKey()) s.daily = { date: dayKey(), counts: { recruit: 0, victory: 0, upgrade: 0 }, claimed: [] };
  return s;
}

function getPlanetInfraLevel(p) {
  return Math.max(1, Math.floor(Number(p?.infraLevel) || 1));
}

function getPlanetMineLevels(p) {
  const baseLvl = getPlanetInfraLevel(p);
  return {
    metal: Math.max(1, Math.floor(Number(p?.mineMetal) || baseLvl)),
    crystal: Math.max(1, Math.floor(Number(p?.mineCrystal) || baseLvl)),
    fuel: Math.max(1, Math.floor(Number(p?.mineFuel) || baseLvl))
  };
}

function getPlanetMineUpgradeCost(p, kind) {
  const mines = getPlanetMineLevels(p);
  const lvl = mines[kind] || 1;
  const pDef = typeof planetDefs !== 'undefined' ? planetDefs.find(x => x.id === p?.planetId) : null;
  const tierScale = Math.max(1, (Number(pDef?.galaxy) || 1) * 0.65 + (Number(pDef?.difficulty) || 120) / 1500);
  if (kind === 'metal') {
    return {
      metal: Math.floor(140 * tierScale * Math.pow(1.36, lvl - 1)),
      crystal: Math.floor(45 * tierScale * Math.pow(1.30, lvl - 1))
    };
  }
  if (kind === 'crystal') {
    return {
      metal: Math.floor(120 * tierScale * Math.pow(1.35, lvl - 1)),
      crystal: Math.floor(75 * tierScale * Math.pow(1.34, lvl - 1))
    };
  }
  return {
    metal: Math.floor(160 * tierScale * Math.pow(1.36, lvl - 1)),
    crystal: Math.floor(65 * tierScale * Math.pow(1.32, lvl - 1)),
    fuel: Math.floor(40 * tierScale * Math.pow(1.28, lvl - 1))
  };
}

function getPlanetUpgradeCost(p) {
  const lvl = getPlanetInfraLevel(p);
  const pDef = typeof planetDefs !== 'undefined' ? planetDefs.find(x => x.id === p?.planetId) : null;
  const tierScale = Math.max(1, (Number(pDef?.galaxy) || 1) * 0.7 + (Number(pDef?.difficulty) || 120) / 1400);
  return {
    metal: Math.floor(180 * tierScale * Math.pow(1.28, lvl - 1)),
    crystal: Math.floor(90 * tierScale * Math.pow(1.26, lvl - 1)),
    credits: Math.floor(240 * tierScale * Math.pow(1.30, lvl - 1))
  };
}

function getPlanetHourlyProduction(p) {
  const infraLvl = getPlanetInfraLevel(p);
  const mines = getPlanetMineLevels(p);
  const colMult = 1 + (infraLvl - 1) * 0.14;
  const baseM = Math.max(20, Number(p?.baseProd?.metal) || Math.round((Number(p?.production?.metal) || 24) * 2.75));
  const baseC = Math.max(10, Number(p?.baseProd?.crystal) || Math.round((Number(p?.production?.crystal) || 8) * 2.85));
  const baseF = Math.max(8, Number(p?.baseProd?.fuel) || Math.round((Number(p?.production?.fuel) || 5) * 3.2));
  return {
    metal: Math.max(12, Math.floor(baseM * (1 + (mines.metal - 1) * 0.34) * colMult)),
    crystal: Math.max(6, Math.floor(baseC * (1 + (mines.crystal - 1) * 0.32) * colMult)),
    fuel: Math.max(5, Math.floor(baseF * (1 + (mines.fuel - 1) * 0.32) * colMult))
  };
}
