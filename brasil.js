// Controlador Dedicado: Brasil em Foco (IBGE 17 Indicadores, Biomas em Gradiente, Terras Indígenas, Correlação X×Y & Regiões)
(function () {
  'use strict';

  const {
    MAP_BOOKMARKS, projectPoint, pointInRing, haversineKm, getThermalZone, formatCoord, escapeHtml, createMapEngine
  } = window.GeoCore;

  const BRAZIL_REGION_LIGHT = { 'Norte': '#6ee7b7', 'Nordeste': '#fdba74', 'Centro-Oeste': '#fde047', 'Sudeste': '#93c5fd', 'Sul': '#c4b5fd' };
  const BRAZIL_REGION_DARK  = { 'Norte': '#059669', 'Nordeste': '#ea580c', 'Centro-Oeste': '#ca8a04', 'Sudeste': '#2563eb', 'Sul': '#7c3aed' };
  const TWO_PI = Math.PI * 2;

  const brState = {
    subview: 'biomes', // 'biomes' | 'climates' | 'choropleth' | 'correlation' | 'compare' | 'regions'
    selectedBiome: 'all',
    selectedClimate: 'Equatorial Úmido',
    airMassSeason: 'verao', // 'verao' | 'inverno' | 'none'
    showRivers: false,
    hoveredHydro: null,
    hoveredRiver: null,
    preparedRivers: null,
    showCities: false,
    cityColorMode: 'altitude', // 'altitude' | 'urban'
    cityUfFilter: 'ALL',
    cityRankMode: 'high', // 'high' | 'capitals'
    preparedCities: null,
    hoveredCity: null,
    selectedCity: null,
    showCapitalsOverlay: false,
    cmpUfA: 'SP',
    cmpUfB: 'MA',
    indicatorId: 'desmat_2024_ha',
    corrX: 'renda_domiciliar_pc',
    corrY: 'idhm',
    gradientMap: true,
    showIndigenousLands: true,
    showValuesOnMap: true,
    highlightMatopiba: false,
    regionLabelMode: 'name', // 'name' | 'capital' | 'uf' | 'reveal'
    revealedSet: new Set(),
    hoveredTI: null,
    selectedTI: null,
    preparedTIs: null,
    hatchPatternLight: null,
    hatchPatternDark: null,
    scatterDots: [],
    gradCacheKey: '',
    gradCanvas: null,
    gradWorldBox: null
  };

  const bookmarksBar = document.getElementById('viewBookmarks');
  const mapLegend = document.getElementById('mapLegend');
  const tooltipEl = document.getElementById('mapTooltip');

  // ==================== COLOR & GRADIENT HELPERS ====================
  function getIbgeIndicator(id) {
    const list = window.BRASIL_INDICADORES || [];
    return list.find(x => x.id === id) || list[0];
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lerpColor(hexA, hexB, t) {
    const a = hexToRgb(hexA), b = hexToRgb(hexB);
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
  }

  function samplePaletteRgb(palette, t) {
    const c = Math.max(0, Math.min(1, t));
    const sc = c * (palette.length - 1);
    const idx = Math.min(palette.length - 2, Math.floor(sc));
    const fr = sc - idx;
    const a = hexToRgb(palette[idx]), b = hexToRgb(palette[idx + 1]);
    return [Math.round(a[0] + (b[0] - a[0]) * fr), Math.round(a[1] + (b[1] - a[1]) * fr), Math.round(a[2] + (b[2] - a[2]) * fr)];
  }

  function samplePalette(palette, t) {
    const rgb = samplePaletteRgb(palette, t);
    return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  }

  function getBivariateRgb(tx, ty) {
    const cx = Math.max(0, Math.min(1, tx)), cy = Math.max(0, Math.min(1, ty));
    const c00 = [100, 116, 139], c10 = [234, 88, 12], c01 = [22, 163, 74], c11 = [124, 58, 237];
    return [
      Math.round((1 - cx) * (1 - cy) * c00[0] + cx * (1 - cy) * c10[0] + (1 - cx) * cy * c01[0] + cx * cy * c11[0]),
      Math.round((1 - cx) * (1 - cy) * c00[1] + cx * (1 - cy) * c10[1] + (1 - cx) * cy * c01[1] + cx * cy * c11[1]),
      Math.round((1 - cx) * (1 - cy) * c00[2] + cx * (1 - cy) * c10[2] + (1 - cx) * cy * c01[2] + cx * cy * c11[2])
    ];
  }

  function getIndicatorStats(indId) {
    const ufs = window.BRASIL_UF_DATA || {};
    const vals = Object.keys(ufs).map(k => ufs[k][indId]).filter(v => typeof v === 'number');
    const min = Math.min(...vals), max = Math.max(...vals);
    const mean = vals.reduce((s, v) => s + v, 0) / (vals.length || 1);
    const sorted = vals.slice().sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] || mean;
    return { min, max, mean, median };
  }

  function getNormalizedVal(indId, val, stats) {
    const rawT = (stats.max > stats.min) ? (val - stats.min) / (stats.max - stats.min) : 0;
    const skewIds = ['desmat_2024_ha', 'pressao_desmat_km2', 'populacao_2022', 'densidade_hab_km2', 'area_km2', 'pop_indigena_2022', 'area_ti_pct', 'pib_per_capita'];
    return skewIds.includes(indId) ? Math.pow(Math.max(0, rawT), 0.5) : Math.max(0, Math.min(1, rawT));
  }

  function ensureBrazilGradientSurface(eng) {
    const key = [eng.theme, brState.subview, brState.selectedBiome, brState.indicatorId, brState.corrX, brState.corrY].join('|');
    if (brState.gradCanvas && brState.gradCacheKey === key) return brState.gradCanvas;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    eng.features.forEach(f => {
      if (f.bbox[0] < minX) minX = f.bbox[0]; if (f.bbox[1] < minY) minY = f.bbox[1];
      if (f.bbox[2] > maxX) maxX = f.bbox[2]; if (f.bbox[3] > maxY) maxY = f.bbox[3];
    });
    const padX = (maxX - minX) * 0.03, padY = (maxY - minY) * 0.03;
    minX -= padX; maxX += padX; minY -= padY; maxY += padY;
    brState.gradWorldBox = [minX, minY, maxX, maxY];

    const GW = 210, GH = 210;
    const off = brState.gradCanvas || document.createElement('canvas');
    off.width = GW; off.height = GH;
    const octx = off.getContext('2d');
    const img = octx.createImageData(GW, GH);
    const data = img.data;

    const isDark = eng.theme === 'dark';
    const ufs = window.BRASIL_UF_DATA || {};
    const bMeta = window.BRASIL_BIOMAS_META || {};

    let modeType = 'rgb';
    const samples = [];
    let ind = null, stats = null, statsX = null, statsY = null;

    if (brState.subview === 'climates') {
      modeType = 'rgb';
      const cMeta = window.BRASIL_CLIMAS_META || {};
      (window.BRASIL_CLIMAS_ANCHORS || []).forEach(a => {
        const [wx, wy] = projectPoint(a[0], a[1], eng.projection);
        const cm = cMeta[a[2]];
        const rgb = hexToRgb(cm ? (isDark ? cm.darkColor : cm.color) : '#0284c7');
        samples.push([wx, wy, rgb[0], rgb[1], rgb[2]]);
      });
    } else if (brState.subview === 'biomes' && brState.selectedBiome === 'all') {
      modeType = 'rgb';
      (window.BRASIL_BIOMAS_ANCHORS || []).forEach(a => {
        const [wx, wy] = projectPoint(a[0], a[1], eng.projection);
        const bm = bMeta[a[2]];
        const rgb = hexToRgb(bm ? (isDark ? bm.darkColor : bm.color) : '#16a34a');
        samples.push([wx, wy, rgb[0], rgb[1], rgb[2]]);
      });
    } else if (brState.subview === 'biomes') {
      modeType = 'scalar';
      const bName = brState.selectedBiome;
      eng.features.forEach(f => {
        const row = ufs[f.code];
        if (row) samples.push([f.labelPt[0], f.labelPt[1], ((row.biomas && row.biomas[bName]) || 0) / 100]);
      });
      (window.BRASIL_BIOMAS_ANCHORS || []).forEach(a => {
        const [wx, wy] = projectPoint(a[0], a[1], eng.projection);
        samples.push([wx, wy, a[2] === bName ? 1.0 : 0.0]);
      });
    } else if (brState.subview === 'choropleth') {
      modeType = 'scalar';
      ind = getIbgeIndicator(brState.indicatorId);
      stats = getIndicatorStats(ind.id);
      eng.features.forEach(f => {
        const row = ufs[f.code];
        if (row) samples.push([f.labelPt[0], f.labelPt[1], getNormalizedVal(ind.id, row[ind.id] || 0, stats)]);
      });
    } else {
      modeType = 'bivariate';
      statsX = getIndicatorStats(brState.corrX);
      statsY = getIndicatorStats(brState.corrY);
      eng.features.forEach(f => {
        const row = ufs[f.code];
        if (row) {
          samples.push([
            f.labelPt[0], f.labelPt[1],
            getNormalizedVal(brState.corrX, row[brState.corrX] || 0, statsX),
            getNormalizedVal(brState.corrY, row[brState.corrY] || 0, statsY)
          ]);
        }
      });
    }

    const spanX = maxX - minX, spanY = maxY - minY, eps = 0.00018;
    const bSingleHex = (bMeta[brState.selectedBiome] && bMeta[brState.selectedBiome].color) || '#16a34a';
    const singlePalette = [isDark ? '#1e293b' : '#fefce8', bSingleHex];
    const nS = samples.length;

    let ptr = 0;
    for (let py = 0; py < GH; py++) {
      const wy = minY + ((py + 0.5) / GH) * spanY;
      for (let px = 0; px < GW; px++) {
        const wx = minX + ((px + 0.5) / GW) * spanX;
        let wSum = 0, a0 = 0, a1 = 0, a2 = 0;
        for (let s = 0; s < nS; s++) {
          const sp = samples[s];
          const dx = wx - sp[0], dy = wy - sp[1];
          const d2 = dx * dx + dy * dy + eps;
          const w = 1 / (d2 * d2);
          wSum += w;
          a0 += sp[2] * w;
          if (modeType !== 'scalar') a1 += sp[3] * w;
          if (modeType === 'rgb') a2 += sp[4] * w;
        }
        let r, g, b;
        if (modeType === 'rgb') { r = Math.round(a0 / wSum); g = Math.round(a1 / wSum); b = Math.round(a2 / wSum); }
        else if (modeType === 'scalar') {
          const pal = brState.subview === 'choropleth' ? ind.palette : singlePalette;
          [r, g, b] = samplePaletteRgb(pal, a0 / wSum);
        } else {
          [r, g, b] = getBivariateRgb(a0 / wSum, a1 / wSum);
        }
        data[ptr++] = r; data[ptr++] = g; data[ptr++] = b; data[ptr++] = 255;
      }
    }

    octx.putImageData(img, 0, 0);
    brState.gradCanvas = off;
    brState.gradCacheKey = key;
    return off;
  }

  // ==================== TERRAS INDÍGENAS ====================
  function smoothClosedRingChaikin(pts, passes = 2) {
    let cur = pts.slice();
    for (let p = 0; p < passes; p++) {
      const next = [];
      for (let i = 0; i < cur.length; i++) {
        const a = cur[i], b = cur[(i + 1) % cur.length];
        next.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
        next.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
      }
      cur = next;
    }
    if (cur.length > 0) cur.push([cur[0][0], cur[0][1]]);
    return cur;
  }

  function ensurePreparedTIs() {
    if (brState.preparedTIs) return brState.preparedTIs;
    brState.preparedTIs = (window.BRASIL_TERRAS_INDIGENAS || []).map(ti => {
      const smooth = smoothClosedRingChaikin(ti.poly, 2);
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, sx = 0, sy = 0;
      const projRing = smooth.map(pt => {
        const p = projectPoint(pt[0], pt[1], 'mercator');
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
        sx += p[0]; sy += p[1];
        return p;
      });
      const n = projRing.length || 1;
      return { ...ti, projRing, bbox: [minX, minY, maxX, maxY], centerPt: [sx / n, sy / n] };
    });
    return brState.preparedTIs;
  }

  function getHatchPattern(ctx, isDark) {
    const key = isDark ? 'hatchPatternDark' : 'hatchPatternLight';
    if (brState[key]) return brState[key];
    const pCan = document.createElement('canvas');
    pCan.width = 10; pCan.height = 10;
    const pCtx = pCan.getContext('2d');
    pCtx.fillStyle = isDark ? 'rgba(16,185,129,0.22)' : 'rgba(5,150,105,0.18)';
    pCtx.fillRect(0, 0, 10, 10);
    pCtx.strokeStyle = isDark ? 'rgba(52,211,153,0.72)' : 'rgba(4,120,87,0.65)';
    pCtx.lineWidth = 1.6;
    pCtx.beginPath(); pCtx.moveTo(-2, 10); pCtx.lineTo(10, -2); pCtx.moveTo(0, 12); pCtx.lineTo(12, 0); pCtx.stroke();
    brState[key] = ctx.createPattern(pCan, 'repeat');
    return brState[key];
  }

  function hitTestTI(sx, sy, eng) {
    if (!brState.showIndigenousLands) return null;
    const list = ensurePreparedTIs();
    const [wx, wy] = eng.screenToWorld(sx, sy);
    for (let i = list.length - 1; i >= 0; i--) {
      const ti = list[i], b = ti.bbox;
      if (wx >= b[0] && wx <= b[2] && wy >= b[1] && wy <= b[3] && pointInRing(wx, wy, ti.projRing)) return ti;
    }
    let best = null, bestD2 = 81;
    for (let j = 0; j < list.length; j++) {
      const ti = list[j];
      const [cx, cy] = eng.worldToScreen(ti.centerPt[0], ti.centerPt[1]);
      const d2 = (sx - cx) ** 2 + (sy - cy) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = ti; }
    }
    return best;
  }

  // Smooth Catmull-Rom + organic river meander subdivision (cached in projected world space, ~0 KB overhead!)
  function ensurePreparedRivers(eng) {
    if (brState.preparedRivers) return brState.preparedRivers;
    const raw = window.BRASIL_RIOS || [];
    brState.preparedRivers = raw.map((rio, rIdx) => {
      const wPts = rio.pts.map(p => projectPoint(p[0], p[1], eng.projection));
      const n = wPts.length;
      if (n < 2) return { ...rio, smoothWorld: wPts };
      const smooth = [];
      const stepsPerSeg = 10;
      const meanderAmp = (rio.meander || 0.10);
      let phase = (rIdx * 1.73) % TWO_PI;

      for (let i = 0; i < n - 1; i++) {
        const p0 = wPts[Math.max(0, i - 1)];
        const p1 = wPts[i];
        const p2 = wPts[i + 1];
        const p3 = wPts[Math.min(n - 1, i + 2)];
        const segDx = p2[0] - p1[0], segDy = p2[1] - p1[1];
        const segLen = Math.hypot(segDx, segDy) || 1e-6;
        const nx = -segDy / segLen, ny = segDx / segLen;

        const maxS = (i === n - 2) ? stepsPerSeg : stepsPerSeg - 1;
        for (let s = 0; s <= maxS; s++) {
          const t = s / stepsPerSeg;
          const t2 = t * t, t3 = t2 * t;
          // Centripetal/standard Catmull-Rom spline
          let x = 0.5 * (
            (2 * p1[0]) +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
          );
          let y = 0.5 * (
            (2 * p1[1]) +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
          );
          // Fade subtle organic river meander to 0 at endpoints/confluences so tributaries join cleanly!
          const globalProg = (i + t) / (n - 1);
          const endEnvelope = Math.sin(Math.PI * Math.min(1, Math.max(0, globalProg)));
          const localWave = Math.sin(phase + (i + t) * 4.4) * 0.65 + Math.sin(phase * 1.7 + (i + t) * 8.9) * 0.35;
          const offset = segLen * meanderAmp * localWave * endEnvelope;
          x += nx * offset;
          y += ny * offset;
          smooth.push([x, y, globalProg]);
        }
      }
      return { ...rio, smoothWorld: smooth };
    });
    return brState.preparedRivers;
  }

  function hitTestRiver(sx, sy, eng) {
    if (!brState.showRivers) return null;
    const rivers = ensurePreparedRivers(eng);
    let best = null, bestD2 = 64; // 8px tolerance
    for (let r = 0; r < rivers.length; r++) {
      const pts = rivers[r].smoothWorld;
      for (let i = 0; i < pts.length; i += 2) {
        const [rx, ry] = eng.worldToScreen(pts[i][0], pts[i][1]);
        const d2 = (sx - rx) ** 2 + (sy - ry) ** 2;
        if (d2 < bestD2) { bestD2 = d2; best = rivers[r]; }
      }
    }
    return best;
  }

  // ==================== 5.565 CIDADES & ALTITUDE (IBGE) ====================
  const ALTITUDE_BANDS = [
    { max: 100,  label: '0 – 100 m (Litoral / Planícies)',    light: '#16a34a', dark: '#22c55e' },
    { max: 300,  label: '100 – 300 m (Depressões / Baixadas)', light: '#65a30d', dark: '#a3e635' },
    { max: 600,  label: '300 – 600 m (Planaltos Médios)',      light: '#d97706', dark: '#fbbf24' },
    { max: 900,  label: '600 – 900 m (Planaltos Altos)',       light: '#ea580c', dark: '#fb923c' },
    { max: 9999, label: 'Acima de 900 m (Serras e Chapadas)',  light: '#b91c1c', dark: '#f87171' }
  ];

  function getAltBandIndex(alt) {
    if (alt < 100) return 0;
    if (alt < 300) return 1;
    if (alt < 600) return 2;
    if (alt < 900) return 3;
    return 4;
  }

  function describeReliefByAlt(alt) {
    if (alt < 100) return 'Planície Costeira ou Fluvial (< 100 m)';
    if (alt < 300) return 'Depressão Relativa / Baixo Planalto (100–300 m)';
    if (alt < 600) return 'Planalto Médio Brasileiro (300–600 m)';
    if (alt < 900) return 'Planalto Cristalino / Sedimentar Alto (600–900 m)';
    return 'Domínio Serrano / Chapada de Altitude (> 900 m)';
  }

  function isCitiesVisible() {
    return brState.showCities || brState.subview === 'cities';
  }

  function ensurePreparedCities(eng) {
    if (brState.preparedCities) return brState.preparedCities;
    const db = window.BRASIL_CIDADES_DB;
    if (!db || !db.cidades) return [];
    const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const byUfCapital = {};
    let brasilia = null;

    const list = db.cidades.map(row => {
      const [ibge, uf, nome, lon, lat, alt, mesoIdx, microIdx, isCap] = row;
      const [wx, wy] = projectPoint(lon, lat, eng.projection);
      const obj = {
        ibge, uf, nome, normNome: norm(nome),
        lon, lat, alt,
        altBand: getAltBandIndex(alt),
        meso: db.mesos[mesoIdx] || '',
        micro: db.micros[microIdx] || '',
        isCapital: isCap === 1,
        wx, wy
      };
      if (obj.isCapital) byUfCapital[uf] = obj;
      if (ibge === '5300108') brasilia = obj;
      return obj;
    });

    brState.preparedCities = list;
    brState.cityCapitalsByUf = byUfCapital;
    brState.cityBrasilia = brasilia;
    return list;
  }

  function hitTestCity(sx, sy, eng) {
    if (!isCitiesVisible()) return null;
    const list = ensurePreparedCities(eng);
    if (!list.length) return null;
    const [wx, wy] = eng.screenToWorld(sx, sy);
    const tolWorld = 10 / eng.camera.scale;
    const ufFilt = brState.cityUfFilter;
    let best = null, bestScore = 81;

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (ufFilt !== 'ALL' && c.uf !== ufFilt) continue;
      if (Math.abs(c.wx - wx) > tolWorld || Math.abs(c.wy - wy) > tolWorld) continue;
      const [cx, cy] = eng.worldToScreen(c.wx, c.wy);
      let d2 = (sx - cx) ** 2 + (sy - cy) ** 2;
      if (c.isCapital) d2 *= 0.55;
      if (d2 < bestScore) {
        bestScore = d2;
        best = c;
      }
    }
    return best;
  }

  // ==================== CREATE ENGINE ====================
  const engine = createMapEngine({
    initialMap: 'mapa_brasil',

    getFeatureFill(feat, eng) {
      const isDark = eng.theme === 'dark';
      const ufs = window.BRASIL_UF_DATA || {};
      const row = ufs[feat.code];
      if (!row) return isDark ? '#1e293b' : '#e2e8f0';

      if (brState.subview === 'compare') {
        if (feat.code === brState.cmpUfA) return '#2563eb';
        if (feat.code === brState.cmpUfB) return '#ea580c';
        return isDark ? '#1e293b' : '#e2e8f0';
      }
      if (brState.subview === 'climates') {
        const cMeta = window.BRASIL_CLIMAS_META || {};
        const anchors = window.BRASIL_CLIMAS_ANCHORS || [];
        let bestCl = 'Tropical Típico', bestD2 = Infinity;
        anchors.forEach(a => {
          const d2 = (feat.labelLon - a[0]) ** 2 + (feat.labelLat - a[1]) ** 2;
          if (d2 < bestD2) { bestD2 = d2; bestCl = a[2]; }
        });
        const cm = cMeta[bestCl];
        return cm ? (isDark ? cm.darkColor : cm.color) : '#0284c7';
      }
      if (brState.subview === 'cities') {
        if (brState.cityUfFilter !== 'ALL' && feat.code === brState.cityUfFilter) {
          return isDark ? '#1e3a5f' : '#e0f2fe';
        }
        return isDark ? '#172336' : '#f8fafc';
      }
      if (brState.subview === 'regions') {
        const pal = isDark ? BRAZIL_REGION_DARK : BRAZIL_REGION_LIGHT;
        return pal[feat.regiao] || '#94a3b8';
      }
      if (brState.subview === 'biomes') {
        const bMeta = window.BRASIL_BIOMAS_META || {};
        if (brState.selectedBiome === 'all') {
          const bm = bMeta[row.biomaPred];
          return bm ? (isDark ? bm.darkColor : bm.color) : '#22c55e';
        }
        const pct = (row.biomas && row.biomas[brState.selectedBiome]) || 0;
        if (pct <= 0) return isDark ? '#1e293b' : '#e2e8f0';
        const bm = bMeta[brState.selectedBiome];
        return lerpColor(isDark ? '#1e293b' : '#fefce8', bm ? bm.color : '#16a34a', 0.28 + 0.72 * (pct / 100));
      }
      if (brState.subview === 'choropleth') {
        const ind = getIbgeIndicator(brState.indicatorId);
        const stats = getIndicatorStats(ind.id);
        return samplePalette(ind.palette, getNormalizedVal(ind.id, row[ind.id] || 0, stats));
      }
      const sx = getIndicatorStats(brState.corrX), sy = getIndicatorStats(brState.corrY);
      const rgb = getBivariateRgb(getNormalizedVal(brState.corrX, row[brState.corrX] || 0, sx), getNormalizedVal(brState.corrY, row[brState.corrY] || 0, sy));
      return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    },

    customDraw2DPolygons(ctx, eng, traceFeaturePath2D) {
      if (!brState.gradientMap || brState.subview === 'regions' || brState.subview === 'compare' || brState.subview === 'cities') return false;
      const offTex = ensureBrazilGradientSurface(eng);
      const gBox = brState.gradWorldBox;
      const [sL, sT] = eng.worldToScreen(gBox[0], gBox[1]);
      const [sR, sB] = eng.worldToScreen(gBox[2], gBox[3]);
      const dir = eng.southUp ? -1 : 1;

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < eng.features.length; i++) traceFeaturePath2D(eng.features[i], 0);
      ctx.clip('evenodd');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(sL, sT);
      ctx.scale(dir, dir);
      ctx.drawImage(offTex, 0, 0, Math.abs(sR - sL), Math.abs(sB - sT));
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = eng.theme === 'dark' ? 'rgba(15,23,42,0.58)' : 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 1.05;
      for (let i = 0; i < eng.features.length; i++) {
        ctx.beginPath(); traceFeaturePath2D(eng.features[i], 0); ctx.stroke();
      }
      ctx.restore();
      return true;
    },

    onAfterPolygons2D(ctx, eng, traceFeaturePath2D) {
      // 1. Terras Indígenas Demarcadas
      if (brState.showIndigenousLands) {
        const list = ensurePreparedTIs();
        const isDark = eng.theme === 'dark';
        const pat = getHatchPattern(ctx, isDark);
        const scale = eng.camera.scale * (eng.southUp ? -1 : 1);
        const cx = eng.camera.cx, cy = eng.camera.cy;
        const hw = eng.canvas.clientWidth * 0.5, hh = eng.canvas.clientHeight * 0.5;

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < eng.features.length; i++) traceFeaturePath2D(eng.features[i], 0);
        ctx.clip('evenodd');

        for (let i = 0; i < list.length; i++) {
          const ti = list[i], ring = ti.projRing;
          if (!ring.length) continue;
          const isSel = brState.selectedTI && brState.selectedTI.id === ti.id;
          const isHov = brState.hoveredTI && brState.hoveredTI.id === ti.id;
          ctx.beginPath();
          ctx.moveTo((ring[0][0] - cx) * scale + hw, (ring[0][1] - cy) * scale + hh);
          for (let j = 1; j < ring.length; j++) ctx.lineTo((ring[j][0] - cx) * scale + hw, (ring[j][1] - cy) * scale + hh);
          ctx.closePath();
          ctx.fillStyle = (isSel || isHov) ? (isDark ? 'rgba(52,211,153,0.42)' : 'rgba(16,185,129,0.36)') : pat;
          ctx.fill();
          ctx.strokeStyle = isSel ? '#f59e0b' : (isHov ? '#10b981' : (isDark ? '#34d399' : '#065f46'));
          ctx.lineWidth = (isSel || isHov) ? 2.5 : 1.35;
          ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        for (let i = 0; i < list.length; i++) {
          const ti = list[i];
          const spanPx = Math.max((ti.bbox[2] - ti.bbox[0]) * eng.camera.scale, (ti.bbox[3] - ti.bbox[1]) * eng.camera.scale);
          if (!ti.isCluster && spanPx >= 14) continue;
          if (spanPx >= 26) continue;
          const [sx, sy] = eng.worldToScreen(ti.centerPt[0], ti.centerPt[1]);
          const isSel = brState.selectedTI && brState.selectedTI.id === ti.id;
          const isHov = brState.hoveredTI && brState.hoveredTI.id === ti.id;
          const r = (isSel || isHov) ? 6.5 : 4.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r, sy); ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r, sy); ctx.closePath();
          ctx.fillStyle = isSel ? '#f59e0b' : '#059669'; ctx.fill();
          ctx.lineWidth = 1.4; ctx.strokeStyle = '#fff'; ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Fronteira MATOPIBA
      if (brState.highlightMatopiba) {
        const ufs = window.BRASIL_UF_DATA || {};
        ctx.save();
        ctx.strokeStyle = eng.theme === 'dark' ? '#fbbf24' : '#991b1b';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 4]);
        eng.features.forEach(f => {
          if (ufs[f.code] && ufs[f.code].matopiba) {
            ctx.beginPath(); traceFeaturePath2D(f, 0); ctx.stroke();
          }
        });
        ctx.restore();
      }

      // 3. Rios Principais (curvos, sinuosos e com afinamento da nascente à foz), Hidrelétricas e Aquíferos
      if (brState.showRivers && window.BRASIL_RIOS) {
        const rivers = ensurePreparedRivers(eng);
        const isDark = eng.theme === 'dark';
        const riverCore = isDark ? '#38bdf8' : '#0284c7';
        const riverGlow = isDark ? 'rgba(14, 116, 144, 0.55)' : 'rgba(224, 242, 254, 0.82)';

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < eng.features.length; i++) traceFeaturePath2D(eng.features[i], 0);
        ctx.clip('evenodd');
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        rivers.forEach(rio => {
          const pts = rio.smoothWorld;
          if (!pts || pts.length < 2) return;
          const isHov = brState.hoveredRiver && brState.hoveredRiver.nome === rio.nome;
          const scr = pts.map(p => eng.worldToScreen(p[0], p[1]));

          // Draw tapered 3-band river (headwaters thinner -> mouth wider) with soft bank halo
          const bands = 4;
          const chunk = Math.ceil((scr.length - 1) / bands);
          for (let pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass === 0 ? riverGlow : (isHov ? '#06b6d4' : riverCore);
            for (let b = 0; b < bands; b++) {
              const i0 = b * chunk;
              const i1 = Math.min(scr.length - 1, (b + 1) * chunk);
              if (i0 >= scr.length - 1) break;
              const prog = (b + 0.5) / bands; // 0 near source -> 1 near mouth
              const baseW = rio.width * (0.48 + 0.62 * prog) * (isHov ? 1.32 : 1.0);
              ctx.lineWidth = pass === 0 ? baseW + 2.0 : baseW;
              ctx.beginPath();
              ctx.moveTo(scr[i0][0], scr[i0][1]);
              for (let k = i0 + 1; k <= i1; k++) ctx.lineTo(scr[k][0], scr[k][1]);
              ctx.stroke();
            }
          }
        });
        ctx.restore();

        ctx.save();
        ctx.font = '12px "Segoe UI Emoji", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        (window.BRASIL_HIDRELETRICAS || []).forEach(h => {
          const [sx, sy] = eng.lonLatToScreen(h.lon, h.lat);
          const isHov = brState.hoveredHydro && brState.hoveredHydro.nome === h.nome;
          const isAq = h.nome.includes('Aquífero');
          ctx.beginPath();
          ctx.arc(sx, sy, isHov ? 12 : 9.5, 0, TWO_PI);
          ctx.fillStyle = isAq ? '#0891b2' : '#1d4ed8';
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          ctx.fillText(isAq ? '💧' : '⚡', sx, sy + 0.5);
        });
        ctx.restore();
      }

      // 4. Setas Curvas das Massas de Ar (Verão / Inverno) na sub-aba Climas
      if (brState.subview === 'climates' && brState.airMassSeason !== 'none' && window.BRASIL_MASSAS_DE_AR) {
        const sObj = window.BRASIL_MASSAS_DE_AR[brState.airMassSeason];
        if (sObj && sObj.setas) {
          ctx.save();
          sObj.setas.forEach(ar => {
            const [x1, y1] = eng.lonLatToScreen(ar.from[0], ar.from[1]);
            const [xc, yc] = eng.lonLatToScreen(ar.ctrl[0], ar.ctrl[1]);
            const [x2, y2] = eng.lonLatToScreen(ar.to[0], ar.to[1]);

            ctx.strokeStyle = ar.cor;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.quadraticCurveTo(xc, yc, x2, y2);
            ctx.stroke();

            const ang = Math.atan2(y2 - yc, x2 - xc);
            const ah = 10;
            ctx.fillStyle = ar.cor;
            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - ah * Math.cos(ang - 0.42), y2 - ah * Math.sin(ang - 0.42));
            ctx.lineTo(x2 - ah * Math.cos(ang + 0.42), y2 - ah * Math.sin(ang + 0.42));
            ctx.closePath();
            ctx.fill();

            ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
            const tw = ctx.measureText(ar.sigla).width;
            ctx.fillStyle = ar.cor;
            ctx.fillRect(x1 - tw * 0.5 - 6, y1 - 9, tw + 12, 18);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.4;
            ctx.strokeRect(x1 - tw * 0.5 - 6, y1 - 9, tw + 12, 18);
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ar.sigla, x1, y1);
          });
          ctx.restore();
        }
      }

      // 5. Camada dos 5.565 Municípios Brasileiros (Rede Urbana ou Hipsometria/Altitude a 60 FPS)
      if (isCitiesVisible() && window.BRASIL_CIDADES_DB) {
        const cities = ensurePreparedCities(eng);
        const isDark = eng.theme === 'dark';
        const w = eng.canvas.clientWidth, h = eng.canvas.clientHeight;
        const [p1x, p1y] = eng.screenToWorld(-16, -16);
        const [p2x, p2y] = eng.screenToWorld(w + 16, h + 16);
        const vMinX = Math.min(p1x, p2x), vMaxX = Math.max(p1x, p2x);
        const vMinY = Math.min(p1y, p2y), vMaxY = Math.max(p1y, p2y);

        const scale = eng.camera.scale;
        const dotR = scale > 4500 ? 3.3 : (scale > 2200 ? 2.6 : (scale > 1100 ? 2.0 : 1.45));
        const ufFilt = brState.cityUfFilter;
        const isAlt = brState.cityColorMode === 'altitude';

        const buckets = [[], [], [], [], []];
        const dimBucket = [];
        const visibleForLabels = [];
        const capitalsToDraw = [];

        for (let i = 0; i < cities.length; i++) {
          const c = cities[i];
          if (c.wx < vMinX || c.wx > vMaxX || c.wy < vMinY || c.wy > vMaxY) continue;
          const [sx, sy] = eng.worldToScreen(c.wx, c.wy);
          const inFilter = (ufFilt === 'ALL' || c.uf === ufFilt);
          if (c.isCapital) {
            if (inFilter) capitalsToDraw.push([c, sx, sy]);
            else dimBucket.push([sx, sy]);
            continue;
          }
          if (!inFilter) {
            dimBucket.push([sx, sy]);
            continue;
          }
          buckets[isAlt ? c.altBand : 0].push([sx, sy]);
          if (scale > 1550 || (ufFilt !== 'ALL' && scale > 1050)) {
            visibleForLabels.push([c, sx, sy]);
          }
        }

        ctx.save();
        if (dimBucket.length) {
          ctx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(100, 116, 139, 0.16)';
          ctx.beginPath();
          for (let i = 0; i < dimBucket.length; i++) {
            const pt = dimBucket[i];
            ctx.moveTo(pt[0] + 1.1, pt[1]);
            ctx.arc(pt[0], pt[1], 1.1, 0, TWO_PI);
          }
          ctx.fill();
        }

        if (isAlt) {
          for (let b = 0; b < ALTITUDE_BANDS.length; b++) {
            const pts = buckets[b];
            if (!pts.length) continue;
            ctx.fillStyle = isDark ? ALTITUDE_BANDS[b].dark : ALTITUDE_BANDS[b].light;
            ctx.globalAlpha = scale > 1400 ? 0.92 : 0.80;
            ctx.beginPath();
            for (let i = 0; i < pts.length; i++) {
              const pt = pts[i];
              ctx.moveTo(pt[0] + dotR, pt[1]);
              ctx.arc(pt[0], pt[1], dotR, 0, TWO_PI);
            }
            ctx.fill();
          }
        } else {
          const pts = buckets[0];
          if (pts.length) {
            ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.82)' : 'rgba(29, 78, 216, 0.72)';
            ctx.beginPath();
            for (let i = 0; i < pts.length; i++) {
              const pt = pts[i];
              ctx.moveTo(pt[0] + dotR, pt[1]);
              ctx.arc(pt[0], pt[1], dotR, 0, TWO_PI);
            }
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        for (let i = 0; i < capitalsToDraw.length; i++) {
          const [c, sx, sy] = capitalsToDraw[i];
          const col = isAlt ? (isDark ? ALTITUDE_BANDS[c.altBand].dark : ALTITUDE_BANDS[c.altBand].light) : (isDark ? '#fbbf24' : '#dc2626');
          ctx.beginPath();
          ctx.arc(sx, sy, dotR + 2.3, 0, TWO_PI);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
          ctx.stroke();
        }

        if (visibleForLabels.length) {
          const placed = [];
          ctx.font = scale > 3600 ? '600 10.5px "Segoe UI", system-ui, sans-serif' : '600 9.5px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          const halo = isDark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.92)';
          const fill = isDark ? '#e2e8f0' : '#0f172a';

          for (let i = 0; i < visibleForLabels.length; i++) {
            const [c, sx, sy] = visibleForLabels[i];
            if (sx < 8 || sx > w - 65 || sy < 14 || sy > h - 36) continue;
            const lbl = (isAlt && scale > 2800) ? `${c.nome} (${c.alt}m)` : c.nome;
            const tw = ctx.measureText(lbl).width;
            const box = [sx + dotR + 2, sy - 6.5, sx + dotR + 5 + tw, sy + 6.5];
            let coll = false;
            for (let j = 0; j < placed.length; j++) {
              const pb = placed[j];
              if (box[0] < pb[2] && box[2] > pb[0] && box[1] < pb[3] && box[3] > pb[1]) { coll = true; break; }
            }
            if (coll) continue;
            placed.push(box);
            ctx.strokeStyle = halo;
            ctx.lineWidth = 2.8;
            ctx.strokeText(lbl, sx + dotR + 3.5, sy);
            ctx.fillStyle = fill;
            ctx.fillText(lbl, sx + dotR + 3.5, sy);
          }
        }

        [brState.hoveredCity, brState.selectedCity].forEach((hc, idx) => {
          if (!hc) return;
          const [sx, sy] = eng.worldToScreen(hc.wx, hc.wy);
          const isSel = idx === 1;
          ctx.beginPath();
          ctx.arc(sx, sy, isSel ? 8.5 : 7, 0, TWO_PI);
          ctx.fillStyle = isSel ? 'rgba(245, 158, 11, 0.28)' : 'rgba(56, 189, 248, 0.28)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(sx, sy, isSel ? 5 : 4.2, 0, TWO_PI);
          ctx.fillStyle = isSel ? '#f59e0b' : '#0284c7';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          if (isSel) {
            const tag = `${hc.nome} (${hc.uf}) • ${hc.alt} m`;
            ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
            const tw = ctx.measureText(tag).width;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.fillRect(sx - tw * 0.5 - 7, sy - 27, tw + 14, 18);
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(sx - tw * 0.5 - 7, sy - 27, tw + 14, 18);
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(tag, sx, sy - 18);
          }
        });
        ctx.restore();
      }
    },

    shouldDrawLabel(feat, eng) {
      if (isCitiesVisible() && eng.camera.scale > 1650) return false;
      if (brState.subview === 'regions') {
        if (brState.regionLabelMode === 'reveal') return brState.revealedSet.has(feat.uid);
        return true;
      }
      if (brState.subview === 'biomes' && brState.selectedBiome !== 'all') {
        const row = (window.BRASIL_UF_DATA || {})[feat.code];
        return Boolean(row && row.biomas && row.biomas[brState.selectedBiome] > 0);
      }
      return true;
    },

    getMinLabelDim() { return 0; },

    isLabelForced(feat, eng) {
      return eng.selectedFeature === feat || (brState.subview === 'regions' && brState.regionLabelMode === 'reveal' && brState.revealedSet.has(feat.uid));
    },

    getLabelText(feat) {
      if (brState.showCapitalsOverlay) {
        return `${feat.capital || feat.nomePt} (${feat.code})`;
      }
      if (brState.subview === 'regions') {
        if (brState.regionLabelMode === 'capital') return `${feat.capital || feat.nomePt} (${feat.code})`;
        if (brState.regionLabelMode === 'uf') return feat.code;
        return feat.nomePt;
      }
      const row = (window.BRASIL_UF_DATA || {})[feat.code];
      if (!row || !brState.showValuesOnMap) return feat.code;
      if (brState.subview === 'biomes') {
        if (brState.selectedBiome !== 'all') return `${feat.code}: ${(row.biomas && row.biomas[brState.selectedBiome]) || 0}%`;
        return feat.code;
      }
      if (brState.subview === 'choropleth') {
        const ind = getIbgeIndicator(brState.indicatorId);
        return `${feat.code} • ${ind.shortFormat(row[ind.id])}`;
      }
      return feat.code;
    },

    onHoverChange() {
      if (brState.subview === 'correlation') renderScatterPlot();
    },

    onPointerMove(sx, sy, feat, eng) {
      if (isCitiesVisible()) {
        const hitC = hitTestCity(sx, sy, eng);
        if (hitC !== brState.hoveredCity) {
          brState.hoveredCity = hitC;
          eng.requestRender();
        }
        if (hitC) {
          tooltipEl.classList.remove('hidden');
          tooltipEl.innerHTML = `
            <strong>${hitC.isCapital ? '🏛️ ' : '🏙️ '}${escapeHtml(hitC.nome)}</strong> <span style="color:#38bdf8">[${escapeHtml(hitC.uf)}]</span>
            <span class="tooltip-sub">Altitude: <strong>${hitC.alt.toLocaleString('pt-BR')} m</strong> • IBGE: ${escapeHtml(hitC.ibge)}</span>
            <span class="tooltip-drill" style="color:#93c5fd">Meso: ${escapeHtml(hitC.meso)} • Micro: ${escapeHtml(hitC.micro)}</span>
          `;
          eng.positionTooltip(sx, sy);
          return;
        }
      }

      if (brState.showRivers && window.BRASIL_HIDRELETRICAS) {
        let bestH = null, bestD2 = 144;
        window.BRASIL_HIDRELETRICAS.forEach(h => {
          const [hx, hy] = eng.lonLatToScreen(h.lon, h.lat);
          const d2 = (sx - hx) ** 2 + (sy - hy) ** 2;
          if (d2 < bestD2) { bestD2 = d2; bestH = h; }
        });
        if (bestH !== brState.hoveredHydro) {
          brState.hoveredHydro = bestH;
          eng.requestRender();
        }
        if (bestH) {
          if (brState.hoveredRiver) { brState.hoveredRiver = null; eng.requestRender(); }
          tooltipEl.classList.remove('hidden');
          tooltipEl.innerHTML = `<strong>⚡ ${escapeHtml(bestH.nome)}</strong><span class="tooltip-sub" style="white-space:normal">${escapeHtml(bestH.resumo)}</span>`;
          eng.positionTooltip(sx, sy);
          return;
        }

        const hitRio = hitTestRiver(sx, sy, eng);
        if (hitRio !== brState.hoveredRiver) {
          brState.hoveredRiver = hitRio;
          eng.requestRender();
        }
        if (hitRio) {
          tooltipEl.classList.remove('hidden');
          tooltipEl.innerHTML = `<strong>💧 ${escapeHtml(hitRio.nome)}</strong><span class="tooltip-sub">${escapeHtml(hitRio.bacia)}</span>`;
          eng.positionTooltip(sx, sy);
          return;
        }
      }

      const hitTI = hitTestTI(sx, sy, eng);
      if (hitTI !== brState.hoveredTI) {
        brState.hoveredTI = hitTI;
        eng.requestRender();
      }
      if (hitTI) {
        tooltipEl.classList.remove('hidden');
        const haStr = hitTI.area_ha >= 1000000
          ? (hitTI.area_ha / 1000000).toFixed(2).replace('.', ',') + ' milhões ha'
          : hitTI.area_ha.toLocaleString('pt-BR') + ' ha';
        tooltipEl.innerHTML = `
          <strong>🏹 ${escapeHtml(hitTI.nome)}</strong> <span style="color:#34d399">[${escapeHtml(hitTI.ufs)}]</span>
          <span class="tooltip-sub">Povos: ${escapeHtml(hitTI.povos)}</span>
          <span class="tooltip-drill" style="color:#6ee7b7">${escapeHtml(haStr)} • ${escapeHtml(hitTI.status)}</span>
        `;
        eng.positionTooltip(sx, sy);
        return;
      }
      if (!feat) { tooltipEl.classList.add('hidden'); return; }
      tooltipEl.classList.remove('hidden');

      if (brState.subview === 'regions' && brState.regionLabelMode === 'reveal' && !brState.revealedSet.has(feat.uid)) {
        tooltipEl.innerHTML = `<strong>? Estado oculto</strong><span class="tooltip-sub">Clique para revelar Estado e Capital</span>`;
        eng.positionTooltip(sx, sy);
        return;
      }

      const row = (window.BRASIL_UF_DATA || {})[feat.code];
      let subLine = '';
      if (row) {
        if (brState.subview === 'biomes') subLine = Object.keys(row.biomas).map(b => `${b}: ${row.biomas[b]}%`).join(' • ');
        else if (brState.subview === 'choropleth') {
          const ind = getIbgeIndicator(brState.indicatorId);
          subLine = `${ind.curto}: ${ind.format(row[ind.id])} • IDH: ${row.idhm.toFixed(3).replace('.', ',')}`;
        } else if (brState.subview === 'correlation') {
          const ix = getIbgeIndicator(brState.corrX), iy = getIbgeIndicator(brState.corrY);
          subLine = `${ix.curto}: ${ix.shortFormat(row[ix.id])} | ${iy.curto}: ${iy.shortFormat(row[iy.id])}`;
        } else {
          subLine = `Capital: ${feat.capital} • Região ${feat.regiao}`;
        }
      }
      tooltipEl.innerHTML = `
        <strong>${escapeHtml(feat.nomePt)}</strong> [${escapeHtml(feat.code)}]${row && row.matopiba ? ' <span style="color:#fbbf24">★ MATOPIBA</span>' : ''}
        ${subLine ? `<span class="tooltip-sub">${escapeHtml(subLine)}</span>` : ''}
      `;
      eng.positionTooltip(sx, sy);
    },

    onMapClick(hit, sx, sy, isDouble, eng) {
      if (isCitiesVisible()) {
        const hitC = hitTestCity(sx, sy, eng);
        if (hitC) {
          brState.selectedCity = hitC;
          brState.selectedTI = null;
          if (hit) eng.selectedFeature = hit;
          renderStateOrTiCard(eng.selectedFeature);
          eng.requestRender();
          return;
        }
      }

      const hitTI = hitTestTI(sx, sy, eng);
      if (hitTI) {
        brState.selectedTI = hitTI;
        brState.selectedCity = null;
        if (hit) eng.selectedFeature = hit;
        renderStateOrTiCard(eng.selectedFeature);
        eng.requestRender();
        return;
      }

      if (!hit) {
        brState.selectedTI = null;
        brState.selectedCity = null;
        eng.selectedFeature = null;
        renderStateOrTiCard(null);
        if (brState.subview === 'correlation') renderScatterPlot();
        if (brState.subview === 'choropleth') renderIbgeRanking();
        eng.requestRender();
        return;
      }

      if (brState.subview === 'regions' && brState.regionLabelMode === 'reveal') {
        if (brState.revealedSet.has(hit.uid)) brState.revealedSet.delete(hit.uid);
        else brState.revealedSet.add(hit.uid);
      }

      brState.selectedTI = null;
      brState.selectedCity = null;
      eng.selectedFeature = hit;
      renderStateOrTiCard(hit);
      if (brState.subview === 'correlation') renderScatterPlot();
      if (brState.subview === 'choropleth') renderIbgeRanking();
      eng.requestRender();
    },

    onMapLoaded() {
      renderBookmarks();
      refreshPanel();
      renderLegend();
    },

    onThemeChange() {
      renderLegend();
      if (brState.subview === 'correlation') renderScatterPlot();
    },

    onResize() {
      if (brState.subview === 'correlation') renderScatterPlot();
    }
  });

  // ==================== UI & SUBVIEWS ====================
  function renderBookmarks() {
    bookmarksBar.innerHTML = '';
    (MAP_BOOKMARKS.mapa_brasil || []).forEach((bm, idx) => {
      const btn = document.createElement('button');
      btn.className = 'pill-btn' + (idx === 0 ? ' active' : '');
      btn.textContent = bm.label;
      btn.addEventListener('click', () => {
        bookmarksBar.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (bm.regionFilter) {
          const sub = engine.features.filter(f => f.regiao === bm.regionFilter);
          if (sub.length) {
            let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            sub.forEach(f => { if (f.bbox[0] < x0) x0 = f.bbox[0]; if (f.bbox[1] < y0) y0 = f.bbox[1]; if (f.bbox[2] > x1) x1 = f.bbox[2]; if (f.bbox[3] > y1) y1 = f.bbox[3]; });
            engine.fitWorldBox([x0, y0, x1, y1], true);
          }
        } else {
          engine.fitWorldBox(engine.getDefaultWorldBox('mapa_brasil', engine.features), true);
        }
      });
      bookmarksBar.appendChild(btn);
    });
  }

  function renderLegend() {
    mapLegend.innerHTML = '';
    const bMeta = window.BRASIL_BIOMAS_META || {};
    const isDark = engine.theme === 'dark';
    const tiFooter = brState.showIndigenousLands
      ? `<div style="margin-top:7px;padding-top:6px;border-top:1px solid var(--border);font-size:0.73rem;display:flex;align-items:center;gap:6px;"><span class="legend-swatch" style="background:repeating-linear-gradient(-45deg,#059669,#059669 2px,#bbf7d0 2px,#bbf7d0 5px);border-color:#065f46;"></span><span><strong>Terras Indígenas</strong> (clique no mapa)</span></div>`
      : '';

    if (brState.subview === 'cities') {
      if (brState.cityColorMode === 'altitude') {
        const itemsHtml = ALTITUDE_BANDS.map(b =>
          `<div class="legend-item"><span class="legend-swatch" style="background:${isDark ? b.dark : b.light}"></span><span>${escapeHtml(b.label)}</span></div>`
        ).join('');
        mapLegend.innerHTML = `
          <div class="legend-title">⛰️ Hipsometria — Altitude das 5.565 Cidades</div>
          <div class="legend-items" style="flex-direction:column;gap:4px;">${itemsHtml}</div>
          ${tiFooter}
        `;
      } else {
        mapLegend.innerHTML = `
          <div class="legend-title">🏙️ Rede Urbana Brasileira (5.565 sedes)</div>
          <div class="legend-items">
            <div class="legend-item"><span class="legend-swatch" style="background:${isDark ? '#fbbf24' : '#dc2626'};border-radius:50%;"></span><span>27 Capitais Estaduais / DF</span></div>
            <div class="legend-item"><span class="legend-swatch" style="background:${isDark ? '#38bdf8' : '#1d4ed8'};border-radius:50%;"></span><span>Sedes Municipais (aproxime o zoom p/ nomes)</span></div>
          </div>
          ${tiFooter}
        `;
      }
      return;
    }

    if (brState.subview === 'climates') {
      const cMeta = window.BRASIL_CLIMAS_META || {};
      const title = document.createElement('div');
      title.className = 'legend-title';
      title.textContent = 'Climas do Brasil';
      mapLegend.appendChild(title);
      const wrap = document.createElement('div');
      wrap.className = 'legend-items';
      Object.keys(cMeta).forEach(cName => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        const col = isDark ? cMeta[cName].darkColor : cMeta[cName].color;
        item.innerHTML = `<span class="legend-swatch" style="background:${col}"></span><span>${escapeHtml(cName)}</span>`;
        item.addEventListener('click', () => selectClimateChip(cName));
        wrap.appendChild(item);
      });
      mapLegend.appendChild(wrap);
      if (tiFooter) mapLegend.insertAdjacentHTML('beforeend', tiFooter);
      return;
    }

    if (brState.subview === 'compare') {
      mapLegend.innerHTML = `
        <div class="legend-title">Comparação Direta</div>
        <div class="legend-items">
          <div class="legend-item"><span class="legend-swatch" style="background:#2563eb"></span><span>Estado A (${escapeHtml(brState.cmpUfA)})</span></div>
          <div class="legend-item"><span class="legend-swatch" style="background:#ea580c"></span><span>Estado B (${escapeHtml(brState.cmpUfB)})</span></div>
        </div>
        ${tiFooter}
      `;
      return;
    }

    if (brState.subview === 'regions') {
      const pal = isDark ? BRAZIL_REGION_DARK : BRAZIL_REGION_LIGHT;
      const title = document.createElement('div');
      title.className = 'legend-title';
      title.textContent = 'Regiões do IBGE (clique p/ focar)';
      mapLegend.appendChild(title);
      const wrap = document.createElement('div');
      wrap.className = 'legend-items';
      ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'].forEach(reg => {
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.innerHTML = `<span class="legend-swatch" style="background:${pal[reg]}"></span><span>${reg}</span>`;
        item.addEventListener('click', () => {
          const sub = engine.features.filter(f => f.regiao === reg);
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          sub.forEach(f => { if (f.bbox[0] < x0) x0 = f.bbox[0]; if (f.bbox[1] < y0) y0 = f.bbox[1]; if (f.bbox[2] > x1) x1 = f.bbox[2]; if (f.bbox[3] > y1) y1 = f.bbox[3]; });
          engine.fitWorldBox([x0, y0, x1, y1], true);
        });
        wrap.appendChild(item);
      });
      mapLegend.appendChild(wrap);
      if (tiFooter) mapLegend.insertAdjacentHTML('beforeend', tiFooter);
      return;
    }

    if (brState.subview === 'biomes') {
      if (brState.selectedBiome === 'all') {
        const title = document.createElement('div');
        title.className = 'legend-title';
        title.textContent = 'Biomas do Brasil (clique p/ filtrar %)';
        mapLegend.appendChild(title);
        const wrap = document.createElement('div');
        wrap.className = 'legend-items';
        Object.keys(bMeta).forEach(bName => {
          const item = document.createElement('div');
          item.className = 'legend-item';
          const col = isDark ? bMeta[bName].darkColor : bMeta[bName].color;
          item.innerHTML = `<span class="legend-swatch" style="background:${col}"></span><span>${bName}</span>`;
          item.addEventListener('click', () => selectBiomeFilter(bName));
          wrap.appendChild(item);
        });
        mapLegend.appendChild(wrap);
        if (tiFooter) mapLegend.insertAdjacentHTML('beforeend', tiFooter);
      } else {
        const bName = brState.selectedBiome;
        const col = bMeta[bName] ? bMeta[bName].color : '#16a34a';
        mapLegend.innerHTML = `
          <div class="legend-title">Presença do Bioma: ${escapeHtml(bName)}</div>
          <div style="height:10px;border-radius:5px;margin:6px 0;background:linear-gradient(90deg, ${isDark ? '#1e293b' : '#fefce8'}, ${col});border:1px solid var(--border-strong);"></div>
          <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);"><span>0%</span><span>50%</span><span>100% da UF</span></div>
          ${tiFooter}
        `;
      }
      return;
    }

    if (brState.subview === 'choropleth') {
      const ind = getIbgeIndicator(brState.indicatorId);
      const stats = getIndicatorStats(ind.id);
      mapLegend.innerHTML = `
        <div class="legend-title">${escapeHtml(ind.curto)} (${escapeHtml(ind.fonte)})</div>
        <div style="height:11px;border-radius:5px;margin:6px 0;background:linear-gradient(90deg, ${ind.palette.join(',')});border:1px solid var(--border-strong);"></div>
        <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);gap:10px;">
          <span>Mín: ${escapeHtml(ind.shortFormat(stats.min))}</span>
          <span>Máx: ${escapeHtml(ind.shortFormat(stats.max))}</span>
        </div>
        ${tiFooter}
      `;
      return;
    }

    const indX = getIbgeIndicator(brState.corrX), indY = getIbgeIndicator(brState.corrY);
    mapLegend.innerHTML = `
      <div class="legend-title">Gradiente Bivariado (${escapeHtml(indX.curto)} × ${escapeHtml(indY.curto)})</div>
      <div class="legend-items" style="flex-direction:column;gap:4px;">
        <div class="legend-item"><span class="legend-swatch" style="background:#7c3aed"></span><span>Alto ${escapeHtml(indX.curto)} • Alto ${escapeHtml(indY.curto)}</span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#16a34a"></span><span>Baixo ${escapeHtml(indX.curto)} • Alto ${escapeHtml(indY.curto)}</span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#ea580c"></span><span>Alto ${escapeHtml(indX.curto)} • Baixo ${escapeHtml(indY.curto)}</span></div>
        <div class="legend-item"><span class="legend-swatch" style="background:#64748b"></span><span>Baixo ${escapeHtml(indX.curto)} • Baixo ${escapeHtml(indY.curto)}</span></div>
      </div>
      ${tiFooter}
    `;
  }

  function refreshPanel() {
    const s = brState.subview;
    document.getElementById('ibgeViewBiomes').classList.toggle('hidden', s !== 'biomes');
    document.getElementById('ibgeViewClimates').classList.toggle('hidden', s !== 'climates');
    document.getElementById('ibgeViewCities').classList.toggle('hidden', s !== 'cities');
    document.getElementById('ibgeViewChoropleth').classList.toggle('hidden', s !== 'choropleth');
    document.getElementById('ibgeViewCorrelation').classList.toggle('hidden', s !== 'correlation');
    document.getElementById('ibgeViewCompare').classList.toggle('hidden', s !== 'compare');
    document.getElementById('ibgeViewRegions').classList.toggle('hidden', s !== 'regions');

    if (s === 'biomes') renderBiomeInfoBox();
    else if (s === 'climates') renderClimatesPanel();
    else if (s === 'cities') renderCitiesPanel();
    else if (s === 'choropleth') {
      const ind = getIbgeIndicator(brState.indicatorId);
      document.getElementById('ibgeIndicatorDesc').innerHTML = `<strong>${escapeHtml(ind.nome)}:</strong> ${escapeHtml(ind.descricao)}<br/><small>Fonte: ${escapeHtml(ind.fonte)}</small>`;
      renderIbgeRanking();
    } else if (s === 'correlation') {
      updateActivePresets();
      renderCorrelationSection();
    } else if (s === 'compare') {
      renderCompareMirror();
    }
    renderStateOrTiCard(engine.selectedFeature);
  }

  function selectClimateChip(cName) {
    brState.selectedClimate = cName;
    document.querySelectorAll('#climateChips .country-chip').forEach(c => c.classList.toggle('active', c.dataset.climate === cName));
    renderClimatesPanel();
  }

  function renderClimatesPanel() {
    const mInfo = window.BRASIL_MASSAS_DE_AR && window.BRASIL_MASSAS_DE_AR[brState.airMassSeason];
    document.getElementById('airMassInfoBox').innerHTML = mInfo
      ? mInfo.resumo
      : 'Setas das massas de ar ocultas. Selecione <strong>Verão</strong> ou <strong>Inverno</strong> acima para visualizar a circulação atmosférica.';

    const cm = (window.BRASIL_CLIMAS_META || {})[brState.selectedClimate];
    if (cm) {
      document.getElementById('climateDetailBox').innerHTML = `
        <strong>${escapeHtml(brState.selectedClimate)}</strong><br/>
        <span>🌡️ Médias: <strong>${escapeHtml(cm.tempMedia)}</strong></span><br/>
        <span>🌧️ Pluviosidade: <strong>${escapeHtml(cm.chuvas)}</strong></span><br/>
        <span style="display:block;margin-top:4px;">${escapeHtml(cm.resumo)}</span>
      `;
    }
  }

  function renderCompareMirror() {
    const ufs = window.BRASIL_UF_DATA || {};
    const a = ufs[brState.cmpUfA], b = ufs[brState.cmpUfB];
    const wrap = document.getElementById('cmpMirrorList');
    if (!a || !b) return;
    const compareIds = ['populacao_2022', 'idhm', 'renda_domiciliar_pc', 'pib_per_capita', 'alfabetizacao_pct', 'esgoto_adequado_pct', 'veg_nativa_pct', 'desmat_2024_ha', 'area_ti_pct'];
    wrap.innerHTML = '';
    compareIds.forEach(id => {
      const ind = getIbgeIndicator(id);
      const va = a[id] || 0, vb = b[id] || 0;
      const mx = Math.max(va, vb, 0.0001);
      const pa = (va / mx) * 100, pb = (vb / mx) * 100;
      const div = document.createElement('div');
      div.className = 'compare-row';
      div.innerHTML = `
        <div class="compare-head">
          <span style="color:#2563eb">${escapeHtml(ind.shortFormat(va))}</span>
          <span style="color:var(--text-muted)">${escapeHtml(ind.curto)}</span>
          <span style="color:#ea580c">${escapeHtml(ind.shortFormat(vb))}</span>
        </div>
        <div class="compare-bars">
          <div class="compare-left-wrap"><div style="width:${pa.toFixed(1)}%;background:#2563eb;height:100%;"></div></div>
          <div class="compare-right-wrap"><div style="width:${pb.toFixed(1)}%;background:#ea580c;height:100%;"></div></div>
        </div>
      `;
      wrap.appendChild(div);
    });
  }

  function selectBiomeFilter(bKey) {
    brState.selectedBiome = bKey;
    document.querySelectorAll('#biomeChips .country-chip').forEach(c => c.classList.toggle('active', c.dataset.biome === bKey));
    renderBiomeInfoBox();
    renderLegend();
    engine.requestRender();
  }

  function renderBiomeInfoBox() {
    const box = document.getElementById('biomeInfoBox');
    const bMeta = window.BRASIL_BIOMAS_META || {};
    if (brState.selectedBiome === 'all') {
      box.innerHTML = `<strong>6 Biomas em Gradiente Natural:</strong> Os limites ecológicos formam faixas de transição (ecótonos) que atravessam as fronteiras estaduais. Clique num bioma acima para filtrar seu <strong>% por UF</strong>!`;
      return;
    }
    const bm = bMeta[brState.selectedBiome];
    if (!bm) return;
    const ufs = window.BRASIL_UF_DATA || {};
    const cnt = Object.keys(ufs).filter(k => (ufs[k].biomas[brState.selectedBiome] || 0) > 0).length;
    box.innerHTML = `
      <strong>${escapeHtml(brState.selectedBiome)}</strong> — presente em <strong>${cnt} UFs</strong><br/>
      <span>🔥 Desmatamento 2024: <strong>${bm.desmat2024_ha.toLocaleString('pt-BR')} ha</strong> (${escapeHtml(bm.variacao2024)})</span><br/>
      <span style="display:block;margin-top:4px;">${escapeHtml(bm.resumo)}</span>
    `;
  }

  function renderIbgeRanking() {
    const wrap = document.getElementById('ibgeRankingList');
    const ind = getIbgeIndicator(brState.indicatorId);
    const ufs = window.BRASIL_UF_DATA || {};
    const stats = getIndicatorStats(ind.id);
    const rows = engine.features.filter(f => ufs[f.code]).map(f => ({ feat: f, uf: f.code, val: ufs[f.code][ind.id] || 0 })).sort((a, b) => b.val - a.val);

    wrap.innerHTML = '';
    rows.forEach((r, idx) => {
      const pct = stats.max > 0 ? Math.max(3, (r.val / stats.max) * 100) : 0;
      const barCol = samplePalette(ind.palette, stats.max > stats.min ? (r.val - stats.min) / (stats.max - stats.min) : 0.5);
      const div = document.createElement('div');
      div.className = 'rank-row' + (engine.selectedFeature === r.feat ? ' active' : '');
      div.innerHTML = `
        <span class="rank-pos">${idx + 1}º</span>
        <span class="rank-uf">${escapeHtml(r.uf)}</span>
        <div class="rank-bar-wrap"><div class="rank-bar-fill" style="width:${pct.toFixed(1)}%;background:${barCol}"></div></div>
        <span class="rank-val">${escapeHtml(ind.shortFormat(r.val))}</span>
      `;
      div.addEventListener('click', () => {
        brState.selectedTI = null;
        engine.selectedFeature = r.feat;
        renderStateOrTiCard(r.feat);
        renderIbgeRanking();
        engine.focusFeature(r.feat, 2.4);
      });
      wrap.appendChild(div);
    });
  }

  function updateActivePresets() {
    document.querySelectorAll('#corrPresets .preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.px === brState.corrX && btn.dataset.py === brState.corrY);
    });
  }

  function computePearson(pts) {
    const n = pts.length;
    if (n < 2) return { r: 0, slope: 0, intercept: 0 };
    let sx = 0, sy = 0;
    pts.forEach(p => { sx += p.vx; sy += p.vy; });
    const mx = sx / n, my = sy / n;
    let num = 0, dx2 = 0, dy2 = 0;
    pts.forEach(p => { const dx = p.vx - mx, dy = p.vy - my; num += dx * dy; dx2 += dx * dx; dy2 += dy * dy; });
    const den = Math.sqrt(dx2 * dy2);
    const r = den > 1e-12 ? num / den : 0;
    const slope = dx2 > 1e-12 ? num / dx2 : 0;
    return { r, slope, intercept: my - slope * mx };
  }

  function describeCorr(r) {
    const a = Math.abs(r), dir = r >= 0 ? 'Positiva' : 'Inversa (Negativa)';
    if (a >= 0.70) return `Correlação ${dir} Forte`;
    if (a >= 0.40) return `Correlação ${dir} Moderada`;
    if (a >= 0.20) return `Correlação ${dir} Fraca`;
    return 'Sem Correlação Linear Direta';
  }

  function renderCorrelationSection() {
    renderScatterPlot();
    const matched = (window.BRASIL_CORRELACOES_PRONTAS || []).find(p => p.x === brState.corrX && p.y === brState.corrY);
    const ix = getIbgeIndicator(brState.corrX), iy = getIbgeIndicator(brState.corrY);
    document.getElementById('corrInsightBox').innerHTML = matched
      ? `<strong>Leitura Geográfica:</strong> ${escapeHtml(matched.insight)}`
      : `<strong>Cruzamento Livre:</strong> Comparando <em>${escapeHtml(ix.nome)}</em> × <em>${escapeHtml(iy.nome)}</em> nas 27 UFs.`;
  }

  function renderScatterPlot() {
    const sc = document.getElementById('scatterCanvas');
    if (!sc) return;
    const sctx = sc.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = sc.clientWidth || 350, h = sc.clientHeight || 220;
    if (sc.width !== Math.round(w * dpr) || sc.height !== Math.round(h * dpr)) {
      sc.width = Math.round(w * dpr); sc.height = Math.round(h * dpr);
    }

    const ufs = window.BRASIL_UF_DATA || {};
    const ix = getIbgeIndicator(brState.corrX), iy = getIbgeIndicator(brState.corrY);
    const statsX = getIndicatorStats(ix.id), statsY = getIndicatorStats(iy.id);
    const pts = engine.features.filter(f => ufs[f.code]).map(f => ({
      uf: f.code, feat: f, vx: ufs[f.code][ix.id] || 0, vy: ufs[f.code][iy.id] || 0
    }));

    const { r, slope, intercept } = computePearson(pts);
    document.getElementById('corrBadge').textContent = `r = ${r.toFixed(2).replace('.', ',')}`;
    document.getElementById('corrStrengthText').textContent = describeCorr(r);

    const padL = 42, padR = 16, padT = 16, padB = 32;
    const plotW = Math.max(80, w - padL - padR), plotH = Math.max(60, h - padT - padB);
    const spanX = (statsX.max - statsX.min) || 1, spanY = (statsY.max - statsY.min) || 1;
    const toX = v => padL + ((v - statsX.min) / spanX) * plotW;
    const toY = v => padT + plotH - ((v - statsY.min) / spanY) * plotH;

    const isDark = engine.theme === 'dark';
    sctx.save();
    sctx.scale(dpr, dpr);
    sctx.clearRect(0, 0, w, h);

    const bgSteps = 12, cw = plotW / bgSteps, ch = plotH / bgSteps;
    for (let gy = 0; gy < bgSteps; gy++) {
      const ty = 1 - (gy + 0.5) / bgSteps;
      for (let gx = 0; gx < bgSteps; gx++) {
        const rgb = getBivariateRgb((gx + 0.5) / bgSteps, ty);
        sctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${isDark ? 0.18 : 0.13})`;
        sctx.fillRect(padL + gx * cw, padT + gy * ch, cw + 0.5, ch + 0.5);
      }
    }

    sctx.strokeStyle = isDark ? '#334155' : '#cbd5e1';
    sctx.lineWidth = 1;
    sctx.strokeRect(padL, padT, plotW, plotH);

    sctx.save();
    sctx.strokeStyle = isDark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)';
    sctx.setLineDash([3, 3]);
    sctx.beginPath();
    sctx.moveTo(toX(statsX.median), padT); sctx.lineTo(toX(statsX.median), padT + plotH);
    sctx.moveTo(padL, toY(statsY.median)); sctx.lineTo(padL + plotW, toY(statsY.median));
    sctx.stroke();
    sctx.restore();

    sctx.save();
    sctx.beginPath(); sctx.rect(padL, padT, plotW, plotH); sctx.clip();
    sctx.strokeStyle = isDark ? 'rgba(56,189,248,0.72)' : 'rgba(37,99,235,0.62)';
    sctx.lineWidth = 1.8; sctx.setLineDash([5, 4]);
    sctx.beginPath();
    sctx.moveTo(toX(statsX.min), toY(slope * statsX.min + intercept));
    sctx.lineTo(toX(statsX.max), toY(slope * statsX.max + intercept));
    sctx.stroke();
    sctx.restore();

    const dots = [], placedLbls = [];
    sctx.font = '700 9.5px "Segoe UI", system-ui, sans-serif';
    pts.forEach(p => {
      const sx = toX(p.vx), sy = toY(p.vy);
      const rgb = getBivariateRgb(getNormalizedVal(ix.id, p.vx, statsX), getNormalizedVal(iy.id, p.vy, statsY));
      const col = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      dots.push({ ...p, sx, sy });
      const isSel = engine.selectedFeature === p.feat, isHov = engine.hoveredFeature === p.feat;
      const rad = isSel ? 6.5 : (isHov ? 6.0 : 4.5);

      sctx.beginPath(); sctx.arc(sx, sy, rad, 0, TWO_PI);
      sctx.fillStyle = col; sctx.fill();
      sctx.lineWidth = (isSel || isHov) ? 2.2 : 1.1;
      sctx.strokeStyle = isSel ? '#f59e0b' : (isHov ? '#38bdf8' : '#fff');
      sctx.stroke();

      const lx = sx + 6, ly = sy - 5;
      const box = [lx - 1, ly - 5, lx + 16, ly + 5];
      let ov = false;
      if (!isSel && !isHov) {
        for (let i = 0; i < placedLbls.length; i++) {
          const b = placedLbls[i];
          if (box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]) { ov = true; break; }
        }
      }
      if ((!ov && lx + 14 < w - 2 && ly > 8) || isSel || isHov) {
        placedLbls.push(box);
        sctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
        sctx.fillText(p.uf, lx, ly + 3);
      }
    });
    brState.scatterDots = dots;

    sctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    sctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    sctx.textAlign = 'center';
    sctx.fillText(`Eixo X: ${ix.curto}`, padL + plotW * 0.5, h - 6);
    sctx.save(); sctx.translate(12, padT + plotH * 0.5); sctx.rotate(-Math.PI / 2);
    sctx.fillText(`Eixo Y: ${iy.curto}`, 0, 0);
    sctx.restore();
    sctx.restore();
  }

  function renderStateOrTiCard(feat) {
    const emptyEl = document.getElementById('ibgeEmptyState');
    const detailsEl = document.getElementById('ibgeStateDetails');
    const ufs = window.BRASIL_UF_DATA || {};

    if (brState.selectedCity) {
      const c = brState.selectedCity;
      ensurePreparedCities(engine);
      const ufCap = brState.cityCapitalsByUf && brState.cityCapitalsByUf[c.uf];
      const bsb = brState.cityBrasilia;
      const distCap = (ufCap && ufCap.ibge !== c.ibge)
        ? `${Math.round(haversineKm(c.lon, c.lat, ufCap.lon, ufCap.lat)).toLocaleString('pt-BR')} km até ${ufCap.nome}`
        : 'É a Capital da UF';
      const distBsb = (bsb && bsb.ibge !== c.ibge)
        ? `${Math.round(haversineKm(c.lon, c.lat, bsb.lon, bsb.lat)).toLocaleString('pt-BR')} km`
        : 'Capital Federal';

      emptyEl.classList.add('hidden');
      detailsEl.classList.remove('hidden');
      detailsEl.innerHTML = `
        <div class="feature-header" style="margin-bottom:6px;">
          <div>
            <div class="feature-title">${c.isCapital ? '🏛️ ' : '🏙️ '}${escapeHtml(c.nome)}</div>
            <div class="feature-orig">${escapeHtml(describeReliefByAlt(c.alt))}</div>
          </div>
          <span class="iso-pill">${escapeHtml(c.uf)}</span>
        </div>
        <div class="meta-grid" style="margin-bottom:8px;">
          <div class="meta-item"><span>Altitude da Sede</span><strong>⛰️ ${c.alt.toLocaleString('pt-BR')} m</strong></div>
          <div class="meta-item"><span>Código IBGE</span><strong>${escapeHtml(c.ibge)}</strong></div>
          <div class="meta-item"><span>Mesorregião</span><strong>${escapeHtml(c.meso)}</strong></div>
          <div class="meta-item"><span>Microrregião</span><strong>${escapeHtml(c.micro)}</strong></div>
          <div class="meta-item"><span>Distância à Capital</span><strong>${escapeHtml(distCap)}</strong></div>
          <div class="meta-item"><span>Até Brasília (DF)</span><strong>${escapeHtml(distBsb)}</strong></div>
          <div class="meta-item" style="grid-column:span 2;"><span>Coordenadas & Zona</span><strong>${formatCoord(c.lat, 'N', 'S')}, ${formatCoord(c.lon, 'L', 'O')} • ${escapeHtml(getThermalZone(c.lat).replace('Zona ', ''))}</strong></div>
        </div>
        <div class="btn-row">
          <button id="btnCityStartRuler" class="secondary-btn">📏 Medir distância na Régua</button>
          <button id="btnBackFromCity" class="secondary-btn">Ver UF (${escapeHtml(c.uf)})</button>
        </div>
      `;
      document.getElementById('btnCityStartRuler').addEventListener('click', () => {
        engine.ruler.active = true;
        engine.ruler.pointA = { lon: c.lon, lat: c.lat, name: `${c.nome} (${c.uf})` };
        engine.ruler.pointB = null;
        engine.updateRulerBannerUI();
        engine.requestRender();
      });
      document.getElementById('btnBackFromCity').addEventListener('click', () => {
        const ufFeat = engine.features.find(f => f.code === c.uf) || feat;
        brState.selectedCity = null;
        if (ufFeat) engine.selectedFeature = ufFeat;
        renderStateOrTiCard(ufFeat);
        engine.requestRender();
      });
      return;
    }

    if (brState.selectedTI) {
      const ti = brState.selectedTI;
      emptyEl.classList.add('hidden');
      detailsEl.classList.remove('hidden');
      const areaKm2 = Math.round(ti.area_ha / 100).toLocaleString('pt-BR');
      detailsEl.innerHTML = `
        <div class="feature-header" style="margin-bottom:6px;">
          <div>
            <div class="feature-title">🏹 ${escapeHtml(ti.nome)}</div>
            <div class="feature-orig">Bioma: <strong>${escapeHtml(ti.bioma)}</strong></div>
          </div>
          <span class="ti-pill">${escapeHtml(ti.ufs)}</span>
        </div>
        <div class="meta-grid" style="margin-bottom:8px;">
          <div class="meta-item" style="grid-column:span 2;"><span>Povos Indígenas</span><strong>${escapeHtml(ti.povos)}</strong></div>
          <div class="meta-item"><span>Área Demarcada</span><strong>${ti.area_ha.toLocaleString('pt-BR')} ha (${areaKm2} km²)</strong></div>
          <div class="meta-item"><span>Situação FUNAI</span><strong>${escapeHtml(ti.status)}</strong></div>
        </div>
        <p class="helper-text" style="margin-bottom:8px;">${escapeHtml(ti.nota)}</p>
        ${feat && ufs[feat.code] ? `<button id="btnBackToUfCard" class="secondary-btn" style="width:100%;">Ver radiografia completa de ${escapeHtml(feat.nomePt)} (${escapeHtml(feat.code)})</button>` : ''}
      `;
      const backBtn = document.getElementById('btnBackToUfCard');
      if (backBtn) backBtn.addEventListener('click', () => { brState.selectedTI = null; renderStateOrTiCard(feat); engine.requestRender(); });
      return;
    }

    if (!feat || !ufs[feat.code]) {
      emptyEl.classList.remove('hidden');
      detailsEl.classList.add('hidden');
      detailsEl.innerHTML = '';
      return;
    }

    const row = ufs[feat.code];
    const bMeta = window.BRASIL_BIOMAS_META || {};
    emptyEl.classList.add('hidden');
    detailsEl.classList.remove('hidden');

    const bEntries = Object.entries(row.biomas).sort((a, b) => b[1] - a[1]);
    const barSegs = bEntries.map(([bName, pct]) => `<div style="width:${pct}%;background:${bMeta[bName] ? bMeta[bName].color : '#16a34a'}" title="${escapeHtml(bName)}: ${pct}%"></div>`).join('');
    const barLegs = bEntries.map(([bName, pct]) => `<span style="display:inline-flex;align-items:center;gap:4px;"><i style="width:9px;height:9px;border-radius:2px;background:${bMeta[bName] ? bMeta[bName].color : '#16a34a'};display:inline-block;"></i><strong>${escapeHtml(bName)}:</strong> ${pct}%</span>`).join('');

    detailsEl.innerHTML = `
      <div class="feature-header" style="margin-bottom:6px;">
        <div>
          <div class="feature-title">${escapeHtml(feat.nomePt)}</div>
          <div class="feature-orig">Capital: <strong>${escapeHtml(feat.capital || '')}</strong> • Região ${escapeHtml(feat.regiao || '')}</div>
        </div>
        <div style="display:flex;align-items:center;gap:5px;">
          ${row.matopiba ? `<span class="matopiba-pill">MATOPIBA</span>` : ''}
          <span class="iso-pill">${escapeHtml(feat.code)}</span>
        </div>
      </div>

      <span class="block-label" style="font-size:0.68rem;">Composição de Biomas (IBGE)</span>
      <div class="biome-stack-bar">${barSegs}</div>
      <div class="biome-stack-legend">${barLegs}</div>

      <div class="meta-grid" style="margin-bottom:0;">
        <div class="meta-item"><span>População (2022)</span><strong>${row.populacao_2022.toLocaleString('pt-BR')}</strong></div>
        <div class="meta-item"><span>IDH Estadual</span><strong>${row.idhm.toFixed(3).replace('.', ',')}</strong></div>
        <div class="meta-item"><span>Renda per capita</span><strong>R$ ${row.renda_domiciliar_pc.toLocaleString('pt-BR')}</strong></div>
        <div class="meta-item"><span>PIB per capita</span><strong>R$ ${row.pib_per_capita.toLocaleString('pt-BR')}</strong></div>
        <div class="meta-item"><span>Alfabetização</span><strong>${row.alfabetizacao_pct.toFixed(1).replace('.', ',')}%</strong></div>
        <div class="meta-item"><span>Esgoto Adequado</span><strong>${row.esgoto_adequado_pct.toFixed(1).replace('.', ',')}%</strong></div>
        <div class="meta-item"><span>Desmatamento 2024</span><strong>${row.desmat_2024_ha.toLocaleString('pt-BR')} ha</strong></div>
        <div class="meta-item"><span>Veg. Nativa / TIs</span><strong>${row.veg_nativa_pct.toFixed(0)}% / ${row.area_ti_pct.toFixed(1)}% TI</strong></div>
      </div>
      <button id="btnExploreUfCities" class="secondary-btn" style="width:100%;margin-top:8px;">🏙️ Explorar todos os municípios de ${escapeHtml(feat.nomePt)} (${escapeHtml(feat.code)})</button>
    `;
    const btnUfCities = document.getElementById('btnExploreUfCities');
    if (btnUfCities) {
      btnUfCities.addEventListener('click', () => {
        brState.showCities = true;
        document.getElementById('chkCities').checked = true;
        brState.cityUfFilter = feat.code;
        document.getElementById('cityUfFilter').value = feat.code;
        brState.subview = 'cities';
        document.querySelectorAll('#ibgeSubTabs .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === 'cities'));
        refreshPanel();
        renderLegend();
        engine.focusFeature(feat, 1.35);
      });
    }
  }

  function focusCityOnMap(city) {
    brState.showCities = true;
    document.getElementById('chkCities').checked = true;
    brState.selectedCity = city;
    brState.selectedTI = null;
    const ufFeat = engine.features.find(f => f.code === city.uf);
    if (ufFeat) engine.selectedFeature = ufFeat;
    renderStateOrTiCard(ufFeat);
    const box = engine.computeWorldBoxFromLonLat(city.lon - 0.9, city.lat - 0.7, city.lon + 0.9, city.lat + 0.7);
    engine.fitWorldBox(box, true);
    engine.requestRender();
  }

  function renderCitiesPanel() {
    const list = ensurePreparedCities(engine);
    const wrap = document.getElementById('cityRankingList');
    const titleEl = document.getElementById('cityRankTitle');
    if (!list.length || !wrap) return;

    const ufFilt = brState.cityUfFilter;
    let pool = ufFilt === 'ALL' ? list : list.filter(c => c.uf === ufFilt);
    if (brState.cityRankMode === 'capitals') {
      pool = list.filter(c => c.isCapital);
      titleEl.textContent = '🏛️ 27 Capitais por Altitude';
    } else {
      titleEl.textContent = ufFilt === 'ALL' ? '⛰️ Cidades Mais Altas do Brasil' : `⛰️ Mais Altas de ${ufFilt} (${pool.length} cidades)`;
    }

    const top = pool.slice().sort((a, b) => b.alt - a.alt).slice(0, 25);
    const maxAlt = top.length ? Math.max(top[0].alt, 100) : 1639;
    wrap.innerHTML = '';
    top.forEach((c, idx) => {
      const pct = Math.max(4, (c.alt / maxAlt) * 100);
      const col = ALTITUDE_BANDS[c.altBand].light;
      const div = document.createElement('div');
      div.className = 'rank-row' + (brState.selectedCity && brState.selectedCity.ibge === c.ibge ? ' active' : '');
      div.innerHTML = `
        <span class="rank-pos">${idx + 1}º</span>
        <span style="font-size:0.77rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:135px;">${escapeHtml(c.nome)} <small style="color:var(--text-soft);">(${escapeHtml(c.uf)})</small></span>
        <div class="rank-bar-wrap"><div class="rank-bar-fill" style="width:${pct.toFixed(1)}%;background:${col}"></div></div>
        <span class="rank-val">${c.alt.toLocaleString('pt-BR')} m</span>
      `;
      div.addEventListener('click', () => {
        focusCityOnMap(c);
        renderCitiesPanel();
      });
      wrap.appendChild(div);
    });
  }

  // ==================== INIT CONTROLS ====================
  document.querySelectorAll('#ibgeSubTabs .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      brState.subview = btn.dataset.sub;
      if (brState.subview === 'cities') {
        brState.showCities = true;
        document.getElementById('chkCities').checked = true;
      }
      document.querySelectorAll('#ibgeSubTabs .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      refreshPanel();
      renderLegend();
      engine.requestRender();
    });
  });

  document.getElementById('chkGradientMap').addEventListener('change', e => { brState.gradientMap = e.target.checked; engine.requestRender(); });
  document.getElementById('chkTerrasIndigenas').addEventListener('change', e => {
    brState.showIndigenousLands = e.target.checked;
    if (!e.target.checked) { brState.hoveredTI = null; brState.selectedTI = null; renderStateOrTiCard(engine.selectedFeature); }
    renderLegend(); engine.requestRender();
  });
  document.getElementById('chkShowValuesOnMap').addEventListener('change', e => { brState.showValuesOnMap = e.target.checked; engine.requestRender(); });
  document.getElementById('chkCapitalsOnMap').addEventListener('change', e => { brState.showCapitalsOverlay = e.target.checked; engine.requestRender(); });
  document.getElementById('chkMatopiba').addEventListener('change', e => { brState.highlightMatopiba = e.target.checked; engine.requestRender(); });
  document.getElementById('chkRivers').addEventListener('change', e => {
    brState.showRivers = e.target.checked;
    if (!e.target.checked) { brState.hoveredHydro = null; brState.hoveredRiver = null; }
    engine.requestRender();
  });
  document.getElementById('chkCities').addEventListener('change', e => {
    brState.showCities = e.target.checked;
    if (!e.target.checked) {
      brState.hoveredCity = null;
      brState.selectedCity = null;
      renderStateOrTiCard(engine.selectedFeature);
    }
    engine.requestRender();
  });

  // Cities search, UF filter & color modes
  const cityUfSelect = document.getElementById('cityUfFilter');
  if (window.BRASIL_CIDADES_DB && window.BRASIL_CIDADES_DB.cidades) {
    const countsByUf = {};
    window.BRASIL_CIDADES_DB.cidades.forEach(r => { countsByUf[r[1]] = (countsByUf[r[1]] || 0) + 1; });
    Object.keys(countsByUf).sort().forEach(uf => {
      const ufInfo = (window.BRASIL_UF_DATA || {})[uf];
      const ufNome = ufInfo ? ufInfo.nome || uf : uf;
      cityUfSelect.appendChild(new Option(`${uf} — ${ufNome} (${countsByUf[uf]} municípios)`, uf));
    });
  }
  cityUfSelect.addEventListener('change', () => {
    brState.cityUfFilter = cityUfSelect.value;
    renderCitiesPanel();
    if (brState.cityUfFilter === 'ALL') {
      engine.fitWorldBox(engine.getDefaultWorldBox('mapa_brasil', engine.features), true);
    } else {
      const ufFeat = engine.features.find(f => f.code === brState.cityUfFilter);
      if (ufFeat) {
        engine.selectedFeature = ufFeat;
        engine.focusFeature(ufFeat, 1.35);
      }
    }
    engine.requestRender();
  });

  document.querySelectorAll('#cityColorModeSeg .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      brState.cityColorMode = btn.dataset.cmode;
      document.querySelectorAll('#cityColorModeSeg .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderLegend();
      engine.requestRender();
    });
  });

  const btnRankHighCities = document.getElementById('btnRankHighCities');
  const btnRankCapAlt = document.getElementById('btnRankCapAlt');
  btnRankHighCities.addEventListener('click', () => {
    brState.cityRankMode = 'high';
    btnRankHighCities.classList.add('active');
    btnRankCapAlt.classList.remove('active');
    renderCitiesPanel();
  });
  btnRankCapAlt.addEventListener('click', () => {
    brState.cityRankMode = 'capitals';
    btnRankCapAlt.classList.add('active');
    btnRankHighCities.classList.remove('active');
    renderCitiesPanel();
  });

  const citySearchInput = document.getElementById('citySearchInput');
  const btnClearCitySearch = document.getElementById('btnClearCitySearch');
  const citySearchResults = document.getElementById('citySearchResults');
  const normCity = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  citySearchInput.addEventListener('input', () => {
    const q = normCity(citySearchInput.value.trim());
    btnClearCitySearch.classList.toggle('hidden', !q);
    if (!q) { citySearchResults.classList.add('hidden'); return; }
    const list = ensurePreparedCities(engine);
    const starts = [], contains = [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c.normNome.startsWith(q)) starts.push(c);
      else if (c.normNome.includes(q) || c.ibge.startsWith(q)) contains.push(c);
      if (starts.length >= 16) break;
    }
    const matches = starts.concat(contains).slice(0, 14);
    citySearchResults.classList.remove('hidden');
    if (!matches.length) {
      citySearchResults.innerHTML = `<div class="search-item"><span>Nenhum município encontrado</span></div>`;
      return;
    }
    citySearchResults.innerHTML = '';
    matches.forEach(c => {
      const div = document.createElement('div');
      div.className = 'search-item';
      div.innerHTML = `<span><strong>${c.isCapital ? '🏛️ ' : ''}${escapeHtml(c.nome)}</strong> (${escapeHtml(c.uf)})</span><small>⛰️ ${c.alt} m • ${escapeHtml(c.micro)}</small>`;
      div.addEventListener('click', () => {
        citySearchResults.classList.add('hidden');
        citySearchInput.value = `${c.nome} (${c.uf})`;
        focusCityOnMap(c);
      });
      citySearchResults.appendChild(div);
    });
  });
  btnClearCitySearch.addEventListener('click', () => {
    citySearchInput.value = '';
    btnClearCitySearch.classList.add('hidden');
    citySearchResults.classList.add('hidden');
  });

  const climateChips = document.getElementById('climateChips');
  Object.keys(window.BRASIL_CLIMAS_META || {}).forEach(cName => {
    const btn = document.createElement('button');
    btn.className = 'country-chip' + (cName === brState.selectedClimate ? ' active' : '');
    btn.dataset.climate = cName;
    btn.textContent = cName;
    btn.addEventListener('click', () => selectClimateChip(cName));
    climateChips.appendChild(btn);
  });

  document.querySelectorAll('#airMassSegmented .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      brState.airMassSeason = btn.dataset.season;
      document.querySelectorAll('#airMassSegmented .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderClimatesPanel();
      engine.requestRender();
    });
  });

  const cmpA = document.getElementById('cmpSelectA');
  const cmpB = document.getElementById('cmpSelectB');
  Object.keys(window.BRASIL_UF_DATA || {}).sort().forEach(uf => {
    cmpA.appendChild(new Option(uf, uf));
    cmpB.appendChild(new Option(uf, uf));
  });
  cmpA.value = brState.cmpUfA;
  cmpB.value = brState.cmpUfB;
  cmpA.addEventListener('change', () => { brState.cmpUfA = cmpA.value; renderCompareMirror(); renderLegend(); engine.requestRender(); });
  cmpB.addEventListener('change', () => { brState.cmpUfB = cmpB.value; renderCompareMirror(); renderLegend(); engine.requestRender(); });

  // Biome chips
  const biomeChips = document.getElementById('biomeChips');
  ['all', ...Object.keys(window.BRASIL_BIOMAS_META || {})].forEach(bKey => {
    const btn = document.createElement('button');
    btn.className = 'country-chip' + (bKey === 'all' ? ' active' : '');
    btn.dataset.biome = bKey;
    btn.textContent = bKey === 'all' ? 'Todos (Gradiente)' : bKey;
    btn.addEventListener('click', () => selectBiomeFilter(bKey));
    biomeChips.appendChild(btn);
  });

  // Grouped 17 Indicators in Select + Correlation X & Y
  const indicators = window.BRASIL_INDICADORES || [];
  const selInd = document.getElementById('ibgeIndicatorSelect');
  const selX = document.getElementById('corrSelectX');
  const selY = document.getElementById('corrSelectY');

  const byCat = {};
  indicators.forEach(ind => {
    if (!byCat[ind.categoria]) byCat[ind.categoria] = [];
    byCat[ind.categoria].push(ind);
  });

  Object.keys(byCat).forEach(cat => {
    const og1 = document.createElement('optgroup'); og1.label = cat;
    const og2 = document.createElement('optgroup'); og2.label = cat;
    const og3 = document.createElement('optgroup'); og3.label = cat;
    byCat[cat].forEach(ind => {
      og1.appendChild(new Option(ind.nome, ind.id));
      og2.appendChild(new Option(ind.curto, ind.id));
      og3.appendChild(new Option(ind.curto, ind.id));
    });
    selInd.appendChild(og1); selX.appendChild(og2); selY.appendChild(og3);
  });

  selInd.value = brState.indicatorId;
  selX.value = brState.corrX;
  selY.value = brState.corrY;

  selInd.addEventListener('change', () => { brState.indicatorId = selInd.value; refreshPanel(); renderLegend(); engine.requestRender(); });
  const onAxisChange = () => {
    brState.corrX = selX.value; brState.corrY = selY.value;
    updateActivePresets(); renderCorrelationSection(); renderLegend(); engine.requestRender();
  };
  selX.addEventListener('change', onAxisChange);
  selY.addEventListener('change', onAxisChange);

  const presetsWrap = document.getElementById('corrPresets');
  (window.BRASIL_CORRELACOES_PRONTAS || []).forEach((pr, idx) => {
    const btn = document.createElement('button');
    btn.className = 'preset-btn' + (idx === 0 ? ' active' : '');
    btn.dataset.px = pr.x; btn.dataset.py = pr.y;
    btn.textContent = `⚡ ${pr.label}`;
    btn.addEventListener('click', () => {
      brState.corrX = pr.x; brState.corrY = pr.y;
      selX.value = pr.x; selY.value = pr.y;
      updateActivePresets(); renderCorrelationSection(); renderLegend(); engine.requestRender();
    });
    presetsWrap.appendChild(btn);
  });

  // Scatter interactions
  const sc = document.getElementById('scatterCanvas');
  const findDot = e => {
    const rect = sc.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    let best = null, bestD2 = 144;
    (brState.scatterDots || []).forEach(d => {
      const d2 = (d.sx - x) ** 2 + (d.sy - y) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = d; }
    });
    return best;
  };
  sc.addEventListener('mousemove', e => {
    const hit = findDot(e);
    const feat = hit ? hit.feat : null;
    if (feat !== engine.hoveredFeature) { engine.hoveredFeature = feat; renderScatterPlot(); engine.requestRender(); }
    if (hit) {
      const ix = getIbgeIndicator(brState.corrX), iy = getIbgeIndicator(brState.corrY);
      sc.title = `${hit.feat.nomePt} (${hit.uf})\n${ix.curto}: ${ix.format(hit.vx)}\n${iy.curto}: ${iy.format(hit.vy)}`;
    } else sc.title = '';
  });
  sc.addEventListener('mouseleave', () => {
    if (engine.hoveredFeature) { engine.hoveredFeature = null; renderScatterPlot(); engine.requestRender(); }
  });
  sc.addEventListener('click', e => {
    const hit = findDot(e);
    if (hit) {
      brState.selectedTI = null;
      engine.selectedFeature = hit.feat;
      renderStateOrTiCard(hit.feat);
      renderScatterPlot();
      engine.focusFeature(hit.feat, 2.5);
    }
  });

  // Regions & Mapa Mudo controls
  document.querySelectorAll('#brLabelModeSeg .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      brState.regionLabelMode = btn.dataset.lbl;
      document.querySelectorAll('#brLabelModeSeg .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      engine.requestRender();
    });
  });
  document.getElementById('btnBrHideAll').addEventListener('click', () => { brState.revealedSet.clear(); engine.requestRender(); });

  // URL Deep-link parameters
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab');
  if (tabParam && ['biomes', 'climates', 'cities', 'choropleth', 'correlation', 'compare', 'regions'].includes(tabParam)) {
    brState.subview = tabParam;
    if (tabParam === 'cities') {
      brState.showCities = true;
      document.getElementById('chkCities').checked = true;
    }
    document.querySelectorAll('#ibgeSubTabs .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === tabParam));
  }
  const indParam = params.get('ind');
  if (indParam && indicators.some(x => x.id === indParam)) {
    brState.indicatorId = indParam;
    selInd.value = indParam;
  }

  engine.openMap('mapa_brasil', false);
})();
