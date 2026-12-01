# Search-and-find design study

This review compares the supplied book photographs, published samples, and the full maps and preview crops of the 25-level campaign. Alex Hunter’s series is titled *Where’s the Poo?* The supplied photographs also include spreads from its animal and dinosaur books and from *Where’s Spidey?* Artwork and exact hiding places from the references were used for analysis only.

## What the references do

| Reference | What the samples show | Application to the game |
| --- | --- | --- |
| *Where’s Wally?* | In the railway spread, the trains and platforms give a busy crowd clear directions and boundaries. At the beach, stripes occur on clothes, umbrellas, towels and huts. Wally’s identity remains readable at close range because his outfit is a combination of features. Separate accessory searches work at a smaller scale than the character hunt. [Walker Books](https://www.walker.co.uk/9781406305890/wheres-wally/) · [Railway illustration](https://crea.bunshun.jp/articles/-/38659) · [Activity pack](https://d3kr0g7umcubly.cloudfront.net/walker-books-uk/pdfs/activity-kit/9781406305890-kit-1.pdf) | Repeat one feature of the pigeon’s clue on credible scenery. Use different silhouettes, poses and actions at each station. Preserve the main route and the side activity. |
| Alex Hunter’s *Where’s the Poo?* | In the supplied aquarium and supermarket spreads, the tanks and store fixtures carry large areas of visual information. Smaller things belong to the surface and type of activity. The pool divides swimmers from waiting groups, and the racetrack puts cars, tyres and spectators in different bands. The small illustrated clue strip stays readable even when the setting changes. The dinosaur edition explicitly adds ten bonus finds per spread. [Dinosaur edition](https://www.hachettechildrens.co.uk/titles/alex-hunter/wheres-the-dinosaur-poo-search-and-find/9781408362334/) · [Animal edition](https://www.hachettechildrens.co.uk/titles/alex-hunter/wheres-the-animal-poo-a-search-and-find/9781408363003/) | Keep the portrait and the scene’s puzzle separate. Give foreground and background details different scales. Revisit the actual shelves and work surfaces when a venue feels empty. |
| *I Spy Treasure Hunt* | The miniature village and coastline use roads, buildings, vegetation and boats to divide a spread into searchable regions. A riddle sends readers across the whole composition, and targets can sit among very similar ordinary objects. The photographed sets establish real surface contact and depth. [Walter Wick’s book gallery](https://www.walterwick.com/walter-wick-i-spy) · [Studio production notes](https://www.walterwick.com/behind-the-scenes/i-spy) · [Scholastic interview](https://www.scholastic.com/parents/others/articles/photographer-walter-wick.html) | Turn large areas into plausible secondary scenes with a reason to stop. Use furniture, tools, stock and displayed objects to vary search texture without increasing the cast. |
| *Highlights Hidden Pictures* | In the lab sample, the foreground workbench and rear shelves organize a small group of people. Some target contours are incorporated into unrelated objects. A labelled key gives readers an exact shape to verify. [Highlights lab sample](https://parents.highlights.com/free-highlights-hidden-pictures-puzzle) · [Printable examples](https://www.highlights.com/sites/default/files/public/hl_srp_friendship_d3_hidden_pictures.pdf) | Borrow parts of the clue in ordinary props. Reward tapping visible ink. Keep a small touch allowance and a dependable zoom. |
| *Hidden Folks* | The digital scenes use room boundaries, paths and repetitive activities, with interactions and per-target hints. Its hints solve the additional digital problem of an audience searching through a moving viewport. [Developer’s screenshots and press kit](https://hiddenfolks.com/press) | Preserve the delayed radar for people who are stuck. Ordinary wrong taps can deliver jokes without disclosing distance to a target. |

Visual-search experiments independently identify target–distractor similarity and local backgrounds as factors in search difficulty. Effect sizes from lab displays should not be turned into estimated game completion times. [Concealment experiment](https://pubmed.ncbi.nlm.nih.gov/19933563/) · [Target and background similarity](https://pmc.ncbi.nlm.nih.gov/articles/PMC5523409/) · [Natural camouflage study](https://pmc.ncbi.nlm.nih.gov/articles/PMC4809499/)

## Campaign audit

The campaign already had coherent landmark-to-station layouts after the previous prop pass. Its scoring and target rendering still shortened the search. At a 390 px overview of a 4,096 px map, an old 44-world-pixel pigeon radius plus a 14-screen-pixel bonus produced a roughly 36 px tap diameter for artwork drawn about 7.4 px wide. A player could score on empty floor. Miss messages within 320 world pixels of the pigeon also acted as an early directional hint. Twenty levels offered only the same four total places to inspect on replay, and a fresh session used the same first assignment.

The new scoring follows the visible silhouette, with a maximum 9 world pixels of touch assistance at overview. The renderer samples the baked scenery once, so scene grading can respond to a shelf, dark carpet or pale floor. The unchanged FIND art continues to show the identifying features. The main bird uses a restrained 64 px world artwork width on standard maps, with slightly larger introductory and small-room profiles. Ordinary props echo cream, red, ochre or a rounded contour one feature at a time. Both routes and nearby areas receive context-appropriate details so birds in quieter areas still have believable scenery around them. Misses give no target-proximity hint.

Every venue now has a second set of plausible search areas, with one shared physical cover. Fresh sessions can start on either route. In a replay, the route changes and the mascot and bonus assignments rotate. Each picture still presents one correct specimen of each target.

The rendered map checks count the secondary scene stations and their nearby prop groups. These are counts of organized areas and clusters, so a stack of props counts as one group. Main landmarks, their decoration and the extra props around hiding places are outside this count.

| Venue | Stations / prop groups | Main route and detail at search scale | Difficulty emphasis |
| --- | ---: | --- | --- |
| Office | 3 / 6 | Desk islands to the town hall and break areas. Paper stacks, desktop cups and shelves break the silhouettes. | Larger introductory pigeon and a covered anchor. Pay attention to populated aisles as well as desk rows. |
| IKEA | 5 / 9 | Walk through the display rooms, warehouse racks and café. Trays and flat packs serve separate activities. | Introductory scale amid different backgrounds. Give the showroom and food scene their own searches. |
| Portaloo Festival | 4 / 12 | Stage, toilets and campsite each have a different crowd rhythm. Tents, bins and fabric supply the quiet places. | Spread routes around viewing lanes and props without making the mascot an extra flag. |
| Boarding Gate | 4 / 12 | Queue islands, benches and luggage organize the terminal. | Repeat labels and pale travel items. Give the seating and apron-side approaches comparable search value. |
| Black Friday | 4 / 16 | TV rows, shelves, return carts and queue approaches. | Use price tags and off-white labels as echoes around different retail surfaces. |
| Christmas Dinner | 5 / 18 | Table settings, sofa area and gifts. | Festive reds create false leads. Use an intermediate width with two route patterns. |
| Sunday Brunch | 6 / 23 | Bar queue and table groups connected by gaps for servers. | Cloth, menus and saucers carry repeated curves and pale marks. |
| Panto | 5 / 17 | Stage front, props and dressing stations divide the spread. | Let fabric and feather cues repeat among costumes. |
| A&E | 4 / 14 | Reception, observation bays and restricted equipment areas. | Keep admissions and waiting areas visually distinct. |
| Tech Conference | 5 / 17 | Demo stations, social tables and drinks service. | Screen and paper contrast changes across the route. |
| Launderette | 5 / 16 | Washer banks and quieter folding and basket stations. | Folded cloth gives nearby shapes similar to wings. |
| Aquarium | 4 / 15 | Look along displays and around the viewing rail. Detail inside the tanks gives a separate plane to inspect. | Breed and colour have to distinguish the birds from shallow-water shapes and displays. |
| Wedding | 5 / 16 | Table groups, bar and dance-floor edges. | Place settings, menus and ribbons share individual clue features. |
| Supermarket | 5 / 16 | Follow the stocked shelf tiers to carts and checkout. | Repeat packaging accents and use multiple approaches across the floor. |
| Rail | 6 / 16 | Train doors, ticket points and waiting zones establish the route. | Occupied platform patches contrast with clear lanes. Give both edges a search stop. |
| Modern Art Gallery | 6 / 21 | Plinth bays and supporting display tables create quieter panels. | Recognizable artworks act as landmarks. Small details support the hunt without filling the room with spectators. |
| Gym | 5 / 13 | Equipment and benches define distinct exercise areas. | Towels and kit give recognizable alternatives to the bird outline. |
| Car Boot Sale | 6 / 19 | Tables and stock groups attach to the parked cars. | Mix price-tag colour and varied shells of packing cloth with ground tonal differences. |
| Tattoo Convention | 6 / 18 | Booths, flash boards and tool stands. | Small differences around displays and tool carts reward inspection of individual work areas. |
| Orbital Departures | 5 / 17 | Shuttle, boarding fixtures, service lanes and luggage stations. | Use brighter instrument marks near search activity while preserving a readable large shuttle. |
| Bedtime | 4 / 11 | Toys, laundry and furniture create different domestic pockets. | The home remains quiet. Small clutter and varied surfaces carry the puzzle. |
| Driving Test | 5 / 17 | Practice bays, barriers, waiting point and access lanes. | Cone colours serve as familiar false leads, and the approach to each bay stays visible. |
| Tax Deadline | 5 / 17 | Paperwork desks, receipt groupings and help spaces. | Cream papers and repeated forms support attention at work surfaces. |
| Moving Day | 6 / 16 | Separate the van, carrying routes, packed cartons and household objects. | Distinguish the birds from labels and folded wraps. |
| Ferry Cancelled | 5 / 16 | Baggage areas, the quay and service strips have different rhythms. | Rotate between traveller details and shore equipment. |

The reference spreads still use more activity-specific poses and more variation along large surfaces. Portaloo Festival already changes rhythm between the stage, queue and campsite. Rail and Orbital Departures still have long open stretches on overview. Closing that illustration gap means giving those stretches more recognizable passenger and service activities while preserving the paths between them.

## Timing and acceptance

Production checks can verify reachability, silhouette visibility, first-view artwork size, placement variation, successful hits on visible ink and misses on empty floor. They can also count fixtures and inspect full maps and search-scale crops. These checks don’t measure how long a person takes to spot a target.

Run a blind timing pass with new players on phones and another screen size. Record active time to the pigeon, time to all four, misses, whether radar was used and which layout they saw. Review the median and the proportion of first runs under 60 seconds by venue. Start with a **90–150 second first-find target on onboarding maps** and **120–240 seconds on standard maps** with radar use recorded separately. Treat these as tuning goals. A sharp-eyed player can still finish sooner. Investigate layouts where quick finds cluster around one hiding area before changing size, visibility or the score par.

For new maps, audit the overall composition, the contrast and density of each area, walking and looking directions, prop ownership and supports, small stories that read without text, silhouette visibility, first-look and zoomed readability, accessibility of taps, clue accuracy, and blind timing. Treat the target as one part of the composition from the start.
