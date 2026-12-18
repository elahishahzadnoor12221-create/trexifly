export interface KlookPromo {
  code: string;
  discount: string;
  note: string;
  validUntil: string;
}

export interface KlookProduct {
  id: string;
  category: 'stays' | 'transfers' | 'tours';
  country: string;
  city: string;
  title: string;
  image: string;
  currency: 'USD';
  price: number;
  instantConfirmation: boolean;
  affiliateUrl: string;
  promo: KlookPromo | null;
}

export function isPromoActive(validUntil: string): boolean {
  const expiry = new Date(validUntil).getTime();
  return Number.isFinite(expiry) && Date.now() <= expiry;
}

function buildKlookUrl(pathAndQuery: string, label: string): string {
  const fullTarget = `https://www.klook.com${pathAndQuery}`;
  return `https://affiliate.klook.com/redirect?aid=148954&aff_adid=1682660&_currency=USD&k_site=${encodeURIComponent(fullTarget)}&aff_label1=${label}`;
}

function buildKlookImg(imgPath: string): string {
  return `https://res.klook.com/${imgPath}`;
}

type RawRow = [
  category: 'stays' | 'transfers' | 'tours',
  id: string,
  country: string,
  city: string,
  title: string,
  imgPath: string,
  price: number,
  instant: boolean,
  targetPath: string,
  promo: KlookPromo | null
];

const RAW_KLOOK_ROWS: RawRow[] = [
  // STAYS (1)
  ['stays', 'klook-hotel-454500', 'Japan', 'Yufutsu', 'Tomamu the Tower by Hoshino Resorts', 'klook-hotel/image/upload/s10akd/1mc2b12000bdae0wg6687.jpg', 553.79, false, '/en-US/hotels/detail/454500-tomamu-the-tower-by-hoshino-resorts-/?check_in=2027-01-14&check_out=2027-01-15&room_num=1&adult_num=1&child_num=0&age=&page_source=', { code: 'HOTELONAPP', discount: '5% OFF', note: '1st hotel booking on Klook App only', validUntil: '2200-12-31T23:59:59+08:00' }],

  // TRANSFERS (12)
  ['transfers', 'klook-act-2274', 'Japan', 'Tokyo', 'Narita Airport to Tokyo Limousine Bus', 'image/upload/activities/ufkwtmnftxjmhvm0nmhy.jpg', 11.05, true, '/en-US/activity/2274-narita-airport-limousine-bus-tokyo', null],
  ['transfers', 'klook-act-18400', 'Japan', 'Osaka', 'JR Haruka Kansai Airport Express Ticket', 'image/upload/activities/wlwpoyce3wuc9dysztez.jpg', 9.19, true, '/en-US/activity/18400-jr-haruka-airport-express-train-tickets-osaka', null],
  ['transfers', 'klook-act-1552', 'Japan', 'Tokyo', 'Tokyo Subway Ticket', 'image/upload/activities/iatmry00w0xcat1zwpfr.jpg', 6.15, true, '/en-US/activity/1552-subway-ticket-tokyo', null],
  ['transfers', 'klook-act-1420', 'Japan', 'Tokyo', 'JR Whole Japan Rail Pass', 'image/upload/activities/whwtfxlvbyb0qfbiaohm.jpg', 309.70, true, '/en-US/activity/1420-7-day-whole-japan-rail-pass-jr-pass', null],
  ['transfers', 'klook-act-1418', 'Japan', 'Tokyo', 'JR EAST PASS', 'image/upload/activities/iua6df8hqpw5al7ylknh.jpg', 216.70, true, '/en-US/activity/1418-jr-east-pass', null],
  ['transfers', 'klook-act-3067', 'Japan', 'Chitose', 'JR Hokkaido Rail Pass', 'image/upload/activities/aoytnaxomp7vh2q36ga7.jpg', 61.95, true, '/en-US/activity/3067-jr-hokkaido-rail-pass-jr-pass', null],
  ['transfers', 'klook-act-11366', 'Switzerland', 'Zurich', 'Swiss Travel Pass', 'image/upload/activities/myicl652s81h1uhshnou.jpg', 288.45, true, '/en-US/activity/11366-swiss-travel-rail-pass', null],
  ['transfers', 'klook-act-10184', 'Switzerland', 'Zurich', 'Swiss Half-Fare Card', 'image/upload/activities/kvguvih7bg8ytq5isn2b.jpg', 170.35, true, '/en-US/activity/10184-swiss-half-fare-card-switzerland', null],
  ['transfers', 'klook-act-2847', 'South Korea', 'Seoul', 'KORAIL PASS - KTX Train Ticket', 'image/upload/activities/mu9qp79dfrisxyh4oybt.jpg', 97.35, true, '/en-US/activity/2847-korea-rail-pass-seoul', null],
  ['transfers', 'klook-act-22928', 'Vietnam', 'Hanoi', 'Hanoi to Sapa Sleeper Train Ticket', 'image/upload/activities/c5kszi9e6z30qitlk1sx.jpg', 37.65, true, '/en-US/activity/22928-viet-nam-rail-deluxe-train-sapa-hanoi', null],
  ['transfers', 'klook-act-5777', 'Taiwan', 'Taoyuan', 'EasyCard Taiwan', 'image/upload/activities/ewknckl8sokfjccte1bp.jpg', 3.00, true, '/en-US/activity/5777-public-transport-easycard-taipei', null],
  ['transfers', 'klook-act-1355', 'Hong Kong & Macau', 'Hong Kong', 'Hong Kong Tourist Octopus Card', 'image/upload/activities/qyluqalsumaep18zdlaw.jpg', 12.39, true, '/en-US/activity/1355-tourist-octopus-card-hong-kong', null],

  // TOURS & ACTIVITIES (27)
  ['tours', 'klook-act-127', 'Singapore', 'Singapore', 'Gardens by the Bay Ticket', 'image/upload/activities/xye0cb3iqs1msi4jv8fm.jpg', 9.69, true, '/en-US/activity/127-gardens-by-the-bay-singapore', null],
  ['tours', 'klook-act-46604', 'Japan', 'Osaka', 'Universal Studios Japan Studio Pass', 'image/upload/activities/q0mcamsusra4q1y6nzvp.jpg', 6.19, true, '/en-US/activity/46604-universal-studios-japan-e-ticket-osaka-qr-code-direct-entry', null],
  ['tours', 'klook-act-7713', 'Malaysia', 'Johor Bahru', 'LEGOLAND Malaysia Ticket', 'image/upload/activities/zqcgtpwoidb25iuwwjma.jpg', 20.09, true, '/en-US/activity/7713-legoland-admission-ticket-johor-bahru', null],
  ['tours', 'klook-act-1659', 'Taiwan', 'Taipei', 'Taipei 101 Observatory Ticket', 'image/upload/activities/yqesnnq39x9ymn39zfjn.jpg', 15.25, true, '/en-US/activity/1659-taipei-101-taipei', null],
  ['tours', 'klook-act-3928', 'Singapore', 'Singapore', 'Night Safari Ticket | Mandai Wildlife Reserve, Singapore', 'image/upload/activities/cz1rc2myxizqq7d3dfyg.jpg', 37.35, true, '/en-US/activity/3928-singapore-night-safari-singapore', null],
  ['tours', 'klook-act-1421', 'Japan', 'Okinawa', 'Okinawa Churaumi Aquarium Ticket', 'image/upload/activities/ffvxriuek8w8mc4nlxmr.jpg', 13.09, true, '/en-US/activity/1421-churaumi-aquarium-okinawa', null],
  ['tours', 'klook-act-21381', 'Japan', 'Osaka', 'Solaniwa Onsen Ticket in Osaka', 'image/upload/activities/bingilyybukyxpkgyahr.jpg', 14.09, true, '/en-US/activity/21381-solaniwa-onsen-admission-ticket-osaka', null],
  ['tours', 'klook-act-140942', 'Japan', 'Hiroshima', 'Hiroshima & Miyajima with Ferry and optional bullet train', 'image/upload/activities/pfjunctqr6unfgqfwowh.jpg', 104.80, true, '/en-US/activity/140942-day-trip-to-hiroshima-and-miyajima-with-ferry-ride', null],
  ['tours', 'klook-act-20750', 'Vietnam', 'Phu Quoc', 'Sun World Hon Thom Ticket', 'image/upload/activities/as1ibiloqsy9fhsp24tq.jpg', 11.29, true, '/en-US/activity/20750-sun-world-hon-thom-cable-car-ticket', { code: 'VNATT5OFF', discount: '5% OFF', note: 'Max $3 USD off selected Vietnam attractions', validUntil: '2026-12-31T23:59:59+08:00' }],
  ['tours', 'klook-act-35861', 'Japan', 'Osaka', 'Umeda Sky Building & Kuchu Teien Observatory Ticket in Osaka', 'image/upload/activities/ms7l2qvskvwwbofmfmtx.jpg', 7.45, true, '/en-US/activity/35861-umeda-sky-building-kuchu-teien-observatory-ticket', null],
  ['tours', 'klook-act-4100', 'United States', 'Los Angeles', 'Disneyland California Ticket', 'image/upload/activities/svlv1uxvh6mykzoob9bn.jpg', 94.09, true, '/en-US/activity/4100-disneyland-park-disney-california-adventure-park-los-angeles', null],
  ['tours', 'klook-act-365', 'Thailand', 'Bangkok', 'Safari World Bangkok Ticket', 'image/upload/activities/ctfbyn6mn0unpkriez3v.jpg', 2.95, true, '/en-US/activity/365-safari-world-bangkok', { code: 'YEARENDTHATT5', discount: '5% OFF', note: 'Max $3 USD off', validUntil: '2026-12-31T23:59:59+08:00' }],
  ['tours', 'klook-act-78651', 'Japan', 'Okinawa Island', 'Okinawa FunPASS (Value Series)', 'image/upload/activities/p4jde5icfwnok8dppywx.jpg', 22.65, true, '/en-US/activity/78651-okinawa-fun-attractions-pass-okinawa', null],
  ['tours', 'klook-act-11904', 'Vietnam', 'Sapa', 'Sun World Fansipan Legend Ticket', 'image/upload/activities/askebbbarnx1mt3wgrzu.jpg', 31.95, true, '/en-US/activity/11904-fansipan-cable-car-ticket-transfers-sapa', { code: 'VNATT5OFF', discount: '5% OFF', note: 'Max $3 USD off selected Vietnam attractions', validUntil: '2026-12-31T23:59:59+08:00' }],
  ['tours', 'klook-act-15653', 'New Zealand', 'Mackenzie District', 'Tasman Glacier Heli Hike Experience in Mt. Cook', 'image/upload/activities/zrpwpd3rjsjd0tdvktho.jpg', 529.15, true, '/en-US/activity/15653-tasman-glacier-hiking-experience-mount-cook', null],
  ['tours', 'klook-act-11988', 'Vietnam', 'Nha Trang', 'VinWonders Nha Trang Ticket', 'image/upload/activities/tfmqark7z1a68nwv0t6j.jpg', 5.79, true, '/en-US/activity/11988-vinwonders-nha-trang-ticket', { code: 'VNATT5OFF', discount: '5% OFF', note: 'Max $3 USD off selected Vietnam attractions', validUntil: '2026-12-31T23:59:59+08:00' }],
  ['tours', 'klook-act-12080', 'Taiwan', 'Taichung', 'Lihpao Land Ticket in Taichung', 'image/upload/activities/ty0afxm8ulqmtboyzj4k.jpg', 10.59, true, '/en-US/activity/12080-lihpao-land-theme-park-combo-ticket-taichung', null],
  ['tours', 'klook-act-109994', 'Japan', 'Tokyo', 'Asakusa Sumo Club Sumo Show Admission with Chankonabe in Tokyo', 'image/upload/activities/vjmbzlyaexubgvnqncoz.jpg', 98.65, true, '/en-US/activity/109994-asakusa-sumo-club-sumo-show-admission-chankonabe-tokyo', null],
  ['tours', 'klook-act-149571', 'Mainland China', 'Urumqi', 'Winter Pre-sale | Enjoy Northern Xinjiang | 10-Day Winter Tour of Xinjiang Ili + Altay', 'image/upload/activities/cyev1a090gfs8rqnscbk.jpg', 715.75, false, '/en-US/activity/149571-north-of-the-northern-xinjiang-10-day-tour-1-1-first-class', null],
  ['tours', 'klook-act-2276', 'Japan', 'Tokyo', 'Sanrio Puroland Tokyo Ticket', 'image/upload/activities/pijai2d8uwrzaraujmqr.jpg', 21.69, true, '/en-US/activity/2276-sanrio-puroland-tokyo', null],
  ['tours', 'klook-act-46732', 'Taiwan', 'Taoyuan', 'XPark Taiwan Aquarium Ticket', 'image/upload/activities/z60i73bdywiyhiuqsssi.jpg', 8.19, true, '/en-US/activity/46732-xpark-ticket-taoyuan', null],
  ['tours', 'klook-act-524', 'Hong Kong & Macau', 'Hong Kong', 'Dining Offers at Hong Kong Disneyland Resort', 'image/upload/activities/x1wzouwshdtokr4faffp.jpg', 24.89, true, '/en-US/activity/524-disneyland-gourmet-meal-voucher-hong-kong', null],
  ['tours', 'klook-act-141', 'Singapore', 'Singapore', 'Singapore Zoo Ticket | Mandai Wildlife Reserve, Singapore', 'image/upload/activities/xgde0zl96oyd6azuygdx.jpg', 26.09, true, '/en-US/activity/141-singapore-zoo-singapore', { code: 'YEARENDSGATT5', discount: '5% OFF', note: 'Max $3 USD off', validUntil: '2026-12-31T23:59:59+08:00' }],
  ['tours', 'klook-act-145765', 'Mainland China', 'Beijing', '3-Day Private Beijing Tour (Bilingual Mandarin and English Guide throughout)', 'image/upload/activities/nh0hgnfbhvirq6oykgzg.jpg', 717.40, true, '/en-US/activity/145765-3-day-private-tour-to-explore-all-of-beijing-s-must-see-attractions', null],
  ['tours', 'klook-act-132', 'Singapore', 'Singapore', 'Skyline Luge Singapore Ticket', 'image/upload/activities/breksejzrqeus7arledo.jpg', 24.85, true, '/en-US/activity/132-skyline-luge-singapore', null],
  ['tours', 'klook-act-45', 'Hong Kong & Macau', 'Hong Kong', 'Ngong Ping 360 Cable Car Ticket in Hong Kong', 'image/upload/activities/hdipao8x0qgflik4moj3.jpg', 21.15, true, '/en-US/activity/45-ngong-ping-360-hong-kong', null],
  ['tours', 'klook-act-122041', 'Taiwan', 'Nantou', 'Taiwan PASS TRA Version | TRA + MRT + Scenic Shuttle', 'image/upload/activities/k5010oj9ifudqh4rkxnl.jpg', 51.29, true, '/en-US/activity/122041-taiwan-pass-hualien-revitalization-plan-buy-one-get-one-free', null],
];

export const klookCatalog: Record<'stays' | 'transfers' | 'tours', KlookProduct[]> = {
  stays: RAW_KLOOK_ROWS.filter(([category]) => category === 'stays').map(([category, id, country, city, title, imgPath, price, instant, targetPath, promo]) => ({
    id, category, country, city, title, image: buildKlookImg(imgPath), currency: 'USD', price, instantConfirmation: instant,
    affiliateUrl: buildKlookUrl(targetPath, 'trexifly_stays'), promo,
  })),
  transfers: RAW_KLOOK_ROWS.filter(([category]) => category === 'transfers').map(([category, id, country, city, title, imgPath, price, instant, targetPath, promo]) => ({
    id, category, country, city, title, image: buildKlookImg(imgPath), currency: 'USD', price, instantConfirmation: instant,
    affiliateUrl: buildKlookUrl(targetPath, 'trexifly_transfers'), promo,
  })),
  tours: RAW_KLOOK_ROWS.filter(([category]) => category === 'tours').map(([category, id, country, city, title, imgPath, price, instant, targetPath, promo]) => ({
    id, category, country, city, title, image: buildKlookImg(imgPath), currency: 'USD', price, instantConfirmation: instant,
    affiliateUrl: buildKlookUrl(targetPath, 'trexifly_tours'), promo,
  })),
};