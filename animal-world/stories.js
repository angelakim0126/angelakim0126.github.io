/* The words for the full moon gatherings and the problems the Star Ancestors warn about.
   All the names and stories here are our own. In the text, {me} is your clan, {an} your animal,
   {a} and {b} other clans, {food} the food you like, {big} the giant stranger, {water} river or current, {thief} and {gust} change under the sea.
   sea = the ending to use for ocean animals. */
window.Stories = {
  /* what the leaders tell from the High Rock: n = the news, q = what you can ask, a = the answer */
  NEWS: [
    { n: 'The little ones in our camp are learning to hunt.', q: 'Did they catch anything yet?', a: 'One of them caught my tail. Twice.' },
    { n: 'Somebody has been leaving footprints by our border.', q: 'Were they big or small?', a: 'Very small. Then we found out they were made by our own babies.' },
    { n: 'We found a cave that echoes. It says everything twice.', q: 'What did you say to it?', a: 'I said "Who is the best leader?" and it said "Leader!" So now we know.' },
    { n: 'The nights are getting colder, and one of our oldest friends was sick.', q: 'Is your friend better now?', a: 'Yes. Everyone slept close together and kept her warm.' },
    { n: 'Our den flooded in the big rain.', q: 'How did you fix it?', a: 'Every one of us carried one stone. Now it is the strongest den we ever had.' },
    { n: 'One of us fell asleep on guard. I am not saying who.', q: 'Was it you?', a: 'Hm. Next question, please.' },
    { n: 'We smelled a stranger near the edge of our land.', q: 'What did it smell like?', a: 'Like rain and far away places. It was gone by morning.' },
    { n: 'Our medicine animal found a new herb. It tastes awful.', q: 'Does it work?', a: 'Oh yes. Nobody says they are sick anymore, so they do not have to eat it.' },
    { n: 'We tried to dig a tunnel to the other side of the hill.', q: 'Did you get there?', a: 'We dug it in a circle. But it is a very nice circle.' },
    { n: 'Three new babies were born under the last moon.', q: 'What are their names?', a: 'They have names, but they only come when we say "dinner."' },
    { n: 'A young one from our clan got lost, and another clan brought him home.', q: 'Which clan helped him?', a: 'They did not say. So tonight I thank all of you.' },
    { n: 'Two of our warriors were angry and did not talk for nine days.', q: 'What happened then?', a: 'A snowflake fell on one nose, and they both laughed. Now they are friends again.' },
    { n: 'There is less food on our land this month.', q: 'Is your clan hungry?', a: 'A little. But we share what we have, and the smallest ones eat first.' },
    { n: 'We saw a rainbow with both ends on our land.', q: 'Did you find anything there?', a: 'Two wet warriors and a lot of mud.' },
    { n: 'We have a new rule. Every warrior teaches one little one.', q: 'Is it going well?', a: 'The little ones learn fast. They already teach us back.' },
    { n: 'A tree fell on our path, and we had to walk the long way.', q: 'Is the path open now?', a: 'We left the tree there. The little ones love to climb on it.' }
  ],
  /* other animals you can talk to when the leaders climb down. Each reply has its own answer */
  MINGLE: [
    { who: 'A shy little one', say: '"This is my first gathering. Everyone is so big. Were you scared at yours?"', r: [['"Yes! But it gets easier."', 'The little one smiles and moves closer to you. "Then I can do it too."'], ['"Stay by me. We can sit together."', 'It sits down next to you and does not feel small anymore.']] },
    { who: 'An old warrior', say: '"I have seen sixty full moons. Do you know what I learned?"', r: [['"To be strong?"', '"Strong is good," he says. "But kind is what they remember."'], ['"I don\'t know. Please tell me."', '"That!" he laughs. "Asking is how you learn. You are ahead of most."']] },
    { who: 'A warrior you battled', say: '"You! You are fast. My ear still hurts."', r: [['"Sorry about your ear. You are strong too."', 'The warrior looks surprised, then nods. "Good battle. No hard feelings."'], ['"Next time, I will be even faster!"', '"Ha! I will practice too, then," says the warrior, and grins.']] },
    { who: 'A medicine animal', say: '"I am out of healing plants. My clan has two sick babies."', r: [['"I will tell you where they grow."', '"Thank you. Healing has no borders," she says softly.'], ['"Our medicine animal can show you how we do it."', 'Soon the two of them are talking about leaves and will not stop.']] },
    { who: 'A funny young one', say: '"I have a joke. What is a border\'s favorite food?"', r: [['"I don\'t know. What?"', '"A line of ants!" The young one falls over laughing. Nobody else does.'], ['"Is it a good joke?"', '"No," says the young one. "I made it up just now. I need more time."']] },
    { who: 'A sad warrior', say: '"My best friend moved to another clan. I only see her when the moon is full."', r: [['"Then go and sit with her! I will save your place."', 'The warrior runs across the circle, and two friends sit together until the moon goes down.'], ['"She is looking for you too. Look over there!"', 'The warrior turns around. Her friend is already running to her.']] },
    { who: 'A brave explorer', say: '"I walked to the edge of the map. Do you want to know what is there?"', r: [['"Yes! What did you see?"', '"More land," says the explorer. "There is always more land. That is the best part."'], ['"Were you alone?"', '"At first. But on the way back, I had three new friends."']] },
    { who: 'A grumpy old one', say: '"In my day, gatherings were quiet. And the moon was bigger."', r: [['"Tell me about your day."', 'He talks for a very long time. At the end he says, "You are a good listener."'], ['"Maybe you were smaller, so the moon looked bigger."', 'He thinks about it. Then he laughs so hard that everyone looks.']] },
    { who: 'A nervous warrior', say: '"Tomorrow I have to guard the border alone. What if I hear something?"', r: [['"Call for help. That is not weak. It is smart."', '"I never thought of it like that," says the warrior, and stands a little taller.'], ['"Take a deep breath and count to three first."', 'The warrior tries it. "One, two, three. Hey, it works!"']] }
  ],
  CLOSING: ['"Walk home safely. The moon is watching over all of us."', '"We came as many clans, and we leave as friends, until morning."', '"Remember what you heard tonight. Tell it to the ones who stayed home."', '"The moon goes down for everyone at the same time. Good night, clans."'],

  /* a story by moonlight, with one question at the end */
  TALES: [
    { t: 'The quiet scout', x: ['Long ago, a clan had to pick a scout. The loud ones said, "Pick me! I am the fastest!" The small one in the back said nothing.', 'That night, danger came. The loud ones were talking, and they did not hear it. The small one was listening. She woke everyone up just in time.'], q: 'Why did the small one save the clan?', o: ['She was listening', 'She was the fastest', 'She was the loudest'] },
    { t: 'The two bridges', x: ['Two leaders each built a bridge over the same river. Each one said, "Mine is better." They would not help each other, and both bridges fell down.', 'Then the young ones took wood from both. They built one bridge in the middle, and it is still standing.'], q: 'What does this story teach?', o: ['Working together makes stronger things', 'You should never build a bridge', 'The best leader is the loudest one'] },
    { t: 'The seed keeper', x: ['One hungry winter, an old one ate only half of her seeds. "Eat them all!" everyone said. She shook her head and put the rest in the ground.', 'In spring, the ground was green, and nobody was hungry again.'], q: 'Why did she not eat all of the seeds?', o: ['She wanted more food to grow later', 'She did not like seeds', 'She was playing a trick'] },
    { t: 'The moon in the puddle', x: ['A young one saw the moon in a puddle and jumped in to catch it. Splash! No moon. He tried again and again, until he was cold and wet.', 'His sister said, "Look up." There was the moon, right where it always was.'], q: 'What was really in the puddle?', o: ['A reflection of the moon', 'A piece of the moon', 'A yellow fish'] },
    { t: 'The scar', x: ['A great warrior had a long scar. The little ones asked, "Which monster did you fight?"', 'She laughed. "No monster. I ran before I looked, and I hit a tree. Now I look first. That is why I win."'], q: 'What made her a better warrior?', o: ['She learned from her mistake', 'She fought a monster', 'She stopped running forever'] },
    { t: 'The last fish', x: ['Two friends were very hungry, and they had only one fish. The first one said, "You eat it. I am not hungry." The second one said, "Funny. I am not hungry either."', 'They looked at each other and laughed. Then they each ate half.'], q: 'Why did both friends say they were not hungry?', o: ['Each one wanted the other to eat', 'They had just had dinner', 'The fish smelled bad'] }
  ],

  /* clans that cannot agree. You decide */
  QUARRELS: [
    { x: (n, f) => `Both clans chased the same prey, and together they caught ${n} ${f}. Now each clan wants all of it.`, fair: n => `Share it: ${n / 2} for each clan`, one: 'The loudest clan gets everything', none: 'Nobody gets anything' },
    { x: n => `There is one path to the water. Both clans want it, and there are ${n} hours of daylight.`, fair: n => `Take turns: ${n / 2} hours for each clan`, one: 'Only the bigger clan may use the path', none: 'Close the path forever' },
    { x: n => `A row of ${n} berry bushes grows right on their border. Both clans say, "They are ours!"`, fair: n => `Each clan takes care of ${n / 2} bushes`, one: 'Give all the bushes to one clan', none: 'Pull out all the bushes' }
  ],
  FIRST: ['Ember', 'Comet', 'Maple', 'Pebble', 'Frost', 'Clover', 'Echo', 'Sunny', 'Juniper'], LAST: ['song', 'dash', 'glow', 'cloud', 'leap', 'brave', 'storm', 'light'],
  /* names grow: little one, apprentice, warrior (you pick the ending), leader */
  GROW: { cats: ['kit', 'paw'], safari: ['calf', 'hoof'], dogs: ['pup', 'paw'], bears: ['cub', 'paw'], ocean: ['drop', 'wave'], birds: ['chick', 'wing'], pond: ['drop', 'splash'], zoo: ['bud', 'paw'] },
  BOSS: { cats: 'Copperstar', safari: 'Granitestar', dogs: 'Acornstar', bears: 'Opalstar', ocean: 'Coralstar', birds: 'Galestar', pond: 'Pearlstar', zoo: 'Bamboostar' },
  LEADERS: { Thorn: 'Quartzstar', Dusk: 'Velvetstar', Flint: 'Cobaltstar', Marsh: 'Puddlestar', Cedar: 'Timberstar', Nettle: 'Gingerstar', Gravel: 'Boulderstar', Smoke: 'Lanternstar', Juniper: 'Saffronstar' },

  /* the problems. say = the riddle, mean = what it means */
  QUESTS: {
    lost: { say: ['The smallest one has gone much too far. Go where a tiny voice is calling, and bring it home.', 'One nest is empty tonight. A little heart is beating fast, far from its mother.'], mean: 'A little one is lost. We must find it and bring it home.',
      win: 'The little one is safe!', end: 'Its mother rushes out of the den and holds it close. "I only wanted to see the big world," says the little one.' },
    sick: { say: ['A cough jumps from nest to nest. Three silver leaves will chase it away.', 'Warm noses, tired eyes. The answer is green and grows in three far places.'], mean: 'Our clan is getting sick. We need three plants to make medicine.',
      win: 'Everyone is getting better!', end: 'The medicine {an} mixes the leaves and gives everyone a bite. "Yuck!" says the whole clan. By morning, nobody is coughing.' },
    storm: { say: ['The sky is holding its breath. Make your walls strong before it lets go.', 'Soon the wind will try to pick up your home. Give your home strong bones.'], mean: 'A big storm is coming. We must make our den strong.',
      win: 'The den did not fall!', end: 'All night the storm pushes and pulls. Inside, the whole clan sleeps, warm and dry.', sea: 'All night the big waves push and pull. Inside, the whole clan sleeps, safe and snug.' },
    hungry: { say: ['Over the border, bellies are empty, but nobody will ask. A gift is stronger than claws.', 'A proud neighbor is hiding a sad secret. Its food pile is gone.'], mean: 'Another clan is hungry. We should share our food.',
      win: '{a} will never forget this', end: '"We were too proud to ask," says the leader of {a}. "You helped us anyway. From now on, we are friends."' },
    words: { say: ['Two clans growl about something neither one did. The truth is waiting for someone to carry it.', 'A small mistake is growing into a big fight. Carry the right words, and it will shrink.'], mean: 'Two clans are angry by mistake. We must carry the truth to them.',
      win: 'No fight tonight', end: '{a} says sorry to {b}, and {b} says sorry to {a}. They both say thank you to {me}.' },
    giant: { say: ['A shadow bigger than any clan is coming. One claw cannot stop it. Many claws can.', 'The ground shakes. Forget the borders tonight, or there will be no borders left.'], mean: 'A giant stranger is coming. All the clans must work together.', together: true,
      win: 'The clans did it together!', end: 'The giant {big} turns around and runs over the hills. For one night there are no borders, only friends who cheer.', sea: 'The giant {big} turns around and swims off into the deep. For one night there are no borders, only friends who cheer.' },
    rock: { say: ['The water has stopped singing. What one cannot move, many can.', 'Something heavy sleeps where the water should run. It takes many shoulders to wake it.'], mean: 'A giant rock blocks the water. The clans must push it together.', together: true,
      win: 'The water is back!', end: 'The rock rolls away, and the {water} rushes in. Every clan rushes over to play in it.' }
  },
  /* ---- the bad guys, and the Dark Forest. {n} = the bad guy's name, {an} = what kind of animal ---- */
  BADNAMES: ['Grimgrudge', 'Coldscar', 'Murkshade', 'Hollowheart', 'Bitterbite', 'Nightspite', 'Ashgrin', 'Rottenroot', 'Cruelwind'],
  /* the rest of the Dark Forest: shadows of bad animals from long ago */
  SHADOWNAMES: ['Gloomgrin', 'Sourheart', 'Snarlroot', 'Thornspite', 'Frostgrudge', 'Mudsneer', 'Cindersnarl', 'Bleakbite', 'Hissmoss', 'Gnarltooth', 'Duskgrumble', 'Spitevine', 'Moldmutter', 'Crackbone', 'Ironscowl', 'Sludgestep', 'Fogfury', 'Wiltwhisper', 'Dustsnap', 'Stonesulk'],
  SHADOWPOOL: { land: ['wolf', 'raven', 'redfox', 'lynx', 'hornedowl', 'blackbear', 'snappingturtle', 'leopard', 'alligator', 'komodo'], sea: ['octopus', 'hammerhead', 'whiteshark', 'orca', 'seaturtle', 'seaotter', 'dolphin'] },
  PACK: [
    { x: 'Branches crack on the left. Then on the right. Three shadows walk around you in a circle, and it gets smaller and smaller.', say: '"Look, they brought us dinner. All the clans at once!"' },
    { x: 'You hear whispers from every tree. Three more shadows drop down from the branches, without a sound.', say: '"We were leaders once. Nobody remembers our names. Soon, nobody will remember yours."' } ],
  /* ---- when somebody good dies. {n} = the name, {b} = the bad guy ---- */
  /* t = the headline, x = what happened, last = the last words, ans = your answer, why = what the clan remembers.
     land / sea = only there. Chance picks the story, the place and the clanmate */
  DEATHS: [
    { t: 'Something is wrong at camp', x: 'You run home, and the camp is very quiet. A shadow came while you were away. {n} stood in front of the den, all alone, so that nobody could hurt the little ones. And nobody did. But {n} is hurt too badly, and even the medicine {an} cannot help anymore.', last: '"Are the little ones okay?"', ans: '"Every one of them. Because of you."', why: 'Saved the little ones' },
    { t: 'The oldest one is tired', x: '{n} was old, older than anybody knew. All morning {n} lay in the warm sun and told the little ones stories. Now {n} is too tired to get up, and asks for you.', last: '"Look how big our clan is now. I am so happy that I got to see it."', ans: '"You told us every story we know."', why: 'Told the best stories' },
    { t: 'The cough came back', x: 'It started with a little cough. {n} did not tell anybody, because there was so much work to do. The medicine {an} tried every plant in the den. This time, not one of them helped.', last: '"Can you stay here until I fall asleep?"', ans: '"I will stay the whole night."', why: 'Worked hard for all of us' },
    { t: 'A battle at the border', x: 'Strangers tried to cross the border, and {n} was the only one there. {n} held them back until help came. Our land is safe. But {n} is hurt, and the healing herbs are not strong enough.', last: '"Did they get through?"', ans: '"Not one of them. You stopped them all."', why: 'Guarded our border' },
    { land: true, t: 'The big storm', x: 'The wind was so strong that it broke a tree in two. {n} saw it fall, and pushed a little one out of the way just in time. The little one does not have a scratch. But {n} did not get away.', last: '"Is the little one safe?"', ans: '"Safe and sound. You were so fast."', why: 'Was faster than a falling tree' },
    { land: true, t: 'The wild river', x: 'A little one fell into the river. Everybody screamed, but {n} jumped. {n} pushed the little one up onto the grass. The water was ice cold and very strong, and {n} was in it for too long.', last: '"I am so cold. But we got the little one out, didn\'t we?"', ans: '"Yes. The little one is already dry and warm."', why: 'Jumped into the wild river' },
    { land: true, t: 'A snake in the grass', x: 'Everybody was sick, so {n} went out alone at night to find herbs. There was a snake in the tall grass. {n} came all the way home, and did not drop a single leaf.', last: '"I got all the herbs. Will they get better now?"', ans: '"Everybody will. You did it."', why: 'Brought the herbs home' },
    { sea: true, t: 'The dark deep', x: 'A little one swam down too far, into the cold, dark deep. {n} went after it and pushed it up to the light. But it was a very long way, and {n} had no strength left.', last: '"Did the little one see the light?"', ans: '"Yes. It followed you all the way up."', why: 'Swam into the dark deep' },
    { sea: true, t: 'The strong current', x: 'The current was wild today, and it pulled the little ones away one by one. {n} swam out again and again, and brought back every single one. After the last one, {n} was too tired to swim.', last: '"Count them again. Are they all here?"', ans: '"All of them. I counted twice."', why: 'Brought everybody back' } ],
  /* in the Dark Forest. {s} = a shadow */
  BRAVE: [
    { a: 'It is very quiet. Too quiet. You do not see {s}, who is right behind you, ready to jump.', b: '{n} jumped in between, and {s} turned into smoke. You are safe. But {n} does not get up again.', why: 'Jumped in front of a shadow' },
    { a: '{s} laughs and points up. The black branches are closing over your heads like a cage!', b: '{n} held the branches open until everybody was out. Then there was no more strength left, and the branches closed. When they opened again, {n} was lying very still.', why: 'Held the black branches open' },
    { a: 'Cold, black smoke comes rolling through the trees. {s} is hiding in it, and it is coming right at the clans.', b: '{n} ran into the smoke all alone and chased {s} away, so that nobody else had to. {n} came back out of the smoke, very slowly, and lay down next to you.', why: 'Ran into the black smoke' } ],
  LASTWORDS: { guard: '"Are the little ones okay?"', brave: '"Did I do it? Are you safe?"', leader: '"I am not afraid. I had a long, good life, and I got to see you grow up."', hero: '"I gave you all nine of my lives. I would do it again, every single time."' },
  ANSWER: { guard: '"Every one of them. Because of you."', brave: '"We all are. You saved us."', leader: '"I will take care of everybody. I promise."', hero: '"You were the best leader in the world. We will never forget you."' },
  GIFTS: [['🌸', 'A flower', 'You put the flower next to {n}. It smells like spring, and like home.'], ['{food}', 'The best food from the pile', 'You give {n} the very best one. "For the long way," you say.'], ['🪶', 'A feather that flew in with the wind', 'You lay down the feather. It is as light as {n} will be tonight.']],
  /* who they can be, in places 2, 4 and 6 */
  BADPOOL: { land: [['raven', 'redfox', 'serval', 'snappingturtle', 'lemur'], ['leopard', 'wolf', 'alligator', 'mountainlion', 'harpyeagle'], ['komodo', 'jaguar', 'hippo', 'blackbear', 'lion']], sea: [['octopus', 'seaotter', 'dolphin'], ['hammerhead', 'seaturtle', 'octopus'], ['whiteshark', 'orca', 'hammerhead']] },
  BAD: [
    { x: '{n} took all the food from the den where the little ones sleep. They cried the whole night.', say: '"They are small. They cannot stop me. And neither can you."', ask: 'Give the food back!', shade: '"You! You beat me once. But shadows do not get tired."' },
    { x: '{n} told mean lies to two clans, so that they would battle each other. {n} only wanted to watch and laugh.', say: '"Friends are for weak animals. I like it better when everybody is angry."', ask: 'No more lies!', shade: '"Your new friends will leave you. Everybody leaves, in the end."' },
    { x: '{n} says that all the land belongs to {n}, and hurts everybody who says no. Even the other clans are afraid.', say: '"Kneel down, and call me your leader. Or you will be sorry."', ask: 'Never!', shade: '"I lead this forest now. Every night it grows, and soon it will eat your mountain."' } ],
  FALL: ['"You can still stop," you say. "Just go home." But {n} jumps at you one last time, misses, and falls.', '"It is over," you say. "Say sorry, and we will let you go." {n} only laughs, slips on the edge, and falls.', '"Please stop," you say. "Nobody has to get hurt." But {n} will not stop, not even now. One more wild jump, and {n} falls.'],
  DARKJOIN: [
    ['"We have battled you many times. But tonight, I stand on your side."', '"My clan is scared. I am scared too. But we came anyway."'],
    ['"Those three hurt my clan too. It has to end tonight."', '"One clan alone will lose. So nobody goes alone."'] ],
  DARKSAY: [
    [['"You are so brave to come."', '"Brave?" says {a}. "My legs are shaking!" Everybody laughs, and the forest gets a tiny bit lighter.'], ['"Tonight there are no borders."', '"No borders," says {a}. "I like how that sounds."']],
    [['"Then let\'s end it. Together."', '{a} nods. "Together. All of us, until the sun comes up."'], ['"Stay close to each other. The forest likes it when we are alone."', '"Then it will have a very bad night," says {a}.']] ],
  /* what your clanmates say when you walk past them at camp */
  KINSAY: ['"I caught my first {food} today! Well, almost."', '"Can I come with you next time? Please?"', '"I heard the big ones talk about the Dark Forest. Is it real?"', '"The little ones hid my dinner again."', '"You smell like adventure."', '"I fixed the roof. It only leaks a little now."', '"I will guard the camp. You can count on me!"', '"I had a dream about the stars. They knew your name."', '"Shh, the little ones just fell asleep. Oh. Never mind."', '"When I grow up, I want to be like you."', '"Did you see the moon last night? It looked like a claw."', '"Who ate the last one? It was not me. I promise."'],
  /* ---- the secret journey ---- */
  SIGNS: ['🌙', '⭐', '🐾', '🍃', '💧', '🔥'],
  SIGN: { '🌙': 'the moon', '⭐': 'the star', '🐾': 'the paw', '🍃': 'the leaf', '💧': 'the drop', '🔥': 'the flame' },
  LANDS: ['Faraway', 'Starhaven', 'Newhome', 'Goldenland', 'Skyland', 'Moonvalley'],
  /* paths that split. o = the three paths, the right one first. land / sea = only there */
  FORKS: [
    { x: 'Three paths! Somebody scratched words into a stone: "Walk with the morning sun on your back."', o: ['West', 'East', 'Back home'], y: 'The sun comes up in the east. If it warms your back, you are going west!' },
    { x: 'Three paths! An old sign says: "Not the left one. Not the one with flowers."', o: ['The right one, dark and quiet', 'The middle one, full of flowers', 'The left one, flat and easy'], y: 'Only one path was left. Well done!' },
    { land: true, x: 'Three paths, and footprints on every one. The old saying goes: "Follow the ones who are never alone."', o: ['Many small footprints side by side', 'One line of huge footprints', 'Two footprints, then nothing'], y: 'Many feet side by side means friends are walking together.' },
    { x: 'It is night, and you lost the way. A friend says: "Follow the star that stays in one place all night."', o: ['The North Star', 'A shooting star', 'The brightest light, which is moving'], y: 'The North Star always shows the way north. Travelers have used it for a very long time.' },
    { sea: true, x: 'Three ways to swim! An old shell says: "Go where the water gets warmer and lighter."', o: ['Up, toward the sunlight', 'Down, into the dark', 'Into the cold cave'], y: 'The sun warms the water on top first. Up was right!' },
    { land: true, x: 'Three paths, and everyone is thirsty. Which path goes to water?', o: ['The one where the grass is green and birds are singing', 'The one with cracked, dusty ground', 'The one over the bare rocks'], y: 'Green plants and birds need water, so it has to be close. You find a little stream!' }
  ],
  /* quiet talks when everyone rests. {p} = the friend's name */
  CAMPFIRE: [
    { s: '"I miss my clan," whispers {p}. "Do you think they are looking at the same moon?"', r: [['"Yes. It is the same moon everywhere."', '{p} looks up for a long time and smiles. "Then they are not so far away."'], ['"Tell me about them."', '{p} tells you about every single one, until everybody is asleep.']] },
    { s: '"What if the gate is not real?" asks {p}.', r: [['"Then we still had the best adventure."', '"That is true," says {p}. "And we have each other."'], ['"Four leaders told us. I believe them."', '{p} nods. "Me too. I just wanted to hear it from you."']] },
    { s: '"Our clans battle all the time," says {p}. "But here, you are my friend."', r: [['"We can stay friends at home, too."', '"Even when we battle?" asks {p}. "Even then," you say.'], ['"I am glad that you came."', '{p} moves a little closer, and it feels warmer right away.']] },
    { s: '"I am scared of the dark," says {p}. "Please don\'t tell anyone."', r: [['"I will stay awake until you fall asleep."', '{p} is asleep before you can count to ten.'], ['"Me too, sometimes."', '"Really? You?" {p} laughs. Now nobody is scared anymore.']] },
    { s: '"When I am old," says {p}, "I will tell little ones about this night."', r: [['"What will you tell them?"', '"That the bravest one of all snored very loudly," says {p}.'], ['"I will tell the same story, and we will check if they match!"', 'You both laugh so hard that you wake up everyone else.']] }
  ],
  ELDER: [
    { q: 'I follow you all day, and I never make a sound. At night I am gone. What am I?', o: ['Your shadow', 'Your tail', 'The wind'] },
    { q: 'The more you take away from me, the bigger I get. What am I?', o: ['A hole', 'A mountain', 'A hungry bear'] },
    { q: 'If you share me, I am not a secret anymore. If you keep me, nobody knows me. What am I?', o: ['A secret', 'A berry', 'A river'] },
    { q: 'I have a mouth, but I never eat. I run all day, but I have no legs. What am I?', o: ['A river', 'A fox', 'A cave'] }
  ],
  SILLY: ['We should move our camp far away.', 'We should sleep all day tomorrow.', 'We should give all our land away.', 'We should paint our tails blue.'],
  JOIN: ['"We felt the ground shake too. We are with you!"', '"Our clans have battled many times. But not tonight. Lead the way!"', '"You came to ask us? That was brave. We will help."', '"This land is home for all of us. Let\'s go together!"'],
  BLAME: ['"They took the {food} from our camp! We are going to battle them!"', '"They broke our den! We found it all in pieces!"'],
  TRUTH: ['"We never went there! We saw a {thief} sneak off with the {food}."', '"That was not us! A big {gust} did it. Our den fell down too."']
};
