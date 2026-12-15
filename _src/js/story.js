// SUDIE STORY MODE: your OWN story. Every Sudie level you beat writes a new chapter, and the chapter
// changes with how YOU played it: which head you wore, how many times you fell, how fast you were,
// how many tokens you grabbed, and how many tries it took. Read it all in "My Sudie Story".
const Story = {
  get data() { const d = Save.data; return d.story || (d.story = {}); },
  // called when you beat a Sudie level
  record(i, stats) {
    const s = this.data, old = s[i];
    const h = HEADS.find((x) => x.id === Save.data.equipped) || (Save.data.fused || []).find((x) => x.id === Save.data.equipped);
    const tries = (old ? old.tries : 0) + 1 + (stats.deaths || 0);
    s[i] = { head: h && h.name ? h.name : 'a mask', deaths: stats.deaths || 0, time: Math.round(stats.time || 0), tokens: stats.shards || 0, total: Game.shardTotal || 0, tries, wins: (old ? old.wins : 0) + 1, at: old ? old.at : Date.now() };
    Save.write();
  },
  trim() { const s = this.data, L = Save.data.levels || {}; for (const k of Object.keys(s)) if (!L['l' + (SUDIE_FIRST + +k - 1)]) delete s[k]; Save.write(); },
  // little phrases that depend on how you played
  how(c) {
    if (c.deaths === 0) return 'without falling even once. Not a single scratch';
    if (c.deaths <= 2) return `after slipping ${c.deaths === 1 ? 'one time' : 'twice'}, but you shook it off fast`;
    if (c.deaths <= 6) return `after ${c.deaths} falls. Every time you went down, you got right back up`;
    return `after ${c.deaths} falls. Most kids would have given up. You didn't`;
  },
  speed(c) { return c.time < 60 ? 'like a lightning bolt' : c.time < 150 ? 'at a good fast pace' : c.time < 300 ? 'taking your time, step by step' : 'slowly and carefully, checking every corner'; },
  loot(c) { if (!c.total) return ''; const p = c.tokens / c.total; return p >= 0.99 ? ` You grabbed EVERY token in the hall (${c.tokens}).` : p >= 0.6 ? ` Your pockets jingled with ${c.tokens} tokens.` : c.tokens > 0 ? ` You scooped up ${c.tokens} tokens on the way.` : ' You ran right past the tokens. No time for that!'; },
  again(c) { return c.wins > 1 ? ` (You've beaten this part ${c.wins} times now. The hall knows your footsteps.)` : ''; },
  CH: [
    { t: 'The First Bell', w: (c) => `The bell rang and the doors of Sudie slammed shut behind you. The hallway was long, the lockers were green, and something was WRONG with this school. You, wearing ${c.head}, ran the first hall ${c.sp} and made it ${c.how}.` },
    { t: 'The Phonk Gets Loud', w: (c) => `Bass shook the lockers. Baby Phonk stood at the end of the hall, iPads spinning around him like satellites. You fought ${c.how}, and when he grew up into Adult Phonk you STILL didn't back down. The music finally stopped. Nathan nodded: "Okay... you're actually good."` },
    { t: 'Pencil Rain', w: (c) => `The next hall was covered in comic pages and broken pencils. Someone had been here first. You crossed it ${c.sp}, ${c.how}. Down the hall you heard a dog bark. Then a cat. Then a hamster?` },
    { t: 'Ben and the Flying Pets', w: (c) => `Ben laughed and threw Rosie, Ralph and MJ right at you. Then the mic came out. You dodged comics and encores ${c.how}, and when the last note faded Ben dropped the mic for real. "Fine. You can pass," he said, petting Rosie.` },
    { t: 'The Snack Hall', w: (c) => `Takis dust covered the floor of the next hall, and it was spicy in the air. You ran through it ${c.sp}, ${c.how}. A giant orange shadow moved behind the door ahead.` },
    { t: 'The Taki Sword', w: (c) => `Silas swung a GIANT Taki sword and threw Emmas that bit. You fought ${c.how}. The sword cracked into crumbs, and Silas just shrugged and ate a piece. "Worth it," he said.` },
    { t: 'The Gym Doors', w: (c) => `The gym doors were open and baseballs rolled across the floor. Somebody had been training. You got through ${c.sp}, ${c.how}. A bell rang... like a boxing bell.` },
    { t: 'Fastballs and Fists', w: (c) => `OLIVER. The boxer. The pitcher. Fastballs flew so fast they whistled. You fought him ${c.how}. When it was over he bumped your fist. "Respect." Now you had the strongest kid in school on your side.` },
    { t: 'The Sticky Note Hall', w: (c) => `Pink sticky notes were stuck on every locker. "You're annoying." "Go away." "lol." You ran past them ${c.sp}, ${c.how}. You knew who wrote them.` },
    { t: '5th Grade Trauma', w: (c) => `Lucy tapped, poked, love-bombed and pencil-whacked. It was the most ANNOYING fight of your life, and you won it ${c.how}. She rolled her eyes. "Whatever." But she let you pass.` },
    { t: 'Recess Is Over', w: (c) => `The playground was empty and the swings moved by themselves. You crossed it ${c.sp}, ${c.how}. Cardboard boxes were stacked high by the next door, each one labeled with crayon.` },
    { t: 'Kindergarten Insults', w: (c) => `Calvin threw boxes full of the meanest kindergarten insults ever invented. "POOPY HEAD!" "YOU SMELL!" You slashed them apart ${c.how}. Calvin ran out of boxes... and ran out of insults.` },
    { t: 'The Quiet Hall', w: (c) => `This hallway was SO quiet. Too quiet. You walked it ${c.sp}, ${c.how}. Then a scream ripped through the walls so loud the windows rattled.` },
    { t: 'Scream & Mog', w: (c) => `Besoo screamed and the shockwaves knocked lockers flat. Then he MOGGED you. You stood your ground ${c.how}, until his scream ran out of air. Silence. He gave you a tiny nod.` },
    { t: 'The Last Hallway', w: (c) => `The floor shook. BOOM. BOOM. Footsteps as big as cars. The last hallway was cracked from end to end, and you crossed it ${c.sp}, ${c.how}. Above the clouds, something looked down.` },
    { t: 'Taki Roll', w: (c) => `The gym floor was covered in red Taki dust. BENI came out of nowhere, curled into a ball and ROLLED at you. You jumped, dodged the Taki rain and fought him ${c.how}. He uncurled, shrugged, and offered you a Taki.` },
    { t: 'The Shaking Floor', w: (c) => `BOOM. BOOM. The floor cracked from end to end. You crossed the last hallway ${c.sp}, ${c.how}. Something huge was waiting outside.` },
    { t: 'Checkmate', w: (c) => `The library was silent... until a pawn flew past your head. NOAH stood on a table full of chess boards and Chromebooks. You dodged knights, rooks and crashing laptops ${c.how}. Noah tipped over his king. "Good game."` },
    { t: 'Hearts on the Lockers', w: (c) => `Pink hearts were taped to every locker. Someone in this hallway had SERIOUS rizz. You ran it ${c.sp}, ${c.how}.` },
    { t: 'Boom, Caroline', w: (c) => `JAMES fixed his hair, winked, and yelled "BOOM, CAROLINE!" Caroline came flying. Then the pink hearts came. You dodged the rizz and beat him ${c.how}. "Okay," he said. "You've got more rizz than me."` },
    { t: 'The Last Bell', w: (c) => `The hallways were empty and the floor was cracking. You ran the last hall ${c.sp}, ${c.how}. Outside, something as tall as a building was waiting.` },
    { t: 'The Giant', w: (c) => `JEFFERY. As tall as a skyscraper. His shadow told you where he'd stomp, and you read it like a book. You beat the giant ${c.how}. He sat down, the whole school shook, and he laughed. Every friend you fought came out into the hall and cheered. You don't just go to Sudie anymore. You RUN Sudie.` },
  ],
  chapter(i) {
    const c = this.data[i]; if (!c) return null;
    const ch = this.CH[i - 1]; const x = Object.assign({}, c, { how: this.how(c), sp: this.speed(c) });
    return { title: ch.t, text: ch.w(x) + this.loot(c) + this.again(c) };
  },
  open() {
    const box = document.getElementById('story-book'); box.innerHTML = '';
    const s = this.data; let deaths = 0, tokens = 0, time = 0, n = 0;
    for (let i = 1; i <= SUDIE_COUNT; i++) {
      const ch = this.chapter(i), div = document.createElement('div');
      div.className = 'story-ch' + (ch ? '' : ' locked');
      if (ch) { n++; deaths += s[i].deaths; tokens += s[i].tokens; time += s[i].time; div.innerHTML = `<h3>Chapter ${i}: ${ch.title}</h3><p></p>`; div.querySelector('p').textContent = ch.text; }
      else div.innerHTML = `<h3>Chapter ${i}: ???</h3><p>Beat Sudie ${i} to write this chapter.</p>`;
      box.appendChild(div);
    }
    document.getElementById('story-sum').textContent = n ? `${n} of ${SUDIE_COUNT} chapters written · ${tokens} tokens grabbed · ${deaths} falls · ${fmtTime(time, true)} in the halls` : 'Your story hasn\'t started yet. Beat Sudie 1 to write Chapter 1!';
    UI.show('story');
  },
};
