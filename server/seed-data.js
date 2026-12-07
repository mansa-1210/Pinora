// Sample content for Pinora. Fictional creators; descriptions/categories are illustrative.
// Images: CC-licensed photos fetched once from Openverse (https://openverse.org) into public/seed/.
// NOT Pinterest content. Attribution recorded per image in seed attribution file.

export const SEED_CREATORS = [
  { key: 'lena', displayName: 'Lena Varga', email: 'lena@pinora.local', bio: 'Interior stylist. Warm, lived-in spaces.' },
  { key: 'marcus', displayName: 'Marcus Aiden', email: 'marcus@pinora.local', bio: 'Architect. Light, form, context.' },
  { key: 'sofia', displayName: 'Sofia Reyes', email: 'sofia@pinora.local', bio: 'Fashion + textiles. Slow wardrobe.' },
  { key: 'daniel', displayName: 'Daniel Okafor', email: 'daniel@pinora.local', bio: 'Home cook. Simple, seasonal food.' },
  { key: 'mia', displayName: 'Mia Chen', email: 'mia@pinora.local', bio: 'Travel photographer. Quiet places.' },
  { key: 'theo', displayName: 'Theo Keller', email: 'theo@pinora.local', bio: 'Illustrator. Colour + line.' },
  { key: 'nora', displayName: 'Nora Hughes', email: 'nora@pinora.local', bio: 'Photographer. Natural light.' },
  { key: 'ravi', displayName: 'Ravi Patel', email: 'ravi@pinora.local', bio: 'Maker. Wood, craft, repair.' },
  { key: 'elena', displayName: 'Elena Brooks', email: 'elena@pinora.local', bio: 'Nature + landscape.' },
  { key: 'julian', displayName: 'Julian Cross', email: 'julian@pinora.local', bio: 'Calm workspace design.' },
];

// picSeed = string used for image lookup; image saved as public/seed/<id>.jpg
export const SEED_PINS = [
  // Interior design
  { id: 'int-1', creator: 'lena', picQuery: 'cozy living room interior', title: 'Soft corner with good light', description: 'A lived-in reading nook built around a sash window. Linen, oak, one oversized chair.', category: 'Interior design', tags: ['living room','linen','reading nook','warm light'], objects: ['chair','window','bookshelf','cushion'], colors: ['cream','oak','sage','grey'], style: 'warm minimal', board: 'Living room ideas' },
  { id: 'int-2', creator: 'lena', picQuery: 'kitchen interior design', title: 'Quiet kitchen, open shelving', description: 'Pale walls, hand-thrown ceramics, a little herb wall by the sink.', category: 'Interior design', tags: ['kitchen','ceramics','open shelving'], objects: ['sink','shelf','ceramic','herbs'], colors: ['white','terracotta','green'], style: 'scandinavian', board: 'Kitchen inspiration' },
  { id: 'int-3', creator: 'lena', picQuery: 'bedroom interior design', title: 'Calm bedroom, no clutter', description: 'Low platform bed, lime-washed walls, one floor lamp. Sleep first.', category: 'Interior design', tags: ['bedroom','rest','minimal'], objects: ['bed','lamp','nightstand'], colors: ['limewash','white','wood'], style: 'japandi', board: 'Bedroom reset' },
  // Architecture
  { id: 'arc-1', creator: 'marcus', picQuery: 'modern architecture building', title: 'Concrete frame, open plan', description: 'A small museum that gets out of the way. Repetitive grid, deep shadow.', category: 'Architecture', tags: ['concrete','grid','museum','modern'], objects: ['wall','window','stair','beam'], colors: ['grey','white','shadow'], style: 'brutalist', board: 'Architecture' },
  { id: 'arc-2', creator: 'marcus', picQuery: 'house exterior architecture', title: 'House folded into a hill', description: 'Roof as landscape. Long rooflines, small openings, one material throughout.', category: 'Architecture', tags: ['house','roof','landscape','cabin'], objects: ['roof','door','window','timber'], colors: ['charcoal','timber','grey'], style: 'contemporary', board: 'Houses' },
  { id: 'arc-3', creator: 'marcus', picQuery: 'staircase architecture interior', title: 'Stair as sculpture', description: 'Floating treads, no risers. Light passes underneath.', category: 'Architecture', tags: ['stair','detail','light'], objects: ['stair','railing','floor'], colors: ['white','steel','shadow'], style: 'minimal', board: 'Details' },
  // Fashion
  { id: 'fas-1', creator: 'sofia', picQuery: 'fashion portrait style', title: 'Soft tailoring, off-shoulder', description: 'Relaxed structure. One accent colour, nothing shiny.', category: 'Fashion', tags: ['tailoring','portrait','style'], objects: ['coat','scarf','person'], colors: ['camel','cream','rose'], style: 'editorial', board: 'Wardrobe' },
  { id: 'fas-2', creator: 'sofia', picQuery: 'texture fabric clothing', title: 'Texture study: knit + wool', description: 'Close look at weave, drape, and how light sits on soft fibre.', category: 'Fashion', tags: ['texture','knit','wool','fabric'], objects: ['knit','wool','fabric'], colors: ['oat','charcoal','rust'], style: 'still life', board: 'Textures' },
  { id: 'fas-3', creator: 'sofia', picQuery: 'street style fashion', title: 'Street, considered', description: 'Everyday pieces, worn well. No logos, no fuss.', category: 'Fashion', tags: ['street style','denim','layering'], objects: ['denim','jacket','shoes'], colors: ['indigo','white','black'], style: 'candid', board: 'Wardrobe' },
  // Food & recipes
  { id: 'foo-1', creator: 'daniel', picQuery: 'fresh salad food', title: 'Salad that holds up', description: 'Grain, roasted veg, lemon, salt. Dressing on the side.', category: 'Food & recipes', tags: ['salad','vegetarian','grain','lemon'], objects: ['salad','lemon','grain','vegetable'], colors: ['green','ochre','white'], style: 'bright', board: 'Weeknight dinners' },
  { id: 'foo-2', creator: 'daniel', picQuery: 'bread baking food', title: 'Sourdough, scored', description: 'Crusty, open crumb. Baked at the end of a quiet morning.', category: 'Food & recipes', tags: ['bread','sourdough','baking'], objects: ['bread','score','crust'], colors: ['amber','gold','brown'], style: 'rustic', board: 'Baking' },
  { id: 'foo-3', creator: 'daniel', picQuery: 'breakfast food table', title: 'Slow breakfast', description: 'Fruit, toast, coffee. No rush.', category: 'Food & recipes', tags: ['breakfast','coffee','fruit'], objects: ['toast','fruit','coffee'], colors: ['cream','red','brown'], style: 'lifestyle', board: 'Weeknight dinners' },
  // Travel
  { id: 'tra-1', creator: 'mia', picQuery: 'travel landscape mountains', title: 'Road with no traffic', description: 'Gravel road, open sky, distant ridge. Somewhere quiet.', category: 'Travel', tags: ['road','landscape','quiet','drive'], objects: ['road','mountain','sky'], colors: ['blue','grey','green'], style: 'cinematic', board: 'On the road' },
  { id: 'tra-2', creator: 'mia', picQuery: 'city street travel', title: 'Morning in the old town', description: 'Cobbles, shutters, soft morning light on a quiet square.', category: 'Travel', tags: ['city','old town','morning'], objects: ['street','shop','door'], colors: ['ochre','blue','cream'], style: 'documentary', board: 'City escapes' },
  { id: 'tra-3', creator: 'mia', picQuery: 'coast sea travel', title: 'Coast, early light', description: 'Rocks, sea, a thin line of foam. Wind off the water.', category: 'Travel', tags: ['coast','sea','morning'], objects: ['rock','sea','shore'], colors: ['teal','grey','white'], style: 'natural', board: 'Coast' },
  // Art & illustration
  { id: 'art-1', creator: 'theo', picQuery: 'abstract illustration art', title: 'Colour field', description: 'Flat shapes, no outline. One accent against a quiet field.', category: 'Art & illustration', tags: ['abstract','colour','flat'], objects: ['shape','field'], colors: ['cobalt','peach','cream'], style: 'flat illustration', board: 'Illustration' },
  { id: 'art-2', creator: 'theo', picQuery: 'line art drawing', title: 'Continuous line', description: 'A single line that never lifts. Sketchbook study.', category: 'Art & illustration', tags: ['line','drawing','sketch'], objects: ['line','figure'], colors: ['ink','paper'], style: 'ink', board: 'Sketches' },
  { id: 'art-3', creator: 'theo', picQuery: 'watercolor painting art', title: 'Watercolour wash', description: 'Soft edges, paper showing through. Gentle, not fussy.', category: 'Art & illustration', tags: ['watercolor','painting','soft'], objects: ['wash','paper'], colors: ['rose','sage','cream'], style: 'watercolour', board: 'Illustration' },
  // Photography
  { id: 'pho-1', creator: 'nora', picQuery: 'portrait photography', title: 'Quiet portrait', description: 'Natural light from a window. Nothing styled.', category: 'Photography', tags: ['portrait','natural light','film'], objects: ['face','window','shadow'], colors: ['skin','white','grey'], style: 'fine art', board: 'Portraits' },
  { id: 'pho-2', creator: 'nora', picQuery: 'street photography black white', title: 'Black and white street', description: 'Grain, contrast, a moment passing.', category: 'Photography', tags: ['street','monochrome','grain'], objects: ['figure','shadow','building'], colors: ['black','white','grey'], style: 'monochrome', board: 'Street' },
  { id: 'pho-3', creator: 'nora', picQuery: 'nature macro photography', title: 'Close, very close', description: 'Macro on a leaf. Veins, dust, morning dew.', category: 'Photography', tags: ['macro','nature','detail'], objects: ['leaf','vein','dew'], colors: ['green','gold','shadow'], style: 'macro', board: 'Details' },
  // DIY & crafts
  { id: 'diy-1', creator: 'ravi', picQuery: 'woodworking craft', title: 'Hand-cut joint', description: 'Dovetail by hand. No glue needed on this one.', category: 'DIY & crafts', tags: ['woodworking','joint','handmade'], objects: ['wood','joint','tool'], colors: ['walnut','oak'], style: 'workshop', board: 'Workshop' },
  { id: 'diy-2', creator: 'ravi', picQuery: 'knitting craft', title: 'Knitted in one colour', description: 'Slow stitches, plain yarn. A thing to keep your hands busy.', category: 'DIY & crafts', tags: ['knitting','craft','textile'], objects: ['yarn','needle','knit'], colors: ['oat','cream'], style: 'handmade', board: 'Crafts' },
  { id: 'diy-3', creator: 'ravi', picQuery: 'pottery craft', title: 'Wheel-thrown bowl', description: 'Stoneware, open foot, raw edge. Glaze pooled inside.', category: 'DIY & crafts', tags: ['pottery','ceramic','wheel'], objects: ['bowl','wheel','glaze'], colors: ['clay','ochre','cream'], style: 'ceramic', board: 'Crafts' },
  // Nature
  { id: 'nat-1', creator: 'elena', picQuery: 'forest nature', title: 'Forest floor', description: 'Moss, fern, dappled light. Quiet and green.', category: 'Nature', tags: ['forest','moss','green'], objects: ['tree','fern','moss'], colors: ['green','brown','shadow'], style: 'natural', board: 'Forests' },
  { id: 'nat-2', creator: 'elena', picQuery: 'flower nature', title: 'One flower', description: 'A single bloom against plain background.', category: 'Nature', tags: ['flower','bloom','macro'], objects: ['flower','petal','stem'], colors: ['white','green','gold'], style: 'natural', board: 'Flowers' },
  { id: 'nat-3', creator: 'elena', picQuery: 'mountain lake nature', title: 'Still water', description: 'Lake mirroring rock and sky. Nothing moving.', category: 'Nature', tags: ['lake','reflection','mountain'], objects: ['water','mountain','sky'], colors: ['blue','grey','green'], style: 'serene', board: 'Water' },
  // Technology & workspace
  { id: 'tec-1', creator: 'julian', picQuery: 'home office workspace', title: 'A desk that stays clear', description: 'Laptop, notebook, one lamp, a plant. Cables hidden.', category: 'Technology & workspace', tags: ['workspace','desk','remote work'], objects: ['laptop','notebook','lamp','plant'], colors: ['white','wood','green'], style: 'minimal', board: 'Workspace' },
  { id: 'tec-2', creator: 'julian', picQuery: 'computer setup workspace', title: 'Focus mode', description: 'Monitor, mechanical keyboard, warm lamp. Nothing else on screen.', category: 'Technology & workspace', tags: ['setup','monitor','keyboard'], objects: ['monitor','keyboard','mouse','lamp'], colors: ['black','grey','warm'], style: 'tech', board: 'Setups' },
  { id: 'tec-3', creator: 'julian', picQuery: 'reading nook books workspace', title: 'Reading corner', description: 'Books, tea, good light. Offline on purpose.', category: 'Technology & workspace', tags: ['reading','books','calm'], objects: ['book','tea','lamp'], colors: ['wood','cream','brown'], style: 'cozy', board: 'Workspace' },
];

export const SEED_BOARDS = []; // boards created per creator from pin.board names
