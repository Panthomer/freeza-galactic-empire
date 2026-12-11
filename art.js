/*
 * FREEZA'S GALACTIC EMPIRE — Estúdio Visual & Fundo Espacial Galáctico (v10.37)
 * Arte vetorial temática do Império Galáctico (armaduras imperiais,
 * Scouters, auras de Ki e naves) + fundo estelar panorâmico.
 */

function svgToDataUri(svg) {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
}

// Fundo espacial panorâmico (aparece atrás de TODAS as telas do jogo)
const IMPERIAL_SPACE_WALLPAPER = svgToDataUri(`
<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="ogBg" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="#0d1b36"/>
      <stop offset="48%" stop-color="#060c1a"/>
      <stop offset="100%" stop-color="#02040a"/>
    </radialGradient>
    <radialGradient id="ogNebBlue" cx="18%" cy="22%" r="42%">
      <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.24"/>
      <stop offset="55%" stop-color="#1d4ed8" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#02040a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ogNebPurple" cx="84%" cy="28%" r="46%">
      <stop offset="0%" stop-color="#9333ea" stop-opacity="0.28"/>
      <stop offset="50%" stop-color="#4c1d95" stop-opacity="0.11"/>
      <stop offset="100%" stop-color="#02040a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ogSun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>
      <stop offset="30%" stop-color="#38bdf8" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#02040a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ogPlanet" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stop-color="#a855f7"/>
      <stop offset="45%" stop-color="#3b0764"/>
      <stop offset="85%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#030712"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#ogBg)"/>
  <rect width="1600" height="900" fill="url(#ogNebBlue)"/>
  <rect width="1600" height="900" fill="url(#ogNebPurple)"/>

  <!-- Estrela Central Galáctica -->
  <circle cx="1320" cy="175" r="145" fill="url(#ogSun)"/>
  <circle cx="1320" cy="175" r="24" fill="#ffffff"/>

  <!-- Planeta Gigante com Anéis (Canto Inferior Esquerdo) -->
  <g opacity="0.72">
    <circle cx="195" cy="740" r="190" fill="url(#ogPlanet)"/>
    <ellipse cx="195" cy="740" rx="320" ry="52" transform="rotate(-18 195 740)" fill="none" stroke="#c084fc" stroke-width="8" opacity="0.45"/>
    <ellipse cx="195" cy="740" rx="355" ry="62" transform="rotate(-18 195 740)" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.35"/>
  </g>

  <!-- Galáxia Espiral Distante -->
  <g transform="translate(260, 170) rotate(-24)" opacity="0.45">
    <ellipse cx="0" cy="0" rx="120" ry="34" fill="#38bdf8" opacity="0.25"/>
    <ellipse cx="0" cy="0" rx="75" ry="18" fill="#c084fc" opacity="0.4"/>
    <circle cx="0" cy="0" r="10" fill="#fef9c3"/>
  </g>

  <!-- Campo Estelar Denso -->
  <g fill="#ffffff">
    <circle cx="65" cy="80" r="1.4" opacity="0.8"/><circle cx="145" cy="210" r="1" opacity="0.6"/><circle cx="220" cy="60" r="1.8" opacity="0.9"/>
    <circle cx="340" cy="120" r="1.1" opacity="0.7"/><circle cx="430" cy="260" r="1.5" opacity="0.85"/><circle cx="515" cy="45" r="1.2" opacity="0.6"/>
    <circle cx="610" cy="190" r="1.7" opacity="0.9"/><circle cx="720" cy="85" r="1" opacity="0.7"/><circle cx="810" cy="230" r="1.4" opacity="0.8"/>
    <circle cx="925" cy="52" r="1.9" opacity="0.95"/><circle cx="1040" cy="145" r="1.1" opacity="0.65"/><circle cx="1160" cy="75" r="1.5" opacity="0.8"/>
    <circle cx="1460" cy="95" r="1.6" opacity="0.9"/><circle cx="1520" cy="285" r="1.2" opacity="0.7"/><circle cx="1410" cy="410" r="1.8" opacity="0.85"/>
    <circle cx="1540" cy="590" r="1.4" opacity="0.8"/><circle cx="1475" cy="760" r="1.7" opacity="0.9"/><circle cx="1290" cy="835" r="1.2" opacity="0.7"/>
    <circle cx="980" cy="815" r="1.5" opacity="0.75"/><circle cx="760" cy="850" r="1.1" opacity="0.6"/><circle cx="540" cy="790" r="1.6" opacity="0.85"/>
    <circle cx="85" cy="440" r="1.5" opacity="0.85"/><circle cx="42" cy="590" r="1.2" opacity="0.7"/><circle cx="480" cy="510" r="1.3" opacity="0.6"/>
  </g>
</svg>
`);

const SCENE_BACKDROPS = {
  dashboard: svgToDataUri(`
    <svg viewBox="0 0 700 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="dbzAura" cx="72%" cy="48%" r="55%">
          <stop offset="0%" stop-color="#c084fc" stop-opacity="0.55"/>
          <stop offset="45%" stop-color="#7e22ce" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#070913" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="namekSky" cx="24%" cy="50%" r="60%">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#070913" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="700" height="240" fill="#070a14"/>
      <rect width="700" height="240" fill="url(#namekSky)"/>
      <rect width="700" height="240" fill="url(#dbzAura)"/>

      <!-- 3 Sóis de Namekusei -->
      <circle cx="92" cy="48" r="20" fill="#fef08a" opacity="0.85"/>
      <circle cx="136" cy="34" r="13" fill="#fde047" opacity="0.75"/>
      <circle cx="62" cy="82" r="11" fill="#bae6fd" opacity="0.7"/>

      <!-- Nave Mãe Clássica do Império -->
      <g transform="translate(155, 42)">
        <ellipse cx="105" cy="48" rx="88" ry="26" fill="#e2e8f0" stroke="#090d16" stroke-width="3"/>
        <path d="M22 48 Q105 68 188 48" fill="none" stroke="#64748b" stroke-width="3"/>
        <ellipse cx="105" cy="28" rx="46" ry="17" fill="#7e22ce" stroke="#090d16" stroke-width="2.5"/>
        <ellipse cx="95" cy="23" rx="22" ry="6" fill="#c084fc" opacity="0.7"/>
        <!-- Pernas de pouso da nave do Freeza -->
        <polygon points="36,54 20,86 52,58" fill="#94a3b8" stroke="#090d16" stroke-width="2.5"/>
        <polygon points="174,54 190,86 158,58" fill="#94a3b8" stroke="#090d16" stroke-width="2.5"/>
        <polygon points="105,60 95,92 115,92" fill="#64748b" stroke="#090d16" stroke-width="2.5"/>
        <!-- Faixa brilhante -->
        <ellipse cx="105" cy="48" rx="76" ry="5" fill="#22d3ee"/>
      </g>

      <!-- Esfera do Dragão Flutuante (4 Estrelas) -->
      <g transform="translate(455, 138)">
        <circle cx="24" cy="24" r="22" fill="#f59e0b" stroke="#090d16" stroke-width="2.5"/>
        <circle cx="17" cy="16" r="6" fill="#fef08a" opacity="0.8"/>
        <g fill="#dc2626">
          <circle cx="19" cy="20" r="2.3"/><circle cx="29" cy="20" r="2.3"/>
          <circle cx="19" cy="30" r="2.3"/><circle cx="29" cy="30" r="2.3"/>
        </g>
      </g>

      <!-- Feixes de Aura Ki -->
      <g stroke="#e879f9" stroke-width="2" opacity="0.45">
        <line x1="520" y1="240" x2="555" y2="20"/>
        <line x1="585" y1="240" x2="610" y2="0"/>
        <line x1="640" y1="240" x2="670" y2="35"/>
      </g>
    </svg>
  `),
  resources: svgToDataUri(`
    <svg viewBox="0 0 700 160" xmlns="http://www.w3.org/2000/svg">
      <rect width="700" height="160" fill="#08131f"/>
      <!-- Montanhas pontiagudas estilo Namekusei / Planeta Freeza -->
      <polygon points="0,160 0,95 65,38 135,105 210,30 295,110 385,42 475,112 565,28 650,98 700,65 700,160" fill="#0d2336" stroke="#090d16" stroke-width="2.5"/>
      <polygon points="65,38 92,75 55,82" fill="#1e3a5f"/>
      <polygon points="210,30 242,72 198,78" fill="#1e3a5f"/>
      <polygon points="565,28 598,70 552,76" fill="#1e3a5f"/>
      <!-- Árvores Ajissa de Namek -->
      <g stroke="#090d16" stroke-width="2">
        <rect x="132" y="88" width="6" height="24" fill="#d97706"/>
        <circle cx="135" cy="84" r="13" fill="#10b981"/>
        <rect x="468" y="92" width="6" height="24" fill="#d97706"/>
        <circle cx="471" cy="88" r="14" fill="#10b981"/>
      </g>
    </svg>
  `),
  facilities: svgToDataUri(`
    <svg viewBox="0 0 700 160" xmlns="http://www.w3.org/2000/svg">
      <rect width="700" height="160" fill="#0b1021"/>
      <!-- Base Planetária da Força Freeza -->
      <polygon points="0,160 0,115 160,92 340,118 520,88 700,112 700,160" fill="#131c33" stroke="#090d16" stroke-width="2.5"/>
      <!-- Domos da Corporação / Império -->
      <path d="M110 112 A48 42 0 0 1 206 112 Z" fill="#e2e8f0" stroke="#090d16" stroke-width="2.5"/>
      <rect x="110" y="106" width="96" height="8" fill="#7e22ce" stroke="#090d16" stroke-width="2"/>
      <path d="M460 110 A56 48 0 0 1 572 110 Z" fill="#cbd5e1" stroke="#090d16" stroke-width="2.5"/>
      <rect x="460" y="103" width="112" height="9" fill="#f59e0b" stroke="#090d16" stroke-width="2"/>
    </svg>
  `),
  barracks: svgToDataUri(`
    <svg viewBox="0 0 700 160" xmlns="http://www.w3.org/2000/svg">
      <rect width="700" height="160" fill="#0d1324"/>
      <!-- Hangar de Cápsulas Saiyajin / Força Freeza -->
      <polygon points="30,160 140,22 560,22 670,160" fill="#141e36" stroke="#090d16" stroke-width="3"/>
      <line x1="140" y1="22" x2="560" y2="22" stroke="#f59e0b" stroke-width="4"/>
      <!-- 3 Cápsulas de Ataque alinhadas no Hangar -->
      <g transform="translate(185, 62)">
        <circle cx="34" cy="34" r="30" fill="#e2e8f0" stroke="#090d16" stroke-width="3"/>
        <circle cx="34" cy="32" r="14" fill="#ef4444" stroke="#090d16" stroke-width="2"/>
      </g>
      <g transform="translate(316, 56)">
        <circle cx="36" cy="36" r="33" fill="#f8fafc" stroke="#090d16" stroke-width="3"/>
        <circle cx="36" cy="34" r="16" fill="#ef4444" stroke="#090d16" stroke-width="2"/>
      </g>
      <g transform="translate(450, 62)">
        <circle cx="34" cy="34" r="30" fill="#e2e8f0" stroke="#090d16" stroke-width="3"/>
        <circle cx="34" cy="32" r="14" fill="#ef4444" stroke="#090d16" stroke-width="2"/>
      </g>
    </svg>
  `),
  research: svgToDataUri(`
    <svg viewBox="0 0 700 150" xmlns="http://www.w3.org/2000/svg">
      <rect width="700" height="150" fill="#081220"/>
      <!-- Tanque de Regeneração Médica -->
      <g transform="translate(505, 16)">
        <rect x="14" y="16" width="56" height="88" rx="8" fill="#10b981" fill-opacity="0.35" stroke="#22d3ee" stroke-width="3"/>
        <rect x="8" y="8" width="68" height="12" rx="3" fill="#475569" stroke="#090d16" stroke-width="2"/>
        <rect x="8" y="102" width="68" height="14" rx="3" fill="#475569" stroke="#090d16" stroke-width="2"/>
        <!-- Bolhas -->
        <circle cx="32" cy="76" r="4" fill="#a7f3d0"/><circle cx="52" cy="54" r="5" fill="#a7f3d0"/><circle cx="40" cy="36" r="3" fill="#a7f3d0"/>
      </g>
      <!-- Visor Scouter HUD -->
      <g stroke="#10b981" stroke-opacity="0.35" fill="none" stroke-width="2">
        <polygon points="410,35 480,35 495,75 480,115 410,115"/>
        <circle cx="448" cy="75" r="22"/>
      </g>
    </svg>
  `),
  galaxy: svgToDataUri(`
    <svg viewBox="0 0 700 150" xmlns="http://www.w3.org/2000/svg">
      <rect width="700" height="150" fill="#050814"/>
      <ellipse cx="480" cy="75" rx="195" ry="52" transform="rotate(-12 480 75)" fill="#7e22ce" opacity="0.28"/>
      <ellipse cx="480" cy="75" rx="135" ry="30" transform="rotate(-12 480 75)" fill="#10b981" opacity="0.2"/>
      <circle cx="480" cy="75" r="14" fill="#fef08a"/>
      <g fill="#fff">
        <circle cx="95" cy="28" r="1.5"/><circle cx="185" cy="95" r="1.2"/><circle cx="275" cy="36" r="1.7"/>
        <circle cx="350" cy="118" r="1.3"/><circle cx="620" cy="30" r="1.6"/><circle cx="660" cy="112" r="1.3"/>
      </g>
    </svg>
  `)
};

// Ilustrações temáticas do Império Galáctico (armaduras imperiais, Scouters e Auras de Ki)
const UNIT_ART_SVGS = {
  zarbon_intel: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg"><rect width="110" height="110" fill="#131c2e"/><circle cx="55" cy="48" r="24" fill="#2dd4bf" stroke="#090d16" stroke-width="2.5"/><path d="M35 32 Q55 14 75 32" fill="none" stroke="#10b981" stroke-width="6"/><rect x="38" y="42" width="16" height="10" rx="2" fill="#ef4444" fill-opacity="0.7" stroke="#fef08a" stroke-width="1.5"/><path d="M34 86 C34 72 76 72 76 86 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.5"/></svg>`,
  dodoria_brute: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg"><rect width="110" height="110" fill="#241022"/><circle cx="55" cy="48" r="26" fill="#f472b6" stroke="#090d16" stroke-width="2.5"/><polygon points="34,26 28,14 42,22" fill="#f8fafc"/><polygon points="76,26 82,14 68,22" fill="#f8fafc"/><rect x="36" y="42" width="16" height="10" rx="2" fill="#22d3ee" fill-opacity="0.7" stroke="#fef08a" stroke-width="1.5"/><path d="M28 88 C28 70 82 70 82 88 Z" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/></svg>`,
  ginyu_specops: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg"><rect width="110" height="110" fill="#1b1030"/><circle cx="55" cy="48" r="24" fill="#a855f7" stroke="#090d16" stroke-width="2.5"/><path d="M32 36 L22 26 L36 30 Z M78 36 L88 26 L74 30 Z" fill="#1e293b"/><rect x="38" y="42" width="16" height="10" rx="2" fill="#ef4444" fill-opacity="0.75" stroke="#fef08a" stroke-width="1.5"/><path d="M30 88 C30 70 80 70 80 88 Z" fill="#f8fafc" stroke="#f59e0b" stroke-width="2.5"/></svg>`,
  imperial_logistics: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg"><rect width="110" height="110" fill="#0f2030"/><rect x="26" y="28" width="58" height="44" rx="10" fill="#38bdf8" stroke="#090d16" stroke-width="2.5"/><circle cx="42" cy="78" r="8" fill="#facc15" stroke="#090d16" stroke-width="2"/><circle cx="68" cy="78" r="8" fill="#facc15" stroke="#090d16" stroke-width="2"/></svg>`,

  // === RECURSOS ===
  metal: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bgMet135" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#2e1a47"/><stop offset="100%" stop-color="#0b0f1d"/></radialGradient>
      <linearGradient id="katchinFace135" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="50%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></linearGradient>
    </defs>
    <rect width="110" height="110" fill="url(#bgMet135)"/>
    <path d="M16 74 L32 62 L44 76 M68 72 L84 58 L94 74" stroke="#c084fc" stroke-width="2.5" fill="none" opacity="0.85"/>
    <polygon points="18,84 26,48 52,42 58,78 36,88" fill="url(#katchinFace135)" stroke="#090d16" stroke-width="2.6"/>
    <polygon points="48,84 56,36 86,42 92,78 72,88" fill="#64748b" stroke="#090d16" stroke-width="2.6"/>
    <polygon points="34,54 54,22 78,32 66,62 42,64" fill="#e2e8f0" stroke="#090d16" stroke-width="2.6"/>
    <polygon points="44,44 50,30 56,44 50,52" fill="#a855f7" stroke="#090d16" stroke-width="1.8"/>
    <polygon points="66,54 73,42 78,56 71,63" fill="#c084fc" stroke="#090d16" stroke-width="1.8"/>
    <path d="M82 22 L85 29 L92 32 L85 35 L82 42 L79 35 L72 32 L79 29 Z" fill="#fef08a"/>
  </svg>`,

  crystal: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bgCry135" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#090d1a"/></radialGradient>
      <linearGradient id="kiShard135" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="45%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6b21a8"/></linearGradient>
    </defs>
    <rect width="110" height="110" fill="url(#bgCry135)"/>
    <circle cx="55" cy="54" r="36" fill="#d946ef" opacity="0.22"/>
    <polygon points="24,84 18,46 34,36 44,84" fill="#7e22ce" stroke="#090d16" stroke-width="2.4"/>
    <polygon points="86,84 92,44 76,34 66,84" fill="#9333ea" stroke="#090d16" stroke-width="2.4"/>
    <polygon points="36,88 32,38 55,14 78,38 74,88" fill="url(#kiShard135)" stroke="#090d16" stroke-width="2.6"/>
    <polygon points="55,14 55,88 36,88 32,38" fill="#f3e8ff" opacity="0.45"/>
    <polyline points="20,28 32,34 26,42" fill="none" stroke="#f0abfc" stroke-width="2" stroke-linecap="round"/>
    <polyline points="88,24 78,32 86,38" fill="none" stroke="#f0abfc" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  fuel: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bgFuel135" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="#0e3a53"/><stop offset="100%" stop-color="#080c18"/></radialGradient>
      <linearGradient id="plasmaCore135" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="50%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
    </defs>
    <rect width="110" height="110" fill="url(#bgFuel135)"/>
    <rect x="30" y="16" width="50" height="78" rx="10" fill="#334155" stroke="#090d16" stroke-width="2.8"/>
    <rect x="36" y="28" width="38" height="54" rx="6" fill="url(#plasmaCore135)" stroke="#090d16" stroke-width="2.2"/>
    <ellipse cx="55" cy="55" rx="12" ry="18" fill="#cffafe" opacity="0.65"/>
    <circle cx="46" cy="42" r="3" fill="#ffffff"/><circle cx="63" cy="64" r="3.5" fill="#ffffff"/>
    <rect x="26" y="14" width="58" height="12" rx="4" fill="#94a3b8" stroke="#090d16" stroke-width="2.4"/>
    <rect x="26" y="84" width="58" height="12" rx="4" fill="#94a3b8" stroke="#090d16" stroke-width="2.4"/>
    <line x1="30" y1="55" x2="80" y2="55" stroke="#090d16" stroke-width="3"/>
  </svg>`,

  fusion: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#1a0d2e"/>
    <ellipse cx="55" cy="55" rx="42" ry="18" transform="rotate(-22 55 55)" fill="none" stroke="#c084fc" stroke-width="3"/>
    <ellipse cx="55" cy="55" rx="42" ry="18" transform="rotate(22 55 55)" fill="none" stroke="#38bdf8" stroke-width="3"/>
    <circle cx="55" cy="55" r="22" fill="#9333ea" stroke="#090d16" stroke-width="2.6"/>
    <circle cx="55" cy="55" r="13" fill="#f0abfc"/>
    <circle cx="55" cy="55" r="6" fill="#ffffff"/>
  </svg>`,
  metal_storage: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#121828"/>
    <polygon points="18,46 55,26 92,46 92,84 18,84" fill="#475569" stroke="#090d16" stroke-width="2.6"/>
    <polygon points="18,46 55,26 92,46 55,60" fill="#94a3b8" stroke="#090d16" stroke-width="2.4"/>
    <rect x="34" y="58" width="42" height="26" fill="#1e293b" stroke="#090d16" stroke-width="2.2"/>
    <line x1="55" y1="58" x2="55" y2="84" stroke="#facc15" stroke-width="2.4"/>
  </svg>`,
  crystal_storage: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#190e2e"/>
    <rect x="24" y="24" width="62" height="64" rx="12" fill="#311042" stroke="#c084fc" stroke-width="2.6"/>
    <polygon points="55,32 70,52 63,78 47,78 40,52" fill="#e879f9" stroke="#090d16" stroke-width="2.2"/>
    <rect x="20" y="20" width="70" height="10" rx="4" fill="#94a3b8" stroke="#090d16" stroke-width="2"/>
    <rect x="20" y="82" width="70" height="10" rx="4" fill="#94a3b8" stroke="#090d16" stroke-width="2"/>
  </svg>`,
  fuel_storage: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0d1c2e"/>
    <rect x="20" y="26" width="30" height="60" rx="8" fill="#0284c7" stroke="#090d16" stroke-width="2.4"/>
    <rect x="60" y="26" width="30" height="60" rx="8" fill="#06b6d4" stroke="#090d16" stroke-width="2.4"/>
    <rect x="26" y="42" width="18" height="28" rx="3" fill="#bae6fd"/>
    <rect x="66" y="42" width="18" height="28" rx="3" fill="#cffafe"/>
    <rect x="18" y="50" width="74" height="8" fill="#64748b" stroke="#090d16" stroke-width="2"/>
  </svg>`,
  robotics: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#131b2e"/>
    <rect x="22" y="78" width="66" height="14" rx="4" fill="#475569" stroke="#090d16" stroke-width="2.4"/>
    <path d="M36 78 L36 48 L64 30 L80 44" fill="none" stroke="#cbd5e1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 78 L36 48 L64 30 L80 44" fill="none" stroke="#090d16" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="36" cy="48" r="7" fill="#facc15" stroke="#090d16" stroke-width="2"/>
    <circle cx="64" cy="30" r="7" fill="#facc15" stroke="#090d16" stroke-width="2"/>
    <polygon points="76,40 90,46 82,56" fill="#38bdf8" stroke="#090d16" stroke-width="2"/>
  </svg>`,
  barracks: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#17122b"/>
    <polygon points="14,68 55,44 96,68 55,94" fill="#334155" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="24,68 55,50 86,68 55,86" fill="#15803d" stroke="#090d16" stroke-width="1.8"/>
    <rect x="38" y="34" width="34" height="28" rx="4" fill="#cbd5e1" stroke="#090d16" stroke-width="2.4"/>
    <ellipse cx="55" cy="34" rx="16" ry="10" fill="#7e22ce" stroke="#090d16" stroke-width="2.4"/>
    <rect x="49" y="46" width="12" height="16" fill="#facc15" stroke="#090d16" stroke-width="1.8"/>
    <rect x="18" y="48" width="12" height="24" fill="#94a3b8" stroke="#090d16" stroke-width="2"/>
    <rect x="80" y="48" width="12" height="24" fill="#94a3b8" stroke="#090d16" stroke-width="2"/>
  </svg>`,
  tech_lab: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0c1d2e"/>
    <path d="M22 76 C22 42 88 42 88 76 Z" fill="#cbd5e1" stroke="#090d16" stroke-width="2.6"/>
    <rect x="16" y="74" width="78" height="14" rx="4" fill="#475569" stroke="#090d16" stroke-width="2.4"/>
    <rect x="44" y="58" width="22" height="16" rx="3" fill="#22d3ee" stroke="#090d16" stroke-width="2"/>
    <circle cx="55" cy="26" r="5" fill="#facc15"/>
    <ellipse cx="55" cy="26" rx="18" ry="6" transform="rotate(-25 55 26)" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <ellipse cx="55" cy="26" rx="18" ry="6" transform="rotate(25 55 26)" fill="none" stroke="#c084fc" stroke-width="2"/>
  </svg>`,
  nanite_factory: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#171029"/>
    <polygon points="55,16 86,34 86,70 55,88 24,70 24,34" fill="#1e293b" stroke="#c084fc" stroke-width="2.6"/>
    <polygon points="55,28 74,39 74,63 55,74 36,63 36,39" fill="#7e22ce" stroke="#090d16" stroke-width="2"/>
    <circle cx="55" cy="51" r="10" fill="#38bdf8" stroke="#090d16" stroke-width="2"/>
  </svg>`,
  imperial_dome: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#1b0e2e"/>
    <ellipse cx="55" cy="84" rx="46" ry="12" fill="#475569" stroke="#090d16" stroke-width="2.2"/>
    <path d="M14 82 C14 26 96 26 96 82 Z" fill="#a855f7" fill-opacity="0.34" stroke="#e879f9" stroke-width="2.8"/>
    <path d="M30 82 C30 38 80 38 80 82 M55 28 L55 82 M20 62 L90 62" fill="none" stroke="#f5d0fe" stroke-width="1.6" opacity="0.8"/>
  </svg>`,
  iron_dome: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0d1729"/>
    <ellipse cx="55" cy="84" rx="46" ry="12" fill="#475569" stroke="#090d16" stroke-width="2.2"/>
    <path d="M16 82 C16 32 94 32 94 82 Z" fill="#38bdf8" fill-opacity="0.28" stroke="#7dd3fc" stroke-width="2.6"/>
    <path d="M32 82 C32 42 78 42 78 82 M55 34 L55 82 M22 64 L88 64" fill="none" stroke="#bae6fd" stroke-width="1.5" opacity="0.75"/>
  </svg>`,
  reactor: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#180d2e"/>
    <path d="M22 30 L42 46 M88 30 L68 46 M22 80 L42 64 M88 80 L68 64" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>
    <path d="M22 30 L42 46 M88 30 L68 46 M22 80 L42 64 M88 80 L68 64" stroke="#a855f7" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="55" cy="55" r="24" fill="#a855f7" opacity="0.35"/>
    <circle cx="55" cy="55" r="16" fill="#facc15" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="55" cy="55" r="8" fill="#ffffff"/>
    <polyline points="55,16 50,30 60,34 55,42" fill="none" stroke="#fef08a" stroke-width="2.2"/>
    <polyline points="55,94 60,80 50,76 55,68" fill="none" stroke="#fef08a" stroke-width="2.2"/>
  </svg>`,

  // === INSTALAÇÕES ===

  training: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#131629"/>
    <!-- Sala de Gravidade Aumentada (100G) -->
    <circle cx="55" cy="55" r="34" fill="#1e293b" stroke="#090d16" stroke-width="3"/>
    <circle cx="55" cy="55" r="23" fill="#0f172a" stroke="#f59e0b" stroke-width="2.5"/>
    <text x="55" y="61" text-anchor="middle" font-size="18" font-weight="900" fill="#fef08a" stroke="#090d16" stroke-width="0.8">100G</text>
  </svg>`,

  hangar: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0d1729"/>
    <!-- Plataforma de Lançamento de Cápsulas -->
    <rect x="20" y="46" width="70" height="38" rx="5" fill="#cbd5e1" stroke="#090d16" stroke-width="2.8"/>
    <polygon points="55,18 76,46 34,46" fill="#f59e0b" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="55" cy="65" r="11" fill="#ef4444" stroke="#090d16" stroke-width="2"/>
  </svg>`,

  // === COMBATENTES DO IMPÉRIO ===
  grunts: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#151e33"/>
    <!-- Soldado da Força Freeza (Armadura Clássica + Scouter Verde + Canhão de Braço) -->
    <!-- Cabeça & Capacete -->
    <circle cx="54" cy="39" r="16" fill="#9333ea" stroke="#090d16" stroke-width="2.5"/>
    <path d="M40 34 Q54 24 68 34 L66 44 Q54 49 42 44 Z" fill="#f3e8ff" stroke="#090d16" stroke-width="2"/>
    <!-- Olhos Anime -->
    <polygon points="44,37 51,39 45,41" fill="#090d16"/>
    <polygon points="64,37 57,39 63,41" fill="#090d16"/>
    <!-- Scouter Verde no Olho Esquerdo -->
    <rect x="55" y="34" width="14" height="8" rx="2" fill="#10b981" stroke="#090d16" stroke-width="1.8"/>
    <circle cx="67" cy="38" r="2.5" fill="#fef08a"/>
    <!-- Armadura Saiyajin / Freeza com Ombreiras Douradas -->
    <path d="M26 88 L34 55 L74 55 L82 88 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.5"/>
    <rect x="42" y="55" width="24" height="33" fill="#1e293b" stroke="#090d16" stroke-width="2"/>
    <polygon points="22,53 42,55 36,68 18,64" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="86,53 66,55 72,68 90,64" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <!-- Canhão de Ki no Braço -->
    <rect x="74" y="65" width="20" height="9" rx="3" fill="#38bdf8" stroke="#090d16" stroke-width="2"/>
    <circle cx="96" cy="69.5" r="5" fill="#fef08a"/>
  </svg>`,

  medics: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0e2629"/>
    <!-- Médico de Namek / Força Freeza -->
    <circle cx="55" cy="38" r="15" fill="#10b981" stroke="#090d16" stroke-width="2.5"/>
    <!-- Antenas Namekuseijin -->
    <path d="M44 25 Q36 16 32 22" fill="none" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M66 25 Q74 16 78 22" fill="none" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/>
    <polygon points="45,36 51,38 46,40" fill="#090d16"/>
    <polygon points="65,36 59,38 64,40" fill="#090d16"/>
    <!-- Jaleco / Armadura Branca Médica -->
    <path d="M28 88 L35 55 L75 55 L82 88 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.5"/>
    <rect x="51" y="61" width="8" height="20" fill="#10b981" stroke="#090d16" stroke-width="1.5"/>
    <rect x="45" y="67" width="20" height="8" fill="#10b981" stroke="#090d16" stroke-width="1.5"/>
  </svg>`,

  veterans: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#211430"/>
    <!-- Guerreiro Saiyajin Veterano (Cabelo Espetado + Scouter Vermelho + Armadura de Batalha) -->
    <polygon points="30,36 22,16 38,24 44,10 55,22 66,10 72,24 88,16 80,36" fill="#090d16"/>
    <circle cx="55" cy="40" r="15" fill="#f3c69f" stroke="#090d16" stroke-width="2.5"/>
    <!-- Sobrancelhas & Olhos -->
    <polyline points="43,35 51,38 44,40" fill="none" stroke="#090d16" stroke-width="2"/>
    <polyline points="67,35 59,38 66,40" fill="none" stroke="#090d16" stroke-width="2"/>
    <!-- Scouter Vermelho -->
    <rect x="41" y="33" width="14" height="8" rx="2" fill="#ef4444" stroke="#090d16" stroke-width="1.8"/>
    <!-- Armadura Saiyajin Azul e Dourada -->
    <path d="M25 88 L33 55 L77 55 L85 88 Z" fill="#1d4ed8" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="35,55 75,55 70,88 40,88" fill="#f8fafc" stroke="#090d16" stroke-width="2"/>
    <polygon points="22,52 42,55 36,68 18,63" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="88,52 68,55 74,68 92,63" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
  </svg>`,

  conquered: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#1f1916"/>
    <!-- Mercenário Alienígena Conquistado -->
    <circle cx="55" cy="40" r="15" fill="#d97706" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="40,28 32,16 46,24" fill="#fef3c7" stroke="#090d16" stroke-width="2"/>
    <polygon points="70,28 78,16 64,24" fill="#fef3c7" stroke="#090d16" stroke-width="2"/>
    <polygon points="45,37 51,39 46,41" fill="#090d16"/>
    <polygon points="65,37 59,39 64,41" fill="#090d16"/>
    <path d="M28 88 L35 56 L75 56 L82 88 Z" fill="#57534e" stroke="#090d16" stroke-width="2.5"/>
    <path d="M36 58 L72 84" stroke="#f59e0b" stroke-width="5"/>
  </svg>`,

  subcommanders: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#12213b"/>
    <!-- Sub-comandante Estilo Zarbon / Força Elite -->
    <path d="M36 22 Q55 12 74 22 L78 52 L32 52 Z" fill="#059669" stroke="#090d16" stroke-width="2.2"/>
    <circle cx="55" cy="39" r="15" fill="#5eead4" stroke="#090d16" stroke-width="2.5"/>
    <rect x="44" y="26" width="22" height="5" rx="2" fill="#f59e0b" stroke="#090d16" stroke-width="1.5"/>
    <polygon points="45,37 51,39 46,41" fill="#090d16"/>
    <polygon points="65,37 59,39 64,41" fill="#090d16"/>
    <!-- Capa + Armadura -->
    <polygon points="24,56 86,56 92,88 18,88" fill="#1e3a8a" stroke="#090d16" stroke-width="2.2"/>
    <path d="M32 88 L38 55 L72 55 L78 88 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="22,53 42,55 36,68 18,64" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="88,53 68,55 74,68 92,64" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
  </svg>`,

  field_officers: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#102033"/>
    <!-- Oficial Tático Estilo Dodoria / Força Freeza -->
    <circle cx="55" cy="40" r="16" fill="#f472b6" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="42,26 38,17 47,23" fill="#fbcfe8" stroke="#090d16" stroke-width="1.8"/>
    <polygon points="68,26 72,17 63,23" fill="#fbcfe8" stroke="#090d16" stroke-width="1.8"/>
    <rect x="55" y="34" width="14" height="8" rx="2" fill="#22d3ee" stroke="#090d16" stroke-width="1.8"/>
    <path d="M25 88 L33 55 L77 55 L85 88 Z" fill="#0f172a" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="36,55 74,55 70,88 40,88" fill="#f8fafc" stroke="#090d16" stroke-width="2"/>
    <polygon points="22,52 42,55 36,68 18,63" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="88,52 68,55 74,68 92,63" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
  </svg>`,

  elite_guards: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#291233"/>
    <!-- Guarda-Costas Elite (Estilo Forças Especiais Ginyu com Chifres e Brasão) -->
    <path d="M39 30 L24 14 L43 24 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.2"/>
    <path d="M71 30 L86 14 L67 24 Z" fill="#f8fafc" stroke="#090d16" stroke-width="2.2"/>
    <circle cx="55" cy="39" r="16" fill="#a855f7" stroke="#090d16" stroke-width="2.5"/>
    <rect x="55" y="34" width="14" height="8" rx="2" fill="#10b981" stroke="#090d16" stroke-width="1.8"/>
    <polygon points="44,36 51,39 45,41" fill="#090d16"/>
    <!-- Armadura Elite com Brasão da Força Ginyu/Freeza -->
    <path d="M24 88 L32 54 L78 54 L86 88 Z" fill="#111827" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="36,54 74,54 70,88 40,88" fill="#f8fafc" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="20,51 42,54 35,68 16,62" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="90,51 68,54 75,68 94,62" fill="#f59e0b" stroke="#090d16" stroke-width="2.2"/>
    <circle cx="62" cy="67" r="6" fill="#7e22ce" stroke="#090d16" stroke-width="1.8"/>
  </svg>`,

  vice_admiral: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#2a133d"/>
    <!-- Aura de Ki Dourada/Roxa -->
    <polygon points="55,6 68,24 88,18 82,42 98,58 80,74 30,74 12,58 28,42 22,18 42,24" fill="#c084fc" opacity="0.32"/>
    <!-- Vice-Almirante da Raça do Freeza (Forma Final / Rei Cold) -->
    <polygon points="20,54 90,54 98,88 12,88" fill="#991b1b" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="55" cy="38" r="16" fill="#f8fafc" stroke="#090d16" stroke-width="2.5"/>
    <ellipse cx="55" cy="28" rx="9" ry="5" fill="#7e22ce" stroke="#090d16" stroke-width="1.8"/>
    <!-- Olhos Vermelhos Imperiais -->
    <polygon points="44,36 51,38 45,40" fill="#dc2626"/>
    <polygon points="66,36 59,38 65,40" fill="#dc2626"/>
    <!-- Armadura Real -->
    <path d="M30 88 L36 54 L74 54 L80 88 Z" fill="#1e1b4b" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="22,52 42,54 36,68 18,64" fill="#fbbf24" stroke="#090d16" stroke-width="2.2"/>
    <polygon points="88,52 68,54 74,68 92,64" fill="#fbbf24" stroke="#090d16" stroke-width="2.2"/>
  </svg>`,

  // === INTELIGÊNCIA & NAVES IMPERIAIS ===
  spy: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#091526"/>
    <!-- Batedor com Scouter Duplo -->
    <circle cx="55" cy="39" r="15" fill="#eab308" stroke="#090d16" stroke-width="2.5"/>
    <rect x="38" y="33" width="34" height="9" rx="3" fill="#22d3ee" stroke="#090d16" stroke-width="2"/>
    <path d="M28 88 L36 55 L74 55 L82 88 Z" fill="#0f172a" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="55" cy="69" r="10" fill="#10b981" fill-opacity="0.3" stroke="#10b981" stroke-width="2"/>
  </svg>`,

  small_cargo: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#10182b"/>
    <circle cx="55" cy="55" r="34" fill="#f8fafc" stroke="#090d16" stroke-width="2.8"/>
    <path d="M22 48 Q55 36 88 48" fill="none" stroke="#94a3b8" stroke-width="2.4"/>
    <path d="M22 62 Q55 74 88 62" fill="none" stroke="#94a3b8" stroke-width="2.4"/>
    <circle cx="48" cy="55" r="14" fill="#dc2626" stroke="#090d16" stroke-width="2.5"/>
    <ellipse cx="44" cy="50" rx="5" ry="3" transform="rotate(-25 44 50)" fill="#fecaca"/>
  </svg>`,

  large_cargo: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0c172b"/>
    <!-- Cruzador de Transporte Imperial -->
    <ellipse cx="55" cy="56" rx="40" ry="17" fill="#cbd5e1" stroke="#090d16" stroke-width="2.8"/>
    <ellipse cx="55" cy="43" rx="22" ry="11" fill="#2563eb" stroke="#090d16" stroke-width="2.2"/>
    <rect x="26" y="64" width="13" height="11" rx="2" fill="#f59e0b" stroke="#090d16" stroke-width="2"/>
    <rect x="71" y="64" width="13" height="11" rx="2" fill="#f59e0b" stroke="#090d16" stroke-width="2"/>
    <ellipse cx="55" cy="56" rx="34" ry="3.5" fill="#22d3ee"/>
  </svg>`,


  recycler: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#101b2e"/>
    <ellipse cx="55" cy="58" rx="34" ry="16" fill="#475569" stroke="#090d16" stroke-width="2.6"/>
    <rect x="33" y="38" width="44" height="18" rx="6" fill="#94a3b8" stroke="#090d16" stroke-width="2.4"/>
    <path d="M24 62 L14 78 L28 74 Z" fill="#22c55e" stroke="#090d16" stroke-width="2"/>
    <path d="M86 62 L96 78 L82 74 Z" fill="#22c55e" stroke="#090d16" stroke-width="2"/>
    <circle cx="55" cy="47" r="7" fill="#22c55e" stroke="#090d16" stroke-width="2"/>
    <path d="M42 72 Q55 82 68 72" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  solar_satellite: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0d172a"/>
    <rect x="10" y="42" width="32" height="26" rx="2" fill="#0284c7" stroke="#090d16" stroke-width="2.2"/>
    <rect x="68" y="42" width="32" height="26" rx="2" fill="#0284c7" stroke="#090d16" stroke-width="2.2"/>
    <line x1="26" y1="42" x2="26" y2="68" stroke="#bae6fd" stroke-width="1.3"/>
    <line x1="84" y1="42" x2="84" y2="68" stroke="#bae6fd" stroke-width="1.3"/>
    <circle cx="55" cy="55" r="14" fill="#facc15" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="55" cy="55" r="7" fill="#fef08a"/>
  </svg>`,

  crawler: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#181526"/>
    <rect x="26" y="42" width="58" height="24" rx="6" fill="#d97706" stroke="#090d16" stroke-width="2.5"/>
    <rect x="36" y="31" width="38" height="14" rx="4" fill="#fbbf24" stroke="#090d16" stroke-width="2.2"/>
    <rect x="22" y="66" width="66" height="13" rx="6" fill="#334155" stroke="#090d16" stroke-width="2.4"/>
    <circle cx="34" cy="72.5" r="4" fill="#94a3b8"/>
    <circle cx="55" cy="72.5" r="4" fill="#94a3b8"/>
    <circle cx="76" cy="72.5" r="4" fill="#94a3b8"/>
    <polygon points="84,48 98,42 98,62 84,56" fill="#38bdf8" stroke="#090d16" stroke-width="2"/>
  </svg>`,

  dev_slot: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0b101d"/>
    <rect x="18" y="18" width="74" height="74" rx="10" fill="none" stroke="#475569" stroke-width="2.2" stroke-dasharray="6 5"/>
    <circle cx="55" cy="55" r="18" fill="#1e293b" stroke="#64748b" stroke-width="2.2"/>
    <text x="55" y="61" text-anchor="middle" fill="#94a3b8" font-size="18" font-family="sans-serif" font-weight="bold">DEV</text>
  </svg>`,

  imperial_ark: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#140e26"/>
    <polygon points="10,66 56,30 100,48 88,72 34,82" fill="#cbd5e1" stroke="#090d16" stroke-width="2.6"/>
    <polygon points="26,58 56,36 92,48 76,62" fill="#94a3b8" stroke="#090d16" stroke-width="2"/>
    <polygon points="48,36 64,26 74,34 56,42" fill="#7e22ce" stroke="#090d16" stroke-width="2"/>
    <line x1="22" y1="68" x2="84" y2="56" stroke="#a855f7" stroke-width="3"/>
    <rect x="44" y="64" width="12" height="8" fill="#38bdf8" stroke="#090d16" stroke-width="1.5"/>
    <rect x="62" y="60" width="12" height="8" fill="#38bdf8" stroke="#090d16" stroke-width="1.5"/>
  </svg>`,

  // === TECNOLOGIAS / PESQUISA IMPERIAL ===
  energy_tech: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#13102b"/>
    <circle cx="55" cy="55" r="28" fill="#38bdf8" opacity="0.22"/>
    <ellipse cx="55" cy="55" rx="38" ry="14" transform="rotate(-30 55 55)" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
    <ellipse cx="55" cy="55" rx="38" ry="14" transform="rotate(30 55 55)" fill="none" stroke="#c084fc" stroke-width="2.2"/>
    <circle cx="55" cy="55" r="13" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
    <circle cx="55" cy="55" r="6" fill="#ffffff"/>
  </svg>`,
  laser_tech: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#240f26"/><line x1="16" y1="76" x2="80" y2="20" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/><line x1="16" y1="76" x2="80" y2="20" stroke="#fef08a" stroke-width="2"/><circle cx="80" cy="20" r="8" fill="#f87171"/></svg>`,
  ion_tech: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#0c1e33"/><circle cx="48" cy="48" r="26" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="10 6"/><circle cx="48" cy="48" r="14" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/></svg>`,
  hyperspace_tech: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#170f2e"/><ellipse cx="48" cy="48" rx="34" ry="14" transform="rotate(-25 48 48)" fill="none" stroke="#c084fc" stroke-width="3"/><ellipse cx="48" cy="48" rx="34" ry="14" transform="rotate(25 48 48)" fill="none" stroke="#38bdf8" stroke-width="3"/><circle cx="48" cy="48" r="9" fill="#facc15"/></svg>`,
  plasma_tech: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#261124"/><circle cx="48" cy="48" r="24" fill="#ef4444" stroke="#090d16" stroke-width="2.5"/><circle cx="48" cy="48" r="14" fill="#f97316"/><circle cx="48" cy="48" r="6" fill="#fef08a"/></svg>`,
  combustion_drive: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#131c2e"/><rect x="34" y="18" width="28" height="42" rx="12" fill="#e2e8f0" stroke="#090d16" stroke-width="2.5"/><polygon points="38,60 58,60 48,84" fill="#f97316"/></svg>`,
  impulse_drive: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#0f2229"/><ellipse cx="48" cy="40" rx="28" ry="14" fill="#94a3b8" stroke="#090d16" stroke-width="2.5"/><polygon points="32,52 64,52 48,82" fill="#22d3ee"/></svg>`,
  hyperspace_drive: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#13112b"/>
    <polygon points="22,88 32,64 46,78" fill="#38bdf8"/>
    <polygon points="28,82 35,68 42,75" fill="#fef08a"/>
    <g transform="rotate(-45 58 52)">
      <path d="M36 42 L74 42 Q90 52 74 62 L36 62 Z" fill="#cbd5e1" stroke="#090d16" stroke-width="2.6"/>
      <path d="M72 42 Q90 52 72 62 Z" fill="#7e22ce" stroke="#090d16" stroke-width="2.2"/>
      <circle cx="62" cy="52" r="5" fill="#22d3ee" stroke="#090d16" stroke-width="1.8"/>
    </g>
  </svg>`,
  espionage_tech: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0b1726"/>
    <polygon points="50,55 14,34 14,78" fill="#ef4444" opacity="0.32"/>
    <circle cx="62" cy="55" r="24" fill="#e2e8f0" stroke="#090d16" stroke-width="2.6"/>
    <circle cx="52" cy="55" r="10" fill="#dc2626" stroke="#090d16" stroke-width="2.2"/>
    <circle cx="49" cy="52" r="3" fill="#fecaca"/>
    <line x1="76" y1="36" x2="94" y2="20" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
    <circle cx="94" cy="20" r="3.5" fill="#38bdf8"/>
  </svg>`,
  computer_tech: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#101b2d"/><rect x="22" y="22" width="52" height="38" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><line x1="30" y1="34" x2="66" y2="34" stroke="#22d3ee" stroke-width="2.5"/><line x1="30" y1="44" x2="54" y2="44" stroke="#a855f7" stroke-width="2.5"/><rect x="34" y="66" width="28" height="8" rx="2" fill="#64748b"/></svg>`,
  astrophysics: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#0b1326"/><circle cx="48" cy="48" r="18" fill="#a855f7" stroke="#f3e8ff" stroke-width="2"/><ellipse cx="48" cy="48" rx="36" ry="10" transform="rotate(-18 48 48)" fill="none" stroke="#facc15" stroke-width="2.5"/></svg>`,
  intergalactic_network: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#13162c"/><circle cx="48" cy="24" r="7" fill="#38bdf8"/><circle cx="24" cy="68" r="7" fill="#c084fc"/><circle cx="72" cy="68" r="7" fill="#facc15"/><line x1="48" y1="24" x2="24" y2="68" stroke="#94a3b8" stroke-width="2.5"/><line x1="48" y1="24" x2="72" y2="68" stroke="#94a3b8" stroke-width="2.5"/><line x1="24" y1="68" x2="72" y2="68" stroke="#94a3b8" stroke-width="2.5"/></svg>`,
  graviton_tech: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" rx="6" fill="#180a24"/><circle cx="48" cy="48" r="26" fill="#090d16" stroke="#c084fc" stroke-width="3"/><circle cx="48" cy="48" r="16" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="4 3"/></svg>`,
  weapons_tech: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#240e1d"/>
    <circle cx="55" cy="55" r="34" fill="#ef4444" fill-opacity="0.15" stroke="#f87171" stroke-width="2.6"/>
    <circle cx="55" cy="55" r="20" fill="none" stroke="#ef4444" stroke-width="2.2" stroke-dasharray="6 4"/>
    <circle cx="55" cy="55" r="6" fill="#fef08a" stroke="#dc2626" stroke-width="2"/>
    <line x1="12" y1="55" x2="98" y2="55" stroke="#f87171" stroke-width="2.2"/>
    <line x1="55" y1="12" x2="55" y2="98" stroke="#f87171" stroke-width="2.2"/>
  </svg>`,
  shielding_tech: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#0e172e"/>
    <circle cx="55" cy="55" r="38" fill="#a855f7" fill-opacity="0.22" stroke="#38bdf8" stroke-width="3"/>
    <circle cx="55" cy="55" r="30" fill="none" stroke="#e879f9" stroke-width="1.8" stroke-dasharray="8 5"/>
    <polygon points="28,58 55,44 82,58 55,66" fill="#cbd5e1" stroke="#090d16" stroke-width="2.2"/>
    <ellipse cx="55" cy="48" rx="12" ry="5" fill="#7e22ce" stroke="#090d16" stroke-width="1.8"/>
  </svg>`,
  armour_tech: `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
    <rect width="110" height="110" fill="#171926"/>
    <polygon points="18,30 42,26 42,46 16,44" fill="#d97706" stroke="#090d16" stroke-width="2.5"/>
    <polygon points="92,30 68,26 68,46 94,44" fill="#d97706" stroke="#090d16" stroke-width="2.5"/>
    <path d="M32 28 L78 28 L74 84 L36 84 Z" fill="#1e293b" stroke="#090d16" stroke-width="2.6"/>
    <rect x="38" y="34" width="34" height="26" rx="4" fill="#f8fafc" stroke="#090d16" stroke-width="2.2"/>
    <rect x="40" y="64" width="30" height="14" rx="3" fill="#eab308" stroke="#090d16" stroke-width="2"/>
  </svg>`,
  mining: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
    <rect width="96" height="96" rx="6" fill="#0d1c30"/>
    <line x1="48" y1="14" x2="48" y2="74" stroke="#22d3ee" stroke-width="6"/>
    <polygon points="32,54 64,54 48,82" fill="#f59e0b" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="48" cy="24" r="11" fill="#38bdf8" stroke="#090d16" stroke-width="2"/>
  </svg>`,

  combat: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
    <rect width="96" height="96" rx="6" fill="#261124"/>
    <!-- Esfera de Energia Death Ball / Supernova -->
    <circle cx="48" cy="48" r="24" fill="#ef4444" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="48" cy="48" r="15" fill="#f59e0b"/>
    <circle cx="48" cy="48" r="7" fill="#fef08a"/>
    <path d="M16 48 L30 48 M66 48 L80 48 M48 16 L48 30 M48 66 L48 80" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  logistics: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
    <rect width="96" height="96" rx="6" fill="#0c1e33"/>
    <!-- Cápsula Hoi-Poi Corporação / Império -->
    <rect x="34" y="20" width="28" height="56" rx="14" fill="#f8fafc" stroke="#090d16" stroke-width="2.5"/>
    <rect x="34" y="44" width="28" height="32" rx="10" fill="#7e22ce" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="48" cy="44" r="7" fill="#f59e0b" stroke="#090d16" stroke-width="2"/>
  </svg>`,


  espionage: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
    <rect width="96" height="96" rx="6" fill="#0a1c29"/>
    <!-- Lente de Scouter -->
    <rect x="18" y="28" width="60" height="40" rx="8" fill="#10b981" stroke="#090d16" stroke-width="2.8"/>
    <polygon points="30,48 48,36 66,48 48,60" fill="none" stroke="#fef08a" stroke-width="2.5"/>
    <circle cx="48" cy="48" r="5" fill="#fef08a"/>
  </svg>`
};
const PLANET_ART_SVGS = {
  kryos: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="plKryos" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#94a3b8"/><stop offset="55%" stop-color="#475569"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs>
    <circle cx="60" cy="60" r="46" fill="url(#plKryos)" stroke="#090d16" stroke-width="2.5"/>
    <path d="M30 48 Q55 38 85 52" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
    <path d="M26 72 Q60 64 90 76" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>
  </svg>`,
  vega: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="plVega" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#091026"/></radialGradient></defs>
    <circle cx="60" cy="60" r="44" fill="url(#plVega)" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="60" cy="60" r="52" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-dasharray="8 4"/>
  </svg>`,
  drax: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="plDrax" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#fb923c"/><stop offset="55%" stop-color="#b91c1c"/><stop offset="100%" stop-color="#1c0808"/></radialGradient></defs>
    <circle cx="60" cy="60" r="46" fill="url(#plDrax)" stroke="#090d16" stroke-width="2.5"/>
    <path d="M28 55 Q58 70 92 48" fill="none" stroke="#fde047" stroke-width="3.5"/>
  </svg>`,
  namek: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="plNamek" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#4ade80"/><stop offset="55%" stop-color="#059669"/><stop offset="100%" stop-color="#042f2e"/></radialGradient></defs>
    <circle cx="60" cy="60" r="46" fill="url(#plNamek)" stroke="#090d16" stroke-width="2.5"/>
    <circle cx="44" cy="46" r="10" fill="#86efac" opacity="0.65"/>
    <circle cx="72" cy="66" r="13" fill="#34d399" opacity="0.55"/>
  </svg>`,
  zarbon: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="plZarb" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#2dd4bf"/><stop offset="55%" stop-color="#0f766e"/><stop offset="100%" stop-color="#042f2e"/></radialGradient></defs>
    <circle cx="60" cy="60" r="42" fill="url(#plZarb)" stroke="#090d16" stroke-width="2.5"/>
    <ellipse cx="60" cy="60" rx="56" ry="12" transform="rotate(-18 60 60)" fill="none" stroke="#fbbf24" stroke-width="3.5"/>
  </svg>`,
  cold: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="plCold" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#c084fc"/><stop offset="55%" stop-color="#6b21a8"/><stop offset="100%" stop-color="#140726"/></radialGradient></defs>
    <circle cx="60" cy="60" r="46" fill="url(#plCold)" stroke="#090d16" stroke-width="2.5"/>
    <ellipse cx="60" cy="60" rx="58" ry="14" transform="rotate(15 60 60)" fill="none" stroke="#e879f9" stroke-width="3.5"/>
    <circle cx="60" cy="60" r="18" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
  </svg>`
};

UNIT_ART_SVGS.elite_soldiers = UNIT_ART_SVGS.veterans;
UNIT_ART_SVGS.imperial_base = UNIT_ART_SVGS.barracks;
function getUnitArtSvg(id) {
  return UNIT_ART_SVGS[id] || UNIT_ART_SVGS.grunts;
}

function getPlanetArtSvg(planetId) {
  return PLANET_ART_SVGS[planetId] || PLANET_ART_SVGS.kryos;
}

// Aplica automaticamente o fundo espacial em TODAS as telas (Login + Shell Principal)
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    document.body.style.backgroundImage = `url('${IMPERIAL_SPACE_WALLPAPER}')`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  });
}
