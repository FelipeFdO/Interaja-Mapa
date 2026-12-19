// Geografia Física do Brasil para o módulo Brasil & IBGE:
// 1. Os 6 Climas do Brasil (âncoras para mapa em gradiente contínuo + resumo didático)
// 2. As 5 Massas de Ar (dinâmica de Verão vs. Inverno com setas curvas)
// 3. Grandes Rios Brasileiros, Bacias Hidrográficas, Hidrelétricas e Aquíferos

window.BRASIL_CLIMAS_META = {
  'Equatorial Úmido': {
    color: '#047857',
    darkColor: '#059669',
    tempMedia: '25°C a 28°C (baixa amplitude térmica)',
    chuvas: '2.000 a 3.000 mm/ano (chuvas abundantes o ano todo)',
    resumo: 'Atua na Amazônia sob forte influência da mEc (evapotranspiração da floresta — "rios voadores"). Quente e chuvoso praticamente sem estação seca.'
  },
  'Tropical Típico': {
    color: '#f59e0b',
    darkColor: '#d97706',
    tempMedia: '20°C a 27°C',
    chuvas: '1.200 a 1.800 mm/ano (2 estações bem definidas)',
    resumo: 'Predomina no Brasil Central (Cerrado): possui verão quente e chuvoso (avanço da mEc) e inverno ameno e seco (estabilidade atmosférica).'
  },
  'Semiárido': {
    color: '#dc2626',
    darkColor: '#ef4444',
    tempMedia: '26°C a 29°C (médias mais altas do país)',
    chuvas: '300 a 800 mm/ano (irregulares e mal distribuídas)',
    resumo: 'Típico do Sertão Nordestino (Polígono das Secas). O relevo (como o Planalto da Borborema) e a circulação atmosférica dificultam a chegada de umidade.'
  },
  'Tropical de Altitude': {
    color: '#60a5fa',
    darkColor: '#3b82f6',
    tempMedia: '17°C a 22°C (invernos mais frescos)',
    chuvas: '1.300 a 1.700 mm/ano (concentradas no verão)',
    resumo: 'Ocorre nas terras altas e serras do Sudeste (MG, SP, RJ, ES) e sul de Goiás/DF, onde altitudes acima de 800 m amenizam as temperaturas.'
  },
  'Tropical Atlântico (Litorâneo)': {
    color: '#0284c7',
    darkColor: '#0ea5e9',
    tempMedia: '22°C a 26°C',
    chuvas: '1.500 a 2.200 mm/ano',
    resumo: 'Faixa costeira do RN ao litoral do Sudeste, sob ação constante da mTa (ventos alísios úmidos do Atlântico). No litoral nordestino chove mais no outono/inverno.'
  },
  'Subtropical Úmido': {
    color: '#7c3aed',
    darkColor: '#8b5cf6',
    tempMedia: '14°C a 20°C (maior amplitude térmica anual)',
    chuvas: '1.300 a 2.000 mm/ano (bem distribuídas o ano todo)',
    resumo: 'Abaixo do Trópico de Capricórnio (Região Sul e sul de SP/MS). Quatro estações perceptíveis, frentes frias frequentes (mPa), geadas e neve ocasional nas serras.'
  }
};

// Âncoras geográficas (lon, lat, clima) para superfície em gradiente contínuo dos Climas do Brasil
window.BRASIL_CLIMAS_ANCHORS = [
  // Equatorial Úmido
  [-70.5, -8.5, 'Equatorial Úmido'], [-65.0, -4.0, 'Equatorial Úmido'], [-60.0, -3.0, 'Equatorial Úmido'],
  [-61.0, 2.0, 'Equatorial Úmido'], [-52.0, 1.5, 'Equatorial Úmido'], [-55.0, -3.5, 'Equatorial Úmido'],
  [-49.5, -2.5, 'Equatorial Úmido'], [-63.0, -10.2, 'Equatorial Úmido'], [-58.0, -9.8, 'Equatorial Úmido'],
  [-46.2, -2.8, 'Equatorial Úmido'],
  // Tropical Típico
  [-55.0, -14.5, 'Tropical Típico'], [-51.5, -13.5, 'Tropical Típico'], [-48.3, -10.0, 'Tropical Típico'],
  [-45.0, -6.5, 'Tropical Típico'], [-44.5, -9.0, 'Tropical Típico'], [-45.5, -12.8, 'Tropical Típico'],
  [-49.5, -16.5, 'Tropical Típico'], [-54.5, -19.5, 'Tropical Típico'], [-56.8, -18.0, 'Tropical Típico'],
  [-48.0, -19.0, 'Tropical Típico'], [-50.5, -21.2, 'Tropical Típico'], [-44.5, -17.0, 'Tropical Típico'],
  // Semiárido
  [-39.5, -5.3, 'Semiárido'], [-41.2, -7.5, 'Semiárido'], [-37.0, -6.2, 'Semiárido'],
  [-37.5, -7.5, 'Semiárido'], [-38.8, -8.6, 'Semiárido'], [-40.5, -10.2, 'Semiárido'],
  [-41.5, -12.5, 'Semiárido'], [-42.2, -14.2, 'Semiárido'], [-37.6, -9.5, 'Semiárido'],
  // Tropical Atlântico (Litorâneo)
  [-35.1, -5.9, 'Tropical Atlântico (Litorâneo)'], [-34.8, -7.2, 'Tropical Atlântico (Litorâneo)'],
  [-35.0, -8.2, 'Tropical Atlântico (Litorâneo)'], [-35.7, -9.7, 'Tropical Atlântico (Litorâneo)'],
  [-37.0, -11.0, 'Tropical Atlântico (Litorâneo)'], [-38.4, -13.0, 'Tropical Atlântico (Litorâneo)'],
  [-39.1, -15.5, 'Tropical Atlântico (Litorâneo)'], [-39.3, -17.6, 'Tropical Atlântico (Litorâneo)'],
  [-40.2, -20.2, 'Tropical Atlântico (Litorâneo)'], [-42.2, -22.8, 'Tropical Atlântico (Litorâneo)'],
  [-45.5, -23.8, 'Tropical Atlântico (Litorâneo)'],
  // Tropical de Altitude
  [-44.0, -19.8, 'Tropical de Altitude'], [-43.5, -21.6, 'Tropical de Altitude'],
  [-45.6, -22.3, 'Tropical de Altitude'], [-46.8, -22.8, 'Tropical de Altitude'],
  [-47.8, -15.8, 'Tropical de Altitude'], [-41.2, -20.4, 'Tropical de Altitude'],
  // Subtropical Úmido
  [-51.8, -24.5, 'Subtropical Úmido'], [-49.3, -25.4, 'Subtropical Úmido'],
  [-50.6, -27.3, 'Subtropical Úmido'], [-52.0, -28.6, 'Subtropical Úmido'],
  [-55.2, -29.8, 'Subtropical Úmido'], [-53.0, -31.2, 'Subtropical Úmido'],
  [-48.5, -24.4, 'Subtropical Úmido'], [-54.0, -23.5, 'Subtropical Úmido']
];

// Dinâmica das 5 Massas de Ar no Verão vs. Inverno
window.BRASIL_MASSAS_DE_AR = {
  verao: {
    resumo: '☀️ Verão (Dez–Mar): A Massa Equatorial Continental (mEc — quente e muito úmida pelos "rios voadores" da Amazônia) expande-se por quase todo o país, provocando chuvas intensas no Centro-Oeste e Sudeste (ZCAS).',
    setas: [
      { sigla: 'mEc', nome: 'Equatorial Continental (Quente e Úmida)', cor: '#059669', from: [-63.0, -3.5], ctrl: [-54.0, -10.5], to: [-47.5, -18.5] },
      { sigla: 'mEc', nome: 'Rios Voadores p/ Sul/Sudeste', cor: '#059669', from: [-62.0, -5.0], ctrl: [-58.0, -15.0], to: [-51.5, -24.0] },
      { sigla: 'mEc', nome: 'Expansão Norte/Nordeste', cor: '#059669', from: [-58.0, -3.0], ctrl: [-50.0, -5.0], to: [-43.5, -8.5] },
      { sigla: 'mEa', nome: 'Equatorial Atlântica (Alísios)', cor: '#0284c7', from: [-42.0, 2.5], ctrl: [-45.5, -0.5], to: [-49.5, -2.5] },
      { sigla: 'mTa', nome: 'Tropical Atlântica (Quente e Úmida)', cor: '#2563eb', from: [-32.5, -16.0], ctrl: [-36.5, -17.5], to: [-41.5, -20.0] },
      { sigla: 'mTc', nome: 'Tropical Continental (Quente e Seca)', cor: '#ea580c', from: [-60.5, -23.5], ctrl: [-57.5, -21.5], to: [-55.0, -20.0] }
    ]
  },
  inverno: {
    resumo: '❄️ Inverno (Jun–Set): A mEc recua para a Amazônia (deixando o Brasil Central seco) e a Massa Polar Atlântica (mPa — fria) avança em 3 ramos: frentes frias/geadas no Sul e Sudeste, chuvas frontais no litoral do Nordeste e o fenômeno da "Friagem" no Acre/Rondônia!',
    setas: [
      { sigla: 'mPa', nome: 'Polar Atlântica (Frentes Frias Sul/Sudeste)', cor: '#6366f1', from: [-53.5, -34.5], ctrl: [-50.5, -28.0], to: [-46.5, -21.5] },
      { sigla: 'mPa (Friagem)', nome: 'Ramo Continental — Friagem na Amazônia', cor: '#4f46e5', from: [-56.0, -33.5], ctrl: [-58.5, -21.0], to: [-63.5, -10.0] },
      { sigla: 'mPa', nome: 'Ramo Litorâneo — Chuvas de Inverno no NE', cor: '#6366f1', from: [-44.0, -27.0], ctrl: [-37.5, -19.0], to: [-35.0, -10.0] },
      { sigla: 'mTa', nome: 'Tropical Atlântica', cor: '#0284c7', from: [-32.5, -14.0], ctrl: [-36.0, -14.5], to: [-39.5, -15.5] },
      { sigla: 'mEc', nome: 'mEc Recuada na Amazônia Ocidental', cor: '#059669', from: [-66.5, -3.5], ctrl: [-62.0, -3.0], to: [-57.0, -3.2] }
    ]
  }
};

// Principais Rios do Brasil (coordenadas da nascente -> foz com curvas reais + sinuosidade orgânica leve p/ spline)
window.BRASIL_RIOS = [
  {
    nome: 'Rio Solimões / Amazonas', bacia: 'Bacia Amazônica', width: 3.6, meander: 0.11,
    pts: [[-69.95,-4.22],[-68.9,-3.45],[-67.9,-2.85],[-66.8,-2.65],[-65.7,-3.15],[-64.7,-3.38],[-63.4,-3.85],[-62.1,-3.82],[-60.8,-3.32],[-59.9,-3.14],[-58.8,-3.18],[-57.7,-2.68],[-56.7,-2.45],[-55.5,-2.05],[-54.7,-2.38],[-53.6,-1.98],[-52.5,-1.58],[-51.3,-1.05],[-50.4,-0.32],[-49.5,0.28]]
  },
  {
    nome: 'Rio Negro', bacia: 'Bacia Amazônica', width: 2.3, meander: 0.09,
    pts: [[-67.4,1.35],[-67.08,0.12],[-66.2,-0.25],[-65.0,-0.42],[-63.9,-0.75],[-62.9,-0.98],[-61.8,-1.45],[-61.0,-2.05],[-60.4,-2.68],[-59.95,-3.13]]
  },
  {
    nome: 'Rio Juruá (meandrante)', bacia: 'Bacia Amazônica', width: 1.7, meander: 0.20,
    pts: [[-72.7,-7.65],[-71.9,-7.15],[-70.8,-6.72],[-69.8,-6.62],[-68.6,-6.05],[-67.7,-5.35],[-66.9,-4.85],[-66.2,-3.85],[-65.75,-2.68]]
  },
  {
    nome: 'Rio Purus (um dos mais sinuosos do mundo)', bacia: 'Bacia Amazônica', width: 1.9, meander: 0.22,
    pts: [[-70.5,-9.95],[-69.2,-9.25],[-67.4,-8.75],[-65.8,-7.75],[-64.8,-7.25],[-63.6,-6.32],[-62.4,-5.45],[-61.4,-4.55],[-60.65,-3.68]]
  },
  {
    nome: 'Rio Madeira', bacia: 'Bacia Amazônica', width: 2.4, meander: 0.11,
    pts: [[-65.35,-10.78],[-65.3,-9.72],[-64.6,-9.28],[-63.9,-8.75],[-63.1,-8.02],[-62.3,-7.18],[-61.3,-6.15],[-60.3,-5.18],[-59.5,-4.28],[-58.78,-3.38]]
  },
  {
    nome: 'Rio Tapajós', bacia: 'Bacia Amazônica', width: 2.1, meander: 0.09,
    pts: [[-58.15,-8.85],[-57.7,-7.45],[-57.1,-6.42],[-56.4,-5.25],[-55.7,-4.28],[-55.2,-3.25],[-54.72,-2.40]]
  },
  {
    nome: 'Rio Xingu', bacia: 'Bacia Amazônica', width: 2.1, meander: 0.11,
    pts: [[-53.4,-12.35],[-53.1,-10.75],[-52.6,-9.15],[-52.4,-7.55],[-52.0,-6.55],[-52.6,-5.05],[-52.2,-3.22],[-51.65,-3.48],[-51.9,-2.55],[-52.2,-1.68]]
  },
  {
    nome: 'Rio Tocantins', bacia: 'Bacia Tocantins-Araguaia (100% brasileira)', width: 2.3, meander: 0.09,
    pts: [[-48.9,-15.15],[-48.5,-13.65],[-48.4,-11.95],[-48.35,-10.22],[-48.0,-8.55],[-47.48,-7.32],[-47.48,-5.52],[-49.12,-5.35],[-49.67,-4.22],[-49.5,-2.95],[-49.15,-2.05],[-48.6,-1.45]]
  },
  {
    nome: 'Rio Araguaia', bacia: 'Bacia Tocantins-Araguaia', width: 2.1, meander: 0.12,
    pts: [[-53.0,-17.85],[-52.25,-15.90],[-51.1,-14.92],[-50.65,-13.15],[-50.6,-11.55],[-50.0,-9.85],[-49.28,-8.26],[-48.52,-6.42],[-48.05,-5.82],[-48.7,-5.38]]
  },
  {
    nome: 'Rio São Francisco ("Velho Chico")', bacia: 'Bacia do São Francisco', width: 2.7, meander: 0.10,
    pts: [[-46.4,-20.25],[-45.45,-18.95],[-45.25,-18.20],[-44.88,-17.22],[-44.35,-15.48],[-43.8,-14.32],[-43.42,-13.25],[-43.2,-12.05],[-42.7,-10.82],[-41.8,-10.12],[-40.85,-9.45],[-39.9,-8.95],[-38.9,-8.55],[-38.22,-9.38],[-37.45,-9.78],[-36.8,-10.22],[-36.4,-10.50]]
  },
  {
    nome: 'Rio Parnaíba', bacia: 'Bacia do Parnaíba', width: 1.8, meander: 0.10,
    pts: [[-45.92,-9.85],[-45.2,-8.75],[-44.1,-7.45],[-43.02,-6.78],[-42.72,-5.85],[-42.82,-5.08],[-42.45,-4.05],[-41.82,-2.85]]
  },
  {
    nome: 'Rio Jequitinhonha', bacia: 'Atlântico Leste', width: 1.5, meander: 0.10,
    pts: [[-43.5,-18.25],[-42.6,-17.15],[-41.7,-16.65],[-40.7,-16.15],[-39.6,-15.98],[-38.88,-15.86]]
  },
  {
    nome: 'Rio Doce', bacia: 'Atlântico Sudeste/Leste', width: 1.55, meander: 0.10,
    pts: [[-43.3,-20.38],[-42.55,-19.48],[-41.95,-18.86],[-41.15,-19.52],[-40.63,-19.54],[-39.82,-19.64]]
  },
  {
    nome: 'Rio Paraíba do Sul', bacia: 'Atlântico Sudeste', width: 1.5, meander: 0.08,
    pts: [[-45.95,-23.32],[-45.55,-23.02],[-44.95,-22.58],[-44.1,-22.50],[-43.1,-22.12],[-42.1,-21.65],[-41.32,-21.75],[-41.05,-21.62]]
  },
  {
    nome: 'Rio Paraná', bacia: 'Bacia Platina / Paraná', width: 2.7, meander: 0.08,
    pts: [[-51.02,-20.08],[-51.62,-20.78],[-51.85,-21.48],[-52.32,-22.25],[-53.05,-22.75],[-53.55,-23.38],[-54.05,-24.05],[-54.35,-24.75],[-54.58,-25.55]]
  },
  {
    nome: 'Rio Tietê', bacia: 'Bacia do Paraná', width: 1.65, meander: 0.11,
    pts: [[-45.85,-23.54],[-46.65,-23.52],[-47.35,-23.22],[-48.15,-22.75],[-48.55,-22.48],[-49.25,-21.85],[-50.15,-21.25],[-51.38,-20.66]]
  },
  {
    nome: 'Rio Paraguai (Pantanal)', bacia: 'Bacia Platina / Paraguai', width: 2.1, meander: 0.18,
    pts: [[-57.2,-14.85],[-57.68,-16.08],[-57.65,-17.25],[-57.42,-18.15],[-57.62,-19.01],[-57.48,-19.95],[-57.92,-20.95],[-57.88,-21.70],[-57.96,-22.18]]
  },
  {
    nome: 'Rio Uruguai', bacia: 'Bacia Platina / Uruguai', width: 2.0, meander: 0.10,
    pts: [[-50.8,-27.62],[-51.9,-27.38],[-52.9,-27.12],[-53.85,-27.18],[-54.6,-27.55],[-55.4,-28.15],[-56.02,-28.55],[-56.6,-29.15],[-57.08,-29.78],[-57.62,-30.22]]
  }
];

window.BRASIL_HIDRELETRICAS = [
  { lon: -54.59, lat: -25.41, nome: 'UHE Itaipu Binacional (Rio Paraná)', resumo: 'Brasil / Paraguai (14.000 MW): uma das maiores geradoras de energia limpa e renovável da história mundial.' },
  { lon: -51.78, lat: -3.13, nome: 'UHE Belo Monte (Rio Xingu — PA)', resumo: 'Maior usina hidrelétrica 100% brasileira em capacidade instalada (11.233 MW), operando a fio d’água na Volta Grande do Xingu.' },
  { lon: -49.64, lat: -3.83, nome: 'UHE Tucuruí (Rio Tocantins — PA)', resumo: 'Grande hidrelétrica da Amazônia Oriental (8.370 MW), fundamental para projetos mínero-metalúrgicos (Carajás) e interligação nacional.' },
  { lon: -40.82, lat: -9.43, nome: 'UHE e Lago de Sobradinho (Rio São Francisco — BA)', resumo: 'Um dos maiores lagos artificiais do mundo, essencial para regularização hídrica, irrigação de fruticultura (Petrolina/Juazeiro) e energia no Semiárido.' },
  { lon: -37.79, lat: -9.62, nome: 'UHE Xingó (Cânion do São Francisco — AL/SE)', resumo: 'Grande usina geradora (3.162 MW) encravada nos cânions do Baixo São Francisco.' },
  { lon: -52.5, lat: -22.5, nome: 'Aquífero Guarani (Subterrâneo)', resumo: 'Imenso reservatório subterrâneo transfronteiriço nas rochas areníticas da Bacia do Paraná (Centro-Sul do Brasil, Paraguai, Uruguai e Argentina).' },
  { lon: -56.0, lat: -2.8, nome: 'Aquífero Alter do Chão / SAGA (Amazônia)', resumo: 'Sistema Aquífero Grande Amazônia: maior reserva subterrânea de água doce em volume estimado do planeta!' }
];
