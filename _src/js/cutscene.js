// STORY WHILE YOU PLAY: cutscenes inside the levels. The screen goes cinematic (black bars), the game
// pauses, and characters talk: when a level starts, at checkpoints, when the boss shows up, and when you
// beat it. For the main game, Sudie Spectacular and Pibble Escape.
// Any key / click / tap = next line. Esc = skip the scene.
// Speakers: 'you' (your head), 'wisp' (your little lantern-ghost guide), 'narr' (the story voice),
// 'boss:<id>' (a boss from the main game or Sudie), 'pib:<id>' (a Pibble).

const STORY_MAIN = [   // the main game, act by act (10 levels each)
  { from: 1,
    intro: [['narr', 'You wake up in a graveyard. No name. No face. Just a hollow mask.'], ['wisp', 'Oh! You\'re awake! I\'m Wisp. I\'ve been waiting a LONG time for someone like you.'], ['you', '...Where am I?'], ['wisp', 'The Cursed Graveyard. Something up in the fog has been watching us. We have to get out. Follow me!']],
    talk: [['wisp', 'Stay close. The fog plays tricks.'], ['you', 'Why does it feel like someone is watching?'], ['wisp', 'Because someone IS. Keep moving.'], ['wisp', 'The gravestones move when you aren\'t looking. Don\'t look back.'], ['you', 'I think I\'m getting better at this.'], ['wisp', 'The gate at the end of the graveyard has been locked for 100 years.']],
    cp: [['wisp', 'A checkpoint! These old lanterns remember you.'], ['you', 'Something moved behind that grave...'], ['wisp', 'I used to have a face too, you know. A long time ago.'], ['wisp', 'Did you hear that? Footsteps. BIG ones.']] },
  { from: 11,
    intro: [['narr', 'Past the graveyard, every tree is covered in ice.'], ['wisp', 'B-b-brr! The Frozen Woods! My flame is shrinking!'], ['you', 'Who\'s crying out there?'], ['wisp', 'The Frozen Widow. She froze this whole forest when she lost her heart.']],
    talk: [['wisp', 'Watch your step, the ice cracks.'], ['you', 'The snow is falling... UP?'], ['wisp', 'Everything is backwards here.'], ['wisp', 'Stay near me, I\'m the only warm thing for miles.'], ['you', 'Hey Wisp, who is the one watching us?'], ['wisp', 'I... don\'t want to say its name. Not yet.']],
    cp: [['wisp', 'Warm up for a second.'], ['you', 'Those spiders are made of ice!'], ['wisp', 'Almost through the woods. I can feel it.']] },
  { from: 21,
    intro: [['narr', 'The ice cracked, and you fell. Deep, deep underground.'], ['wisp', 'Ow... are you okay? We fell SO far.'], ['you', 'I\'m fine. Where are we now?'], ['wisp', 'The Deep Below. Something huge breathes down here.']],
    talk: [['wisp', 'Those footprints are bigger than both of us.'], ['you', 'I can hear a club scraping the rocks.'], ['wisp', 'Shh! The Troll hates noise.'], ['you', 'Your light is the only light down here.'], ['wisp', 'That\'s why I glow. To help lost ones find the way.']],
    cp: [['wisp', 'Stalactites. Watch above you!'], ['you', 'It\'s getting louder...'], ['wisp', 'The Troll is close. Get ready.']] },
  { from: 31,
    intro: [['narr', 'A long climb up out of the caves. Then: ticking. Everywhere.'], ['wisp', 'The Clock Tower. Time moves wrong in here.'], ['you', 'Every gear is moving by itself.'], ['wisp', 'The Grandfather Clock runs this place. It counts down to something...']],
    talk: [['wisp', 'Tick. Tock. I hate that sound.'], ['you', 'What is the clock counting down to?'], ['wisp', 'To the moment the Watcher opens its eye all the way.'], ['you', 'The Watcher... so that\'s its name.'], ['wisp', 'I said too much. Keep climbing.']],
    cp: [['wisp', 'The pendulum! Duck!'], ['you', 'The gears speed up when I hurry.'], ['wisp', 'We\'re almost at the top of the tower.']] },
  { from: 41,
    intro: [['narr', 'The clock stopped... and the floor dropped you into fire.'], ['wisp', 'A BURNING CATHEDRAL? This place gets worse every time!'], ['you', 'There\'s someone at the altar.'], ['wisp', 'The Hollow Saint. It\'s like you, a hollow one... but it chose the Watcher.']],
    talk: [['wisp', 'Fire follows your footsteps. Keep moving!'], ['you', 'Will I turn into that Saint one day?'], ['wisp', 'Never. You have something it doesn\'t.'], ['you', 'What?'], ['wisp', 'A friend. Me! Obviously.']],
    cp: [['wisp', 'The bells are ringing by themselves.'], ['you', 'The stained glass is melting!'], ['wisp', 'Hot hot HOT! Go go go!']] },
  { from: 51,
    intro: [['narr', 'Beyond the cathedral there is nothing. No ground. No sky.'], ['wisp', 'The Void. I\'ve never been this far.'], ['you', 'There\'s a crown floating down there.'], ['wisp', 'The Void King. He\'s the Watcher\'s right hand. If we beat him... maybe we can see the Watcher\'s face.']],
    talk: [['wisp', 'Don\'t look down. There IS no down.'], ['you', 'The stones float farther apart every jump.'], ['wisp', 'Stars are blinking out... the King knows we\'re here.'], ['you', 'Then let\'s not keep him waiting.']],
    cp: [['wisp', 'A tiny bit of solid ground. Rest.'], ['you', 'I can feel the bottom of everything.'], ['wisp', 'This is it. The King is close.']] },
  { from: 61,
    intro: [['narr', 'With the Void King gone, a crack of light appeared far above.'], ['wisp', 'LIGHT! Real light! Climb, climb, CLIMB!'], ['you', 'Ugh, it smells like a swamp up here.'], ['wisp', 'The Mire. A Hag brews poison here for the Watcher.']],
    talk: [['wisp', 'Bubbles. Don\'t touch the bubbles.'], ['you', 'Something old is moving in the mud.'], ['wisp', 'I can smell her brew from here. Yuck.'], ['you', 'We\'re getting closer to the surface, right?'], ['wisp', 'Closer. But the Watcher won\'t let us leave easily.']],
    cp: [['wisp', 'The bog gurgles... keep going.'], ['you', 'My feet are sinking!'], ['wisp', 'Jump! JUMP!']] },
  { from: 71,
    intro: [['narr', 'Carnival music, in the middle of nowhere.'], ['wisp', 'A carnival? Here? That can\'t be good.'], ['you', 'Someone is laughing. A LOT.'], ['wisp', 'Mr. Giggles. Whatever you do... don\'t laugh back.']],
    talk: [['wisp', 'The carousel is spinning with no one on it.'], ['you', 'These balloons keep floating toward me.'], ['wisp', 'HA HA HA. That laugh is giving me the creeps.'], ['you', 'Wisp, are you scared?'], ['wisp', 'Me? Scared? ...A little.']],
    cp: [['wisp', 'Prize booth! Too bad it\'s all cursed.'], ['you', 'The laughing is getting closer.'], ['wisp', 'The big top is just ahead.']] },
  { from: 81,
    intro: [['narr', 'The tents folded into darkness. The moon turned red.'], ['wisp', 'The Blood Moon... the Watcher is getting angry.'], ['you', 'The ground is a giant chessboard.'], ['wisp', 'The Living Board. You can\'t slash your way out of this one. You\'ll have to THINK.']],
    talk: [['wisp', 'Pawns are marching. Watch them.'], ['you', 'Knights jump in an L. Got it.'], ['wisp', 'The red moon is staring right at us.'], ['you', 'Let it stare.']],
    cp: [['wisp', 'Safe square! For now.'], ['you', 'I can see the King at the end.'], ['wisp', 'Checkmate is the only way through.']] },
  { from: 91,
    intro: [['narr', 'An old battlefield. Thick fog. Rusted metal.'], ['wisp', 'The War Fog. Something heavy rolls around out there.'], ['you', 'There\'s nobody driving it, is there.'], ['wisp', 'The Iron Beast. A haunted tank. The Watcher\'s last guard before the sun.']],
    talk: [['wisp', 'Shells whistling! Heads down!'], ['you', 'Fresh treads in the mud.'], ['wisp', 'A red light, glowing in the fog...'], ['you', 'Level 100 is close. I can feel it.']],
    cp: [['wisp', 'Hide in the trench for a sec.'], ['you', 'The ground is shaking.'], ['wisp', 'Here it comes!']] },
  { from: 101,
    intro: [['narr', 'The sun came up. And then something ATE it.'], ['wisp', 'Everything went dark! I... I\'m the only light left!'], ['you', 'Then stay close, and I\'ll keep you safe this time.'], ['wisp', 'The Light Eater. It swallows every light. Including me, if it can.']],
    talk: [['wisp', 'Memorize the path before the lights go out!'], ['you', 'I can barely see my own hands.'], ['wisp', 'Something just swallowed that lantern...'], ['you', 'It won\'t swallow you. I promise.']],
    cp: [['wisp', 'Light! A tiny bit of light!'], ['you', 'Almost there.'], ['wisp', 'It\'s hungry. I can feel it.']] },
  { from: 111,
    intro: [['narr', 'The lights came back. Ahead stands a huge mansion.'], ['wisp', 'Is that where the Watcher lives?'], ['you', 'There\'s a ghost butler at the door.'], ['wisp', '"The master will see you now"... gulp.']],
    talk: [['wisp', 'These halls go on forever.']], cp: [['wisp', 'So many doors...']] },
];
const STORY_MAIN_BOSS = {
  watcher: { intro: [['narr', 'A huge gallery. Every portrait turns to look at you... and the biggest one OPENS ITS EYE.'], ['wisp', 'THE WATCHER. It has been watching us since Level 1!'], ['boss:watcher', 'I see you... I have ALWAYS seen you.'], ['you', 'Then watch THIS.']],
    end: [['narr', 'The giant eye cracks and closes for good. The portraits stop staring.'], ['wisp', 'We did it... the WHOLE world is free!'], ['you', 'Hallow Heads: BEATEN.']] },
  warden: { intro: [['boss:warden', 'NONE LEAVE THE GRAVEYARD.'], ['wisp', 'The Grave Warden! It guards the gate!'], ['you', 'Then I\'m going through it.']], end: [['wisp', 'You did it! The gate is open!'], ['you', 'Something in the fog just... blinked.']] },
  widow: { intro: [['boss:widow', 'Who dares walk in MY snow?'], ['you', 'Someone who wants to go home.'], ['wisp', 'Dodge the icicles!']], end: [['narr', 'The Frozen Widow falls... and the ice cracks beneath you.'], ['wisp', 'Uh oh. UH OH. WE\'RE FALLIIIING!']] },
  troll: { intro: [['boss:troll', 'TROLL SMASH LITTLE MASK!'], ['wisp', 'Don\'t let it touch you!']], end: [['wisp', 'It\'s down! Listen... ticking. Far below.'], ['you', 'Then that\'s where we\'re going.']] },
  clock: { intro: [['boss:clock', 'Your TIME... is UP.'], ['you', 'Not yet it isn\'t.']], end: [['narr', 'The Grandfather Clock stops. The floor gives way to fire below.'], ['wisp', 'Why does the floor ALWAYS give way?!']] },
  saint: { intro: [['boss:saint', 'Join the Watcher, hollow one. Like I did.'], ['you', 'No thanks. I\'ve got a friend.'], ['wisp', 'Aww! ...Now FIGHT!']], end: [['wisp', 'The Saint burned out. Beyond it... nothing.'], ['you', 'The Void.']] },
  voidking: { intro: [['boss:voidking', 'You stand at the bottom of everything. And here you will STAY.'], ['wisp', 'This is it. Good luck.']], end: [['narr', 'The Void King is gone. Far above, a crack of light.'], ['wisp', 'We can climb out! WE CAN CLIMB OUT!']] },
  hag: { intro: [['boss:hag', 'Hehehe... a fresh hollow for my brew!'], ['you', 'Gross. No.']], end: [['wisp', 'She sank into the bog. Wait... is that carnival music?']] },
  giggles: { intro: [['boss:giggles', 'HA HA HA! Want to see a TRICK?'], ['wisp', 'Don\'t laugh. DON\'T LAUGH.']], end: [['narr', 'Mr. Giggles stops laughing. The tents fold into darkness.'], ['wisp', 'The moon... it\'s turning red.']] },
  tank: { intro: [['narr', 'The Iron Beast rumbles out of the fog. Nobody is inside.'], ['wisp', 'Jump the shockwaves!']], end: [['narr', 'The Iron Beast rolls to a stop. The fog lifts. The sun is coming up.'], ['wisp', 'LEVEL 100! You\'re a LEGEND!']] },
  lighteater: { intro: [['boss:lighteater', 'Your little flame looks... DELICIOUS.'], ['you', 'Back off. Wisp is with me.']], end: [['narr', 'The Light Eater bursts, and every light it swallowed flies home.'], ['wisp', 'I can see! And you kept your promise.']] },
};
const STORY_SUDIE = {
  intro: [null,
    [['narr', 'First day back at SUDIE. The doors slam shut behind you.'], ['you', 'Uh... why is everyone acting weird today?'], ['narr', 'Your phone buzzes. A text from Nathan: "come to the gym. if u dare 😈"']],
    [['narr', 'The gym is shaking from bass.'], ['you', 'Nathan? Is that you?']],
    [['narr', 'Comic pages and broken pencils everywhere.'], ['you', 'Ben was definitely here.'], ['narr', 'Somewhere, a dog barks. Then a cat. Then... a hamster?']],
    [['narr', 'Ben is waiting at the end of the hall with his pets and a microphone.'], ['you', 'Oh no. Not the mic.']],
    [['narr', 'Takis dust covers the floor.'], ['you', 'It\'s so spicy in here my eyes are watering.']],
    [['narr', 'Silas steps out holding a GIANT Taki sword.'], ['you', 'Where do you even GET a sword that big?']],
    [['narr', 'The gym doors are open. Baseballs roll across the floor.'], ['you', 'Somebody has been training. Hard.']],
    [['narr', 'A boxing bell rings. Ding ding.'], ['you', 'Oliver. Of course.']],
    [['narr', 'Pink sticky notes cover every locker: "lol", "go away", "ur annoying".'], ['you', 'I know EXACTLY who wrote these.']],
    [['narr', 'Lucy is tapping her pencil on a locker. Tap. Tap. Tap.'], ['you', 'Please stop tapping.']],
    [['narr', 'The playground is empty and the swings are moving by themselves.'], ['you', 'Who stacked all these cardboard boxes?']],
    [['narr', 'Calvin is sitting on a mountain of boxes. Every box has an insult written on it.'], ['you', 'Calvin, that\'s a LOT of boxes.']],
    [['narr', 'This hallway is SO quiet.'], ['you', 'Too quiet...'], ['narr', 'Then a scream shakes every window in the school.']],
    [['narr', 'Besoo is standing in the middle of the hall, taking a deep breath.'], ['you', 'Oh no. He\'s going to scream again.']],
    [['narr', 'The hallway smells SPICY. There are Taki bags everywhere.'], ['you', 'Who eats this many Takis?!']],
    [['narr', 'Beni is sitting on a pile of Taki bags, curled up like he\'s about to roll.'], ['you', 'Beni... don\'t roll at me.']],
    [['narr', 'The library. Chess boards on every table and a Chromebook cart with no Chromebooks left.'], ['you', 'Where did all the Chromebooks go?']],
    [['narr', 'Noah is standing on a table, holding a chess piece in each hand.'], ['you', 'Noah, those are for PLAYING chess!']],
    [['narr', 'Pink hearts are taped to every locker in this hallway.'], ['you', 'Who decorated?? It\'s not even Valentine\'s Day.']],
    [['narr', 'James is leaning on a locker, fixing his hair.'], ['you', 'James... why are you looking at me like that?']],
    [['narr', 'BOOM. BOOM. The floor cracks from end to end.'], ['you', 'Something BIG is walking around up there.']],
    [['narr', 'Jeffery. As tall as a skyscraper. He looks down at you.'], ['you', 'Hey Jeffery... how\'s the weather up there?']],
  ],
  cp: [['narr', '📱 New text from the group chat: "where r u??"'], ['you', 'Almost through this hallway.'], ['narr', 'A hall monitor sign falls off the wall.'], ['you', 'This school is falling apart!'], ['narr', '📱 Ben: "the pets miss u"'], ['you', 'Note to self: never be late to class again.'], ['narr', 'The lockers rattle as you run past.'], ['you', 'I can hear the next boss from here.']],
  boss: {
    editgod: { intro: [['boss:editgod', 'Yo. Welcome to the PHONK zone.'], ['you', 'Nathan, turn it DOWN!'], ['boss:editgod', 'Nah. Turn it UP.']], end: [['boss:editgod', 'Okay... you\'re actually good.'], ['you', 'Told you.']] },
    ben: { intro: [['boss:ben', 'Rosie! Ralph! MJ! GET \'EM!'], ['you', 'Ben, your pets are not weapons!'], ['boss:ben', 'They are today.']], end: [['boss:ben', 'Fine. You can pass.'], ['narr', 'Rosie licks your face.']] },
    silas: { intro: [['boss:silas', 'Behold. The Taki sword.'], ['you', 'That\'s literally a giant snack.'], ['boss:silas', 'A giant snack that HURTS.']], end: [['narr', 'The Taki sword crumbles. Silas eats a piece.'], ['boss:silas', '...Worth it.']] },
    oliver: { intro: [['boss:oliver', 'Gloves on. Let\'s go.'], ['you', 'Oliver, you\'re the strongest kid in school!'], ['boss:oliver', 'Yep.']], end: [['boss:oliver', 'Respect.'], ['narr', 'Oliver bumps your fist. Now the strongest kid in school is on your side.']] },
    lucy: { intro: [['boss:lucy', 'Ew. What are YOU doing here?'], ['you', 'Just trying to get to class, Lucy.'], ['boss:lucy', 'Whatever. Catch!']], end: [['boss:lucy', 'Ugh. FINE. Go.'], ['you', 'That was the most annoying fight of my life.']] },
    calvin: { intro: [['boss:calvin', 'POOPY HEAD! Catch THIS!'], ['you', 'Calvin, we\'re not in kindergarten anymore!']], end: [['boss:calvin', 'I... I ran out of boxes.'], ['you', 'And out of insults!']] },
    james: { intro: [['boss:james', 'Hey. You look nice today.'], ['you', 'Uh... thanks?'], ['boss:james', 'Let me RIZ you up. BOOM, CAROLINE!']], end: [['boss:james', 'Okay, okay. You\'ve got more rizz than me.'], ['narr', 'James fixes his hair one last time.']] },
    noah: { intro: [['boss:noah', 'Your move.'], ['you', 'Uh... I don\'t play chess.'], ['boss:noah', 'Then you already lost. BOOM, OLIVIA!']], end: [['boss:noah', 'Good game. Checkmate... on me.'], ['narr', 'Noah tips over his king.']] },
    beni: { intro: [['boss:beni', 'Want a Taki?'], ['you', 'Uh... sure?'], ['boss:beni', 'TOO BAD! ROLL OUT!']], end: [['boss:beni', 'Okay okay, you win. Here, have a Taki.'], ['narr', 'It\'s the spiciest Taki you\'ve ever eaten.']] },
    besoo: { intro: [['boss:besoo', '...'], ['you', 'Besoo? You okay?'], ['boss:besoo', 'AAAAAAAAAAAAAAAAAAAH!!!']], end: [['narr', 'Besoo runs out of air. He gives you a tiny nod.'], ['you', 'My ears are still ringing.']] },
    jeffery: { intro: [['boss:jeffery', 'Hey little guy.'], ['you', 'JEFFERY, you\'re HUGE!'], ['boss:jeffery', 'Watch my shadow. That\'s where I stomp.']], end: [['narr', 'Jeffery sits down and the whole school shakes as he laughs.'], ['narr', 'Every friend you fought comes out to cheer. You RUN Sudie now.']] },
  },
};
const STORY_PIBBLE_BOSS = {
  geeble: { intro: [['pib:geeble', 'Gneeb... GNARP!'], ['you', 'Is that... an alien Pibble?!'], ['pib:geeble', 'GNARP GNARP! *crackle*']], end: [['pib:geeble', 'gnarp... :('], ['narr', 'Geeble floats back up into his UFO.']] },
  pibble: { intro: [['pib:pibble', 'I am Pibble. WASH MY BELLY.'], ['you', 'Uh... no?'], ['pib:pibble', 'WASH. MY. BELLYYYY!']], end: [['pib:pibble', 'My belly... is clean...'], ['you', 'You\'re welcome?']] },
  profpibble: { intro: [['pib:profpibble', 'Class is in session. Take your seat.'], ['you', 'I\'m not here for class!'], ['pib:profpibble', 'Then you FAIL.']], end: [['pib:profpibble', 'Hmph. A+... I suppose.']] },
  washpibble: { intro: [['pib:washpibble', 'I cannot tell a lie... you are NOT getting past me.'], ['you', 'Watch me.']], end: [['pib:washpibble', 'I cannot tell a lie... you won.']] },
  profwash: { intro: [['pib:profwash', 'Wig AND cap. Glasses AND buttons. I am the FINAL Pibble.'], ['you', 'Final Pibble of THIS dimension, maybe.'], ['pib:profwash', 'Your escape ends HERE.']], end: [['pib:profwash', '...Would you wash my belly?'], ['narr', 'You wash it. A portal opens. You jump through... into somewhere even weirder.']] },
  gmail: { intro: [['narr', '"What kind of Pibble is this?"'], ['pib:gmail', 'This is GMAIL. You\'ve got MAIL!']], end: [['pib:gmail', 'Inbox... zero...']] },
  handheld: { intro: [['pib:handheld', '*tiny squeak*'], ['you', 'Aww, he\'s so small. Wait. Why is the hand making a fist?']], end: [['narr', 'The giant hand opens and gently sets the tiny Pibble down.']] },
  tpose: { intro: [['pib:tpose', 'STOP FIGHTING!!!'], ['you', 'I\'m not fighting!'], ['pib:tpose', 'STOP FIGHTING!!!']], end: [['pib:tpose', 'stop... fighting...'], ['you', 'Okay, okay. I stopped.']] },
  jotchua: { intro: [['pib:jotchua', 'HEHEHEHEHE!'], ['you', 'Why is your mouth so BIG?']], end: [['pib:jotchua', 'hehe... good game.']] },
  earbuds: { intro: [['pib:earbuds', '*vibing to the music*'], ['you', 'Hey! Can you hear me?'], ['pib:earbuds', 'Can\'t hear you. TURN IT UP!']], end: [['pib:earbuds', 'That was... better in the dark.']] },
  djpibble: { intro: [['pib:djpibble', 'WASH MY BELLAY, YEAHHH!'], ['you', 'This is a club now?!'], ['pib:djpibble', 'DROP THE BASS!']], end: [['pib:djpibble', 'That\'s the end of the set. Goodnight!']] },
  sypau: { intro: [['pib:sypau', '...'], ['you', 'Hi?'], ['pib:sypau', 'SYPAU.']], end: [['pib:sypau', '...respect.']] },
  mafia: { intro: [['pib:mafia', 'You been causing trouble in MY Pibbleverse?'], ['you', 'Just passing through.'], ['pib:mafia', 'Nobody just passes through.']], end: [['pib:mafia', 'Alright, alright. You got guts, kid.']] },
  mystery: { intro: [['narr', 'What kind of Pibble is this?'], ['pib:mystery', 'Even I don\'t know!']], end: [['pib:mystery', 'I finally know what I am... a LOSER. Aw.']] },
  ghost: { intro: [['you', 'Everyone said you were gone!'], ['pib:ghost', 'IT WAS A RUMOR! I\'M FINE! ...I\'m just a little see-through!']], end: [['pib:ghost', 'Tell everyone I\'m NOT gone, okay?']] },
  pitbull: { intro: [['pib:pitbull', 'Before the memes... there was ME.'], ['you', 'The ORIGINAL Pibble.'], ['pib:pitbull', 'Let\'s finish this.']], end: [['narr', 'Pitbull Pibble rolls onto his back. Every Pibble you fought comes out for belly rubs.'], ['narr', 'They open the last portal home. You ESCAPED!']] },
};
const STORY_HEIST_BOSS = {
  drone: { intro: [['boss:drone', 'INTRUDER DETECTED. STAY IN THE LIGHT.'], ['you', 'Yeah, no thanks.']], end: [['narr', 'The drone sputters and drops a map: the docks.']] },
  gator: { intro: [['boss:gator', 'GRRRR. Nobody touches the boat.'], ['dani', 'Is that alligator wearing a CROWN?! Only in Palm Bay...']], end: [['narr', 'The Gator King sinks into the swamp. A card floats up: THE KINGPIN, Palm Tower.']] },
  kingpin: { intro: [['boss:kingpin', 'You and your little partner came all this way... for a FLAMINGO?'], ['dani', 'It\'s the GOLDEN Flamingo. Hand it over.']], end: [['boss:kingpin', 'Fine! Take the bird!'], ['narr', 'You catch the Golden Flamingo and parachute over the neon city. Palm Bay is saved!']] },
};
const STORY_PIBBLE_CP = [['you', 'These jumps are SO hard.'], ['narr', 'Somewhere, a Pibble barks.'], ['you', 'Does anything here NOT smell like puppy shampoo?'], ['narr', 'A soap bubble pops right next to your head.'], ['you', 'I just need to find the next portal.'], ['narr', 'You hear "wash my belly" echoing in the distance.']];

const Cutscene = {
  lines: [], i: 0, shown: 0, on: false, bars: 0,
  seen: new Set(),
  // FEWER CUTSCENES: each scene plays once (not again after dying or replaying), only on levels you haven't beaten,
  // and it's kept short.
  once(key, lines, max) {
    const g = typeof Game !== 'undefined' ? Game : null;
    if (!g || !g.def || (Save.data.levels || {})['l' + g.def.number] || this.seen.has(key)) return;
    this.seen.add(key); this.play((lines || []).filter(Boolean).slice(0, max));
  },
  play(lines) {
    lines = (lines || []).filter(Boolean); if (!lines.length || (typeof Game !== 'undefined' && Game.mp)) return;
    this.lines = lines; this.i = 0; this.shown = 0; this.on = true;
  },
  next() { const L = this.lines[this.i]; if (!L) { this.on = false; return; } if (this.shown < L[1].length) { this.shown = L[1].length; return; } this.i++; this.shown = 0; if (this.i >= this.lines.length) this.on = false; },
  skip() { this.on = false; },
  step(dt) { this.bars = Math.min(1, this.bars + dt * 4); const L = this.lines[this.i]; if (L) this.shown = Math.min(L[1].length, this.shown + dt * 48); },
  // ---- which story goes where ----
  mode(g) { const d = g.def; if (!d || g.mp || d.holiday || d.mania || d.custom) return null; if (d.sudie2) return 'sudie2'; if (d.sudie) return 'sudie'; if (d.pibble) return 'pibble'; if (d.heist) return 'heist'; if (d.number >= 1 && d.number <= 111) return 'main'; if (d.number >= 121 && d.number <= 140) return 'main2'; return null; },
  act(n) { let a = STORY_MAIN[0]; for (const x of STORY_MAIN) if (n >= x.from) a = x; return a; },
  levelStart(g, resumed) {
    const m = this.mode(g); if (!m || resumed) return;
    const d = g.def;
    const key = 'start' + d.number;
    if (m === 'main') { const a = this.act(d.number), k = d.number - a.from; if (k === 0) this.once(key, a.intro, 3); else if (k % 3 === 1) this.once(key, [a.talk[k % a.talk.length]], 1); }   // a short line only every few levels
    if (m === 'sudie') this.once(key, STORY_SUDIE.intro[d.sudie], 2);
    if (m === 'sudie2') this.once(key, STORY_SUDIE2.intro[d.sudie2], 3);
    if (m === 'heist') this.once(key, [['narr', HEIST_LEVELS[d.heist - 1].story], d.heist === 1 ? ['dani', 'I\'m Dani. You run, I drive. Let\'s get that flamingo back.'] : null, d.heist === 5 ? ['dani', 'Docks. Keep your head down, the cops are everywhere.'] : null, d.heist === 10 ? ['dani', 'Palm Tower. This is it, partner.'] : null], 2);
    if (m === 'pibble') { const S = PIBBLE_LEVELS[d.pibble - 1]; this.once(key, [['narr', S.story], d.pibble === 11 ? ['you', 'Wait... I escaped. Why are there MORE Pibbles?'] : ['you', S.boss ? 'Here we go...' : ['Okay. Hard parkour. I got this.', 'No falling. No falling. No falling.', 'One jump at a time.'][d.pibble % 3]]], 1); }
  },
  checkpoint(g, n) {
    return;   // (checkpoint scenes removed: fewer cutscenes)
    const m = this.mode(g); if (!m || n > 2) return;   // a little story at the first 2 checkpoints
    const d = g.def, k = (d.number * 3 + n) | 0;
    if (m === 'main') { const a = this.act(d.number); this.play([a.cp[k % a.cp.length]]); }
    if (m === 'sudie') this.play([STORY_SUDIE.cp[k % STORY_SUDIE.cp.length]]);
    if (m === 'pibble') this.play([STORY_PIBBLE_CP[k % STORY_PIBBLE_CP.length]]);
  },
  key(m, id) {
    if (m === 'sudie') return STORY_SUDIE.boss[id];
    if (m === 'sudie2') return STORY_SUDIE2.boss[id];
    if (m === 'pibble') return STORY_PIBBLE_BOSS[id];
    if (m === 'heist') return STORY_HEIST_BOSS[id];
    return STORY_MAIN_BOSS[id];
  },
  bossStart(g) {
    const m = this.mode(g), A = g.def.arena; if (!m) return;
    const id = this.bossId(g); const S = this.key(m, id); if (S) this.once('boss' + g.def.number, S.intro, 2);
  },
  bossDown(g) { const m = this.mode(g); if (!m) return; const S = this.key(m, this.bossId(g)); if (S) this.once('down' + g.def.number, S.end, 1); },
  bossId(g) {
    const d = g.def;
    if (d.sudie2) return SUDIE2_LEVELS[d.sudie2 - 1].boss;
    if (d.sudie) return SUDIE_LEVELS[d.sudie - 1].boss;
    if (d.pibble) return PIBBLE_LEVELS[d.pibble - 1].boss;
    if (d.heist) return HEIST_LEVELS[d.heist - 1].boss;
    const B = BOSSES[d.number]; return B && B.id;
  },
  // ---- drawing ----
  draw(ctx, t) {
    if (!this.on) { this.bars = Math.max(0, this.bars - 0.08); if (this.bars <= 0) return; }
    const bh = 52 * this.bars;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VIEW_W, bh); ctx.fillRect(0, VIEW_H - bh, VIEW_W, bh);
    const L = this.on && this.lines[this.i]; if (!L) { ctx.restore(); return; }
    const who = L[0], narr = who === 'narr', bx = 40, bw = VIEW_W - 80, by = VIEW_H - 150, bhh = 118;
    ctx.fillStyle = 'rgba(14,8,28,0.92)'; Draw.rr(ctx, bx, by, bw, bhh, 14); ctx.fill();
    ctx.strokeStyle = narr ? 'rgba(255,255,255,0.35)' : '#c8a0ff'; ctx.lineWidth = 2; Draw.rr(ctx, bx, by, bw, bhh, 14); ctx.stroke();
    let tx = bx + 22;
    if (!narr) {   // portrait
      ctx.save(); ctx.beginPath(); ctx.arc(bx + 62, by + 59, 44, 0, Math.PI * 2); ctx.fillStyle = '#2a1a4a'; ctx.fill(); ctx.clip();
      try { this.portrait(ctx, who, bx + 62, by + 59, t); } catch (e) { /* just a picture */ }
      ctx.restore();
      ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 62, by + 59, 44, 0, Math.PI * 2); ctx.stroke();
      tx = bx + 122;
      ctx.fillStyle = '#ffd23a'; ctx.font = '900 18px Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(this.name(who), tx, by + 14);
    }
    ctx.fillStyle = narr ? '#e8e0ff' : '#ffffff'; ctx.font = `${narr ? 'italic 700' : '700'} 18px Nunito, sans-serif`; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    const text = L[1].slice(0, Math.floor(this.shown)), maxW = bx + bw - 24 - tx;
    let y = narr ? by + 22 : by + 42, line = '';
    for (const w of text.split(' ')) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, tx, y); y += 24; line = w; } else line = test; }
    if (line) ctx.fillText(line, tx, y);
    ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + Math.sin(t * 5) * 0.3) + ')'; ctx.font = '800 12px Nunito, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(this.shown >= L[1].length ? '▶ any key / tap  ·  Esc = skip' : '', bx + bw - 16, by + bhh - 22);
    ctx.restore();
  },
  name(who) {
    if (who === 'you') return 'You'; if (who === 'wisp') return 'Wisp'; if (who === 'dani') return 'Dani (your partner)';
    const [k, id] = who.split(':');
    if (k === 'pib') { const D = typeof PIBBLE2 !== 'undefined' && PIBBLE2[id]; if (D) return D.name; const L = PIBBLE_LEVELS.find((x) => x.boss === id); return L ? L.name : 'Pibble'; }
    const S = SUDIE_LEVELS.find((x) => x.boss === id); if (S) return S.name;
    const HS = typeof HEIST_LEVELS !== 'undefined' && HEIST_LEVELS.find((x) => x.boss === id); if (HS) return HS.name;
    for (const B of Object.values(BOSSES)) if (B.id === id) return B.name;
    return id.toUpperCase();
  },
  portrait(ctx, who, x, y, t) {
    if (who === 'you') { ctx.translate(x, y + 4); ctx.scale(3.4, 3.4); drawHead(ctx, Save.data.equipped, t, {}); return; }
    if (who === 'dani') {   // Dani, your Palm Bay heist partner: our own character (curly hair, gold hoops, aviators on her head)
      ctx.translate(x, y + 10); ctx.scale(3.2, 3.2);
      ctx.fillStyle = '#2a1410'; Draw.ell(ctx, 0.5, 1, 13, 14); for (let i = 0; i < 9; i++) Draw.circ(ctx, -11 + i * 2.8, -9 + Math.sin(i * 1.7) * 1.4, 3.4);
      ctx.fillStyle = '#b8784a'; Draw.ell(ctx, 0.5, 0, 9.5, 11);
      ctx.fillStyle = '#1a1010'; Draw.circ(ctx, -3, -0.5, 1.2); Draw.circ(ctx, 4, -0.5, 1.2);
      ctx.fillStyle = '#b84a5a'; Draw.ell(ctx, 0.8, 5.4, 2.6, 1.1);
      ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(-9.6, 6, 2.4, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(10.6, 6, 2.4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(40,30,20,0.85)'; ctx.beginPath(); ctx.ellipse(-3, -8.5, 3.2, 2.2, 0, 0, Math.PI * 2); ctx.ellipse(4, -8.5, 3.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      return;
    }
    if (who === 'wisp') {   // a little lantern-ghost flame
      ctx.translate(x, y + 8); setGlow(ctx, '#7ad8ff', 20); ctx.fillStyle = '#bfeaff';
      ctx.beginPath(); ctx.moveTo(0, -36 + Math.sin(t * 6) * 3); ctx.quadraticCurveTo(26, -8, 20, 12); ctx.quadraticCurveTo(0, 28, -20, 12); ctx.quadraticCurveTo(-26, -8, 0, -36 + Math.sin(t * 6) * 3); ctx.fill(); clearGlow(ctx);
      ctx.fillStyle = '#1a2a4a'; Draw.ell(ctx, -7, 2, 3.5, 5); Draw.ell(ctx, 7, 2, 3.5, 5); ctx.strokeStyle = '#1a2a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 10, 5, 0.2, Math.PI - 0.2); ctx.stroke();
      return;
    }
    const [k, id] = who.split(':');
    if (k === 'pib') { const B = new PIBBLE_BOSS_CLASSES[id](0, 0, { x1: 0, x2: 9, floorY: 0, ceilY: 0 }); ctx.translate(x - 8, y + 10); ctx.scale(1.15, 1.15); drawPibbleFace(ctx, B.look, t, false); return; }
    const A = { x1: 0, x2: 2000, floorY: 400, ceilY: 0 }, B = new (bossClass(id))(0, 0, A); B.state = 'idle'; B.facing = 1; B.x = 0; B.y = 200 - B.h; B.lineT = 0;
    const s = 3.2 * 128 / B.h; ctx.translate(x, y + 70); ctx.scale(s, s); ctx.translate(-(B.x + B.w / 2), -(B.y + B.h - 124 * B.h / 128)); B.draw(ctx, t);
  },
};
Input.onKey((e) => { if (!Cutscene.on) return; if (e.code === 'Escape') Cutscene.skip(); else Cutscene.next(); });
addEventListener('pointerdown', (e) => { if (Cutscene.on && e.target && e.target.id === 'game') Cutscene.next(); });
