// Camadas Globais Extras para o Atlas Mundial:
// 1. Linha do Tempo Geopolítica (OTAN, União Europeia, Mercosul, BRICS+)
// 2. Limites das Placas Tectônicas e Círculo de Fogo do Pacífico
// 3. Gargalos Marítimos Estratégicos (Chokepoints) e Conflitos Geopolíticos Atuais

window.BLOCOS_TIMELINE = {
  otan: {
    minYear: 1949,
    maxYear: 2024,
    steps: [1949, 1952, 1955, 1982, 1999, 2004, 2009, 2017, 2020, 2023, 2024],
    joined: {
      1949: ['USA','CAN','GBR','ENG','SCT','WLS','NIR','FRA','ITA','PRT','BEL','NLD','LUX','DNK','NOR','ISL'],
      1952: ['GRC','TUR'],
      1955: ['DEU'],
      1982: ['ESP'],
      1999: ['POL','CZE','HUN'],
      2004: ['BGR','ROU','SVK','SVN','EST','LVA','LTU'],
      2009: ['HRV','ALB'],
      2017: ['MNE'],
      2020: ['MKD'],
      2023: ['FIN'],
      2024: ['SWE']
    },
    aspirantsFromYear: {
      2008: ['GEO'],
      2010: ['BIH'],
      2022: ['UKR']
    },
    milestones: {
      1949: '1949: Fundação da OTAN por 12 países no início da Guerra Fria (Tratado de Washington).',
      1952: '1952: Primeira expansão para o Mediterrâneo Oriental com Grécia e Turquia.',
      1955: '1955: Entrada da Alemanha Ocidental (levando a URSS a criar o Pacto de Varsóvia em resposta).',
      1982: '1982: Adesão da Espanha após a redemocratização.',
      1999: '1999: Primeira expansão pós-Guerra Fria para o antigo bloco soviético (Polônia, Tchéquia e Hungria).',
      2004: '2004: Grande expansão para o Leste Europeu e Países Bálticos (Estônia, Letônia, Lituânia, Romênia, Bulgária, Eslováquia e Eslovênia).',
      2009: '2009–2020: Expansão nos Bálcãs Ocidentais (Albânia, Croácia, Montenegro e Macedônia do Norte).',
      2023: '2023: Finlândia encerra neutralidade histórica após a guerra na Ucrânia, dobrando a fronteira da OTAN com a Rússia.',
      2024: '2024: Adesão da Suécia (32º membro); Ucrânia, Bósnia e Geórgia figuram como aspirantes.'
    }
  },

  ue: {
    minYear: 1957,
    maxYear: 2024,
    steps: [1957, 1973, 1981, 1986, 1995, 2004, 2007, 2013, 2020, 2024],
    joined: {
      1957: ['FRA','DEU','ITA','BEL','NLD','LUX'],
      1973: ['GBR','ENG','SCT','WLS','NIR','IRL','DNK'],
      1981: ['GRC'],
      1986: ['ESP','PRT'],
      1995: ['AUT','FIN','SWE'],
      2004: ['POL','CZE','HUN','SVK','SVN','EST','LVA','LTU','CYP','MLT'],
      2007: ['BGR','ROU'],
      2013: ['HRV']
    },
    left: {
      2020: ['GBR','ENG','SCT','WLS','NIR']
    },
    aspirantsFromYear: {
      1999: ['TUR'],
      2012: ['SRB','MNE','MKD','ALB'],
      2022: ['UKR','MDA','BIH'],
      2023: ['GEO']
    },
    milestones: {
      1957: '1957: Tratado de Roma cria a CEE (Europa dos Seis: França, Alemanha, Itália, Bélgica, Holanda e Luxemburgo).',
      1973: '1973: Entrada do Reino Unido, Irlanda e Dinamarca.',
      1981: '1981: Entrada da Grécia.',
      1986: '1986: Expansão Ibérica com Portugal e Espanha.',
      1995: '1995: Tratado de Maastricht já em vigor (União Europeia); adesão de Áustria, Suécia e Finlândia.',
      2004: '2004: Maior expansão da história (10 novos países, integrando o Leste Europeu e o Mediterrâneo).',
      2007: '2007–2013: Entrada de Bulgária, Romênia (2007) e Croácia (2013), chegando a 28 membros.',
      2020: '2020 (Brexit): Reino Unido torna-se o primeiro e único país a deixar a União Europeia.',
      2024: '2024: Bloco conta com 27 membros plenos e 9 candidatos oficiais em processo de negociação.'
    }
  },

  mercosul: {
    minYear: 1991,
    maxYear: 2024,
    steps: [1991, 1996, 2004, 2012, 2017, 2024],
    joined: {
      1991: ['BRA','ARG','PRY','URY'],
      2012: ['VEN'],
      2024: ['BOL']
    },
    suspended: {
      2017: ['VEN']
    },
    associatesFromYear: {
      1996: ['CHL','BOL'],
      2004: ['PER','COL','ECU'],
      2013: ['GUY','SUR']
    },
    milestones: {
      1991: '1991: Tratado de Assunção funda o Mercosul com Brasil, Argentina, Paraguai e Uruguai.',
      1996: '1996: Chile e Bolívia tornam-se os primeiros Estados Associados.',
      2004: '2004: Expansão dos acordos de associação para os países andinos (Peru, Colômbia e Equador).',
      2012: '2012: Adesão da Venezuela como membro pleno.',
      2017: '2017: Venezuela é suspensa por tempo indeterminado com base na Cláusula Democrática (Protocolo de Ushuaia).',
      2024: '2024: Bolívia conclui ratificação e passa de associada a 5º Estado Parte pleno ativo.'
    }
  },

  brics: {
    minYear: 2009,
    maxYear: 2025,
    steps: [2009, 2011, 2024, 2025],
    joined: {
      2009: ['BRA','RUS','IND','CHN'],
      2011: ['ZAF'],
      2024: ['EGY','ETH','IRN','ARE'],
      2025: ['IDN']
    },
    aspirantsFromYear: {
      2024: ['SAU'],
      2025: ['BOL','CUB','BLR','KAZ','MYS','NGA','THA','UGA','UZB','VNM']
    },
    milestones: {
      2009: '2009: Primeira Cúpula formal do BRIC (Brasil, Rússia, Índia e China) em Ecaterimburgo.',
      2011: '2011: Ingresso da África do Sul, formando a sigla BRICS com presença nos continentes emergentes.',
      2024: '2024: Primeira grande expansão (BRICS+) com entrada plena de Egito, Etiópia, Irã e Emirados Árabes.',
      2025: '2025: Adesão plena da Indonésia (maior economia do Sudeste Asiático) e criação da categoria de Países Parceiros.'
    }
  }
};

// Limites simplificados das principais Placas Tectônicas (polilinhas em [lon, lat])
window.PLACAS_TECTONICAS = [
  // Dorsal Mesoatlântica (Norte a Sul)
  { nome: 'Dorsal Mesoatlântica (Divergente)', tipo: 'divergente', pts: [[-18,66],[-24,60],[-30,50],[-29,38],[-41,24],[-45,12],[-30,0],[-14,-12],[-13,-28],[-15,-45],[-5,-55]] },
  // Zona de Subducção Andina / Placa de Nazca (Convergente)
  { nome: 'Fossa Peru-Chile / Choque Nazca–Sul-Americana', tipo: 'convergente', pts: [[-79,6],[-82,-2],[-81,-10],[-75,-17],[-72,-25],[-73,-36],[-76,-46]] },
  // Crista do Pacífico Leste (Nazca / Pacífica)
  { nome: 'Dorsal do Pacífico Leste (Divergente)', tipo: 'divergente', pts: [[-104,15],[-105,2],[-112,-14],[-115,-30],[-118,-45],[-130,-55]] },
  // América Central / Caribe / San Andreas
  { nome: 'Falha de San Andreas e Fossa Mesoamericana', tipo: 'convergente', pts: [[-128,50],[-124,41],[-120,35],[-113,28],[-106,19],[-94,14],[-85,10],[-78,8]] },
  { nome: 'Placa do Caribe', tipo: 'transformante', pts: [[-88,18],[-78,20],[-68,19],[-61,16],[-62,11],[-73,11]] },
  // Círculo de Fogo Norte e Oeste (Aleutas -> Japão -> Filipinas -> Tonga/Nova Zelândia)
  { nome: 'Círculo de Fogo — Aleutas, Kurilas e Japão', tipo: 'convergente', pts: [[-148,60],[-165,54],[-179,51]] },
  { nome: 'Círculo de Fogo — Kamchatka, Japão e Mariana', tipo: 'convergente', pts: [[179,51],[163,55],[153,47],[144,41],[142,34],[142,24],[146,15],[142,11]] },
  { nome: 'Círculo de Fogo — Taiwan, Filipinas e Indonésia', tipo: 'convergente', pts: [[140,35],[130,30],[122,24],[125,14],[127,4],[120,-9],[110,-10],[100,-5],[94,6],[93,18]] },
  { nome: 'Círculo de Fogo — Nova Guiné, Fiji e Nova Zelândia', tipo: 'convergente', pts: [[132,-2],[148,-6],[160,-10],[170,-16],[179,-21]] },
  { nome: 'Fossa Kermadec–Tonga e Falha Alpina (NZ)', tipo: 'convergente', pts: [[-176,-16],[-178,-26],[179,-36],[173,-42],[166,-47]] },
  // Cinturão Alpino-Himalaio (Mediterrâneo -> Zagros -> Himalaia)
  { nome: 'Encontro África–Eurásia e Cinturão do Himalaia', tipo: 'convergente', pts: [[-10,36],[4,37],[15,37],[25,35],[36,36],[46,35],[56,27],[67,26],[74,34],[84,29],[95,28]] },
  // Mar Vermelho, Golfo de Áden e Rifte Africano
  { nome: 'Rifte do Mar Vermelho e Leste Africano (Divergente)', tipo: 'divergente', pts: [[34,28],[39,20],[43,12],[53,14],[58,4],[66,-12],[68,-26]] },
  { nome: 'Vale do Rifte Africano', tipo: 'divergente', pts: [[42,11],[38,5],[36,-3],[34,-11],[35,-18]] }
];

// Marcadores clicáveis de Tectônica / Vulcões
window.MARCADORES_TECTONICOS = [
  { lon: 138.7, lat: 35.4, nome: 'Círculo de Fogo — Japão (Monte Fuji)', resumo: 'Encontro de 4 placas (Pacífica, Filipinas, Eurasiana e Norte-Americana): alta frequência de terremotos, tsunamis e vulcões ativos.' },
  { lon: -70.0, lat: -32.6, nome: 'Subducção Andina (Cordilheira dos Andes)', resumo: 'A Placa de Nazca mergulha sob a Placa Sul-Americana, erguendo os Andes (dobramento moderno) e gerando sismos no Chile e Peru.' },
  { lon: -121.5, lat: 36.5, nome: 'Falha de San Andreas (Califórnia)', resumo: 'Limite transformante onde as placas Pacífica e Norte-Americana deslizam lateralmente, causando terremotos rasos intensos.' },
  { lon: 86.9, lat: 27.9, nome: 'Cordilheira do Himalaia (Monte Everest)', resumo: 'Colisão continental entre a Placa Indiana e a Placa Eurasiana — o Himalaia continua subindo alguns milímetros por ano.' },
  { lon: -19.0, lat: 64.5, nome: 'Dorsal Mesoatlântica na Islândia', resumo: 'Ponto onde a dorsal oceânica aflora acima do mar: afastamento entre as placas Norte-Americana e Eurasiana com intenso vulcanismo e energia geotérmica.' },
  { lon: -48.0, lat: -15.0, nome: 'Centro da Placa Sul-Americana (Brasil)', resumo: 'O Brasil situa-se no interior intraplaca (escudos cristalinos antigos), explicando a ausência de vulcões ativos e de grandes terremotos destrutivos.' }
];

// Gargalos Marítimos (Chokepoints) & Conflitos Geopolíticos Atuais
window.PONTOS_TENSAO_MUNDIAL = [
  {
    tipo: 'chokepoint',
    icone: '⚓',
    lon: 32.3, lat: 30.5,
    nome: 'Canal de Suez (Egito)',
    resumo: 'Canal artificial que liga o Mar Vermelho ao Mediterrâneo sem contornar a África. Cerca de 12% do comércio global passa por aqui.'
  },
  {
    tipo: 'chokepoint',
    icone: '⚓',
    lon: 56.3, lat: 26.5,
    nome: 'Estreito de Ormuz (Golfo Pérsico)',
    resumo: 'Gargalo energético mais crítico do planeta (entre Irã e Omã/EAU): escoa ~20% de todo o petróleo comercializado no mundo.'
  },
  {
    tipo: 'chokepoint',
    icone: '⚓',
    lon: 101.2, lat: 2.8,
    nome: 'Estreito de Malaca (Sudeste Asiático)',
    resumo: 'Principal rota marítima entre o Oceano Índico e o Pacífico (Malásia, Singapura e Indonésia), vital para o abastecimento energético da China e do Japão.'
  },
  {
    tipo: 'chokepoint',
    icone: '⚓',
    lon: -79.7, lat: 9.1,
    nome: 'Canal do Panamá',
    resumo: 'Sistema de eclusas que conecta os oceanos Atlântico e Pacífico na América Central; sensível a secas que reduzem o nível do Lago Gatún.'
  },
  {
    tipo: 'chokepoint',
    icone: '⚓',
    lon: 43.3, lat: 12.6,
    nome: 'Estreito de Bab el-Mandeb',
    resumo: 'Porta sul do Mar Vermelho (entre Iêmen e Djibouti/Chifre da África). Ataques a navios na região obrigam frotas a desviar pelo Cabo da Boa Esperança.'
  },
  {
    tipo: 'chokepoint',
    icone: '⚓',
    lon: -5.6, lat: 35.9,
    nome: 'Estreito de Gibraltar',
    resumo: 'Passagem de apenas 14 km entre Espanha/Gibraltar e Marrocos, controlando o acesso entre o Atlântico e o Mar Mediterrâneo.'
  },
  {
    tipo: 'conflito',
    icone: '🔥',
    lon: 36.5, lat: 48.2,
    nome: 'Guerra Rússia–Ucrânia (Leste Europeu)',
    resumo: 'Conflito iniciado com a anexação da Crimeia (2014) e invasão em larga escala (2022), envolvendo disputas territoriais no Donbass, segurança energética europeia e expansão da OTAN.'
  },
  {
    tipo: 'conflito',
    icone: '🔥',
    lon: 34.8, lat: 31.5,
    nome: 'Questão Israel–Palestina & Oriente Médio',
    resumo: 'Disputa histórica por território, soberania, Jerusalém, Faixa de Gaza e Cisjordânia, com desdobramentos regionais envolvendo Líbano, Síria e Irã.'
  },
  {
    tipo: 'conflito',
    icone: '🔥',
    lon: 120.5, lat: 23.8,
    nome: 'Estreito de Taiwan & Mar do Sul da China',
    resumo: 'Tensão geopolítica entre Pequim (princípio de "Uma Só China") e Taiwan — polo mundial de fabricação de microchips avançados — com presença naval dos EUA.'
  },
  {
    tipo: 'conflito',
    icone: '🔥',
    lon: 75.5, lat: 34.2,
    nome: 'Caxemira (Índia, Paquistão e China)',
    resumo: 'Região montanhosa estratégica nas nascentes da bacia do rio Indo disputada desde 1947 por potências nucleares asiáticas.'
  },
  {
    tipo: 'conflito',
    icone: '🔥',
    lon: 127.0, lat: 38.0,
    nome: 'Península Coreana (Paralelo 38° N)',
    resumo: 'Fronteira mais militarizada do mundo (ZDM), dividindo Coreia do Norte e Coreia do Sul desde o armistício da Guerra da Coreia (1953).'
  },
  {
    tipo: 'conflito',
    icone: '🔥',
    lon: -13.0, lat: 24.5,
    nome: 'Saara Ocidental (Noroeste da África)',
    resumo: 'Antiga colônia espanhola rica em fosfatos e pesca, controlada majoritariamente pelo Marrocos e reivindicada pela Frente Polisário (RASD).'
  }
];
