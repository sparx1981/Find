export type FixtureKind =
  | 'electronics' | 'checkout' | 'cafe' | 'bistro' | 'wardrobe' | 'stage'
  | 'triage' | 'beds' | 'keynote' | 'bar' | 'washers' | 'laundry'
  | 'tank' | 'jellyfish' | 'cake' | 'banquet' | 'groceries' | 'freezer'
  | 'train' | 'ticket' | 'art' | 'sculpture' | 'gym' | 'weights'
  | 'car' | 'trestle' | 'ink' | 'flash' | 'shuttle' | 'airlock'
  | 'bunk' | 'playroom' | 'sofa' | 'kitchen-island' | 'learner' | 'papers' | 'removal-van' | 'moving-crates' | 'barrier';

type Point = readonly [x: number, y: number];
type Site = readonly [kind: FixtureKind, x: number, y: number, caption: string, scale?: number];
type Joke = readonly [x: number, y: number, object: 'receipt' | 'box' | 'mug' | 'tie' | 'heart' | 'phone' | 'sock' | 'ring', punchline: string];
type Palette = readonly [floor: number, floorLight: number, wall: number, accent: number, complementary: number];

interface CampaignEntry {
  slot: number;
  key: string;
  name: string;
  blurb: string;
  smallCast?: true;
  preview: Point;
  mascot: readonly [name: string, direction: string];
  birds: readonly [string, string, string];
  roasts: readonly string[];
}

export interface CampaignVenue extends CampaignEntry {
  palette: Palette;
  open?: true;
  crowdIntensity?: number;
  /** Approximate screen positions for the four birds. */
  targets: readonly [Point, Point, Point, Point];
  alternateSpots?: readonly [Point, Point, Point];
  fixtures: readonly Site[];
  jokes: readonly [Joke, Joke, Joke];
}

export const VENUES: readonly CampaignVenue[] = [
  {
    slot: 5, key: 'black-friday', name: 'Black Friday Electronics Stampede',
    blurb: 'Grab the pigeon before somebody puts a sale sticker on him.',
    palette: [0x8b999f,0xc1c9c6,0xc5babb,0xa94448,0xe2ad4e],
    targets: [[3070,1630],[690,1545],[2105,2165],[1450,1045]], preview: [2170,1435],
    mascot: ['Price Check','He leans into the aisle with a flat, suspicious stare.'],
    birds: ['Refund Robin','Doorbuster Crow','Warranty Wren'],
    fixtures: [
      ['electronics',1790,1000,'DOORBUSTERS',1.35],['electronics',2760,1110,'DISPLAY MODELS'],
      ['checkout',950,1435,'RETURNS',1.18],['electronics',2110,1690,'TELEVISION WALL',1.12],
      ['checkout',3020,1850,'QUEUE STARTS HERE',1.18],['electronics',1390,2140,'CLEARANCE'],['flash',3440,1560,'LIMIT TWO'],
    ],
    jokes: [[1270,1230,'receipt','Was £499. Still £499.'],[2620,1515,'box','The box is half the price.'],[2430,2260,'heart','Matching TVs. Separate bedrooms.']],
    roasts: ['The sale ends the second you work out the discount.','That is the display model. It has seen things.','You grabbed a stranger’s trolley again.'],
  },
  {
    slot: 7, key: 'brunch', name: 'Sunday Brunch in Shoreditch',
    blurb: 'Four birds slipped in while everyone was photographing their eggs.',
    palette: [0xc6a17e,0xead1ad,0xa9b9ad,0x507974,0xba6871],
    targets: [[1280,1755],[3455,1740],[2800,1110],[2240,2400]], preview: [1680,1160],
    mascot: ['No Substitutions','Low, beak out, with his wing pulled in like a folded menu.'],
    birds: ['Flat-White Finch','Toast Inspector','Tip-Jar Jay'],
    fixtures: [
      ['cafe',1930,930,'ORDER AT THE BAR',1.45],['bistro',1120,1250,'TABLE SERVICE',1.2],
      ['bistro',2940,1350,'NO LAPTOPS',1.18],['bistro',1020,1880,'WALK-INS'],
      ['cafe',3025,2040,'COFFEE TO GO'],['bistro',2140,2250,'THE SUNNY TABLE',1.25],['bar',2410,1500,'THE BLOODY MARY BAR'],
    ],
    jokes: [[630,1560,'mug','Decaf. Tell nobody.'],[2600,1800,'receipt','One oat milk. One mortgage.'],[1660,2120,'heart','First date. Shared eggs. Separate bills.']],
    roasts: ['That costs extra. Everything costs extra.','Your eggs are getting cold while you do this.','No, the pigeon does not take bookings.'],
  },
  {
    slot: 8, key: 'panto', name: 'Panto Dress Rehearsal Backstage',
    blurb: 'The cast is losing the plot. The pigeon never had it.',
    palette: [0xa3838c,0xd1bdb2,0x787389,0x764951,0xc6a452],
    targets: [[2090,1245],[870,1785],[3380,1750],[2770,2340]], preview: [2040,1070],
    mascot: ['Behind You','He looks over his shoulder with the crest pushed up in alarm.'],
    birds: ['Cue-Sheet Chough','Dame’s Dove','Trapdoor Thrush'],
    fixtures: [
      ['stage',2100,870,'ACT TWO',1.65],['wardrobe',940,1270,'DRESSING ROOM',1.25],['wardrobe',2900,1190,'QUICK CHANGE'],
      ['flash',3100,1850,'QUIET PLEASE'],['stage',1600,1850,'PROP REHEARSAL'],['wardrobe',1175,2230,'COSTUMES BACK HERE'],
    ],
    jokes: [[1250,1630,'tie','The horse is filing for divorce.'],[2570,1580,'box','Emergency understudy. Some assembly.'],[2000,2200,'heart','The villain has two dressing-room keys.']],
    roasts: ['It’s behind you. They’ve been saying it all night.','Wrong wing. The other wing.','That was your cue.'],
  },
  {
    slot: 9, key: 'waiting-room', name: 'A&E Waiting Room on a Friday Night',
    blurb: 'The pigeon would like a second opinion about the wait.',
    palette: [0xb1bab8,0xd4dcd4,0xc3cfcc,0x4d777d,0xbd895a],
    targets: [[2780,1710],[1180,985],[720,1960],[2270,2385]], preview: [1910,1100],
    mascot: ['Still Waiting','He stands square, eyes half shut, pretending he has all night.'],
    birds: ['Triage Tern','Clipboard Crow','Waiting-Room Wagtail'],
    fixtures: [
      ['triage',2050,880,'RECEPTION',1.55],['beds',1100,1250,'BAYS 1–3',1.2],
      ['beds',2940,1330,'OBSERVATION',1.22],['ticket',950,1710,'TAKE A NUMBER'],
      ['triage',2370,1950,'DISCHARGE DESK'],['beds',3370,2070,'QUIET AREA'],['triage',1400,2290,'OUT OF HOURS'],
    ],
    jokes: [[1480,1630,'receipt','Three hours. One bar of battery.'],[3000,1650,'heart','Their first date took a turn.'],[1840,2190,'mug','World’s least helpful vending machine.']],
    roasts: ['Ask reception. Reception will ask you to sit down.','That’s number 34. You’re number 88.','No one has seen the charging cable since Tuesday.'],
  },
  {
    slot: 10, key: 'tech-party', name: 'Tech Conference Afterparty',
    blurb: 'Every demo is crashing. Find the birds before someone tries a reboot.',
    palette: [0x788693,0xb2b6b4,0x7c819a,0x516883,0xc584a5],
    targets: [[2600,1320],[1110,1750],[3400,1930],[1655,2165]], preview: [2110,1150],
    mascot: ['Hard Pass','One wing stops the pitch before it begins.'],
    birds: ['Pivot Pipit','Keynote Kestrel','Networking Nuthatch'],
    fixtures: [
      ['keynote',2110,940,'THE FUTURE IS NOW',1.55],['bar',1080,1350,'OPEN BAR',1.18],
      ['keynote',3050,1490,'DEMO PODS'],['electronics',1870,1630,'NAME BADGES'],['bar',3120,2260,'WATER STATION'],
      ['bistro',1320,2120,'QUIET NETWORKING'],['flash',2590,2040,'INVESTOR LOUNGE'],
    ],
    jokes: [[1550,1240,'phone','Added on LinkedIn. Date cancelled.'],[2340,1860,'mug','Unlimited drinks. Until 8:01.'],[3450,1645,'tie','The dress code was found in spam.']],
    roasts: ['The demo worked on his laptop.','That sticker is not a business model.','Please don’t say synergy again.'],
  },
  {
    slot: 11, key: 'launderette', name: 'Last Spin at the Launderette',
    blurb: 'Four birds are hiding in the wash. Check the pockets.',
    palette: [0x8ea4aa,0xc6d2ca,0xa5c2b9,0x577b83,0xc27e8c],
    targets: [[3140,1490],[700,1700],[2210,2335],[1430,1090]], preview: [1920,1190],
    mascot: ['Spin Cycle','Hunched, wings braced, with one eye measuring the next spin.'],
    birds: ['Missing-Sock Sparrow','Lint-Trap Linnet','Delicates Dove'],
    fixtures: [
      ['washers',1890,940,'HOT WASH',1.5],['washers',2940,1320,'TUMBLE DRYERS',1.15],
      ['laundry',1070,1330,'FOLDING TABLES'],['laundry',1510,1810,'LOST PROPERTY',1.2],
      ['washers',2850,2080,'OUT OF ORDER'],['laundry',800,2040,'BASKET RETURN'],['checkout',2100,2130,'CHANGE MACHINE'],
    ],
    jokes: [[1090,1680,'sock','Two socks went in. That’s all he knows.'],[2530,1640,'heart','Matching underwear. Different owners.'],[2050,1860,'receipt','Wash. Rinse. Regret.']],
    roasts: ['You’ve found someone’s cheque stub from 2003.','No, the other identical metal door.','Check the inside of the duvet cover.'],
  },
  {
    slot: 12, key: 'aquarium', name: 'Feeding Time at the Aquarium',
    blurb: 'The fish are accounted for. The four dry birds aren’t.',
    palette: [0x6e9b9e,0xabcbca,0x588c9a,0x398892,0xd7ab61],
    targets: [[1720,1630],[3280,1920],[930,1220],[2570,2275]], preview: [1930,1150],
    mascot: ['Dry Side Only','He stretches his neck toward the glass and keeps his feet planted.'],
    birds: ['Kelp Curlew','Bubble-Count Bittern','Glass-Tapping Gannet'],
    fixtures: [
      ['tank',2040,980,'THE REEF',1.75],['jellyfish',1120,1450,'JELLY DRIFT',1.3],
      ['tank',3030,1580,'RAY LAGOON',1.15],['jellyfish',1980,1890,'THE DEEP'],['jellyfish',700,1870,'TIDE POOL'],
      ['ticket',2900,2170,'ADMISSIONS'],['tank',1280,2240,'KELP FOREST'],
    ],
    jokes: [[1430,1270,'phone','No flash. That includes your ex.'],[2460,1510,'receipt','The shark has a better dental plan.'],[2110,2210,'heart','They met on Plenty of Fish.']],
    roasts: ['Still a fish. We checked.','The mural is doing a tremendous impression of water.','Please stop pointing at the guide.'],
  },
  {
    slot: 13, key: 'wedding', name: 'Wedding Reception at Table Nine',
    blurb: 'The table plan is a lie. Find the birds before the speeches.',
    palette: [0xc5aa91,0xe4ccb3,0xc2b9a8,0x785a78,0xa86775],
    targets: [[3000,2070],[1510,1070],[3200,1460],[1030,2150]], preview: [2020,1135],
    mascot: ['Seating Objection','He cranes around the table plan and positively refuses to smile.'],
    birds: ['Best-Man Blackbird','Cake-Cutting Cuckoo','Bouquet Bunting'],
    fixtures: [
      ['cake',1990,985,'THE WEDDING CAKE',1.35],['banquet',1025,1320,'TABLES 1–4',1.2],
      ['banquet',2970,1310,'TABLES 5–8',1.17],['stage',2330,1710,'DANCE FLOOR',1.15],
      ['bar',1060,1940,'CASH BAR'],['banquet',3090,2210,'TABLE NINE',1.35],['banquet',1650,2300,'THE IN-LAWS'],
    ],
    jokes: [[1550,1520,'ring','It was in the best man’s other trousers.'],[2660,1460,'heart','They’ve both caught the bouquet.'],[2450,2210,'tie','Speech notes: do not mention Ibiza.']],
    roasts: ['Table Nine was added after the invitations went out.','That is a very expensive napkin.','Someone just requested the first dance twice.'],
  },
  {
    slot: 14, key: 'supermarket', name: 'Midnight Supermarket Sweep',
    blurb: 'The reduced stickers are out. So are the birds.',
    palette: [0xacb1a1,0xd4d2b8,0xcbc8a1,0x87864c,0xb1645e],
    targets: [[1550,1970],[2920,1435],[1010,1190],[3340,2260]], preview: [2100,1475],
    mascot: ['Unexpected Item','He plants a foot on the scale and waits for the alarm.'],
    birds: ['Reduced-Price Robin','Freezer Frigatebird','Bagging-Area Bluetit'],
    fixtures: [
      ['groceries',2000,990,'WORLD FOODS',1.3],['groceries',1150,1450,'FRESH PRODUCE',1.2],
      ['freezer',2890,1180,'FREEZER AISLE',1.25],['groceries',2270,1630,'AISLE SIX'],
      ['checkout',1190,2060,'SELF CHECKOUT',1.25],['freezer',3100,1880,'REDUCED'],['groceries',2660,2260,'NIGHT STOCK'],
    ],
    jokes: [[1680,1430,'receipt','Unexpected item: his dignity.'],[1820,2320,'mug','One meal deal. Fourth date.'],[3380,1700,'heart','They met at the reduced chiller.']],
    roasts: ['Unexpected item in the bagging area. Again.','That was reduced for a reason.','The staff member is allegedly on the way.'],
  },
  {
    slot: 15, key: 'rail', name: 'Platform Change, Again',
    blurb: 'The pigeon has already changed platforms twice.',
    palette: [0x8b959a,0xbfc2b7,0x7e969d,0x456879,0xd0a060], open: true,
    targets: [[2450,1720],[1160,1150],[3430,1610],[1900,2310]], preview: [1880,1140],
    mascot: ['Wrong Platform','He twists back, lifting a wing at the latest platform announcement.'],
    birds: ['Platform Plover','Railcard Redpoll','Signalman’s Swift'],
    fixtures: [
      ['train',1830,935,'PLATFORM TWO',1.55],['train',3020,1255,'DO NOT BOARD',1.3],['ticket',900,1410,'TICKETS',1.25],
      ['cafe',2490,1950,'TAKEAWAY COFFEE'],['ticket',3410,2110,'WAY OUT'],['triage',1250,2190,'INFORMATION'],
    ],
    jokes: [[1410,1600,'receipt','Refund form for the refund form.'],[2790,1470,'phone','On my way. Still in bed.'],[755,1810,'mug','£4.80. No lid. Fought for this seat.']],
    roasts: ['This is a replacement bus’s replacement bus.','The sign says platform three. It is lying.','Your railcard has expired during the delay.'],
  },
  {
    slot: 16, key: 'gallery', name: 'Private View at the Modern Art Gallery',
    blurb: 'One pigeon, three guest birds, and several things nobody can explain.',
    palette: [0xc0b8a6,0xe4dfca,0xa4b6ae,0x566e76,0xb47685],
    targets: [[2720,1865],[1010,1690],[3290,1370],[1820,2390]], preview: [1840,1170],
    mascot: ['Conceptual Disapproval','He peers through lowered lids at a plinth and pulls back his head.'],
    birds: ['Curator’s Corvid','Plinth Pipit','Minimalist Munia'],
    fixtures: [
      ['art',1880,920,'PRIVATE VIEW',1.48],['sculpture',1060,1320,'PLEASE DO NOT TOUCH',1.5],
      ['art',3050,1260,'ROOM TWO',1.26],['sculpture',2550,1735,'UNTITLED NO. 9',1.22],['art',1280,2020,'MULTIMEDIA'],
      ['sculpture',3240,2220,'GIFT SHOP EXIT'],['bar',2220,2150,'ONE GLASS EACH'],
    ],
    jokes: [[1610,1500,'box','This is the packaging, apparently.'],[3030,1665,'heart','They’re arguing about negative space.'],[2145,1950,'mug','The stain is part of the work.']],
    roasts: ['If you step back, it looks exactly the same.','That rope is here for a reason.','The artist would like you to stop tapping.'],
  },
  {
    slot: 17, key: 'gym', name: 'January at the Gym',
    blurb: 'Four birds. Three cancelled memberships. One suspicious towel.',
    palette: [0x8f9698,0xc5c4b6,0xb0b3bd,0x507777,0xc78362],
    targets: [[3230,1925],[910,1400],[2070,1110],[1710,2270]], preview: [2100,1210],
    mascot: ['Last Rep','He braces with his scarf tucked in and one wing refusing the next rep.'],
    birds: ['Dumbbell Dipper','Spin-Class Siskin','Towel-Rack Tit'],
    fixtures: [
      ['gym',2070,960,'CARDIO',1.44],['weights',1030,1280,'FREE WEIGHTS',1.35],['gym',3020,1390,'SPIN ROOM',1.12],
      ['weights',2250,1650,'RE-RACK YOUR WEIGHTS'],['laundry',1180,1870,'TOWEL STATION'],
      ['triage',2780,2150,'MEMBERSHIP'],['weights',735,2160,'STRETCHING'],
    ],
    jokes: [[1580,1460,'phone','Ten reps. Twelve selfie attempts.'],[2790,1730,'receipt','Eight forms to cancel. Zero to join.'],[2060,2120,'heart','She just wants her spotter back.']],
    roasts: ['That’s the wipe dispenser. You should probably use it.','Day one of the twelve-week challenge. Again.','No bird has ever asked to be spotted.'],
  },
  {
    slot: 18, key: 'car-boot', name: 'Car Boot Sale in the Rain',
    blurb: 'The pigeon says it’s worth a fiver. Cash only.',
    palette: [0x929474,0xc2b99a,0x96a9a1,0x8a6254,0xc48d52], open: true,
    targets: [[1280,2120],[620,1470],[3160,1655],[2340,1095]], preview: [1990,1190],
    mascot: ['Cash Only','He angles his beak down as if weighing a very poor offer.'],
    birds: ['Haggler Harrier','Teapot Tit','Loose-Change Lapwing'],
    fixtures: [
      ['car',1780,970,'EARLY BIRDS',1.35],['car',2930,1350,'CASH ONLY',1.15],['trestle',1110,1390,'EVERYTHING £2',1.3],
      ['trestle',3370,1840,'UNTESTED'],['car',1130,1880,'BOOTS OPEN'],['trestle',2320,1940,'CROCKERY',1.25],['trestle',1990,2315,'MAKE AN OFFER'],
    ],
    jokes: [[1680,1480,'box','Brand new. It’s only missing the lid.'],[2600,1590,'ring','From the wedding that didn’t happen.'],[2710,2235,'mug','World’s Best Dad. £1.']],
    roasts: ['The rain damage is considered patina.','No change. Only an old Danish coin.','That kettle has never seen a plug.'],
  },
  {
    slot: 19, key: 'tattoo', name: 'Tattoo Convention Regrets',
    blurb: 'The ink is permanent. The pigeons are harder to pin down.',
    palette: [0x968a90,0xc8b5ae,0xa6a6a2,0x5b586c,0xb87572],
    targets: [[2110,2160],[1080,1120],[2820,1560],[3300,2140]], preview: [1940,1050],
    mascot: ['No Regerts','He reads the stencil sideways, drawing one wing back.'],
    birds: ['Stencil Sparrow','Flash-Sheet Falcon','Needle-Nose Nuthatch'],
    fixtures: [
      ['flash',1970,900,'FLASH WALL',1.55],['ink',1080,1410,'BOOTH SEVEN',1.28],['ink',3000,1270,'FINE LINE',1.3],
      ['flash',2050,1670,'STENCIL CHECK'],['ink',1330,2290,'WALK-INS'],['stage',3030,1920,'BEST IN SHOW',1.05],['checkout',2530,2260,'AFTERCARE'],
    ],
    jokes: [[1550,1550,'heart','Get the name spelled right this time.'],[2340,1250,'receipt','Free touch-up. Tempting cover-up.'],[2680,2020,'phone','Mum has left the group chat.']],
    roasts: ['That’s the tracing paper.','Please read the letters from left to right.','Someone asked for a discreet full sleeve.'],
  },

];

export const orbitalEntry: CampaignEntry = {
  slot: 20, key: 'spaceport', name: 'Orbital Departures',
  blurb: 'The last shuttle is boarding. The pigeon has opinions.',
  mascot: ['Ground Control','He banks forward with his scarf streaming and a last, unimpressed glance.'],
  birds: ['Orbit Oriole','Docking-Arm Dove','Moon-Rock Macaw'],
  roasts: ['That is an actual satellite. Leave it be.','Please stow all grudges beneath the seat.','The moon’s in a different terminal.'],
  preview: [2048, 1200],
};

export const bedtimeEntry: CampaignEntry = {
  slot: 21, key: 'bedtime', name: 'Bedtime Negotiations',
  blurb: 'Three children want water. One pigeon wants everyone to go away.',
  smallCast: true,
  mascot: ['One More Story','His shoulders sag and a tiny nightcap droops behind a deeply unimpressed stare.'],
  birds: ['Duvet Dove','Night-Light Nuthatch','Snack-Cup Sparrow'],
  roasts: ['Somebody needs water again.','The dinosaur is also refusing to go to bed.','That sound was the clean laundry hitting the floor.'],
  preview: [1610, 1050],
};

export const drivingEntry: CampaignEntry = {
  slot: 22, key: 'driving-test', name: 'Driving Test Centre',
  blurb: 'The pigeon has already failed you on observation.',
  mascot: ['Mirror Signal Sulk','He cranes one eye backwards as though checking a blind spot.'],
  birds: ['Mirror Magpie','Parallel-Park Pipit','Examiner’s Egret'],
  roasts: ['Have you considered the bus?','That cone was already nervous.','Slow down. There’s a clipboard.'],
  preview: [2070, 1370],
};

export const taxDeadlineEntry: CampaignEntry = {
  slot: 23, key: 'tax-deadline', name: 'Tax Deadline at 11:59',
  blurb: 'The site has crashed. The queue is growing. It’s still one minute to midnight.',
  preview: [2048,1251],
  mascot: ['Deduct This','His wing lifts one curled receipt with a look of contempt.'],
  birds: ['Receipt Rook','Audit Auk','Late-Filing Linnet'],
  roasts: ['That’s a receipt for a receipt.','Somebody has deducted a vape as a chimney.','The printer is also self-employed.'],
};

export const movingDayEntry: CampaignEntry = {
  slot: 24, key: 'moving-day', name: 'Moving Day, Third Floor',
  blurb: 'The lift is out. The pigeon has chosen to be completely unhelpful.',
  preview: [2048,1340],
  mascot: ['Pivot, Apparently','He braces one wing against the floor and refuses to lift his end.'],
  birds: ['Bubble-Wrap Bunting','Van-Door Vireo','Deposit Dove'],
  roasts: ['Everything is labelled MISC.','That box has your kettle. Allegedly.','You couldn’t pay the pigeon to hold the door.'],
};

export const ferryEntry: CampaignEntry = {
  slot: 25, key: 'ferry-fiasco', name: 'Ferry Cancelled Again',
  blurb: 'Everyone packed for the crossing. The pigeon packed a grudge.',
  preview: [2048,1312],
  mascot: ['Sea Change','He hunkers into a headwind with one eye open and his red scarf whipping behind.'],
  birds: ['Stowaway Storm-Petrel','Refund Razorbill','Crossing Cormorant'],
  roasts: ['It was “five minutes” in the other queue too.','The wind has put in a formal complaint.','That’s a bird with a better travel plan.'],
};

/** Levels 26 to 35. */
export const NIGHTS_OUT: readonly CampaignEntry[] = [
  {
    slot: 26, key: 'pub-quiz', name: 'Pub Quiz Night',
    blurb: 'Phones away, please. The pigeon already knows question nine.',
    preview: [2048, 1360],
    mascot: ['Final Answer', 'He leans in with one wing cupped round his beak, whispering the wrong answer.'],
    birds: ['Quizmaster Tawny', 'Last Orders Woodpecker', 'Phone-a-Friend Partridge'],
    roasts: ['Wrong. And you’ve doubled your joker on it.', 'That table has been googling since round one.', 'We’ll accept “capital of France”. We won’t accept that.', 'Points deducted for arguing with the quizmaster.', 'That’s Gary. He’s on his ninth pint and his first correct answer.'],
  },
  {
    slot: 27, key: 'hen-do', name: 'Hen Do on the Pier',
    blurb: 'Twelve bridesmaids, one inflatable cucumber and a bird with standards.',
    preview: [2080, 1300],
    mascot: ['Bride’s Maid of Dishonour', 'He braces against the sea breeze, scarf flapping, wings folded in disgust.'],
    birds: ['Boa Gull', 'Chip-Thief Turnstone', 'Jilted Oystercatcher'],
    roasts: ['That’s the maid of honour. She has a spreadsheet and a temper.', 'Wrong bird. Right amount of feather boa.', 'You’ve tapped the bride. She’s had eleven cocktails. She’ll kiss you.', 'That cucumber is inflatable, and it’s taken.', 'What happens on the pier gets posted by breakfast.'],
  },
  {
    slot: 28, key: 'kebab', name: 'Kebab Shop at 3am',
    blurb: 'Everybody wants chilli sauce. Nobody wants to go home alone.',
    preview: [1900, 1330],
    mascot: ['Extra Chilli', 'He hunches low with his beak open, guarding a chip nobody offered him.'],
    birds: ['Doner Kite', 'Chilli Quail', 'Takeaway Heron'],
    roasts: ['That’s a large doner. You’re thinking with your stomach.', 'Salad? On that? Who hurt you?', 'That one is asleep standing up. Leave them be.', 'You’ve just prodded a man holding a traffic cone.', 'No chips for you until you find the pigeon.'],
  },
  {
    slot: 29, key: 'speed-dating', name: 'Speed Dating Disaster',
    blurb: 'Three minutes to find love. The pigeon would rather be plucked.',
    preview: [2048, 1330],
    mascot: ['Not My Type', 'He has turned his back and is peering over one shoulder, unimpressed.'],
    birds: ['Playing-Hard-to-Get Lovebird', 'Desperate Mandarin', 'Time’s-Up Swan'],
    roasts: ['It’s not you. Actually, it is you.', 'That one brought a photo of his mum. Keep walking.', 'No spark. No pigeon. No second date.', 'They’ve written “no” on the card in capital letters.', 'She said she was going to the loo forty minutes ago.'],
  },
  {
    slot: 30, key: 'club-toilets', name: 'Nightclub Toilets',
    blurb: 'Best friends for ever, for the next six minutes.',
    preview: [2048, 1300],
    mascot: ['Cubicle Four', 'He strains with eyes screwed half shut and both feet planted.'],
    birds: ['Mascara Gallinule', 'Not-Tonight Crow', 'Loo-Roll Cockatiel'],
    roasts: ['That cubicle is occupied. By three people.', 'She’s crying about Darren. We’re all crying about Darren.', 'You touched the floor. You live here now.', 'That is not water.', 'No pigeon. Plenty of regret, though.'],
  },
  {
    slot: 31, key: 'karaoke', name: 'Karaoke Night',
    blurb: 'He came for a quiet drink and got the long version.',
    preview: [2048, 1300],
    mascot: ['Encore, My Arse', 'He throws his head back and belts out a note only dogs deserve.'],
    birds: ['Warm-Up Nightingale', 'Power-Ballad Cockatoo', 'Make-It-Stop Nightjar'],
    roasts: ['That was flat. So was your tap.', 'You missed the key change and the pigeon.', 'Step away from the tambourine.', 'Nobody asked for the duet version.', 'That’s Linda. This is her fifth song. We’ve called someone.'],
  },
  {
    slot: 32, key: 'casino', name: 'Casino on Payday',
    blurb: 'Everything on red. The scarf, not the table.',
    preview: [2048, 1300],
    mascot: ['Poker Face', 'He sits dead still with eyes narrowed and one wing covering his cards.'],
    birds: ['High-Roller Pheasant', 'Dealer Barn Owl', 'Broke Ostrich'],
    roasts: ['The house wins again. The house is delighted you came.', 'You bet the rent on that tap, didn’t you?', 'That slot machine has eaten better people than you.', 'He’s not winning. He’s just stopped blinking.', 'You’d lose a coin toss with a two-headed coin.'],
  },
  {
    slot: 33, key: 'halloween', name: 'Halloween House Party',
    blurb: 'Twelve witches, four mummies and one bird who refused to dress up.',
    preview: [2048, 1300],
    mascot: ['Boo, Arseholes', 'He rears up with both wings spread like the world’s worst ghost.'],
    birds: ['Wicked Raven', 'Unwrapped Vulture', 'Pumpkin Budgie'],
    roasts: ['That’s not a costume. That’s Trevor.', 'Trick. Definitely not treat.', 'The mummy is unravelling, and frankly so are you.', 'You’ve poked a ghost. He’s only got pants on under that sheet.', 'Something’s bobbing in there, and it isn’t an apple.'],
  },
  {
    slot: 34, key: 'bingo', name: 'Bingo Hall Riot',
    blurb: 'Someone shouted “house” by mistake. The nans have risen.',
    preview: [2048, 1300],
    mascot: ['Two Fat Pigeons', 'He puffs himself up as wide as he goes, daring anyone to call his number.'],
    birds: ['Dabber Hen', 'Full-House Duck', 'False-Call Turkey'],
    roasts: ['False call. The nans are looking at you.', 'Legs eleven, eyes nil.', 'Put the dabber down and nobody gets hurt.', 'She’s 84 and she’ll have you.', 'Unlucky for some. Mostly you.'],
  },
  {
    slot: 35, key: 'walk-of-shame', name: 'Walk of Shame, Sunday 8am',
    blurb: 'Last night’s clothes, this morning’s judgement.',
    preview: [2048, 1300],
    mascot: ['Never Again', 'He slumps sideways with half-shut eyes and his scarf on backwards.'],
    birds: ['Hungover Skylark', 'One-Heel Flamingo', 'Tutting Dove'],
    roasts: ['That’s a jogger. Nobody likes a jogger at this hour.', 'Wrong. And you’ve still got a stamp on your hand.', 'The vicar saw that.', 'Those aren’t your trousers, and that’s not a pigeon.', 'You need water, toast and better judgement.'],
  },
];
