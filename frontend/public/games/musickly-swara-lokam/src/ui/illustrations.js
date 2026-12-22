/* ============================================================
   Hand-Crafted SVG Illustrations
   Royal Indian Fantasy Musical Kingdom, Instruments & Map Art
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function kingdomHeroSvg() {
    return `
    <svg viewBox="0 0 500 340" role="img" aria-label="Magical kingdom of Swara Lokam with palace, floating swaras, portals and traditional instruments">
      <defs>
        <radialGradient id="halo" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stop-color="#f2c45a" stop-opacity="0.55" />
          <stop offset="60%" stop-color="#8b74c4" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#2c2052" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="palaceGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff4cf" />
          <stop offset="55%" stop-color="#f2c45a" />
          <stop offset="100%" stop-color="#b87e22" />
        </linearGradient>
        <linearGradient id="palaceWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fffdf8" />
          <stop offset="100%" stop-color="#ded2f2" />
        </linearGradient>
        <linearGradient id="portalGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7fe0df" />
          <stop offset="100%" stop-color="#2b8c8e" />
        </linearGradient>
        <linearGradient id="hillTeal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2f7e82" />
          <stop offset="100%" stop-color="#1e4d61" />
        </linearGradient>
      </defs>

      <!-- Ambient Glow -->
      <circle cx="250" cy="155" r="150" fill="url(#halo)" />

      <!-- Stars -->
      <g fill="#fff4cf" opacity="0.85">
        <circle cx="65" cy="54" r="2.2" />
        <circle cx="118" cy="36" r="1.5" />
        <circle cx="385" cy="42" r="2.4" />
        <circle cx="430" cy="84" r="1.7" />
        <circle cx="164" cy="78" r="1.4" />
        <circle cx="332" cy="64" r="1.8" />
      </g>

      <!-- Distant Mountains -->
      <path d="M0 245 Q90 155 170 218 T335 198 T500 232 L500 340 L0 340 Z" fill="rgba(41, 31, 79, 0.55)" />
      <path d="M0 268 Q120 202 250 242 T500 250 L500 340 L0 340 Z" fill="url(#hillTeal)" />

      <!-- Winding Golden River -->
      <path d="M210 260 Q255 282 225 308 T272 340 L318 340 Q278 308 292 282 Q296 266 268 258 Z" fill="#5aa7d4" opacity="0.72" />

      <!-- Grand Music Palace -->
      <g transform="translate(145, 78)">
        <!-- Left & Right Towers -->
        <rect x="18" y="88" width="38" height="92" rx="4" fill="url(#palaceWall)" />
        <path d="M12 88 Q37 42 62 88 Z" fill="url(#palaceGold)" />
        <line x1="37" y1="36" x2="37" y2="56" stroke="#fff4cf" stroke-width="2.5" />
        <circle cx="37" cy="34" r="4" fill="#f2c45a" />

        <rect x="154" y="88" width="38" height="92" rx="4" fill="url(#palaceWall)" />
        <path d="M148 88 Q173 42 198 88 Z" fill="url(#palaceGold)" />
        <line x1="173" y1="36" x2="173" y2="56" stroke="#fff4cf" stroke-width="2.5" />
        <circle cx="173" cy="34" r="4" fill="#f2c45a" />

        <!-- Central Sanctum -->
        <rect x="46" y="76" width="118" height="106" rx="6" fill="url(#palaceWall)" />
        <!-- Grand Dome -->
        <path d="M44 78 Q105 -8 166 78 Z" fill="url(#palaceGold)" />
        <ellipse cx="105" cy="78" rx="62" ry="9" fill="#d49b35" />
        <line x1="105" y1="0" x2="105" y2="26" stroke="#fff4cf" stroke-width="3" />
        <circle cx="105" cy="0" r="6" fill="#fff4cf" />

        <!-- Glowing Musical Portal -->
        <path d="M80 182 L80 128 Q105 98 130 128 L130 182 Z" fill="url(#portalGlow)" />
        <path d="M88 182 L88 132 Q105 110 122 132 L122 182 Z" fill="#c9f7f6" opacity="0.65" />

        <!-- Windows -->
        <rect x="60" y="106" width="14" height="22" rx="7" fill="#5aa7d4" />
        <rect x="136" y="106" width="14" height="22" rx="7" fill="#5aa7d4" />
        <rect x="30" y="108" width="14" height="22" rx="7" fill="#6d55a6" />
        <rect x="166" y="108" width="14" height="22" rx="7" fill="#6d55a6" />
      </g>

      <!-- Stylized Veena Silhouette (Left) -->
      <g transform="translate(52, 178) rotate(-18)">
        <circle cx="28" cy="68" r="24" fill="#c47d2e" stroke="#fff4cf" stroke-width="2" />
        <circle cx="28" cy="68" r="10" fill="#5c3614" />
        <rect x="23" y="4" width="10" height="58" rx="3" fill="#e5b449" />
        <circle cx="28" cy="0" r="8" fill="#d49b35" stroke="#fff4cf" stroke-width="1.5" />
        <line x1="25" y1="6" x2="25" y2="68" stroke="#fffaf0" stroke-width="1" />
        <line x1="28" y1="6" x2="28" y2="68" stroke="#fffaf0" stroke-width="1" />
        <line x1="31" y1="6" x2="31" y2="68" stroke="#fffaf0" stroke-width="1" />
      </g>

      <!-- Stylized Mridangam (Right) -->
      <g transform="translate(382, 232) rotate(12)">
        <ellipse cx="36" cy="24" rx="34" ry="18" fill="#9e5a2b" stroke="#f2c45a" stroke-width="2" />
        <ellipse cx="6" cy="24" rx="7" ry="14" fill="#f7efdc" stroke="#5c3614" stroke-width="2" />
        <ellipse cx="66" cy="24" rx="6" ry="12" fill="#f7efdc" stroke="#5c3614" stroke-width="2" />
        <circle cx="66" cy="24" r="3" fill="#2b2135" />
        <line x1="12" y1="11" x2="60" y2="13" stroke="#f7efdc" stroke-width="1.5" />
        <line x1="12" y1="24" x2="60" y2="24" stroke="#f7efdc" stroke-width="1.5" />
        <line x1="12" y1="37" x2="60" y2="35" stroke="#f7efdc" stroke-width="1.5" />
      </g>

      <!-- Floating Swaras & Musical Notes -->
      <g font-family="Plus Jakarta Sans, sans-serif" font-weight="800" text-anchor="middle">
        <g class="float-sym">
          <circle cx="88" cy="112" r="20" fill="rgba(255,253,248,0.18)" stroke="#f2c45a" stroke-width="1.5" />
          <text x="88" y="118" fill="#fff4cf" font-size="14">Sa</text>
        </g>
        <g class="float-sym delay-1">
          <circle cx="146" cy="60" r="16" fill="rgba(255,253,248,0.15)" stroke="#7fe0df" stroke-width="1.5" />
          <text x="146" y="65" fill="#d9fcfb" font-size="12">Ri</text>
        </g>
        <g class="float-sym delay-2">
          <circle cx="356" cy="70" r="17" fill="rgba(255,253,248,0.16)" stroke="#f2c45a" stroke-width="1.5" />
          <text x="356" y="75" fill="#fff4cf" font-size="12">Ga</text>
        </g>
        <g class="float-sym delay-3">
          <circle cx="418" cy="134" r="20" fill="rgba(255,253,248,0.18)" stroke="#7fe0df" stroke-width="1.5" />
          <text x="418" y="140" fill="#d9fcfb" font-size="14">Pa</text>
        </g>
        <g class="float-sym delay-1">
          <text x="44" y="150" fill="#f2c45a" font-size="22">♫</text>
        </g>
        <g class="float-sym delay-2">
          <text x="452" y="196" fill="#f2c45a" font-size="24">♪</text>
        </g>
      </g>
    </svg>`;
  }

  function worldMapSvg(stateObj) {
    const worlds = SL.WORLDS;
    const pts = worlds.map((w) => w.mapPos);
    const pathD = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
    const unlockedCount = stateObj.unlockedWorlds.length;
    const litPts = pts.slice(0, Math.min(unlockedCount, pts.length));
    const litPathD = litPts.length > 1
      ? litPts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ')
      : '';

    const nodes = worlds.map((w) => {
      const unlocked = stateObj.unlockedWorlds.includes(w.id);
      const completed = !!stateObj.completedWorlds[w.id];
      const pct = SL.state.getWorldCompletionPct(w.id);
      const isCurrent = stateObj.currentWorldId === w.id;
      const fill = completed ? '#3f9c6f' : (unlocked ? w.accent : '#9aa1b2');
      const stroke = isCurrent ? '#f2c45a' : (completed ? '#fffdf8' : '#ffffff');
      const sw = isCurrent ? 6 : 3.5;

      return `
        <g class="map-node ${unlocked ? '' : 'locked'}" data-world-id="${w.id}" transform="translate(${w.mapPos.x}, ${w.mapPos.y})" role="button" tabindex="${unlocked ? '0' : '-1'}" aria-label="World ${w.id}: ${w.name} (${pct}% complete, ${unlocked ? 'unlocked' : 'locked'})">
          ${isCurrent ? `<circle r="48" fill="none" stroke="#f2c45a" stroke-width="3" stroke-dasharray="7 5" opacity="0.9"></circle>` : ''}
          <circle r="38" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" filter="drop-shadow(0 8px 14px rgba(27,36,64,0.22))" />
          <text y="9" text-anchor="middle" font-size="27">${unlocked ? w.icon : '🔒'}</text>
          <rect x="-58" y="44" width="116" height="24" rx="12" fill="#fffdf8" stroke="rgba(67,47,115,0.2)" />
          <text y="60" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1b2440">${w.id}. ${w.name.split(' ')[0]} ${w.id === 3 ? 'Mansion' : (w.id === 7 ? 'Palace' : '')}</text>
          <text y="81" text-anchor="middle" font-size="10.5" font-weight="700" fill="${completed ? '#206342' : '#432f73'}">${completed ? '✓ Mastered' : (unlocked ? `${pct}% • ${stateObj.collectedKeys.includes(w.keyId) ? 'Key Won' : 'Open'}` : 'Locked')}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="world-map-svg" viewBox="0 0 1170 430" role="img" aria-label="Interactive seven world Swara Lokam adventure map">
        <defs>
          <linearGradient id="riverMap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#87c8e8" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#5aa7d4" stop-opacity="0.25" />
          </linearGradient>
        </defs>
        <!-- Scenic contours -->
        <path d="M0 370 Q210 250 420 340 T890 290 T1170 330 L1170 430 L0 430 Z" fill="rgba(43, 140, 142, 0.12)" />
        <path d="M0 95 Q190 20 380 80 T780 55 T1170 100 L1170 0 L0 0 Z" fill="rgba(109, 85, 166, 0.08)" />
        <path d="M-20 265 Q180 210 340 245 T720 230 T1190 210" fill="none" stroke="url(#riverMap)" stroke-width="26" stroke-linecap="round" />

        <!-- Decorative ambient icons -->
        <g opacity="0.26" font-size="28" aria-hidden="true">
          <text x="65" y="130">🪷</text>
          <text x="340" y="95">♫</text>
          <text x="505" y="390">♪</text>
          <text x="670" y="90">🎶</text>
          <text x="990" y="95">✨</text>
          <text x="1090" y="388">🪷</text>
        </g>

        <!-- Dashed Adventure Path -->
        <path d="${pathD}" fill="none" stroke="rgba(67,47,115,0.28)" stroke-width="8" stroke-dasharray="12 10" stroke-linecap="round" />
        ${litPathD ? `<path d="${litPathD}" fill="none" stroke="#d49b35" stroke-width="7" stroke-linecap="round" />` : ''}

        <!-- Seven World Nodes -->
        ${nodes}
      </svg>
    `;
  }

  SL.illustrations = {
    kingdomHeroSvg,
    worldMapSvg
  };
})(window.SwaraLokam);
