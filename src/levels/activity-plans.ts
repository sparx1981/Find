/** Screen-space anchors are authored against each completed floor plan. */
export type StationKind =
  | 'office' | 'stock' | 'meal' | 'camp' | 'luggage' | 'parcel'
  | 'costume' | 'medical' | 'demo' | 'folding' | 'reef' | 'exhibit'
  | 'exercise' | 'market' | 'ink' | 'service' | 'play' | 'pit' | 'dock';

export interface ActivityArea {
  kind: StationKind;
  x: number;
  y: number;
  scale: number;
}

type Site = readonly [StationKind, number, number, number?];

const PLANS: Record<string, readonly Site[]> = {
  office: [['office', 800, 780, 0.55], ['office', 2015, 1320, 0.55], ['meal', 2825, 1185, 0.60], ['parcel', 1070, 1995, 0.53], ['office', 3365, 2265, 0.55]],
  ikea: [['stock', 800, 780, 0.42], ['meal', 2960, 1320, 0.60], ['parcel', 2015, 1995, 0.53], ['stock', 3365, 1455, 0.42], ['parcel', 2420, 1860, 0.51]],
  festival: [['camp', 950, 1260, 1.18], ['camp', 1930, 1545], ['demo', 3350, 1400], ['meal', 1370, 2170], ['camp', 2780, 2270]],
  airport: [['luggage', 950, 1210, 1.12], ['luggage', 2700, 1370], ['meal', 1370, 1860], ['luggage', 3050, 1870], ['luggage', 2360, 2350]],
  'black-friday': [['demo', 1020, 1060], ['stock', 2110, 1400, 1.26], ['parcel', 3210, 1170], ['stock', 1180, 1820], ['parcel', 3310, 2240], ['demo', 1960, 2290]],
  christmas: [['parcel', 1280, 1160], ['meal', 2350, 1270], ['play', 3200, 1570], ['meal', 1860, 2050], ['parcel', 2850, 2300]],
  brunch: [['meal', 1450, 1070], ['meal', 2510, 1220], ['meal', 1490, 1610], ['meal', 2040, 1800], ['meal', 660, 2160], ['meal', 2840, 2420]],
  panto: [['costume', 1440, 1150], ['costume', 2490, 1170], ['demo', 3170, 1420], ['costume', 1130, 1980], ['costume', 2550, 1960], ['parcel', 1990, 2420]],
  'waiting-room': [['medical', 1510, 1190], ['medical', 2480, 1215], ['medical', 1130, 1920], ['medical', 2730, 2235], ['medical', 2030, 1720]],
  'tech-party': [['demo', 2530, 1100], ['demo', 1450, 1510], ['meal', 2550, 1630], ['demo', 3280, 1840], ['meal', 1860, 2370]],
  launderette: [['folding', 1500, 1200], ['folding', 2400, 1260], ['folding', 1950, 1570], ['folding', 1140, 2130], ['folding', 3270, 2250]],
  aquarium: [['reef', 1610, 1200, 1.18], ['reef', 2520, 1140, 1.26], ['exhibit', 930, 1600], ['reef', 2530, 1850], ['exhibit', 1550, 2080], ['reef', 3410, 2160]],
  wedding: [['meal', 1400, 1280], ['meal', 2490, 1180], ['meal', 1990, 1550], ['meal', 1370, 1810], ['meal', 2710, 1890], ['meal', 2290, 2460]],
  supermarket: [['stock', 1370, 1140, 1.15], ['stock', 2630, 1330], ['market', 3350, 1450], ['stock', 1610, 1700, 1.16], ['market', 2280, 1980], ['parcel', 750, 2200]],
  rail: [['luggage', 1400, 1110], ['luggage', 2520, 1130], ['luggage', 1030, 1660], ['luggage', 2070, 1560], ['luggage', 3120, 1860], ['meal', 1710, 2170]],
  gallery: [['exhibit', 1340, 1140], ['exhibit', 2410, 1150], ['exhibit', 1760, 1720], ['exhibit', 3170, 1900], ['meal', 980, 2210], ['exhibit', 2430, 2460]],
  gym: [['exercise', 1500, 1170], ['exercise', 2470, 1230], ['exercise', 1120, 1590], ['exercise', 1730, 1930], ['exercise', 3370, 1630], ['folding', 3210, 2290]],
  'car-boot': [['market', 1260, 1100], ['market', 2300, 1280], ['market', 2710, 1770], ['market', 1370, 1670], ['market', 880, 2130], ['market', 3250, 2250]],
  tattoo: [['ink', 1450, 1160], ['ink', 2550, 1130], ['ink', 1840, 1450], ['ink', 1430, 1900], ['ink', 2500, 1820], ['ink', 2920, 2240]],
  spaceport: [['service', 1460, 1220], ['service', 2640, 1240, 1.25], ['luggage', 1040, 1520], ['demo', 2550, 1920], ['service', 3440, 2210], ['luggage', 1040, 2220]],
  bedtime: [['play', 1590, 1140], ['play', 2240, 1170, 1.13], ['folding', 2730, 1570], ['meal', 1850, 1660], ['play', 1170, 1770], ['play', 2825, 1185, 0.59]],
  'driving-test': [['pit', 1510, 1160, 1.16], ['pit', 2570, 1350], ['pit', 3220, 1080], ['pit', 1710, 1910], ['pit', 2390, 2080], ['pit', 2710, 2420]],
  'tax-deadline': [['office', 1590, 1100], ['office', 2410, 1280], ['parcel', 1200, 1530], ['office', 2060, 1710], ['office', 2500, 2010], ['parcel', 805, 2040]],
  'moving-day': [['parcel', 1440, 1080], ['parcel', 2620, 1160], ['parcel', 1770, 1370], ['parcel', 1390, 1810], ['parcel', 2610, 2080], ['parcel', 3180, 2140]],
  'ferry-fiasco': [['dock', 1420, 1130], ['dock', 2520, 1220], ['luggage', 1100, 1800], ['dock', 1880, 1570], ['dock', 2710, 1750], ['luggage', 3050, 2250]],
};

export function activitiesFor(theme: string): ActivityArea[] {
  return (PLANS[theme] ?? []).map(([kind, x, y, scale = 1]) => ({ kind, x, y, scale }));
}
