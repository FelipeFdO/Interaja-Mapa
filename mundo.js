// Controlador Dedicado: Atlas Mundial, Geopolítica, Dossiês dos 16 Países & Lousa Mapa Mudo
(function () {
  'use strict';

  const {
    MAP_CATALOG, ALL_MAPS, MAP_BOOKMARKS,
    CONTINENT_COLORS_LIGHT, CONTINENT_COLORS_DARK, POLITICAL_LIGHT, POLITICAL_DARK,
    getThermalZone, formatCoord, getSolarUtcOffset, formatUtcOffset, escapeHtml, createMapEngine
  } = window.GeoCore;

  const EU27 = ['AUT','BEL','BGR','HRV','CYP','CZE','DNK','EST','FIN','FRA','DEU','GRC','HUN','IRL','ITA','LVA','LTU','LUX','MLT','NLD','POL','PRT','ROU','SVK','SVN','ESP','SWE'];
  const UK_CODES = ['GBR','ENG','SCT','WLS','NIR'];

  const GEOPOLITICAL_BLOCKS = {
    mercosul: {
      title: 'Mercosul',
      summary: 'Mercado Comum do Sul (1991): união aduaneira sul-americana. Inclui membros plenos (com a Bolívia), associados e a Venezuela — que ingressou em 2012, mas está suspensa desde 2016/2017 pela Cláusula Democrática (Protocolo de Ushuaia).',
      groups: [
        { label: 'Membros Plenos', color: '#16a34a', codes: ['BRA','ARG','PRY','URY','BOL'] },
        { label: 'Suspensa (Cláusula Democrática)', color: '#ef4444', codes: ['VEN'] },
        { label: 'Estados Associados', color: '#86efac', codes: ['CHL','COL','ECU','GUY','PER','SUR'] }
      ]
    },
    brics: {
      title: 'BRICS+',
      summary: 'Articulação das grandes economias emergentes do Sul Global: quinteto original (2009–2011), novos membros plenos (2024–2025) e países parceiros/convidados. (A Argentina foi convidada em 2023, mas declinou a adesão).',
      groups: [
        { label: 'Membros Originais', color: '#ea580c', codes: ['BRA','RUS','IND','CHN','ZAF'] },
        { label: 'Novos Membros Plenos', color: '#f59e0b', codes: ['EGY','ETH','IRN','ARE','IDN'] },
        { label: 'Convidada / Parceiros BRICS+', color: '#fde047', codes: ['SAU','BOL','CUB','BLR','KAZ','MYS','NGA','THA','UGA','UZB','VNM'] }
      ]
    },
    ue: {
      title: 'União Europeia (UE)',
      summary: 'Maior bloco econômico e político do mundo (27 membros). Destaca também os países candidatos oficiais em processo de adesão (como Ucrânia, Turquia e Bálcãs) e o Reino Unido, único país que saiu do bloco (Brexit, 2020).',
      groups: [
        { label: 'Membros Plenos (27)', color: '#2563eb', codes: EU27 },
        { label: 'Candidatos em Negociação', color: '#fbbf24', codes: ['UKR','MDA','TUR','SRB','MNE','ALB','MKD','BIH','GEO'] },
        { label: 'Ex-membro (Brexit 2020)', color: '#ef4444', codes: UK_CODES }
      ]
    },
    g7: {
      title: 'Grupo dos Sete (G7)',
      summary: 'Fórum das sete economias avançadas tradicionais. (Nota geopolítica: foi G8 entre 1997 e 2014, quando a Rússia foi suspensa após a anexação da Crimeia).',
      groups: [
        { label: 'Membros do G7', color: '#7c3aed', codes: ['USA','CAN','FRA','DEU','ITA','JPN', ...UK_CODES] },
        { label: 'Suspensa desde 2014 (ex-G8)', color: '#ef4444', codes: ['RUS'] }
      ]
    },
    g20: {
      title: 'Grupo dos Vinte (G20)',
      summary: 'Principal fórum de cooperação econômica global (~85% do PIB mundial), reunindo 19 países + União Europeia e União Africana.',
      groups: [
        { label: 'Países Membros do G20', color: '#0284c7', codes: ['ARG','AUS','BRA','CAN','CHN','FRA','DEU','IND','IDN','ITA','JPN','KOR','MEX','RUS','SAU','ZAF','TUR','USA', ...UK_CODES] },
        { label: 'Via União Europeia', color: '#7dd3fc', codes: EU27.filter(c => !['FRA','DEU','ITA'].includes(c)) }
      ]
    },
    otan: {
      title: 'OTAN (Aliança Atlântica)',
      summary: 'Organização do Tratado do Atlântico Norte (1949): aliança militar ocidental de defesa coletiva com 32 membros (Suécia e Finlândia entraram em 2023–2024). Destaca também Ucrânia, Bósnia e Geórgia, aspirantes oficiais em processo/pedido de entrada (tema central da tensão com a Rússia).',
      groups: [
        { label: 'Membros Plenos (32)', color: '#1d4ed8', codes: ['USA','CAN',...UK_CODES,'FRA','DEU','ITA','ESP','PRT','BEL','NLD','LUX','DNK','NOR','ISL','GRC','TUR','POL','CZE','HUN','BGR','ROU','SVK','SVN','EST','LVA','LTU','HRV','ALB','MNE','MKD','FIN','SWE'] },
        { label: 'Em Processo / Aspirantes (Ucrânia, Bósnia, Geórgia)', color: '#f59e0b', codes: ['UKR','BIH','GEO'] }
      ]
    },
    cplp: {
      title: 'CPLP (Língua Portuguesa)',
      summary: 'Comunidade dos Países de Língua Portuguesa (1996): cooperação cultural e diplomática entre 9 países em 4 continentes.',
      groups: [{ label: 'Países Lusófonos (CPLP)', color: '#059669', codes: ['BRA','PRT','AGO','MOZ','CPV','GNB','STP','TLS','GNQ'] }]
    }
  };

  const CLASSROOM_BRUSHES = [
    { id: 'reveal', color: null, icon: '👆', defaultLabel: 'Clicar p/ revelar nome (sem pintar)' },
    { id: 'c1', color: '#3b82f6', icon: '🔵', defaultLabel: 'Grupo Azul (ex.: Bloco A)' },
    { id: 'c2', color: '#22c55e', icon: '🟢', defaultLabel: 'Grupo Verde (ex.: Bloco B)' },
    { id: 'c3', color: '#eab308', icon: '🟡', defaultLabel: 'Grupo Amarelo (ex.: Clima)' },
    { id: 'c4', color: '#ef4444', icon: '🔴', defaultLabel: 'Grupo Vermelho (ex.: Destaque)' },
    { id: 'c5', color: '#a855f7', icon: '🟣', defaultLabel: 'Grupo Roxo (ex.: Outro)' },
    { id: 'erase', color: 'erase', icon: '🧽', defaultLabel: 'Borracha (remover cor)' }
  ];

  const uiState = {
    submode: 'explore', // 'explore' | 'classroom'
    labelLang: 'pt',
    colorScheme: 'continent',
    geoBlock: 'none',
    timelineYear: 2025,
    timelineTimer: null,
    showTectonic: false,
    showHotspots: false,
    hoveredMarker: null,
    selectedMarker: null,
    muteMode: 'click_reveal',
    revealedSet: new Set(),
    activeBrush: 'reveal',
    brushLabels: {},
    paintedMap: {}
  };
  CLASSROOM_BRUSHES.forEach(b => { uiState.brushLabels[b.id] = b.defaultLabel; });

  const mapSelect = document.getElementById('mapSelect');
  const btnBackMap = document.getElementById('btnBackMap');
  const bookmarksBar = document.getElementById('viewBookmarks');
  const mapLegend = document.getElementById('mapLegend');
  const tooltipEl = document.getElementById('mapTooltip');

  function isGeoBlockFilterActive(eng) {
    const meta = ALL_MAPS[eng.currentMapKey];
    return Boolean(uiState.submode === 'explore' && uiState.geoBlock !== 'none' && meta && (meta.isGlobal || meta.isRegional));
  }

  // Evaluate block membership & color at the current timelineYear!
  function getDynamicBlockStatus(iso3) {
    if (!iso3 || uiState.geoBlock === 'none') return null;
    const tl = window.BLOCOS_TIMELINE && window.BLOCOS_TIMELINE[uiState.geoBlock];
    const block = GEOPOLITICAL_BLOCKS[uiState.geoBlock];
    if (!block) return null;

    if (!tl || uiState.timelineYear >= tl.maxYear) {
      for (let i = 0; i < block.groups.length; i++) {
        if (block.groups[i].codes.includes(iso3)) return block.groups[i].color;
      }
      return null;
    }

    const yr = uiState.timelineYear;
    // Check if left before or at yr (e.g. Brexit 2020)
    if (tl.left) {
      for (const yLeft of Object.keys(tl.left)) {
        if (yr >= parseInt(yLeft, 10) && tl.left[yLeft].includes(iso3)) return '#ef4444';
      }
    }
    // Check if suspended at or before yr (e.g. Venezuela 2017)
    if (tl.suspended) {
      for (const ySusp of Object.keys(tl.suspended)) {
        if (yr >= parseInt(ySusp, 10) && tl.suspended[ySusp].includes(iso3)) return '#ef4444';
      }
    }
    // Check if full member joined at or before yr
    let joinedYear = null;
    for (const yJoin of Object.keys(tl.joined || {})) {
      const yNum = parseInt(yJoin, 10);
      if (yr >= yNum && tl.joined[yJoin].includes(iso3)) {
        joinedYear = yNum;
        break;
      }
    }
    if (joinedYear !== null) return block.groups[0].color;

    // Associates (Mercosul)
    if (tl.associatesFromYear) {
      for (const yAssoc of Object.keys(tl.associatesFromYear)) {
        if (yr >= parseInt(yAssoc, 10) && tl.associatesFromYear[yAssoc].includes(iso3)) return '#86efac';
      }
    }
    // Aspirants / Candidates
    if (tl.aspirantsFromYear) {
      for (const yAsp of Object.keys(tl.aspirantsFromYear)) {
        if (yr >= parseInt(yAsp, 10) && tl.aspirantsFromYear[yAsp].includes(iso3)) return '#fbbf24';
      }
    }
    return null;
  }

  function isGeoBlockMember(feat) {
    return Boolean(feat && feat.iso3 && getDynamicBlockStatus(feat.iso3));
  }

  function getActiveGlobalMarkers(eng) {
    const meta = ALL_MAPS[eng.currentMapKey];
    if (!meta || !(meta.isGlobal || meta.isRegional)) return [];
    const list = [];
    if (uiState.showTectonic) {
      (window.MARCADORES_TECTONICOS || []).forEach(m => list.push({ ...m, icone: '🌋', categoria: 'Tectônica de Placas' }));
    }
    if (uiState.showHotspots) {
      (window.PONTOS_TENSAO_MUNDIAL || []).forEach(m => list.push({ ...m, categoria: m.tipo === 'chokepoint' ? 'Gargalo Marítimo Estratégico' : 'Foco de Tensão Geopolítica' }));
    }
    return list;
  }

  function hitTestGlobalMarker(sx, sy, eng) {
    const markers = getActiveGlobalMarkers(eng);
    let best = null, bestD2 = 169; // 13px radius
    for (let i = 0; i < markers.length; i++) {
      const m = markers[i];
      const [mx, my, vis] = eng.lonLatToScreen(m.lon, m.lat);
      if (!vis) continue;
      const d2 = (sx - mx) ** 2 + (sy - my) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = m; }
    }
    return best;
  }

  const engine = createMapEngine({
    initialMap: 'mapa_mundo',
    getFeatureFill(feat, eng) {
      const isDark = eng.theme === 'dark';
      if (uiState.submode === 'classroom') {
        const bId = uiState.paintedMap[feat.uid];
        if (bId) {
          const br = CLASSROOM_BRUSHES.find(b => b.id === bId);
          if (br && br.color && br.color !== 'erase') return br.color;
        }
        if (uiState.revealedSet.has(feat.uid)) return isDark ? '#334155' : '#cbd5e1';
        return isDark ? '#1e293b' : '#f8fafc';
      }

      if (isGeoBlockFilterActive(eng)) {
        const dynCol = getDynamicBlockStatus(feat.iso3);
        return dynCol || (isDark ? '#1e293b' : '#e2e8f0');
      }

      if (uiState.colorScheme === 'drilldown') {
        return feat.drillTarget ? (isDark ? '#2563eb' : '#60a5fa') : (isDark ? '#1e293b' : '#e2e8f0');
      }
      if (uiState.colorScheme === 'continent' && feat.continente) {
        const m = isDark ? CONTINENT_COLORS_DARK : CONTINENT_COLORS_LIGHT;
        return m[feat.continente] || '#94a3b8';
      }
      const pal = isDark ? POLITICAL_DARK : POLITICAL_LIGHT;
      return pal[feat.colorIdx % pal.length];
    },

    shouldDrawLabel(feat, eng) {
      if (uiState.submode === 'classroom') {
        if (uiState.muteMode === 'all_hidden') return false;
        if (uiState.muteMode === 'all_visible') return true;
        return uiState.revealedSet.has(feat.uid);
      }
      if (uiState.labelLang === 'none') return false;
      if (isGeoBlockFilterActive(eng)) return isGeoBlockMember(feat);
      return true;
    },

    getMinLabelDim(eng) {
      const meta = ALL_MAPS[eng.currentMapKey];
      if (meta && !meta.isGlobal && !meta.isRegional) return 0;
      return isGeoBlockFilterActive(eng) ? 0 : 24;
    },

    isLabelForced(feat, eng) {
      return eng.selectedFeature === feat || (uiState.submode === 'classroom' && uiState.muteMode === 'click_reveal' && uiState.revealedSet.has(feat.uid));
    },

    getLabelText(feat, eng) {
      const lang = uiState.submode === 'explore' ? uiState.labelLang : 'pt';
      let base = feat.nomePt;
      if (lang === 'capital') {
        if (feat.capital) {
          const shortCode = (feat.code && feat.code.length <= 3 && !ALL_MAPS[eng.currentMapKey].isGlobal) ? ` (${feat.code})` : '';
          return feat.capital + shortCode;
        }
        return feat.nomePt;
      }
      if (lang === 'local') {
        const loc = feat.nomeLocal || feat.nomePt;
        base = (loc.length > 20 && loc.includes(' / ')) ? loc.split(' / ')[0] : loc;
      } else if (lang === 'en') base = feat.nomeEn || feat.nomePt;
      else if (lang === 'code') base = feat.code || feat.nomePt;

      if (uiState.submode === 'explore' && feat.drillTarget && lang !== 'code' && !isGeoBlockFilterActive(eng)) {
        return base + ' ★';
      }
      return base;
    },

    onAfterMapDraw(ctx, eng, w) {
      const meta = ALL_MAPS[eng.currentMapKey];
      if (!meta || !(meta.isGlobal || meta.isRegional)) return;

      // 1. Tectonic Plates polylines
      if (uiState.showTectonic && window.PLACAS_TECTONICAS) {
        ctx.save();
        window.PLACAS_TECTONICAS.forEach(line => {
          ctx.strokeStyle = line.tipo === 'convergente' ? '#dc2626' : (line.tipo === 'divergente' ? '#ea580c' : '#eab308');
          ctx.lineWidth = line.tipo === 'convergente' ? 2.2 : 1.7;
          ctx.setLineDash(line.tipo === 'divergente' ? [6, 4] : []);
          ctx.beginPath();
          let prevSx = null, down = false;
          line.pts.forEach(pt => {
            const [sx, sy, vis] = eng.lonLatToScreen(pt[0], pt[1]);
            if (!vis) { down = false; prevSx = null; return; }
            if (prevSx !== null && Math.abs(sx - prevSx) > w * 0.42) down = false;
            if (!down) { ctx.moveTo(sx, sy); down = true; } else ctx.lineTo(sx, sy);
            prevSx = sx;
          });
          ctx.stroke();
        });
        ctx.restore();
      }

      // 2. Tectonic & Chokepoint/Conflict Markers
      const markers = getActiveGlobalMarkers(eng);
      if (markers.length) {
        ctx.save();
        ctx.font = '13px "Segoe UI Emoji", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        markers.forEach(m => {
          const [sx, sy, vis] = eng.lonLatToScreen(m.lon, m.lat);
          if (!vis) return;
          const isHov = uiState.hoveredMarker && uiState.hoveredMarker.nome === m.nome;
          const bg = m.icone === '⚓' ? '#0284c7' : (m.icone === '🔥' ? '#dc2626' : '#ea580c');
          ctx.beginPath();
          ctx.arc(sx, sy, isHov ? 13 : 10.5, 0, Math.PI * 2);
          ctx.fillStyle = bg;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          ctx.fillText(m.icone, sx, sy + 0.5);
        });
        ctx.restore();
      }
    },

    onPointerMove(sx, sy, feat, eng) {
      const hitM = hitTestGlobalMarker(sx, sy, eng);
      if (hitM !== uiState.hoveredMarker) {
        uiState.hoveredMarker = hitM;
        eng.requestRender();
      }
      if (hitM) {
        tooltipEl.classList.remove('hidden');
        tooltipEl.innerHTML = `
          <strong>${escapeHtml(hitM.icone)} ${escapeHtml(hitM.nome)}</strong>
          <span class="tooltip-drill" style="color:#fcd34d">${escapeHtml(hitM.categoria)}</span>
          <span class="tooltip-sub" style="white-space:normal">${escapeHtml(hitM.resumo)}</span>
        `;
        eng.positionTooltip(sx, sy);
        return;
      }

      if (!feat) { tooltipEl.classList.add('hidden'); return; }
      tooltipEl.classList.remove('hidden');
      if (uiState.submode === 'classroom' && uiState.muteMode !== 'all_visible' && !uiState.revealedSet.has(feat.uid)) {
        tooltipEl.innerHTML = `<strong>? Território oculto</strong><span class="tooltip-sub">Clique para ${uiState.activeBrush === 'reveal' ? 'revelar nome' : 'pintar'}</span>`;
      } else {
        let mainTitle = feat.nomePt;
        const subParts = [];
        if (uiState.submode === 'explore' && uiState.labelLang === 'local') {
          mainTitle = feat.nomeLocal || feat.nomePt;
          subParts.push(`PT: ${feat.nomePt}`);
        } else if (uiState.submode === 'explore' && uiState.labelLang === 'en') {
          mainTitle = feat.nomeEn || feat.nomePt;
          subParts.push(`PT: ${feat.nomePt}`);
        } else {
          if (feat.nomeLocal && feat.nomeLocal !== feat.nomePt) subParts.push(`Local: ${feat.nomeLocal}`);
          if (feat.capital) subParts.push(`Capital: ${feat.capital}`);
        }
        const drill = (uiState.submode === 'explore' && feat.drillTarget && !eng.ruler.active)
          ? `<span class="tooltip-drill">★ Duplo-clique para abrir províncias/estados</span>` : '';
        tooltipEl.innerHTML = `
          <strong>${escapeHtml(mainTitle)}</strong>${feat.code ? ` <span style="opacity:0.75">[${escapeHtml(feat.code)}]</span>` : ''}
          ${subParts.length ? `<span class="tooltip-sub">${escapeHtml(subParts.join(' • '))}</span>` : ''}
          ${drill}
        `;
      }
      eng.positionTooltip(sx, sy);
    },

    onMapClick(hit, sx, sy, isDouble, eng) {
      const hitM = hitTestGlobalMarker(sx, sy, eng);
      if (hitM) {
        const emptyMsg = document.getElementById('emptyFeatureMsg');
        const detailsEl = document.getElementById('featureDetails');
        emptyMsg.classList.add('hidden');
        detailsEl.classList.remove('hidden');
        detailsEl.innerHTML = `
          <div class="feature-header">
            <div>
              <div class="feature-title">${escapeHtml(hitM.icone)} ${escapeHtml(hitM.nome)}</div>
              <div class="feature-orig">${escapeHtml(hitM.categoria)}</div>
            </div>
          </div>
          <p class="helper-text">${escapeHtml(hitM.resumo)}</p>
        `;
        return;
      }

      if (!hit) {
        if (uiState.submode === 'explore') {
          eng.selectedFeature = null;
          renderFeatureCard(null);
          renderCountryDossier(eng.currentMapKey, null);
          eng.requestRender();
        }
        return;
      }

      if (uiState.submode === 'classroom') {
        if (uiState.activeBrush === 'reveal') {
          if (uiState.revealedSet.has(hit.uid)) uiState.revealedSet.delete(hit.uid);
          else uiState.revealedSet.add(hit.uid);
        } else if (uiState.activeBrush === 'erase') {
          delete uiState.paintedMap[hit.uid]; renderLegend();
        } else {
          if (uiState.paintedMap[hit.uid] === uiState.activeBrush) delete uiState.paintedMap[hit.uid];
          else uiState.paintedMap[hit.uid] = uiState.activeBrush;
          renderLegend();
        }
        eng.callbacks.onPointerMove(sx, sy, hit, eng);
        eng.requestRender();
        return;
      }

      if (isDouble && hit.drillTarget && hit.drillTarget !== eng.currentMapKey) {
        eng.openMap(hit.drillTarget, true);
        return;
      }

      eng.selectedFeature = hit;
      renderFeatureCard(hit);
      renderCountryDossier(eng.currentMapKey, hit);
      eng.requestRender();
    },

    onMapLoaded(mapKey, eng) {
      uiState.revealedSet.clear();
      mapSelect.value = mapKey;
      document.getElementById('worldViewBlock').classList.toggle('hidden', mapKey !== 'mapa_mundo');
      const meta = ALL_MAPS[mapKey];
      document.getElementById('geopoliticsBlock').classList.toggle('hidden', !(meta.isGlobal || meta.isRegional));
      document.getElementById('globalLayersBlock').classList.toggle('hidden', !(meta.isGlobal || meta.isRegional));
      syncGlobeButtons();
      updateBackButton();
      renderBookmarksBar(mapKey);
      updateColorSchemeButtons(mapKey);
      document.querySelectorAll('.country-chip').forEach(c => c.classList.toggle('active', c.dataset.mapkey === mapKey));
      renderCountryDossier(mapKey, null);
      renderFeatureCard(null);
      renderLegend();
    },

    onThemeChange() {
      renderLegend();
    }
  });

  // ==================== COUNTRY DOSSIER RENDERER ====================
  function renderCountryDossier(mapKey, selectedFeat) {
    const box = document.getElementById('countryDossierBox');
    const dossiers = window.PAISES_DETALHADOS || {};
    let info = dossiers[mapKey] || null;
    if (!info && selectedFeat && selectedFeat.drillTarget && dossiers[selectedFeat.drillTarget]) {
      info = dossiers[selectedFeat.drillTarget];
    }

    if (!info) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    box.classList.remove('hidden');
    const isInsideCountry = Boolean(dossiers[mapKey]);
    const targetMapKey = (selectedFeat && selectedFeat.drillTarget) || mapKey;

    box.innerHTML = `
      <div class="dossier-top">
        <div>
          <h3>📘 Dossiê: ${escapeHtml(info.nome)}</h3>
          <span class="dossier-sub">${escapeHtml(info.nomeOficial)}</span>
        </div>
        <span class="iso-pill">${escapeHtml(info.iso3[0])}</span>
      </div>

      <div class="meta-grid" style="margin-bottom:2px;">
        <div class="meta-item"><span>Capital Nacional</span><strong>${escapeHtml(info.capital)}</strong></div>
        <div class="meta-item"><span>População</span><strong>${escapeHtml(info.populacao)}</strong></div>
        <div class="meta-item"><span>Área Territorial</span><strong>${escapeHtml(info.area)}</strong></div>
        <div class="meta-item"><span>Moeda & Idioma</span><strong>${escapeHtml(info.moeda)}</strong></div>
      </div>

      <div class="dossier-section">
        <strong>Governo & Divisão:</strong> ${escapeHtml(info.governo)} • <em>${escapeHtml(info.tipoDivisao)}</em><br/>
        <strong>Idioma(s):</strong> ${escapeHtml(info.idioma)}<br/>
        <strong>Blocos:</strong> ${escapeHtml(info.blocos)}
      </div>

      <div class="dossier-section">
        <strong>Clima e Relevo:</strong> ${escapeHtml(info.geografiaFisica)}
      </div>

      <div class="dossier-section">
        <strong>Economia:</strong> ${escapeHtml(info.economia)}<br/>
        <strong>💡 Curiosidade p/ Aula:</strong> ${escapeHtml(info.curiosidade)}
      </div>

      ${!isInsideCountry && targetMapKey ? `
        <button id="btnDossierDrill" class="primary-btn">🔍 Entrar nas províncias/estados de ${escapeHtml(info.nome)}</button>
      ` : ''}
      ${targetMapKey === 'mapa_brasil' ? `
        <a href="brasil.html" class="hub-cta cta-brasil" style="padding:9px 12px;font-size:0.83rem;">🌿 Abrir Laboratório IBGE & Biomas do Brasil ➔</a>
      ` : ''}
    `;

    const drillBtn = document.getElementById('btnDossierDrill');
    if (drillBtn) drillBtn.addEventListener('click', () => engine.openMap(targetMapKey, true));
  }

  function renderFeatureCard(feat) {
    const emptyMsg = document.getElementById('emptyFeatureMsg');
    const detailsEl = document.getElementById('featureDetails');
    if (!feat) {
      emptyMsg.classList.remove('hidden');
      detailsEl.classList.add('hidden');
      detailsEl.innerHTML = '';
      return;
    }
    emptyMsg.classList.add('hidden');
    detailsEl.classList.remove('hidden');

    const hemNS = feat.labelLat >= 0 ? 'Norte' : 'Sul';
    const hemEW = feat.labelLon >= 0 ? 'Oriental (L)' : 'Ocidental (O)';
    const zone = getThermalZone(feat.labelLat).replace('Zona ', '');
    const utcOff = formatUtcOffset(getSolarUtcOffset(feat.labelLon));
    const countryDossier = (window.PAISES_DETALHADOS && window.PAISES_DETALHADOS[engine.currentMapKey]) || null;
    const parentLabel = feat.continente
      ? `Continente: ${feat.continente}`
      : (countryDossier ? `${countryDossier.nome} (${countryDossier.tipoDivisao.split('(')[0].trim()})` : ALL_MAPS[engine.currentMapKey].title);

    let drillBtnHtml = '';
    if (feat.drillTarget && feat.drillTarget !== engine.currentMapKey) {
      const tm = ALL_MAPS[feat.drillTarget];
      drillBtnHtml = `<button id="btnDrillInto" class="primary-btn" style="margin-top:6px;">🔍 Explorar ${escapeHtml(tm.title)} (${escapeHtml(tm.subtitle)})</button>`;
    }

    detailsEl.innerHTML = `
      <div class="feature-header">
        <div>
          <div class="feature-title">${escapeHtml(feat.nomePt)}</div>
          <div class="feature-orig">${escapeHtml(parentLabel)}</div>
        </div>
        ${feat.code ? `<span class="iso-pill">${escapeHtml(feat.code)}</span>` : ''}
      </div>
      <div class="meta-grid">
        <div class="meta-item"><span>Língua Local</span><strong>${escapeHtml(feat.nomeLocal || feat.nomePt)}</strong></div>
        <div class="meta-item"><span>Em Inglês</span><strong>${escapeHtml(feat.nomeEn || feat.nomePt)}</strong></div>
        ${feat.capital ? `<div class="meta-item" style="grid-column: span 2;"><span>Capital / Sede</span><strong>${escapeHtml(feat.capital)}</strong></div>` : ''}
        <div class="meta-item"><span>Hemisférios</span><strong>${hemNS} / ${hemEW}</strong></div>
        <div class="meta-item"><span>Zona Térmica</span><strong>${zone}</strong></div>
        <div class="meta-item"><span>Coordenadas</span><strong>${formatCoord(feat.labelLat, 'N', 'S')}, ${formatCoord(feat.labelLon, 'L', 'O')}</strong></div>
        <div class="meta-item"><span>Fuso Solar</span><strong>${utcOff}</strong></div>
      </div>
      <div class="btn-row">
        <button id="btnFocusSelected" class="secondary-btn">🎯 Aproximar Zoom</button>
        <a href="quiz.html?map=${encodeURIComponent(feat.drillTarget || engine.currentMapKey)}" class="secondary-btn" style="text-decoration:none;text-align:center;">🎯 Jogar Quiz</a>
      </div>
      ${drillBtnHtml}
    `;

    document.getElementById('btnFocusSelected').addEventListener('click', () => engine.focusFeature(feat));
    const drillBtn = document.getElementById('btnDrillInto');
    if (drillBtn) drillBtn.addEventListener('click', () => engine.openMap(feat.drillTarget, true));
  }

  // ==================== LEGEND, BOOKMARKS & CONTROLS ====================
  function renderLegend() {
    mapLegend.innerHTML = '';
    if (uiState.submode === 'classroom') {
      const used = new Set(Object.values(uiState.paintedMap));
      const active = CLASSROOM_BRUSHES.filter(b => b.color && b.color !== 'erase' && used.has(b.id));
      if (!active.length) { mapLegend.classList.add('hidden'); return; }
      mapLegend.classList.remove('hidden');
      mapLegend.innerHTML = `<div class="legend-title">Legenda da Aula</div><div class="legend-items">${
        active.map(b => `<div class="legend-item"><span class="legend-swatch" style="background:${b.color}"></span><span>${escapeHtml(uiState.brushLabels[b.id])}</span></div>`).join('')
      }</div>`;
      return;
    }

    const meta = ALL_MAPS[engine.currentMapKey];
    if (isGeoBlockFilterActive(engine)) {
      const block = GEOPOLITICAL_BLOCKS[uiState.geoBlock];
      mapLegend.classList.remove('hidden');
      mapLegend.innerHTML = `<div class="legend-title">Bloco: ${escapeHtml(block.title)}</div><div class="legend-items">${
        block.groups.map(g => `<div class="legend-item"><span class="legend-swatch" style="background:${g.color}"></span><span>${escapeHtml(g.label)}</span></div>`).join('')
      }</div>`;
      return;
    }

    if (engine.currentMapKey === 'mapa_mundo' && uiState.colorScheme === 'continent') {
      mapLegend.classList.remove('hidden');
      const title = document.createElement('div');
      title.className = 'legend-title';
      title.textContent = 'Continentes (clique p/ focar)';
      mapLegend.appendChild(title);
      const wrap = document.createElement('div');
      wrap.className = 'legend-items';
      const pal = engine.theme === 'dark' ? CONTINENT_COLORS_DARK : CONTINENT_COLORS_LIGHT;
      const centers = {
        'América do Sul': [-58, -18, [-85, -56, -32, 14]],
        'América do Norte': [-100, 38, [-168, 7, -52, 72]],
        'Europa': [15, 50, [-25, 34, 45, 71]],
        'África': [18, 3, [-20, -36, 53, 38]],
        'Ásia': [95, 30, [26, -11, 150, 62]],
        'Oceania': [145, -22, [110, -48, 180, 10]],
        'Antártida': [0, -78, [-175, -86, 175, -58]]
      };
      Object.keys(centers).forEach(cont => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.innerHTML = `<span class="legend-swatch" style="background:${pal[cont]}"></span><span>${cont}</span>`;
        item.addEventListener('click', () => {
          const c = centers[cont];
          if (engine.isGlobeActive()) engine.flyGlobeTo(c[0], c[1], 1.35);
          else engine.fitWorldBox(engine.computeWorldBoxFromLonLat(c[2][0], c[2][1], c[2][2], c[2][3]), true);
        });
        wrap.appendChild(item);
      });
      mapLegend.appendChild(wrap);
      return;
    }

    if (uiState.colorScheme === 'drilldown' && (meta.isGlobal || meta.isRegional)) {
      mapLegend.classList.remove('hidden');
      const bCol = engine.theme === 'dark' ? '#2563eb' : '#60a5fa';
      const gCol = engine.theme === 'dark' ? '#1e293b' : '#e2e8f0';
      mapLegend.innerHTML = `
        <div class="legend-title">Subdivisões & Dossiês</div>
        <div class="legend-items">
          <div class="legend-item"><span class="legend-swatch" style="background:${bCol}"></span><span>Com províncias e dossiê (★)</span></div>
          <div class="legend-item"><span class="legend-swatch" style="background:${gCol}"></span><span>Visão geral</span></div>
        </div>`;
      return;
    }

    mapLegend.classList.add('hidden');
  }

  function updateBackButton() {
    if (engine.currentMapKey === 'mapa_mundo') { btnBackMap.classList.add('hidden'); return; }
    const backTarget = (engine.previousMapKey && ALL_MAPS[engine.previousMapKey].isRegional && !ALL_MAPS[engine.currentMapKey].isRegional)
      ? engine.previousMapKey : 'mapa_mundo';
    btnBackMap.dataset.target = backTarget;
    btnBackMap.textContent = `⬅ Voltar para ${ALL_MAPS[backTarget].title}`;
    btnBackMap.classList.remove('hidden');
  }

  function renderBookmarksBar(mapKey) {
    bookmarksBar.innerHTML = '';
    (MAP_BOOKMARKS[mapKey] || []).forEach((bm, idx) => {
      const btn = document.createElement('button');
      btn.className = 'pill-btn' + (idx === 0 ? ' active' : '');
      btn.textContent = bm.label;
      btn.addEventListener('click', () => {
        bookmarksBar.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (engine.isGlobeActive()) {
          if (bm.worldFull) engine.flyGlobeTo(engine.worldCenterLon, 0, 1.0);
          else if (bm.globeCenter) engine.flyGlobeTo(bm.globeCenter[0], bm.globeCenter[1], 1.35);
          return;
        }
        if (bm.worldFull || bm.continentalOnly) engine.fitWorldBox(engine.getDefaultWorldBox(mapKey, engine.features), true);
        else if (bm.box) engine.fitWorldBox(engine.computeWorldBoxFromLonLat(bm.box[0], bm.box[1], bm.box[2], bm.box[3]), true);
        else if (bm.regionFilter) {
          const sub = engine.features.filter(f => f.regiao === bm.regionFilter);
          if (sub.length) {
            let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            sub.forEach(f => { if (f.bbox[0] < x0) x0 = f.bbox[0]; if (f.bbox[1] < y0) y0 = f.bbox[1]; if (f.bbox[2] > x1) x1 = f.bbox[2]; if (f.bbox[3] > y1) y1 = f.bbox[3]; });
            engine.fitWorldBox([x0, y0, x1, y1], true);
          }
        } else if (bm.fitAll) {
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          engine.features.forEach(f => { if (f.bbox[0] < x0) x0 = f.bbox[0]; if (f.bbox[1] < y0) y0 = f.bbox[1]; if (f.bbox[2] > x1) x1 = f.bbox[2]; if (f.bbox[3] > y1) y1 = f.bbox[3]; });
          engine.fitWorldBox([x0, y0, x1, y1], true);
        }
      });
      bookmarksBar.appendChild(btn);
    });
  }

  function updateColorSchemeButtons(mapKey) {
    const meta = ALL_MAPS[mapKey];
    const btns = document.querySelectorAll('#colorSegmented .seg-btn');
    const hasCont = mapKey === 'mapa_mundo';
    const hasDrill = Boolean(meta.isGlobal || meta.isRegional);
    btns.forEach(btn => {
      if (btn.dataset.scheme === 'continent') btn.classList.toggle('hidden', !hasCont);
      if (btn.dataset.scheme === 'drilldown') btn.classList.toggle('hidden', !hasDrill);
    });
    if (!hasCont && uiState.colorScheme === 'continent') uiState.colorScheme = hasDrill ? 'drilldown' : 'political';
    if (!hasDrill && uiState.colorScheme === 'drilldown') uiState.colorScheme = 'political';
    btns.forEach(b => b.classList.toggle('active', b.dataset.scheme === uiState.colorScheme));
    document.getElementById('colorSchemeBlock').classList.toggle('hidden', !hasCont && !hasDrill);
  }

  function setGlobeMode(enable) {
    if (enable && engine.currentMapKey !== 'mapa_mundo') {
      engine.globeMode = true;
      engine.openMap('mapa_mundo', true);
      return;
    }
    engine.globeMode = enable;
    if (enable) {
      engine.globe.lon = engine.worldCenterLon === 0 ? -35 : engine.worldCenterLon;
      engine.globe.lat = -8;
      engine.globe.zoom = 1.0;
    } else {
      engine.fitWorldBox(engine.getDefaultWorldBox(engine.currentMapKey, engine.features), true);
    }
    syncGlobeButtons();
    engine.updateStatusTitle();
    engine.requestRender();
  }

  function syncGlobeButtons() {
    const gOn = engine.isGlobeActive();
    document.getElementById('btnGlobe').classList.toggle('active', gOn);
    document.getElementById('globeLabel').textContent = gOn ? '🗺️ Mapa Plano' : '🌍 Globo 3D';
    document.getElementById('segProjFlat').classList.toggle('active', !gOn);
    document.getElementById('segProjGlobe').classList.toggle('active', gOn);
  }

  function setWorldCenter(lonCenter) {
    engine.worldCenterLon = lonCenter;
    document.querySelectorAll('#worldCenterSegmented .seg-btn').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.center, 10) === lonCenter);
    });
    if (engine.isGlobeActive()) {
      const targetLat = lonCenter === -55 ? -14 : (lonCenter === 140 ? 22 : 18);
      engine.flyGlobeTo(lonCenter, targetLat, 1.05);
    } else if (engine.currentMapKey === 'mapa_mundo') {
      engine.fitWorldBox(engine.getDefaultWorldBox('mapa_mundo', engine.features), true);
    }
    engine.updateStatusTitle();
    engine.requestRender();
  }

  // ==================== INIT UI ====================
  MAP_CATALOG.forEach(group => {
    const og = document.createElement('optgroup');
    og.label = group.group;
    group.items.forEach(it => {
      og.appendChild(new Option(`${it.title} — ${it.subtitle}`, it.key));
    });
    mapSelect.appendChild(og);
  });
  mapSelect.addEventListener('change', () => engine.openMap(mapSelect.value, true));
  btnBackMap.addEventListener('click', () => engine.openMap(btnBackMap.dataset.target || 'mapa_mundo', false));

  const chipsWrap = document.getElementById('countryChips');
  MAP_CATALOG.slice(1).forEach(group => {
    group.items.forEach(it => {
      const chip = document.createElement('button');
      chip.className = 'country-chip';
      chip.dataset.mapkey = it.key;
      chip.textContent = it.title;
      chip.addEventListener('click', () => engine.openMap(it.key, true));
      chipsWrap.appendChild(chip);
    });
  });

  document.querySelectorAll('#worldSubMode .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      uiState.submode = btn.dataset.submode;
      document.querySelectorAll('#worldSubMode .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.getElementById('panelExplore').classList.toggle('hidden', uiState.submode !== 'explore');
      document.getElementById('panelClassroom').classList.toggle('hidden', uiState.submode !== 'classroom');
      renderLegend();
      engine.requestRender();
    });
  });

  document.getElementById('btnGlobe').addEventListener('click', () => setGlobeMode(!engine.isGlobeActive()));
  document.getElementById('segProjFlat').addEventListener('click', () => setGlobeMode(false));
  document.getElementById('segProjGlobe').addEventListener('click', () => setGlobeMode(true));
  document.getElementById('segSouthUp').addEventListener('click', () => engine.toggleSouthUp());

  document.querySelectorAll('#worldCenterSegmented .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => setWorldCenter(parseInt(btn.dataset.center, 10)));
  });

  const geoBlockSelect = document.getElementById('geoBlockSelect');
  const geoBlockInfo = document.getElementById('geoBlockInfo');
  const geoTimelineBox = document.getElementById('geoTimelineBox');
  const timelineSlider = document.getElementById('timelineSlider');
  const timelineYearBadge = document.getElementById('timelineYearBadge');
  const timelineMilestoneText = document.getElementById('timelineMilestoneText');
  const btnPlayTimeline = document.getElementById('btnPlayTimeline');

  function stopTimelineAnim() {
    if (uiState.timelineTimer) {
      clearInterval(uiState.timelineTimer);
      uiState.timelineTimer = null;
    }
    btnPlayTimeline.textContent = '▶ Evolução';
  }

  function updateTimelineMilestoneUI() {
    const tl = window.BLOCOS_TIMELINE && window.BLOCOS_TIMELINE[uiState.geoBlock];
    if (!tl) return;
    timelineYearBadge.textContent = String(uiState.timelineYear);
    timelineSlider.value = String(uiState.timelineYear);
    const msYears = Object.keys(tl.milestones).map(Number).sort((a, b) => a - b);
    let activeText = tl.milestones[msYears[0]];
    msYears.forEach(y => { if (uiState.timelineYear >= y) activeText = tl.milestones[y]; });
    timelineMilestoneText.textContent = activeText;
  }

  geoBlockSelect.addEventListener('change', () => {
    stopTimelineAnim();
    uiState.geoBlock = geoBlockSelect.value;
    const tl = window.BLOCOS_TIMELINE && window.BLOCOS_TIMELINE[uiState.geoBlock];
    if (uiState.geoBlock === 'none') {
      geoBlockInfo.classList.add('hidden');
      geoTimelineBox.classList.add('hidden');
    } else {
      const b = GEOPOLITICAL_BLOCKS[uiState.geoBlock];
      geoBlockInfo.classList.remove('hidden');
      geoBlockInfo.innerHTML = `<strong>${escapeHtml(b.title)}:</strong> ${escapeHtml(b.summary)}`;
      if (tl) {
        geoTimelineBox.classList.remove('hidden');
        timelineSlider.min = String(tl.minYear);
        timelineSlider.max = String(tl.maxYear);
        uiState.timelineYear = tl.maxYear;
        updateTimelineMilestoneUI();
      } else {
        geoTimelineBox.classList.add('hidden');
      }
    }
    renderLegend();
    engine.requestRender();
  });

  timelineSlider.addEventListener('input', () => {
    stopTimelineAnim();
    uiState.timelineYear = parseInt(timelineSlider.value, 10);
    updateTimelineMilestoneUI();
    engine.requestRender();
  });

  btnPlayTimeline.addEventListener('click', () => {
    const tl = window.BLOCOS_TIMELINE && window.BLOCOS_TIMELINE[uiState.geoBlock];
    if (!tl) return;
    if (uiState.timelineTimer) { stopTimelineAnim(); return; }
    let stepIdx = 0;
    uiState.timelineYear = tl.steps[0];
    updateTimelineMilestoneUI();
    engine.requestRender();
    btnPlayTimeline.textContent = '⏸ Pausar';
    uiState.timelineTimer = setInterval(() => {
      stepIdx += 1;
      if (stepIdx >= tl.steps.length) {
        stopTimelineAnim();
        return;
      }
      uiState.timelineYear = tl.steps[stepIdx];
      updateTimelineMilestoneUI();
      engine.requestRender();
    }, 1350);
  });

  document.getElementById('chkTectonic').addEventListener('change', e => {
    uiState.showTectonic = e.target.checked;
    engine.requestRender();
  });
  document.getElementById('chkHotspots').addEventListener('change', e => {
    uiState.showHotspots = e.target.checked;
    engine.requestRender();
  });

  document.querySelectorAll('#langSegmented .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      uiState.labelLang = btn.dataset.lang;
      document.querySelectorAll('#langSegmented .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      engine.requestRender();
    });
  });

  document.querySelectorAll('#colorSegmented .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      uiState.colorScheme = btn.dataset.scheme;
      if (uiState.geoBlock !== 'none') {
        uiState.geoBlock = 'none';
        geoBlockSelect.value = 'none';
        geoBlockInfo.classList.add('hidden');
      }
      document.querySelectorAll('#colorSegmented .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderLegend();
      engine.requestRender();
    });
  });

  // Search box
  const searchInput = document.getElementById('searchInput');
  const btnClearSearch = document.getElementById('btnClearSearch');
  const searchResults = document.getElementById('searchResults');
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  searchInput.addEventListener('input', () => {
    const q = norm(searchInput.value.trim());
    btnClearSearch.classList.toggle('hidden', !q);
    if (!q) { searchResults.classList.add('hidden'); return; }
    const matches = engine.features.filter(f =>
      norm(f.nomePt).includes(q) || norm(f.nomeLocal).includes(q) || norm(f.nomeEn).includes(q) || norm(f.code).includes(q) || norm(f.capital).includes(q)
    ).slice(0, 12);
    searchResults.classList.remove('hidden');
    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-item"><span>Nenhum resultado neste mapa</span></div>`;
      return;
    }
    searchResults.innerHTML = '';
    matches.forEach(f => {
      const div = document.createElement('div');
      div.className = 'search-item';
      div.innerHTML = `<span><strong>${escapeHtml(f.nomePt)}</strong>${f.drillTarget ? ' ★' : ''}</span><small>${escapeHtml(f.capital || f.continente || f.code || '')}</small>`;
      div.addEventListener('click', () => {
        engine.selectedFeature = f;
        renderFeatureCard(f);
        renderCountryDossier(engine.currentMapKey, f);
        engine.focusFeature(f, 2.2);
        searchResults.classList.add('hidden');
      });
      searchResults.appendChild(div);
    });
  });
  btnClearSearch.addEventListener('click', () => { searchInput.value = ''; btnClearSearch.classList.add('hidden'); searchResults.classList.add('hidden'); });

  // Classroom controls
  document.querySelectorAll('#muteModeCards .radio-card').forEach(card => {
    const radio = card.querySelector('input');
    radio.addEventListener('change', () => {
      uiState.muteMode = radio.value;
      document.querySelectorAll('#muteModeCards .radio-card').forEach(c => c.classList.toggle('active', c === card));
      engine.requestRender();
    });
  });
  document.getElementById('btnHideRevealed').addEventListener('click', () => { uiState.revealedSet.clear(); engine.requestRender(); });
  document.getElementById('btnRevealAll').addEventListener('click', () => { engine.features.forEach(f => uiState.revealedSet.add(f.uid)); engine.requestRender(); });

  const palWrap = document.getElementById('paintPalette');
  CLASSROOM_BRUSHES.forEach(brush => {
    const row = document.createElement('div');
    row.className = 'paint-row';
    const sw = document.createElement('button');
    sw.className = 'paint-swatch-btn' + (uiState.activeBrush === brush.id ? ' selected' : '');
    sw.style.background = (brush.color && brush.color !== 'erase') ? brush.color : 'var(--bg-subtle)';
    if (!brush.color || brush.color === 'erase') sw.style.border = '1px solid var(--border-strong)';
    sw.textContent = (!brush.color || brush.color === 'erase') ? brush.icon : '';
    sw.addEventListener('click', () => {
      uiState.activeBrush = brush.id;
      palWrap.querySelectorAll('.paint-swatch-btn').forEach(b => b.classList.toggle('selected', b === sw));
    });
    row.appendChild(sw);

    if (brush.color && brush.color !== 'erase') {
      const inp = document.createElement('input');
      inp.type = 'text'; inp.className = 'paint-label-input'; inp.value = uiState.brushLabels[brush.id];
      inp.addEventListener('input', () => { uiState.brushLabels[brush.id] = inp.value; renderLegend(); });
      inp.addEventListener('focus', () => sw.click());
      row.appendChild(inp);
    } else {
      const sp = document.createElement('span');
      sp.className = 'helper-text'; sp.style.cursor = 'pointer'; sp.textContent = brush.defaultLabel;
      sp.addEventListener('click', () => sw.click());
      row.appendChild(sp);
    }
    palWrap.appendChild(row);
  });
  document.getElementById('btnClearPaint').addEventListener('click', () => { uiState.paintedMap = {}; renderLegend(); engine.requestRender(); });

  // Parse URL params for deep links from index.html
  const params = new URLSearchParams(window.location.search);
  const startMap = params.get('map') && ALL_MAPS[params.get('map')] ? params.get('map') : 'mapa_mundo';
  if (params.get('globe') === '1') engine.globeMode = true;
  if (params.get('south') === '1') engine.toggleSouthUp();
  if (params.get('center')) {
    const c = parseInt(params.get('center'), 10);
    if (!Number.isNaN(c)) {
      engine.worldCenterLon = c;
      document.querySelectorAll('#worldCenterSegmented .seg-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.center, 10) === c));
    }
  }
  engine.openMap(startMap, false);
})();
