// Motor Cartográfico Compartilhado do GeoAula (2D Cilíndrico, Globo 3D, Touchpad Zoom, Régua Geodésica, Rosa dos Ventos e Loader Offline)
(function () {
  'use strict';

  const MAP_CATALOG = [
    {
      group: 'Visão Global e Continentes',
      items: [
        { key: 'mapa_mundo', title: 'Mapa-Múndi', subtitle: '246 países e territórios', projection: 'miller', isGlobal: true },
        { key: 'mapa_america_do_sul', title: 'América do Sul', subtitle: '14 países e territórios', projection: 'mercator', isRegional: true },
        { key: 'mapa_europa', title: 'Europa', subtitle: '56 países e territórios', projection: 'mercator', isRegional: true }
      ]
    },
    {
      group: 'Américas (Divisões Internas)',
      items: [
        { key: 'mapa_brasil', title: 'Brasil', subtitle: '26 estados + DF', iso3: ['BRA'], projection: 'mercator', hasRegions: true },
        { key: 'mapa_argentina', title: 'Argentina', subtitle: '24 províncias', iso3: ['ARG'], projection: 'mercator' },
        { key: 'mapa_eua', title: 'Estados Unidos', subtitle: '50 estados + D.C.', iso3: ['USA'], projection: 'mercator' },
        { key: 'mapa_mexico', title: 'México', subtitle: '32 estados', iso3: ['MEX'], projection: 'mercator' }
      ]
    },
    {
      group: 'Europa (Divisões Internas)',
      items: [
        { key: 'mapa_alemanha', title: 'Alemanha', subtitle: '16 estados', iso3: ['DEU'], projection: 'mercator' },
        { key: 'mapa_espanha', title: 'Espanha', subtitle: '19 comunidades/cidades', iso3: ['ESP'], projection: 'mercator' },
        { key: 'mapa_franca', title: 'França', subtitle: '14 regiões', iso3: ['FRA'], projection: 'mercator' },
        { key: 'mapa_italia', title: 'Itália', subtitle: '20 regiões', iso3: ['ITA'], projection: 'mercator' },
        { key: 'mapa_portugal', title: 'Portugal', subtitle: '20 distritos e regiões', iso3: ['PRT'], projection: 'mercator' },
        { key: 'mapa_inglaterra', title: 'Reino Unido', subtitle: '12 regiões e nações', iso3: ['GBR', 'ENG', 'SCT', 'WLS', 'NIR'], projection: 'mercator' }
      ]
    },
    {
      group: 'África (Divisões Internas)',
      items: [
        { key: 'mapa_africa_do_sul', title: 'África do Sul', subtitle: '9 províncias', iso3: ['ZAF'], projection: 'mercator' },
        { key: 'mapa_egito', title: 'Egito', subtitle: '27 províncias', iso3: ['EGY'], projection: 'mercator' },
        { key: 'mapa_marrocos', title: 'Marrocos', subtitle: '16 regiões', iso3: ['MAR'], projection: 'mercator' }
      ]
    },
    {
      group: 'Ásia (Divisões Internas)',
      items: [
        { key: 'mapa_arabia_saudita', title: 'Arábia Saudita', subtitle: '13 províncias', iso3: ['SAU'], projection: 'mercator' },
        { key: 'mapa_china', title: 'China', subtitle: '31 províncias e regiões', iso3: ['CHN'], projection: 'mercator' },
        { key: 'mapa_japao', title: 'Japão', subtitle: '47 prefeituras', iso3: ['JPN'], projection: 'mercator' }
      ]
    }
  ];

  const ALL_MAPS = {};
  const ISO3_TO_MAP = {};
  MAP_CATALOG.forEach(g => {
    g.items.forEach(item => {
      ALL_MAPS[item.key] = item;
      if (item.iso3) {
        item.iso3.forEach(code => { ISO3_TO_MAP[code] = item.key; });
      }
    });
  });

  const MAP_BOOKMARKS = {
    mapa_mundo: [
      { label: 'Mundo', worldFull: true },
      { label: 'América do Sul', box: [-85, -56, -32, 14], globeCenter: [-58, -18] },
      { label: 'América do Norte', box: [-168, 7, -52, 72], globeCenter: [-100, 38] },
      { label: 'Europa', box: [-25, 34, 45, 71], globeCenter: [15, 50] },
      { label: 'África', box: [-20, -36, 53, 38], globeCenter: [18, 3] },
      { label: 'Ásia', box: [26, -11, 150, 62], globeCenter: [95, 30] },
      { label: 'Oceania', box: [110, -48, 180, 5], globeCenter: [145, -22] }
    ],
    mapa_america_do_sul: [
      { label: 'Continente', box: [-83, -56, -34, 13] },
      { label: 'Ver Tudo (Ilhas)', fitAll: true }
    ],
    mapa_brasil: [
      { label: 'Brasil Inteiro', fitAll: true },
      { label: 'Norte', regionFilter: 'Norte' },
      { label: 'Nordeste', regionFilter: 'Nordeste' },
      { label: 'Centro-Oeste', regionFilter: 'Centro-Oeste' },
      { label: 'Sudeste', regionFilter: 'Sudeste' },
      { label: 'Sul', regionFilter: 'Sul' }
    ],
    mapa_eua: [
      { label: 'EUA Continental', continentalOnly: true },
      { label: 'Alasca', box: [-172, 52, -129, 72] },
      { label: 'Havaí', box: [-161, 18.5, -154.5, 22.6] },
      { label: 'Ver Tudo', fitAll: true }
    ],
    mapa_portugal: [
      { label: 'Continente', continentalOnly: true },
      { label: 'Açores', box: [-31.5, 36.8, -24.8, 39.9] },
      { label: 'Madeira', box: [-17.4, 32.3, -16.1, 33.2] },
      { label: 'Ver Tudo', fitAll: true }
    ],
    mapa_espanha: [
      { label: 'Península e Baleares', continentalOnly: true },
      { label: 'Ilhas Canárias', box: [-18.4, 27.5, -13.2, 29.5] },
      { label: 'Ceuta e Melilla', box: [-5.6, 35.1, -2.7, 36.1] },
      { label: 'Ver Tudo', fitAll: true }
    ]
  };

  const CONTINENT_COLORS_LIGHT = {
    'América do Sul': '#34d399', 'América do Norte': '#6ee7b7', 'Europa': '#93c5fd',
    'África': '#fcd34d', 'Ásia': '#fca5a5', 'Oceania': '#c4b5fd', 'Antártida': '#e2e8f0', 'Oceanos': '#a5f3fc'
  };
  const CONTINENT_COLORS_DARK = {
    'América do Sul': '#059669', 'América do Norte': '#0d9488', 'Europa': '#2563eb',
    'África': '#d97706', 'Ásia': '#dc2626', 'Oceania': '#7c3aed', 'Antártida': '#334155', 'Oceanos': '#0891b2'
  };
  const POLITICAL_LIGHT = ['#93c5fd', '#86efac', '#fde68a', '#fca5a5', '#c4b5fd', '#67e8f9', '#fdba74', '#f9a8d4'];
  const POLITICAL_DARK  = ['#1d4ed8', '#15803d', '#b45309', '#b91c1c', '#6d28d9', '#0e7490', '#c2410c', '#9d174d'];

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const TWO_PI = Math.PI * 2;
  const EARTH_RADIUS_KM = 6371;

  const rawCache = {};
  const pendingScriptCallbacks = {};
  window.__receiveGeoJSON = function (key, data) {
    rawCache[key] = data;
    if (pendingScriptCallbacks[key]) {
      const cbs = pendingScriptCallbacks[key];
      delete pendingScriptCallbacks[key];
      cbs.forEach(fn => fn(data));
    }
  };

  function wrapPi(rad) { return ((rad + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI; }
  function wrap180(deg) { return ((deg + 180) % 360 + 360) % 360 - 180; }

  function projectPoint(lon, lat, projType) {
    const x = lon * DEG2RAD;
    if (projType === 'miller') {
      const cLat = Math.max(-89.5, Math.min(89.5, lat));
      return [x, -1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * cLat * DEG2RAD))];
    } else {
      const cLat = Math.max(-85.0, Math.min(85.0, lat));
      return [x, -Math.log(Math.tan(Math.PI / 4 + 0.5 * cLat * DEG2RAD))];
    }
  }

  function unprojectPoint(x, y, projType) {
    const lon = wrap180(x * RAD2DEG);
    const lat = (projType === 'miller')
      ? (2.5 * (Math.atan(Math.exp(-0.8 * y)) - Math.PI / 4)) * RAD2DEG
      : (2 * (Math.atan(Math.exp(-y)) - Math.PI / 4)) * RAD2DEG;
    return [lon, lat];
  }

  function pointInRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > y) !== (yj > y)) &&
        (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function haversineKm(lon1, lat1, lon2, lat2) {
    const p1 = lat1 * DEG2RAD, p2 = lat2 * DEG2RAD;
    const dp = (lat2 - lat1) * DEG2RAD, dl = (lon2 - lon1) * DEG2RAD;
    const a = Math.sin(dp * 0.5) ** 2 + Math.cos(p1) * Math.cos(p2) * (Math.sin(dl * 0.5) ** 2);
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function sampleGreatCircle(lon1, lat1, lon2, lat2, steps = 72) {
    const lam1 = lon1 * DEG2RAD, phi1 = lat1 * DEG2RAD;
    const lam2 = lon2 * DEG2RAD, phi2 = lat2 * DEG2RAD;
    const v1 = [Math.cos(phi1) * Math.cos(lam1), Math.cos(phi1) * Math.sin(lam1), Math.sin(phi1)];
    const v2 = [Math.cos(phi2) * Math.cos(lam2), Math.cos(phi2) * Math.sin(lam2), Math.sin(phi2)];
    const omega = Math.acos(Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2])));
    const sinOmega = Math.sin(omega);
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let x, y, z;
      if (sinOmega < 1e-6) { x = v1[0]; y = v1[1]; z = v1[2]; }
      else {
        const a = Math.sin((1 - t) * omega) / sinOmega;
        const b = Math.sin(t * omega) / sinOmega;
        x = a * v1[0] + b * v2[0]; y = a * v1[1] + b * v2[1]; z = a * v1[2] + b * v2[2];
      }
      pts.push([Math.atan2(y, x) * RAD2DEG, Math.asin(Math.max(-1, Math.min(1, z))) * RAD2DEG]);
    }
    return pts;
  }

  function getThermalZone(lat) {
    const a = Math.abs(lat);
    if (a <= 23.436) return 'Zona Tropical (Intertropical)';
    if (a <= 66.563) return lat > 0 ? 'Zona Temperada do Norte' : 'Zona Temperada do Sul';
    return lat > 0 ? 'Zona Polar Ártica' : 'Zona Polar Antártica';
  }

  function formatCoord(val, posChar, negChar) { return `${Math.abs(val).toFixed(1)}° ${val >= 0 ? posChar : negChar}`; }
  function getSolarUtcOffset(lon) { const off = Math.round(wrap180(lon) / 15); return off === 0 ? 0 : off; }
  function formatUtcOffset(off) { return off === 0 ? 'UTC±0' : (off > 0 ? `UTC+${off}` : `UTC−${Math.abs(off)}`); }
  function escapeHtml(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\x22/g, '&quot;'); }
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = copy[i]; copy[i] = copy[j]; copy[j] = t;
    }
    return copy;
  }

  function getSavedTheme() {
    try { return localStorage.getItem('geoaula_theme') || 'light'; } catch (e) { return 'light'; }
  }
  function saveTheme(t) {
    try { localStorage.setItem('geoaula_theme', t); } catch (e) {}
  }

  function loadGeoJSON(key) {
    if (rawCache[key]) return Promise.resolve(rawCache[key]);
    if (window.__MAPAS_GEOJSON__ && window.__MAPAS_GEOJSON__[key]) {
      rawCache[key] = window.__MAPAS_GEOJSON__[key];
      return Promise.resolve(rawCache[key]);
    }
    const tryScript = () => new Promise((resolve, reject) => {
      if (rawCache[key]) return resolve(rawCache[key]);
      if (!pendingScriptCallbacks[key]) pendingScriptCallbacks[key] = [];
      pendingScriptCallbacks[key].push(resolve);
      const s = document.createElement('script');
      s.src = `mapas_js/${key}.js`;
      s.async = true;
      s.onload = () => {
        if (!rawCache[key] && window.__MAPAS_GEOJSON__ && window.__MAPAS_GEOJSON__[key]) {
          window.__receiveGeoJSON(key, window.__MAPAS_GEOJSON__[key]);
        }
        if (!rawCache[key]) {
          delete pendingScriptCallbacks[key];
          reject(new Error(`Arquivo mapas_js/${key}.js carregou sem registrar dados.`));
        }
      };
      s.onerror = () => {
        delete pendingScriptCallbacks[key];
        reject(new Error(`Não foi possível carregar ${key}`));
      };
      document.head.appendChild(s);
    });
    if (window.location.protocol === 'file:') return tryScript();
    return fetch(`mapas/${key}.geojson`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { rawCache[key] = d; return d; })
      .catch(() => tryScript());
  }

  function buildFeatures(geojson, mapKey) {
    const meta = ALL_MAPS[mapKey];
    const proj = meta.projection || 'mercator';
    const countryProfile = (window.PAISES_DETALHADOS && window.PAISES_DETALHADOS[mapKey]) || null;
    const subdivCapitals = (countryProfile && countryProfile.capitaisSubdiv) || {};
    const out = [];

    geojson.features.forEach((rawFeat, idx) => {
      const geom = rawFeat.geometry;
      if (!geom || !geom.coordinates) return;
      const props = rawFeat.properties || {};
      const rawPolys = geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates];
      const projPolys = [];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
      let approxArea = 0;
      const polyMetaList = [];

      rawPolys.forEach(poly => {
        const rings = [];
        let pMinX = Infinity, pMinY = Infinity, pMaxX = -Infinity, pMaxY = -Infinity;
        let pMinLon = Infinity, pMinLat = Infinity, pMaxLon = -Infinity, pMaxLat = -Infinity;
        let outerArea = 0;

        poly.forEach((ring, rIdx) => {
          const pRing = new Array(ring.length);
          let ringArea = 0;
          for (let i = 0; i < ring.length; i++) {
            const lon = ring[i][0], lat = ring[i][1];
            if (lon < minLon) minLon = lon; if (lon > maxLon) maxLon = lon;
            if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat;
            if (lon < pMinLon) pMinLon = lon; if (lon > pMaxLon) pMaxLon = lon;
            if (lat < pMinLat) pMinLat = lat; if (lat > pMaxLat) pMaxLat = lat;

            const pt = projectPoint(lon, lat, proj);
            pRing[i] = pt;
            if (pt[0] < minX) minX = pt[0]; if (pt[0] > maxX) maxX = pt[0];
            if (pt[1] < minY) minY = pt[1]; if (pt[1] > maxY) maxY = pt[1];
            if (pt[0] < pMinX) pMinX = pt[0]; if (pt[0] > pMaxX) pMaxX = pt[0];
            if (pt[1] < pMinY) pMinY = pt[1]; if (pt[1] > pMaxY) pMaxY = pt[1];
            if (i > 0) ringArea += (pRing[i - 1][0] * pt[1] - pt[0] * pRing[i - 1][1]);
          }
          if (rIdx === 0) { outerArea = Math.abs(ringArea) * 0.5; approxArea += outerArea; }
          rings.push(pRing);
        });
        projPolys.push(rings);
        if (Number.isFinite(pMinLon)) {
          polyMetaList.push({ area: outerArea, geoBox: [pMinLon, pMinLat, pMaxLon, pMaxLat], projBox: [pMinX, pMinY, pMaxX, pMaxY] });
        }
      });

      let focusBbox = [minX, minY, maxX, maxY];
      let focusGeoBbox = [minLon, minLat, maxLon, maxLat];
      if (polyMetaList.length > 1) {
        polyMetaList.sort((a, b) => b.area - a.area);
        const kept = [polyMetaList[0]];
        const usedIdx = new Set([0]);
        let changed = true;
        while (changed) {
          changed = false;
          let c0 = Infinity, c1 = Infinity, c2 = -Infinity, c3 = -Infinity;
          for (let k = 0; k < kept.length; k++) {
            const gb = kept[k].geoBox;
            if (gb[0] < c0) c0 = gb[0]; if (gb[1] < c1) c1 = gb[1];
            if (gb[2] > c2) c2 = gb[2]; if (gb[3] > c3) c3 = gb[3];
          }
          for (let k = 1; k < polyMetaList.length; k++) {
            if (usedIdx.has(k)) continue;
            const gb = polyMetaList[k].geoBox;
            const gapLon = Math.max(0, c0 - gb[2], gb[0] - c2);
            const gapLat = Math.max(0, c1 - gb[3], gb[1] - c3);
            if (Math.max(gapLon, gapLat) <= 7.5) { kept.push(polyMetaList[k]); usedIdx.add(k); changed = true; }
          }
        }
        let fx0 = Infinity, fy0 = Infinity, fx1 = -Infinity, fy1 = -Infinity;
        let gl0 = Infinity, ga0 = Infinity, gl1 = -Infinity, ga1 = -Infinity;
        kept.forEach(it => {
          if (it.projBox[0] < fx0) fx0 = it.projBox[0]; if (it.projBox[1] < fy0) fy0 = it.projBox[1];
          if (it.projBox[2] > fx1) fx1 = it.projBox[2]; if (it.projBox[3] > fy1) fy1 = it.projBox[3];
          if (it.geoBox[0] < gl0) gl0 = it.geoBox[0]; if (it.geoBox[1] < ga0) ga0 = it.geoBox[1];
          if (it.geoBox[2] > gl1) gl1 = it.geoBox[2]; if (it.geoBox[3] > ga1) ga1 = it.geoBox[3];
        });
        focusBbox = [fx0, fy0, fx1, fy1];
        focusGeoBbox = [gl0, ga0, gl1, ga1];
      }

      const labelLon = typeof props.label_lon === 'number' ? props.label_lon : (minLon + maxLon) * 0.5;
      const labelLat = typeof props.label_lat === 'number' ? props.label_lat : (minLat + maxLat) * 0.5;
      const labelPt = projectPoint(labelLon, labelLat, proj);
      const iso3 = props.iso_a3 || null;
      const fid = props.id || null;
      const code = props.sigla || props.iso_a2 || props.iso_a3 || props.id || '';
      const uid = `${mapKey}::${fid || iso3 || props.nome || idx}`;
      const drillTarget = iso3 && ISO3_TO_MAP[iso3] ? ISO3_TO_MAP[iso3] : null;

      // Enrich capital from subdivision dictionary or country dossier
      let capital = props.capital || (fid && subdivCapitals[fid]) || null;
      if (!capital && iso3 && window.ISO3_PAIS_DETALHADO && window.ISO3_PAIS_DETALHADO[iso3]) {
        capital = window.ISO3_PAIS_DETALHADO[iso3].capital;
      }

      const nameStr = props.nome || String(idx);
      let hash = idx * 7;
      for (let c = 0; c < nameStr.length; c++) hash = (hash * 31 + nameStr.charCodeAt(c)) >>> 0;

      out.push({
        uid, idx, fid, props,
        nomePt: props.nome || 'Sem nome',
        nomeLocal: props.nome_local || props.nome_original || props.nome || '',
        nomeEn: props.nome_en || props.nome_original || props.nome || '',
        code, iso3,
        continente: props.continente || null,
        regiao: props.regiao || null,
        capital,
        continental: props.continental !== false,
        drillTarget,
        rawPolys, projPolys,
        bbox: [minX, minY, maxX, maxY],
        focusBbox,
        geoBbox: [minLon, minLat, maxLon, maxLat],
        focusGeoBbox,
        area: approxArea,
        labelLon, labelLat, labelPt,
        colorIdx: hash % 8
      });
    });

    return out;
  }

  // ==================== ENGINE FACTORY ====================
  function createMapEngine(opts) {
    const appEl = document.getElementById('app');
    const canvas = document.getElementById('mapCanvas');
    const ctx = canvas.getContext('2d');
    const mapStage = document.getElementById('mapStage');
    const tooltipEl = document.getElementById('mapTooltip');
    const loadingEl = document.getElementById('loadingOverlay');
    const mapTitleStatus = document.getElementById('mapTitleStatus');
    const coordReadout = document.getElementById('coordReadout');
    const compassRose = document.getElementById('compassRose');

    const engine = {
      currentMapKey: opts.initialMap || 'mapa_mundo',
      previousMapKey: null,
      features: [],
      projection: 'miller',
      theme: getSavedTheme(),
      showLines: true,
      worldCenterLon: 0,
      southUp: false,
      globeMode: false,
      globe: { lon: -40, lat: -10, zoom: 1.0 },
      globeAnim: null,
      hoveredFeature: null,
      selectedFeature: null,
      camera: { cx: 0, cy: 0, scale: 200 },
      minScale: 40,
      maxScale: 45000,
      anim: null,
      ruler: { active: false, pointA: null, pointB: null, hoverPt: null },
      live: {
        role: null, // 'teacher' | 'student' | null
        roomCode: '',
        studentName: '',
        studentColor: '#2563eb',
        showStudentNames: true,
        pins: [], // { studentName, color, lon, lat, territory, ts }
        bc: null,
        peer: null,
        conns: []
      },
      callbacks: opts
    };

    appEl.classList.toggle('theme-dark', engine.theme === 'dark');
    appEl.classList.toggle('theme-light', engine.theme !== 'dark');

    function isGlobeActive() {
      return engine.globeMode && engine.currentMapKey === 'mapa_mundo';
    }

    function worldToScreen(wx, wy) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const dir = engine.southUp ? -1 : 1;
      return [
        (wx - engine.camera.cx) * engine.camera.scale * dir + w * 0.5,
        (wy - engine.camera.cy) * engine.camera.scale * dir + h * 0.5
      ];
    }

    function screenToWorld(sx, sy) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const dir = engine.southUp ? -1 : 1;
      return [
        (sx - w * 0.5) / (engine.camera.scale * dir) + engine.camera.cx,
        (sy - h * 0.5) / (engine.camera.scale * dir) + engine.camera.cy
      ];
    }

    function getGlobeMetrics() {
      const w = canvas.clientWidth, h = canvas.clientHeight - 24;
      return { cx: w * 0.5, cy: h * 0.5 + 4, r: Math.min(w, h) * 0.42 * engine.globe.zoom };
    }

    function lonLatToGlobeXYZ(lon, lat, cLonSin, cLonCos, cLatSin, cLatCos, dir) {
      const lam = lon * DEG2RAD, phi = lat * DEG2RAD;
      const sinPhi = Math.sin(phi), cosPhi = Math.cos(phi);
      const sinLam = Math.sin(lam), cosLam = Math.cos(lam);
      const sinDL = sinLam * cLonCos - cosLam * cLonSin;
      const cosDL = cosLam * cLonCos + sinLam * cLonSin;
      return [
        cosPhi * sinDL * dir,
        -(cLatCos * sinPhi - cLatSin * cosPhi * cosDL) * dir,
        cLatSin * sinPhi + cLatCos * cosPhi * cosDL
      ];
    }

    function screenToLonLat(sx, sy) {
      if (isGlobeActive()) {
        const gm = getGlobeMetrics();
        const dir = engine.southUp ? -1 : 1;
        const nx = ((sx - gm.cx) / gm.r) * dir;
        const ny = -((sy - gm.cy) / gm.r) * dir;
        const rho2 = nx * nx + ny * ny;
        if (rho2 > 1) return null;
        const z = Math.sqrt(Math.max(0, 1 - rho2));
        const phi0 = engine.globe.lat * DEG2RAD, lam0 = engine.globe.lon * DEG2RAD;
        const sinPhi0 = Math.sin(phi0), cosPhi0 = Math.cos(phi0);
        const lat = Math.asin(Math.max(-1, Math.min(1, z * sinPhi0 + ny * cosPhi0))) * RAD2DEG;
        const lon = wrap180((lam0 + Math.atan2(nx, z * cosPhi0 - ny * sinPhi0)) * RAD2DEG);
        return [lon, lat];
      }
      const [wx, wy] = screenToWorld(sx, sy);
      if (engine.currentMapKey === 'mapa_mundo') {
        const cRad = engine.worldCenterLon * DEG2RAD;
        if (wx < cRad - Math.PI || wx > cRad + Math.PI) return null;
      }
      const [lon, lat] = unprojectPoint(wx, wy, engine.projection);
      if (lat < -89 || lat > 89) return null;
      return [lon, lat];
    }

    function lonLatToScreen(lon, lat) {
      if (isGlobeActive()) {
        const gm = getGlobeMetrics();
        const dir = engine.southUp ? -1 : 1;
        const lam0 = engine.globe.lon * DEG2RAD, phi0 = engine.globe.lat * DEG2RAD;
        const [x, y, z] = lonLatToGlobeXYZ(lon, lat, Math.sin(lam0), Math.cos(lam0), Math.sin(phi0), Math.cos(phi0), dir);
        return [gm.cx + x * gm.r, gm.cy + y * gm.r, z >= 0];
      }
      let [wx, wy] = projectPoint(lon, lat, engine.projection);
      if (engine.currentMapKey === 'mapa_mundo') {
        const cRad = engine.worldCenterLon * DEG2RAD;
        wx = cRad + wrapPi(wx - cRad);
      }
      const [sx, sy] = worldToScreen(wx, wy);
      return [sx, sy, true];
    }

    function computeWorldBoxFromLonLat(minLon, minLat, maxLon, maxLat) {
      const p1 = projectPoint(minLon, maxLat, engine.projection);
      const p2 = projectPoint(maxLon, minLat, engine.projection);
      if (engine.currentMapKey === 'mapa_mundo') {
        const cRad = engine.worldCenterLon * DEG2RAD;
        const midLon = (minLon + maxLon) * 0.5;
        const spanRad = (maxLon - minLon) * DEG2RAD;
        const midWx = cRad + wrapPi(midLon * DEG2RAD - cRad);
        return [midWx - spanRad * 0.5, Math.min(p1[1], p2[1]), midWx + spanRad * 0.5, Math.max(p1[1], p2[1])];
      }
      return [Math.min(p1[0], p2[0]), Math.min(p1[1], p2[1]), Math.max(p1[0], p2[0]), Math.max(p1[1], p2[1])];
    }

    function getDefaultWorldBox(mapKey, features) {
      if (mapKey === 'mapa_mundo') {
        const cRad = engine.worldCenterLon * DEG2RAD;
        const [, yTop] = projectPoint(0, 76, 'miller');
        const [, yBot] = projectPoint(0, -58, 'miller');
        return [cRad - Math.PI * 0.98, Math.min(yTop, yBot), cRad + Math.PI * 0.98, Math.max(yTop, yBot)];
      }
      if (mapKey === 'mapa_america_do_sul') return computeWorldBoxFromLonLat(-83, -56, -34, 13);
      const subset = features.filter(f => f.continental);
      const list = subset.length > 0 ? subset : features;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      list.forEach(f => {
        if (f.bbox[0] < minX) minX = f.bbox[0]; if (f.bbox[1] < minY) minY = f.bbox[1];
        if (f.bbox[2] > maxX) maxX = f.bbox[2]; if (f.bbox[3] > maxY) maxY = f.bbox[3];
      });
      return [minX, minY, maxX, maxY];
    }

    function fitWorldBox(box, animate = true, padding = 44, topOffsetPx = 0) {
      const w = Math.max(200, canvas.clientWidth - padding * 2);
      const h = Math.max(160, canvas.clientHeight - padding * 2 - 28 - topOffsetPx);
      const bw = Math.max(0.0005, box[2] - box[0]), bh = Math.max(0.0005, box[3] - box[1]);
      const rawScale = Math.min(w / bw, h / bh);
      const targetScale = Math.max(engine.minScale || 30, Math.min(engine.maxScale || 45000, rawScale));
      const targetCx = (box[0] + box[2]) * 0.5;
      const midY = (box[1] + box[3]) * 0.5;
      const dir = engine.southUp ? -1 : 1;
      const targetCy = midY - (topOffsetPx * 0.48) / (targetScale * dir);

      if (!animate) {
        engine.anim = null;
        engine.camera.cx = targetCx; engine.camera.cy = targetCy; engine.camera.scale = targetScale;
        requestRender();
        return;
      }
      engine.anim = {
        startCx: engine.camera.cx, startCy: engine.camera.cy, startScale: engine.camera.scale,
        endCx: targetCx, endCy: targetCy, endScale: targetScale,
        startTime: performance.now(), duration: 420
      };
      requestRender();
    }

    function flyGlobeTo(targetLon, targetLat, targetZoom = null) {
      const dLon = wrap180(targetLon - engine.globe.lon);
      engine.globeAnim = {
        startLon: engine.globe.lon, startLat: engine.globe.lat, startZoom: engine.globe.zoom,
        endLon: engine.globe.lon + dLon, endLat: Math.max(-75, Math.min(75, targetLat)),
        endZoom: targetZoom !== null ? targetZoom : engine.globe.zoom,
        startTime: performance.now(), duration: 520
      };
      requestRender();
    }

    function focusFeature(feat, extraMargin = 1.8, topBannerOffset = 0) {
      const gBox = feat.focusGeoBbox || feat.geoBbox;
      const pBox = feat.focusBbox || feat.bbox;
      if (isGlobeActive()) {
        const spanDeg = Math.max(8, gBox[2] - gBox[0], gBox[3] - gBox[1]);
        const z = Math.max(1.0, Math.min(4.2, 55 / (spanDeg * extraMargin * 0.5)));
        flyGlobeTo((gBox[0] + gBox[2]) * 0.5, (gBox[1] + gBox[3]) * 0.5, z);
        return;
      }
      const meta = ALL_MAPS[engine.currentMapKey];
      const minSpan = (meta && (meta.isGlobal || meta.isRegional)) ? 0.14 : 0.015;
      const bw = Math.max(minSpan, (pBox[2] - pBox[0]) * extraMargin);
      const bh = Math.max(minSpan, (pBox[3] - pBox[1]) * extraMargin);
      let cx = (pBox[0] + pBox[2]) * 0.5;
      if (engine.currentMapKey === 'mapa_mundo') {
        const cRad = engine.worldCenterLon * DEG2RAD;
        cx = cRad + wrapPi(cx - cRad);
      }
      const cy = (pBox[1] + pBox[3]) * 0.5;
      fitWorldBox([cx - bw * 0.5, cy - bh * 0.5, cx + bw * 0.5, cy + bh * 0.5], true, 54, topBannerOffset);
    }

    function hitTestFeature(sx, sy) {
      let wx, wy;
      if (isGlobeActive()) {
        const ll = screenToLonLat(sx, sy);
        if (!ll) return null;
        [wx, wy] = projectPoint(ll[0], ll[1], engine.projection);
      } else {
        [wx, wy] = screenToWorld(sx, sy);
        if (engine.currentMapKey === 'mapa_mundo') {
          const cRad = engine.worldCenterLon * DEG2RAD;
          if (wx < cRad - Math.PI || wx > cRad + Math.PI) return null;
          wx = wrapPi(wx);
        }
      }
      for (let i = engine.features.length - 1; i >= 0; i--) {
        const f = engine.features[i];
        const b = f.bbox;
        if (wx < b[0] || wx > b[2] || wy < b[1] || wy > b[3]) continue;
        for (let p = 0; p < f.projPolys.length; p++) {
          const rings = f.projPolys[p];
          if (pointInRing(wx, wy, rings[0])) {
            let inHole = false;
            for (let h = 1; h < rings.length; h++) {
              if (pointInRing(wx, wy, rings[h])) { inHole = true; break; }
            }
            if (!inHole) return f;
          }
        }
      }
      let best = null, bestD2 = 81;
      for (let i = 0; i < engine.features.length; i++) {
        const f = engine.features[i];
        const [lx, ly, vis] = lonLatToScreen(f.labelLon, f.labelLat);
        if (!vis) continue;
        const d2 = (sx - lx) ** 2 + (sy - ly) ** 2;
        if (d2 < bestD2) { bestD2 = d2; best = f; }
      }
      return best;
    }

    // ==================== RENDERING ====================
    let renderQueued = false;
    function requestRender() {
      if (!renderQueued) { renderQueued = true; requestAnimationFrame(renderFrame); }
    }

    function traceFeaturePath2D(feat, xOffset = 0) {
      const scale = engine.camera.scale * (engine.southUp ? -1 : 1);
      const cx = engine.camera.cx, cy = engine.camera.cy;
      const halfW = canvas.clientWidth * 0.5, halfH = canvas.clientHeight * 0.5;
      for (let p = 0; p < feat.projPolys.length; p++) {
        const rings = feat.projPolys[p];
        for (let r = 0; r < rings.length; r++) {
          const ring = rings[r];
          if (!ring.length) continue;
          ctx.moveTo((ring[0][0] + xOffset - cx) * scale + halfW, (ring[0][1] - cy) * scale + halfH);
          for (let i = 1; i < ring.length; i++) {
            ctx.lineTo((ring[i][0] + xOffset - cx) * scale + halfW, (ring[i][1] - cy) * scale + halfH);
          }
          ctx.closePath();
        }
      }
    }

    function draw2DGraticuleAndParallels(w, h) {
      if (!engine.showLines) return;
      const css = getComputedStyle(appEl);
      const graticuleColor = css.getPropertyValue('--graticule').trim();
      const equatorColor = css.getPropertyValue('--equator').trim();
      const tropicColor = css.getPropertyValue('--tropic').trim();
      const polarColor = css.getPropertyValue('--polar').trim();

      const [pAx] = screenToWorld(0, 0);
      const [pBx] = screenToWorld(w, h);
      const minWx = Math.min(pAx, pBx), maxWx = Math.max(pAx, pBx);
      const spanLonDeg = Math.min(360, (maxWx - minWx) * RAD2DEG);
      let step = 30;
      if (spanLonDeg < 15) step = 2;
      else if (spanLonDeg < 40) step = 5;
      else if (spanLonDeg < 95) step = 10;
      else if (spanLonDeg < 180) step = 15;

      ctx.save();
      ctx.strokeStyle = graticuleColor;
      ctx.lineWidth = 1;

      const minLonLoop = Math.floor((minWx * RAD2DEG) / step) * step;
      const maxLonLoop = Math.ceil((maxWx * RAD2DEG) / step) * step;
      for (let lon = minLonLoop; lon <= maxLonLoop; lon += step) {
        if (wrap180(lon) === 0) continue;
        const [sx] = worldToScreen(lon * DEG2RAD, 0);
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, h); ctx.stroke();
      }
      for (let lat = -80; lat <= 80; lat += step) {
        if (lat === 0) continue;
        const [, wy] = projectPoint(0, lat, engine.projection);
        const [, sy] = worldToScreen(0, wy);
        if (sy < 0 || sy > h) continue;
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(w, sy); ctx.stroke();
      }

      const specials = [
        { lat: 0, label: 'Linha do Equador (0°)', color: equatorColor, dash: [6, 4], width: 1.6 },
        { lat: 23.436, label: 'Trópico de Câncer (23,5° N)', color: tropicColor, dash: [4, 4], width: 1.3 },
        { lat: -23.436, label: 'Trópico de Capricórnio (23,5° S)', color: tropicColor, dash: [4, 4], width: 1.3 },
        { lat: 66.563, label: 'Círculo Polar Ártico (66,5° N)', color: polarColor, dash: [3, 4], width: 1.2 },
        { lat: -66.563, label: 'Círculo Polar Antártico (66,5° S)', color: polarColor, dash: [3, 4], width: 1.2 }
      ];
      ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
      specials.forEach(sp => {
        const [, wy] = projectPoint(0, sp.lat, engine.projection);
        const [, sy] = worldToScreen(0, wy);
        if (sy < 24 || sy > h - 40) return;
        ctx.strokeStyle = sp.color; ctx.lineWidth = sp.width; ctx.setLineDash(sp.dash);
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(w, sy); ctx.stroke();
        ctx.setLineDash([]); ctx.fillStyle = sp.color; ctx.fillText(sp.label, 14, sy - 5);
      });

      let gWx = 0;
      if (engine.currentMapKey === 'mapa_mundo') {
        const cRad = engine.worldCenterLon * DEG2RAD;
        gWx = cRad + wrapPi(-cRad);
      }
      const [gSx] = worldToScreen(gWx, 0);
      if (gSx > 20 && gSx < w - 20) {
        ctx.strokeStyle = equatorColor; ctx.lineWidth = 1.3; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(gSx, 0); ctx.lineTo(gSx, h); ctx.stroke();
        ctx.setLineDash([]); ctx.fillStyle = equatorColor; ctx.fillText('Greenwich (0°)', gSx + 5, h - 44);
      }
      ctx.restore();
    }

    function clipRingToFrontHemisphere(pts3D) {
      const n = pts3D.length;
      if (n < 3) return null;
      let allFront = true, allBack = true;
      for (let i = 0; i < n; i++) {
        if (pts3D[i][2] >= 0) allBack = false; else allFront = false;
      }
      if (allBack) return null;
      if (allFront) return pts3D;
      const clipped = [];
      for (let i = 0; i < n; i++) {
        const a = pts3D[i], b = pts3D[(i + 1) % n];
        const aIn = a[2] >= 0, bIn = b[2] >= 0;
        if (aIn && bIn) clipped.push(b);
        else if (aIn && !bIn) {
          const t = a[2] / (a[2] - b[2]);
          const ix = a[0] + t * (b[0] - a[0]), iy = a[1] + t * (b[1] - a[1]);
          const len = Math.hypot(ix, iy) || 1;
          clipped.push([ix / len, iy / len, 0, true]);
        } else if (!aIn && bIn) {
          const t = a[2] / (a[2] - b[2]);
          const ix = a[0] + t * (b[0] - a[0]), iy = a[1] + t * (b[1] - a[1]);
          const len = Math.hypot(ix, iy) || 1;
          const entry = [ix / len, iy / len, 0, false];
          if (clipped.length > 0 && clipped[clipped.length - 1][3]) {
            const prev = clipped[clipped.length - 1];
            const ang1 = Math.atan2(prev[1], prev[0]), ang2 = Math.atan2(entry[1], entry[0]);
            const dAng = wrapPi(ang2 - ang1);
            for (let s = 1; s < 10; s++) {
              const ang = ang1 + (dAng * s) / 10;
              clipped.push([Math.cos(ang), Math.sin(ang), 0]);
            }
          }
          clipped.push(entry); clipped.push(b);
        }
      }
      if (clipped.length >= 2 && clipped[clipped.length - 1][3] && clipped[0][2] === 0) {
        const prev = clipped[clipped.length - 1], first = clipped[0];
        const ang1 = Math.atan2(prev[1], prev[0]), ang2 = Math.atan2(first[1], first[0]);
        const dAng = wrapPi(ang2 - ang1);
        for (let s = 1; s < 10; s++) {
          const ang = ang1 + (dAng * s) / 10;
          clipped.push([Math.cos(ang), Math.sin(ang), 0]);
        }
      }
      return clipped.length >= 3 ? clipped : null;
    }

    function render3DGlobe(w, h, strokeColor) {
      const gm = getGlobeMetrics();
      const isDark = engine.theme === 'dark';
      const dir = engine.southUp ? -1 : 1;
      const lam0 = engine.globe.lon * DEG2RAD, phi0 = engine.globe.lat * DEG2RAD;
      const cLonSin = Math.sin(lam0), cLonCos = Math.cos(lam0);
      const cLatSin = Math.sin(phi0), cLatCos = Math.cos(phi0);

      const traceFeat = feat => {
        let drawn = false;
        for (let p = 0; p < feat.rawPolys.length; p++) {
          const rings = feat.rawPolys[p];
          for (let r = 0; r < rings.length; r++) {
            const rawRing = rings[r];
            const stride = rawRing.length > 400 ? 2 : 1;
            const pts3D = [];
            for (let i = 0; i < rawRing.length; i += stride) {
              pts3D.push(lonLatToGlobeXYZ(rawRing[i][0], rawRing[i][1], cLonSin, cLonCos, cLatSin, cLatCos, dir));
            }
            const vis = clipRingToFrontHemisphere(pts3D);
            if (!vis) continue;
            drawn = true;
            ctx.moveTo(gm.cx + vis[0][0] * gm.r, gm.cy + vis[0][1] * gm.r);
            for (let i = 1; i < vis.length; i++) ctx.lineTo(gm.cx + vis[i][0] * gm.r, gm.cy + vis[i][1] * gm.r);
            ctx.closePath();
          }
        }
        return drawn;
      };

      ctx.save();
      const haloGrad = ctx.createRadialGradient(gm.cx, gm.cy, gm.r * 0.94, gm.cx, gm.cy, gm.r * 1.09);
      haloGrad.addColorStop(0, isDark ? 'rgba(56, 189, 248, 0.26)' : 'rgba(37, 99, 235, 0.18)');
      haloGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath(); ctx.arc(gm.cx, gm.cy, gm.r * 1.09, 0, TWO_PI); ctx.fill();

      ctx.beginPath(); ctx.arc(gm.cx, gm.cy, gm.r, 0, TWO_PI);
      const oceanGrad = ctx.createRadialGradient(gm.cx - gm.r * 0.3, gm.cy - gm.r * 0.3, gm.r * 0.1, gm.cx, gm.cy, gm.r);
      if (isDark) { oceanGrad.addColorStop(0, '#16325b'); oceanGrad.addColorStop(1, '#091526'); }
      else { oceanGrad.addColorStop(0, '#eff6ff'); oceanGrad.addColorStop(0.55, '#bfdbfe'); oceanGrad.addColorStop(1, '#93c5fd'); }
      ctx.fillStyle = oceanGrad; ctx.fill(); ctx.clip();

      if (engine.showLines) {
        const css = getComputedStyle(appEl);
        const strokeCurve = (pts, col, lw, dash = []) => {
          ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath();
          let down = false;
          for (let i = 0; i < pts.length; i++) {
            const [x, y, z] = lonLatToGlobeXYZ(pts[i][0], pts[i][1], cLonSin, cLonCos, cLatSin, cLatCos, dir);
            if (z >= 0) {
              const sx = gm.cx + x * gm.r, sy = gm.cy + y * gm.r;
              if (!down) { ctx.moveTo(sx, sy); down = true; } else ctx.lineTo(sx, sy);
            } else down = false;
          }
          ctx.stroke(); ctx.restore();
        };
        const gc = css.getPropertyValue('--graticule').trim();
        for (let lon = -180; lon < 180; lon += 30) {
          if (lon === 0) continue;
          const pts = []; for (let lat = -85; lat <= 85; lat += 5) pts.push([lon, lat]);
          strokeCurve(pts, gc, 1);
        }
        for (let lat = -60; lat <= 60; lat += 30) {
          if (lat === 0) continue;
          const pts = []; for (let lon = -180; lon <= 180; lon += 5) pts.push([lon, lat]);
          strokeCurve(pts, gc, 1);
        }
        const eq = css.getPropertyValue('--equator').trim(), tr = css.getPropertyValue('--tropic').trim(), po = css.getPropertyValue('--polar').trim();
        [[0, eq, 1.7, [6, 4]], [23.436, tr, 1.3, [4, 4]], [-23.436, tr, 1.3, [4, 4]], [66.563, po, 1.2, [3, 4]], [-66.563, po, 1.2, [3, 4]]].forEach(sp => {
          const pts = []; for (let lon = -180; lon <= 180; lon += 4) pts.push([lon, sp[0]]);
          strokeCurve(pts, sp[1], sp[2], sp[3]);
        });
        const gPts = []; for (let lat = -90; lat <= 90; lat += 4) gPts.push([0, lat]);
        strokeCurve(gPts, eq, 1.4, [5, 5]);
      }

      const getFill = opts.getFeatureFill || defaultFeatureFill;
      for (let i = 0; i < engine.features.length; i++) {
        const f = engine.features[i];
        ctx.beginPath();
        if (!traceFeat(f)) continue;
        ctx.fillStyle = getFill(f, engine);
        ctx.fill('evenodd');
        ctx.strokeStyle = strokeColor; ctx.lineWidth = 0.75; ctx.stroke();
      }

      if (engine.hoveredFeature) {
        ctx.beginPath();
        if (traceFeat(engine.hoveredFeature)) {
          ctx.fillStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.38)';
          ctx.fill('evenodd');
          ctx.strokeStyle = isDark ? '#38bdf8' : '#1d4ed8'; ctx.lineWidth = 2.0; ctx.stroke();
        }
      }

      const hl = opts.getHighlightFeature ? opts.getHighlightFeature(engine) : engine.selectedFeature;
      if (hl) {
        ctx.beginPath();
        if (traceFeat(hl)) { ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.6; ctx.stroke(); }
      }
      ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.arc(gm.cx, gm.cy, gm.r, 0, TWO_PI);
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.45)' : 'rgba(30,64,175,0.35)';
      ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }

    function defaultFeatureFill(feat) {
      const isDark = engine.theme === 'dark';
      if (feat.continente) {
        const m = isDark ? CONTINENT_COLORS_DARK : CONTINENT_COLORS_LIGHT;
        return m[feat.continente] || '#94a3b8';
      }
      const pal = isDark ? POLITICAL_DARK : POLITICAL_LIGHT;
      return pal[feat.colorIdx % pal.length];
    }

    function render2DMap(w, h, strokeColor) {
      const isWorld = engine.currentMapKey === 'mapa_mundo';
      const cRad = engine.worldCenterLon * DEG2RAD;
      const offsets = isWorld ? [-TWO_PI, 0, TWO_PI] : [0];

      ctx.save();
      if (isWorld) {
        const [, yN] = projectPoint(0, 89.5, 'miller');
        const [, yS] = projectPoint(0, -89.5, 'miller');
        const [sL, sT] = worldToScreen(cRad - Math.PI, yN);
        const [sR, sB] = worldToScreen(cRad + Math.PI, yS);
        ctx.beginPath();
        ctx.rect(Math.min(sL, sR), Math.min(sT, sB), Math.abs(sR - sL), Math.abs(sB - sT));
        ctx.strokeStyle = engine.theme === 'dark' ? 'rgba(148,163,184,0.28)' : 'rgba(30,58,138,0.22)';
        ctx.lineWidth = 1.5; ctx.stroke(); ctx.clip();
      }

      draw2DGraticuleAndParallels(w, h);

      const customDrawn = opts.customDraw2DPolygons ? opts.customDraw2DPolygons(ctx, engine, traceFeaturePath2D) : false;
      if (!customDrawn) {
        const [p1x, p1y] = screenToWorld(-20, -20);
        const [p2x, p2y] = screenToWorld(w + 20, h + 20);
        const vMinX = Math.min(p1x, p2x), vMaxX = Math.max(p1x, p2x);
        const vMinY = Math.min(p1y, p2y), vMaxY = Math.max(p1y, p2y);
        const getFill = opts.getFeatureFill || defaultFeatureFill;

        for (let i = 0; i < engine.features.length; i++) {
          const f = engine.features[i];
          if (f.bbox[3] < vMinY || f.bbox[1] > vMaxY) continue;
          let traced = false;
          ctx.beginPath();
          for (let oi = 0; oi < offsets.length; oi++) {
            const off = offsets[oi];
            if (f.bbox[2] + off < vMinX || f.bbox[0] + off > vMaxX) continue;
            traceFeaturePath2D(f, off);
            traced = true;
          }
          if (!traced) continue;
          ctx.fillStyle = getFill(f, engine);
          ctx.fill('evenodd');
          ctx.strokeStyle = strokeColor; ctx.lineWidth = 0.85; ctx.stroke();
        }
      }

      if (engine.hoveredFeature) {
        ctx.beginPath();
        offsets.forEach(off => traceFeaturePath2D(engine.hoveredFeature, off));
        ctx.fillStyle = engine.theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.35)';
        ctx.fill('evenodd');
        ctx.strokeStyle = engine.theme === 'dark' ? '#38bdf8' : '#1d4ed8';
        ctx.lineWidth = 2.0; ctx.stroke();
      }

      const hl = opts.getHighlightFeature ? opts.getHighlightFeature(engine) : engine.selectedFeature;
      if (hl) {
        ctx.beginPath();
        offsets.forEach(off => traceFeaturePath2D(hl, off));
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.8; ctx.stroke();
      }

      if (opts.onAfterPolygons2D) opts.onAfterPolygons2D(ctx, engine, traceFeaturePath2D);
      ctx.restore();
    }

    const BRAZIL_ATLAS_CALLOUTS = {
      RN: { lon: -33.5, lat: -5.25, side: 'east' },
      PB: { lon: -33.1, lat: -6.85, side: 'east' },
      PE: { lon: -33.1, lat: -8.45, side: 'east' },
      AL: { lon: -33.6, lat: -10.0, side: 'east' },
      SE: { lon: -34.4, lat: -11.55, side: 'east' },
      ES: { lon: -37.7, lat: -19.3, side: 'east' },
      RJ: { lon: -39.3, lat: -22.55, side: 'east' },
      DF: { lon: -46.3, lat: -14.35, side: 'inland', altLon: -36.8, altLat: -15.77 }
    };

    function drawLabels(w, h) {
      const css = getComputedStyle(appEl);
      const fill = css.getPropertyValue('--label-fill').trim();
      const halo = css.getPropertyValue('--label-halo').trim();
      const isDark = engine.theme === 'dark';
      const leaderColor = isDark ? 'rgba(148, 163, 184, 0.85)' : 'rgba(51, 65, 85, 0.78)';
      const dotColor = isDark ? '#38bdf8' : '#1e40af';
      const globeActive = isGlobeActive();
      const gm = globeActive ? getGlobeMetrics() : null;
      const lam0 = engine.globe.lon * DEG2RAD, phi0 = engine.globe.lat * DEG2RAD;
      const cLonSin = Math.sin(lam0), cLonCos = Math.cos(lam0);
      const cLatSin = Math.sin(phi0), cLatCos = Math.cos(phi0);
      const dir = engine.southUp ? -1 : 1;

      const meta = ALL_MAPS[engine.currentMapKey];
      const useSubdivCallouts = !globeActive && Boolean(meta && !meta.isGlobal && !meta.isRegional);
      const isBrazilMap = engine.currentMapKey === 'mapa_brasil';

      const shouldDraw = opts.shouldDrawLabel || (() => true);
      const getText = opts.getLabelText || (f => f.nomePt);
      const minDimFn = opts.getMinLabelDim || (() => 24);
      const isForcedFn = opts.isLabelForced || (f => engine.selectedFeature === f);

      const candidates = engine.features.slice().sort((a, b) => {
        const ap = isForcedFn(a, engine) ? 1 : 0;
        const bp = isForcedFn(b, engine) ? 1 : 0;
        if (ap !== bp) return bp - ap;
        return b.area - a.area;
      });

      const placedBoxes = [];
      const overlapsPlaced = box => {
        for (let b = 0; b < placedBoxes.length; b++) {
          const pb = placedBoxes[b];
          if (box[0] < pb[2] && box[2] > pb[0] && box[1] < pb[3] && box[3] > pb[1]) return true;
        }
        return false;
      };

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      const minThresh = minDimFn(engine);
      const deferredCallouts = [];

      for (let i = 0; i < candidates.length; i++) {
        const f = candidates[i];
        if (!shouldDraw(f, engine)) continue;

        let sx, sy;
        if (globeActive) {
          const [gx, gy, gz] = lonLatToGlobeXYZ(f.labelLon, f.labelLat, cLonSin, cLonCos, cLatSin, cLatCos, dir);
          if (gz < 0.22) continue;
          sx = gm.cx + gx * gm.r; sy = gm.cy + gy * gm.r;
        } else {
          let lx = f.labelPt[0];
          if (engine.currentMapKey === 'mapa_mundo') {
            const cRad = engine.worldCenterLon * DEG2RAD;
            lx = cRad + wrapPi(lx - cRad);
          }
          [sx, sy] = worldToScreen(lx, f.labelPt[1]);
        }
        if (sx < -40 || sx > w + 40 || sy < 10 || sy > h - 34) continue;

        const forced = isForcedFn(f, engine);
        const effScale = globeActive ? gm.r : engine.camera.scale;
        const pw = (f.bbox[2] - f.bbox[0]) * effScale;
        const ph = (f.bbox[3] - f.bbox[1]) * effScale;
        const maxDim = Math.max(pw, ph);
        if (!forced && !useSubdivCallouts && maxDim < minThresh) continue;

        const fontSize = forced ? 13 : (maxDim > 110 ? 12.2 : (maxDim > 55 ? 11.2 : 10.2));
        const fontSpec = `${forced ? '700' : '600'} ${fontSize}px "Segoe UI", system-ui, sans-serif`;
        ctx.font = fontSpec;
        const text = getText(f, engine);
        if (!text) continue;
        const tw = ctx.measureText(text).width;
        const th = fontSize + 2.5;

        // In Brazil map, route small/coastal states directly to clean atlas callouts until zoomed in enough to fit inside
        if (!forced && isBrazilMap && BRAZIL_ATLAS_CALLOUTS[f.code] && (pw < tw * 0.95 || ph < th * 1.15)) {
          deferredCallouts.push({ f, sx, sy, tw, th, fontSize, fontSpec, text });
          continue;
        }

        const padX = useSubdivCallouts ? 2 : 3.5;
        const padY = useSubdivCallouts ? 1 : 1.8;

        // Try exact center first, plus gentle interior nudges on country subdivision maps
        const nudges = (!forced && useSubdivCallouts)
          ? [[0, 0], [0, 7], [0, -7], [-11, 0], [11, 0], [-13, 8], [13, 8], [-13, -8], [13, -8], [-20, 0], [20, 0], [0, 13], [0, -13]]
          : [[0, 0]];

        let placedDirect = false;
        for (let ni = 0; ni < nudges.length; ni++) {
          const tx = sx + nudges[ni][0], ty = sy + nudges[ni][1];
          const box = [tx - tw * 0.5 - padX, ty - th * 0.5 - padY, tx + tw * 0.5 + padX, ty + th * 0.5 + padY];
          if (forced || !overlapsPlaced(box)) {
            placedBoxes.push(box);
            ctx.textAlign = 'center';
            ctx.strokeStyle = halo; ctx.lineWidth = 3.4; ctx.strokeText(text, tx, ty);
            ctx.fillStyle = fill; ctx.fillText(text, tx, ty);
            placedDirect = true;
            break;
          }
        }

        if (!placedDirect && useSubdivCallouts) {
          deferredCallouts.push({ f, sx, sy, tw, th, fontSize, fontSpec, text });
        }
      }

      // Second pass: draw non-crossing callout leader lines (linhas de chamada) sorted top-to-bottom on screen
      if (deferredCallouts.length) {
        deferredCallouts.sort((a, b) => a.sy - b.sy);
        const dySteps = [0, 5, -5, 10, -10, 15, -15, 20, -20, 26, -26, 32, -32, 38, -38];

        for (let i = 0; i < deferredCallouts.length; i++) {
          const item = deferredCallouts[i];
          const { f, sx, sy, tw, th, fontSpec, text } = item;
          ctx.font = fontSpec;
          let placedCallout = null; // { box, drawX, drawY, align, lineEndX, lineEndY, elbowX }

          if (isBrazilMap) {
            const cfg = BRAZIL_ATLAS_CALLOUTS[f.code] || { lon: f.labelLon + 3.0, lat: f.labelLat, side: 'east' };
            const tryAnchor = (alon, alat, side) => {
              const apt = projectPoint(alon, alat, engine.projection);
              const [ax, ay] = worldToScreen(apt[0], apt[1]);
              for (let di = 0; di < dySteps.length; di++) {
                const ty = ay + dySteps[di];
                if (ty < 12 || ty > h - 32) continue;
                if (side === 'east') {
                  const goRight = !engine.southUp;
                  const box = goRight
                    ? [ax - 2, ty - th * 0.5 - 1, ax + tw + 3, ty + th * 0.5 + 1]
                    : [ax - tw - 3, ty - th * 0.5 - 1, ax + 2, ty + th * 0.5 + 1];
                  if (box[0] < 4 || box[2] > w - 4) continue;
                  if (!overlapsPlaced(box)) {
                    const lineEndX = goRight ? ax - 3 : ax + 3;
                    const elbowX = sx + (lineEndX - sx) * 0.62;
                    return { box, drawX: ax, drawY: ty, align: goRight ? 'left' : 'right', lineEndX, lineEndY: ty, elbowX };
                  }
                } else {
                  const box = [ax - tw * 0.5 - 2, ty - th * 0.5 - 1, ax + tw * 0.5 + 2, ty + th * 0.5 + 1];
                  if (box[0] < 4 || box[2] > w - 4) continue;
                  if (!overlapsPlaced(box)) {
                    const lineEndY = ty < sy ? ty + th * 0.48 : ty - th * 0.48;
                    return { box, drawX: ax, drawY: ty, align: 'center', lineEndX: ax, lineEndY, elbowX: null };
                  }
                }
              }
              return null;
            };

            placedCallout = tryAnchor(cfg.lon, cfg.lat, cfg.side);
            if (!placedCallout && cfg.altLon !== undefined) {
              placedCallout = tryAnchor(cfg.altLon, cfg.altLat, 'east');
            }
          }

          // Radial callout fallback for any other small state/province (USA East Coast, German city-states, etc.)
          if (!placedCallout) {
            const radii = [26, 38, 52, 66];
            const angles = [0, -35, 35, -70, 70, 180, -145, 145, -90, 90];
            for (let ri = 0; ri < radii.length && !placedCallout; ri++) {
              const r = radii[ri];
              for (let ai = 0; ai < angles.length; ai++) {
                const rad = angles[ai] * DEG2RAD;
                const ax = sx + Math.cos(rad) * r;
                const ty = sy + Math.sin(rad) * r;
                if (ty < 12 || ty > h - 32) continue;
                const goRight = Math.cos(rad) >= 0.25;
                const goLeft = Math.cos(rad) <= -0.25;
                const align = goRight ? 'left' : (goLeft ? 'right' : 'center');
                const box = align === 'left'
                  ? [ax - 2, ty - th * 0.5 - 1, ax + tw + 2, ty + th * 0.5 + 1]
                  : (align === 'right'
                    ? [ax - tw - 2, ty - th * 0.5 - 1, ax + 2, ty + th * 0.5 + 1]
                    : [ax - tw * 0.5 - 2, ty - th * 0.5 - 1, ax + tw * 0.5 + 2, ty + th * 0.5 + 1]);
                if (box[0] < 4 || box[2] > w - 4) continue;
                if (!overlapsPlaced(box)) {
                  const lineEndX = align === 'left' ? ax - 3 : (align === 'right' ? ax + 3 : ax);
                  const lineEndY = align === 'center' ? (ty < sy ? ty + th * 0.45 : ty - th * 0.45) : ty;
                  placedCallout = { box, drawX: ax, drawY: ty, align, lineEndX, lineEndY, elbowX: null };
                  break;
                }
              }
            }
          }

          if (placedCallout) {
            placedBoxes.push(placedCallout.box);
            // Draw crisp cartographic leader line + anchor dot on the territory
            ctx.save();
            ctx.strokeStyle = halo;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            if (placedCallout.elbowX !== null) ctx.lineTo(placedCallout.elbowX, placedCallout.lineEndY);
            ctx.lineTo(placedCallout.lineEndX, placedCallout.lineEndY);
            ctx.stroke();

            ctx.strokeStyle = leaderColor;
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            if (placedCallout.elbowX !== null) ctx.lineTo(placedCallout.elbowX, placedCallout.lineEndY);
            ctx.lineTo(placedCallout.lineEndX, placedCallout.lineEndY);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(sx, sy, 2.3, 0, TWO_PI);
            ctx.fillStyle = dotColor;
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
            ctx.restore();

            ctx.textAlign = placedCallout.align;
            ctx.strokeStyle = halo;
            ctx.lineWidth = 3.4;
            ctx.strokeText(text, placedCallout.drawX, placedCallout.drawY);
            ctx.fillStyle = fill;
            ctx.fillText(text, placedCallout.drawX, placedCallout.drawY);
          }
        }
      }

      ctx.restore();
    }

    function drawRulerOverlay() {
      if (!engine.ruler.active || !engine.ruler.pointA) return;
      const ptA = engine.ruler.pointA;
      const ptB = engine.ruler.pointB || engine.ruler.hoverPt;
      ctx.save();
      if (ptB) {
        const arcPts = sampleGreatCircle(ptA.lon, ptA.lat, ptB.lon, ptB.lat, 80);
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.8; ctx.setLineDash([7, 5]);
        ctx.beginPath();
        let prevSx = null, down = false;
        for (let i = 0; i < arcPts.length; i++) {
          const [sx, sy, vis] = lonLatToScreen(arcPts[i][0], arcPts[i][1]);
          if (!vis) { down = false; prevSx = null; continue; }
          if (prevSx !== null && Math.abs(sx - prevSx) > canvas.clientWidth * 0.42) down = false;
          if (!down) { ctx.moveTo(sx, sy); down = true; } else ctx.lineTo(sx, sy);
          prevSx = sx;
        }
        ctx.stroke(); ctx.setLineDash([]);
      }
      const drawPin = (pt, letter, bg) => {
        const [sx, sy, vis] = lonLatToScreen(pt.lon, pt.lat);
        if (!vis) return;
        ctx.beginPath(); ctx.arc(sx, sy, 10, 0, TWO_PI);
        ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, sx, sy);
      };
      drawPin(ptA, 'A', '#0284c7');
      if (engine.ruler.pointB) drawPin(engine.ruler.pointB, 'B', '#dc2626');
      ctx.restore();
    }

    function renderFrame(now) {
      renderQueued = false;
      if (engine.anim) {
        const t = Math.min(1, (now - engine.anim.startTime) / engine.anim.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        engine.camera.cx = engine.anim.startCx + (engine.anim.endCx - engine.anim.startCx) * ease;
        engine.camera.cy = engine.anim.startCy + (engine.anim.endCy - engine.anim.startCy) * ease;
        engine.camera.scale = engine.anim.startScale + (engine.anim.endScale - engine.anim.startScale) * ease;
        if (t < 1) requestRender(); else engine.anim = null;
      }
      if (engine.globeAnim) {
        const t = Math.min(1, (now - engine.globeAnim.startTime) / engine.globeAnim.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        engine.globe.lon = wrap180(engine.globeAnim.startLon + (engine.globeAnim.endLon - engine.globeAnim.startLon) * ease);
        engine.globe.lat = engine.globeAnim.startLat + (engine.globeAnim.endLat - engine.globeAnim.startLat) * ease;
        engine.globe.zoom = engine.globeAnim.startZoom + (engine.globeAnim.endZoom - engine.globeAnim.startZoom) * ease;
        if (t < 1) requestRender(); else engine.globeAnim = null;
      }
      if (opts.needsContinuousRender && opts.needsContinuousRender(now, engine)) requestRender();

      const dpr = window.devicePixelRatio || 1;
      const w = mapStage.clientWidth, h = mapStage.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      const strokeColor = getComputedStyle(appEl).getPropertyValue('--country-stroke').trim();

      if (isGlobeActive()) render3DGlobe(w, h, strokeColor);
      else render2DMap(w, h, strokeColor);

      if (opts.onAfterMapDraw) opts.onAfterMapDraw(ctx, engine, w, h);

      drawLabels(w, h);
      drawRulerOverlay();
      drawLiveStudentPins();
      ctx.restore();
    }

    function drawLiveStudentPins() {
      if (!engine.live.role || !engine.live.pins.length) return;
      ctx.save();
      engine.live.pins.forEach(pin => {
        if (pin.mapKey && pin.mapKey !== engine.currentMapKey) return;
        const [sx, sy, vis] = lonLatToScreen(pin.lon, pin.lat);
        if (!vis) return;
        // Outer halo
        ctx.beginPath();
        ctx.arc(sx, sy, 11, 0, TWO_PI);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
        ctx.fill();
        // Pin circle
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, TWO_PI);
        ctx.fillStyle = pin.color || '#ef4444';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        if (engine.live.showStudentNames && pin.studentName) {
          const txt = `${pin.studentName}${pin.territory ? ': ' + pin.territory : ''}`;
          ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
          const tw = ctx.measureText(txt).width;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(sx - tw * 0.5 - 6, sy - 26, tw + 12, 17, 5) : ctx.rect(sx - tw * 0.5 - 6, sy - 26, tw + 12, 17);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, sx, sy - 17.5);
        }
      });
      ctx.restore();
    }

    // ==================== RULER BANNER ====================
    function updateRulerBannerUI() {
      const banner = document.getElementById('rulerBanner');
      const content = document.getElementById('rulerContent');
      const btnRuler = document.getElementById('btnRuler');
      if (btnRuler) btnRuler.classList.toggle('active', engine.ruler.active);
      if (!banner || !content) return;
      banner.classList.toggle('hidden', !engine.ruler.active);
      if (!engine.ruler.active) return;

      const ptA = engine.ruler.pointA;
      const ptB = engine.ruler.pointB || engine.ruler.hoverPt;
      if (!ptA) { content.innerHTML = `Clique em qualquer lugar do mapa para marcar o <strong>Ponto A</strong> (origem).`; return; }
      if (!ptB) { content.innerHTML = `<strong>Ponto A:</strong> ${escapeHtml(ptA.name)} • Agora clique no <strong>Ponto B</strong>!`; return; }

      const distKm = haversineKm(ptA.lon, ptA.lat, ptB.lon, ptB.lat);
      const distStr = Math.round(distKm).toLocaleString('pt-BR') + ' km';
      const fh = Math.floor(distKm / 850), fm = Math.round(((distKm / 850) - fh) * 60);
      const flightStr = distKm < 80 ? 'curta distância' : `~${fh}h ${String(fm).padStart(2, '0')}m de voo`;
      const offA = getSolarUtcOffset(ptA.lon), offB = getSolarUtcOffset(ptB.lon);
      const diffH = offB - offA;
      const refHourB = ((12 + diffH) % 24 + 24) % 24;
      const dayNote = (12 + diffH >= 24) ? ' (+1 dia)' : (12 + diffH < 0 ? ' (−1 dia)' : '');
      const diffLabel = diffH === 0 ? 'Mesmo fuso solar' : `${Math.abs(diffH)}h ${diffH > 0 ? 'adiantado' : 'atrasado'}`;

      content.innerHTML = `
        <div>
          <strong>A:</strong> ${escapeHtml(ptA.name)} (${formatUtcOffset(offA)}) ➔
          <strong>B:</strong> ${escapeHtml(ptB.name)} (${formatUtcOffset(offB)})
        </div>
        <div class="ruler-metrics">
          <div class="ruler-metric-card"><span>Distância Real</span><strong>${distStr}</strong><small style="display:block;color:var(--text-soft);font-size:0.71rem;">${flightStr}</small></div>
          <div class="ruler-metric-card"><span>Fuso Solar</span><strong>${diffLabel}</strong><small style="display:block;color:var(--text-soft);font-size:0.71rem;">12h00 em A = ${String(refHourB).padStart(2, '0')}h00 em B${dayNote}</small></div>
        </div>
      `;
    }

    // ==================== OPEN MAP ====================
    async function openMap(mapKey, recordHistory = true) {
      const meta = ALL_MAPS[mapKey];
      if (!meta) return;
      if (recordHistory && engine.currentMapKey !== mapKey) engine.previousMapKey = engine.currentMapKey;
      if (loadingEl) loadingEl.classList.remove('hidden');
      try {
        const geojson = await loadGeoJSON(mapKey);
        engine.currentMapKey = mapKey;
        engine.projection = meta.projection || 'mercator';
        engine.features = buildFeatures(geojson, mapKey);
        engine.hoveredFeature = null;
        engine.selectedFeature = null;
        engine.ruler.pointA = null; engine.ruler.pointB = null; engine.ruler.hoverPt = null;
        updateRulerBannerUI();
        updateStatusTitle();

        const box = getDefaultWorldBox(mapKey, engine.features);
        const wAvail = Math.max(200, canvas.clientWidth - 88);
        const hAvail = Math.max(180, canvas.clientHeight - 116);
        const baseScale = Math.min(wAvail / Math.max(0.0005, box[2] - box[0]), hAvail / Math.max(0.0005, box[3] - box[1]));
        engine.minScale = Math.max(25, baseScale * 0.65);
        engine.maxScale = Math.max(35000, baseScale * 75);
        fitWorldBox(box, false);

        if (opts.onMapLoaded) opts.onMapLoaded(mapKey, engine);
      } catch (err) {
        console.error(err);
        alert('Erro ao carregar o mapa: ' + err.message);
      } finally {
        if (loadingEl) loadingEl.classList.add('hidden');
      }
    }

    function updateStatusTitle() {
      if (!mapTitleStatus) return;
      const meta = ALL_MAPS[engine.currentMapKey];
      let extra = '';
      if (engine.currentMapKey === 'mapa_mundo') {
        if (isGlobeActive()) extra = ' • Globo 3D';
        else if (engine.worldCenterLon === -55) extra = ' • Centro: Brasil/Américas';
        else if (engine.worldCenterLon === 140) extra = ' • Centro: Japão/Pacífico';
      }
      if (engine.southUp) extra += ' • Sul no Topo';
      mapTitleStatus.textContent = `${meta.title} (${meta.subtitle})${extra}`;
    }

    // ==================== EVENTS ====================
    let isDragging = false, dragMoved = false;
    let dragStartX = 0, dragStartY = 0, dragStartCx = 0, dragStartCy = 0;
    let dragStartGLon = 0, dragStartGLat = 0;
    let lastClickTime = 0, lastClickUid = null;

    canvas.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      isDragging = true; dragMoved = false;
      dragStartX = e.clientX; dragStartY = e.clientY;
      dragStartCx = engine.camera.cx; dragStartCy = engine.camera.cy;
      dragStartGLon = engine.globe.lon; dragStartGLat = engine.globe.lat;
      engine.anim = null; engine.globeAnim = null;
    });

    window.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      if (isDragging) {
        const dx = e.clientX - dragStartX, dy = e.clientY - dragStartY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
        const dir = engine.southUp ? -1 : 1;
        if (isGlobeActive()) {
          const gm = getGlobeMetrics();
          const degPerPx = 95 / gm.r;
          engine.globe.lon = wrap180(dragStartGLon - dx * degPerPx * dir);
          engine.globe.lat = Math.max(-82, Math.min(82, dragStartGLat + dy * degPerPx * dir));
        } else {
          engine.camera.cx = dragStartCx - dx / (engine.camera.scale * dir);
          engine.camera.cy = dragStartCy - dy / (engine.camera.scale * dir);
        }
        if (tooltipEl) tooltipEl.classList.add('hidden');
        requestRender();
        return;
      }

      if (sx < 0 || sy < 0 || sx > rect.width || sy > rect.height) {
        if (engine.hoveredFeature) { engine.hoveredFeature = null; requestRender(); }
        if (tooltipEl) tooltipEl.classList.add('hidden');
        return;
      }

      const ll = screenToLonLat(sx, sy);
      const hit = hitTestFeature(sx, sy);
      if (ll && coordReadout) {
        const [lon, lat] = ll;
        const zone = getThermalZone(lat).replace('Zona ', '');
        const utcStr = formatUtcOffset(getSolarUtcOffset(lon));
        coordReadout.textContent = `Lat: ${formatCoord(lat, 'N', 'S')} • Lon: ${formatCoord(lon, 'L', 'O')} • ${zone} • Fuso solar: ${utcStr}`;
        if (engine.ruler.active && engine.ruler.pointA && !engine.ruler.pointB) {
          engine.ruler.hoverPt = { lon, lat, name: hit ? hit.nomePt : `${formatCoord(lat, 'N', 'S')}, ${formatCoord(lon, 'L', 'O')}` };
          updateRulerBannerUI();
          requestRender();
        }
      }

      if (hit !== engine.hoveredFeature) {
        engine.hoveredFeature = hit;
        requestRender();
        if (opts.onHoverChange) opts.onHoverChange(hit, engine);
      }

      if (opts.onPointerMove) opts.onPointerMove(sx, sy, hit, engine);
      else defaultUpdateTooltip(hit, sx, sy);
    });

    function defaultUpdateTooltip(feat, sx, sy) {
      if (!tooltipEl) return;
      if (!feat) { tooltipEl.classList.add('hidden'); return; }
      tooltipEl.classList.remove('hidden');
      tooltipEl.innerHTML = `<strong>${escapeHtml(feat.nomePt)}</strong>${feat.code ? ` [${escapeHtml(feat.code)}]` : ''}`;
      positionTooltip(sx, sy);
    }

    function positionTooltip(sx, sy) {
      if (!tooltipEl) return;
      tooltipEl.style.left = `${Math.min(mapStage.clientWidth - 250, sx)}px`;
      tooltipEl.style.top = `${Math.min(mapStage.clientHeight - 90, sy)}px`;
    }

    window.addEventListener('mouseup', e => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragMoved) {
        const rect = canvas.getBoundingClientRect();
        handleClick(e.clientX - rect.left, e.clientY - rect.top);
      }
    });

    function handleClick(sx, sy) {
      const hit = hitTestFeature(sx, sy);
      if (engine.ruler.active) {
        const ll = screenToLonLat(sx, sy);
        if (!ll) return;
        const pt = { lon: ll[0], lat: ll[1], name: hit ? hit.nomePt : `${formatCoord(ll[1], 'N', 'S')}, ${formatCoord(ll[0], 'L', 'O')}` };
        if (!engine.ruler.pointA || engine.ruler.pointB) { engine.ruler.pointA = pt; engine.ruler.pointB = null; engine.ruler.hoverPt = null; }
        else { engine.ruler.pointB = pt; engine.ruler.hoverPt = null; }
        updateRulerBannerUI(); requestRender();
        return;
      }

      const now = performance.now();
      const isDouble = Boolean(hit && lastClickUid === hit.uid && (now - lastClickTime) < 420);
      lastClickTime = isDouble ? 0 : now;
      lastClickUid = isDouble ? null : (hit ? hit.uid : null);

      // If connected as a Student in Live Classroom, beam click to the Teacher's screen!
      if (engine.live.role === 'student') {
        const ll = screenToLonLat(sx, sy);
        if (ll) {
          sendStudentLiveClick(ll[0], ll[1], hit ? hit.nomePt : '');
        }
      }

      if (opts.onMapClick) opts.onMapClick(hit, sx, sy, isDouble, engine);
    }

    // Proportional Touchpad + Wheel Zoom
    mapStage.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 33; else if (e.deltaMode === 2) dy *= 300;
      if (Math.abs(dy) < 0.05) return;
      engine.anim = null; engine.globeAnim = null;

      const zoomSpeed = e.ctrlKey ? 0.011 : 0.0022;
      const factor = Math.exp(-Math.max(-110, Math.min(110, dy)) * zoomSpeed);

      if (isGlobeActive()) {
        engine.globe.zoom = Math.max(0.65, Math.min(8.0, engine.globe.zoom * factor));
        requestRender();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      const [wxB, wyB] = screenToWorld(sx, sy);
      const newScale = Math.max(engine.minScale, Math.min(engine.maxScale, engine.camera.scale * factor));
      engine.camera.scale = newScale;
      const dir = engine.southUp ? -1 : 1;
      engine.camera.cx = wxB - (sx - canvas.clientWidth * 0.5) / (newScale * dir);
      engine.camera.cy = wyB - (sy - canvas.clientHeight * 0.5) / (newScale * dir);
      requestRender();
    }, { passive: false });

    // Touch support
    let lastTouchDist = 0;
    canvas.addEventListener('touchstart', e => {
      engine.anim = null; engine.globeAnim = null;
      if (e.touches.length === 1) {
        isDragging = true; dragMoved = false;
        dragStartX = e.touches[0].clientX; dragStartY = e.touches[0].clientY;
        dragStartCx = engine.camera.cx; dragStartCy = engine.camera.cy;
        dragStartGLon = engine.globe.lon; dragStartGLat = engine.globe.lat;
      } else if (e.touches.length === 2) {
        isDragging = false;
        lastTouchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
      e.preventDefault();
      const dir = engine.southUp ? -1 : 1;
      if (e.touches.length === 1 && isDragging) {
        const dx = e.touches[0].clientX - dragStartX, dy = e.touches[0].clientY - dragStartY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragMoved = true;
        if (isGlobeActive()) {
          const degPerPx = 95 / getGlobeMetrics().r;
          engine.globe.lon = wrap180(dragStartGLon - dx * degPerPx * dir);
          engine.globe.lat = Math.max(-82, Math.min(82, dragStartGLat + dy * degPerPx * dir));
        } else {
          engine.camera.cx = dragStartCx - dx / (engine.camera.scale * dir);
          engine.camera.cy = dragStartCy - dy / (engine.camera.scale * dir);
        }
        requestRender();
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (lastTouchDist > 0) {
          const f = dist / lastTouchDist;
          if (isGlobeActive()) engine.globe.zoom = Math.max(0.65, Math.min(8.0, engine.globe.zoom * f));
          else engine.camera.scale = Math.max(engine.minScale, Math.min(engine.maxScale, engine.camera.scale * f));
          requestRender();
        }
        lastTouchDist = dist;
      }
    }, { passive: false });

    canvas.addEventListener('touchend', e => {
      if (isDragging && !dragMoved && e.changedTouches.length === 1) {
        const rect = canvas.getBoundingClientRect();
        // Evita que o navegador dispare também um "click" de mouse simulado (toque contado duas vezes)
        if (e.cancelable) e.preventDefault();
        handleClick(e.changedTouches[0].clientX - rect.left, e.changedTouches[0].clientY - rect.top);
      }
      isDragging = false;
      lastTouchDist = 0;
    }, { passive: false });

    canvas.addEventListener('touchcancel', () => { isDragging = false; lastTouchDist = 0; });

    // Built-in standard UI bindings (zoom buttons, theme, parallels, south-up, compass, ruler)
    const btnZoomIn = document.getElementById('btnZoomIn');
    const btnZoomOut = document.getElementById('btnZoomOut');
    const btnZoomReset = document.getElementById('btnZoomReset');
    if (btnZoomIn) btnZoomIn.addEventListener('click', () => {
      if (isGlobeActive()) engine.globe.zoom = Math.min(8.0, engine.globe.zoom * 1.35);
      else engine.camera.scale = Math.min(engine.maxScale, engine.camera.scale * 1.45);
      requestRender();
    });
    if (btnZoomOut) btnZoomOut.addEventListener('click', () => {
      if (isGlobeActive()) engine.globe.zoom = Math.max(0.65, engine.globe.zoom / 1.35);
      else engine.camera.scale = Math.max(engine.minScale, engine.camera.scale / 1.45);
      requestRender();
    });
    if (btnZoomReset) btnZoomReset.addEventListener('click', () => {
      if (isGlobeActive()) flyGlobeTo(engine.worldCenterLon, 0, 1.0);
      else fitWorldBox(getDefaultWorldBox(engine.currentMapKey, engine.features), true);
    });

    const btnLines = document.getElementById('btnLines');
    if (btnLines) btnLines.addEventListener('click', () => {
      engine.showLines = !engine.showLines;
      btnLines.classList.toggle('active', engine.showLines);
      requestRender();
    });

    const btnTheme = document.getElementById('btnTheme');
    const syncThemeBtn = () => {
      const lbl = document.getElementById('themeLabel');
      if (lbl) lbl.textContent = engine.theme === 'dark' ? '☀️ Atlas Claro' : '🌙 Projetor';
    };
    syncThemeBtn();
    if (btnTheme) btnTheme.addEventListener('click', () => {
      engine.theme = engine.theme === 'light' ? 'dark' : 'light';
      saveTheme(engine.theme);
      appEl.classList.toggle('theme-dark', engine.theme === 'dark');
      appEl.classList.toggle('theme-light', engine.theme !== 'dark');
      syncThemeBtn();
      if (opts.onThemeChange) opts.onThemeChange(engine.theme, engine);
      requestRender();
    });

    function toggleSouthUp() {
      engine.southUp = !engine.southUp;
      if (compassRose) compassRose.classList.toggle('south-up', engine.southUp);
      const b1 = document.getElementById('btnSouthUp');
      const b2 = document.getElementById('segSouthUp');
      if (b1) b1.classList.toggle('active', engine.southUp);
      if (b2) b2.classList.toggle('active', engine.southUp);
      updateStatusTitle();
      requestRender();
    }
    if (compassRose) compassRose.addEventListener('click', toggleSouthUp);
    const btnSouthUp = document.getElementById('btnSouthUp');
    if (btnSouthUp) btnSouthUp.addEventListener('click', toggleSouthUp);

    const btnRuler = document.getElementById('btnRuler');
    if (btnRuler) btnRuler.addEventListener('click', () => {
      engine.ruler.active = !engine.ruler.active;
      if (!engine.ruler.active) engine.ruler.hoverPt = null;
      updateRulerBannerUI(); requestRender();
    });
    const btnClearRuler = document.getElementById('btnClearRuler');
    if (btnClearRuler) btnClearRuler.addEventListener('click', () => {
      engine.ruler.pointA = null; engine.ruler.pointB = null; engine.ruler.hoverPt = null;
      updateRulerBannerUI(); requestRender();
    });
    const btnCloseRuler = document.getElementById('btnCloseRuler');
    if (btnCloseRuler) btnCloseRuler.addEventListener('click', () => {
      engine.ruler.active = false; engine.ruler.hoverPt = null;
      updateRulerBannerUI(); requestRender();
    });

    window.addEventListener('resize', () => {
      requestRender();
      if (opts.onResize) opts.onResize(engine);
    });

    // ==================== EXPORT PNG & LIVE CLASSROOM ====================
    function exportMapPng() {
      const dpr = window.devicePixelRatio || 1;
      const out = document.createElement('canvas');
      out.width = canvas.width;
      out.height = canvas.height;
      const octx = out.getContext('2d');
      // Ocean backdrop
      const grad = octx.createRadialGradient(out.width * 0.5, out.height * 0.45, 20, out.width * 0.5, out.height * 0.5, Math.max(out.width, out.height) * 0.7);
      if (engine.theme === 'dark') {
        grad.addColorStop(0, '#0b192c'); grad.addColorStop(1, '#071120');
      } else {
        grad.addColorStop(0, '#dbeafe'); grad.addColorStop(1, '#bfdbfe');
      }
      octx.fillStyle = grad;
      octx.fillRect(0, 0, out.width, out.height);
      octx.drawImage(canvas, 0, 0);

      // Watermark caption
      octx.save();
      octx.scale(dpr, dpr);
      const titleTxt = `GeoAula • ${ALL_MAPS[engine.currentMapKey].title}`;
      octx.font = '700 13px "Segoe UI", system-ui, sans-serif';
      const tw = octx.measureText(titleTxt).width;
      octx.fillStyle = engine.theme === 'dark' ? 'rgba(15,23,42,0.82)' : 'rgba(255,255,255,0.88)';
      octx.fillRect(14, 14, tw + 20, 28);
      octx.fillStyle = engine.theme === 'dark' ? '#f8fafc' : '#0f172a';
      octx.fillText(titleTxt, 24, 32);
      octx.restore();

      const a = document.createElement('a');
      a.download = `geoaula_${engine.currentMapKey}.png`;
      a.href = out.toDataURL('image/png');
      a.click();
    }

    const btnExportPng = document.getElementById('btnExportPng');
    if (btnExportPng) btnExportPng.addEventListener('click', exportMapPng);

    // Live Classroom (BroadcastChannel local + optional PeerJS WebRTC online for GitHub Pages!)
    const STUDENT_COLORS = ['#ef4444', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2', '#db2777'];

    function loadPeerJsIfNeeded() {
      if (window.Peer) return Promise.resolve(window.Peer);
      if (window.location.protocol === 'file:' || !navigator.onLine) return Promise.resolve(null);
      return new Promise(resolve => {
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
        s.async = true;
        s.onload = () => resolve(window.Peer || null);
        s.onerror = () => resolve(null);
        document.head.appendChild(s);
      });
    }

    function ensureLiveFloatingBar() {
      let bar = document.getElementById('liveFloatingBar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'liveFloatingBar';
        bar.className = 'live-floating-bar hidden';
        mapStage.appendChild(bar);
      }
      return bar;
    }

    function updateLiveFloatingBar(extraMsg = '') {
      const bar = ensureLiveFloatingBar();
      if (!engine.live.role) { bar.classList.add('hidden'); return; }
      bar.classList.remove('hidden');
      if (engine.live.role === 'teacher') {
        // Compute top clicked territory tally
        const counts = {};
        engine.live.pins.forEach(p => { if (p.territory) counts[p.territory] = (counts[p.territory] || 0) + 1; });
        const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        const tallyStr = top ? ` • Líder: <strong>${escapeHtml(top[0])} (${top[1]})</strong>` : '';
        bar.innerHTML = `
          <span class="live-dot"></span>
          <span>Sala <strong>${escapeHtml(engine.live.roomCode)}</strong> • <strong>${engine.live.pins.length}</strong> clique(s)${tallyStr}</span>
          <button id="btnLiveToggleNames" class="small-btn">${engine.live.showStudentNames ? '🙈 Ocultar Nomes' : '👁️ Nomes'}</button>
          <button id="btnLiveClearPins" class="small-btn">🧹 Limpar</button>
          <button id="btnLiveOpenModal" class="small-btn">QR / Link</button>
        `;
        document.getElementById('btnLiveToggleNames').addEventListener('click', () => {
          engine.live.showStudentNames = !engine.live.showStudentNames;
          updateLiveFloatingBar(); requestRender();
        });
        document.getElementById('btnLiveClearPins').addEventListener('click', () => {
          engine.live.pins = []; updateLiveFloatingBar(); requestRender();
        });
        document.getElementById('btnLiveOpenModal').addEventListener('click', showLiveRoomModal);
      } else {
        bar.innerHTML = `
          <span class="live-dot"></span>
          <span>Aluno: <strong>${escapeHtml(engine.live.studentName)}</strong> (Sala ${escapeHtml(engine.live.roomCode)}) ${extraMsg ? '• ' + escapeHtml(extraMsg) : '• Clique no mapa p/ enviar!'}</span>
          <button id="btnLiveLeave" class="small-btn">Sair</button>
        `;
        document.getElementById('btnLiveLeave').addEventListener('click', stopLiveRoom);
      }
    }

    function receiveStudentPin(payload) {
      if (!payload || payload.type !== 'pin') return;
      // Keep latest click per student (or replace previous pin from same student so 30 students = 30 clean pins!)
      const idx = engine.live.pins.findIndex(p => p.studentName === payload.studentName);
      if (idx >= 0) engine.live.pins[idx] = payload;
      else engine.live.pins.push(payload);
      updateLiveFloatingBar();
      requestRender();
    }

    async function startTeacherRoom() {
      stopLiveRoom();
      const code = 'GEO-' + Math.floor(1000 + Math.random() * 9000);
      engine.live.role = 'teacher';
      engine.live.roomCode = code;
      engine.live.pins = [];

      if (window.BroadcastChannel) {
        engine.live.bc = new BroadcastChannel('geoaula_' + code);
        engine.live.bc.onmessage = ev => receiveStudentPin(ev.data);
      }

      const PeerCls = await loadPeerJsIfNeeded();
      if (PeerCls) {
        try {
          const peer = new PeerCls('geoaula-room-' + code.toLowerCase());
          peer.on('connection', conn => {
            engine.live.conns.push(conn);
            conn.on('data', data => receiveStudentPin(data));
          });
          engine.live.peer = peer;
        } catch (e) {}
      }

      const btnLive = document.getElementById('btnLiveRoom');
      if (btnLive) btnLive.classList.add('active');
      updateLiveFloatingBar();
      showLiveRoomModal();
    }

    async function joinStudentRoom(codeRaw, nameRaw) {
      stopLiveRoom();
      const code = codeRaw.trim().toUpperCase();
      const name = (nameRaw || 'Aluno').trim().slice(0, 22);
      if (!code) return;

      engine.live.role = 'student';
      engine.live.roomCode = code;
      engine.live.studentName = name;
      engine.live.studentColor = STUDENT_COLORS[Math.floor(Math.random() * STUDENT_COLORS.length)];

      if (window.BroadcastChannel) {
        engine.live.bc = new BroadcastChannel('geoaula_' + code);
      }

      const PeerCls = await loadPeerJsIfNeeded();
      if (PeerCls) {
        try {
          const peer = new PeerCls();
          peer.on('open', () => {
            const conn = peer.connect('geoaula-room-' + code.toLowerCase());
            conn.on('open', () => { engine.live.conns = [conn]; });
          });
          engine.live.peer = peer;
        } catch (e) {}
      }

      const btnLive = document.getElementById('btnLiveRoom');
      if (btnLive) btnLive.classList.add('active');
      updateLiveFloatingBar();
    }

    function sendStudentLiveClick(lon, lat, territory) {
      const payload = {
        type: 'pin',
        studentName: engine.live.studentName,
        color: engine.live.studentColor,
        lon,
        lat,
        territory,
        mapKey: engine.currentMapKey,
        ts: Date.now()
      };
      if (engine.live.bc) engine.live.bc.postMessage(payload);
      (engine.live.conns || []).forEach(c => { try { c.send(payload); } catch (e) {} });
      // Also preview own pin locally
      engine.live.pins = [payload];
      updateLiveFloatingBar(`Enviado: ${territory || 'ponto marcado'} ✅`);
      requestRender();
    }

    function stopLiveRoom() {
      if (engine.live.bc) { try { engine.live.bc.close(); } catch (e) {} engine.live.bc = null; }
      if (engine.live.peer) { try { engine.live.peer.destroy(); } catch (e) {} engine.live.peer = null; }
      engine.live.conns = [];
      engine.live.role = null;
      engine.live.pins = [];
      const btnLive = document.getElementById('btnLiveRoom');
      if (btnLive) btnLive.classList.remove('active');
      updateLiveFloatingBar();
      requestRender();
    }

    function buildStudentJoinUrl(code) {
      const u = new URL(window.location.href);
      u.searchParams.set('sala', code);
      u.searchParams.set('map', engine.currentMapKey);
      return u.toString();
    }

    function showLiveRoomModal() {
      let backdrop = document.getElementById('liveModalBackdrop');
      if (backdrop) backdrop.remove();
      backdrop = document.createElement('div');
      backdrop.id = 'liveModalBackdrop';
      backdrop.className = 'live-modal-backdrop';

      if (engine.live.role === 'teacher') {
        const joinUrl = buildStudentJoinUrl(engine.live.roomCode);
        const isOnlineHttp = window.location.protocol.startsWith('http') && navigator.onLine;
        const qrImgHtml = isOnlineHttp
          ? `<div class="live-qr-wrap"><img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(joinUrl)}" alt="QR Code da Sala" /><small style="color:var(--text-soft);font-size:0.72rem;">Aponte a câmera do celular (GitHub Pages)</small></div>`
          : `<small style="display:block;margin-top:6px;color:var(--text-muted);font-size:0.74rem;">💡 Quando hospedado no <strong>GitHub Pages</strong>, um QR Code aparece aqui automaticamente para os celulares dos alunos!</small>`;

        backdrop.innerHTML = `
          <div class="live-modal">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3>📡 Sala Interativa Ao Vivo (Professor)</h3>
              <button id="btnCloseLiveModal" class="small-btn">✕</button>
            </div>
            <p class="helper-text">Os cliques que os alunos derem no mapa aparecerão <strong>em tempo real como pinos coloridos</strong> na sua tela!</p>
            <div class="live-code-box">
              <span style="font-size:0.74rem;color:var(--text-muted);text-transform:uppercase;font-weight:700;">Código da Sala</span>
              <strong>${escapeHtml(engine.live.roomCode)}</strong>
              ${qrImgHtml}
            </div>
            <div class="btn-row">
              <button id="btnTestStudentTab" class="primary-btn" style="background:#059669;">🧪 Abrir Aba de Aluno p/ Testar</button>
            </div>
            <div class="btn-row">
              <button id="btnCopyLiveLink" class="secondary-btn">🔗 Copiar Link dos Alunos</button>
              <button id="btnEndTeacherRoom" class="secondary-btn danger-hover">Encerrar Sala</button>
            </div>
          </div>
        `;
        document.body.appendChild(backdrop);
        document.getElementById('btnCloseLiveModal').addEventListener('click', () => backdrop.remove());
        document.getElementById('btnTestStudentTab').addEventListener('click', () => {
          window.open(joinUrl, '_blank');
          backdrop.remove();
        });
        document.getElementById('btnCopyLiveLink').addEventListener('click', e => {
          if (navigator.clipboard) navigator.clipboard.writeText(joinUrl);
          e.target.textContent = '✅ Link Copiado!';
        });
        document.getElementById('btnEndTeacherRoom').addEventListener('click', () => {
          stopLiveRoom(); backdrop.remove();
        });
      } else {
        const prefillSala = new URLSearchParams(window.location.search).get('sala') || '';
        backdrop.innerHTML = `
          <div class="live-modal">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3>📡 Sala Ao Vivo (Professor ↔ Alunos)</h3>
              <button id="btnCloseLiveModal" class="small-btn">✕</button>
            </div>
            <p class="helper-text">Crie uma sala no computador/projetor do professor ou entre como aluno para enviar cliques em tempo real para a lousa.</p>
            <button id="btnCreateTeacherRoom" class="primary-btn">👨‍🏫 Sou Professor: Criar Sala na Tela</button>
            <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
              <span class="block-label">📱 Sou Aluno: Entrar em uma Sala</span>
              <div class="btn-row">
                <input id="inpLiveCode" class="paint-label-input" placeholder="Código (ex.: GEO-1234)" value="${escapeHtml(prefillSala)}" />
                <input id="inpLiveName" class="paint-label-input" placeholder="Seu nome (ex.: Ana)" />
              </div>
              <button id="btnJoinStudentRoom" class="secondary-btn" style="background:var(--accent-soft);color:var(--accent);border-color:var(--accent);">Entrar e Enviar Cliques ➔</button>
            </div>
          </div>
        `;
        document.body.appendChild(backdrop);
        document.getElementById('btnCloseLiveModal').addEventListener('click', () => backdrop.remove());
        document.getElementById('btnCreateTeacherRoom').addEventListener('click', () => { backdrop.remove(); startTeacherRoom(); });
        document.getElementById('btnJoinStudentRoom').addEventListener('click', () => {
          const c = document.getElementById('inpLiveCode').value;
          const n = document.getElementById('inpLiveName').value || 'Aluno';
          if (!c.trim()) return;
          backdrop.remove();
          joinStudentRoom(c, n);
        });
      }
    }

    // ==================== CELULAR: cabeçalho recolhível, legenda e painel sob demanda ====================
    (function setupMobileUi() {
      const topbar = document.querySelector('header.topbar');
      if (topbar && !document.getElementById('btnTopbarToggle')) {
        const t = document.createElement('button');
        t.id = 'btnTopbarToggle';
        t.type = 'button';
        t.className = 'topbar-toggle';
        t.setAttribute('aria-expanded', 'false');
        t.textContent = '☰ Menu';
        t.addEventListener('click', () => {
          const open = topbar.classList.toggle('open');
          t.setAttribute('aria-expanded', String(open));
          t.textContent = open ? '✕ Fechar' : '☰ Menu';
          setTimeout(requestRender, 60);
        });
        topbar.insertBefore(t, topbar.querySelector('.module-nav'));
      }

      if (!mapStage.querySelector('.mobile-fabs')) {
        const fabs = document.createElement('div');
        fabs.className = 'mobile-fabs';

        const btnLegend = document.createElement('button');
        btnLegend.type = 'button';
        btnLegend.className = 'mobile-fab';
        btnLegend.textContent = '🗺️ Legenda';
        btnLegend.addEventListener('click', () => {
          const on = mapStage.classList.toggle('legend-open');
          btnLegend.classList.toggle('on', on);
        });

        const btnPanel = document.createElement('button');
        btnPanel.type = 'button';
        btnPanel.className = 'mobile-fab';
        const syncPanelLabel = () => {
          const collapsed = appEl.classList.contains('sidebar-collapsed');
          btnPanel.textContent = collapsed ? '⚙️ Mostrar painel' : '⤢ Mapa maior';
          btnPanel.classList.toggle('on', collapsed);
        };
        btnPanel.addEventListener('click', () => {
          appEl.classList.toggle('sidebar-collapsed');
          syncPanelLabel();
          setTimeout(requestRender, 60);
        });
        syncPanelLabel();

        fabs.appendChild(btnLegend);
        fabs.appendChild(btnPanel);
        mapStage.appendChild(fabs);
      }

      window.addEventListener('orientationchange', () => setTimeout(requestRender, 250));
    })();

    const btnLiveRoom = document.getElementById('btnLiveRoom');
    if (btnLiveRoom) btnLiveRoom.addEventListener('click', () => {
      const tb = document.querySelector('header.topbar.open');
      if (tb) { tb.classList.remove('open'); const tg = document.getElementById('btnTopbarToggle'); if (tg) tg.textContent = '☰ Menu'; }
      showLiveRoomModal();
    });

    // Auto-open student join prompt if URL contains ?sala=GEO-XXXX
    const urlSala = new URLSearchParams(window.location.search).get('sala');
    if (urlSala) {
      setTimeout(showLiveRoomModal, 350);
    }

    return Object.assign(engine, {
      ctx, canvas, mapStage, tooltipEl,
      isGlobeActive, worldToScreen, screenToWorld, screenToLonLat, lonLatToScreen,
      computeWorldBoxFromLonLat, getDefaultWorldBox, fitWorldBox, flyGlobeTo, focusFeature,
      hitTestFeature, positionTooltip, toggleSouthUp, updateStatusTitle, updateRulerBannerUI,
      openMap, requestRender
    });
  }

  window.GeoCore = {
    MAP_CATALOG, ALL_MAPS, ISO3_TO_MAP, MAP_BOOKMARKS,
    CONTINENT_COLORS_LIGHT, CONTINENT_COLORS_DARK, POLITICAL_LIGHT, POLITICAL_DARK,
    projectPoint, unprojectPoint, pointInRing, haversineKm,
    getThermalZone, formatCoord, getSolarUtcOffset, formatUtcOffset,
    escapeHtml, shuffleArray, getSavedTheme, saveTheme,
    createMapEngine
  };
})();
