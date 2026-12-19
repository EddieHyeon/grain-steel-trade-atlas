// Japan Customs office / port codes (e-Stat 税関別 cat03, prefix 50 stripped) → English names.
// Unlisted codes fall back to the Japanese name supplied by e-Stat.
export const JP_PORT_EN: Record<string, string> = {
  '100': 'Tokyo', '104': 'Narita Airport', '103': 'Haneda Airport', '120': 'Niigata', '200': 'Yokohama', '202': 'Kawasaki',
  '203': 'Yokosuka', '220': 'Chiba', '222': 'Kisarazu', '243': 'Kashima', '244': 'Hitachi', '250': 'Onahama', '260': 'Sendai-Shiogama',
  '300': 'Kobe', '302': 'Amagasaki', '303': 'Himeji', '305': 'Higashi-Harima', '320': 'Uno', '322': 'Mizushima', '340': 'Onomichi-Itozaki',
  '342': 'Fukuyama', '344': 'Kure', '345': 'Hiroshima', '350': 'Sakai (Tottori)', '360': 'Sakaide', '370': 'Matsuyama', '400': 'Osaka',
  '402': 'Sakai (Osaka)', '404': 'Kansai Airport', '440': 'Fushiki', '442': 'Toyama', '460': 'Tsuruga', '470': 'Shimotsu', '472': 'Wakayama',
  '500': 'Nagoya', '502': 'Chubu Airport', '504': 'Mikawa', '505': 'Kinuura', '520': 'Shimizu', '540': 'Yokkaichi', '600': 'Moji',
  '602': 'Kanda', '603': 'Tobata', '604': 'Hakata', '605': 'Fukuoka Airport', '620': 'Shimonoseki', '623': 'Ube', '624': 'Tokuyama',
  '640': 'Karatsu', '642': 'Imari', '660': 'Oita', '700': 'Nagasaki', '720': 'Miike', '750': 'Kagoshima', '754': 'Shibushi', '800': 'Hakodate',
  '802': 'Muroran', '803': 'Tomakomai', '804': 'Otaru', '820': 'Aomori', '822': 'Hachinohe', '850': 'Akita-Funakawa', '900': 'Okinawa',
};
export const portLabel = (code: string, ja?: string | null) => JP_PORT_EN[code] ? `${JP_PORT_EN[code]}${ja ? ` (${ja})` : ''}` : ja ?? code;
