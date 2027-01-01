/* "Do you remember?" questions for the book: three for every animal, all answered somewhere on its page.
   Each one is [question, right answer, wrong, wrong, why]. The game mixes up the order of the answers. */
window.Quiz = {
  housecat: [
    ['Why does a cat rub its cheeks on your chair?', 'To leave its smell', 'To clean its teeth', 'To warm up its face', 'Rubbing leaves its smell. That is how a cat marks its territory!'],
    ['A cat wants to go through a small hole. What helps it know if it will fit?', 'Its whiskers', 'Its tail', 'Its claws', 'Whiskers feel if a space is wide enough to squeeze through.'],
    ['A cat slips off a branch. What happens as it falls?', 'It twists so its feet point down', 'It rolls up into a ball', 'It opens its legs and glides', 'A cat twists in the air so it can land on its feet.']],
  lynx: [
    ['What are a lynx\'s feet like?', 'Snowshoes', 'Flippers', 'Hooves', 'They are so big and furry that they work like snowshoes.'],
    ['One year there are very few snowshoe hares. What happens to the lynx?', 'Soon there are fewer lynx too', 'Soon there are many more lynx', 'The lynx all learn to swim', 'Lynx mostly eat hares, so fewer hares means less food.'],
    ['What looks like it was dipped in black ink?', 'The end of its tail', 'Its whole nose', 'Its four feet', 'Its short tail has a black tip.']],
  cheetah: [
    ['A cheetah chases a gazelle for a long, long time. Why might the gazelle get away?', 'A cheetah is only fast for a short burst', 'A cheetah is afraid of gazelles', 'A cheetah cannot see in the sun', 'It can run faster than 60 miles an hour, but only for a short burst.'],
    ['How does a cheetah turn so well when it runs fast?', 'Its long tail helps it steer', 'It holds on to the grass', 'It closes one eye', 'The long tail helps it steer.'],
    ['Which sound can a cheetah NOT make?', 'A roar', 'A purr', 'A chirp', 'Cheetahs purr and chirp, but they cannot roar.']],
  snowleopard: [
    ['It is a freezing night. What does a snow leopard use as a blanket?', 'Its own thick tail', 'A pile of leaves', 'A sheep\'s wool', 'It wraps its thick tail around itself.'],
    ['Why do people call it the ghost of the mountains?', 'It is very hard to see', 'It can walk through walls', 'It makes scary noises', 'Its coat hides it so well that people almost never see it.'],
    ['What do its wide, furry paws do?', 'Keep it from sinking into the snow', 'Help it dig for worms', 'Make loud sounds on the rocks', 'Wide paws spread its weight out on top of the snow.']],
  lion: [
    ['What is a family of lions called?', 'A pride', 'A pod', 'A school', 'Lions live in a family called a pride.'],
    ['What does a lion\'s roar tell other lions?', '"This land is ours!"', '"Come and eat with us!"', '"We are going to sleep now!"', 'A roar warns other lions to stay away. It can be heard up to 5 miles away.'],
    ['Who does most of the hunting?', 'The lionesses', 'The cubs', 'The oldest male', 'The lionesses do most of the hunting, and they work as a team.']],
  tiger: [
    ['Two tigers look the same from far away. How could you tell which is which?', 'Look at their stripes', 'Count their legs', 'Look at the color of their noses', 'No two tigers have the same stripes. They are like fingerprints.'],
    ['If you could see under a tiger\'s fur, what would its skin look like?', 'It would have stripes too', 'It would be bright green', 'It would have spots', 'The stripes are on its skin too, not only on its fur.'],
    ['It is a hot day. Where would a tiger love to be?', 'In the water', 'At the top of a cactus', 'In a big, noisy group', 'Tigers love water, they are strong swimmers, and they live alone.']],
  elephant: [
    ['An elephant is too hot. What does it do?', 'Flaps its giant ears', 'Stands on two legs', 'Blows bubbles', 'Flapping its ears cools it down.'],
    ['How many bones are in an elephant\'s trunk?', 'None', 'Seven', 'One very long one', 'The trunk has no bones at all, so it can bend any way it likes.'],
    ['The herd is thirsty. Who knows where to go?', 'The oldest female', 'The biggest male', 'The newest baby', 'The oldest, wisest female leads the herd and remembers where to find water.']],
  giraffe: [
    ['Who has more neck bones, you or a giraffe?', 'We have the same number', 'The giraffe has more', 'I have more', 'You both have seven! Each giraffe bone is just very long.'],
    ['What color is a giraffe\'s tongue?', 'Dark purple', 'Bright yellow', 'White', 'It is dark purple, and about 18 inches long.'],
    ['A baby giraffe was just born. What can it do in about an hour?', 'Stand up', 'Fly', 'Reach the tallest tree', 'It stands up within an hour or so, even after a 6 foot drop!']],
  rhino: [
    ['What part of YOU is made of the same stuff as a rhino\'s horn?', 'My fingernails', 'My eyes', 'My blood', 'Both are made of keratin.'],
    ['Why does a rhino roll in the mud?', 'It is like sunscreen and bug spray', 'It is looking for its horn', 'It wants to turn brown to hide', 'Mud keeps the sun and the bugs off its skin.'],
    ['You stand very still, far from a rhino. How would it most likely notice you?', 'By smelling you', 'By seeing you', 'By tasting you', 'A rhino cannot see very well, but it hears and smells very well.']],
  hippo: [
    ['How does a hippo cross a deep river?', 'It walks and bounces on the bottom', 'It floats on its back', 'It jumps over the water', 'A hippo does not really swim!'],
    ['When does a hippo eat its grass?', 'At night', 'At noon', 'Only in winter', 'It stays in the water all day to keep cool, then comes out at night to eat.'],
    ['What is the red, oily goo on its skin for?', 'It works like sunscreen', 'It helps it stick to rocks', 'It is hippo food', 'The goo protects its skin from the sun.']],
  zebra: [
    ['What do a zebra\'s stripes do to biting flies?', 'Make it hard for them to land', 'Make them fall asleep', 'Feed them', 'Scientists found that flies have a hard time landing on stripes.'],
    ['How can a zebra sleep?', 'Standing up', 'Hanging upside down', 'Under the water', 'A zebra can sleep standing up.'],
    ['A lion is near. What does a zebra family do?', 'Stays close together', 'Runs in all different ways', 'Climbs a tree', 'When there is danger, they stay close together.']],
  wolf: [
    ['Who is in a wolf pack?', 'A mom, a dad and their pups', 'Only male wolves', 'Wolves who just met', 'A wolf pack is a family.'],
    ['Which one is a reason that wolves howl?', 'To find each other', 'To make the moon come up', 'To cool down', 'They howl to find each other, and to warn other packs to stay away.'],
    ['How do other wolves know where a pack\'s land begins?', 'They smell the scent on its edges', 'They see a fence', 'They count the trees', 'A pack marks the edges of its territory with scent, just like in this game!']],
  redfox: [
    ['A mouse is hiding under the snow. How does the fox find it?', 'It hears the mouse move', 'It sees the mouse\'s hat', 'It asks an owl', 'A fox can hear a mouse under the snow, then dive in nose first.'],
    ['A fox has more food than it can eat. What does it do?', 'Buries some for later', 'Throws it in a river', 'Gives it to a wolf', 'Foxes save extra food by burying it.'],
    ['What are baby foxes called?', 'Kits', 'Chicks', 'Calves', 'Baby foxes are called kits.']],
  fennec: [
    ['Why are the fennec\'s giant ears good in the desert?', 'They let heat out', 'They catch rain to drink', 'They work like wings', 'The ears let heat out, so the fennec stays cool.'],
    ['It is noon in the Sahara. Where is the fennec?', 'Asleep underground', 'Running on the hot sand', 'Swimming in a lake', 'It sleeps underground in the day and comes out at night.'],
    ['What keeps its feet safe from hot sand?', 'Fur', 'Shells', 'Feathers', 'Its feet are furry.']],
  arcticfox: [
    ['It is summer in the Arctic. What color is an arctic fox?', 'Brown or gray', 'White', 'Orange with stripes', 'It is white in winter, and brown or gray in summer.'],
    ['Why would an arctic fox follow a polar bear?', 'To eat its leftovers', 'To ride on its back', 'To learn to swim', 'When the bear is done eating, the fox gets what is left.'],
    ['Where does an arctic fox have fur that your dog may not?', 'On the bottom of its feet', 'On its teeth', 'Inside its eyes', 'Furry feet are great for walking on ice.']],
  husky: [
    ['What job were huskies raised to do?', 'Pull sleds', 'Catch fish', 'Guard sheep', 'The Chukchi people of Siberia raised them to pull sleds.'],
    ['Why is a husky warm in the snow?', 'It wears two coats of fur', 'It has very thick feet', 'It sleeps all winter', 'It has a soft coat under a longer one.'],
    ['Which husky could be real?', 'One with one blue eye and one brown eye', 'One with three eyes', 'One with green stripes', 'A husky can have two blue eyes, two brown eyes, or one of each.']],
  brownbear: [
    ['What is the hump on a brown bear\'s shoulders?', 'A big muscle for digging', 'A bag of water', 'A place for cubs to sit', 'The hump is a strong muscle.'],
    ['Why does a brown bear eat so much in fall?', 'It will sleep most of the winter', 'It wants to be a polar bear', 'Food tastes bad in summer', 'It needs the food because it sleeps in its den most of the winter.'],
    ['What is a grizzly?', 'A kind of brown bear', 'A kind of wolf', 'A baby panda', 'Grizzly bears are brown bears.']],
  polarbear: [
    ['What color is a polar bear\'s skin, under its fur?', 'Black', 'White', 'Blue', 'Under all that white fur, its skin is black.'],
    ['How does a polar bear swim for hours?', 'It paddles with its huge front paws', 'It kicks with its tail', 'It holds on to a seal', 'Its front paws work like big paddles.'],
    ['A newborn polar bear cub is about as heavy as what?', 'A loaf of bread', 'A car', 'A grown-up person', 'Newborn cubs are tiny!']],
  blackbear: [
    ['A cub feels scared. Where does it go?', 'Up a tree', 'Under the sea', 'Into a beehive', 'Cubs climb a tree to hide when there is danger.'],
    ['You see a brown colored bear. Could it be a black bear?', 'Yes, some black bears are brown', 'No, they are always black', 'Only if it is very old', 'Some black bears are brown, and a few are even white!'],
    ['Which lunch would a black bear eat the most?', 'Berries and nuts', 'Big whales', 'Only snow', 'Most of its food is plants, like berries and nuts.']],
  panda: [
    ['There are 24 hours in a day. How much of the day can a panda spend eating?', 'About half', 'All of it', 'Almost none', 'A panda can eat for about 12 hours, and 12 is half of 24.'],
    ['How does a panda hold its bamboo?', 'With a wrist bone that works like a thumb', 'With its tail', 'With sticky feet', 'Its special wrist bone helps it grab the bamboo.'],
    ['How do pandas leave messages for each other?', 'They rub scent on trees', 'They write in the sand', 'They drum on rocks', 'Other pandas can smell the message later.']],
  whiteshark: [
    ['A shark loses a tooth. What happens?', 'A new one takes its place', 'It has a hole forever', 'It eats only soft food', 'It has many rows of teeth, and new ones replace the old ones.'],
    ['What is a shark\'s skeleton made of?', 'Cartilage, like my ears', 'Hard bone, like my legs', 'Rock', 'A shark has no bones.'],
    ['Why does a great white shark have to keep swimming?', 'So water flows over its gills', 'So it does not get bored', 'So its fins stay clean', 'The moving water lets it breathe.']],
  hammerhead: [
    ['Where are a hammerhead\'s eyes?', 'On the ends of its hammer', 'On top of its tail', 'Under its fins', 'That is how it can see above and below at once.'],
    ['A ray is hiding in the sand. How does the hammerhead find it?', 'With sensors in its wide head', 'By digging with its teeth', 'By asking a crab', 'Its head is packed with sensors that find hidden animals.'],
    ['What is a big group of scalloped hammerheads called?', 'A school', 'A pride', 'A flock', 'They swim together in huge groups called schools.']],
  orca: [
    ['What is an orca, really?', 'The biggest dolphin', 'The biggest fish', 'A kind of shark', 'Orcas are the biggest dolphins in the world.'],
    ['A seal is sitting on the ice. What can some orcas do to get it?', 'Make big waves together', 'Climb up onto the ice', 'Melt the ice with their breath', 'They work as a team to wash the seal off the ice.'],
    ['How does an orca breathe?', 'Air, through a blowhole', 'Water, through gills', 'It does not need to breathe', 'The blowhole is on top of its head.']],
  dolphin: [
    ['It is dark under the water. How does a dolphin find a fish?', 'It clicks and listens for the echo', 'It turns on a light', 'It waits until morning', 'This is called echolocation.'],
    ['How does a dolphin rest?', 'With half of its brain at a time', 'On the beach, all night long', 'It never, ever rests', 'The other half stays awake, so it never forgets to breathe.'],
    ['Why would a dolphin wear a sponge on its nose?', 'To protect it while it digs', 'To look pretty', 'To wash other dolphins', 'The sponge keeps its nose safe.']],
  octopus: [
    ['An octopus has 8 arms and 3 hearts. How many is that all together?', '11', '5', '24', '8 + 3 = 11.'],
    ['How can an octopus fit through a tiny hole?', 'It has no bones', 'It takes off its arms', 'It makes the hole bigger', 'With no bones, it can squeeze almost anywhere.'],
    ['A hungry animal swims by. How can an octopus hide next to a rock?', 'Change its color and bumps', 'Put on a shell like a hat', 'Turn into a real rock', 'It can match the color and the bumps of the rock.']],
  seaturtle: [
    ['Where does a mother sea turtle lay her eggs?', 'By the beach where she hatched', 'At the bottom of the sea', 'On top of a rock in a river', 'She swims all the way back to the same beach area.'],
    ['A shark is close! What can a green sea turtle NOT do?', 'Hide its head in its shell', 'Swim away', 'Move its flippers', 'Unlike many turtles, it cannot pull its head in.'],
    ['Why is it called a GREEN sea turtle?', 'It has green fat inside', 'It has bright green eyes', 'It only comes out in spring', 'The green is inside its body!']],
  seaotter: [
    ['How does a sea otter open a shell?', 'It cracks it with a rock', 'It waits for it to open', 'It sits on it', 'It floats on its back and uses the rock like a tool.'],
    ['Why does a sea otter wrap itself in kelp?', 'So it does not float away while it naps', 'So it looks like a mermaid', 'So it can eat it later', 'The kelp holds it in place, like a seat belt.'],
    ['Where does a sea otter keep a snack?', 'In a pocket under its arm', 'In a hole in a tree', 'In its ears', 'It has a loose pocket of skin under each arm.']],
  baldeagle: [
    ['Is a bald eagle really bald?', 'No, it has white feathers on its head', 'Yes, its head is bare skin', 'Only when it sleeps', 'Its head is covered in white feathers.'],
    ['You see a big brown eagle with a brown head. It is 2 years old. Could it be a bald eagle?', 'Yes, young ones are brown', 'No, they are born with white heads', 'No, bald eagles are blue', 'The white head comes when they are about 5.'],
    ['In this game animals steal from each other. What do REAL bald eagles steal?', 'Fish from other birds', 'Shiny rings from people', 'Eggs from chickens on farms', 'They steal fish from other birds, right in the air!']],
  hornedowl: [
    ['What are the "horns" on a great horned owl?', 'Feathers', 'Bones', 'Ears', 'They are only feathers. Its real ears are hidden on the sides.'],
    ['Why does a mouse not hear this owl coming?', 'Soft feathers make its flight almost silent', 'The owl walks on its toes', 'Mice have no ears', 'The soft edges of its feathers keep it quiet.'],
    ['What is the owl saying when it hoots?', '"This territory is taken!"', '"I am lost!"', '"Good morning, mice!"', 'It hoots to tell other owls to stay away.']],
  snowyowl: [
    ['How are snowy owls different from most owls?', 'They hunt in the day too', 'They cannot fly', 'They have four wings', 'Most owls hunt at night.'],
    ['Why does a snowy owl make its nest on the ground?', 'There are no trees where it lives', 'It is afraid of heights', 'It is too heavy to fly up', 'The tundra has no trees.'],
    ['What keeps a snowy owl\'s feet warm?', 'Thick feathers, like slippers', 'Warm water', 'Its mother\'s wings, all its life', 'It has thick feathers on its feet.']],
  falcon: [
    ['A cheetah runs 60 miles an hour. A peregrine dives at 200. Which one is faster?', 'The peregrine falcon', 'The cheetah', 'They are the same', 'The peregrine is the fastest animal on Earth.'],
    ['Where could you see a peregrine nest in a big city?', 'On a skyscraper', 'In the subway', 'In a swimming pool', 'Some peregrines nest on skyscrapers and bridges.'],
    ['What does the name "peregrine" mean?', 'Wanderer', 'Sleeper', 'Singer', 'Many of them travel very far.']],
  raven: [
    ['Another bird is watching a raven hide its food. What might the raven do?', 'Only pretend to hide it', 'Give the food away', 'Forget how to fly', 'Ravens are smart, and they can play tricks!'],
    ['What can some ravens copy?', 'Human words', 'A person\'s drawing', 'The color of a flower', 'Ravens can copy sounds, even human words.'],
    ['Why do ravens slide down snowy hills?', 'It looks like they do it for fun', 'They cannot walk on snow', 'They are looking for worms', 'People have seen them sliding just for fun.']],
  axolotl: [
    ['An axolotl loses a leg. What happens next?', 'It grows a new one', 'It uses its tail as a leg', 'It learns to fly', 'It can grow back a leg, and even parts of its heart and brain!'],
    ['What are the fluffy branches on its head?', 'Gills for breathing', 'Hair for looking nice', 'Ears for hearing', 'They are gills for breathing underwater.'],
    ['You find a WILD axolotl in Mexico. What color is it, most likely?', 'Dark brown', 'Pink', 'Bright blue', 'Wild ones are mostly dark brown. Pink ones live in tanks.']],
  firesalamander: [
    ['What do its bright yellow spots tell other animals?', '"I taste terrible!"', '"Come and play!"', '"I am a banana!"', 'The spots are a warning, because its skin makes a poison.'],
    ['When is a good time to look for a fire salamander?', 'At night, after the rain', 'At noon on a hot, dry day', 'Only in a snowstorm', 'It likes to come out at night, or after the rain.'],
    ['How did it get the name FIRE salamander?', 'People saw them crawl out of burning logs', 'It breathes fire', 'It is as hot as a fire', 'They were hiding in the logs that people put on a fire.']],
  bullfrog: [
    ['Why is it called a BULL frog?', 'Its call sounds a bit like a cow', 'It has two horns', 'It eats grass on a farm', 'Its deep call sounds a bit like a cow.'],
    ['How long can a tadpole take to turn into a frog?', 'A year or more', 'One day', 'One hour', 'Bullfrog tadpoles take their time!'],
    ['What will a bullfrog eat?', 'Anything that fits in its mouth', 'Only green leaves', 'Only other frogs\' eggs', 'If it fits, the bullfrog will try it.']],
  snappingturtle: [
    ['Why does a snapping turtle snap?', 'It is too big to hide in its shell', 'It likes the sound', 'It is saying hello', 'It cannot hide, so it snaps to protect itself.'],
    ['How does it catch its food?', 'It hides in the mud and waits', 'It chases it up a tree', 'It builds a net', 'It buries itself in mud and waits for food to swim by.'],
    ['Why should you never get close to its head?', 'Its neck can stretch out very far, very fast', 'Its breath is on fire', 'It might fall asleep', 'It can reach much farther than you think!']],
  otter: [
    ['An otter dives under the water. What does it close?', 'Its ears and nose', 'Its front paws', 'Its whole tail', 'Closing them keeps the water out.'],
    ['A song is 4 minutes long. An otter holds its breath for 8 minutes. How many times could the song play?', '2 times', '4 times', '12 times', '4 + 4 = 8, so the song could play 2 times.'],
    ['An otter swam all day. Is its skin wet?', 'No, its thick fur keeps it dry', 'Yes, it is soaking wet', 'Otters have no skin', 'Its fur is so thick that the water does not get through.']],
  jaguar: [
    ['A jaguar finds a turtle inside its hard shell. What can the jaguar do?', 'Crack the shell with its bite', 'Knock until the turtle comes out', 'Wait until the shell melts', 'Its bite is strong enough to crack a turtle shell.'],
    ['How can you tell a jaguar\'s spots from plain dots?', 'They look like roses, and many have dots inside', 'They are all perfect squares', 'They change color every day', 'The spots are called rosettes, because they look like roses.'],
    ['A river is in the way. What will a jaguar most likely do?', 'Swim across', 'Turn around and hide', 'Build a bridge', 'Jaguars love water, and they are good swimmers.']],
  leopard: [
    ['Winter is coming. What happens to an Amur leopard\'s fur?', 'It grows much longer', 'It all falls out', 'It turns bright blue', 'Longer fur keeps it warm in the cold forest.'],
    ['Why does a leopard hide its food?', 'So that others cannot steal it', 'Because it forgot it was hungry', 'To make it taste like leaves', 'Stealing happens in real life too, not only in our game!'],
    ['Scientists have photos of two leopards. How can they tell them apart?', 'By their spots', 'By their names', 'By how loud they purr', 'Every leopard has its own pattern of spots.']],
  mountainlion: [
    ['One friend saw a puma. Another friend saw a cougar. What is true?', 'They saw the same kind of cat', 'One of them saw a dog', 'A puma is a baby cougar', 'Mountain lion, cougar, puma and panther are names for the same cat.'],
    ['A basketball hoop is 10 feet high. Could a mountain lion jump over it?', 'Yes, it can jump about 15 feet up', 'No, it can only jump 2 feet', 'Only if it stands on a chair', '15 feet is more than 10 feet, so it could!'],
    ['Which sound can a mountain lion NOT make?', 'A lion\'s roar', 'A purr', 'A hiss', 'It purrs, but it cannot roar.']],
  serval: [
    ['A mouse is hiding under the ground. How does a serval find it?', 'It listens with its giant ears', 'It digs up the whole field', 'It asks another mouse', 'Its ears can hear a mouse moving under the ground.'],
    ['A serval pounces 10 times. About how many mice does it catch?', 'About 5', 'All 10', 'None', 'About half of its pounces work, and half of 10 is 5.'],
    ['What is special about a serval\'s legs?', 'They are the longest of any cat, for its size', 'They have no claws', 'They are all different colors', 'Long legs help it see and jump over tall grass.']],
  sunbear: [
    ['The honey is deep inside a beehive. What does a sun bear use to get it?', 'Its very long tongue', 'A wooden spoon', 'Its tail', 'Its tongue can be almost 10 inches long.'],
    ['How did the sun bear get its name?', 'The patch on its chest looks like a rising sun', 'It sleeps on the beach', 'It is as hot as the sun', 'The patch is golden, like the morning sun.'],
    ['All the kinds of bears stand in a line from biggest to smallest. Where is the sun bear?', 'At the small end', 'At the big end', 'Right in the middle', 'It is the smallest bear in the world.']],
  camel: [
    ['What is inside a camel\'s hump?', 'Fat, which is saved-up food', 'Water, like a big bottle', 'Nothing but air', 'Many people think it is water, but it is fat.'],
    ['A sandstorm is coming! What can a camel do that you cannot?', 'Close its nose', 'Turn into sand', 'Fold up its legs and roll', 'It closes its nose, and long eyelashes keep the sand out of its eyes.'],
    ['You count 6 humps, and every camel here has 2. How many camels are there?', '3', '6', '12', '3 camels with 2 humps each make 6 humps.']],
  pygmyhippo: [
    ['A giant scale has one big hippo on one side. About how many pygmy hippos make it even?', 'About 10', 'About 2', 'About 100', 'One big hippo weighs as much as about 10 pygmy hippos.'],
    ['Why does a pygmy hippo look so shiny?', 'Its skin makes a slippery goo', 'It brushes its skin with oil', 'It is covered in tiny mirrors', 'The goo protects its skin, a little like lotion.'],
    ['You want to see a pygmy hippo in the wild. What is the best time?', 'At night', 'At noon', 'Only in winter', 'It is shy, and it comes out mostly at night.']],
  harpyeagle: [
    ['Why is it good for a harpy eagle to have short, wide wings?', 'It can fly between the trees', 'It can swim faster', 'It can hide under them from the sun', 'Long wings would bump into the branches.'],
    ['Cup your hands behind your ears. What does a harpy eagle use to do the same thing?', 'The feathers around its face', 'Its big talons', 'Two leaves', 'The feathers lift up and help it hear better.'],
    ['How long can its back talons be?', 'As long as a grizzly bear\'s claws', 'As short as a cat\'s claws', 'As long as your arm', 'That makes it one of the strongest hunters in the forest.']],
  condor: [
    ['Why is it useful that a condor has no feathers on its head?', 'Its head is easy to keep clean', 'It can wear a hat', 'It can hide in the snow', 'Eating can get very messy!'],
    ['Once there were only 22 condors left. What happened next?', 'People helped, and now there are hundreds', 'They all turned into eagles', 'They all flew to the moon', 'The San Diego Zoo and others raised baby condors and set them free.'],
    ['How does a condor help nature?', 'It cleans up animals that have already died', 'It waters the plants', 'It chases away the rain', 'It is like a clean-up crew with wings.']],
  kookaburra: [
    ['A kookaburra is laughing. What does it really mean?', '"This is our land!"', '"That was a funny joke!"', '"I am so sleepy!"', 'The laugh tells other birds to stay away. That is marking territory!'],
    ['When is the best time to hear kookaburras laugh?', 'Early morning and evening', 'Only at lunch time', 'Only when it snows', 'They call when the day starts and when it ends.'],
    ['New babies hatch. Who helps the parents?', 'Older brothers and sisters', 'A friendly snake', 'Nobody at all', 'The older ones stay home and help the family.']],
  penguin: [
    ['You are on a beach in Africa and hear a donkey, but there is no donkey. What could it be?', 'An African penguin', 'A very loud fish', 'A seashell', 'It calls "Hee-haw!" just like a donkey.'],
    ['What do the pink spots over its eyes do?', 'Help it cool down', 'Help it see in the dark', 'Help it smell fish', 'They let heat out of its body on hot days.'],
    ['Your friend says, "All penguins live in the snow." What can you tell them?', 'African penguins live on warm beaches', 'That is right, all of them do', 'Penguins only live in the desert', 'Some penguins like it warm!']],
  alligator: [
    ['It is a cold winter day. Where is the Chinese alligator?', 'Asleep in its tunnel', 'Ice skating on the pond', 'Up in a tree', 'It digs long tunnels and sleeps in them all winter.'],
    ['What are its strong back teeth good for?', 'Crushing snail shells', 'Brushing its tail', 'Cutting down trees', 'Snails are one of its favorite foods.'],
    ['A Chinese alligator and an American alligator meet. Who is smaller?', 'The Chinese alligator', 'The American alligator', 'They are the same size', 'It is about 5 feet long, much smaller than its American cousin.']],
  redpanda: [
    ['It is a cold night on the mountain. What does a red panda do with its tail?', 'Uses it like a blanket', 'Hangs from it', 'Lights it up', 'It wraps its fluffy tail around itself.'],
    ['Is a red panda a little bear?', 'No, it has a family of its own', 'Yes, it is a baby giant panda', 'Yes, it is the smallest bear', 'It shares a name with the giant panda, but they are not close family.'],
    ['How does it hold on to bamboo so well?', 'A wrist bone works like an extra thumb', 'It has sticky fur', 'It ties a knot with its tail', 'That bone helps it grab, almost like your thumb.']],
  koala: [
    ['Your friend calls it a koala bear. What is wrong with that?', 'A koala is not a bear', 'It should be called a koala cat', 'Koalas do not have names', 'It carries its baby in a pouch, and bears do not do that.'],
    ['Why does a koala sleep so much?', 'Its food gives it very little energy', 'It stays up all night watching TV', 'It is afraid of the sun', 'Leaves do not have much energy, so it saves every bit.'],
    ['What does a koala have that is a lot like yours?', 'Fingerprints', 'Shoes', 'A long tail', 'Its fingerprints look a lot like ours.']],
  gorilla: [
    ['You see a gorilla with a silver back. Who is it, most likely?', 'The leader of the group', 'The newest baby', 'A gorilla that fell in paint', 'A grown-up male leader is called a silverback.'],
    ['Boom, boom, boom! Why does a gorilla beat its chest?', 'To tell others how big it is', 'To scare away the rain', 'To cool down', 'The sound travels far through the forest.'],
    ['How many nests does a gorilla build in one week?', 'About 7', 'Only 1', 'None, it sleeps standing up', 'It builds a new nest every evening, and a week has 7 evenings.']],
  capybara: [
    ['A jaguar is near! Where can a capybara hide?', 'Under the water', 'At the top of a tree', 'Inside a seashell', 'It can stay under water for up to 5 minutes.'],
    ['Which pet is a small cousin of the capybara?', 'A guinea pig', 'A goldfish', 'A cat', 'Both are rodents, like mice and squirrels.'],
    ['How do its feet help it swim?', 'Its toes are a little webbed', 'They are shaped like boats', 'They spin around', 'Webbed toes push more water, like a duck\'s feet.']],
  lemur: [
    ['Two angry lemurs wave their tails at each other. What is going on?', 'A stink fight', 'A dance party', 'They are drying their tails', 'They rub smell on their tails and wave them.'],
    ['Who is the leader of a lemur group?', 'A female', 'Always the smallest baby', 'A friendly bird', 'In lemur groups, the females lead.'],
    ['It is morning, and the lemurs sit with open arms. Why?', 'To get warm in the sun', 'To ask for a hug', 'To catch falling fruit', 'They love to start the day by warming up.']],
  meerkat: [
    ['The mob is eating, but one meerkat is standing up. What is it doing?', 'Watching for danger', 'Showing off', 'Waiting for the bus', 'It is on guard, and it calls out when it sees danger.'],
    ['The desert sun is very bright. What helps a meerkat see?', 'Dark fur around its eyes', 'A hat made of leaves', 'Closing both eyes', 'The dark fur works like sunglasses.'],
    ['How does a pup learn to eat a scorpion?', 'The grown-ups teach it', 'It reads about it', 'It never learns', 'Meerkats are some of the best teachers in the animal world.']],
  komodo: [
    ['A Komodo dragon flicks out its tongue. What is it doing?', 'Smelling the air', 'Making a silly face', 'Cooling its teeth', 'It tastes the air to find out what is near.'],
    ['Why do baby Komodo dragons live in trees?', 'To hide from hungry grown-ups', 'To learn how to fly', 'To pick apples', 'The grown-ups are too heavy to climb after them.'],
    ['Does a Komodo dragon breathe fire?', 'No, but its bite has venom', 'Yes, when it is angry', 'Only on its birthday', 'It is a real lizard, not a storybook dragon.']],
  tortoise: [
    ['A tortoise was born when your great-great-grandma was little. Could it still be alive?', 'Yes, it can live more than 100 years', 'No, it lives only 5 years', 'Only if it never moved', 'Some tortoises get very, very old.'],
    ['There is no rain for a long time. Why is the tortoise okay?', 'It can go up to a year without food or water', 'It drinks from a hose', 'It flies to a lake', 'It saves food and water inside its body.'],
    ['What is good about a shell shaped like a saddle?', 'The tortoise can stretch its neck up high', 'People can ride it to school', 'It makes the tortoise run fast', 'It can reach the high plants.']]
};
