import { unproject } from '../engine/iso';

type Spot = readonly [number, number];
type Hunt = { alternates: readonly [Spot, Spot, Spot]; width?: number };

/**
 * A second search route around each venue. Each point belongs to a different
 * activity or edge of a fixture. The original covered spot is shared.
 */
const routes: Record<string, Hunt> = {
  office: { alternates: [[820, 1285], [2770, 1920], [3455, 1620]], width: 70 },
  ikea: { alternates: [[900, 2015], [1820, 1425], [3275, 2030]], width: 68 },
  festival: { alternates: [[1160, 1150], [2350, 1990], [3375, 1470]], width: 65 },
  airport: { alternates: [[890, 1175], [2690, 1640], [3690, 2130]], width: 65 },
  'black-friday': { alternates: [[1290, 1560], [2460, 1200], [3240, 2090]] },
  christmas: { alternates: [[980, 1460], [2100, 1560], [3340, 2190]], width: 65 },
  brunch: { alternates: [[990, 1410], [2140, 1530], [2990, 2090]] },
  panto: { alternates: [[1000, 1480], [2620, 1130], [3230, 2080]] },
  'waiting-room': { alternates: [[1080, 1500], [2170, 1300], [3270, 2230]] },
  'tech-party': { alternates: [[880, 1570], [2110, 1750], [3040, 1220]] },
  launderette: { alternates: [[925, 1500], [2090, 1245], [2865, 2210]] },
  aquarium: { alternates: [[1240, 1620], [2230, 1345], [3240, 1500]] },
  wedding: { alternates: [[1280, 1680], [2220, 1210], [3300, 2350]] },
  supermarket: { alternates: [[1090, 1800], [2200, 1220], [3160, 1560]] },
  rail: { alternates: [[950, 1575], [2105, 1290], [3080, 1970]] },
  gallery: { alternates: [[1190, 1520], [2240, 1145], [3350, 2110]] },
  gym: { alternates: [[1060, 1740], [2240, 1160], [2970, 2350]] },
  'car-boot': { alternates: [[947, 1530], [2010, 1790], [3170, 2060]] },
  tattoo: { alternates: [[1190, 1680], [2210, 1305], [3230, 1870]] },
  spaceport: { alternates: [[1130, 1520], [2430, 1150], [3180, 2220]] },
};

export function searchLayout(theme: string) {
  const route = routes[theme];
  return { alternateSpots: route?.alternates.map(([x,y]) => unproject(x,y)), width: route?.width };
}
