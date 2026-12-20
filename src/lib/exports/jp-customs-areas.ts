// Japan Customs (e-Stat 普通貿易統計) country codes → ISO 3166-1 alpha-2. null = no single ISO country (kept as JC:<code>).
export const JP_CUSTOMS_AREA: Record<string, string | null> = {
  '103': "KR", // Republic of Korea
  '105': "CN", // People's Republic of China
  '106': "TW", // Taiwan
  '107': "MN", // Mongolia
  '108': "HK", // Hong Kong
  '110': "VN", // Viet Nam
  '111': "TH", // Thailand
  '112': "SG", // Singapore
  '113': "MY", // Malaysia
  '116': "BN", // Brunei
  '117': "PH", // Philippines
  '118': "ID", // Indonesia
  '120': "KH", // Cambodia
  '121': "LA", // Laos
  '122': "MM", // Myanmar
  '123': "IN", // India
  '124': "PK", // Pakistan
  '125': "LK", // Sri Lanka
  '126': "MV", // Maldives
  '127': "BD", // Bangladesh
  '128': "TL", // Timor-Leste
  '129': "MO", // Macao
  '130': "AF", // Afghanistan
  '131': "NP", // Nepal
  '132': "BT", // Bhutan
  '133': "IR", // Iran
  '134': "IQ", // Iraq
  '135': "BH", // Bahrain
  '137': "SA", // Saudi Arabia
  '138': "KW", // Kuwait
  '140': "QA", // Qatar
  '141': "OM", // Oman
  '143': "IL", // Israel
  '144': "JO", // Jordan
  '145': "SY", // Syria
  '146': "LB", // Lebanon
  '147': "AE", // United Arab Emirates
  '149': "YE", // Yemen
  '150': "AZ", // Azerbaijan
  '151': "AM", // Armenia
  '152': "UZ", // Uzbekistan
  '153': "KZ", // Kazakhstan
  '154': "KG", // Kyrgyz
  '155': "TJ", // Tajikistan
  '156': "TM", // Turkmenistan
  '157': "GE", // Georgia
  '158': "PS", // The West Bank and Gaza Strip
  '201': "IS", // Iceland
  '202': "NO", // Norway
  '203': "SE", // Sweden
  '204': "DK", // Denmark
  '205': "GB", // United Kingdom
  '206': "IE", // Ireland
  '207': "NL", // Netherlands
  '208': "BE", // Belgium
  '209': "LU", // Luxembourg
  '210': "FR", // France
  '211': "MC", // Monaco
  '212': "AD", // Andorra
  '213': "DE", // Germany
  '215': "CH", // Switzerland
  '216': null, // Azores (Portugal)
  '217': "PT", // Portugal
  '218': "ES", // Spain
  '219': "GI", // Gibraltar (UK)
  '220': "IT", // Italy
  '221': "MT", // Malta
  '222': "FI", // Finland
  '223': "PL", // Poland
  '224': "RU", // Russia
  '225': "AT", // Austria
  '227': "HU", // Hungary
  '228': "RS", // Serbia
  '229': "AL", // Albania
  '230': "GR", // Greece
  '231': "RO", // Romania
  '232': "BG", // Bulgaria
  '233': "CY", // Cyprus
  '234': "TR", // Turkey
  '235': "EE", // Estonia
  '236': "LV", // Latvia
  '237': "LT", // Lithuania
  '238': "UA", // Ukraine
  '239': "BY", // Belarus
  '240': "MD", // Moldova
  '241': "HR", // Croatia
  '242': "SI", // Slovenia
  '243': "BA", // Bosnia and Herzegovina
  '244': "MK", // North Macedonia
  '245': "CZ", // Czech Republic
  '246': "SK", // Slovakia
  '247': "ME", // Montenegro
  '248': "XK", // Kosovo
  '249': "FO", // Faroe Islands (Denmark)
  '250': "VA", // Vatican City
  '301': "GL", // Greenland (Denmark)
  '302': "CA", // Canada
  '303': "PM", // St.Pierre and Miquelon (France)
  '304': "US", // United States of America
  '305': "MX", // Mexico
  '306': "GT", // Guatemala
  '307': "HN", // Honduras
  '308': "BZ", // Belize
  '309': "SV", // El Salvador
  '310': "NI", // Nicaragua
  '311': "CR", // Costa Rica
  '312': "PA", // Panama
  '314': "BM", // Bermuda (UK)
  '315': "BS", // The Bahamas
  '316': "JM", // Jamaica
  '317': "TC", // Turks, and Caicos Islands (UK)
  '319': "BB", // Barbados
  '320': "TT", // Trinidad and Tobago
  '321': "CU", // Cuba
  '322': "HT", // Haiti
  '323': "DO", // Dominican Republic
  '324': "PR", // Puerto Rico (USA)
  '325': "VI", // US Virgin Islands
  '326': null, // Netherlands Antilles
  '327': null, // French West Indies
  '328': "KY", // Cayman islands (UK)
  '329': "GD", // Grenada
  '330': "LC", // St.Lucia
  '331': "AG", // Antigua and Barbuda
  '332': "VG", // British Virgin Islands
  '333': "DM", // Dominica
  '334': "MS", // Monstserrat (UK)
  '335': "KN", // St.Christopher and Nevis
  '336': "VC", // St.Vincent
  '337': "AI", // British Anguilla
  '338': "BL", // St.Barthelemy (France)
  '401': "CO", // Colombia
  '402': "VE", // Venezuela
  '403': "GY", // Guyana
  '404': "SR", // Suriname
  '405': "GF", // French Guiana
  '406': "EC", // Ecuador
  '407': "PE", // Peru
  '408': "BO", // Bolivia
  '409': "CL", // Chile
  '410': "BR", // Brazil
  '411': "PY", // Paraguay
  '412': "UY", // Uruguay
  '413': "AR", // Argentina
  '414': "FK", // Falkland Islands and Dependencies (UK)
  '501': "MA", // Morocco
  '502': null, // Ceuta and Melilla (Spain)
  '503': "DZ", // Algeria
  '504': "TN", // Tunisia
  '505': "LY", // Libya
  '506': "EG", // Egypt
  '507': "SD", // Sudan
  '508': "EH", // West Sahara
  '509': "MR", // Mauritania
  '510': "SN", // Senegal
  '511': "GM", // The Gambia
  '512': "GW", // Guinea-Bissau
  '513': "GN", // Guinea
  '514': "SL", // Sierra Leone
  '515': "LR", // Liberia
  '516': "CI", // Rep. of Cote d'Ivoire
  '517': "GH", // Ghana
  '518': "TG", // Togo
  '519': "BJ", // Benin
  '520': "ML", // Mali
  '521': "BF", // Burkina Faso
  '522': "CV", // Cape Verde
  '523': null, // Canary Islands (Spain)
  '524': "NG", // Nigeria
  '525': "NE", // Niger
  '526': "RW", // Rwanda
  '527': "CM", // Cameroon
  '528': "TD", // Chad
  '529': "CF", // Central Africa
  '530': "GQ", // Equatorial Guinea
  '531': "GA", // Gabon
  '532': "CG", // Republic of Congo
  '533': "CD", // Democratic Republic of Congo
  '534': "BI", // Burundi
  '535': "AO", // Angola
  '536': "ST", // Sao Tome and Principe
  '537': "SH", // St. Helena Island and Dependencies (UK)
  '538': "ET", // Ethiopia
  '539': "DJ", // Djibouti
  '540': "SO", // Somalia
  '541': "KE", // Kenya
  '542': "UG", // Uganda
  '543': "TZ", // Tanzania
  '544': "SC", // Seychelles
  '545': "MZ", // Mozambique
  '546': "MG", // Madagascar
  '547': "MU", // Mauritius
  '548': "RE", // Reunion (France)
  '549': "ZW", // Zimbabwe
  '550': "NA", // Namibia
  '551': "ZA", // South Africa
  '552': "LS", // Lesotho
  '553': "MW", // Malawi
  '554': "ZM", // Zambia
  '555': "BW", // Botswana
  '556': "SZ", // Eswatini
  '557': "IO", // British indian Ocean Territories
  '558': "KM", // Comoros
  '559': "ER", // Eritrea
  '560': "SS", // Republic of South Sudan
  '601': "AU", // Australia
  '602': "PG", // Papua New Guinea
  '605': null, // Other Australian Territories
  '606': "NZ", // New Zealand
  '607': "CK", // Cook
  '608': "TK", // Tokelau Islands (NZ)
  '609': "NU", // Niue
  '610': "WS", // Samoa
  '611': "VU", // Vanuatu
  '612': "FJ", // Fiji
  '613': "SB", // Solomon Islands
  '614': "TO", // Tonga
  '615': "KI", // Kiribati
  '616': "PN", // Pitcairn (UK)
  '617': "NR", // Nauru
  '618': "NC", // New Caledonia (France)
  '619': "PF", // French Polynesia
  '620': "GU", // Guam (USA)
  '621': "AS", // American Samoa
  '622': null, // American Oceania
  '624': "TV", // Tuvalu
  '625': "MH", // Marshall
  '626': "FM", // Micronesia
  '627': "MP", // Northern Mariana Islands (USA)
  '628': "PW", // Palau
};
