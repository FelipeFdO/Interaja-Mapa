// Dados oficiais consolidados por Unidade da Federação (26 estados + DF)
// Fontes de referência:
// - IBGE: Mapa de Biomas do Brasil por UF, Área Territorial Oficial (km²) e População Censo Demográfico 2022.
// - MapBiomas: Relatório Anual do Desmatamento no Brasil (RAD 2024 - ha desmatados em 2024) e Cobertura e Uso da Terra (Coleção 9 - % vegetação nativa remanescente e % uso agropecuário).

window.BRASIL_BIOMAS_META = {
  'Amazônia': {
    color: '#15803d',
    darkColor: '#16a34a',
    desmat2024_ha: 377708,
    variacao2024: '−16,8% vs 2023',
    resumo: 'Maior bioma brasileiro (~49% do território nacional). Floresta tropical úmida de altíssima biodiversidade e papel crucial no regime de chuvas da América do Sul ("rios voadores").'
  },
  'Cerrado': {
    color: '#d97706',
    darkColor: '#f59e0b',
    desmat2024_ha: 652197,
    variacao2024: '−41,2% vs 2023 (1º em área desmatada)',
    resumo: 'Savana mais biodiversa do mundo (~24% do país) e "berço das águas" do Brasil. Atualmente é o bioma mais pressionado pelo desmatamento, concentrado na fronteira agrícola do MATOPIBA.'
  },
  'Mata Atlântica': {
    color: '#0d9488',
    darkColor: '#14b8a6',
    desmat2024_ha: 29721,
    variacao2024: '+2,0% vs 2023',
    resumo: 'Floresta tropical costeira e de interior onde vive ~70% da população brasileira. Sofreu o maior desmatamento histórico desde o período colonial, restando hoje cerca de 24% da cobertura florestal/nativa.'
  },
  'Caatinga': {
    color: '#eab308',
    darkColor: '#facc15',
    desmat2024_ha: 140331,
    variacao2024: '−13,4% vs 2023 (3º em área desmatada)',
    resumo: 'Único bioma exclusivamente brasileiro (~10% do país), adaptado ao clima semiárido com vegetação xerófila. Sofre pressão por lenha, agropecuária e expansão de grandes empreendimentos.'
  },
  'Pantanal': {
    color: '#0284c7',
    darkColor: '#38bdf8',
    desmat2024_ha: 32436,
    variacao2024: '−58,6% vs 2023',
    resumo: 'Maior planície inundável contínua do planeta, presente no Mato Grosso do Sul (~30% da UF) e Mato Grosso (~7% da UF). Fortemente sensível a secas severas, incêndios e uso nas cabeceiras do Cerrado.'
  },
  'Pampa': {
    color: '#84cc16',
    darkColor: '#a3e635',
    desmat2024_ha: 3110,
    variacao2024: '−42,1% vs 2023',
    resumo: 'Campos sulinos subtropicais restritos ao Rio Grande do Sul (~69% do estado). Marcado por vegetação campestre, pecuária extensiva tradicional e conversão para monoculturas de grãos e silvicultura.'
  }
};

// Definição modular de indicadores numéricos (fácil adicionar PIB, IDH, Saneamento, Educação etc. no futuro)
window.BRASIL_INDICADORES = [
  {
    id: 'desmat_2024_ha',
    nome: 'Desmatamento em 2024 (ha)',
    curto: 'Desmatamento 2024',
    unidade: 'ha',
    categoria: 'Desmatamento',
    fonte: 'MapBiomas RAD 2024',
    palette: ['#fef9c3', '#fde047', '#fb923c', '#ef4444', '#991b1b'],
    descricao: 'Total de hectares de vegetação nativa suprimidos em 2024. Evidencia o avanço na fronteira do MATOPIBA (MA, TO, PI, BA) e no arco amazônico (PA, MT, AM).',
    format: v => Math.round(v).toLocaleString('pt-BR') + ' ha',
    shortFormat: v => v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' mil ha' : Math.round(v) + ' ha'
  },
  {
    id: 'pressao_desmat_km2',
    nome: 'Intensidade do Desmatamento (ha / 1.000 km²)',
    curto: 'Intensidade Desmat.',
    unidade: 'ha/1000km²',
    categoria: 'Desmatamento',
    fonte: 'RAD 2024 / Área IBGE',
    palette: ['#fef3c7', '#fcd34d', '#f97316', '#dc2626', '#7f1d1d'],
    descricao: 'Área desmatada em 2024 proporcional ao tamanho do estado (hectares perdidos para cada 1.000 km² de território). Mostra onde a velocidade relativa de perda atual é mais intensa.',
    format: v => v.toFixed(1).replace('.', ',') + ' ha/1.000 km²',
    shortFormat: v => v.toFixed(0) + ' ha/mil km²'
  },
  {
    id: 'veg_nativa_pct',
    nome: 'Vegetação Nativa Remanescente (%)',
    curto: 'Veg. Nativa (%)',
    unidade: '%',
    categoria: 'Biomas e Cobertura',
    fonte: 'MapBiomas Col. 9',
    palette: ['#ef4444', '#fb923c', '#fde047', '#4ade80', '#15803d'],
    descricao: 'Percentual do território estadual ainda coberto por vegetação nativa (florestas, savanas e campos naturais). Contrasta estados preservados da Amazônia (>90%) com estados historicamente convertidos (~21%).',
    format: v => v.toFixed(1).replace('.', ',') + '%',
    shortFormat: v => Math.round(v) + '%'
  },
  {
    id: 'agropecuaria_pct',
    nome: 'Área de Uso Agropecuário (%)',
    curto: 'Agropecuária (%)',
    unidade: '%',
    categoria: 'Biomas e Cobertura',
    fonte: 'MapBiomas / IBGE',
    palette: ['#f1f5f9', '#fde68a', '#f59e0b', '#d97706', '#78350f'],
    descricao: 'Percentual do território da UF ocupado por pastagens, lavouras temporárias/perenes e mosaicos agropecuários consolidados ao longo da história.',
    format: v => v.toFixed(1).replace('.', ',') + '%',
    shortFormat: v => Math.round(v) + '%'
  },
  {
    id: 'cerrado_pct',
    nome: 'Proporção de Bioma Cerrado na UF (%)',
    curto: '% de Cerrado',
    unidade: '%',
    categoria: 'Biomas e Cobertura',
    fonte: 'IBGE Biomas',
    palette: ['#f8fafc', '#fef08a', '#fbbf24', '#d97706', '#92400e'],
    descricao: 'Fração do território estadual inserida no bioma Cerrado segundo o recorte oficial do IBGE.',
    format: v => Math.round(v) + '%',
    shortFormat: v => Math.round(v) + '%'
  },
  {
    id: 'densidade_hab_km2',
    nome: 'Densidade Demográfica (hab/km²)',
    curto: 'Densidade (hab/km²)',
    unidade: 'hab/km²',
    categoria: 'Demografia IBGE',
    fonte: 'IBGE Censo 2022',
    palette: ['#eff6ff', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'],
    descricao: 'Habitantes por km² (Censo IBGE 2022). Útil para correlacionar com o desmatamento: mostra que o desmatamento recente ocorre nas frentes agropecuárias de baixa densidade, e não nas metrópoles.',
    format: v => v.toFixed(1).replace('.', ',') + ' hab/km²',
    shortFormat: v => v.toFixed(1).replace('.', ',')
  },
  {
    id: 'populacao_2022',
    nome: 'População Residente (Censo 2022)',
    curto: 'População 2022',
    unidade: 'hab',
    categoria: 'Demografia IBGE',
    fonte: 'IBGE Censo 2022',
    palette: ['#f3e8ff', '#d8b4fe', '#a855f7', '#7e22ce', '#4c1d95'],
    descricao: 'População total recenseada pelo IBGE em 2022.',
    format: v => Math.round(v).toLocaleString('pt-BR') + ' hab.',
    shortFormat: v => (v / 1e6).toFixed(1).replace('.', ',') + ' mi'
  },
  {
    id: 'area_ti_pct',
    nome: 'Terras Indígenas Demarcadas (% da UF)',
    curto: 'Terras Indígenas (%)',
    unidade: '%',
    categoria: 'Territórios Indígenas',
    fonte: 'FUNAI / ISA',
    palette: ['#f8fafc', '#bbf7d0', '#4ade80', '#16a34a', '#064e3b'],
    descricao: 'Percentual da área territorial da UF ocupado por Terras Indígenas reconhecidas (FUNAI/ISA). Cerca de 98% da área demarcada do país concentra-se na Amazônia Legal, funcionando como barreira vital contra o desmatamento.',
    format: v => v.toFixed(2).replace('.', ',') + '%',
    shortFormat: v => v >= 1 ? v.toFixed(1).replace('.', ',') + '%' : '<1%'
  },
  {
    id: 'pop_indigena_2022',
    nome: 'População Indígena (Censo IBGE 2022)',
    curto: 'Pop. Indígena 2022',
    unidade: 'hab',
    categoria: 'Territórios Indígenas',
    fonte: 'IBGE Censo 2022',
    palette: ['#fefce8', '#fde68a', '#f59e0b', '#b45309', '#451a03'],
    descricao: 'População autodeclarada indígena recenseada em 2022 (total Brasil: 1.693.535 pessoas). Destaca grandes populações tanto no Amazonas quanto na Bahia, Mato Grosso do Sul e Pernambuco.',
    format: v => Math.round(v).toLocaleString('pt-BR') + ' indígenas',
    shortFormat: v => v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' mil' : String(v)
  },
  {
    id: 'area_km2',
    nome: 'Área Territorial Oficial (km²)',
    curto: 'Área (km²)',
    unidade: 'km²',
    categoria: 'Demografia e Território (IBGE)',
    fonte: 'IBGE Malha Territorial',
    palette: ['#ecfeff', '#67e8f9', '#06b6d4', '#0e7490', '#164e63'],
    descricao: 'Extensão territorial oficial da Unidade da Federação segundo o IBGE.',
    format: v => Math.round(v).toLocaleString('pt-BR') + ' km²',
    shortFormat: v => Math.round(v / 1000) + ' mil km²'
  },
  {
    id: 'urbanizacao_pct',
    nome: 'Taxa de Urbanização (%)',
    curto: 'Urbanização (%)',
    unidade: '%',
    categoria: 'Demografia e Território (IBGE)',
    fonte: 'IBGE Censo / PNAD',
    palette: ['#f1f5f9', '#cbd5e1', '#60a5fa', '#2563eb', '#1e3a8a'],
    descricao: 'Percentual da população residente em áreas urbanas. Estados do Sudeste e Centro-Oeste superam 90%, enquanto Maranhão, Piauí e Pará possuem maior parcela rural.',
    format: v => v.toFixed(1).replace('.', ',') + '%',
    shortFormat: v => Math.round(v) + '%'
  },
  {
    id: 'idhm',
    nome: 'IDH Estadual (Índice de Desenv. Humano)',
    curto: 'IDH Estadual',
    unidade: '',
    categoria: 'Economia e Qualidade de Vida (IBGE)',
    fonte: 'Atlas Brasil / PNUD / IBGE',
    palette: ['#fee2e2', '#fde68a', '#86efac', '#22c55e', '#14532d'],
    descricao: 'Índice de Desenvolvimento Humano (0 a 1), combinando longevidade, educação e renda. Liderado por DF (0,814), SP (0,806) e SC (0,792).',
    format: v => v.toFixed(3).replace('.', ','),
    shortFormat: v => v.toFixed(3).replace('.', ',')
  },
  {
    id: 'pib_per_capita',
    nome: 'PIB per capita (R$)',
    curto: 'PIB per capita',
    unidade: 'R$',
    categoria: 'Economia e Qualidade de Vida (IBGE)',
    fonte: 'IBGE Contas Regionais',
    palette: ['#fefce8', '#bef264', '#22c55e', '#0284c7', '#1e3a8a'],
    descricao: 'Produto Interno Bruto dividido pela população da UF. Destaca o peso de serviços/administração no DF, indústria/serviços em SP/SC/RJ e o salto do agronegócio em MT e MS.',
    format: v => 'R$ ' + Math.round(v).toLocaleString('pt-BR'),
    shortFormat: v => 'R$ ' + (v / 1000).toFixed(0) + ' mil'
  },
  {
    id: 'renda_domiciliar_pc',
    nome: 'Rendimento Domiciliar Mensal per capita (R$)',
    curto: 'Renda per capita',
    unidade: 'R$',
    categoria: 'Economia e Qualidade de Vida (IBGE)',
    fonte: 'IBGE PNAD Contínua',
    palette: ['#fff7ed', '#fed7aa', '#38bdf8', '#2563eb', '#1e1b4b'],
    descricao: 'Renda média mensal por morador nos domicílios da UF apurada pelo IBGE.',
    format: v => 'R$ ' + Math.round(v).toLocaleString('pt-BR'),
    shortFormat: v => 'R$ ' + Math.round(v).toLocaleString('pt-BR')
  },
  {
    id: 'alfabetizacao_pct',
    nome: 'Taxa de Alfabetização — 15+ anos (Censo 2022)',
    curto: 'Alfabetização (%)',
    unidade: '%',
    categoria: 'Educação, Saúde e Saneamento (IBGE)',
    fonte: 'IBGE Censo 2022',
    palette: ['#fecaca', '#fde047', '#86efac', '#16a34a', '#064e3b'],
    descricao: 'Percentual da população de 15 anos ou mais alfabetizada segundo o Censo Demográfico 2022 (média nacional: 93,0%).',
    format: v => v.toFixed(1).replace('.', ',') + '%',
    shortFormat: v => v.toFixed(1).replace('.', ',') + '%'
  },
  {
    id: 'esgoto_adequado_pct',
    nome: 'Saneamento: Esgotamento Adequado (Censo 2022)',
    curto: 'Esgoto Adequado (%)',
    unidade: '%',
    categoria: 'Educação, Saúde e Saneamento (IBGE)',
    fonte: 'IBGE Censo 2022',
    palette: ['#fee2e2', '#fdba74', '#fde047', '#38bdf8', '#0369a1'],
    descricao: 'Proporção de domicílios atendidos por rede geral/pluvial ou fossa séptica ligada/não ligada à rede (Censo 2022). Mostra forte desigualdade regional entre Sudeste/Sul e Norte/Nordeste.',
    format: v => v.toFixed(1).replace('.', ',') + '%',
    shortFormat: v => Math.round(v) + '%'
  },
  {
    id: 'esperanca_vida',
    nome: 'Esperança de Vida ao Nascer (anos)',
    curto: 'Esperança de Vida',
    unidade: 'anos',
    categoria: 'Educação, Saúde e Saneamento (IBGE)',
    fonte: 'IBGE Tábuas de Mortalidade',
    palette: ['#fef2f2', '#fbcfe8', '#c084fc', '#7e22ce', '#3b0764'],
    descricao: 'Número médio de anos de vida esperados para um recém-nascido na UF segundo as projeções demográficas do IBGE.',
    format: v => v.toFixed(1).replace('.', ',') + ' anos',
    shortFormat: v => v.toFixed(1).replace('.', ',') + ' a'
  }
];

// Dados por UF (27 Unidades da Federação)
const RAW_UF_DATA = {
  AC: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 100 },
    area_km2: 164173,
    populacao_2022: 830018,
    desmat_2024_ha: 37703,
    veg_nativa_pct: 86.2,
    agropecuaria_pct: 13.1,
    matopiba: false
  },
  AL: {
    biomaPred: 'Mata Atlântica',
    biomas: { 'Mata Atlântica': 52, 'Caatinga': 48 },
    area_km2: 27831,
    populacao_2022: 3127683,
    desmat_2024_ha: 1890,
    veg_nativa_pct: 21.3,
    agropecuaria_pct: 73.5,
    matopiba: false
  },
  AM: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 100 },
    area_km2: 1559168,
    populacao_2022: 3941613,
    desmat_2024_ha: 79569,
    veg_nativa_pct: 95.1,
    agropecuaria_pct: 2.6,
    matopiba: false
  },
  AP: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 100 },
    area_km2: 142471,
    populacao_2022: 733759,
    desmat_2024_ha: 624,
    veg_nativa_pct: 95.4,
    agropecuaria_pct: 2.1,
    matopiba: false
  },
  BA: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 54, 'Cerrado': 27, 'Mata Atlântica': 19 },
    area_km2: 564760,
    populacao_2022: 14141626,
    desmat_2024_ha: 133335,
    veg_nativa_pct: 52.8,
    agropecuaria_pct: 44.2,
    matopiba: true
  },
  CE: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 100 },
    area_km2: 148894,
    populacao_2022: 8794957,
    desmat_2024_ha: 40066,
    veg_nativa_pct: 57.4,
    agropecuaria_pct: 38.6,
    matopiba: false
  },
  DF: {
    biomaPred: 'Cerrado',
    biomas: { 'Cerrado': 100 },
    area_km2: 5761,
    populacao_2022: 2817381,
    desmat_2024_ha: 298,
    veg_nativa_pct: 41.5,
    agropecuaria_pct: 38.2,
    matopiba: false
  },
  ES: {
    biomaPred: 'Mata Atlântica',
    biomas: { 'Mata Atlântica': 100 },
    area_km2: 46074,
    populacao_2022: 3833712,
    desmat_2024_ha: 430,
    veg_nativa_pct: 30.2,
    agropecuaria_pct: 64.5,
    matopiba: false
  },
  GO: {
    biomaPred: 'Cerrado',
    biomas: { 'Cerrado': 97, 'Mata Atlântica': 3 },
    area_km2: 340243,
    populacao_2022: 7056495,
    desmat_2024_ha: 19496,
    veg_nativa_pct: 32.8,
    agropecuaria_pct: 64.9,
    matopiba: false
  },
  MA: {
    biomaPred: 'Cerrado',
    biomas: { 'Cerrado': 65, 'Amazônia': 34, 'Caatinga': 1 },
    area_km2: 329651,
    populacao_2022: 6776699,
    desmat_2024_ha: 218298,
    veg_nativa_pct: 67.2,
    agropecuaria_pct: 30.4,
    matopiba: true
  },
  MG: {
    biomaPred: 'Cerrado',
    biomas: { 'Cerrado': 54, 'Mata Atlântica': 41, 'Caatinga': 5 },
    area_km2: 586514,
    populacao_2022: 20539989,
    desmat_2024_ha: 38149,
    veg_nativa_pct: 36.4,
    agropecuaria_pct: 60.1,
    matopiba: false
  },
  MS: {
    biomaPred: 'Cerrado',
    biomas: { 'Cerrado': 61, 'Pantanal': 30, 'Mata Atlântica': 9 },
    area_km2: 357146,
    populacao_2022: 2757013,
    desmat_2024_ha: 45875,
    veg_nativa_pct: 42.6,
    agropecuaria_pct: 55.2,
    matopiba: false
  },
  MT: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 54, 'Cerrado': 39, 'Pantanal': 7 },
    area_km2: 903207,
    populacao_2022: 3658649,
    desmat_2024_ha: 92662,
    veg_nativa_pct: 61.5,
    agropecuaria_pct: 37.1,
    matopiba: false
  },
  PA: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 98, 'Cerrado': 2 },
    area_km2: 1245871,
    populacao_2022: 8120131,
    desmat_2024_ha: 156990,
    veg_nativa_pct: 79.4,
    agropecuaria_pct: 18.2,
    matopiba: false
  },
  PB: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 92, 'Mata Atlântica': 8 },
    area_km2: 56467,
    populacao_2022: 3974687,
    desmat_2024_ha: 7736,
    veg_nativa_pct: 49.5,
    agropecuaria_pct: 47.1,
    matopiba: false
  },
  PE: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 83, 'Mata Atlântica': 17 },
    area_km2: 98068,
    populacao_2022: 9058931,
    desmat_2024_ha: 14727,
    veg_nativa_pct: 47.2,
    agropecuaria_pct: 49.0,
    matopiba: false
  },
  PI: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 63, 'Cerrado': 37 },
    area_km2: 251755,
    populacao_2022: 3271199,
    desmat_2024_ha: 142871,
    veg_nativa_pct: 73.6,
    agropecuaria_pct: 24.5,
    matopiba: true
  },
  PR: {
    biomaPred: 'Mata Atlântica',
    biomas: { 'Mata Atlântica': 98, 'Cerrado': 2 },
    area_km2: 199299,
    populacao_2022: 11444380,
    desmat_2024_ha: 430,
    veg_nativa_pct: 28.4,
    agropecuaria_pct: 67.3,
    matopiba: false
  },
  RJ: {
    biomaPred: 'Mata Atlântica',
    biomas: { 'Mata Atlântica': 100 },
    area_km2: 43750,
    populacao_2022: 16055174,
    desmat_2024_ha: 180,
    veg_nativa_pct: 32.6,
    agropecuaria_pct: 55.8,
    matopiba: false
  },
  RN: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 95, 'Mata Atlântica': 5 },
    area_km2: 52810,
    populacao_2022: 3302729,
    desmat_2024_ha: 6121,
    veg_nativa_pct: 53.1,
    agropecuaria_pct: 41.8,
    matopiba: false
  },
  RO: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 99, 'Cerrado': 1 },
    area_km2: 237765,
    populacao_2022: 1581196,
    desmat_2024_ha: 20659,
    veg_nativa_pct: 61.2,
    agropecuaria_pct: 37.0,
    matopiba: false
  },
  RR: {
    biomaPred: 'Amazônia',
    biomas: { 'Amazônia': 100 },
    area_km2: 223645,
    populacao_2022: 636707,
    desmat_2024_ha: 23570,
    veg_nativa_pct: 92.4,
    agropecuaria_pct: 5.8,
    matopiba: false
  },
  RS: {
    biomaPred: 'Pampa',
    biomas: { 'Pampa': 69, 'Mata Atlântica': 31 },
    area_km2: 281707,
    populacao_2022: 10882965,
    desmat_2024_ha: 3979,
    veg_nativa_pct: 33.9,
    agropecuaria_pct: 61.2,
    matopiba: false
  },
  SC: {
    biomaPred: 'Mata Atlântica',
    biomas: { 'Mata Atlântica': 100 },
    area_km2: 95731,
    populacao_2022: 7610361,
    desmat_2024_ha: 690,
    veg_nativa_pct: 38.7,
    agropecuaria_pct: 54.6,
    matopiba: false
  },
  SE: {
    biomaPred: 'Caatinga',
    biomas: { 'Caatinga': 51, 'Mata Atlântica': 49 },
    area_km2: 21938,
    populacao_2022: 2210004,
    desmat_2024_ha: 1240,
    veg_nativa_pct: 22.1,
    agropecuaria_pct: 72.4,
    matopiba: false
  },
  SP: {
    biomaPred: 'Mata Atlântica',
    biomas: { 'Mata Atlântica': 68, 'Cerrado': 32 },
    area_km2: 248219,
    populacao_2022: 44411238,
    desmat_2024_ha: 1180,
    veg_nativa_pct: 21.4,
    agropecuaria_pct: 70.8,
    matopiba: false
  },
  TO: {
    biomaPred: 'Cerrado',
    biomas: { 'Cerrado': 91, 'Amazônia': 9 },
    area_km2: 277424,
    populacao_2022: 1511460,
    desmat_2024_ha: 153311,
    veg_nativa_pct: 68.5,
    agropecuaria_pct: 29.8,
    matopiba: true
  }
};

// Dados do Censo Indígena IBGE 2022 (população) e proporção territorial de Terras Indígenas (FUNAI/ISA)
const INDIGENA_UF_STATS = {
  AC: { pop_indigena_2022: 31699,  area_ti_pct: 20.58 },
  AL: { pop_indigena_2022: 25725,  area_ti_pct: 0.48 },
  AM: { pop_indigena_2022: 490854, area_ti_pct: 34.14 },
  AP: { pop_indigena_2022: 11334,  area_ti_pct: 8.36 },
  BA: { pop_indigena_2022: 229103, area_ti_pct: 0.55 },
  CE: { pop_indigena_2022: 56353,  area_ti_pct: 0.25 },
  DF: { pop_indigena_2022: 5813,   area_ti_pct: 0.02 },
  ES: { pop_indigena_2022: 14411,  area_ti_pct: 0.41 },
  GO: { pop_indigena_2022: 19522,  area_ti_pct: 0.12 },
  MA: { pop_indigena_2022: 57214,  area_ti_pct: 7.46 },
  MG: { pop_indigena_2022: 36699,  area_ti_pct: 0.23 },
  MS: { pop_indigena_2022: 116346, area_ti_pct: 2.53 },
  MT: { pop_indigena_2022: 58231,  area_ti_pct: 16.77 },
  PA: { pop_indigena_2022: 80974,  area_ti_pct: 25.17 },
  PB: { pop_indigena_2022: 30140,  area_ti_pct: 0.60 },
  PE: { pop_indigena_2022: 106634, area_ti_pct: 0.42 },
  PI: { pop_indigena_2022: 7198,   area_ti_pct: 0.03 },
  PR: { pop_indigena_2022: 30460,  area_ti_pct: 0.45 },
  RJ: { pop_indigena_2022: 16964,  area_ti_pct: 0.11 },
  RN: { pop_indigena_2022: 11725,  area_ti_pct: 0.12 },
  RO: { pop_indigena_2022: 21153,  area_ti_pct: 21.13 },
  RR: { pop_indigena_2022: 97320,  area_ti_pct: 47.25 },
  RS: { pop_indigena_2022: 36096,  area_ti_pct: 0.40 },
  SC: { pop_indigena_2022: 21541,  area_ti_pct: 0.65 },
  SE: { pop_indigena_2022: 4708,   area_ti_pct: 0.20 },
  SP: { pop_indigena_2022: 55295,  area_ti_pct: 0.30 },
  TO: { pop_indigena_2022: 20023,  area_ti_pct: 9.37 }
};

// Indicadores Socioeconômicos Oficiais do IBGE (Censo 2022, Contas Regionais, PNAD e Atlas Brasil)
const SOCIOECON_UF_STATS = {
  AC: { idhm: 0.710, renda_domiciliar_pc: 888,  pib_per_capita: 24210, alfabetizacao_pct: 87.9, urbanizacao_pct: 73.9, esgoto_adequado_pct: 37.8, esperanca_vida: 75.1 },
  AL: { idhm: 0.684, renda_domiciliar_pc: 777,  pib_per_capita: 23620, alfabetizacao_pct: 82.3, urbanizacao_pct: 75.3, esgoto_adequado_pct: 48.2, esperanca_vida: 73.3 },
  AM: { idhm: 0.723, renda_domiciliar_pc: 800,  pib_per_capita: 33280, alfabetizacao_pct: 93.1, urbanizacao_pct: 81.4, esgoto_adequado_pct: 43.5, esperanca_vida: 73.0 },
  AP: { idhm: 0.688, renda_domiciliar_pc: 855,  pib_per_capita: 24860, alfabetizacao_pct: 93.5, urbanizacao_pct: 89.8, esgoto_adequado_pct: 31.4, esperanca_vida: 75.0 },
  BA: { idhm: 0.714, renda_domiciliar_pc: 843,  pib_per_capita: 25970, alfabetizacao_pct: 87.4, urbanizacao_pct: 75.7, esgoto_adequado_pct: 61.5, esperanca_vida: 74.6 },
  CE: { idhm: 0.726, renda_domiciliar_pc: 881,  pib_per_capita: 22150, alfabetizacao_pct: 85.9, urbanizacao_pct: 77.6, esgoto_adequado_pct: 55.4, esperanca_vida: 74.8 },
  DF: { idhm: 0.814, renda_domiciliar_pc: 2513, pib_per_capita: 92732, alfabetizacao_pct: 97.2, urbanizacao_pct: 96.8, esgoto_adequado_pct: 93.8, esperanca_vida: 79.0 },
  ES: { idhm: 0.771, renda_domiciliar_pc: 1295, pib_per_capita: 47290, alfabetizacao_pct: 94.4, urbanizacao_pct: 86.2, esgoto_adequado_pct: 83.4, esperanca_vida: 79.3 },
  GO: { idhm: 0.757, renda_domiciliar_pc: 1276, pib_per_capita: 39820, alfabetizacao_pct: 94.5, urbanizacao_pct: 91.9, esgoto_adequado_pct: 67.2, esperanca_vida: 75.0 },
  MA: { idhm: 0.676, renda_domiciliar_pc: 635,  pib_per_capita: 18540, alfabetizacao_pct: 85.0, urbanizacao_pct: 66.5, esgoto_adequado_pct: 35.1, esperanca_vida: 71.7 },
  MG: { idhm: 0.774, renda_domiciliar_pc: 1325, pib_per_capita: 41890, alfabetizacao_pct: 94.2, urbanizacao_pct: 87.8, esgoto_adequado_pct: 82.9, esperanca_vida: 78.2 },
  MS: { idhm: 0.755, renda_domiciliar_pc: 1471, pib_per_capita: 52180, alfabetizacao_pct: 94.6, urbanizacao_pct: 88.4, esgoto_adequado_pct: 64.8, esperanca_vida: 76.6 },
  MT: { idhm: 0.754, renda_domiciliar_pc: 1362, pib_per_capita: 65426, alfabetizacao_pct: 94.2, urbanizacao_pct: 84.9, esgoto_adequado_pct: 55.2, esperanca_vida: 75.3 },
  PA: { idhm: 0.690, renda_domiciliar_pc: 847,  pib_per_capita: 30140, alfabetizacao_pct: 91.2, urbanizacao_pct: 71.6, esgoto_adequado_pct: 32.8, esperanca_vida: 73.0 },
  PB: { idhm: 0.718, renda_domiciliar_pc: 876,  pib_per_capita: 19860, alfabetizacao_pct: 84.0, urbanizacao_pct: 78.5, esgoto_adequado_pct: 59.8, esperanca_vida: 74.3 },
  PE: { idhm: 0.719, renda_domiciliar_pc: 829,  pib_per_capita: 24310, alfabetizacao_pct: 86.6, urbanizacao_pct: 82.5, esgoto_adequado_pct: 66.1, esperanca_vida: 75.4 },
  PI: { idhm: 0.690, renda_domiciliar_pc: 837,  pib_per_capita: 19610, alfabetizacao_pct: 82.8, urbanizacao_pct: 69.4, esgoto_adequado_pct: 36.4, esperanca_vida: 71.9 },
  PR: { idhm: 0.769, renda_domiciliar_pc: 1541, pib_per_capita: 49640, alfabetizacao_pct: 95.7, urbanizacao_pct: 88.9, esgoto_adequado_pct: 83.2, esperanca_vida: 78.1 },
  RJ: { idhm: 0.766, renda_domiciliar_pc: 1724, pib_per_capita: 54360, alfabetizacao_pct: 96.7, urbanizacao_pct: 97.1, esgoto_adequado_pct: 89.4, esperanca_vida: 77.3 },
  RN: { idhm: 0.731, renda_domiciliar_pc: 1109, pib_per_capita: 23980, alfabetizacao_pct: 86.1, urbanizacao_pct: 80.2, esgoto_adequado_pct: 56.9, esperanca_vida: 76.6 },
  RO: { idhm: 0.725, renda_domiciliar_pc: 1023, pib_per_capita: 33650, alfabetizacao_pct: 93.6, urbanizacao_pct: 76.8, esgoto_adequado_pct: 28.5, esperanca_vida: 72.3 },
  RR: { idhm: 0.715, renda_domiciliar_pc: 1046, pib_per_capita: 29450, alfabetizacao_pct: 93.1, urbanizacao_pct: 79.4, esgoto_adequado_pct: 54.6, esperanca_vida: 72.8 },
  RS: { idhm: 0.771, renda_domiciliar_pc: 1787, pib_per_capita: 51120, alfabetizacao_pct: 96.9, urbanizacao_pct: 86.9, esgoto_adequado_pct: 84.1, esperanca_vida: 78.8 },
  SC: { idhm: 0.792, renda_domiciliar_pc: 1718, pib_per_capita: 58401, alfabetizacao_pct: 97.3, urbanizacao_pct: 87.6, esgoto_adequado_pct: 87.5, esperanca_vida: 80.1 },
  SE: { idhm: 0.716, renda_domiciliar_pc: 929,  pib_per_capita: 23540, alfabetizacao_pct: 86.2, urbanizacao_pct: 76.2, esgoto_adequado_pct: 61.2, esperanca_vida: 73.7 },
  SP: { idhm: 0.806, renda_domiciliar_pc: 1836, pib_per_capita: 58302, alfabetizacao_pct: 96.9, urbanizacao_pct: 96.4, esgoto_adequado_pct: 93.5, esperanca_vida: 79.1 },
  TO: { idhm: 0.731, renda_domiciliar_pc: 1028, pib_per_capita: 32780, alfabetizacao_pct: 90.9, urbanizacao_pct: 81.2, esgoto_adequado_pct: 48.7, esperanca_vida: 74.4 }
};

// Enriquecer indicadores derivados automaticamente (densidade demográfica, intensidade de desmatamento, % Cerrado, dados indígenas e socioeconômicos)
Object.keys(RAW_UF_DATA).forEach(uf => {
  const row = RAW_UF_DATA[uf];
  row.densidade_hab_km2 = +(row.populacao_2022 / row.area_km2).toFixed(2);
  row.pressao_desmat_km2 = +((row.desmat_2024_ha / row.area_km2) * 1000).toFixed(1);
  row.cerrado_pct = row.biomas['Cerrado'] || 0;
  row.pop_indigena_2022 = INDIGENA_UF_STATS[uf].pop_indigena_2022;
  row.area_ti_pct = INDIGENA_UF_STATS[uf].area_ti_pct;
  Object.assign(row, SOCIOECON_UF_STATS[uf]);
});

window.BRASIL_UF_DATA = RAW_UF_DATA;

// Âncoras geográficas reais (lon, lat, bioma) para renderizar o mapa de biomas em gradiente ecológico contínuo
window.BRASIL_BIOMAS_ANCHORS = [
  // Amazônia
  [-70.5, -9.2, 'Amazônia'], [-66.0, -4.8, 'Amazônia'], [-60.5, -3.2, 'Amazônia'], [-63.0, -7.5, 'Amazônia'],
  [-61.3, 2.1, 'Amazônia'], [-52.0, 1.5, 'Amazônia'], [-55.5, -3.5, 'Amazônia'], [-50.5, -3.8, 'Amazônia'],
  [-52.5, -7.8, 'Amazônia'], [-62.8, -11.0, 'Amazônia'], [-58.5, -10.8, 'Amazônia'], [-54.5, -10.8, 'Amazônia'],
  [-46.2, -3.2, 'Amazônia'],
  // Cerrado
  [-48.3, -10.2, 'Cerrado'], [-48.0, -7.2, 'Cerrado'], [-44.5, -6.2, 'Cerrado'], [-46.2, -7.5, 'Cerrado'],
  [-44.5, -9.2, 'Cerrado'], [-45.3, -12.2, 'Cerrado'], [-45.0, -14.0, 'Cerrado'], [-47.9, -15.8, 'Cerrado'],
  [-49.5, -16.2, 'Cerrado'], [-51.5, -17.8, 'Cerrado'], [-54.5, -14.8, 'Cerrado'], [-52.2, -14.5, 'Cerrado'],
  [-54.0, -19.5, 'Cerrado'], [-52.5, -20.5, 'Cerrado'], [-47.5, -18.8, 'Cerrado'], [-44.8, -17.5, 'Cerrado'],
  [-48.5, -21.0, 'Cerrado'],
  // Pantanal
  [-57.2, -16.9, 'Pantanal'], [-57.4, -18.6, 'Pantanal'], [-56.7, -19.7, 'Pantanal'], [-57.5, -20.8, 'Pantanal'],
  // Caatinga
  [-39.5, -5.2, 'Caatinga'], [-40.2, -3.7, 'Caatinga'], [-42.2, -5.0, 'Caatinga'], [-41.5, -7.8, 'Caatinga'],
  [-36.8, -5.8, 'Caatinga'], [-37.2, -7.2, 'Caatinga'], [-38.5, -8.3, 'Caatinga'], [-40.5, -9.8, 'Caatinga'],
  [-41.2, -11.8, 'Caatinga'], [-42.0, -13.8, 'Caatinga'], [-37.3, -9.5, 'Caatinga'], [-37.7, -10.2, 'Caatinga'],
  [-43.0, -15.3, 'Caatinga'],
  // Mata Atlântica
  [-35.2, -5.8, 'Mata Atlântica'], [-34.9, -7.1, 'Mata Atlântica'], [-35.0, -8.1, 'Mata Atlântica'],
  [-35.8, -9.6, 'Mata Atlântica'], [-37.0, -10.9, 'Mata Atlântica'], [-38.5, -13.0, 'Mata Atlântica'],
  [-39.2, -15.2, 'Mata Atlântica'], [-39.4, -17.4, 'Mata Atlântica'], [-40.4, -19.8, 'Mata Atlântica'],
  [-42.8, -22.4, 'Mata Atlântica'], [-42.5, -18.8, 'Mata Atlântica'], [-43.5, -21.2, 'Mata Atlântica'],
  [-45.5, -22.0, 'Mata Atlântica'], [-46.6, -23.6, 'Mata Atlântica'], [-50.5, -22.5, 'Mata Atlântica'],
  [-51.5, -24.8, 'Mata Atlântica'], [-49.3, -25.4, 'Mata Atlântica'], [-54.2, -23.3, 'Mata Atlântica'],
  [-50.5, -27.2, 'Mata Atlântica'], [-51.5, -28.1, 'Mata Atlântica'],
  // Pampa
  [-55.8, -29.8, 'Pampa'], [-53.8, -30.5, 'Pampa'], [-52.6, -31.8, 'Pampa'], [-51.5, -30.4, 'Pampa']
];

// Cruzamentos didáticos prontos para 1 clique em sala de aula
window.BRASIL_CORRELACOES_PRONTAS = [
  {
    label: 'Renda per capita × IDH Estadual',
    x: 'renda_domiciliar_pc',
    y: 'idhm',
    insight: 'Correlação positiva muito forte: mostra como renda domiciliar, acesso à educação e longevidade caminham juntos, opondo DF, SP e Sul aos estados com menor renda média.'
  },
  {
    label: 'Esgoto Adequado (%) × Esperança de Vida',
    x: 'esgoto_adequado_pct',
    y: 'esperanca_vida',
    insight: 'Evidencia o impacto direto do saneamento básico na saúde pública e na longevidade: estados com >83% de atendimento (SC, ES, SP, DF, RS) lideram a expectativa de vida (~79–80 anos).'
  },
  {
    label: 'Alfabetização (Censo 2022) × Renda per capita',
    x: 'alfabetizacao_pct',
    y: 'renda_domiciliar_pc',
    insight: 'Relação estrutural entre escolarização e renda: estados com alfabetização acima de 96% (SC, DF, SP, RS, RJ) concentram os maiores rendimentos domiciliares.'
  },
  {
    label: 'Terras Indígenas (%) × Veg. Nativa (%)',
    x: 'area_ti_pct',
    y: 'veg_nativa_pct',
    insight: 'Correlação positiva forte: estados com maior proporção de Terras Indígenas demarcadas (RR, AM, PA, AC, RO, MT) mantêm os maiores índices de vegetação nativa preservada.'
  },
  {
    label: 'Pop. Indígena (2022) × Terras Demarcadas (%)',
    x: 'pop_indigena_2022',
    y: 'area_ti_pct',
    insight: 'Contraste histórico: Bahia (229 mil indígenas), Mato Grosso do Sul (116 mil) e Pernambuco (106 mil) têm menos de 2,6% de área demarcada, contra grandes extensões na Amazônia Legal.'
  },
  {
    label: 'Agropecuária (%) × Veg. Nativa (%)',
    x: 'agropecuaria_pct',
    y: 'veg_nativa_pct',
    insight: 'Correlação inversa quase perfeita: estados de ocupação agropecuária consolidada (SP, AL, SE, PR) têm ~21–28% de vegetação nativa, enquanto a Amazônia (AM, AP, RR) conserva >90%.'
  }
];

// Principais e mais emblemáticas Terras Indígenas Demarcadas do Brasil (FUNAI / ISA)
// Os polígonos são recortados automaticamente pela silhueta oficial do Brasil ao desenhar.
window.BRASIL_TERRAS_INDIGENAS = [
  // === NORTE / AMAZÔNIA ===
  {
    id: 'yanomami',
    nome: 'TI Yanomami',
    povos: "Yanomami e Ye'kwana",
    ufs: 'AM / RR',
    area_ha: 9664975,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Maior Terra Indígena do Brasil (~96,6 mil km², maior que Portugal), na fronteira com a Venezuela. Essencial para proteção florestal, embora sofra pressão de garimpo ilegal.',
    poly: [[-66.4,0.8],[-66.2,2.1],[-65.2,3.1],[-64.5,4.1],[-63.5,4.5],[-62.2,3.9],[-61.4,3.1],[-61.6,1.9],[-62.4,1.1],[-63.8,0.4],[-65.3,0.4]]
  },
  {
    id: 'raposa_serra_do_sol',
    nome: 'TI Raposa Serra do Sol',
    povos: 'Macuxi, Taurepang, Ingarikó, Patamona e Wapichana',
    ufs: 'RR',
    area_ha: 1747464,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia (Lavrado)',
    nota: 'Demarcação contínua histórica confirmada pelo STF em 2009 no nordeste de Roraima, na tríplice fronteira Brasil–Venezuela–Guiana.',
    poly: [[-61.0,3.5],[-61.2,4.4],[-60.7,5.3],[-59.7,5.2],[-59.5,4.1],[-60.0,3.4]]
  },
  {
    id: 'sao_marcos_rr',
    nome: 'TI São Marcos (RR)',
    povos: 'Macuxi, Taurepang e Wapichana',
    ufs: 'RR',
    area_ha: 654110,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Contígua ao sul de Raposa Serra do Sol, protegendo campos naturais (lavrado) e matas ciliares do rio Tacutu e Uraricoera.',
    poly: [[-61.2,2.9],[-61.1,3.6],[-60.1,3.5],[-60.1,2.8]]
  },
  {
    id: 'alto_rio_negro',
    nome: 'TI Alto Rio Negro e Médio Rio Negro',
    povos: '23 povos (Tukano, Baniwa, Desana, Baré, Yanomami, Hupda...)',
    ufs: 'AM',
    area_ha: 10300000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Imenso mosaico contínuo no noroeste amazônico ("Cabeça do Cachorro"), fronteira com Colômbia e Venezuela, com mais de 99% da floresta intacta.',
    poly: [[-70.9,0.0],[-70.8,2.2],[-67.0,2.3],[-66.6,1.0],[-66.5,-0.5],[-68.6,-0.7],[-70.1,-0.4]]
  },
  {
    id: 'vale_do_javari',
    nome: 'TI Vale do Javari',
    povos: 'Marubo, Mayoruna (Matsés), Matis, Kanamari, Kulina e povos isolados',
    ufs: 'AM',
    area_ha: 8544482,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Segunda maior TI do país (~85,4 mil km², maior que a Áustria), abriga a maior concentração conhecida de povos indígenas em isolamento voluntário do mundo.',
    poly: [[-73.9,-7.2],[-73.7,-4.2],[-71.6,-3.8],[-69.9,-4.3],[-69.8,-5.9],[-71.3,-7.1],[-72.8,-7.3]]
  },
  {
    id: 'evare_tikuna',
    nome: 'TI Évare I e Betânia',
    povos: 'Tikuna (povo indígena mais numeroso do Brasil)',
    ufs: 'AM',
    area_ha: 672000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Situada ao longo do Alto Solimões (AM), território tradicional do povo Tikuna.',
    poly: [[-70.2,-4.1],[-70.1,-3.1],[-68.6,-2.9],[-68.5,-3.9]]
  },
  {
    id: 'waimiri_atroari',
    nome: 'TI Waimiri-Atroari',
    povos: 'Kinja (Waimiri-Atroari)',
    ufs: 'AM / RR',
    area_ha: 2585911,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Localizada entre Manaus e Boa Vista (cortada pela BR-174), mantém altíssimo índice de conservação florestal.',
    poly: [[-61.8,-1.6],[-61.7,-0.1],[-59.3,-0.1],[-59.3,-1.5]]
  },
  {
    id: 'trombetas_tumucumaque',
    nome: 'Mosaico Trombetas-Mapuera, Tumucumaque e Paru d’Este',
    povos: 'Waiwai, Tiriyó, Wayana, Aparai, Kaxuyana e Hixkaryana',
    ufs: 'PA / AM / AP / RR',
    area_ha: 8237000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia (Escudo das Guianas)',
    nota: 'Maior corredor contínuo de florestas tropicais protegidas do planeta no norte do Pará e Amapá.',
    poly: [[-59.1,-0.9],[-59.0,1.9],[-53.6,2.5],[-53.0,0.8],[-54.5,-0.8],[-57.2,-1.1]]
  },
  {
    id: 'waiapi',
    nome: 'TI Waiãpi',
    povos: 'Wajãpi',
    ufs: 'AP',
    area_ha: 607017,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Patrimônio cultural imaterial (arte Kusiwa) e baluarte de conservação no centro-oeste do Amapá.',
    poly: [[-53.3,0.7],[-53.3,1.8],[-52.2,1.8],[-52.2,0.7]]
  },
  {
    id: 'uaca',
    nome: 'TI Uaçá, Galibi e Juminã',
    povos: 'Karipuna, Palikur, Galibi-Marworno e Galibi Kali’na',
    ufs: 'AP',
    area_ha: 518000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Extremo norte do Amapá (Oiapoque), na fronteira com a Guiana Francesa.',
    poly: [[-52.0,3.1],[-51.9,4.4],[-51.1,4.3],[-51.2,3.1]]
  },
  {
    id: 'andira_marau',
    nome: 'TI Andirá-Marau',
    povos: 'Sateré-Mawé (cultivo ancestral do guaraná)',
    ufs: 'AM / PA',
    area_ha: 788528,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Berço tradicional da domesticação do guaraná na divisa entre Amazonas e Pará.',
    poly: [[-57.8,-4.7],[-57.7,-3.1],[-56.5,-3.2],[-56.6,-4.7]]
  },
  {
    id: 'munduruku',
    nome: 'TI Munduruku e Sai Cinza',
    povos: 'Munduruku',
    ufs: 'PA',
    area_ha: 2607000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia (Bacia do Tapajós)',
    nota: 'Grande território na bacia do rio Tapajós (sudoeste do Pará), barreira direta contra o avanço do desmatamento e garimpo.',
    poly: [[-58.4,-8.6],[-58.3,-6.2],[-56.5,-6.3],[-56.3,-8.4]]
  },
  {
    id: 'kayapo_menkragnoti_bau',
    nome: 'Bloco Kayapó (TIs Menkragnoti, Kayapó, Baú, Badjônkôre e Capoto-Jarina)',
    povos: 'Mẽbêngôkre (Kayapó), Kayabi e Panará',
    ufs: 'PA / MT',
    area_ha: 10600000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Um dos exemplos mais famosos vista de satélite no mundo: uma "parede verde" de mais de 10 milhões de hectares segurando o arco do desmatamento no sul do Pará.',
    poly: [[-55.4,-9.8],[-55.2,-6.4],[-53.4,-6.2],[-51.3,-6.8],[-51.0,-9.6],[-53.2,-10.2]]
  },
  {
    id: 'trincheira_apyterewa',
    nome: 'TIs Trincheira-Bacajá, Apyterewa, Arara e Cachoeira Seca',
    povos: 'Xikrin (Kayapó), Parakanã, Araweté e Arara',
    ufs: 'PA',
    area_ha: 3480000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia (Médio Xingu)',
    nota: 'Mosaico de Terras Indígenas na volta grande e médio rio Xingu (região de Altamira e São Félix do Xingu), sob intensa pressão fundiária externa.',
    poly: [[-53.6,-5.8],[-53.5,-3.8],[-51.4,-3.9],[-51.2,-5.9]]
  },
  {
    id: 'xingu',
    nome: 'Território Indígena do Xingu (TIX)',
    povos: '16 povos (Kuikuro, Kalapalo, Kamaiurá, Wauja, Yawalapiti, Yudjá, Kayabi, Kisêdjê...)',
    ufs: 'MT',
    area_ha: 2642003,
    status: 'Homologada / Regularizada',
    bioma: 'Transição Amazônia–Cerrado',
    nota: 'Criado em 1961 (primeiro grande parque indígena do Brasil). Visível do espaço como uma ilha de floresta cercada por monoculturas de soja e pastagens no Mato Grosso.',
    poly: [[-53.9,-12.7],[-53.8,-9.9],[-52.4,-9.9],[-52.3,-12.6]]
  },
  {
    id: 'mamoadate_acre',
    nome: 'TIs Mamoadate, Alto Rio Purus e Kaxinawá/Ashaninka',
    povos: 'Manchineri, Yaminawá, Huni Kuin (Kaxinawá), Madijá e Ashaninka',
    ufs: 'AC',
    area_ha: 1120000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Cordão de territórios demarcados na fronteira do Acre com o Peru, protegendo cabeceiras dos rios Purus, Envira e Juruá.',
    poly: [[-72.8,-10.2],[-71.5,-8.8],[-69.6,-9.3],[-69.8,-10.8],[-71.4,-10.4]]
  },
  {
    id: 'uru_eu_wau_wau',
    nome: 'TI Uru-Eu-Wau-Wau',
    povos: 'Jupaú (Uru-Eu-Wau-Wau), Amondawa e isolados',
    ufs: 'RO',
    area_ha: 1867117,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Coração ecológico de Rondônia (Serra dos Pacaás Novos), preserva nascentes vitais em meio a um estado fortemente desmatado ao redor.',
    poly: [[-64.5,-11.7],[-64.4,-10.1],[-62.6,-10.2],[-62.7,-11.7]]
  },
  {
    id: 'aripuana_sete_setembro',
    nome: 'Bloco Aripuanã, Sete de Setembro e Zoró',
    povos: 'Cinta Larga, Paiter Suruí, Zoró e Arara',
    ufs: 'MT / RO',
    area_ha: 3150000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia',
    nota: 'Importante complexo contíguo na divisa entre Rondônia e noroeste de Mato Grosso.',
    poly: [[-61.5,-11.7],[-61.4,-9.5],[-59.3,-9.6],[-59.4,-11.6]]
  },
  {
    id: 'parecis_utiariti',
    nome: 'TIs Parecis, Utiariti e Tirecatinga',
    povos: 'Haliti-Paresí e Nambikwara',
    ufs: 'MT',
    area_ha: 1110000,
    status: 'Homologada / Regularizada',
    bioma: 'Cerrado / Transição Amazônica',
    nota: 'Chapada dos Parecis no oeste de Mato Grosso.',
    poly: [[-58.9,-14.3],[-58.8,-12.8],[-57.1,-12.9],[-57.2,-14.3]]
  },
  {
    id: 'parabubure_xavante',
    nome: 'TIs Xavante (Parabubure, Areões, Pimentel Barbosa e São Marcos)',
    povos: "A'uwẽ Uptabi (Xavante)",
    ufs: 'MT',
    area_ha: 1160000,
    status: 'Homologada / Regularizada',
    bioma: 'Cerrado',
    nota: 'Principais remanescentes preservados de Cerrado nativo no leste de Mato Grosso.',
    poly: [[-53.2,-14.8],[-53.1,-13.3],[-51.6,-13.4],[-51.7,-14.8]]
  },
  {
    id: 'ilha_do_bananal',
    nome: 'TI Parque Indígena do Araguaia e Inawebohona (Ilha do Bananal)',
    povos: 'Iny (Karajá, Javaé e Xambioá) e Tapirapé',
    ufs: 'TO',
    area_ha: 1736000,
    status: 'Homologada / Regularizada',
    bioma: 'Cerrado / Ecótono Amazônico',
    nota: 'Situada na Ilha do Bananal (maior ilha fluvial do mundo), no sudoeste do Tocantins.',
    poly: [[-50.8,-12.8],[-50.7,-9.8],[-49.8,-9.9],[-49.9,-12.8]]
  },
  {
    id: 'kraolandia',
    nome: 'TI Kraolândia',
    povos: 'Mẽhĩ (Krahô)',
    ufs: 'TO',
    area_ha: 302533,
    status: 'Homologada / Regularizada',
    bioma: 'Cerrado',
    nota: 'Maior fragmento contínuo protegido de Cerrado no nordeste do Tocantins (em plena região do MATOPIBA).',
    poly: [[-47.9,-8.6],[-47.9,-7.8],[-47.1,-7.8],[-47.1,-8.6]]
  },
  {
    id: 'alto_turiacu_caru',
    nome: 'TIs Alto Turiaçu, Caru e Awá',
    povos: "Ka'apor, Awá-Guajá e Tenetehara (Guajajara)",
    ufs: 'MA',
    area_ha: 820000,
    status: 'Homologada / Regularizada',
    bioma: 'Amazônia Maranhense',
    nota: 'Último grande bloco remanescente da Floresta Amazônica no oeste do Maranhão.',
    poly: [[-46.8,-3.7],[-46.7,-2.2],[-45.6,-2.3],[-45.7,-3.7]]
  },
  {
    id: 'arariboia',
    nome: 'TI Arariboia',
    povos: 'Guajajara (Tenetehara) e Awá-Guajá isolados',
    ufs: 'MA',
    area_ha: 413288,
    status: 'Homologada / Regularizada',
    bioma: 'Transição Amazônia–Cerrado',
    nota: 'Verdadeiro oásis florestal no centro-oeste do Maranhão, protegido pelos Guardiões da Floresta.',
    poly: [[-46.5,-5.5],[-46.5,-4.6],[-45.6,-4.6],[-45.6,-5.5]]
  },

  // === CENTRO-OESTE / PANTANAL ===
  {
    id: 'kadiweu',
    nome: 'TI Kadiwéu',
    povos: 'Kadiwéu, Kinikinau e Terena',
    ufs: 'MS',
    area_ha: 538536,
    status: 'Homologada / Regularizada',
    bioma: 'Pantanal / Cerrado',
    nota: 'Maior Terra Indígena fora da Amazônia Legal (~5,4 mil km²), reconhecida desde D. Pedro II após a Guerra do Paraguai.',
    poly: [[-57.8,-21.3],[-57.7,-19.9],[-56.8,-20.0],[-56.9,-21.3]]
  },
  {
    id: 'guarani_kaiowa_ms',
    nome: 'TIs Guarani-Kaiowá (Dourados, Amambai, Caarapó e Panambizinho)',
    povos: 'Guarani-Kaiowá, Ñandeva e Terena',
    ufs: 'MS',
    area_ha: 42000,
    status: 'Homologada (pequenas ilhas com alta densidade)',
    bioma: 'Mata Atlântica / Cerrado',
    nota: 'Exemplifica o drama fundiário fora da Amazônia: dezenas de milhares de indígenas concentrados em pequenas áreas cercadas pelo agronegócio no sul do MS.',
    poly: [[-55.3,-23.2],[-55.3,-22.1],[-54.5,-22.1],[-54.5,-23.2]],
    isCluster: true
  },

  // === NORDESTE ===
  {
    id: 'pataxo_monte_pascoal',
    nome: 'TIs Barra Velha do Monte Pascoal e Coroa Vermelha',
    povos: 'Pataxó',
    ufs: 'BA',
    area_ha: 54200,
    status: 'Regularizada / Em revisão ampliada',
    bioma: 'Mata Atlântica',
    nota: 'Território histórico do povo Pataxó na Costa do Descobrimento (extremo sul da Bahia).',
    poly: [[-39.5,-17.1],[-39.5,-16.2],[-39.0,-16.2],[-39.0,-17.1]],
    isCluster: true
  },
  {
    id: 'tupinamba_olivenca',
    nome: 'TI Tupinambá de Olivença',
    povos: 'Tupinambá',
    ufs: 'BA',
    area_ha: 47376,
    status: 'Delimitada (FUNAI)',
    bioma: 'Mata Atlântica',
    nota: 'Localizada no sul da Bahia (Ilhéus, Buerarema e Una), protege remanescentes de Mata Atlântica costeira e cabruca.',
    poly: [[-39.4,-15.3],[-39.4,-14.8],[-38.9,-14.8],[-38.9,-15.3]],
    isCluster: true
  },
  {
    id: 'xukuru_pankararu',
    nome: 'TIs Xukuru (Pesqueira) e Pankararu',
    povos: 'Xukuru do Ororubá e Pankararu',
    ufs: 'PE',
    area_ha: 41800,
    status: 'Homologada / Regularizada',
    bioma: 'Caatinga / Brejo de Altitude',
    nota: 'Referências históricas de retomada e conservação agroecológica no Agreste e Sertão de Pernambuco.',
    poly: [[-37.2,-8.7],[-37.2,-8.1],[-36.5,-8.1],[-36.5,-8.7]],
    isCluster: true
  },
  {
    id: 'potiguara_pb',
    nome: 'TIs Potiguara, Jacaré de São Domingos e Monte-Mór',
    povos: 'Potiguara',
    ufs: 'PB',
    area_ha: 33750,
    status: 'Homologada / Regularizada',
    bioma: 'Mata Atlântica / Manguezais',
    nota: 'Litoral norte da Paraíba (Baía da Traição, Marcação e Rio Tinto), território ancestral do povo Potiguara.',
    poly: [[-35.2,-6.9],[-35.2,-6.5],[-34.8,-6.5],[-34.8,-6.9]],
    isCluster: true
  },
  {
    id: 'tremembe_tapeba_ce',
    nome: 'TIs Tremembé de Almofala e Tapeba',
    povos: 'Tremembé e Tapeba',
    ufs: 'CE',
    area_ha: 10200,
    status: 'Homologada / Declarada',
    bioma: 'Caatinga / Zona Costeira',
    nota: 'Territórios indígenas no litoral e região metropolitana do Ceará.',
    poly: [[-40.0,-3.3],[-40.0,-2.8],[-39.5,-2.8],[-39.5,-3.3]],
    isCluster: true
  },

  // === SUDESTE ===
  {
    id: 'xakriaba_mg',
    nome: 'TI Xakriabá',
    povos: 'Xakriabá',
    ufs: 'MG',
    area_ha: 53074,
    status: 'Homologada / Regularizada',
    bioma: 'Cerrado / Transição Caatinga',
    nota: 'Maior Terra Indígena de Minas Gerais, localizada em São João das Missões (Norte de Minas).',
    poly: [[-44.3,-15.1],[-44.3,-14.6],[-43.8,-14.6],[-43.8,-15.1]],
    isCluster: true
  },
  {
    id: 'tupiniquim_es',
    nome: 'TIs Tupiniquim e Comboios (Aracruz)',
    povos: 'Tupiniquim e Guarani Mbya',
    ufs: 'ES',
    area_ha: 18070,
    status: 'Homologada / Regularizada',
    bioma: 'Mata Atlântica / Restinga',
    nota: 'Demarcação histórica conquistada no litoral norte capixaba (Aracruz).',
    poly: [[-40.3,-20.0],[-40.3,-19.6],[-39.9,-19.6],[-39.9,-20.0]],
    isCluster: true
  },
  {
    id: 'tenonde_pora_sp',
    nome: 'TIs Tenondé Porã, Jaraguá e Ribeirão Silveira',
    povos: 'Guarani Mbya e Tupi-Guarani',
    ufs: 'SP',
    area_ha: 25400,
    status: 'Declarada / Homologada',
    bioma: 'Mata Atlântica',
    nota: 'Territórios Guarani que protegem encostas da Serra do Mar na Grande São Paulo e Litoral.',
    poly: [[-46.9,-24.1],[-46.9,-23.6],[-46.4,-23.6],[-46.4,-24.1]],
    isCluster: true
  },

  // === SUL ===
  {
    id: 'mangueirinha_rio_cobras_pr',
    nome: 'TIs Rio das Cobras e Mangueirinha',
    povos: 'Kaingang e Guarani',
    ufs: 'PR',
    area_ha: 35300,
    status: 'Homologada / Regularizada',
    bioma: 'Mata Atlântica (Mata de Araucárias)',
    nota: 'Guardam alguns dos maiores fragmentos contínuos de floresta nativa de Araucárias do sul do Brasil.',
    poly: [[-52.7,-26.0],[-52.7,-25.3],[-52.0,-25.3],[-52.0,-26.0]],
    isCluster: true
  },
  {
    id: 'ibirama_laklano_sc',
    nome: 'TI Ibirama-Laklãnõ',
    povos: 'Xokleng (Laklãnõ), Kaingang e Guarani',
    ufs: 'SC',
    area_ha: 37000,
    status: 'Declarada / Homologada (marco da tese rejeitada do Marco Temporal no STF em 2023)',
    bioma: 'Mata Atlântica',
    nota: 'Caso emblemático julgado pelo STF em 2023, em que foi reafirmado o direito constitucional originário dos povos indígenas às suas terras.',
    poly: [[-49.8,-27.0],[-49.8,-26.5],[-49.3,-26.5],[-49.3,-27.0]],
    isCluster: true
  },
  {
    id: 'nonoai_guarita_rs',
    nome: 'TIs Guarita e Nonoai',
    povos: 'Kaingang e Guarani',
    ufs: 'RS',
    area_ha: 58400,
    status: 'Homologada / Regularizada',
    bioma: 'Mata Atlântica (Alto Uruguai)',
    nota: 'Principais territórios indígenas demarcados no norte do Rio Grande do Sul, junto à bacia do rio Uruguai.',
    poly: [[-53.8,-27.6],[-53.8,-27.1],[-52.8,-27.1],[-52.8,-27.6]],
    isCluster: true
  }
];

