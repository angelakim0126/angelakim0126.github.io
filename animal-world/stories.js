/* The words for the full moon gatherings and the problems the Star Ancestors warn about.
   All the names and stories here are our own. In the text, {me} is your clan, {an} your animal,
   {a} and {b} other clans, {food} the food you like, {big} the giant stranger, {water} river or current, {thief} and {gust} change under the sea.
   sea = the ending to use for ocean animals. */
window.Stories = {
  /* small talk at gatherings */
  NEWS: ['A big storm is coming.', 'The little ones in our camp are learning to hunt.', 'We heard owls all night.', 'Somebody has been leaving footprints by the border.', 'Our oldest warrior tells the best stories.', 'There is lots of food this season.', 'A little one got lost, but we found her.',
    'Our leader sneezed so loudly that the birds flew away.', 'We found a cave that echoes. It says everything twice.', 'Three new babies were born under the last moon.', 'The nights are getting colder.', 'We saw a rainbow with both ends on our land.', 'Our den flooded, so we built a better one.', 'One of us fell asleep on guard. We are not saying who.', 'We smelled a stranger near the hills.', 'Our medicine animal found a new herb. It tastes awful.', 'We watched a star fall behind the trees.', 'We tried to dig a tunnel. We dug it in a circle.'],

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
  FIRST: ['Comet', 'Maple', 'Pebble', 'Frost', 'Clover', 'Echo', 'Sunny', 'Juniper'], LAST: ['song', 'dash', 'glow', 'whirl', 'leap', 'brave'],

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
  SILLY: ['We should move our camp far away.', 'We should sleep all day tomorrow.', 'We should give all our land away.', 'We should paint our tails blue.'],
  JOIN: ['"We felt the ground shake too. We are with you!"', '"Our clans have battled many times. But not tonight. Lead the way!"', '"You came to ask us? That was brave. We will help."', '"This land is home for all of us. Let\'s go together!"'],
  BLAME: ['"They took the {food} from our camp! We are going to battle them!"', '"They broke our den! We found it all in pieces!"'],
  TRUTH: ['"We never went there! We saw a {thief} sneak off with the {food}."', '"That was not us! A big {gust} did it. Our den fell down too."']
};
