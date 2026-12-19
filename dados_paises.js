// Dossiês Geográficos completos para os 16 países que possuem mapas internos de províncias/estados/regiões
// + capitais das subdivisões internas para enriquecer as aulas e o Quiz de Capitais!

window.PAISES_DETALHADOS = {
  mapa_brasil: {
    iso3: ['BRA'],
    nome: 'Brasil',
    nomeOficial: 'República Federativa do Brasil',
    capital: 'Brasília',
    continente: 'América do Sul',
    populacao: '203,1 milhões (Censo 2022)',
    area: '8.510.418 km² (5º maior do mundo)',
    idioma: 'Português (mais >270 línguas indígenas)',
    moeda: 'Real (R$ / BRL)',
    governo: 'República Federativa Presidencialista',
    tipoDivisao: 'Estado / Distrito Federal (27 UFs)',
    blocos: 'Mercosul, BRICS+, G20, CPLP, ONU',
    geografiaFisica: 'Predomínio de planaltos antigos, planícies sedimentares (Amazônica e Pantanal) e bacias hidrográficas gigantescas. Abriga 6 biomas continentais e climas equatorial, tropical, semiárido e subtropical.',
    economia: 'Maior economia da América Latina: potência agroexportadora (soja, carne, café, açúcar), mineração (ferro), petróleo no pré-sal e parque industrial concentrado no Sudeste/Sul.',
    curiosidade: 'Faz fronteira com quase todos os países da América do Sul, exceto Chile e Equador.'
  },

  mapa_argentina: {
    iso3: ['ARG'],
    nome: 'Argentina',
    nomeOficial: 'República Argentina',
    capital: 'Buenos Aires',
    continente: 'América do Sul (América Platina)',
    populacao: '46,2 milhões',
    area: '2.780.400 km² (8º maior do mundo)',
    idioma: 'Espanhol',
    moeda: 'Peso Argentino (ARS)',
    governo: 'República Federativa Presidencialista',
    tipoDivisao: 'Província (23 províncias + Cidade Autônoma de Buenos Aires)',
    blocos: 'Mercosul, G20, ONU',
    geografiaFisica: 'Oeste dominado pela Cordilheira dos Andes (onde fica o Aconcágua, 6.961 m — ponto mais alto das Américas), planícies férteis dos Pampas ao centro, Chaco ao norte e estepe fria da Patagônia ao sul.',
    economia: 'Forte complexo agroindustrial nos Pampas (trigo, soja, milho, carne bovina e vinhos em Mendoza), reservas de gás/petróleo (Vaca Muerta) e lítio no noroeste andino.',
    curiosidade: 'Possui tanto o ponto mais alto (Monte Aconcágua) quanto o ponto mais baixo (Laguna del Carbón, −105 m) do Hemisfério Sul.',
    capitaisSubdiv: {
      'AR-B': 'La Plata', 'AR-C': 'Buenos Aires (Capital Federal)', 'AR-K': 'San Fernando del Valle de Catamarca',
      'AR-H': 'Resistencia', 'AR-U': 'Rawson', 'AR-X': 'Córdoba', 'AR-W': 'Corrientes', 'AR-E': 'Paraná',
      'AR-P': 'Formosa', 'AR-Y': 'San Salvador de Jujuy', 'AR-L': 'Santa Rosa', 'AR-F': 'La Rioja',
      'AR-M': 'Mendoza', 'AR-N': 'Posadas', 'AR-Q': 'Neuquén', 'AR-R': 'Viedma', 'AR-A': 'Salta',
      'AR-J': 'San Juan', 'AR-D': 'San Luis', 'AR-Z': 'Río Gallegos', 'AR-S': 'Santa Fe',
      'AR-G': 'Santiago del Estero', 'AR-V': 'Ushuaia', 'AR-T': 'San Miguel de Tucumán'
    }
  },

  mapa_eua: {
    iso3: ['USA'],
    nome: 'Estados Unidos',
    nomeOficial: 'Estados Unidos da América',
    capital: 'Washington, D.C.',
    continente: 'América do Norte',
    populacao: '335,9 milhões (3º mais populoso)',
    area: '9.833.517 km² (3º/4º maior do mundo)',
    idioma: 'Inglês (de facto; espanhol amplamente falado)',
    moeda: 'Dólar Americano (US$ / USD)',
    governo: 'República Constitucional Federal Presidencialista',
    tipoDivisao: 'Estado Federado (50 estados + Distrito de Colúmbia)',
    blocos: 'USMCA (ex-NAFTA), G7, G20, OTAN, Conselho de Segurança da ONU',
    geografiaFisica: 'Montanhas Rochosas a oeste, Grandes Planícies centrais (bacia do Mississippi-Missouri), Montes Apalaches a leste, além do Alasca ártico/subártico e do arquipélago vulcânico do Havaí no Pacífico.',
    economia: 'Maior PIB nominal do planeta: liderança em tecnologia (Vale do Silício), finanças (Wall Street), indústria aeroespacial, energia e agricultura mecanizada nos "belts" (cinturões agrícolas).',
    curiosidade: 'Muitas capitais estaduais não são as maiores cidades de seus estados (ex.: a capital de Nova York é Albany, e a da Califórnia é Sacramento).',
    capitaisSubdiv: {
      'US-AL': 'Montgomery', 'US-AK': 'Juneau', 'US-AZ': 'Phoenix', 'US-AR': 'Little Rock', 'US-CA': 'Sacramento',
      'US-CO': 'Denver', 'US-CT': 'Hartford', 'US-DE': 'Dover', 'US-DC': 'Washington, D.C.', 'US-FL': 'Tallahassee',
      'US-GA': 'Atlanta', 'US-HI': 'Honolulu', 'US-ID': 'Boise', 'US-IL': 'Springfield', 'US-IN': 'Indianapolis',
      'US-IA': 'Des Moines', 'US-KS': 'Topeka', 'US-KY': 'Frankfort', 'US-LA': 'Baton Rouge', 'US-ME': 'Augusta',
      'US-MD': 'Annapolis', 'US-MA': 'Boston', 'US-MI': 'Lansing', 'US-MN': 'Saint Paul', 'US-MS': 'Jackson',
      'US-MO': 'Jefferson City', 'US-MT': 'Helena', 'US-NE': 'Lincoln', 'US-NV': 'Carson City', 'US-NH': 'Concord',
      'US-NJ': 'Trenton', 'US-NM': 'Santa Fe', 'US-NY': 'Albany', 'US-NC': 'Raleigh', 'US-ND': 'Bismarck',
      'US-OH': 'Columbus', 'US-OK': 'Oklahoma City', 'US-OR': 'Salem', 'US-PA': 'Harrisburg', 'US-RI': 'Providence',
      'US-SC': 'Columbia', 'US-SD': 'Pierre', 'US-TN': 'Nashville', 'US-TX': 'Austin', 'US-UT': 'Salt Lake City',
      'US-VT': 'Montpelier', 'US-VA': 'Richmond', 'US-WA': 'Olympia', 'US-WV': 'Charleston', 'US-WI': 'Madison', 'US-WY': 'Cheyenne'
    }
  },

  mapa_mexico: {
    iso3: ['MEX'],
    nome: 'México',
    nomeOficial: 'Estados Unidos Mexicanos',
    capital: 'Cidade do México (CDMX)',
    continente: 'América do Norte (e América Latina)',
    populacao: '129,4 milhões (maior país hispanofalante)',
    area: '1.964.375 km²',
    idioma: 'Espanhol + 68 línguas indígenas nacionais (Náuatle, Maia...)',
    moeda: 'Peso Mexicano (MXN)',
    governo: 'República Federal Presidencialista',
    tipoDivisao: 'Estado Livre e Soberano (31 estados + Cidade do México)',
    blocos: 'USMCA, G20, Aliança do Pacífico, OCDE',
    geografiaFisica: 'Planalto Mexicano cercado pelas cadeias Sierra Madre Oriental e Ocidental, intensa atividade sísmica/vulcânica (Popocatépetl), desertos ao norte (Sonora/Chihuahua) e florestas tropicais na Península de Yucatán.',
    economia: 'Segunda maior economia da América Latina: forte integração industrial com os EUA ("maquiladoras" automotivas e eletrônicas no norte), petróleo no Golfo do México e turismo internacional.',
    curiosidade: 'Geograficamente pertence à América do Norte, mas histórica e culturalmente integra a América Latina (berço das civilizações Maia e Asteca).',
    capitaisSubdiv: {
      'MX-AGU': 'Aguascalientes', 'MX-BCN': 'Mexicali', 'MX-BCS': 'La Paz', 'MX-CAM': 'San Francisco de Campeche',
      'MX-CHP': 'Tuxtla Gutiérrez', 'MX-CHH': 'Chihuahua', 'MX-CMX': 'Cidade do México', 'MX-DIF': 'Cidade do México', 'MX-COA': 'Saltillo',
      'MX-COL': 'Colima', 'MX-DUR': 'Victoria de Durango', 'MX-GUA': 'Guanajuato', 'MX-GRO': 'Chilpancingo',
      'MX-HID': 'Pachuca', 'MX-JAL': 'Guadalajara', 'MX-MEX': 'Toluca', 'MX-MIC': 'Morelia', 'MX-MOR': 'Cuernavaca',
      'MX-NAY': 'Tepic', 'MX-NLE': 'Monterrey', 'MX-OAX': 'Oaxaca de Juárez', 'MX-PUE': 'Puebla',
      'MX-QUE': 'Santiago de Querétaro', 'MX-ROO': 'Chetumal', 'MX-SLP': 'San Luis Potosí', 'MX-SIN': 'Culiacán',
      'MX-SON': 'Hermosillo', 'MX-TAB': 'Villahermosa', 'MX-TAM': 'Ciudad Victoria', 'MX-TLA': 'Tlaxcala',
      'MX-VER': 'Xalapa', 'MX-YUC': 'Mérida', 'MX-ZAC': 'Zacatecas'
    }
  },

  mapa_alemanha: {
    iso3: ['DEU'],
    nome: 'Alemanha',
    nomeOficial: 'República Federal da Alemanha (Bundesrepublik Deutschland)',
    capital: 'Berlim',
    continente: 'Europa (Europa Central / Ocidental)',
    populacao: '84,4 milhões (mais populoso da União Europeia)',
    area: '357.588 km²',
    idioma: 'Alemão',
    moeda: 'Euro (€ / EUR)',
    governo: 'República Federal Parlamentarista',
    tipoDivisao: 'Estado Federado — Bundesland (16 estados, sendo 3 cidades-estado: Berlim, Hamburgo e Bremen)',
    blocos: 'União Europeia, Zona do Euro, G7, G20, OTAN',
    geografiaFisica: 'Planície Germânica ao norte (Mar do Norte e Báltico), planaltos médios arborizados ao centro e os Alpes Bávaros ao sul, cortada por grandes artérias fluviais navegáveis como o Reno, Elba e Danúbio.',
    economia: 'Maior economia da Europa e 3ª do mundo: referência mundial em engenharia mecânica, indústria automobilística, química/farmacêutica e transição energética (Energiewende).',
    curiosidade: 'Ficou dividida entre RFA (Ocidental) e RDA (Oriental) durante a Guerra Fria até a reunificação em 1990.',
    capitaisSubdiv: {
      'DE-BW': 'Stuttgart', 'DE-BY': 'Munique (München)', 'DE-BE': 'Berlim', 'DE-BB': 'Potsdam',
      'DE-HB': 'Bremen', 'DE-HH': 'Hamburgo', 'DE-HE': 'Wiesbaden', 'DE-MV': 'Schwerin',
      'DE-NI': 'Hanôver (Hannover)', 'DE-NW': 'Düsseldorf', 'DE-RP': 'Mainz', 'DE-SL': 'Saarbrücken',
      'DE-SN': 'Dresden', 'DE-ST': 'Magdeburgo', 'DE-SH': 'Kiel', 'DE-TH': 'Erfurt'
    }
  },

  mapa_espanha: {
    iso3: ['ESP'],
    nome: 'Espanha',
    nomeOficial: 'Reino da Espanha (Reino de España)',
    capital: 'Madri (Madrid)',
    continente: 'Europa (Península Ibérica)',
    populacao: '48,6 milhões',
    area: '505.990 km²',
    idioma: 'Espanhol (castelhano) + cooficiais regionais (Catalão, Galego, Basco/Euskera)',
    moeda: 'Euro (€ / EUR)',
    governo: 'Monarquia Constitucional Parlamentarista',
    tipoDivisao: 'Comunidade Autônoma (17 comunidades + 2 cidades autônomas no norte da África: Ceuta e Melilla)',
    blocos: 'União Europeia, Zona do Euro, OTAN, OCDE',
    geografiaFisica: 'Ocupa ~85% da Península Ibérica, dominada pelo planalto central (Meseta), Pireneus ao norte (fronteira com a França), clima mediterrâneo seco no interior/sul e oceânico úmido no norte ("Espanha Verde").',
    economia: 'Potência mundial do turismo, indústria automotiva, energias renováveis (solar e eólica), azeite de oliva, vinhos e serviços financeiros.',
    curiosidade: 'Possui fortes identidades históricas e linguísticas regionais, especialmente na Catalunha, País Basco e Galiza.',
    capitaisSubdiv: {
      'ES-AN': 'Sevilha', 'ES-AR': 'Saragoça', 'ES-AS': 'Oviedo', 'ES-CB': 'Santander',
      'ES-CL': 'Valladolid', 'ES-CM': 'Toledo', 'ES-CT': 'Barcelona', 'ES-CE': 'Ceuta',
      'ES-VC': 'Valência', 'ES-MD': 'Madri', 'ES-EX': 'Mérida', 'ES-GA': 'Santiago de Compostela',
      'ES-IB': 'Palma de Maiorca', 'ES-CN': 'Santa Cruz de Tenerife / Las Palmas', 'ES-RI': 'Logroño',
      'ES-ML': 'Melilla', 'ES-MC': 'Múrcia', 'ES-NC': 'Pamplona', 'ES-PV': 'Vitoria-Gasteiz'
    }
  },

  mapa_franca: {
    iso3: ['FRA'],
    nome: 'França',
    nomeOficial: 'República Francesa (République française)',
    capital: 'Paris',
    continente: 'Europa Ocidental (com territórios ultramarinos globais)',
    populacao: '68,4 milhões',
    area: '551.695 km² (metropolitana) / 643.801 km² (total)',
    idioma: 'Francês',
    moeda: 'Euro (€ / EUR)',
    governo: 'República Semipresidencialista Unitária',
    tipoDivisao: 'Região Administrativa (13 regiões metropolitanas + 5 ultramarinas; mapa inclui também Mônaco)',
    blocos: 'União Europeia, Zona do Euro, G7, G20, OTAN, Conselho de Segurança da ONU',
    geografiaFisica: 'Conhecida como "L’Hexagone" pelo formato: planícies férteis no norte/oeste (Bacia Parisiense), Maciço Central, Pireneus ao sudoeste e Alpes a sudeste (Monte Branco, 4.808 m).',
    economia: 'Potência aeroespacial (Airbus), nuclear (~70% da eletricidade), artigos de luxo, líder agrícola da União Europeia e país mais visitado do mundo pelo turismo.',
    curiosidade: 'A maior fronteira terrestre da França não fica na Europa, mas na América do Sul: 730 km entre a Guiana Francesa e o Brasil (Amapá)!',
    capitaisSubdiv: {
      'FR-HDF': 'Lille', 'FR-ARA': 'Lyon', 'FR-BFC': 'Dijon', 'FR-BRE': 'Rennes',
      'FR-CVL': 'Orléans', 'FR-COR': 'Ajaccio', 'FR-GES': 'Estrasburgo', 'FR-IDF': 'Paris',
      'MC': 'Mônaco (Cidade-Estado Soberana)', 'FR-NOR': 'Rouen', 'FR-NAQ': 'Bordeaux',
      'FR-OCC': 'Toulouse', 'FR-PDL': 'Nantes', 'FR-PAC': 'Marselha'
    }
  },

  mapa_italia: {
    iso3: ['ITA'],
    nome: 'Itália',
    nomeOficial: 'República Italiana (Repubblica Italiana)',
    capital: 'Roma',
    continente: 'Europa Meridional (Mediterrâneo)',
    populacao: '58,9 milhões',
    area: '301.340 km²',
    idioma: 'Italiano',
    moeda: 'Euro (€ / EUR)',
    governo: 'República Parlamentarista',
    tipoDivisao: 'Região (20 regiões, sendo 5 com estatuto especial de autonomia)',
    blocos: 'União Europeia, Zona do Euro, G7, G20, OTAN',
    geografiaFisica: 'Península em formato de bota cercada pelo Mar Mediterrâneo, fechada ao norte pelos Alpes, atravessada pela cadeia dos Apeninos, com a fértil Planície Padana (rio Pó) e vulcões ativos (Etna e Vesúvio).',
    economia: 'Forte contraste regional entre o Norte industrializado (Lombardia, Piemonte, Vêneto, Emília-Romanha — máquinas, moda, automóveis) e o Sul ("Mezzogiorno") mais agrário e turístico.',
    curiosidade: 'Possui dois microestados independentes inteiramente encravados dentro de seu território: o Vaticano (em Roma) e San Marino.',
    capitaisSubdiv: {
      'IT-65': "L'Aquila", 'IT-77': 'Potenza', 'IT-78': 'Catanzaro', 'IT-72': 'Nápoles',
      'IT-45': 'Bolonha', 'IT-36': 'Trieste', 'IT-42': 'Gênova', 'IT-25': 'Milão',
      'IT-62': 'Roma', 'IT-57': 'Ancona', 'IT-67': 'Campobasso', 'IT-21': 'Turim',
      'IT-75': 'Bari', 'IT-88': 'Cagliari', 'IT-82': 'Palermo', 'IT-52': 'Florença',
      'IT-32': 'Trento / Bolzano', 'IT-23': 'Aosta', 'IT-34': 'Veneza', 'IT-55': 'Perugia'
    }
  },

  mapa_portugal: {
    iso3: ['PRT'],
    nome: 'Portugal',
    nomeOficial: 'República Portuguesa',
    capital: 'Lisboa',
    continente: 'Europa (Península Ibérica + Atlântico)',
    populacao: '10,6 milhões',
    area: '92.226 km²',
    idioma: 'Português',
    moeda: 'Euro (€ / EUR)',
    governo: 'República Semipresidencialista Unitária',
    tipoDivisao: 'Distrito (18 distritos continentais + 2 Regiões Autônomas insulares: Açores e Madeira)',
    blocos: 'União Europeia, Zona do Euro, CPLP, OTAN, OCDE',
    geografiaFisica: 'Norte mais montanhoso, chuvoso e fragmentado (rios Minho e Douro); Centro com a Serra da Estrela; Sul (Alentejo e Algarve) mais plano e de clima mediterrâneo seco, cortado pelo rio Tejo.',
    economia: 'Serviços, turismo, energia renovável, cortiça (maior produtor mundial), vinhos, azeite, têxteis, calçados e polos tecnológicos em Lisboa e Porto.',
    curiosidade: 'Possui uma das fronteiras mais antigas e estáveis do mundo (definida com a Espanha desde o Tratado de Alcanizes em 1297).',
    capitaisSubdiv: {
      'PT-01': 'Aveiro', 'PT-02': 'Beja', 'PT-03': 'Braga', 'PT-04': 'Bragança', 'PT-05': 'Castelo Branco',
      'PT-06': 'Coimbra', 'PT-07': 'Évora', 'PT-08': 'Faro', 'PT-09': 'Guarda', 'PT-10': 'Leiria',
      'PT-11': 'Lisboa', 'PT-12': 'Portalegre', 'PT-13': 'Porto', 'PT-14': 'Santarém', 'PT-15': 'Setúbal',
      'PT-16': 'Viana do Castelo', 'PT-17': 'Vila Real', 'PT-18': 'Viseu', 'PT-20': 'Ponta Delgada', 'PT-30': 'Funchal'
    }
  },

  mapa_inglaterra: {
    iso3: ['GBR', 'ENG', 'SCT', 'WLS', 'NIR'],
    nome: 'Reino Unido',
    nomeOficial: 'Reino Unido da Grã-Bretanha e Irlanda do Norte',
    capital: 'Londres (London)',
    continente: 'Europa (Ilhas Britânicas)',
    populacao: '68,3 milhões',
    area: '242.495 km²',
    idioma: 'Inglês (mais Galês, Gaélico Escocês e Irlandês regionais)',
    moeda: 'Libra Esterlina (£ / GBP)',
    governo: 'Monarquia Constitucional Parlamentarista',
    tipoDivisao: '4 Nações Constituintes (Escócia, País de Gales, Irlanda do Norte e Inglaterra dividida em 9 regiões)',
    blocos: 'G7, G20, OTAN, Commonwealth, Conselho de Segurança da ONU (saiu da UE no Brexit em 2020)',
    geografiaFisica: 'Estado insular no Atlântico Norte, clima temperado oceânico influenciado pela Corrente do Golfo, relevo de terras altas antigas na Escócia (Highlands) e Gales e colinas/planícies na Inglaterra.',
    economia: 'Berço da 1ª Revolução Industrial; hoje altamente terciarizado, tendo Londres como um dos maiores centros financeiros globais, além de farmacêutica, aeroespacial e petróleo no Mar do Norte.',
    curiosidade: 'O Meridiano de Greenwich (longitude 0°), referência mundial dos fusos horários, passa pelo Observatório Real nos arredores de Londres.',
    capitaisSubdiv: {
      'GB-SCT': 'Edimburgo', 'GB-WLS': 'Cardiff', 'GB-NIR': 'Belfast', 'GB-LON': 'Londres',
      'GB-NW': 'Manchester / Liverpool (polo)', 'GB-WM': 'Birmingham (polo)', 'GB-YH': 'Leeds (polo)',
      'GB-NE': 'Newcastle (polo)', 'GB-EM': 'Nottingham / Leicester (polo)', 'GB-EE': 'Cambridge / Norwich (polo)',
      'GB-SE': 'Oxford / Southampton (polo)', 'GB-SW': 'Bristol (polo)'
    }
  },

  mapa_africa_do_sul: {
    iso3: ['ZAF'],
    nome: 'África do Sul',
    nomeOficial: 'República da África do Sul',
    capital: 'Pretória (Executiva), Cidade do Cabo (Legislativa) e Bloemfontein (Judiciária)',
    continente: 'África (África Austral)',
    populacao: '62,0 milhões',
    area: '1.221.037 km²',
    idioma: '12 línguas oficiais (Zulu, Xhosa, Africâner, Inglês, Sotho...)',
    moeda: 'Rand Sul-Africano (R / ZAR)',
    governo: 'República Parlamentarista com Presidência Executiva',
    tipoDivisao: 'Província (9 províncias)',
    blocos: 'BRICS+, G20, União Africana, SADC, Commonwealth',
    geografiaFisica: 'Grande planalto interior semiárido (Highveld e Karoo) cercado pela escarpa montanhosa de Drakensberg, banhada pelos oceanos Atlântico e Índico (encontro das correntes de Benguela e das Agulhas).',
    economia: 'Economia mais industrializada e diversificada da África: grande riqueza mineral (ouro, platina, cromo, diamantes, carvão), finanças em Joanesburgo (Gauteng) e agricultura/vinhos no Cabo.',
    curiosidade: 'Único país do mundo com três capitais oficiais simultâneas e que tem outro país independente (Lesoto) inteiramente cercado por seu território!',
    capitaisSubdiv: {
      'ZA-WC': 'Cidade do Cabo (Cape Town)', 'ZA-EC': 'Bhisho', 'ZA-NC': 'Kimberley',
      'ZA-FS': 'Bloemfontein', 'ZA-GT': 'Joanesburgo (Johannesburg)', 'ZA-NL': 'Pietermaritzburg',
      'ZA-LP': 'Polokwane', 'ZA-MP': 'Mbombela (Nelspruit)', 'ZA-NW': 'Mahikeng'
    }
  },

  mapa_egito: {
    iso3: ['EGY'],
    nome: 'Egito',
    nomeOficial: 'República Árabe do Egito',
    capital: 'Cairo (Al-Qāhirah)',
    continente: 'África (Nordeste Africano) e Ásia (Península do Sinai)',
    populacao: '112,7 milhões (3º mais populoso da África)',
    area: '1.002.450 km²',
    idioma: 'Árabe',
    moeda: 'Libra Egípcia (EGP)',
    governo: 'República Semipresidencialista',
    tipoDivisao: 'Governadoria / Província — Muhafazah (27 províncias)',
    blocos: 'BRICS+ (adesão em 2024), União Africana, Liga Árabe',
    geografiaFisica: 'Mais de 95% do território é deserto árido (Saara e Deserto Arábico); quase toda a população vive concentrada em menos de 5% da área, ao longo do vale e do fértil Delta do Rio Nilo.',
    economia: 'Pedágios estratégicos do Canal de Suez (rota marítima vital entre Ásia e Europa), gás natural, agricultura irrigada no Nilo (algodão, cereais), indústria têxtil e turismo arqueológico milenar.',
    curiosidade: 'É um país transcontinental: a Península do Sinai fica geograficamente na Ásia, separada do restante africano pelo Canal de Suez.'
  },

  mapa_marrocos: {
    iso3: ['MAR'],
    nome: 'Marrocos',
    nomeOficial: 'Reino de Marrocos (Al-Mamlakah al-Maghribiyyah)',
    capital: 'Rabat (maior cidade econômica: Casablanca)',
    continente: 'África (Magrebe / Noroeste da África)',
    populacao: '37,8 milhões',
    area: '446.550 km² (sem o Saara Ocidental disputado)',
    idioma: 'Árabe e Amazigh (Berbere); Francês amplamente usado',
    moeda: 'Dirham Marroquino (MAD)',
    governo: 'Monarquia Constitucional Parlamentarista',
    tipoDivisao: 'Região Administrativa',
    blocos: 'União Africana, Liga Árabe',
    geografiaFisica: 'Banhado pelo Atlântico e pelo Mediterrâneo (a apenas 14 km da Espanha no Estreito de Gibraltar), atravessado pela imponente Cordilheira do Atlas (Monte Toubkal, 4.167 m) antes da transição para o Saara.',
    economia: 'Detém ~70% das reservas mundiais de fosfato (essencial para fertilizantes agrícolas globais), polo automotivo e portuário (Tânger-Med), agricultura mediterrânea e forte turismo.',
    curiosidade: 'Sede compartilhada da Copa do Mundo de 2030 junto com Portugal e Espanha, ligando África e Europa pelo Estreito de Gibraltar.'
  },

  mapa_arabia_saudita: {
    iso3: ['SAU'],
    nome: 'Arábia Saudita',
    nomeOficial: 'Reino da Arábia Saudita',
    capital: 'Riade (Ar-Riyāḍ)',
    continente: 'Ásia (Oriente Médio / Península Arábica)',
    populacao: '36,9 milhões',
    area: '2.149.690 km²',
    idioma: 'Árabe',
    moeda: 'Riyal Saudita (SAR)',
    governo: 'Monarquia Absoluta Teocrática Islâmica',
    tipoDivisao: 'Província / Emirado — Mintaqah (13 províncias)',
    blocos: 'G20, OPEP (líder), Conselho de Cooperação do Golfo, Liga Árabe',
    geografiaFisica: 'Ocupa 80% da Península Arábica, entre o Mar Vermelho e o Golfo Pérsico, com clima desértico extremo (inclui o Rub’ al-Khali, maior deserto contínuo de areia do mundo) e ausência de rios perenes.',
    economia: 'Um dos maiores produtores e exportadores de petróleo do planeta (Saudi Aramco), investindo em diversificação econômica e megaprojetos urbanos/tecnológicos ("Visão 2030"), além do turismo religioso em Meca e Medina.',
    curiosidade: 'Por não possuir rios permanentes, obtém grande parte de sua água potável por usinas gigantes de dessalinização da água do mar.',
    capitaisSubdiv: {
      'SA-01': 'Riade', 'SA-02': 'Meca', 'SA-03': 'Medina', 'SA-04': 'Dammam',
      'SA-05': 'Buraida', 'SA-06': "Ha'il", 'SA-07': 'Tabuk', 'SA-08': 'Arar',
      'SA-09': 'Jazan', 'SA-10': 'Najran', 'SA-11': 'Al-Bahah', 'SA-12': 'Sakaka', 'SA-14': 'Abha'
    }
  },

  mapa_china: {
    iso3: ['CHN'],
    nome: 'China',
    nomeOficial: 'República Popular da China (Zhōnghuá Rénmín Gònghéguó)',
    capital: 'Pequim (Beijing)',
    continente: 'Ásia (Ásia Oriental)',
    populacao: '1,41 bilhão (2º país mais populoso, logo após a Índia)',
    area: '9.596.961 km² (3º/4º maior do mundo)',
    idioma: 'Chinês Mandarim (Putonghua) + línguas regionais',
    moeda: 'Yuan / Renminbi (¥ / CNY)',
    governo: 'República Socialista Unipartidária',
    tipoDivisao: '22 Províncias, 5 Regiões Autônomas (Tibete, Xinjiang, Mongólia Interior, Guangxi, Ningxia) e 4 Municípios Diretos (Pequim, Xangai, Tianjin, Chongqing)',
    blocos: 'BRICS+, G20, APEC, OCX, Conselho de Segurança da ONU',
    geografiaFisica: 'Forte contraste Oeste–Leste: a oeste ficam o Planalto do Tibete ("Teto do Mundo", Himalaia) e desertos áridos (Gobi e Taklamakan); a leste ficam as grandes planícies aluviais dos rios Yangtzé (Azul) e Huang He (Amarelo), onde vive >90% da população.',
    economia: 'Segunda maior economia nominal do mundo e maior parque fabril/exportador do planeta ("fábrica do mundo"), líder em veículos elétricos, energia solar, trens de alta velocidade, eletrônicos e principal parceiro comercial do Brasil.',
    curiosidade: 'Apesar de abranger geograficamente 5 fusos horários de leste a oeste, todo o país utiliza oficialmente apenas um único horário: o Horário de Pequim (UTC+8)!',
    capitaisSubdiv: {
      'CN-AH': 'Hefei', 'CN-BJ': 'Pequim (Município)', 'CN-CQ': 'Chongqing (Município)', 'CN-FJ': 'Fuzhou',
      'CN-GD': 'Cantão (Guangzhou)', 'CN-GS': 'Lanzhou', 'CN-GX': 'Nanning', 'CN-GZ': 'Guiyang',
      'CN-HA': 'Zhengzhou', 'CN-HB': 'Wuhan', 'CN-HE': 'Shijiazhuang', 'CN-HI': 'Haikou',
      'CN-HL': 'Harbin', 'CN-HN': 'Changsha', 'CN-JL': 'Changchun', 'CN-JS': 'Nanquim (Nanjing)',
      'CN-JX': 'Nanchang', 'CN-LN': 'Shenyang', 'CN-NM': 'Hohhot', 'CN-NX': 'Yinchuan',
      'CN-QH': 'Xining', 'CN-SC': 'Chengdu', 'CN-SD': 'Jinan', 'CN-SH': 'Xangai (Município)',
      'CN-SN': "Xi'an", 'CN-SX': 'Taiyuan', 'CN-TJ': 'Tianjin (Município)', 'CN-XJ': 'Ürümqi',
      'CN-XZ': 'Lhasa', 'CN-YN': 'Kunming', 'CN-ZJ': 'Hangzhou'
    }
  },

  mapa_japao: {
    iso3: ['JPN'],
    nome: 'Japão',
    nomeOficial: 'Estado do Japão (Nihon-koku)',
    capital: 'Tóquio (Tōkyō)',
    continente: 'Ásia (Ásia Oriental — Pacífico)',
    populacao: '124,0 milhões (população mais idosa entre grandes nações)',
    area: '377.975 km²',
    idioma: 'Japonês',
    moeda: 'Iene (¥ / JPY)',
    governo: 'Monarquia Constitucional Parlamentarista',
    tipoDivisao: 'Prefeitura / Província — Todōfuken (47 prefeituras nas 4 ilhas principais: Honshu, Hokkaido, Kyushu, Shikoku + Okinawa)',
    blocos: 'G7, G20, APEC, OCDE',
    geografiaFisica: 'Arquipélago montanhoso (~73% de montanhas, com o Monte Fuji a 3.776 m) situado no encontro de 4 placas tectônicas no Círculo de Fogo do Pacífico, sujeito a terremotos, vulcanismo e tufões.',
    economia: 'Quarta maior economia mundial: alta tecnologia, robótica, semicondutores, indústria automobilística (Toyota, Honda) e megalópole urbano-industrial Tóquio–Yokohama–Osaka–Nagoya.',
    curiosidade: 'A área metropolitana da Grande Tóquio (~37 milhões de habitantes) é a maior aglomeração urbana do planeta.',
    capitaisSubdiv: {
      'JP-01': 'Sapporo', 'JP-02': 'Aomori', 'JP-03': 'Morioka', 'JP-04': 'Sendai', 'JP-05': 'Akita',
      'JP-06': 'Yamagata', 'JP-07': 'Fukushima', 'JP-08': 'Mito', 'JP-09': 'Utsunomiya', 'JP-10': 'Maebashi',
      'JP-11': 'Saitama', 'JP-12': 'Chiba', 'JP-13': 'Tóquio', 'JP-14': 'Yokohama', 'JP-15': 'Niigata',
      'JP-16': 'Toyama', 'JP-17': 'Kanazawa', 'JP-18': 'Fukui', 'JP-19': 'Kofu', 'JP-20': 'Nagano',
      'JP-21': 'Gifu', 'JP-22': 'Shizuoka', 'JP-23': 'Nagoya', 'JP-24': 'Tsu', 'JP-25': 'Otsu',
      'JP-26': 'Quioto', 'JP-27': 'Osaka', 'JP-28': 'Kobe', 'JP-29': 'Nara', 'JP-30': 'Wakayama',
      'JP-31': 'Tottori', 'JP-32': 'Matsue', 'JP-33': 'Okayama', 'JP-34': 'Hiroshima', 'JP-35': 'Yamaguchi',
      'JP-36': 'Tokushima', 'JP-37': 'Takamatsu', 'JP-38': 'Matsuyama', 'JP-39': 'Kochi', 'JP-40': 'Fukuoka',
      'JP-41': 'Saga', 'JP-42': 'Nagasaki', 'JP-43': 'Kumamoto', 'JP-44': 'Oita', 'JP-45': 'Miyazaki',
      'JP-46': 'Kagoshima', 'JP-47': 'Naha'
    }
  }
};

// Índice rápido de ISO3 -> chave do país detalhado
window.ISO3_PAIS_DETALHADO = {};
Object.keys(window.PAISES_DETALHADOS).forEach(mapKey => {
  const info = window.PAISES_DETALHADOS[mapKey];
  (info.iso3 || []).forEach(code => {
    window.ISO3_PAIS_DETALHADO[code] = info;
  });
});
