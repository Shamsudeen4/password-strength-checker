"use strict";

// Words for the passphrase generator: common, easy to spell, no duplicates.
// It's fine that this list is public. The strength comes from picking the
// words at random, not from keeping the list secret.
const WORDLIST = `
  absorb acorn adapt admire agile agree almond amber ample anchor ancient ankle announce answer
  antler apple apricot apron aqua arch arrive arrow artist assemble atlas attic autumn avocado
  awake axle badge badger bagel bake baker balance balcony bamboo banana banjo banner barley
  barn barrel basic basil basin basket bathe beach beacon beaver beige bench berry bicycle big
  biscuit bison blank blanket blend blender blink bloom blossom blouse blue blunt boat bold
  bonnet boot border borrow bottle boulder bounce bow bowl bracelet branch brass brave bread
  breathe breeze brick bridge brief bright brisk broad bronze broom brown brush bubble bucket
  buckle buffalo bugle build bundle bunker busy butter button cabbage cabin cable cactus cake
  calm camel camera candle canoe canvas canyon carbon careful cargo carpet carrot carry cart
  carve cashew castle casual catch cave cedar celebrate cello cement cereal chain chalk chapel
  charming chase chat cheerful cheese cherry chest chew chilly chimney chisel chop chubby cider
  cinema circle circus citrus clam clap classic clay clean clear clever cliff climb clock cloud
  cloudy clover clumsy coach coast cobalt cobra coconut coffee cold collar collect color combine
  comet compass cook cool copper coral cork corner cosmic cotton count cousin cozy cradle crane
  crater crawl crayon cream create creek cricket crimson crisp cross crown crumb crystal cube
  cupboard curious curly curtain curved cushion cycle cymbal dagger daily dairy daisy dam damp
  dance dancer daring dark dash dear decent deck decorate deep deer deliver denim dense dentist
  desert design desk diamond diary diesel dig dinner discover dish dive dizzy dolphin domino
  donkey door double dough dove drag draw drawer dream dress drift drill drive drum dry duck
  dune dust dusty eager eagle early earn earth easel eastern easy eat echo eclipse elbow elegant
  elephant elevator elm ember emerald empty engine enjoy envelope epic equal eraser estate even
  exact explore extra fabric fair falcon famous fancy farmer fast faucet feather fence fern
  ferry fetch few fiddle field fiery fig fill final finch finger firm fix flag flame flask
  flavor fleece flip float flock flour fluffy flute fly foam focus fog fold folder follow fond
  forest forge fork formal fossil fountain fox frame freckle freight fresh fridge friendly frog
  frost frozen fruit full funnel funny fuzzy galaxy gallop garage garden garlic garnet gate
  gather gazelle gecko gentle geyser giant giggle ginger giraffe give glacier glad glass glide
  glider globe glossy glove glow glue goat goblet golden goose gorilla grab grain grand granite
  grape grass grateful gravel gravy gray green greet grill grow guava guess guide guitar gull
  gutter hammer hammock hamster handle handy happy harbor harp harvest hasty hat hatch hawk
  hazel heal heater heavy hedge helmet helpful herb heron hidden hide hike hinge hippo hollow
  honest honey hoof hook hop horizon hornet hose hotel hover hug huge hum humble hungry hurdle
  icy ideal igloo imagine improve indigo ink insect invent invite iris iron island ivory ivy
  jacket jaguar jam jar jasmine jelly jersey jewel jigsaw jockey jog join jolly journal joyful
  judge jug juggle juice jump jungle kayak keen kennel kettle keyhole kick kind kiosk kitchen
  kite kitten kiwi knee knit knot koala label lace ladder lagoon lake lamp lantern laptop large
  laugh launch laundry lava lawn lazy lead leaf lean learn leather lemon lentil leopard lettuce
  level lever library lift light lilac lily lime linen listen little lively lizard llama lobster
  local locker locket lodge long look loose lotus loud loyal lucky lumber lunar lunch magic
  magnet major mango mantle maple marble march margin market marsh mask mattress meadow measure
  medal melon melt mend menu mercury mermaid merry meteor midnight mild mill mineral minor mint
  mirror misty mitten mix moat modern modest molasses moose morning mosaic moss mossy moth motor
  mountain mouse move muffin mug mule munch mural museum mushroom mustard nap napkin narrow
  native neat nebula necklace needle nest nettle nickel nimble noble nod noisy noodle north
  notebook notice novel nozzle nutmeg oak oasis oat observe ocean octopus odd offer office olden
  olive onion opal open opera orange orbit orchard orchid order organ ostrich otter oval oven
  owl oxygen oyster pack paddle padlock pagoda paint palace pale palm pancake panda panel
  panther papaya paper parade parcel park parrot parsley pass pasta paste pastry patient patio
  pause pavement peach peanut pear pebble pecan pedal peel pelican pencil penguin pepper perform
  perky piano pick pickle picnic pigeon pillow pilot pine pink pint pipe pirate pistachio
  pitcher pizza plain planet plank plant plate platypus play playful plaza plenty plow pluck
  plum pocket poem polar polish polite pond pony popcorn poppy porch porridge portrait postcard
  potato pottery pour powder practice prairie precise press pretty prime print prism promise
  proud pudding puddle puffin pull pulley pump pumpkin puppet purple push puzzle pyramid quail
  quarry quartz quick quiet quill quilt quiver rabbit raccoon race radar radio radish raft
  railway rain raisin ranch rapid rare raven ravine razor read ready recipe reef regal relax
  remember repair rest return ribbon rice rich ride ridge ring rinse ripe river roam robin robot
  robust rocket rocky roll roof rooster rope rose round row royal rubber ruby rudder rug rugged
  rush rustic rusty saddle sail salad salmon salt salty sandal sandy sapphire satchel satin
  sauce sausage save scarf scarlet scatter school scissors scoop scooter screw sculptor seal
  search seaweed secret send sesame sew shadow shake shallow share shark sharp shed shelf shell
  shield shine shiny ship shirt shoe shore short shout shovel shrimp shutter shy sift silent
  silk silly silver simple sing singer sink sit skate sketch ski skip skirt sled sleep sleepy
  sleeve slice slide slim slipper sloth slow small smart smile smooth snail sneeze snow snug
  soap soccer social sock sofa soft soil solar solid solve sort soup sour spade spare sparrow
  speak spicy spider spin spinach spiral splash sponge spoon spread spring sprint sprout spruce
  square squash squid squirrel stable stack stadium staircase stamp stand star start statue
  steady steam steel stencil stir stone stool stork storm stormy stove straw stream street
  stretch string stroll studio study sturdy subtle sudden suitcase sultan summit sunny sunset
  super surf swan sweater sweep sweet swift swim swing swirl syrup table tadpole tailor tall
  talon tambourine tame tangerine tangy tank tapestry target tassel tavern teach teacup teapot
  temple tender tent terrace theater thick thimble thin think thistle thread throw thumb thunder
  ticket tickle tidy tiger tile timber tiny toast toaster tomato tongue torch tortoise toss
  toucan towel tower trace tractor trailer train trampoline trapeze travel tray treasure tree
  trellis trim trombone trophy tropical trot trousers trout trowel truck trumpet trunk tuba
  tulip tumble tundra tunnel turban turkey turnip turtle tuxedo twig twirl twist type umbrella
  uncle unfold unicorn uniform unpack untie upper urban useful valley vanilla vase vast vault
  velvet vendor village vine vinegar violet violin visit vivid volcano voyage wade waffle wagon
  wait waiter wake walk wallet walnut walrus wander warden warm wash wasp watch water wave wavy
  wax weasel weather weave western whale wheat wheel whisk whisker whisper whistle whole wide
  wild willow win window wink winter wise witty wizard wolf wombat wonder wooden wool work
  workshop wrap wreath wren write yacht yarn yawn yogurt young zebra zesty zipper zoom zucchini
`.trim().split(/\s+/);

if (typeof module !== "undefined") module.exports = { WORDLIST };
