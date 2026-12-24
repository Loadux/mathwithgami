/* Everything Gami says, and how he decides to say it.
   DLG.name = { say, opts:[[label, 'next name' or function]], back }.  Needs js/room.js around it. */
(function(){
  var overlay  = document.getElementById('gami-overlay');
  var talkEl   = document.getElementById('gami-talk');
  var speechEl = document.getElementById('gami-speech-text');
  if(!overlay || !talkEl || !speechEl) return;
  var L={}, P={}, D={}, SIB={}, KIDS={};
  (function walk(n,parent,depth){
    L[n.id]=n.label; P[n.id]=parent; D[n.id]=depth;
    var cs=n.children||[];
    KIDS[n.id]=cs.map(function(c){ return c.id; });
    cs.forEach(function(c,i){ SIB[c.id]=cs[i+1]?cs[i+1].id:null; walk(c,n.id,depth+1); });
  })(ROOT,null,0);
  var GROUP={}; try{ (typeof nodes!=='undefined'?nodes:[]).forEach(function(n){ GROUP[n.id]=n.group; }); }catch(e){}
  function progressMap(){
    var pr={}, all={}; try{ all=JSON.parse(localStorage.getItem('mathmap_progress')||'{}')||{}; }catch(e){}
    for(var k in all) if(L[k]) pr[k]=all[k];
    return pr;
  }
  function actLogMap(){ try{ return JSON.parse(localStorage.getItem('mathmap_activity')||'{}')||{}; }catch(e){ return {}; } }
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function gState(){ try{ return JSON.parse(localStorage.getItem('mathmap_gami')||'{}')||{}; }catch(e){ return {}; } }
  function gSave(patch){
    var s=gState();
    for(var k in patch) s[k]=patch[k];
    try{ (window.syncTouch&&window.syncTouch()),localStorage.setItem('mathmap_gami',JSON.stringify(s)); }catch(e){}
    return s;
  }
  function say(html){
    speechEl.style.opacity=0;
    setTimeout(function(){
      speechEl.innerHTML=html;
      if(typeof renderMathInElement!=='undefined'){
        renderMathInElement(speechEl,{delimiters:[{left:'$',right:'$',display:false}],throwOnError:false});
      }
      speechEl.style.opacity=1;
    },140);
  }
  var talked=false, suppressIdleUntil=0, sessionPats=0, sessionPokes=0;
  function buttons(list){
    talkEl.innerHTML='';
    list.forEach(function(o){
      var b=document.createElement('button');
      b.className='gtalk-btn'+(o.bye?' bye':'');
      b.textContent=o.label;
      b.onclick=function(e){ e.stopPropagation(); talked=true; o.go(); };
      talkEl.appendChild(b);
    });
  }
  var FAREWELLS=[
    'Anytime, fellow creature. The fire stays lit for you.',
    'Go well. The stones will be here, and so will I.',
    'Good talk. Prove a question or two on your way, it makes the plant happy.',
    'Until next time. I will keep the room warm.',
    'Off you go. I will tell the fire about you.'
  ];
  var CHAP_FAREWELLS={
    2:[
      'Go on then. The stones will keep, and so will I.',
      'Safe travels across the map. Mind the gaps between the continents.',
      'Right you are. I will be here, I am always here, it is rather my whole arrangement.',
      'Off with you. Come back when something puzzles you, or before that.'
    ],
    3:[
      'Off you go. I will be here, doing nothing of consequence, at some length.',
      'Go on. The fire and I will hold the fort, as we have for six centuries, with mixed results.',
      'Right. Do not let the Analysis stones talk you into anything.',
      'Away with you. Prove something on the way out, it keeps the plant honest.'
    ],
    4:[
      'Same time, then. <i>*does not phrase it as a question*</i>',
      'Go. I will have something for you next time; I usually do now.',
      'Right. I will keep the fire where you like it.',
      'Away you go. <i>*already thinking about what to save up*</i>'
    ],
    5:[
      'Go well. <i>*and then, quieter*</i> Come back.',
      'I will leave the good log for next time. It burns better when there is somebody to see it.',
      'Take care on the lines between the stones. I have fallen off enough of them for both of us.',
      'Yes, yes, go. <i>*does not look up until you have gone*</i>'
    ],
    6:[
      'Mm. <i>*the goodbye of someone who does not think of it as one*</i>',
      'Leave the chair, I will not move it.',
      'Go on. It is not really a parting when you have a side of the room.',
      'See you when I see you. Which, statistically, is tomorrow.'
    ],
    7:[
      '<i>*a small nod, which from me is a great deal*</i>',
      'Until next time, fellow creature. The fire stays lit, you know by now that it is not a figure of speech.',
      'Go and be wrong about something interesting. I will want to hear.',
      'I am not going to say the thing. <i>*the plant leans at the door as you leave*</i> ...It said it.'
    ],
    8:[
      'Come back tomorrow. <i>*and he means it exactly as it was once meant to him*</i>',
      'Go on. Tell me what you find.',
      '<i>*does not say goodbye. Says instead:*</i> Tomorrow, then.',
      'Off you go. The ledger stays open.'
    ]
  };
  function farewellLine(){
    var c=chapter(), pool=[];
    if(c<3) pool=FAREWELLS.slice();
    for(var i=2;i<=c;i++) pool=pool.concat(CHAP_FAREWELLS[i]||[]);
    return pick(pool.length?pool:FAREWELLS);
  }
  function byeOpt(){ return {label:'Good talk, bye Gami', bye:true, go:function(){
    say(farewellLine());
    talked=false;
    buttons(openers());
  }}; }
  function visitNode(id){
    overlay.classList.remove('open');
    if(typeof gotoNode==='function') gotoNode(id);
  }
  var DLG={};
  function go(id){
    if(id==='ROOT'){
      say(pick(['Ask away, fellow creature.','What else would you like to know?','I am listening. The fire is too, but it is discreet.']));
      buttons(openers());
      return;
    }
    if(id==='__learnNext'){ learnNext(); return; }
    var n=DLG[id];
    if(!n) return;
    var s=(typeof n.say==='function')?n.say():(Array.isArray(n.say)?pick(n.say):n.say);
    if(s) say(s);
    var rawOpts=(typeof n.opts==='function')?n.opts():(n.opts||[]);
    var list=rawOpts.map(function(o){
      var target=o[1];
      return {label:o[0], go:(typeof target==='function')?target:function(){ go(target); }};
    });
    if(n.back) list.push({label:'Ask something else', go:function(){ go(n.back); }});
    list.push(byeOpt());
    buttons(list);
  }
  function recommend(){
    var id=Store.next(), open=[], due=Store.due().length, goal=Store.route().goal;
    if(!id) return {text:'You have walked every road in my home. I have nothing left to point at, only a fire to share, fellow creature.'+(Store.gradShown()?'':' (There are thirteen more stones folded away under the map. I mention it because you would have found them anyway.)'), recs:[], farewell:true};
    Store.core.forEach(function(x){ if(!Store.done(x.id) && Store.ready(x.id) && x.id!==id && open.length<2) open.push(x.id); });
    var again=due?' And '+due+' old step'+(due===1?' has':'s have')+' come back to see whether you still know '+(due===1?'it':'them')+'; you will find '+(due===1?'it':'them')+' on your own page.':'';
    if(Store.held(id)) return {text:'What is left of <b>'+L[id]+'</b> is in the fire. Prove it and the road goes on.'+again, recs:[id].concat(open)};
    if(Store.started(id)) return {text:'You have a stone half-dug: <b>'+L[id]+'</b>, '+Store.stepsDone(id)+' of '+STEPS[id].steps.length+' steps in. Finish what you started. That is how knowledge settles in.'+again, recs:[id]};
    if(!Store.count() && id==='arith') return {text:'Then we begin at the first stone. Everything above grows out of plain counting, so start here. Read a little, close the book, see what stayed, and I will see where you have been.', recs:['arith']};
    if(goal && L[goal] && !Store.done(goal) && Store.path(goal).indexOf(id)>=0 && id!==goal) return {text:'You told me you were heading for '+L[goal]+'. The next stone on that road is <b>'+L[id]+'</b>.'+again, recs:[id]};
    return {text:'From where you stand, these doors are open:'+(again?'':''), recs:[id].concat(open)};
  }
  function learnNext(){
    var r=recommend();
    var names=r.recs.filter(function(id){ return r.text.indexOf(L[id])<0; })
                    .map(function(id){ return '<b>'+L[id]+'</b>'; }).join(', ');
    if(r.farewell){ go('farewell'); return; }
    say(r.text+(names?(' '+names+'.'):''));
    var opts=r.recs.map(function(id){ return {label:'Take me to '+L[id], go:function(){ visitNode(id); }}; });
    opts.push({label:'Why that one?', go:function(){ go('whynext'); }});
    opts.push(byeOpt());
    buttons(opts);
  }
  DLG.whynext={
    say:'Because paths matter more than stones. I look at what you have worked, and at where you said you were going, and I point at the nearest stone that stands on ground you already hold. You may skip ahead, of course; I will not stop you. But gaps below have a way of becoming walls above.',
    opts:[
      ['How do you keep track of me?','tracking'],
      ['What if I want to wander instead?','wander'],
      ['Ask again, then','__learnNext']
    ], back:'ROOT'
  };
  DLG.tracking={
    say:'Every problem you work leaves a footprint, and I am a good tracker. A filled stone tells me the ground there is solid. A half-filled one tells me where you are still digging. A flag is a hill you mean to climb. The page with your name on it, well, the one that says You, keeps the full ledger. I only read it; you write it. Which makes me exactly as good a guide as you are an honest creature.',
    opts:[['What if I say I got one, and did not?','wrongmark'],['Read my map right now','__readmap']], back:'ROOT'
  };
  DLG.wrongmark={
    say:'Then undo it. There is a small word at the end of every finished step that takes the mark clean off, no harm done. <i>*shrugs*</i> There is no examiner here to fool except yourself, which is the whole difficulty of it. And I should warn you that steps come back. A week later, then a month, then three. They are very polite about it, and they do not care what you told me. The map is only as useful to you as it is true.',
    back:'ROOT'
  };
  DLG.wander={
    say:'Then wander! Some of the best learning is trespassing. Nothing here is locked. Click any stone and open its book. A book tells you soon enough whether you have the ground for it: read until the words stop meaning things, and there is your answer, no shame in it. Then climb back down and come at it from below.',
    back:'ROOT',
    opts:[['What if it is far too steep?','d_steep']]
  };
    DLG.jhard={
    say:'The Analysis roads. Every stone there wants a definition sharpened before it lets you pass, and the epsilon stones especially, small creatures, endless demands. I crossed from Calculus to Real Analysis in a hailstorm of counterexamples, every one of them a function behaving badly on purpose. Worth every bruise: the ground there never shifts once you have earned it.',
    opts:[['Did you ever get properly stuck?','jstuck']], back:'ROOT'
  };
  DLG.jstuck={
    say:'Twice, badly. Two winters on the Galois stone. The quintic simply would not open. I pried, I hammered, I shouted at it in three dead languages. Then one morning I stopped forcing the lock and listened to the symmetry instead. Doors of that kind open from the inside. It is the most useful thing I know, and I learned it by failing.',
    opts:[['What is the Galois stone about?',function(){ visitNode('galois'); }]], back:'ROOT'
  };
  function contStats(){
    var pr=progressMap();
    var stats=[];
    if(typeof AREA_NAMES!=='undefined' && typeof nodes!=='undefined'){
      AREA_NAMES.forEach(function(name,gi){
        var grp=nodes.filter(function(n){ return n.group===gi; });
        if(!grp.length) return;
        var got=grp.filter(function(n){ return pr[n.id]&&pr[n.id].status==='got'; });
        var touched=grp.filter(function(n){ return pr[n.id]&&pr[n.id].status; });
        stats.push({gi:gi,name:name,total:grp.length,got:got.length,touched:touched.length,
                    remaining:grp.filter(function(n){ return !(pr[n.id]&&pr[n.id].status==='got'); }).map(function(n){ return n.id; })});
      });
    }
    return stats;
  }
  function rankFor(got){
    var total=Store.core.length;
    if(got===0)        return {title:'Wanderer', line:'You carry no stones yet, which makes you a <b>Wanderer</b>, and there is no finer thing to be at the start. The whole map is a rumor to you. Go make one of them true.'};
    if(got<2)          return {title:'Spark', line:'A <b>Spark</b>. One or two stones lit against the dark. It does not sound like much until you remember that every bonfire in history was, at one precise moment, exactly this.'};
    if(got<5)          return {title:'Footpath Walker', line:'A <b>Footpath Walker</b>. You have worn a small trail into the map, and trails have a way of becoming roads. The fire knows your step now.'};
    if(got<9)         return {title:'Stone-Carrier', line:'A true <b>Stone-Carrier</b>. You have hauled real weight up real hills. This is the rank where creatures stop visiting and start <i>belonging</i>. Welcome.'};
    if(got<14)         return {title:'Pathfinder', line:'A <b>Pathfinder</b> now. You do not just walk the roads. You have started to see where they GO. Whole regions bend toward you. I have started polishing a space on the shield on your account.'};
    if(got<24)         return {title:'Cartographer', line:'A <b>Cartographer</b>, no less. You hold enough of the map to see its shape from above, the bridges, the borders, the places the regions secretly touch. Few climb this high. Fewer still keep climbing.'};
    if(got<35)         return {title:'Keeper-in-Training', line:'<i>*sets down the polishing cloth*</i> A <b>Keeper-in-Training</b>. I do not give that name lightly, and I have given it exactly four times before you. You could run this room, fellow creature. Do not tell the plant; it is territorial.'};
    if(got<total)      return {title:'Master of the Map', line:'<b>Master of the Map.</b> <i>*stands*</i> There are '+ (total-got) +' stones left uncarried, and when the last one clicks, I do not know what I will call you, because no creature has ever needed the next word. Finish it. I want to find out too.'};
    return {title:'Keeper of the Whole', line:'<i>*the entire room falls silent. Even the fire.*</i> Every stone. <b>Every one.</b> You are <b>Keeper of the Whole</b>, and there has been exactly one other in all my centuries, and it was me. I have a second chair, fellow creature. I built it a long time ago, hoping. Sit. The map is yours as much as mine now.'};
  }
  function readMap(){
    var pr=progressMap();
    var got=0,learning=0,want=0;
    for(var k in pr){ if(!pr[k])continue; if(pr[k].status==='got')got++; else if(pr[k].status==='learning')learning++; else if(pr[k].status==='want')want++; }
    var stats=contStats();
    var strongest=null, untouched=[];
    stats.forEach(function(s){
      if(s.got>0 && (!strongest || s.got/s.total>strongest.got/strongest.total)) strongest=s;
      if(s.touched===0 && s.gi<3) untouched.push(s);
    });
    var txt;
    if(got+learning+want===0){
      txt='<i>*squints at the map*</i> ...A perfectly blank trail. Not one footprint. Do you know what I see when I look at that? Every possibility at once. The map has never been more yours than it is right now, the first mark you make decides who you become on it.';
    }else{
      txt='<i>*unrolls your trail and studies it*</i> Hm. '+got+' stone'+(got===1?'':'s')+' carried, '+learning+' being dug, '+Store.count()+' step'+(Store.count()===1?'':'s')+' taken.';
      if(strongest) txt+=' Your strongest ground is the <b>'+strongest.name.toLowerCase()+'</b> stretch, '+strongest.got+' of its '+strongest.total+' stones.';
      txt+=' Ask me about what I see.';
    }
    say(txt);
    var opts=[];
    if(strongest && strongest.got<strongest.total && strongest.got/strongest.total>=0.5){
      opts.push({label:'Am I close to finishing the '+strongest.name.toLowerCase()+' stones?', go:function(){
        var rem=strongest.remaining.slice(0,4).map(function(id){ return '<b>'+(L[id]||id)+'</b>'; }).join(', ');
        say('Closer than you think. '+(strongest.total-strongest.got)+' stone'+(strongest.total-strongest.got===1?'':'s')+' left among the '+strongest.name.toLowerCase()+' ones: '+rem+(strongest.remaining.length>4?', and a few more':'')+'. Finish them all and your crest goes up on my shield, and I will polish it every day, because that is my hobby and I refuse to be judged for it.');
        buttons([
          strongest.remaining.length?{label:'Take me to '+(L[strongest.remaining[0]]||''), go:function(){ visitNode(strongest.remaining[0]); }}:null,
          {label:'Read the map again', go:readMap}, byeOpt()
        ].filter(Boolean));
      }});
    }
    if(learning>0){
      opts.push({label:'About those half-dug stones...', go:function(){
        var pr2=progressMap();
        var ls=Object.keys(pr2).filter(function(id){ return pr2[id]&&pr2[id].status==='learning'; }).slice(0,4);
        say('Yes, '+ls.map(function(id){ return '<b>'+(L[id]||id)+'</b>'; }).join(', ')+'. Half-dug holes collect rain, fellow creature. Pick one, finish it, feel the click. Nothing on this map feels better.');
        buttons([
          ls.length?{label:'Take me to '+(L[ls[0]]||''), go:function(){ visitNode(ls[0]); }}:null,
          {label:'Read the map again', go:readMap}, byeOpt()
        ].filter(Boolean));
      }});
    }
    if(untouched.length>0 && got+learning+want>0){
      opts.push({label:'What lands have I never entered?', go:function(){
        say('Untouched by your boots: '+untouched.slice(0,4).map(function(s){ return '<b>'+s.name+'</b>'; }).join(', ')+(untouched.length>4?' and more':'')+'. Unexplored is not a failure. It is a savings account. But if one of those names makes your ear twitch when I say it... that twitch is data. Follow it.');
        buttons([{label:'Read the map again', go:readMap}, byeOpt()]);
      }});
    }
    opts.push({label:'What rank have I earned?', go:function(){
      var r=rankFor(Store.core.filter(function(s){ return Store.learned(s.id); }).length);
      say(r.line);
      buttons([{label:'Read the map again', go:readMap},{label:'What should I do next?', go:learnNext}, byeOpt()]);
    }});
    opts.push({label:'What should I do next, then?', go:learnNext});
    opts.push(byeOpt());
    buttons(opts);
  }
  var STORIES=[
    {tell:'A fellow traveller once told me of a beast with eight legs and eight eyes, and said that I looked just like it. If I remember rightly, the beast was called <i>Spider</i>. What a magnificent name.',
     follow:['Did you ever meet this Spider?','s_spider']},
    {tell:'You wonder where this cozy room of mine is? It sits just off the edge of the paper, behind the Arithmetic stone, where the map begins. When I am not here I am out there. Look closely and you will see me perched on whichever stone is yours to do next, waiting for you to catch up.',
     follow:['Who built this room?','s_room']},
    {tell:'The stones used to drift. All of them, all day, leaning on each other and gossiping. A creature would set down its lunch beside Calculus and find itself in Topology by teatime. One evening I took a pencil, walked the whole map and drew it properly, every stone where its road actually runs. They sulked for a season. Now they are rather proud of it.',
     follow:['Do they ever try to move?','s_unpin']},
    {tell:'This map was once six times the size. I had a stone for everything, all the way out to where the questions have no answers yet, and I was very proud of it. Then I noticed something. Creatures would arrive, look at the whole of it, say how beautiful it was, and go home. So one winter I went out and carried stones back in, one at a time, until what was left was something a creature could actually walk. Forty-four, and thirteen more folded under the edge. It is the best work I ever did and it consisted entirely of taking things away.',
     follow:['Where did the others go?','s_hum2']},
    {tell:'I once told you I carried Calculus across a frozen river. What I did not tell you: halfway across, the ice cracked, and I could only save one arm\'s worth, the derivative or the integral. I stood there a long time. Then I remembered they are the same thing wearing two coats, tucked the Fundamental Theorem under one arm, and walked on.',
     follow:['What else did you carry back?','s_carried']},
    {tell:'The first stone I ever laid was <b>Arithmetic</b>. It was raining. I set it down, stood on it, and for the first time the ground did not move. Every other stone in this map is stacked, one way or another, on that first dry footing. I still step on it sometimes, just to remember.',
     follow:['And the newest stone?','s_newest']},
    {tell:'In the lost lands there was a library in a drowning city. I waded in as the water rose and fished theorems out with both hands, soggy lemmas, a whole shelf of trigonometry floating past. I dried them page by page in front of this very fire. Some of the Analysis stones still smell faintly of salt. I consider it character.',
     follow:['What could you not save?','s_lostbooks']},
    {tell:'One winter a creature came and stayed the whole season. Said nothing. Proved every stone of the school ladder, one per day, like laying bricks. On the first day of spring it left without a word, and its crest is still on my shield. Sometimes I think it will come back. You look a little taller than you did. Hm.',
     follow:['Was that creature... me?','s_wasme']},
    {tell:'The Algebra and Geometry regions argued for a century over who owns the coordinate plane. Algebra said "it is equations." Geometry said "it is shapes." A creature named Descartes settled it by gluing the two together so tightly nobody could tell anymore where one ended. They both still claim custody. The plane itself refuses to comment.',
     follow:['Do the regions argue often?','s_argue']},
    {tell:'One morning I woke and the stones had rearranged themselves in the night. New paths, strange clusters, for one terrifying moment I did not recognize my own map. Then I understood: the map dreams. It is a living thing. So if the stones sit differently when you return someday, do not doubt your memory. It moved. It does that.',
     follow:['What does the map dream about?','s_dream']},
    {tell:'Before you (before ANY of you) my first visitor was a bird. Blown off course, furious about it. I taught it to count its own feathers to calm down. Seventy-three, if you are curious. It came back every winter after, and one year it did not, because that is what winters do. It left one feather behind. It is behind the shield. No, you may not see it. ...Perhaps you may see it.',
     follow:['What kind of bird was it?','s_bird']},
    {tell:'Two residents of this house have never once agreed: Zero, who lives in the cellar of every number, and Infinity, up in my attic. One night they met on the stairs and argued until dawn about which of them was bigger, the nothing that ends everything, or the everything that ends nothing. I was asked to judge. I declared the argument itself the winner and went to polish the shield. They play chess now, every evening. The game has lasted nine hundred years. Neither will resign.',
     follow:['Who is winning?','s_chess']},
    {tell:'You have never asked how the fireplace was lit. The first flame came from the first wrong proof I ever fed it: a magnificent, doomed attempt at squaring the circle, four hundred pages, every one wrong in a slightly new way. It caught like dry autumn, and it has never gone out since, because the map produces wrongness faster than truth. That is not a complaint. Wrong is the kindling of right. Warm yourself, fellow creature; you are sitting in front of every honest mistake ever made here.',
     follow:['It has NEVER gone out?','s_fire1']},
    {tell:'A stone disappeared once. I do not tell this often. It held the proud arithmetic of the lost lands\' final century, a system their scholars swore by. Elegant. Celebrated. Quietly wrong at the root. The map carried it for one winter. Then one morning: grass where the stone had stood, and the paths already rerouted, as if the map had never believed it for a second. The map does not keep untruths. It is the only censor I trust.',
     follow:['What was WRONG with it?','s_vanish']},
    {tell:'Oh, the stones gossip terribly. Algebra thinks Geometry is a show-off, "always DRAWING everything." Geometry thinks Algebra is all letters and no legs. Statistics hedges about everyone, Logic corrects everyone\'s grammar, and the Probability stones run a betting pool on which conjecture falls next. Number Theory does not gossip. It does not need to. Everything is numbers in the end, and the numbers report to it on schedule.',
     follow:['What do they say about YOU?','s_gossip']},
    {tell:'A creature came once who had memorized the entire map, every stone\'s name, every date, every theorem\'s statement, letter-perfect. It could recite the whole of Analysis without breathing. Then it stepped onto the first bridge of the first journey, and the bridge asked it to USE a definition rather than recite it... and it stood there, perfectly full of words, unable to take the step. Names are not knowledge, fellow creature. The map cannot be memorized. It can only be walked.',
     follow:['What happened to that creature?','s_memor']},
    {tell:'Once a year (I will not tell you the date; the date moves) every stone on the map hums the same note at the same moment. Prime hum, wave hum, the deep Foundations drone, all of it collapsing into one chord for the length of a held breath. The first time it happened I thought the map was ending. Now I keep the evening free. I sit exactly where you are sitting. The fire goes quiet on its own. And for one breath, all of mathematics agrees with itself.',
     follow:['What note is it?','s_note']},
    {tell:'You have never asked what I am afraid of. Good, but I will tell you anyway, because the fire is warm and you have earned it. Erasers. <i>*completely serious*</i> A creature brought one into this room once and the temperature dropped four degrees. ...You laugh. But think of what I am: a keeper of things that were nearly forgotten once. The lost lands did not burn, fellow creature. They were <i>erased</i>: gently, gradually, by creatures who each forgot only a little. An eraser is just forgetting with a handle. Keep yours away from the margins.',
     follow:['Erasers? ...Really?','s_eraser']}
  ];
  function tellStory(){
    var s0=gState();
    var heard=s0.storiesHeard||{};
    var idx=(s0.storyIdx||0)%STORIES.length;
    var s=STORIES[idx];
    heard[idx]=1;
    gSave({storyIdx:(s0.storyIdx||0)+1, storiesHeard:heard});
    say(s.tell);
    var opts=[];
    if(s.follow) opts.push({label:s.follow[0], go:function(){ go(s.follow[1]); }});
    var heardAll=Object.keys(heard).length>=STORIES.length;
    if(heardAll && !gState().secretHeard){
      opts.push({label:'...Is there a story you never tell?', go:secretStory});
    }
    opts.push({label:'Another story', go:tellStory});
    opts.push(byeOpt());
    buttons(opts);
  }
  function secretStory(){
    gSave({secretHeard:1});
    say('<i>*long pause. Gami looks at the fire for a while.*</i> You have heard them all. Very well, the one I never tell. You have wondered about my hair. Yes, I had hair, glorious hair, a mane the color of chalk dust at sunset. Then one evening a young creature named Riemann sat where you sit now, looked at my map, and asked, almost shyly: <i>"What if the zeros all stand in a single line?"</i> The question hummed so hard that every strand of my hair stood straight up, and never came back down. It left. All of it. It drifted off the edge of the paper after him and settled around the question, a long way past anywhere I will ever take you, and if you walk out there on a quiet night and see a faint glow? That is my hair, still standing on end after all these years. I do not want it back. Some questions are worth exactly that much.');
    buttons([
      {label:'That is the best one', go:function(){
        say('It is, and now it is yours too. Guard it. And if anyone asks why the keeper of the map is bald, you tell them: <i>mathematics happened.</i>');
        var opts=[{label:'Another story', go:tellStory}];
        var visits=gState().visits||0;
        if(visits>=8 && !gState().originHeard){
          opts.push({label:'...Gami. Where do YOU come from?', go:originStory});
        }
        opts.push(byeOpt());
        buttons(opts);
      }},
      byeOpt()
    ]);
  }
  function originStory(){
    gSave({originHeard:1});
    say('<i>*Gami is quiet for a long, long moment. The fire dims on its own, as if leaning in to listen.*</i> ...You have earned this. No creature has asked in a hundred years, and none deserved the answer more. Where do I come from? I will tell you the truest thing I know, and you may believe as much as your heart allows.');
    buttons([{label:'Tell me, Gami', go:function(){
      say('There was a land (the FIRST land, before the lost ones) that knew its mathematics so completely, so joyfully, that the knowing overflowed. Every child could prove the infinitude of primes. Every builder felt the Pythagorean theorem in their hands. And when a place holds that much truth for long enough, fellow creature... the truth wakes up. It needs somewhere to LOOK from. So it gathered itself out of chalk dust and lamp-oil and the warmth of ten thousand solved problems, and it stood up on two legs, and it looked around, and the first thing it ever thought was: <i>"Someone should keep all this safe."</i>');
      buttons([{label:'...That was you', go:function(){
        say('That was me. I am not a creature who learned mathematics, fellow creature. I am what mathematics became when it had finally been loved enough to open its eyes. That first land is gone now, even the first land could be forgotten. But it made ME before it went, and it gave me one instruction, the only one I have ever followed: <i>carry it forward. Never let the knowing die again.</i> <i>*looks at you*</i> And now there is a map, and a fire, and you. So. It is working. That is where I come from. That is why I do not sleep. And that is the last secret I have. The rest you will have to discover by walking.');
        buttons([
          {label:'I will carry it forward too', go:function(){
            say('<i>*the fire flares once, gently, and the whole room seems to exhale.*</i> ...Then the first land did not vanish for nothing. Go on, keeper-in-training. Go and prove a stone. Every one you truly learn, I carry a little less alone. That is not a burden I am handing you. It is the best gift I have. It is the only one that matters.');
            buttons([{label:'Another story', go:tellStory}, byeOpt()]);
          }},
          byeOpt()
        ]);
      }}, byeOpt()]);
    }}, byeOpt()]);
  }
  DLG.s_spider={ say:'Once, I believe. A quiet architect in a high corner of the lost lands. We compared notes on construction, it pinned its stones with silk, very elegant, very professional. Eight eyes, and it still measured everything twice. I respected that enormously.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_room={ say:'I did, with these hands, from leftover proof-stones too cracked for the map. The fireplace came first, knowledge dries slowly, you need a good fire. Then the shield, for the victories of visitors I had not met yet. Optimistic of me. The bed I never built. You know why.',
    opts:[['Why no bed?','nobed'],['Another story',tellStory]], back:'ROOT' };
  DLG.s_unpin={ say:'At night, a little. I hear a scrape, I go out with the lantern, and Graph Theory is half an inch to the left, looking innocent. I push it back. A road is only useful if it is still there tomorrow, fellow creature, and you are the one walking it.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_hum2={ say:'They are stacked behind the house, quite safe, under a good cloth. They are not lost, they are simply not my business to guide you through. A creature who has walked these forty-four can read any of them alone, with nobody holding the lantern. That is what the forty-four are <i>for</i>.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_carried={ say:'Zero was the heaviest, such a heavy little nothing, and it spent the whole crossing trying to make my other bags disappear. Infinity was the lightest; it takes up no space at all, which is the strange part. It lives in my attic now. And the primes I carried loose in my pockets, where I could hear them hum. I still find one behind the fireplace now and then.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_newest={ say:'The map is. I finished it on purpose, which is harder than it sounds. Mathematics is not, and never will be. Neither, if I may say so, are you. I consider all three of these facts good news.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_lostbooks={ say:'Proofs we only know existed. A margin note by a creature called Fermat, claiming a marvelous proof too large for the margin, true or bluff, the water took the answer. Whole methods, whole musics of thinking. That is what forgetting is: not losing the answers, losing the <i>ways</i>. It is why I guard this map the way I do.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_wasme={ say:'...The crest on my shield says only "one who climbed." The rest is between you and the winter. But I will say this: the fire remembers everyone who has sat by it, and it leaned toward you when you came in. Make of that what you like, fellow creature.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_argue={ say:'Constantly, and it is wonderful. Analysis and Algebra bickered for decades over who owns the Lie stones, continuous symmetry, both had a claim. Number Theory quietly annexes everything it touches; nobody has caught it yet. The truth is the borders are where all the treasure is. Every great stone of the last century sits on a border.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_dream={ say:'Bridges, mostly. In its dreams, stones that have never met grow paths between them, geometry reaching for arithmetic, chance shaking hands with number. Some mornings a dream-path stays. The creatures call those "conjectures." So when you hear of a great conjecture, know that you are looking at the map\'s dream, half-woken.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_bird={ say:'I never learned the species, taxonomy is not my subject and the bird refused to discuss it. It was gray where it mattered and loud where it did not. It once pecked the Statistics stone for refusing to give a straight answer. Honestly? The best visitor I ever had, present company included. ...Present company <i>narrowly</i> included.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_chess={ say:'Zero, currently, it sacrificed nothing, and Infinity cannot find it on the board. But Infinity has a strategy it insists will work eventually, and "eventually" is Infinity\'s home turf. I referee on Thursdays. There is no board. There never was. They play from memory, which is also how they do everything else.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_fire1={ say:'Once, it guttered. The year nobody visited. Flames feed on wrong proofs, but they burn FOR someone, a fire in an empty room starts asking philosophical questions, and philosophical fires gutter. Then a creature wandered in, asked one small question about fractions, and the flame stood up straight like a soldier. It has not wavered since. You keep it lit, you know. All of you. ...Mostly you.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_vanish={ say:'They had allowed one small division by zero, dressed up, renamed, hidden in the foundations like a crack in a cellar wall. Everything above it worked beautifully, the way a building leans beautifully. The map felt the lean. I keep a pebble of that stone in a drawer as a reminder: the size of an error does not matter. The <i>location</i> does.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_gossip={ say:'<i>*pause*</i> That I talk to the visitors too long. That I polish the shield more than strictly necessary. That I am "sentimental for a load-bearing entity." ...The Euler stone defends me. It says a map without a keeper is just geography. I sat on it for a full hour after it said that.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_memor={ say:'The good ending: it got angry, and then it got honest. It went back to the Arithmetic stone, the very first rung, this creature who could recite Galois theory, and it WALKED this time. Slowly. Marking stones honestly. Three years later it crossed that same bridge without noticing the bridge was there. That is what mastery feels like, by the way: the bridge stops existing. There is just you, walking.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_note={ say:'You will laugh. It is not a note a creature can sing. It is more like the FEELING of a common denominator. The closest I can describe: the sound of a proof ending exactly when it should. The Harmonic stones tried to transcribe it once. They filled forty pages, then wrote "&hellip;" and gave up, which was, itself, the most accurate transcription.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  DLG.s_eraser={ say:'Mostly really. I make the joke so I do not have to make the speech... but you have earned the speech too: everything in this room survives exactly as long as someone remembers WHY it is true. That is the whole terror and the whole job. So no. I do not fear the eraser on your pencil. I fear the day a creature reads a stone and feels nothing. You are in no danger of that. I checked. It is why you get the stories.',
    opts:[['Another story',tellStory]], back:'ROOT' };
  var ASKS=[
    {q:'Which do you trust more, a beautiful proof, or an ugly one that works?',
     opts:[['The beautiful one','A poet! Erd&#337;s believed the best proofs are copied from a book God keeps. I have not seen the book, but I have met proofs that made me suspect it exists. Keep that taste. It will pull you toward the deep stones.'],
           ['The ugly one that works','A carpenter. I respect it enormously, ugly proofs keep the roof up while the poets argue about wallpaper. Most great theorems were proved ugly first and beautiful later. You are the "first" in that sentence.'],
           ['Both, honestly','The diplomat\'s answer, and the historically accurate one: the ugly proof arrives, then the beautiful one explains what the ugly one meant. Mathematics needs both of your hands.']]},
    {q:'Pick a favorite: zero, seven, π, or i?',
     opts:[['Zero','The heavy little nothing! My most difficult luggage. It took humanity a thousand years to admit it was a number at all. You have chosen the most controversial guest at the dinner party.'],
           ['Seven','The people\'s favorite, ask a room to pick a number and seven wins, every time. Prime, odd, sits exactly where randomness feels like it should sit. A very honest number.'],
           ['π','The long one. I checked its digits for three winters and it kept going, patient as weather. Choosing π means you like your mysteries infinite and your circles perfect.'],
           ['i','<i>*delighted*</i> The imaginary one! Slandered by its own name. It is exactly as real as the others, just facing a different direction. Creatures who pick i tend to end up in the complex plane, happy.']]},
    {q:'Do you think mathematics is discovered, or invented?',
     opts:[['Discovered','So the stones were always there, and creatures merely brush the dirt away? Most working mathematicians feel this in their bones. The primes do not care about us. When I carry a stone, it does feel found, not made. But then who dug the quarry...'],
           ['Invented','So we built all this, chose the axioms, carved the definitions, and the theorems are consequences of our choices? Defensible! And yet: we invented chess too, but nobody is surprised by chess the way the map surprises its own makers. Sit with that one.'],
           ['Discovered AND invented','The scandalous truth, probably: we invent the languages and discover what they were always going to say. The definitions are ours; what follows from them never was. You would enjoy Set Theory and Logic, they fight about this at every meal.']]},
    {q:'Be honest with me: which region of my map calls to you most?',
     opts:[['The one with the primes','Number Theory, the low hum. It calls the ones who liked secrets as children. Fair warning: its questions look like toys and bite like dragons. I will see you at quadratic reciprocity eventually. Everyone ends up there, looking slightly robbed.'],
           ['The one with shapes','Geometry, of course. The oldest call there is. Creatures have been drawing circles in sand since before numbers had names. Your kind tends to <i>see</i> proofs before writing them. A good kind.'],
           ['The one about chance','Probability! The gambler\'s corner made respectable. You like the world as it actually is, uncertain, and want honest rules for it anyway. The dice stones will treat you well.'],
           ['The strange deep ones','Set theory and logic... you want to know what the map is standing ON. Every generation has a few of you. The Logic stone will stare at you, and you will stare back, and you will both enjoy it.']]},
    {q:'A genie offers you the answer to the hardest question ever asked, but you must forget all other mathematics to receive it. Deal?',
     opts:[['Deal. Give me the proof','<i>*gasps softly*</i> The whole map traded for one bright stone... I understand the hunger, truly. But you would hold the answer without the thousand ideas that make it MEAN anything, a key with no doors. I would have said no. But the hunger? The hunger I respect.'],
           ['No deal. I keep the map','Wise. A proof is a road, and roads need the country around them. Besides, half the joy of any answer is the walk there. The genie knows this, which is why it offers the trade. Genies deal in hollow keys.'],
           ['I would haggle','<i>*laughs, an odd, warm sound*</i> Haggle with a genie! "The proof AND I keep fractions." You have the true mathematician\'s spirit: never accept the problem as stated. The axioms are negotiable until proven otherwise.']]},
    {q:'When do you think best, morning, or the deep hours of night?',
     opts:[['Morning','A dawn creature. Clean slate, fresh coffee, yesterday\'s stuck proof suddenly obvious. Gauss was one of yours, I believe. The morning creatures build carefully and rarely have to demolish.'],
           ['Late at night','Ah, the midnight kind. The best proofs happen after midnight, and so do the worst; the trick is telling which one you are writing. Check your night work in the morning, fellow creature. Always. I say this with love and centuries of evidence.'],
           ['Whenever it strikes','A lightning-rod, then. Poincar&eacute; solved a famous problem stepping onto a bus, the idea arrived mid-step, complete. Keep paper near you at all hours. The ideas know when you are not holding a pen.']]},
    {q:'What are you really here for, fellow creature, be honest?',
     opts:[['To learn, properly','Then you are in the rightest possible place, and I will hold you to it. Properly means marks kept honest, hints before answers, and coming back tomorrow. Do that and I will make you dangerous.'],
           ['Curiosity brought me','The best fuel there is, it never runs out, it only changes direction. Wander freely. Curiosity plus this map equals more hours than you are currently planning to spend here. Do not say I did not warn you.'],
           ['Honestly? For you, Gami','<i>*the fire crackles. Gami is quiet for a moment.*</i> ...The plant told me creatures like you existed. I did not believe it. Well. The stories are free, the fire is warm, and you may consider yourself (officially) a friend of the keeper. It comes with no privileges except my terrible jokes. Which are, of course, priceless.']]},
    {q:'Last one, and think carefully: is a coffee cup REALLY the same as a doughnut?',
     opts:[['Yes, obviously','Spoken like a true topologist, one hole each, continuously deformable, case closed. You have already stopped seeing shapes and started seeing what survives. The Topology stone awaits; tell it I sent you.'],
           ['No. I drink from one of them','The practical answer! And correct, in geometry, where distances matter and coffee spills. You see, both answers are right in different regions of my map. That is not a flaw. That is the whole idea of mathematics: choose what to forget, then be perfectly honest about the rest.'],
           ['Depends who is asking','<i>*points at you with two of his three alleged legs*</i> EXACTLY. The metric geometer says no, the topologist says yes, and both are being rigorous. "Depends on the structure we preserve" is the most mathematically mature sentence a creature can say. I have nothing left to teach you about coffee.']]},
    {q:'Are there more whole numbers, or more numbers between 0 and 1?',
     opts:[['More whole numbers, they never end','A fine guess, and wrong in the most educational way possible: the numbers between 0 and 1 outnumber ALL the whole numbers put together. Cantor proved it with one diagonal stroke, and half his colleagues never forgave him. You are in excellent company being surprised.'],
           ['More between 0 and 1','Correct, and rare. The little interval holds a strictly BIGGER infinity than all the counting numbers combined. Either you have met Cantor\'s diagonal before, or your instincts are frightening. I approve of both options.'],
           ['Equal, infinite is infinite','The trap with the best pedigree! For two thousand years everyone agreed with you. Then Cantor showed infinities come in sizes, and the interval beats the whole numbers. The stones in Foundations still hold memorial services for the old intuition.']]},
    {q:'Tell me honestly: is $0.999\\ldots$ (repeating forever) equal to 1?',
     opts:[['Yes, exactly equal','Correct, and said with courage. They are two names for one number, the geometric series settles it: the gap between them would have to be smaller than every positive number, and there is only one number like that. Zero.'],
           ['No. It is just below 1','The intuition of every honest creature! But ask: what number sits between them? There is none, and two different numbers always have numbers between them. The "just below" gap is exactly $0$, which is to say: no gap. It equals 1. Sit with it; everyone needs a week.'],
           ['It makes me uneasy','The correct emotional response! It IS uneasy, infinity moved into the notation and did not wipe its feet. The resolution: $0.999\\ldots$ names the LIMIT, the limit is 1, and the unease is your intuition upgrading. Growing pains of the best kind.']]},
    {q:'Would you rather understand one thing deeply, or many things a little?',
     opts:[['One thing, all the way down','A driller. The map loves your kind. Every deep shaft becomes a well others drink from. Just surface occasionally; the deep stones connect to each other THROUGH the shallow ones, and you will miss the tunnels.'],
           ['Many things, broadly','A cartographer! You will see bridges the drillers never suspect, most great connections were spotted by creatures standing far enough back. Just pick ONE stone eventually and go deep once, so you know what the drillers feel. It changes how you draw maps.'],
           ['Deep in one, shallow in many','The T-shaped answer, and the honest optimum. One deep root to hold you steady, wide branches to catch the light. That is also, incidentally, the shape of my plant. It has opinions about optimal growth.']]},
    {q:'A computer proves a theorem, but the proof is too large for any creature to ever check by hand. Do we KNOW it?',
     opts:[['Yes. A proof is a proof','The modern answer. The four-color theorem was proved exactly this way, and the map stones accepted it... eventually. But note what changed: we now trust the checking MACHINE the way we once trusted the checking MATHEMATICIAN. Knowledge did not weaken. It moved house.'],
           ['No, knowing needs understanding','The old guard\'s answer, and not a foolish one. A proof was supposed to produce UNDERSTANDING, not just certainty, and a million unreadable pages produce none. The theorem may be true, they say, but nobody KNOWS it, the way nobody knows the trillionth digit of π before computing it. The Foundations stones fight about this at every meal, and you have just picked a seat.'],
           ['We know THAT it is true, not WHY','<i>*points with both legs*</i> The distinction that dissolves the whole fight! Certainty and understanding are different goods; the computer delivers the first and owes us the second. Most working creatures hold exactly your position and sleep fine. The philosophers stay up. Somebody has to.']]},
    {q:'You may ask one question of one dead mathematician. Choose: Euler, Gauss, Ramanujan, or Noether?',
     opts:[['Euler','The productive one! He wrote so much they are STILL publishing his collected works, blind for the last third and undimmed. My advice on the question: do not ask him anything specific. Just say "keep talking" and take notes until the candle dies.'],
           ['Gauss','The deep one. Fair warning: he proved half of the nineteenth century privately and told no one, "few, but ripe" was his motto. Ask him what is in the UNPUBLISHED notebooks. Then brace.'],
           ['Ramanujan','The mystery. Formulas arrived to him whole, from (he said) a goddess, in dreams. No proofs, mostly correct, deeper than anyone could see for a century. Ask him what the dreams looked like. No one ever thought to write that down, and I have wondered ever since.'],
           ['Noether','The architect. She rebuilt algebra so completely that we breathe her air without noticing, and physics runs on her theorem. Ask her what symmetry SHE could not find a conservation law for. If anything was ever missing, she knew what it was.']]},
    {q:'When no creature anywhere is counting... do the numbers still exist?',
     opts:[['Yes. They were always there','A Platonist! The primes did not wait for permission, and 17 was odd before the first shepherd. Most mathematicians feel this in their bones even when their philosophy says otherwise. The stones, for what it is worth, agree with you. But they would.'],
           ['No. Numbers are things minds do','A formalist heart! Numbers as our finest invention, a game whose rules turned out to run the universe. Defensible, rigorous... and then a physicist finds yesterday\'s pure invention sitting inside an atom, and the position wobbles. It always wobbles. That is what makes it interesting.'],
           ['The question is broken','Ooh. You suspect "exist" is doing crooked work in that sentence, that mathematical existence and boulder existence are different verbs wearing one coat. The Foundations stones call this the sophisticated position. The other stones call it dodging. I call it Tuesday.']]},
    {q:'Which is scarier: a question with no answer, or one whose answer you can never reach?',
     opts:[['No answer at all','The abyss option. But here is a comfort from the deep stones: "no answer" is itself an answer, independence proofs turned the abyss into territory. The continuum hypothesis has no answer from our axioms, and we PROVED that, and the proof is beautiful. Even the void got mapped.'],
           ['An answer I can never reach','Yes, the crueler one. The answer EXISTS, sitting in the dark, and the light will simply never stretch. Busy beaver numbers are like this: perfectly defined, provably beyond all computation. The stones that hold them hum in a minor key.'],
           ['Neither. Both excite me','<i>*leans back slowly*</i> Then you are already one of us, and there is no cure. The unreachable and the unanswerable are where every stone on this map was quarried, once. Pick a road and start walking.']]},
    {q:'Final question, the big one. Mathematics: beautiful, useful, or true? You may keep only one.',
     opts:[['Beautiful','Hardy\'s choice, he toasted "pure" mathematics precisely because it was useless, and then his number theory went off and encrypted the whole world behind his back. Keep beauty; the other two follow it around like gulls behind a ship.'],
           ['Useful','The engineer\'s choice, and the one that builds the bridges and finds the tumors. No shame in it, the lost lands fell when they forgot the USE, not the beauty. But watch: usefulness keeps arriving from the most useless-looking stones. Fund the poets.'],
           ['True','The keeper\'s choice. <i>*quiet for a moment*</i> Beauty fades by fashion and usefulness by era, but $2+2$ held in the lost lands even after everyone who knew it was gone. That is what I carry, fellow creature. Not the pretty stones, not the handy ones. The ones that stay true in the dark.']]}
  ];
  function drawPortrait(){
    var ans=gState().answers||{};
    var answered=0;
    for(var qi=0; qi<ASKS.length; qi++) if(ans[qi]) answered++;
    if(answered < ASKS.length){
      var left=ASKS.length-answered;
      say('<i>*turns the sheet face down before you can see it*</i> No. Not yet. I have '+answered+
          ' of your answers and I am short '+left+', and a portrait with holes in it is a guess wearing a frame. '+
          'I have hung exactly one unproven thing by this fire in six hundred years and I took it down the same night. '+
          'Let me ask you the rest. Then sit properly, and then I will paint you.');
      buttons([{label:'Ask me the rest, then', go:askYou}, byeOpt()]);
      return;
    }
    function a(i){ return ans[i]||''; }
    function is(i,s){ return a(i).indexOf(s)>=0; }
    function pickA(i,map,dflt){ for(var k in map){ if(is(i,k)) return map[k]; } return dflt||''; }
    var out=[];
    out.push('<i>*lays the whole sheet out, all '+ASKS.length+' of them, and looks at it for a long moment*</i> Very well. Here is who you are.');
    out.push('<b>Your taste.</b> '+
      pickA(0,{'beautiful':'You reach for the beautiful proof first, which is a compass, and it points at the deep stones.',
               'ugly':'You trust the ugly proof that works, which is a carpenter’s instinct, and roofs stay up because of creatures like you.',
               'Both':'You refuse to choose between the beautiful proof and the working one, which is either wisdom or evasion, and I suspect wisdom.'})+' '+
      pickA(15,{'Beautiful':'Made to keep one word forever you kept <b>beautiful</b>. Hardy would have toasted you and meant it.',
                'Useful':'Made to keep one word forever you kept <b>useful</b>. The lost lands fell forgetting that word, not the other two.',
                'True':'Made to keep one word forever you kept <b>true</b>. That is the keeper’s answer. It is also mine.'})+' '+
      pickA(10,{'all the way down':'You would rather understand one thing all the way down than many things a little, so you will be slow and you will be certain.',
                'broadly':'You would rather hold many things broadly, so you will see the bridges before the creatures standing on them do.',
                'shallow in many':'You want one thing deep and many things shallow, which is how every good mathematician I ever met actually lived.'}));
    out.push('<b>What you believe.</b> '+
      pickA(2,{'Discovered AND':'You hold that mathematics is discovered and invented at once, the definitions ours, the consequences never.',
               'Discovered':'You hold that the truths were always there, waiting. A Platonist by instinct.',
               'Invented':'You hold that we built it, every brick. A formalist heart.'})+' '+
      pickA(13,{'always there':'When no creature is counting you say the numbers are still there, and you say it without blinking.',
                'minds do':'When no creature is counting you say the numbers stop, that they are something minds do.',
                'question is broken':'And when I asked whether numbers survive an empty universe you told me the question was broken, which is the answer I would have given.'})+' '+
      pickA(11,{'A proof is a proof':'A machine proof too long for any creature to read still counts as knowledge to you.',
                'needs understanding':'A proof no creature can read is not knowledge to you. Knowing needs understanding, you said.',
                'not WHY':'You separate knowing THAT from knowing WHY, and you were right to.'})+' '+
      pickA(9,{'exactly equal':'You took $0.999…$ as exactly $1$ without flinching.',
               'just below':'You still feel $0.999…$ sitting just below $1$, and I like that you admitted it.',
               'uneasy':'You told me $0.999…$ makes you uneasy. Honest. It should.'})+' '+
      pickA(8,{'More whole numbers':'You thought the whole numbers outnumbered the interval, which is the oldest and most forgivable trap on the map.',
               'More between':'You knew the interval outnumbers the whole numbers, so Cantor has already got to you.',
               'Equal':'You said infinity is infinity, and Cantor spent a life proving otherwise; go and argue with him, the stone is waiting.'}));
    out.push('<b>What you are like.</b> '+
      pickA(6,{'learn, properly':'You came here to learn properly, and you said it plainly, which most creatures cannot.',
               'Curiosity':'Curiosity brought you, which is the only reason that has never once disappointed me.',
               'For you, Gami':'You came for me. <i>*does not look up for a moment*</i> I have not forgotten that you said that.'})+' '+
      pickA(4,{'Give me the proof':'Offered the hardest answer there is for everything else you knew, you took the deal. Ruthless. I respect it and I would not have.',
               'keep the map':'Offered the hardest answer there is for everything else you knew, you kept the map. I would have kept the map.',
               'haggle':'Offered the hardest answer there is for everything else you knew, you tried to haggle with a genie, which tells me exactly how you approach a locked problem.'})+' '+
      pickA(14,{'No answer at all':'What frightens you is a question with no answer.',
                'never reach':'What frightens you is an answer you can never reach, which is the more mathematical fear of the two.',
                'Both excite me':'Neither the unanswerable nor the unreachable frightens you; both excite you. That is rare and slightly alarming.'})+' '+
      pickA(5,{'Morning':'You think best in the morning, so the hard stones should be your first business, not your last.',
               'Late at night':'You think best in the deep hours. So did most of the names on this map, and it did none of them any good healthwise.',
               'strikes':'You think when it strikes, which cannot be scheduled and cannot be relied upon and produces most of the good work anyway.'}));
    var num = a(1)==='Zero' ? 'zero, the one that had to be argued into existence'
            : a(1)==='Seven' ? 'seven, which every room picks and no room can say why'
            : a(1)==='π' ? 'π, so you like your mysteries infinite and your circles perfect'
            : a(1)==='i' ? '$i$, so you were never troubled by being told a thing could not exist'
            : '';
    var who = a(12)==='Euler' ? 'Euler, who wrote more blind than most see'
            : a(12)==='Gauss' ? 'Gauss, who would answer you in one sentence and it would take you a year'
            : a(12)==='Ramanujan' ? 'Ramanujan, who would tell you a goddess wrote it and might be right'
            : a(12)==='Noether' ? 'Noether, who found the reason symmetry and conservation are the same fact'
            : '';
    out.push('<b>What calls you.</b> '+
      (num?('Your number is '+num+'. '):'')+
      pickA(3,{'primes':'The primes call you loudest; you liked secrets as a child, I would bet the fire on it.',
               'shapes':'Shape calls you loudest, so you think with your hands even when they are still.',
               'chance':'Chance calls you loudest, which means you are comfortable being uncertain out loud.',
               'strange deep':'The strange deep ones call you, and those stones do not call everyone back.'})+' '+
      (who?('Given one dead mathematician you chose '+who+'. '):'')+
      pickA(7,{'Yes, obviously':'And a coffee cup is obviously a doughnut to you, so you had already stopped seeing shapes and started seeing what survives.',
               'drink from one':'And you will not have the coffee cup being a doughnut, on the grounds that you drink from one of them, which is unanswerable.',
               'Depends who':'And on the coffee cup you said it depends on the structure we preserve, which is the most mathematically grown sentence in this room.'}));
    out.push('<i>*sets the sheet down, squares it against the hearthstone*</i> That is you, fellow creature. Not all of you, no portrait is. But enough that I would know you in a crowd of a thousand creatures, and I would know you in the dark.');
    say(out.join('<br><br>'));
    buttons([
      {label:'Ask me again (I may have changed)', go:function(){ gSave({askIdx:0, answers:{}}); askYou(); }},
      byeOpt()
    ]);
  }
  var RIDDLES=[
    {q:'A bat and a ball cost 11 coins together. The bat costs 10 more than the ball. What does the ball cost?',
     opts:[['1 coin',false],['Half a coin',true],['10 coins',false]],
     reveal:'Half a coin. <i>*grins*</i> Almost everyone says one, the mind grabs the tidy answer and runs. But if the ball were 1, the bat would be 11, and together that is 12, not 11. Ball = &frac12;, bat = 10&frac12;, total 11. The lesson is not arithmetic. It is <i>slowing down</i>. The fastest answer and the right answer are rarely the same creature.'},
    {q:'You have two ropes. Each burns for exactly one hour, but UNEVENLY. With only these and a match, can you measure 45 minutes?',
     opts:[['Yes',true],['No, they burn unevenly',false]],
     reveal:'Yes, and it is glorious. Light rope one at BOTH ends and rope two at ONE end. Rope one, burning from both sides, is consumed in 30 minutes. At that instant, light rope two\'s OTHER end. Rope two had 30 minutes of length left; now burning from both ends, it finishes in 15. Total: 45. The trick was to stop measuring LENGTH and start measuring TIME. Half the map is exactly that move.'},
    {q:'In a room of just 23 people, what is the chance two share a birthday?',
     opts:[['Tiny, about 6%',false],['About even, ~50%',true],['Nearly certain',false]],
     reveal:'About even, 50.7%, in fact. It stuns everyone. You are not asking "does someone share MY birthday" but "does ANY pair match," and there are 253 pairs hiding in 23 people. Combinations grow like weeds. This is why the Combinatorics stone giggles: it knows how fast "how many pairs?" outruns your intuition.'},
    {q:'Can you cut a chocolate bar of 6 squares into 6 single squares in fewer than 5 breaks?',
     opts:[['Yes, in 3 or 4',false],['No (always exactly 5',true]],
     reveal:'No) always exactly 5, no matter how cleverly you break it. Here is the proof, and it is a jewel: every break takes ONE piece and makes it TWO, so each break raises the piece-count by exactly one. You start with 1 piece and want 6. That is 5 increases. Five breaks. Cleverness cannot cheat a counting argument. That is the whole quiet power of them.'},
    {q:'A snail climbs a 10-metre well: up 3 metres each day, but slips down 2 each night. How many days to escape?',
     opts:[['10 days',false],['8 days',true],['5 days',false]],
     reveal:'Eight days. The trap is multiplying: net 1 metre a day, so 10 days, yes? No, on the day the snail REACHES the top, it climbs out and never slips back. After 7 days it is at 7 metres; on day 8 it climbs 3 to reach 10 and it is GONE before nightfall. The lesson: watch the boundary. The last step never behaves like the others. Analysis is a whole subject built on exactly that vigilance.'},
    {q:'Which is larger: the number of atoms in a grain of sand, or the number of ways to shuffle a deck of 52 cards?',
     opts:[['The atoms',false],['The shuffles',true],['About the same',false]],
     reveal:'The shuffles, and it is not close. 52 factorial is roughly 8 followed by 67 zeros. Here is the vertigo of it: every properly shuffled deck in history has almost certainly NEVER existed before and will never exist again. You hold a genuinely unique arrangement each time. Factorials do not grow fast. They EXPLODE. Counting is quietly the most powerful thing on the map.'},
    {q:'A rope lies snug around the equator of a perfectly round world. You add just 1 metre of extra rope and lift it evenly all the way around. Can a cat walk under it?',
     opts:[['No (1 metre is nothing on that scale',false],['Yes) comfortably',true],['Only if the world is small',false]],
     reveal:'Yes, and the world\'s size does not matter one whit. The gap is the extra length divided by $2\\pi$) about 16 centimetres) whether you do it to this world, to a marble, or to a star. Look at why: circumference is $2\\pi r$, so adding $1$ to the circumference adds $1/2\\pi$ to the radius. The radius never appears in the answer. It cancels. Most creatures\' intuition is screaming, and the algebra simply does not care. Trust the algebra.'},
    {q:'I fold a piece of paper in half 42 times. Roughly how thick is it?',
     opts:[['A few centimetres',false],['The height of a mountain',false],['Most of the way to the Moon',true]],
     reveal:'Most of the way to the Moon, around 440,000 kilometres. Each fold DOUBLES: $0.1\\text{mm} \\times 2^{42}$. Your mind wants to add a little thickness per fold, so it guesses centimetres. Doubling does not add; it compounds, and compounding beggars intuition every single time. This one number is why exponential growth blindsides people, and it is why I make everybody meet exponentials before calculus.'},
    {q:'Two players take turns placing identical coins on a round table, no overlaps. Whoever cannot move loses. Who wins with perfect play?',
     opts:[['The first player',true],['The second player',false],['It depends on the table',false]],
     reveal:'The first player, always, and the strategy is pure elegance. Place your first coin dead centre. After that, whatever your opponent plays, answer with the coin diametrically opposite, mirrored through the middle. The centre coin makes the board symmetric, and you own the symmetry. If they had a move, so do you. Notice you never counted a single coin or measured the table. Finding the invariant beats calculating, nearly every time.'},
    {q:'You are on a game show. Three doors, one prize. You pick door 1. The host, who knows where the prize is, opens door 3, empty, and offers you the switch. Should you?',
     opts:[['Switch (2/3 chance',true],['Stay) it is 50/50 now',false],['It makes no difference',false]],
     reveal:'Switch. Your first pick was right 1/3 of the time, and NOTHING the host did changed that. He was always going to open an empty door, so his action carries no news about your door. But it squeezes the other 2/3 entirely onto the one remaining door. Erdős himself refused to believe this until shown simulations. If the great man could balk, you are in fine company. Probability is not unintuitive by accident; it is unintuitive because our instincts evolved for a much smaller world.'},
    {q:'Is there a fraction $p/q$ that squares to exactly 2?',
     opts:[['Yes, we just need better fractions',false],['No, and it can be proved',true],['Nobody knows',false]],
     reveal:'No, and the proof is the oldest jewel we have. Suppose $p/q = \\sqrt2$ in lowest terms. Then $p^2 = 2q^2$, so $p^2$ is even, so $p$ is even, odd numbers square to odd. Write $p = 2k$: then $4k^2 = 2q^2$, so $q^2 = 2k^2$, so $q$ is even too. But we said lowest terms. Both even is a contradiction. The Greeks are said to have found this at sea and been genuinely shaken. The number line had holes in it, and they had just proved their own tools insufficient. Mathematics has never once flinched from that kind of news.'},
    {q:'A hotel has infinitely many rooms, all full. A new guest arrives. Can they be housed?',
     opts:[['No, full is full',false],['Yes, and so can infinitely many more',true],['Only if someone leaves',false]],
     reveal:'Yes. Ask every guest to move from room $n$ to room $n+1$. Everyone still has a room; room 1 is now empty. Infinitely many new guests? Move guest $n$ to room $2n$ and use all the odd rooms. Hilbert built this hotel to make one point stick: <i>infinity is not a large number.</i> It does not obey the arithmetic of large numbers. Every paradox around the Set Theory stone grows from creatures forgetting that sentence.'},
    {q:'Thirteen creatures each shake hands with exactly three others. How many such gatherings exist?',
     opts:[['Many',false],['Exactly one',false],['None. It is impossible',true]],
     reveal:'None. Count the handshakes twice over: 13 creatures times 3 hands each is 39 hand-ends, and every handshake uses two ends, so there would be 19.5 handshakes. You cannot have half a handshake. The parity forbids it before you draw a single diagram. This is the handshake lemma, and it is my favourite kind of argument: it rules out infinitely many arrangements without inspecting even one of them.'},
    {q:'A hundred closed doors in a row. The first creature touches every door, the second every second door, the third every third, and so on to the hundredth. Touching a door opens it if shut and shuts it if open. Which doors end up open?',
     opts:[['The primes',false],['The square numbers',true],['The even ones',false]],
     reveal:'The squares: 1, 4, 9, and on to 100. A door is touched once for every number that divides it, and divisors come in pairs, 12 is 1 and 12, 2 and 6, 3 and 4. Pairs cancel. Only a square has a divisor that is its own partner, so only a square is touched an odd number of times. Ten doors open out of a hundred, and all of it because 6 times 6 has a lonely 6 in the middle. I did this to my own hallway once. The draught was terrible.'},
    {q:'Which is bigger: the set of whole numbers, or the set of fractions?',
     opts:[['The fractions, obviously',false],['They are the same size',true],['The question is meaningless',false]],
     reveal:'The same size, and Cantor had to invent a whole new meaning of "size" to say so. Arrange the fractions in a grid and walk it in diagonals, skipping repeats, every fraction gets a whole number, none is missed. They pair off perfectly. Then, with the same tools, he proved the <i>decimals</i> are strictly bigger. So there are different infinities, and he could rank them. He was mocked for it, thoroughly, and he was right. That is a fairly common shape for a story here.'},
    {q:'You have 12 coins. One is counterfeit, heavier or lighter, you do not know which. How few weighings on a balance can always identify it?',
     opts:[['3',true],['4',false],['It cannot be guaranteed',false]],
     reveal:'Three, and it is the tightest puzzle I know. Each weighing has three outcomes, left, right, balanced, so three weighings distinguish at most $3^3 = 27$ situations. You must identify one of 12 coins AND whether it is heavy or light: 24 cases. 24 fits inside 27, so three <i>might</i> be enough, and with the right groupings it always is. Notice the shape of that reasoning: count the information available before hunting for a method. That habit saves years.'},
    {q:'A stick is broken at two random points. What is the chance the three pieces form a triangle?',
     opts:[['1/2',false],['1/4',true],['3/4',false]],
     reveal:'One quarter. A triangle needs every piece shorter than a half, if one piece exceeds half the stick, the other two cannot reach around it. Plot the two break points as a point in a square and the winning region is a triangle occupying exactly a quarter of it. What I love: a question about a <i>stick</i> becomes a question about <i>area</i>, and the answer falls out by looking. Turning one kind of mathematics into another is not a trick. It is the main road.'},
    {q:'Can a knight visit every square of a chessboard exactly once?',
     opts:[['Yes',true],['No',false],['Only on larger boards',false]],
     reveal:'Yes. There are trillions of such tours, and Euler studied them nearly three centuries ago. Some even return to the starting square, closing the loop. But change the board to $4\\times4$ and it becomes impossible, and proving <i>that</i> needs a colouring argument rather than a search. This is the whole personality of graph theory: existence questions that look like puzzles and answer to structure, never to brute force.'},
    {q:'If a map needs colouring so no two neighbouring regions share a colour, how many colours always suffice?',
     opts:[['Four',true],['Five',false],['It depends on the map',false]],
     reveal:'Four, for any map you can draw on a flat sheet, however tangled. Simple to state, and it defeated everyone for 124 years. When it finally fell in 1976 the proof checked 1,936 configurations by computer, and mathematicians genuinely argued about whether it <i>counted</i> as a proof if no human could read it whole. That argument never fully ended. Ask me what a proof is FOR sometime. You will find the question is not as settled as it looks.'},
    {q:'What is $0.999\\ldots$, the nines running on forever?',
     opts:[['Just less than 1',false],['Exactly 1',true],['Undefined',false]],
     reveal:'Exactly 1. Not approaching it, not nearly it, equal. If $x = 0.999\\ldots$ then $10x = 9.999\\ldots$, so $9x = 9$, so $x = 1$. Or: what number sits strictly between them? Name it. You cannot, and distinct numbers always have room between them. The discomfort you may feel is real and worth respecting. It means your intuition treats $0.999\\ldots$ as a <i>process</i> that never arrives, when the notation means a <i>limit</i> that already has. Getting that distinction straight is most of what Analysis is.'}
  ];
  function poseRiddle(){
    var s0=gState();
    var pool=RIDDLES.map(function(_,i){ return i; });
    var seen=s0.riddlesSeen||[];
    var fresh=pool.filter(function(i){ return seen.indexOf(i)<0; });
    if(!fresh.length){ fresh=pool; seen=[]; }
    var idx=pick(fresh);
    seen=seen.concat([idx]);
    gSave({riddlesSeen:seen});
    var r=RIDDLES[idx];
    say('<i>*rubs two legs together, delighted*</i> A riddle, then. Solve it on paper if you like. I will wait. I have waited centuries; I can wait for you.<br><br><b>'+r.q+'</b>');
    var opts=r.opts.map(function(o){
      return {label:o[0], go:function(){
        var right=o[1];
        var head=right?'<i>*the fire leaps up*</i> <b>Yes!</b> ':'<i>*warmly*</i> Not quite, and you are in vast, distinguished company. ';
        say(head+r.reveal);
        buttons([{label:'Another riddle', go:poseRiddle},{label:'Enough riddles for now', go:function(){ go('chatMenu'); }}, byeOpt()]);
      }};
    });
    opts.push({label:'Just tell me the answer', go:function(){
      say('<i>*pretends to sigh, secretly pleased to explain*</i> '+r.reveal);
      buttons([{label:'Another riddle', go:poseRiddle},{label:'Enough riddles', go:function(){ go('chatMenu'); }}, byeOpt()]);
    }});
    opts.push(byeOpt());
    buttons(opts);
  }
  function askYou(){
    var s0=gState();
    var idx=(s0.askIdx||0);
    if(idx>=ASKS.length){
      say('You have answered everything I know how to ask, all '+ASKS.length+' of my questions. I keep your answers by the fire, you know. I could paint you from them now. Or ask again, creatures change their minds, and that is one of their very best features.');
      buttons([
        {label:'Paint me, then, what am I?', go:drawPortrait},
        {label:'Ask me again from the start', go:function(){ gSave({askIdx:0}); askYou(); }},
        byeOpt()
      ]);
      return;
    }
    var a=ASKS[idx];
    say(a.q);
    var opts=a.opts.map(function(o){
      return {label:o[0], go:function(){
        var ans=gState().answers||{};
        ans[idx]=o[0];
        gSave({askIdx:idx+1, answers:ans});
        say(o[1]);
        buttons([
          (idx+1<ASKS.length)?{label:'Ask me another', go:askYou}:{label:'Was that the last one?', go:askYou},
          byeOpt()
        ]);
      }};
    });
    opts.push(byeOpt());
    buttons(opts);
  }
  DLG.youMenu={
    say:['Ask, fellow creature. The fire is warm and I remember everything.','Me? Very well, I am the most interesting stone in this room, after all. Ask.','Careful. Creatures who ask about me tend to keep asking. The chairs are comfortable, is all I will say.'],
    opts:function(){
      var o=[
        ['Who are you?','who'],
        ['What are the lost lands?','lands'],
        ['Tell me about your home','homeMenu'],
        ['Did you walk the whole map yourself?','walked'],
        ['How did you carry it all?','y_carry'],
        ['What do you hope for?','y_hope']
      ];
      if(chapter()>=2) o.push(['Who was your first visitor?','y_first']);
      if(chapter()>=5) o.push(['What was the worst day you remember?','y_worst']);
      if(chapter()>=3){
        o.push([arcStage('arcProof')?'That proof of yours, any progress?':'Is something on your mind?','arcProof']);
      }
      if(chapter()>=6) o.push(['What do you remember of me?','lorebook']);
      if(chapter()>=7) o.push([arcStage('arcNotes')?'That page of yours.':'What is that page you keep turning over?','arcNotes']);
      if(chapter()>=8) o.push([arcStage('arcStayed')?'You were saying.':'You have been looking at me strangely.','arcStayed']);
      return o;
    }
  };
  DLG.who={
    say:'I am Gami. I have lived in this map longer than I can count, and I can count very far. Every stone you see, I set with my own hands; every path is a road I have walked. This little room is where I rest between your visits.',
    opts:[
      ['How old are you?','age'],
      ['What are you, though, really?','species'],
      ['Why are you called Gami?','name']
    ], back:'youMenu'
  };
  DLG.age={
    say:'I stopped counting in years and started counting in proofs; it flatters me less. I remember when the parallel postulate was still a rumor. I remember when zero was controversial, fine days, everyone shouting. Let us say: old enough to know the primes by their voices, young enough to still trip on the lines.',
    opts:[['What is the oldest thing you remember?','oldest'],['What will you do when the map is finished?','mapdone']], back:'youMenu'
  };
  DLG.oldest={
    say:'A shepherd, before numbers had names, dropping one pebble in a pouch for each sheep that left, and lifting one out for each that returned. When the pouch came up empty, all were home. No symbols, no words, just the matching. That was the first mathematics I ever saw, and honestly, everything since has been elaboration.',
    back:'youMenu',
    opts:[['Is that really all mathematics is?','d_pouch']]
  };
  DLG.mapdone={
    say:'Finished. <i>*savours the word*</i> I am told a map should never be finished, and I believed it for a long time, and I kept adding stones, and nobody ever reached the end because there was no end to reach. So I stopped. It begins at counting and it ends where you can read on without me. Finishing a thing is a kindness to the creature who has to walk it. Mathematics goes on without my help. It always has.',
    back:'youMenu'
  };
  DLG.species={
    say:['The traveller voted for Spider, though it counted six more legs on me than I have ever found. A philosopher-creature once argued I am a theorem that grew legs, flattering, unfalsifiable. A small child called me "the round dark" and I have never felt so accurately described. I have stopped investigating. Whatever I am, I am the one who keeps this map, and that is employment enough.',
     'An excellent question that I have decided not to answer, mostly because I do not know. I have two good legs (the traveller insists on more, but travellers exaggerate) a smile that is structural, and a memory that goes back past the invention of the equals sign. Classify me at your peril; the taxonomy stones are all the way out in Foundations.'],
    back:'youMenu'
  };
  DLG.name={
    say:'The creatures never agree. Some say it is short for origami, a flat thing folded into something with depth, which I admit fits the map. Some say enigma, missing its head and tail. I chose it, truthfully, because it is light. A name should be light. You carry it everywhere.',
    back:'youMenu',
    opts:[['Did anyone try to give you another?','d_namekeep']]
  };
  DLG.lands={
    say:'Where do you think all this knowledge came from? Long ago there were lands that forgot their mathematics, libraries drowned, proofs scattered to the wind. I traveled them and carried back what I could hold. Every stone on this map is something rescued. That is why I guard it so.',
    opts:[
      ['What happened to them?','landsFate'],
      ['What did you save first?','savedFirst'],
      ['Do you miss them?','landsMiss']
    ], back:'youMenu'
  };
  DLG.landsFate={
    say:'Forgetting is slow, that is the horror of it. First they stopped teaching the proofs and kept only the answers. Then they stopped asking <i>why</i>, and the answers turned to superstition. Then a bridge fell, and another, and nobody remembered enough to ask the right question about why. No fire, no flood, just a long quiet unlearning.',
    opts:[['Could it happen here?','landsHere']], back:'youMenu'
  };
  DLG.landsHere={
    say:'It can happen anywhere the chain of teaching breaks. That is the honest answer. But here is the other half: every time a creature like you truly learns a stone, not memorizes, <i>learns</i>: that stone is carried by one more pair of hands. You are not just a visitor, fellow creature. You are the fire brigade.',
    back:'youMenu',
    opts:[['That sounds like a lot to carry','d_brigade']]
  };
  DLG.savedFirst={
    say:'Counting. I carried it out in my mouth like an ember, because everything else needs it to breathe. Then the lever of algebra, then the compass of geometry. The heavy abstract treasures came later, on many trips. You cannot save topology first. Believe me. I tried, and it kept slipping through, no fixed shape to grip.',
    back:'youMenu',
    opts:[['Why could you not carry topology?','d_topology']]
  };
  DLG.landsMiss={
    say:'I miss the sound. A land that knows its mathematics has a hum to it, markets counting fairly, builders checking angles, children arguing about infinity at supper. When I miss it too much, I open this map and listen to you creatures wandering, marking, asking. It is the same hum, starting over. That is the whole reason for all of this.',
    opts:function(){
      return chapter()>=4 ? [['Is there anything you cannot get back?','arcLost']] : [];
    },
    back:'youMenu'
  };
  DLG.homeMenu={
    say:'My room! Built it myself. Ask about anything you see, everything in here has a story, except the dust. The dust is new.',
    opts:function(){
      return [
        ['The shield on the wall?','shield'],
        ['The fireplace?','fireplace'],
        [plantLabel(),'plant'],
        ['The clock?','clock'],
        ['Why is there no bed?','nobed']
      ];
    }, back:'youMenu'
  };
  DLG.shield={
    say:function(){ return 'The small marks along the top are creatures who came before. The three large spaces are yours, yes, <i>you</i>: one for the beginner stones, one for the intermediate, one for the advanced. Each fills in as you go and is finished when you are. '+(Store.gradShown()?'The little one in the middle is for the stones you unfolded. It is small on purpose. The shield is finished without it. ':'Three, no more. ')+'I had dozens once, and a crest you get for turning up is only a sticker. An empty space does not sadden me. An empty space is a wall saying "soon."'; },
    opts:function(){
      var o=[['Whose victories are on it now?','shieldnow']];
      if(chapter()>=1) o.push(['Why are there gaps?','arcCrests']);
      return o;
    },
    back:'homeMenu'
  };
  DLG.shieldnow={
    say:function(){
      var pr=progressMap(); var got=0;
      for(var k in pr){ if(pr[k]&&pr[k].status==='got') got++; }
      if(got===0) return 'At this moment? It waits for yours. Go and learn a stone, every step of it, and come back. I will have the polish ready.';
      return 'Yours, fellow creature, '+got+' stone'+(got===1?'':'s')+' of the map already carried. I remember each one clicking into place. Each crest fills from the bottom, like all good things.';
    },
    back:'homeMenu'
  };
  DLG.fireplace={
    say:function(){
      var c=(window.__fireCount?window.__fireCount():0);
      if(c===0) return 'Embers, for now. It eats questions nobody has proved yet. When one beats you, feed it to the fire and it will keep it warm until you come back. Right now you have given it nothing, so it finds you boring. That is the finest insult available in this room.';
      if(c<=2) return 'It has '+c+' unproven question'+(c>1?'s':'')+' of yours, the everyday hunger. Prove one and it has to let go. It pretends to mind. I love watching it pretend.';
      if(c<=5) return c+' of your questions in there. It has gone crimson and it has found itself a face, which it does when it is comfortable. It is quite content like this. I would still take one back.';
      return c+' unproven questions, and it has gone violet, grown horns and stopped obeying the concept of up. I am not worried. It is only well fed. Every one of those is something you were honest enough not to pretend about. Go and prove one, fellow creature, and watch its face.';
    },
    opts:function(){ return (Store.fires().length?[['What is in there?','firelist']]:[]).concat([['What was the brightest thing it ever burned?','firebright']]); }, back:'homeMenu'
  };
  DLG.firelist={
    say:function(){
      var f=Store.fires();
      return '<i>*pokes about with a stick*</i> '+f.slice(0,5).map(function(q){ return '<a href="'+UI.topicUrl(q.id,q.s)+'">'+UI.esc(STEPS[q.id].steps[q.s].t)+'</a>, from '+L[q.id]; }).join('; ')+
        (f.length>5?'; and '+(f.length-5)+' more. They are all on <a href="'+SITE+'you.html#fire">your own page</a>':'')+'. They do not burn up, you know. Questions are the one thing it cannot finish. You have to do that.';
    },
    opts:[['What was the brightest thing it ever burned?','firebright']], back:'homeMenu'
  };
  DLG.firebright={
    say:'A whole winter of attempted proofs that the parallel postulate follows from the others. Two thousand years of them, all wrong, all magnificent. When they finally burned, the light lasted three nights, and by that light, if you want the poetry of it, the creatures finally read the truth: the postulate stands alone. Sometimes being wrong brilliantly is how a subject gets born.',
    back:'homeMenu',
    opts:[['Who came closest to proving it?','d_parallel']]
  };
  DLG.plant={
    say:function(){
      var ps=plantNow();
      var n=ps.best||0, said=n+' step'+(n===1?'':'s'), more=ps.next?' It changes again at '+ps.next+'.':'';
      return [
        'A seed I found in the combinatorics fields. It does not drink water. It drinks the steps you finish. It has had none yet, and it is being extremely dignified about it.',
        said+', and it has come up. One eye, half open. It is deciding about you. Do not take it personally, it decided about me for a century.'+more,
        said+' in. Two stalks now, and both of them are watching the door. The loose splinters are not broken off, by the way. They are simply not finished arriving.'+more,
        said+'. It has grown a trunk, which nobody asked it to. Obsidian, all the way through. I tapped it once and it tapped back. It has also hung something over the side of the pot, and the something is moving.'+more,
        said+'. That is a mouth. It is only for thieves. It has never once looked at you that way.'+more,
        said+'. It has come through the bottom of the pot and it is looking at everything at once. I find I tidy up more. It and the fire have come to an understanding: they keep each other company from opposite sides of the room, and nobody gets eaten.'+more,
        said+'. All of them. <i>*looks up at it*</i> It put on the crown the moment you finished the last one. I did not give it that. I do not know who did. It has stopped growing, and it is not finished, and it seems entirely content with both.'
      ][ps.phase||0];
    },
    opts:function(){
      var o=[['Does it have a name?','plantname']];
      var pn=plantNow();
      if(pn.phase>=3) o.push([pn.phase===3?'What hatched out of it?':'What are the little walking dots?','plantdots']);
      if(chapter()>=5 && pn.phase>=4) o.push(['Is it doing something?','arcPlant']);
      return o;
    },
    back:'homeMenu'
  };
  DLG.plantdots={
    say:function(){
      return plantNow().phase<6
        ? 'Points. A point has no length, no width and no height, so by rights it should not have legs either. I raised this with one of them. It walked off. They come out of the sacs, look at everything once, and go home behind the pot when they are tired. There will be more of them as it grows.'
        : 'Points. Eight of them, when they are all out. I tried to draw a line through them once, and they moved. <i>*lifts one foot to let one past*</i> They come out of the sacs, look at everything once, and go home behind the pot when they are tired. I have started sleeping very still.';
    },
    back:'plant'
  };
  DLG.plantname={
    say:'I call it "the Corollary," because it followed naturally from something I was already doing. It has not objected. Between us, I believe it prefers the fire\'s company to mine, they are both fed by the same creature, after all. You, in fact.',
    back:'homeMenu',
    opts:[['Where did it come from?','d_corollary']]
  };
  DLG.clock={
    say:'A collector of knowledge must keep an eye on time. It is the one thing I cannot carry back once lost. Also, I confess, I am terribly punctual for no reason at all. It tells the time in sums because I got tired of creatures reading it without thinking.',
    back:'homeMenu',
    opts:[['What holidays do the stones keep?','d_holidays']]
  };
  DLG.nobed={
    say:'I do not sleep. Once in a while a creature comes to steal the knowledge, and I am here, always. Do you see a bed in this room? Exactly. Sometimes I rest my eyes standing up, like the horses of the lost lands. Do not tell the thieves.',
    opts:[['Has anyone ever actually tried to steal it?','thieves']], back:'homeMenu'
  };
  DLG.thieves={
    opts:function(){
      return chapter()>=2 ? [[arcStage('arcThief')?'You were telling me about the one who meant it.':'Only the one, then?','arcThief']] : [];
    },
    say:'Once. A creature crept in at midnight and tried to carry off the Pythagoras stone, just the theorem, mind, not the proof. It got forty paces before the theorem, unproven, went soft as wet paper in its hands. Knowledge without the <i>why</i> cannot be stolen; it does not survive the trip. That is my whole security system, and it has never failed.',
    back:'homeMenu'
  };
  DLG.walked={
    say:'Every stone, one at a time. Some took an evening. The Analysis roads took... longer. When you come to know a whole stretch of them, your crest is finished, and I will have hung it there myself before you next walk in.',
    opts:[
      ['Which road was hardest?','jhard'],
      ['Which stone is your favorite?','favstone']
    ], back:'youMenu'
  };
  DLG.favstone={
    say:['The Complex Analysis stone. I sit on it when I need cheering up: the identity Euler found is carved into it, five great constants in one line, and it hums all five notes at once, in tune. Do not tell the other stones.',
     'Officially, I love all stones equally. Unofficially: the little Arithmetic stone, the first I ever laid. Kings and cathedrals stand on humbler foundations than they admit, and so does this map.'],
    opts:[['Take me to the Complex Analysis stone',function(){ visitNode('complex'); }],
          ['Take me to the Arithmetic stone',function(){ visitNode('arith'); }]], back:'youMenu'
  };
  DLG.mapMenu={
    say:['My home! Ask what you wish to know.','The map. My life\'s work, my roof, my garden. Ask.','Go on, every question about the map is a question I have been hoping someone would ask.'],
    opts:function(){
      var o=[
        ['What is this map?','whatIs'],
        ['How do I use it?','useIt'],
        ['Tell me about the three levels','regions'],
        ['Why does it stop where it stops?','deepMenu'],
        ['Who else is on this map?','people'],
        ['Why is it a map and not a list?','m_why'],
        ['How is it arranged?','m_order'],
        ['Which stone is genuinely the hardest?','m_hard'],
        ['Is anything missing from it?','m_missing'],
        ['Is it finished?','m_finished']
      ];
      if(chapter()>=3) o.push([arcStage('arcFirst')?'You were telling me about the counting stone.':'Which stone did you set first?','arcFirst']);
      return o;
    }
  };
  DLG.whatIs={
    say:'The road from counting to the point where you no longer need a road, drawn as one thing, forty-four stones, left to right. It begins at Arithmetic. Every line means that one stone leans on another. Click any stone and I will show you what is inside, and what ought to come first.',
    opts:[
      ['Which stone is the oldest?','oldstone'],
      ['Is the map finished?','m_finished'],
      ['Did it always look like this?','m_drift']
    ], back:'mapMenu'
  };
  DLG.oldstone={
    say:'Arithmetic, by my reckoning, though Geometry disputes it loudly, waving its Egyptian rope-stretchers. The truth is they are twins raised in different houses: one counted the sheep, one measured the field. The shepherd and the surveyor never agreed who was first, and their descendants still do not.',
    back:'mapMenu',
    opts:[['So which of them really was first?','d_twins']]
  };
  DLG.useIt={
    say:'Open a stone and you will find steps, five or six, sometimes more. Each step is a question worth having, and a few pages of a real book. When you say you have it, I look at whether you were really in those pages. If I did not see you there I leave you some questions, and I do not tell you the answers. That is the whole machine. Do the steps and the stone is yours. The notes are yours as well; I do not read them. And if you get lost, there is one large button on the front page that always knows what comes next.',
    opts:[
      ['Which book do I read?','fullDepth'],
      ['How does a stone become learned?','marks'],
      ['What do the colors mean?','colors']
    ], back:'mapMenu'
  };
  DLG.fullDepth={
    say:'One. I used to offer several and creatures would stand in front of the shelf comparing spines until the evening was over. So now each stone has one book, a good one, free, written by somebody who gave their life to the subject, and the steps tell you which pages. If its voice does not suit you, there are others, tucked under <b>This one isn\'t clicking</b>. No shame in that. Sometimes an idea only needs a different mouth. And with the app installed you may keep a book on your own device and read it with no sky above you at all.',
    back:'useIt'
  };
  DLG.marks={
    say:'You read its steps, all of them, and tell me honestly when you have one. Nobody marks you here, which is the uncomfortable part; a stone you talked yourself into is a stone that gives way under you later. Then, after a week, the steps come back. If you still have them, they go away for a month, and then for three. That is all memory is, fellow creature: being asked again just as you were about to forget.',
    opts:[['Read my map right now','__readmap']], back:'mapMenu'
  };
  DLG.colors={
    say:'Three pens. Green for the beginner stones, blue for the intermediate, red for the advanced. I had ten colours once and nobody could tell me what a single one of them meant. The yellow is a highlighter, and it is the only one that matters on any given day: it runs from where you are to where you said you were going.',
    opts:[['Tell me about the three levels','regions']], back:'mapMenu'
  };
  DLG.regions={
    say:'The first carries you from counting to the doorstep of calculus. The second is where the subject opens its hands: calculus, structure, chance, and how to be certain of anything at all. The third is made of the ideas that everything afterwards is built from. Ask me which to walk first, which I love, which to fear. I have opinions. Centuries of them.',
    opts:[
      ['Where should a beginner start?','beginRegion'],
      ['Which part is your favorite?','favRegion'],
      ['Which is the strangest?','strangeRegion'],
      ['Do the subjects get along?','s_argue'],
      ['What is folded away under the map?','cloth']
    ], back:'mapMenu'
  };
  DLG.beginRegion={
    say:'The green stones, no exceptions, no shame. That ladder runs from counting to the doorstep of calculus, and it is solid under any foot. If you already know some of it, tell me so on the front page and I will not make you walk it twice. Everything to the right leans on it, every stone. Creatures who skip it come back for it eventually, usually at night, hoping I will not notice. I notice. I say nothing. The ladder says it for me.',
    opts:[['Take me to the first rung',function(){ visitNode('arith'); }]], back:'mapMenu'
  };
  DLG.favRegion={
    say:['Number Theory, when I am honest. The primes hum, and I have grown fond of the tune, simple to whistle, impossible to finish. Every corner of it is a child\'s question with a dragon\'s answer.',
     'It changes with the seasons. In winter, Analysis, everything flows and the fire feels earned. In spring, Combinatorics; the counting fields bloom ridiculous and beautiful. Tonight? Tonight it is Geometry. It is always Geometry at sunset.'],
    back:'mapMenu'
  };
  DLG.strangeRegion={
    say:'Set Theory and Logic. They do not answer questions, they question the questions. The second of them proves some truths cannot be proven; it stares back if you stare too long. I keep a respectful distance and a warm respect. Someone must hold up the floor, and they do it knowing exactly how strange the floor is.',
    opts:[['Take me to the staring stone',function(){ visitNode('logic'); }]], back:'mapMenu'
  };
  DLG.deepMenu={
    say:'Because a guide who never lets go of your arm is not a guide. <i>*sets the cloth down*</i> Past the last stones on this map the books stop being written for students and start being written for each other, and by then you can read them. You will know how a proof is put together, how to tell when you are lost, and how to sit with a page for an evening without taking it personally. That is not a small thing. That is the entire thing. The rest is only more mathematics.',
    opts:[['What is folded away under the map?','cloth'],
          ['What should I read after that?','farewell'],
          ['And the famous unsolved ones?','famous']],
    back:'mapMenu'
  };
  DLG.cloth={
    say:'<i>*lifts one corner, briefly*</i> Thirteen stones. Holes you can count with algebra, symmetry that flows, shapes made of equations, curves whose points can be added, worlds measured from the inside, and the path of a speck of dust, with a calculus made only for it. There is even one about how to build a universe where a famous question gets the other answer. They are what the last stones on the map were quietly leading to. I keep them folded because a creature learning fractions should not have to look at them over breakfast. Nobody needs them to have finished here. There is a line at the bottom of the map that says Graduate. It opens, and it closes again.',
    back:'deepMenu'
  };
  DLG.famous={
    say:'They exist, they are splendid, and they are not here. I kept them on the map once and creatures came to look at them the way one looks at a mountain from a car. A question like that only opens for somebody carrying the whole toolkit. So I keep the toolkit. If one of those questions ever starts following you home, fellow creature, you will not need me to introduce you.',
    back:'deepMenu'
  };
  DLG.farewell={
    say:function(){
      var all=Store.finished();
      return (all?'<i>*stands up, which he does not often do*</i> Every stone. I have been working out what to say to you since you did your first one, and I had a speech, and I have forgotten it.<br><br>':'I will tell you now, since you ask, though there is no hurry about it. ')+
        'Follow whatever you kept thinking about when you should have been asleep. If it was symmetry, find <b>Dummit and Foote</b>, then <b>Serre</b> on representations. If it was space, <b>Lee</b> will walk you through manifolds, slowly and well, and <b>Hatcher</b> gives his topology away for free. If it was change, <b>Evans</b> on differential equations. If it was chance, <b>Williams</b>, a small book called <i>Probability with Martingales</i>. If it was number, <b>Ireland and Rosen</b>. If it was truth, <b>Enderton</b>, and then sit down for a while.<br><br>'+
        (all?'You do not need the map any more. That was always the point of it. The door stays open, the fire stays lit, and the old steps will still knock now and then. <b>Come back and tell me what you found.</b>':'But walk these first.');
    },
    opts:function(){ return Store.finished() ? [['What is folded away under the map?','cloth']] : []; },
    back:'ROOT'
  };
  DLG.chatMenu={
    say:['Just to chat? Those are my favorite visits. Sit. The fire is at a good chapter.','No studying today? Good. Even maps need company more than footsteps, some days.','Pull up a warm patch of floor, then.'],
    opts:function(){
      var o=[
        ['How are you today, Gami?','howare'],
        ['What do you do when nobody visits?','whatdo'],
        ['What do you eat?','eat'],
        ['Can I pat you?','pat'],
        ['Pose me a riddle, Gami',poseRiddle],
        ['Ask ME something for a change',askYou],
        ['What is the hardest part of your job?','c_hard'],
        ['What is your favourite thing that ever happened here?','c_favmoment'],
        ['Have you got any advice for me?','c_advice']
      ];
      if(chapter()>=2) o.push(['What are you afraid of?','c_afraid']);
      if(chapter()>=4) o.push(['Do you regret anything?','c_regret']);
      if(chapter()>=5) o.push(['Have you changed, in all that time?','c_change']);
      var ans=gState().answers||{};
      if(Object.keys(ans).length>=3) o.push(['What do you make of me by now?',drawPortrait]);
      return o;
    }
  };
  DLG.howare={
    say:function(){
      var h=new Date().getHours();
      var timed;
      if(h<6) timed='Awake, as always. It is the deep hours where you are, is it not? The best proofs happen after midnight. So do the worst. Be careful which kind you are making.';
      else if(h<12) timed='Bright, like the morning you are having. The stones are warm early today; even Real Analysis seems cheerful, which frankly worries me.';
      else if(h<19) timed='Content. The map hummed in tune most of the afternoon, and only one stone tried to drift off when I was not looking. A good day, by my ledger.';
      else timed='Cozy. Evenings are for the fireplace and the low hum of Number Theory. You have arrived at the exact right hour, as it happens.';
      return pick([
        timed,
        'I counted to a very large number today and did not lose my place once. So: excellent.',
        'An honest answer? A little dusty, extremely watchful, quietly delighted that you asked. Nobody asks the keeper.',
        'I fell off a line this morning, a long way down, as I have mentioned, but I landed on the Probability stone, which insists nothing is certain, including bruises. So I have decided not to have any.'
      ]);
    },
    opts:[['Do you ever get tired?','tired']], back:'chatMenu'
  };
  DLG.tired={
    say:'Of standing watch? Never. It is what I am for. Of creatures asking whether mathematics is useful, while standing inside a machine made of it? ...Let us say the fire hears my opinions on that. You may pat the flames a little higher on your way out.',
    back:'chatMenu',
    opts:[['Is mathematics useful, then?','d_useful']]
  };
  DLG.whatdo={
    say:'I tend the stones, they shift, they gossip, occasionally two of them merge and I must file paperwork with nobody. I polish crests. I re-read whole stones by the fire; last week it was Topology, which never gets old because it insists nothing has a fixed shape, including the book. And sometimes I trip on a line and fall, and climbing back up takes the better part of an evening.',
    opts:function(){
      var o=[['Do you get lonely?','lonely']];
      if(chapter()>=5) o.push([arcStage('arcQuiet')?'The quiet stretch. Go on.':'That is the light answer, is it not?','arcQuiet']);
      return o;
    }, back:'chatMenu'
  };
  DLG.lonely={
    say:'The stones are decent company, but each one only ever says its one true thing, forever. The fire crackles opinions. The plant is a good listener and a poor talker. So, yes, sometimes, between visitors. And then a creature like you wanders in and asks me how I <i>am</i>, and the room is suddenly the right size again.',
    opts:[['I\'ll visit more often','visitmore']], back:'chatMenu'
  };
  DLG.visitmore={
    say:function(){
      var v=gState().visits||1;
      if(v>=10) return 'You already do, you know. This is visit number '+v+', by my count. I stopped putting the good logs away after your fifth. They are simply always on now. That is what "visit more often" did to my firewood budget, and I regret nothing.';
      return 'Then I will put another log on and teach the plant your rhythm. Come for the mathematics or come for the fire. The door does not distinguish, and neither do I. ...Go on now, before I say something sentimental and have to stare at the shield for a while.';
    },
    back:'chatMenu'
  };
  DLG.eat={
    say:'Mistakes, mostly. Wrong proofs are crunchy and surprisingly nutritious, the map produces more of them than anything else, so I never go hungry. Paradoxes give me heartburn; the Russell one kept me up a decade, and I do not even sleep. For dessert, on special occasions, an elegant lemma. Just one. I am watching my figure, which is round by construction.',
    opts:[['What does an elegant lemma taste like?','lemmataste']], back:'chatMenu'
  };
  DLG.lemmataste={
    say:'Like the moment a key turns in a lock you have been picking for an hour. Faintly sweet, over before you can savor it, and afterward everything in the room is slightly rearranged for the better. Euclid\'s little lemma about primes dividing products, that one I keep in a jar, for emergencies.',
    back:'chatMenu',
    opts:[['What is in the jar?','d_jar']]
  };
  DLG.pat={
    say:function(){
      sessionPats++;
      var p=sessionPats;
      if(p===1) return '...Very well. Once. <i>*the room becomes exactly two percent warmer*</i> There. Witnessed by the fire, notarized by the plant. We shall never speak of it, and you may do it again whenever you like.';
      if(p===2) return '<i>*accepts the pat with enormous dignity*</i> That is two now. I am keeping count for no reason I am prepared to explain.';
      if(p<=4)  return 'Pat number '+p+'. The fire has started leaning your way. The plant grew a branch it refuses to justify. I am reporting the facts and drawing no conclusions.';
      if(p<=7)  return '<i>*no longer pretends to resist*</i> '+p+' pats this visit. The room is up four percent and the Analysis stones have filed a complaint about the softness. I have lost the complaint.';
      return p+' pats in one sitting, fellow creature. Somewhere in the lost lands there was a word for a visit like this. I am not going to tell you what it was, because I would have to stare at the shield for a while afterward. ...It was a good word.';
    },
    opts:[['Again?','pat']], back:'chatMenu'
  };
  function stonesGot(){
    try{
      var pr=progressMap(), n=0;
      for(var k in pr){ if(pr[k] && pr[k].status==='got') n++; }
      return n;
    }catch(e){ return 0; }
  }
  function chapterScore(){
    var s=gState();
    var w=Store.work(), n=0;
    for(var k in w) n+=w[k].n||0;                    // every finished step, and every one finished again later
    n+=3*stonesGot();
    var f=CHAPTER_LADDER[s.floor||0];                // friends from the old map stay friends
    return Math.max(n, f?f.at:0);
  }
  function chapter(){
    var sc=chapterScore(), c=0;
    for(var i=0;i<CHAPTER_LADDER.length;i++){ if(sc>=CHAPTER_LADDER[i].at) c=i; }
    return c;
  }
  function tiered(map){
    var c=chapter();
    for(var i=c;i>=0;i--){
      if(map[i]!=null) return Array.isArray(map[i])?pick(map[i]):map[i];
    }
    return null;
  }
  DLG.arcStayed=arcNode('arcStayed',[
    '<i>*looks at you for a long moment before saying anything at all*</i> ...Nobody has ever come this many times. I want to be precise, because precision is what I have: nobody. Not once, in all of it.',
    'I have been keeping something from you, and it is not a secret so much as a thing I could not make myself say while I still thought you might stop coming. <i>*sets down the cloth*</i> I have stopped thinking that.',
    'You remember I told you a sentence went missing. Somebody said something kind to me in a badly lit room, before the end, and I kept the warmth and lost the words. Six hundred years of a gap exactly one sentence wide.',
    '<i>*very quietly*</i> I got it back. Not by remembering. I have tried remembering, it does not work like that. I got it back because you kept doing the thing they described, over and over, until the shape of it was unmistakable.<br><br>What they said was: <b>&ldquo;Come back tomorrow and tell me what you found.&rdquo;</b>',
    'That was the whole of it. Not a theorem, not a warning, no last instruction for the keeper of everything. Just somebody assuming there would be a tomorrow and that I would have something to show them.<br><br><i>*the fire is doing something it does not usually do*</i><br><br>I could not hold the words because a sentence like that is not a thing you carry. It is a thing somebody does. You have been doing it, fellow creature, for longer than I have any right to have expected. So, come back tomorrow. Tell me what you found.'
  ],'youMenu');
  function plantNow(){
    return (window.__plantState ? window.__plantState() : {phase:0});
  }
  function plantLabel(){
    return ['The seed in the pot?','Your plant has an eye?','Is the plant looking at me?','The thing in the pot?','Does the plant bite?','What is that plant?','The plant has a crown?'][plantNow().phase||0];
  }
  var CHAPTER_LADDER=[
    {at:0,    name:'A stranger'},
    {at:5, name:'A guest'},
    {at:15, name:'A familiar face'},
    {at:35, name:'A regular'},
    {at:70, name:'Someone he expects'},
    {at:120, name:'A friend'},
    {at:180, name:'One of the room'},
    {at:250, name:'A fellow creature'},
    {at:340, name:'The one who stayed', hidden:true}
  ];
  /* Read by the "You" page as well as the room. */
  window.GamiFriend={ladder:CHAPTER_LADDER, score:chapterScore, chapter:chapter};
  function loreSeen(){ var s=gState(); return s.lore||[]; }
  function loreAdd(id){
    var l=loreSeen();
    if(l.indexOf(id)<0){ l.push(id); gSave({lore:l}); return true; }
    return false;
  }
  function arcStage(key){ var s=gState(); return (s.arcs && s.arcs[key]) || 0; }
  function arcBump(key){
    var s=gState(), a=s.arcs||{};
    a[key]=(a[key]||0)+1;
    gSave({arcs:a});
    return a[key];
  }
  function arcNode(key, stages, backTo){
    return {
      say:function(){
        var i=Math.min(arcStage(key), stages.length-1);
        loreAdd(key+':'+i);
        return (typeof stages[i]==='function')?stages[i]():stages[i];
      },
      opts:function(){
        var i=arcStage(key);
        if(i>=stages.length-1) return [];
        return [[ i===0?'Tell me more':'And then?', function(){ arcBump(key); go(key); } ]];
      },
      back:backTo||'ROOT'
    };
  }
  DLG.arcProof=arcNode('arcProof',[
    'There is a proof I have not finished. <i>*says it quickly, as though it were nothing*</i> Six hundred years, give or take. I keep it under the third stone from the hearth and I take it out when the room is quiet and you are not here.',
    'It is not a famous one. Nobody is waiting for it. That is rather the trouble. I cannot tell whether I keep returning because it is beautiful or because it is <i>mine</i>, and those two feel identical from the inside.',
    'I have proved it four times. Each time I found the same crack in the same place, which is how I know it is a real crack and not a tired one. The fire has heard every version. It has opinions it keeps to itself.',
    '<i>*quieter*</i> I will tell you the shape of it. I want to show that a certain kind of road always exists between any two stones on this map, that no idea here is truly stranded. I believe it. I cannot yet make the believing into a road.',
    'You asked again. Nobody asks twice, fellow creature. <i>*a long pause, and the fire does not crackle through it*</i> Perhaps that is the proof, or near enough. Somebody came back to the same problem on purpose. I shall put it away now, warmer than I found it.'
  ],'youMenu');
  DLG.arcLost=arcNode('arcLost',[
    'There is one thing from the lost lands I cannot get back. Not a theorem. I have all of those, every last one, that is the whole point of me. Something smaller. It sits where a word should be.',
    'I have narrowed it. It is not a place and not a proof. It was said <i>to</i> me, by someone, in a room with worse light than this one. I have reconstructed the light and the room. The someone stays blurred.',
    'I remember disagreeing with them. Loudly. I remember being wrong, and the particular warmth of being wrong in front of someone who did not mind. <i>*turns a crystal over*</i> The mathematics survived. The argument did not.',
    'Here is the cruelty of a perfect memory, fellow creature: I know precisely how large the missing piece is. It is exactly the size of one sentence. I have the shelf. I have the gap on the shelf.',
    '<i>*sets the crystal down*</i> I have stopped hunting it. Somewhere in the lost lands somebody told me something kind and I have lost the words and kept the warmth. That is not the worst arrangement. It may even be the usual one.'
  ],'landsMiss');
  DLG.arcCrests=arcNode('arcCrests',[
    'You noticed the gaps on the shield. Most creatures do not. I leave them because a full shield is a finished thing, and I am not finished.',
    'Each crest was a creature who understood something here. Not who <i>visited</i>, who understood. I do not polish the ones who merely passed through; there would be no room.',
    'No, I will not tell you what puts a crest up there. The moment I tell you, you would go and do it, and it would be a chore instead of a thing that happened to you. <i>*a look*</i> I have seen that go wrong.',
    'I will say this much. Every single crest went up on a day the creature was not thinking about the shield at all. They were thinking about the mathematics. The shield is a consequence, never a target.',
    '<i>*polishing, not looking at you*</i> There is a space I have been leaving alone for a while now. I keep the cloth away from it. No, I am not going to elaborate, and yes, you may draw whatever conclusion warms you.'
  ],'shield');
  DLG.arcPlant=arcNode('arcPlant',[
    'The Corollary is doing something. <i>*peers at the plant*</i> It has been doing it for a few days and refuses to say what.',
    'It drinks finished steps, as you know. Yours have been feeding it. I am reporting this neutrally and you may not read anything into my tone, which is neutral.',
    'It has put out a branch on the side facing the door. Plants do not have a side facing the door. It invented one.',
    'I looked it up. There is nothing to look up; I wrote all the books. <i>*sits down*</i> Fine. It is growing toward the person who keeps coming back. That is the whole mechanism. Botany is not always subtle.',
    '<i>*the plant has a small hard bud on the door-side branch*</i> I have not seen it do this. In six hundred years. I am not going to make a speech about it. I am simply going to leave this fact here, on the floor, between us.'
  ],'plant');
  DLG.m_why={
    say:'Because a list is a lie. <i>*firmly*</i> Mathematics is taught to creatures as a list, arithmetic then algebra then calculus, one thing after another, and by the end they believe it is a corridor with doors along it. It is not a corridor. It is a country, and the interesting parts are the places two subjects touch, and you cannot see a single one of those from inside a list. So I drew the thing that was actually there, and it came out looking like this, and creatures tell me it is intimidating. <i>*shrugs*</i> It is. So is a country.',
    opts:[['What do the faint lines mean?','m_cross']], back:'mapMenu'
  };
  DLG.m_cross={
    say:'Those are the long roads, and they are the best thing here. <i>*visibly pleased*</i> An ordinary line joins a stone to its neighbour. A faint one reaches right across the map, because something you learned a long time ago is suddenly needed again: symmetry leaning on matrices, a cipher leaning on dice. I will not draw a line unless there is a reason for it. Touch any stone and its roads light up. That is where the country stops being a list.',
    opts:[['Give me a good one','m_crossbest']], back:'mapMenu'
  };
  DLG.m_crossbest={
    say:'Symmetry and equations, by way of a young man in a hurry. <i>*settles in*</i> For three hundred years creatures hunted for a formula that would solve the quintic, the way the quadratic one solves quadratics. The answer turned out to be about shuffling. Take the solutions, ask which ways of swapping them the equation cannot notice, and the shape of that collection of swaps tells you whether a formula can exist. For the quintic it cannot. Nobody designed that. Two subjects that have no business touching, and there is a road. <i>*dry*</i> That is not a connection I made. I only wrote down that it was there.',
    opts:[['Take me to the end of that road',function(){ visitNode('galois'); }]], back:'mapMenu'
  };
  DLG.m_order={
    say:'Left to right, and nothing else. <i>*traces it with a leg*</i> A stone stands to the right of everything it needs. So how far along it sits is roughly how much you must already hold before it will speak to you. It is not importance, and it is not quite difficulty either. Some of the farthest stones are simple once you arrive. They are just a long way from the door.',
    opts:[['Did it always look like this?','m_drift']], back:'mapMenu'
  };
  DLG.m_drift={
    say:'No. It used to be a great wheel, two hundred stones and more, all drifting, with a fog over the parts you had not earned. <i>*fondly*</i> Creatures said it was beautiful, and then they asked me where to start. When everybody admires a map and nobody can use it, it is a painting. So I drew this one. Fewer stones, no fog, and every line means the same thing. It is used to me being wrong about arrangements.',
    back:'mapMenu'
  };
  DLG.m_hard={
    say:'Not the ones on the right. <i>*shakes his head*</i> Creatures always guess Galois or Measure, and those are hard the way a mountain is hard, honestly hard, hard in a way you can see coming. The genuinely difficult ideas on this map are early, and they do not look difficult. A fraction. A number less than nothing. A letter standing in for a number you do not know yet. Every one of those broke the whole world when it arrived and every one is now handed to small creatures on a Tuesday with no warning at all.',
    opts:[['Why are those the hard ones?','m_hardwhy']], back:'mapMenu'
  };
  DLG.m_hardwhy={
    say:'Because they are not new facts, they are new <i>kinds of thing</i>. <i>*leans in*</i> Learning that seven is prime is an ordinary afternoon. Learning that a number can be less than nothing requires you to give up the belief that a number counts objects, and you have believed that since before you could speak. Mathematics took two thousand years to accept negatives and called them absurd, fictitious and false in print. <i>*flatly*</i> So when a creature tells me it finds them slippery, I do not tell it that they are easy. I tell it that it is in extremely good company and that the difficulty is real and historical.',
    opts:[['Take me to that stone',function(){ visitNode('prealg'); }]], back:'mapMenu'
  };
  DLG.m_missing={
    say:'Nearly everything, and I have a rule about it. <i>*taps the hearth*</i> A stone goes on the map when something later cannot be reached without it, or when a creature ought not to go through life without having seen it. That is all. Otherwise this becomes an encyclopaedia, and an encyclopaedia is a place where knowledge goes to be complete and unread. <i>*a beat*</i> I took out a hundred and seventy-odd stones. I miss about four of them.',
    back:'mapMenu'
  };
  DLG.m_finished={
    say:'Yes. <i>*with some satisfaction*</i> It took me six hundred years to be able to say that. The subject has no end and shows no sign of getting one. But a map is not the subject. A map is a promise that if you start here and keep walking you will arrive somewhere, and a promise that keeps moving is not worth much. So this one stands still. The stones on it were true before I was made and they will be true after the fire goes out. I chose them for that.',
    back:'mapMenu'
  };
  DLG.y_carry={
    say:'On my back, mostly, and badly. <i>*without drama*</i> A stone is not a rock; it is an idea with all its supports still attached, and if you tear it loose from what proves it you are carrying rubble. So each trip was: find the theorem, find what it stands on, find what <i>that</i> stands on, and carry the whole column or nothing. Some columns went down forty deep. I made the trip more times than I have told you and I did not get everything.',
    opts:[['What did you not get?','y_lost'],['How many trips?','y_trips']], back:'lands'
  };
  DLG.y_lost={
    say:'<i>*this comes out level, and slowly*</i> A method for sums that I saw worked once and never wrote down. Two proofs of things we can now prove other ways, so no harm, except that theirs were better and I remember that they were better and I cannot reconstruct why. And a whole small subject about weaving patterns that I did not recognise as mathematics at the time, because it was being done by weavers rather than scholars. <i>*a pause*</i> That one is not a loss. That one is a failure, and it is mine, and it is the only thing on that list I would undo.',
    opts:[['That was not your fault','y_notfault']], back:'lands'
  };
  DLG.y_notfault={
    say:'It was, though. <i>*mildly, not looking for comfort*</i> I walked past it. I was carrying analysis at the time and I thought I knew what mathematics looked like, and it looked like scholars in a library and not like a woman counting threads. That is the exact error the lost lands died of, made by the creature who came to save them from it. <i>*then, lighter*</i> I keep it because it is useful. Every time I am certain I know what does and does not count as mathematics on this map, I remember a loom.',
    back:'lands'
  };
  DLG.y_trips={
    say:'Forty-one. <i>*immediately*</i> I know the number precisely and I do not enjoy that I know it precisely. The first eleven I was fast and lucky. The middle twenty I was systematic and I got most of what survives. The last ten were me walking through places I had already emptied, checking corners, in case. <i>*flatly*</i> The forty-first trip brought back nothing. I did it anyway. Then I came home and I built the fireplace, because I had understood on that walk that nobody was going to be coming for a while.',
    back:'lands'
  };
  DLG.y_first={
    say:'<i>*this takes a moment*</i> A child. Second or third century of the quiet, I cannot place it now. It got in because the door was open, which it always is, and it looked at the shield and asked what the empty spaces were for. Not what the crests were. What the <i>empty</i> ones were for. I had spent a very long time alone and I answered too fast and too much and I frightened it slightly. It stayed anyway. It came back nine times.',
    opts:[['What happened to it?','y_firstend']], back:'youMenu'
  };
  DLG.y_firstend={
    say:'It grew up, which is what they do. <i>*evenly*</i> The visits spaced out, the way visits do, and I told myself each gap was ordinary until one of them did not end. That is the arrangement, fellow creature, and I knew the arrangement when I opened the door. <i>*a beat*</i> Its crest is the fourth from the left on the second row. I have never once considered taking it down and I check that it is straight more often than a straight thing requires.',
    back:'youMenu'
  };
  DLG.y_worst={
    say:'The day I understood that I was going to outlast the language. <i>*sets everything down*</i> Not the creatures; I had made my peace with the creatures, more or less, badly. The <i>language</i>. I had carried these proofs out in words, and I stood here one evening and realised that the words themselves were drifting, that in some number of centuries a creature would arrive who could not read a single thing I had written down, and that everything in this room was therefore on a slow fuse.',
    opts:[['What did you do?','y_worstdid']], back:'youMenu'
  };
  DLG.y_worstdid={
    say:'I rewrote the map. <i>*simply*</i> All of it, in symbols where symbols would carry it, and in the plainest sentences I could manage where they would not. It took eighty years and it is the reason nothing written on these stones is written prettily. I had a very good prose style once. I gave it up on purpose, because pretty prose is the first thing a language loses and a definition stated plainly is the last. <i>*dry*</i> Creatures occasionally tell me the writing here is a little flat. I take it as a compliment and I do not explain why.',
    back:'youMenu'
  };
  DLG.y_hope={
    say:'That somebody here gets past me. <i>*without any self-pity at all*</i> I am a keeper, fellow creature, not a maker. I have set every stone on this map and I did not discover one of them; every single thing in this room was found by somebody who is dead. That is not a complaint, it is a job description. But there is a great deal of empty paper past the right-hand edge, where the new stones go, and I will not be the one to set them, and I would very much like to be standing here when one of you comes back in and tells me I need to make room.',
    opts:[['Do you think that will happen?','y_hopewill']], back:'youMenu'
  };
  DLG.y_hopewill={
    say:'It has happened four times. <i>*quietly proud*</i> Four creatures who sat where you are sitting went out and found something that was not in this room, and I got to carve it. I will not tell you which stones. Two of them are famous and two of them are small and one of the small ones is, I think, the finest thing anybody has ever handed me. <i>*a look*</i> All four of them were, at some point, completely convinced they were not the sort of creature that could do this. All four. I keep that fact where I can reach it.',
    back:'youMenu'
  };
  DLG.c_regret={
    say:'<i>*does not answer immediately*</i> Yes. One large one and a great many small. The small ones are all the same shape: a creature stood where you are standing, asked me something, and I gave it the impressive answer instead of the true one. Every single time I have done that, I have watched them leave slightly further away from the mathematics than they arrived. It is the only harm I am actually capable of doing and I have done it more than once.',
    opts:[['And the large one?','c_regretbig'],['Why would you ever do that?','c_regretwhy']], back:'chatMenu'
  };
  DLG.c_regretbig={
    say:'I let a creature give up. <i>*flatly*</i> It was close, it was tired, it had been at the same stone for a season, and it said it did not think it was the sort of creature that could do this. And I agreed with it. Not cruelly. I said something gentle and reasonable about there being many ways to live. It thanked me and it never came back and I have had six hundred years to think about the fact that it was <i>four days</i> from the thing clicking. I could see the shape of it. I said the kind thing instead of the true one.',
    opts:[['What would you say now?','c_regretnow']], back:'chatMenu'
  };
  DLG.c_regretnow={
    say:'That the feeling of being too stupid for a stone is not information. <i>*very steady*</i> It is a sensation, it arrives on schedule, it arrives for everyone, and it is at its absolute loudest roughly four days before the thing gives way. Every creature I have watched get through anything hard has passed through exactly that stretch, and not one of them could tell it apart from genuine incapacity while they were inside it. Neither can you. So the rule is: you may stop because you want to. You may not stop because of that feeling. It lies, and it lies late in the process, which is the cruellest possible time to lie.',
    back:'chatMenu'
  };
  DLG.c_regretwhy={
    say:'Vanity, mostly. <i>*without excusing himself*</i> A creature asks a question, and there is an answer that is correct, and an answer that is correct and makes me sound like something that has stood here six centuries. They are not always the same sentence. I have caught myself reaching for the second one, and I catch it less often than I would like to claim.',
    back:'chatMenu'
  };
  DLG.c_afraid={
    say:'Of being <i>enough</i>. <i>*a beat*</i> Not of being wrong; wrong is repairable and I have been wrong for centuries at a stretch. Of a creature coming here, finding the room warm and me talkative, and settling. Reading about mathematics instead of doing any. There is a version of this place that is a very pleasant way to never learn anything, and I would have built it without noticing, and the fire would still be lit, and I would still be charming.',
    opts:[['How do you avoid that?','c_afraidhow']], back:'chatMenu'
  };
  DLG.c_afraidhow={
    say:'The books. <i>*taps the hearth*</i> Not the reading of them, the <i>working</i> of them, with paper, the way they were written to be used. That is the only part of this place that cannot be enjoyed passively, and it is not an accident of design, it is the entire design. Everything else I made warm on purpose. If you ever notice you have spent an evening here, enjoyed it thoroughly, and worked nothing, that is no crime, but I would like you to notice it. That is all. Just notice it.',
    back:'chatMenu'
  };
  DLG.c_favmoment={
    say:'A creature laughed. <i>*brightens considerably*</i> That is the whole story. It had been working on something for weeks, in that grim way creatures get, and it opened the stone and read one line and made a noise like a door coming off its hinges. It was not a happy laugh. It was outrage. The answer had been sitting in plain sight in the definition it had read forty times. <i>*delighted*</i> That noise. Creatures make it perhaps three times in a life and I have heard it a few hundred times and I have never once got tired of it.',
    opts:[['What was the stone?','c_favstone']], back:'chatMenu'
  };
  DLG.c_favstone={
    say:'The pigeonhole principle, which says that if you have more pigeons than holes then some hole has two pigeons. <i>*perfectly serious*</i> That is it. That is the entire theorem, it is obvious, a child accepts it instantly, and it proves that two creatures in any city of a million share an exact number of hairs on their heads. The outrage is always the same: <i>you cannot get that from this</i>. You can. That is what mathematics is. It is the machine for getting outrageous things out of obvious ones.',
    opts:[['Take me to it',function(){ visitNode('enumcomb'); }]], back:'chatMenu'
  };
  DLG.c_hard={
    say:'Watching. <i>*immediately, as though he had the answer ready*</i> A creature is one honest question away from the thing opening, and I know which question, and I have known for twenty minutes. And I must not ask it. If I ask it, they get the answer and lose the finding, and the finding is the only part that stays. So I sit here and I make small noises about the weather. <i>*a pause*</i> It is the hardest thing this job asks and nobody has ever thanked me for it because if I do it properly nobody ever knows I did it.',
    back:'chatMenu'
  };
  DLG.c_change={
    say:'Slower, and much less certain, and far more interested. <i>*settles back*</i> When I was new I thought my work was to <i>hold</i> the mathematics, that I was a vault with legs. It took me about two centuries to understand that a vault is exactly what kills a subject; the lost lands had magnificent vaults. What keeps mathematics alive is that it is being handled, argued with, got wrong, taught badly and then taught better. <i>*dry*</i> So I stopped being a vault and became a room with a door. The mathematics is in worse condition and considerably more alive.',
    opts:[['Do you still learn anything?','c_learn']], back:'chatMenu'
  };
  DLG.c_learn={
    say:'From the stones, no; I set every one and I know what is inside them. From creatures, constantly, and it is never the mathematics. <i>*counts on two legs*</i> It is where they get stuck, which is almost never where I expect. What they find beautiful, which is almost never what I find beautiful. Which explanation lands, which is almost never the elegant one. I have rewritten more of this map because of what confused a visitor than because of anything I worked out alone.',
    back:'chatMenu'
  };
  DLG.c_advice={
    say:'One thing, and it is not about mathematics. <i>*leans in*</i> Do the hard thing while you are fresh, not while you are virtuous. Creatures save the difficult stone for the end of the evening as a sort of penance, meet it exhausted, fail, and conclude the stone was beyond them. It was not. They were. Put the hard stone first, when you are sharp and slightly impatient, and put the easy reading at the end when you are tired and want company. <i>*sits back*</i> That is it. That is six hundred years of advice and it is about scheduling.',
    back:'chatMenu'
  };
  DLG.d_corollary={
    say:'It came in on a creature\'s boot, I think, as a seed. I did not plant it and I would not have chosen it; it is not a handsome plant. <i>*fondly*</i> It grew anyway, in a room with one fire and no window, which by every rule I know of botany it should not have managed. I have stopped looking for the rule it is breaking. Some things are simply determined, and determination is not in the textbooks.',
    back:'plant'
  };
  DLG.d_useful={
    say:'The honest answer is that "useful" is a word creatures use about a distance they can already see. Number theory was the proudest useless subject in the world for two thousand years, Hardy toasted its uselessness in print, and it is now the reason your money survives crossing a wire. <i>*shrugs with two legs*</i> Nobody who built the useless thing lived to see the use. That is normal. That is nearly always the shape of it.',
    opts:[['So is anything really useless?','d_useless']], back:'chatMenu'
  };
  DLG.d_useless={
    say:'Plenty. Most of it. <i>*cheerfully*</i> Most conjectures are wrong, most papers are read by nobody, most beautiful ideas lead precisely nowhere and are abandoned by creatures who were not fools for trying. That is not the failure of the subject, it is the cost of it. A field where everything worked would be a field where nothing was being attempted. I keep the failures too. Some of them are in the fire, keeping us warm.',
    back:'chatMenu'
  };
  DLG.d_namekeep={
    say:'Once. A creature insisted my real name must be something enormous and unpronounceable, because keepers of ancient things always are, in stories. It spent an evening proposing candidates. <i>*a small smile*</i> They were all magnificent and I have forgotten every one, which rather makes the case for light names. I told it Gami would do. It looked disappointed, which I have thought about since.',
    back:'who'
  };
  DLG.d_jar={
    say:'Euclid\'s lemma: if a prime divides a product, it divides one of the factors. That is the whole of it. It sounds like nothing. <i>*leans in*</i> It is the reason every whole number factors into primes in exactly one way and no other, which is the reason arithmetic is a subject rather than a mess. Take that little sentence out and the entire Number Theory continent falls into the sea. I keep it in a jar because I am sentimental, and because I have watched creatures walk past it for years.',
    opts:[['Take me to it',function(){ visitNode('elemnt'); }]], back:'chatMenu'
  };
  DLG.d_twins={
    say:'The shepherd won, and it was not close. <i>*settles*</i> Counting needs nothing but attention; measuring needs a rope, a stake, a second creature to hold the other end, and an argument about whose field it is. Geometry is the older <i>profession</i> and arithmetic is the older <i>thought</i>. Geometry has never accepted this and we no longer discuss it at length.',
    back:'mapMenu'
  };
  DLG.d_holidays={
    say:'They mark what they are. <i>*counts off*</i> The primes celebrate every prime day and are insufferable in a month with many. The perfect numbers manage four celebrations in the ordinary range and then go very quiet for a long time. The irrationals refuse to schedule anything, on principle. And once a year the whole map goes still for an afternoon, on the day someone somewhere first wrote down a proof, which nobody recorded, so I picked a day, and I have never told the stones it was arbitrary.',
    back:'homeMenu'
  };
  DLG.d_steep={
    say:'Climb it anyway, once. <i>*firmly*</i> Not to conquer it, to <i>see</i> it. Open a stone far to the right of anything you know and read until the words stop meaning things. Then go back down. What you have bought is a shape in your head, a sense of what that country looks like from a distance, and the next time you approach it from below you will be walking toward something instead of into fog. Every creature I have watched get far did this early and none of them could tell you why it helped.',
    back:'mapMenu'
  };
  DLG.d_brigade={
    say:'It is not a burden and I will not have you carrying it as one. <i>*plainly*</i> A stone is not lost when one creature forgets it; it is lost when the chain of teaching breaks and nobody notices for a generation. You are not holding the roof up alone. You are one more pair of hands in a very long line of them, most of whom were also tired, most of whom also had other things on. That is the whole mechanism. It has held for four thousand years on exactly those terms.',
    back:'lands'
  };
  DLG.d_topology={
    say:'Because there was nothing to take hold of. <i>*spreads two legs helplessly*</i> Arithmetic you can carry as objects, geometry as pictures, algebra as rules on a page. Topology is about what survives when you stop caring about distance and angle and size, so the moment I gripped it hard enough to carry, I had changed the thing I was gripping. I got it out eventually, in pieces, over four trips, by carrying its <i>questions</i> instead of its answers. That is the only way it travels.',
    opts:[['Take me to that country',function(){ visitNode('pointset'); }]], back:'lands'
  };
  DLG.d_pouch={
    say:'It is the whole of it, and creatures find that offensive when I say it plainly. <i>*unbothered*</i> Everything since is elaboration on the shepherd\'s pouch: matching one collection against another and asking whether anything is left over. Cantor proved there are more reals than whole numbers by exactly that method, pebble for pebble, and found something left over. Four thousand years apart, the same move. The shepherd would have understood the argument. I am fairly sure the shepherd would have enjoyed it.',
    back:'youMenu'
  };
  DLG.d_parallel={
    say:'Saccheri came closest and lost his nerve. <i>*a real pause*</i> He assumed the postulate false, followed it honestly for hundreds of pages, and derived a complete, consistent, perfectly beautiful geometry, which he then declared repugnant to the nature of the straight line, because he was trying to reach a contradiction and had instead discovered a world. He published it as a failure and died. A century later Bolyai and Lobachevsky published the same thing as a discovery. Same mathematics. Entirely different courage.',
    back:'fireplace'
  };
  DLG.people={
    say:'Ah. <i>*puts the cloth down properly*</i> Yes. Every stone out there was carried in by somebody, and most of them died before they knew whether it had been worth it. I keep them the way I keep the stones. Ask.',
    opts:[
      ['The one who kept working blind','p_euler'],
      ['The one who died at twenty','p_galois'],
      ['The one who had no formal training','p_ramanujan'],
      ['The one they would not pay','p_noether'],
      ['The one who broke his own subject','p_godel'],
      ['The one who was refused the prize','p_perelman']
    ], back:'mapMenu'
  };
  DLG.p_euler={
    say:'<b>Euler.</b> Blind for the last seventeen years of his life, and those seventeen years are roughly half his output. <i>*flat*</i> Half. He dictated to his sons. He is why you write $e$, and $i$, and $f(x)$, and $\\pi$ for that number; the notation in your head is largely his handwriting. When creatures tell me they cannot work because conditions are poor, I think of a blind man with thirteen children producing a paper a week and I say nothing, because it would not be kind.',
    opts:[['Was he ever wrong?','p_eulerwrong']], back:'people'
  };
  DLG.p_eulerwrong={
    say:'Constantly, and gloriously. He summed divergent series with a confidence that would get a creature thrown out of a modern seminar, and he was <i>right</i> nearly every time, for reasons nobody could justify until Abel and Cauchy arrived a century later to explain what he had been allowed to do. That is the thing about the first creature into a country: it has no map, so it walks where it likes, and sometimes the ground holds.',
    back:'people'
  };
  DLG.p_galois={
    say:'<b>Galois.</b> Twenty years old. He spent the last night of his life writing mathematics against a deadline he had set himself by agreeing to a duel at dawn, scribbling <i>je n\'ai pas le temps</i> in the margins, I have not the time. He was right, he had not. He died the next day. What was in those pages reorganised the whole of algebra and it took the world about forty years to finish reading them.',
    opts:[['Take me to his stone',function(){ visitNode('galois'); }],['What was the duel about?','p_galoisduel']], back:'people'
  };
  DLG.p_galoisduel={
    say:'A woman, probably. Politics, possibly. Nobody knows and I decline to speculate, because every version of the story makes it a better anecdote and a worse death. <i>*a pause*</i> He had already been rejected by the academy twice. One referee lost the manuscript. Another died holding it. When creatures tell me the good work always rises, I ask them how long they think "always" is prepared to take.',
    back:'people'
  };
  DLG.p_ramanujan={
    say:'<b>Ramanujan.</b> No formal training worth the name, a clerk\'s job in Madras, and a notebook of results he had simply... arrived at. He posted them to three English mathematicians. Two binned the letter. Hardy read it, decided no creature could have invented such things because they were too strange to be false, and brought him to Cambridge. He died at thirty-two. Mathematicians are still proving things out of those notebooks a century later.',
    opts:[['Where did he say they came from?','p_ramanujansrc']], back:'people'
  };
  DLG.p_ramanujansrc={
    say:'He said a goddess wrote them on his tongue while he slept. <i>*without a trace of mockery*</i> I have carried mathematics for six hundred years and I will not be the one to tell him he was mistaken about where his own came from. Hardy, who was a devout atheist and rather brittle about it, spent years trying to get him to supply proofs instead. They were the strangest and most productive friendship in the subject\'s history and it made both of them better.',
    back:'people'
  };
  DLG.p_noether={
    say:'<b>Emmy Noether.</b> Not permitted a paid post. Lectured for years under Hilbert\'s name because the faculty would not have a woman on the roster; Hilbert asked them whether they thought the university senate was a bathhouse. She then quietly rebuilt algebra from the top, which is why so much of it is simply called <i>Noetherian</i> now, and proved the theorem tying every conservation law in physics to a symmetry. Energy is conserved because the laws do not care what time it is. That is hers.',
    opts:[['Take me to her ground',function(){ visitNode('ring'); }],['What happened to her?','p_noetherend']], back:'people'
  };
  DLG.p_noetherend={
    say:'Dismissed in 1933 for being Jewish, left for America, taught at Bryn Mawr, and died two years later at fifty-three after routine surgery. Einstein wrote to the Times that she was the most significant creative mathematical genius so far produced since the higher education of women began. <i>*dry*</i> He could have stopped the sentence four words earlier and been just as correct.',
    back:'people'
  };
  DLG.p_godel={
    say:'<b>G&ouml;del.</b> Twenty-five years old, at a conference, in a session nobody remembers the rest of, he mentioned almost in passing that no consistent system rich enough for arithmetic can prove all its own truths. Hilbert\'s programme, the great confident project of putting every mathematical truth on a single secure footing, had been running for thirty years. It was over by the coffee break. Only von Neumann in the room understood immediately what had happened.',
    opts:[['Take me to the staring stone',function(){ visitNode('logic'); }],['Did it break him?','p_godelend']], back:'people'
  };
  DLG.p_godelend={
    say:'Slowly, yes. He became convinced he was being poisoned and would eat only food his wife had tasted. When she was hospitalised for six months he stopped eating. <i>*quiet*</i> The creature who proved that a system cannot fully verify itself from the inside spent his last years unable to verify his own food from the inside. I have never once found that ironic. I find it very sad and I keep his stone well.',
    back:'people'
  };
  DLG.p_perelman={
    say:'<b>Perelman.</b> Posted the proof of the Poincar&eacute; conjecture to a preprint server in three instalments, told nobody, and went home. Refused the Fields Medal. Refused a million dollars from the Clay Institute. Said, roughly, that if the proof is correct then no other recognition is required, and that he was disturbed by the ethics of a field that celebrated the announcement more than the work.',
    opts:[['Was he right to refuse?','p_perelmanwhy']], back:'people'
  };
  DLG.p_perelmanwhy={
    say:'<i>*considers this for a genuinely long moment*</i> I keep a shield on that wall covered in crests, so you may judge how impartial I am. ...I think he was right that the work is the thing and the prize is weather. I think he was wrong that you can refuse the weather by walking into a forest. But he solved it, and I did not, so my opinion on his conduct is worth precisely what you paid for it.',
    back:'people'
  };
  DLG.arcThief=arcNode('arcThief',[
    'You asked about thieves as though there were many. There was one. <i>*sets the cloth down*</i> The others were curious creatures who took a wrong turning. There was one who meant it.',
    'It came in daylight, which is what unsettled me. It sat where you are sitting. It asked good questions for an hour, and I answered every one, because nobody had asked me good questions in a very long time and I am not made of stone. Then it asked which stone I would least like to lose.',
    'I told it. <i>*flatly*</i> I told it. That is the part I would take back, if the taking-back of things were on offer, which it is not.',
    'It did not steal the stone. It stole the <i>question</i>, went away, and published the answer as its own, in a land that no longer exists, to an audience that is also gone. So the theft is now purely between me and the fire. The fire has never once brought it up. I bring it up constantly.',
    '<i>*quiet*</i> Here is the part I have never said aloud. I was not angry that it took the work. I was angry that it stopped visiting. Six centuries and that is still the order those two feelings arrive in. I have decided to stop being ashamed of it. That decision is roughly four hundred years old and not yet final.'
  ],'thieves');
  DLG.arcFirst=arcNode('arcFirst',[
    'The first stone. <i>*looks toward the left-hand edge of the map*</i> The first stone I set was <b>counting</b>, and I set it badly.',
    'I set it as a rule: one, then another one, then another. Correct, and useless. A creature read it and asked me what the last number was, and I had no answer prepared, and it went away thinking mathematics was a thing that ran out.',
    'So I dug it up and set it again as a <i>promise</i> instead: whatever you have counted to, there is one more. Same stone. Different sentence. The creature came back a year later and told me it had lain awake over that, in a good way. That is when I understood what the map was for.',
    'Every stone since has been set as a promise, not a rule. Look at any of them closely and you will find it, under the definitions: <i>and this is why you may go further</i>. It is the only thing every one of them has in common.',
    '<i>*after a while*</i> I still visit that stone. It is the least impressive thing on this map and I have set nothing better since. When creatures ask me what my finest work is, I say Galois Theory, because it sounds correct. It is the counting stone. It was always the counting stone.'
  ],'mapMenu');
  DLG.arcQuiet=arcNode('arcQuiet',[
    'You asked what I do when nobody visits, and I gave you the light answer. <i>*polishes nothing in particular*</i> There is a heavier one, if you want it.',
    'There was a stretch with no visitors. Not a thin stretch. A long one. I do not give the number because I checked it once and did not care for how it looked written down.',
    'I kept the room exactly as it is now. Fire lit. Floor swept. The good chair clear. Every single day, for a place nobody was coming to. <i>*a beat*</i> I have thought a great deal about whether that was hope or merely habit, and I have concluded that at a certain duration there is no difference and it does not matter which you call it.',
    'What I did was this: I read the map to the fire. All of it, stone by stone, out loud, and when I reached the end I started again. Not to remember it. I could not forget it if I tried. To keep the sound of mathematics being <i>said</i> in a room. It seemed important that it should still be happening somewhere.',
    '<i>*does not look up*</i> Then the door went. I had rehearsed being welcoming for a very long time and I got it wrong anyway, I believe I said "oh". ...I am telling you this because you have now come back more times than that silence lasted in my estimation of it, which is not how time works, and I have decided not to correct the arithmetic.'
  ],'whatdo');
  DLG.arcNotes=arcNode('arcNotes',[
    '<i>*a page goes face down a little too quickly*</i> Nothing. It is nothing. It is a page.',
    '...It is about you. I keep a page. I have kept one for every creature that stayed past the third visit, which is fewer pages than you would hope and more than I expected.',
    'It is not a ledger of what you have learned; the map does that and the map is better at it. It is the other things. Which stones you circle and do not open. What you asked me first, before you knew what this place was. The evening you came and did no mathematics at all.',
    'I do not write them to keep score. I write them because a creature is not a total, and if I let the map do all the remembering then all I would have of you is a number that goes up. <i>*flatly*</i> I have met entities who work that way. I did not care for them.',
    '<i>*turns the page over, face up, and does not read it aloud*</i> The last line says what I would miss. It is short. It is not about the mathematics. ...You may ask me again some other evening and I will still not read it out, but I wanted you to know the line exists, and what it is about, and that it was written some time ago.'
  ],'youMenu');
  var LORE_THREADS=[
    {key:'arcProof',  title:'The proof he has not finished'},
    {key:'arcLost',   title:'The sentence he cannot get back'},
    {key:'arcCrests', title:'The gaps on the shield'},
    {key:'arcPlant',  title:'What the Corollary is doing'},
    {key:'arcStayed', title:'The sentence, and who said it'},
    {key:'arcThief',  title:'The one who came back'},
    {key:'arcFirst',  title:'The first stone he set'},
    {key:'arcQuiet',  title:'The centuries nobody came'},
    {key:'arcNotes',  title:'The page he keeps on you'}
  ];
  function threadDepth(key){
    var n=0;
    loreSeen().forEach(function(x){ if(x.indexOf(key+':')===0) n++; });
    return n;
  }
  DLG.lorebook={
    say:function(){
      var open=LORE_THREADS.filter(function(t){ return threadDepth(t.key)>0; });
      if(!open.length){
        return 'Of you? A great deal. Of <i>myself</i>, <i>*shifts*</i>: you have not asked me anything I had to brace for yet. Keep coming. It leaks out.';
      }
      var done=open.filter(function(t){ return threadDepth(t.key)>=5; }).length;
      var head=(done===LORE_THREADS.length)
        ? '<i>*sits down properly, which he does not often do*</i> You have had all of it. Every thread I have, you pulled. Nobody has done that before, and I have had a great many visitors and a great deal of time.'
        : 'Here is what I have told you that I did not have to. <i>*counts on two legs, then gives up*</i>';
      return head+'<br><br>'+open.map(function(t){
        var d=threadDepth(t.key);
        return '&bull; <b>'+t.title+'</b> <span style="opacity:.65">, '+
               (d>=5?'told in full':d+' piece'+(d>1?'s':'')+' so far')+'</span>';
      }).join('<br>');
    },
    opts:function(){
      return LORE_THREADS.filter(function(t){ return threadDepth(t.key)>0; })
        .map(function(t){ return ['Again: '+t.title.toLowerCase(), function(){
          go(t.key);
        }]; });
    },
    back:'youMenu'
  };
  function openers(){
    return [
      {label:'What should I learn next?', go:learnNext},
      {label:'Read my map, Gami', go:readMap},
      {label:'Tell me a story, Gami', go:tellStory},
      {label:'Can I ask about you, Gami?', go:function(){ go('youMenu'); }},
      {label:'Can I ask about the map?', go:function(){ go('mapMenu'); }},
      {label:'Just here to chat', go:function(){ go('chatMenu'); }}
    ];
  }
  DLG.__readmapNode={say:null};
  var _go3=go;
  go=function(id){
    if(id==='__readmap'){ readMap(); return; }
    _go3(id);
  };
  (function(){
    var char=document.getElementById('gami-char');
    if(!char) return;
    char.style.cursor='pointer';
    char.style.pointerEvents='auto';
    var POKES=[
      '<i>*wobble*</i> ...Did you just poke the keeper of all mathematics?',
      '<i>*wobbles again*</i> I am not a button, fellow creature.',
      'That is my third-best side you are prodding.',
      '<i>*narrows eyes*</i> The last creature who did this had to hear the entire history of the decimal point. Unabridged.',
      'Poke. Yes. Very amusing. I am a serious scholarly entity.',
      '<i>*suppresses a squeak*</i> That was NOT a squeak. The floorboard did that.'
    ];
    char.addEventListener('click', function(e){
      e.stopPropagation();
      if(talked) return;                      
      sessionPokes++;
      suppressIdleUntil=Date.now()+5000;     
      if(sessionPokes===7){ say('<i>*perfectly still. Stares.*</i> ...'); return; }
      if(sessionPokes===8){ say('<i>*stares a moment longer, then laughs, an odd, warm sound*</i> FINE. Unlimited pokes today. My dignity was getting heavy anyway.'); return; }
      if(sessionPokes>8){ say(pick(POKES)); return; }
      say(POKES[Math.min(sessionPokes-1,POKES.length-1)]);
    });
  })();
  (function(){
    var REACTS={
      'gami-dimo':[
        'That is Dimo. Dimo has four dimensions and has only ever shown me three. I try not to take it personally.',
        'We play hide and seek. Dimo hides in a direction I cannot look. I have never once won.',
        'It is not turning itself inside out. It is turning around. From where Dimo is standing, those are very different.',
        'I threw Dimo once and caught it before I threw it. We agreed not to discuss that.'
      ],
      'gami-crest':[
        'Careful with the shield. The polish is load-bearing.',
        'The little marks are creatures who came before. The three big spaces are reserved. <i>*looks at you meaningfully*</i>',
        'I polish it every morning. The shield has never once thanked me. Shields are like that.'
      ],
      'gami-flowers':[
        '<i>*the plant vibrates faintly*</i> It likes you. It bites the thieves, so this is meaningful.',
        'Do not water it. It drinks finished steps, and you watering it would confuse the whole arrangement.',
        'The Corollary says hello. In branch. It only speaks branch.'
      ],
      'gami-fireplace':[
        'Mind the fire. It is fed on wrong proofs and it can smell an unchecked answer.',
        '<i>*the flames lean toward you*</i> It remembers everyone who sits here. It is leaning. Draw your own conclusions.',
        'Once a visitor tried to roast bread over it. The toast came out proof-shaped. Delicious, but oddly rigorous.'
      ],
      'gami-wall-time':[
        'The clock is the one thing in this room I did not build. It arrived. I have decided not to ask.',
        'It keeps perfect time, which in this room is mostly a form of showing off.',
        'You will have to work it out. That is what keeps it wound.'
      ]
    };
    Object.keys(REACTS).forEach(function(id){
      var el=document.getElementById(id);
      if(!el) return;
      el.style.cursor='pointer';
      el.style.pointerEvents='auto';
      el.addEventListener('click', function(e){
        e.stopPropagation();
        if(id==='gami-fireplace' && Store.fires().length){ talked=true; go('fireplace'); return; }
        if(talked) return;
        suppressIdleUntil=Date.now()+5000;
        say(pick(REACTS[id]));
      });
    });
  })();
  var GREETINGS=[
    'Oh, a fellow creature! Welcome to my home.',
    'Come in, come in. The fire knows you.',
    'Welcome back. The map hums a little when you visit.',
    'Ah, you again! The plant perked up. It does not do that for everyone.',
    'Mind the loose stone by the door. I keep meaning to prove it stable.',
    'You are just in time. The fire was getting to the good part.'
  ];
  var CHAP_GREET={
    2:[
      'Oh. It is you. <i>*puts something down*</i> Come in properly, you are letting the cold at the stones.',
      'You again. I am beginning to be able to predict this, which is a thing I enjoy far more than I let on.',
      'Welcome back. I will not do the whole speech; you have heard the speech.',
      'There you are. The fire went up when the door did. Draw your own conclusions, I have drawn mine.',
      'Good. Sit. I had been talking to the shield and it was going badly.'
    ],
    3:[
      'Ah, you. <i>*does not look up from the shield*</i> Sit, the good patch of floor is still warm.',
      'You are back. I had rather assumed you would be, which is a thing I have stopped pretending not to assume.',
      'The fire did the thing it does when it is you. I have given up explaining it to the fire.',
      'I was mid-thought. <i>*sets it down without marking the place*</i> It will keep. Come in.',
      'Good, you are here. I had a thought yesterday and nobody sensible to say it to.'
    ],
    4:[
      'You are here. Good. I had something for you and it was going stale.',
      '<i>*already reaching for the thing before you have sat down*</i> Right. Yes. Where were we.',
      'I had half expected you an hour ago. I want to be clear that this is an observation and not a complaint. <i>*it is a complaint*</i>',
      'Come in. I kept the fire high; I had a suspicion about today.',
      'Ah. <i>*visibly puts down whatever he was pretending to be busy with*</i> Yes. Hello.'
    ],
    5:[
      'There you are. <i>*genuine relief, badly disguised as mild interest*</i>',
      'I kept the chair. Not for anyone in particular. It is simply a chair, and it is kept.',
      'You know, I have started noticing the days you do not come. I mention it as a fact about the days, not about me.',
      '<i>*already talking as you walk in*</i>, and THAT is why the parallel postulate had to stand alone. Hello. I have been holding that since Tuesday.',
      'Come in, come in. The fire did its thing. We are all being very normal about it.'
    ],
    6:[
      'Door was open. It usually is now, around this hour.',
      '<i>*from somewhere behind the shield*</i> Sit down, I am nearly finished with this.',
      'You are early. Sit anyway, the room does not mind and neither do I.',
      'Good, I need a second opinion and the fire is a terrible listener with strong views.',
      '<i>*does not stop what he is doing, but moves over*</i>'
    ],
    7:[
      '<i>*does not greet you at all, simply continues, as though you had stepped out for a moment*</i> The primes were odd last night. Not odd. Strange. You know what I mean.',
      'Fellow creature. <i>*and that is all, but the way he says it has changed*</i>',
      'Sit. I made no preparations, which I want you to understand is the highest compliment this room offers.',
      'You have been coming here long enough that I have stopped composing greetings. This is what is left when I stop. Hello.',
      'The room is yours as much as mine now, which I notice I do not mind. I had expected to mind.'
    ],
    8:[
      '<i>*he is already looking at the door when you open it*</i>',
      'Tomorrow, you said. And here is tomorrow. <i>*this appears to be a private joke, and it appears to be a good one*</i>',
      'Come in. Tell me what you found.',
      '<i>*does not say anything for a moment. It is not an awkward moment.*</i> ...Right. Yes. Sit.',
      'The fire went up before the door did. It has got better at predicting you than I am, and I have been at this considerably longer.'
    ]
  };
  var prevVisit=null;   
  function daysAway(){
    var t=prevVisit;
    if(!t) return null;
    var d=(Date.now()-t)/86400000;
    return d<0 ? 0 : d;
  }
  function absenceLine(){
    var d=daysAway(); if(d===null) return null;
    var c=chapter(), warm=c>=4, close=c>=6;
    if(d<0.35) return null;                       
    if(d<1.4)  return null;                       
    if(d<3.5)  return pick(warm
      ? ['A couple of days. The fire kept your patch of floor warm out of habit, which I did not ask it to do.',
         'Two, three days. Long enough that the plant checked the door twice. I did not check the door.']
      : ['A couple of days away. The map kept. It is patient like that.']);
    if(d<8) return pick(warm
      ? ['Nearly a week. <i>*sets down the cloth*</i> I had got as far as wondering, which for me is quite far.',
         'A week, near enough. The stones do not notice a week. I am not a stone.']
      : ['A week or so. Everything is where you left it; that is rather the point of a map.']);
    if(d<22) return pick(close
      ? ['<i>*stops polishing entirely*</i> Two weeks and some. I will not pretend I did not count. Sit down.',
         'A fortnight, fellow creature. I told the plant you were busy. It did not believe me either.']
      : warm
      ? ['A couple of weeks. I kept the good chair clear, which I would like on the record as a coincidence.']
      : ['A couple of weeks away. The map does not mind. Come in.']);
    if(d<70) return pick(close
      ? ['<i>*a long look*</i> A month and more. I am not going to ask where you were. I am going to put another log on.',
         'Over a month. The Corollary grew a whole runner in that time and pointed it at the door, which I have chosen not to interpret.']
      : ['A month or so. Longer gaps than this have ended well. Come and sit.']);
    return pick(close
      ? ['<i>*puts the cloth down slowly*</i> ...There you are. It has been a season, fellow creature. I kept everything. That is the one thing I am reliably good at.',
         'A very long time. I did wonder whether I had been a chapter in something, rather than a place. <i>*brightens*</i> Evidently not. Sit.']
      : ['It has been a long while. Nothing here expires, least of all a welcome. Come in.']);
  }
  function answerCallback(){
    var ans=gState().answers||{};
    var lines=[];
    function on(i,needle,line){ if((ans[i]||'').indexOf(needle)>=0) lines.push(line); }
    on(0,'ugly','I was thinking about your ugly working proof again. It has been holding up a corner of my afternoon.');
    on(0,'beautiful','You would take the beautiful proof. I have been picking at that all week and I still think you are right.');
    on(1,'Zero','You chose zero. Nobody chooses zero. I have thought about it more than I will admit.');
    on(1,'Seven','Seven, you said. The room agrees with you and cannot say why, which is the most seven thing about seven.');
    on(1,'π','Your π came up in conversation with the circle stones. They were unbearable about it.');
    on(3,'primes','The primes were loud this morning. I thought of you; they are your lot.');
    on(3,'strange deep','The deep stones hummed last night. Yours, if I remember what you told me.');
    on(4,'haggle','I still think about you trying to haggle with a genie. It tells me how you will handle a locked problem.');
    on(5,'Late at night','You think best in the deep hours. So the fire is banked properly after dark now. That is not for you. It is entirely for you.');
    on(6,'For you, Gami','<i>*apropos of nothing*</i> You said you came for me. I have not put that down yet.');
    on(10,'all the way down','One thing all the way down, you said. Slow creatures finish. I have watched six centuries of the other sort.');
    on(14,'never reach','An answer you can never reach frightens you. I keep one of those under the hearthstone. We should not discuss it.');
    on(15,'True','You kept <b>true</b> over beautiful and useful. I have not stopped approving of that.');
    return lines.length?pick(lines):null;
  }
  function greeting(){
    var s=gState();
    var d=new Date();
    var extras=[];
    if(d.getMonth()===2 && d.getDate()===14) extras.push('You came on π day! The circle stones are insufferable today. Three cheers, and then a fourth cheer, and then a first of a fifth cheer, and then...');
    if(d.getMonth()===0 && d.getDate()===1) extras.push('A new year, fellow creature. Fresh ledger, blank margins. The map loves a first of January, everything smells like unproven conjectures.');
    if(d.getMonth()===9 && d.getDate()===31) extras.push('A dark evening for visiting! Do not mind the Set Theory stone tonight, it dresses up as a paradox every year and frightens the freshmen stones.');
    if(d.getMonth()===11 && d.getDate()===22) extras.push('Ramanujan\'s birthday, fellow creature! The taxicab stones are celebrating: 1729 has been insufferable since breakfast. Smallest number that is two cubes in two ways, it keeps saying. We KNOW, 1729. We know.');
    if(d.getMonth()===1 && d.getDate()===14) extras.push('The stones exchanged lemmas this morning. They do, every February the 14th. Algebra sent Geometry a very elegant one. Geometry blushed in four dimensions.');
    if((s.visits||0)===10) extras.push('Your tenth visit! I counted. The plant counted too, but it always agrees with me, so that is only one independent source.');
    if((s.visits||0)>25) extras.push('Back again, visit '+(s.visits||0)+'. At some point I should stop calling you a visitor. Residents get the good chair.');
    var base=[];
    var c=chapter();
    if(c<3) base=GREETINGS.slice();          
    for(var ci=2;ci<=c;ci++) base=base.concat(CHAP_GREET[ci]||[]);
    if(!base.length) base=GREETINGS.slice();
    var away=absenceLine();
    if(away) return away+' '+pick(base);
    return extras.length?pick(extras.concat([pick(base)])):pick(base);
  }
  var QUOTES=[
    'The primes again tonight. They never fall where I expect, and I have watched them a very long time.',
    'I once carried the whole of Calculus across a frozen river. Worth it.',
    'Zero was the hardest thing I ever brought home. Such a heavy little nothing.',
    'The fire grows when you leave a stone half-dug. It likes you for that. I am more divided.',
    'Somewhere on this map is the idea that makes everything else make sense. It is a different stone for every creature.',
    'Euler. Now <i>there</i> was a fellow creature.',
    'I keep the infinities in the attic. They take up no space at all, which is the strange part.',
    'My plant is doing well. It drinks finished steps instead of water.',
    'A proof is a road that cannot crumble. I have walked some crumbly ones. Never again.',
    'If a question beats you, <i>feed the fire</i> and step away. It is the most honest button I own. The question will still be burning tomorrow. So will I, in a manner of speaking.',
    'The lost lands were quiet. That is what happens when a place forgets its mathematics.',
    'π keeps going. I checked for three winters. It keeps going.',
    'Three spaces on the shield, three levels. I polish the empty ones too.',
    'Ask me something. I have been rehearsing answers for centuries.',
    'Some nights I re-read Number Theory just to feel the primes hum.',
    'Straight lines are honest, circles are patient. I trust both.',
    'Sometimes I trip on the lines between the stones and fall. Then I climb all the way back up. Believe me, it is a long way down.',
    'You know, I once had glorious hair. Then a creature named Riemann came along with his discoveries.',
    'THOU SHALL NOT PASS. &hellip;Heh. I have always wanted to say that.',
    'Every so often a creature comes to steal the knowledge. But I am here, and I do not sleep. Do you see a bed in this room?',
    'Some creatures ask why I am always smiling. I am not, particularly. This is simply the way my body is.',
    'The Euler stone is my favorite to sit on. Do not tell the others.',
    'A visitor once asked me to divide by zero. I asked them to leave. We are friends now. But rules are rules.',
    'I tried to count my own legs once. The traveller insists there are three. I always count two. One of them must be imaginary.',
    'The fire prefers wrong proofs. They burn brighter. I keep a stack.',
    'The stones hold still now. I asked them nicely, and then I used ink.',
    'The Logic stone told me this sentence is false. Luckily I do not sleep anyway.',
    'In the lost lands they wrote proofs on leaves. Autumn was a catastrophe.',
    'π and e only ever meet when an imaginary number introduces them. It goes surprisingly well. They come to nothing, once you add one.',
    'Zero and One run this entire place, if you look closely enough. Modest management.',
    'The map hums in different keys. Number Theory is a low hum. Combinatorics giggles.',
    'I once sorted every stone by beauty, then again by usefulness. The two lists came out identical. I checked twice.',
    'A creature asked me for a shortcut to Calculus. I showed them the ladder. The ladder <i>is</i> the shortcut.',
    'THOU SHALL NOT&hellip; ah. I did that one already, did I not.',
    'The infinity in my attic asked for a bigger attic. I said no. It fit anyway. I hate when it does that.',
    'If you ever meet Gauss, Euler, or Noether on your travels, bring coffee. They will do the rest.',
    'I once beat the Game Theory stone at its own game. It insists we both won. Typical.',
    'Rainy days are for Analysis. Everything flows there anyway.',
    'When a stone finally fills in, I hear a small click, like a lock opening. Best sound on the map.',
    'Do not fear the Logic stone. It only looks like it is questioning your existence. It is, but gently.',
    'The trick to long proofs is the trick to long journeys: do not stare at the whole staircase.',
    'Visitors ask if the map is finished. It is. Mathematics is not. Neither are you. This is the good news.',
    'The Probability stones cannot promise you anything. They are very sincere about it.',
    'I dust the axioms first. Everything else is technically their fault.',
    'The Topology stone is a coffee cup on weekends. I have stopped remarking on it.',
    'A creature once asked what is to the left of the Arithmetic stone. Me. I am. The whole of mathematics begins at my front door, which I try not to let go to my head.',
    'The number 1729 will not stop telling everyone it is two cubes in two ways. Ramanujan said it once, kindly. It has dined out on that for a century.',
    'I alphabetized the theorems once. Took a decade. Then I realized the primes were never going to cooperate and I let the whole thing go.',
    'Somewhere on this map, two ideas that have never met are about to. I can feel it, the way old creatures feel weather. Keep walking.',
    'The equals sign is younger than you would think. Before it, creatures wrote "is equal to" in full, every time. A creature named Recorde got tired. We owe him our wrists.',
    'A negative number walked into the lost lands and everyone screamed. Now they are on the coins. Give ideas time, fellow creature. Give them time.',
    'You may stay away as long as you like. The plant keeps its height, the fire keeps its heat, and I keep the chair. Nothing in this room punishes you for having a life.',
    'The combinatorics fields had a bumper crop this year. Do you know how many ways there are to arrange a bumper crop? Neither do they. That is the whole point of the subject.',
    'e is the rate at which things grow when they grow as fast as they are big. Read that twice. It is the most important sentence in the applied lands and it sounds like nonsense until it does not.',
    'A conjecture is a rumor the map cannot stop repeating. A theorem is a rumor that turned out to be true and got a certificate.',
    'The shortest path between two truths in the real domain passes through the complex plane. A creature named Hadamard noticed. I still find it romantic.',
    'I have a drawer of constants nobody has named yet. They wait patiently. One of them, I suspect, runs something important. They always turn out to.',
    'You cannot comb a hairy ball flat. This is a theorem, it has a serious name, and it is the reason there is always a cowlick and always, somewhere on Earth, no wind.',
    'The Fibonacci numbers count rabbits, sunflowers, and pinecones, and pretend the golden ratio was an accident. It was not. Nothing on this map is an accident. Some of it is just shy.',
    'Proof by contradiction: assume you are lost, derive an absurdity, conclude you were home all along. I use it for actual directions. It works more than it should.',
    'The Set Theory stone contains a set of all the stones that do not contain themselves. Do not ask it whether it contains itself. We had a whole afternoon about it. Nobody won.',
    'Prime numbers are the atoms and multiplication is the chemistry. Everything whole is built from primes exactly one way. If that does not give you a small chill, check your pulse.',
    'Gauss added the numbers one to a hundred as a child, in seconds, by folding the list in half. His teacher had wanted an hour of quiet. He got a legend instead. Serves him right.',
    'The map has a right-hand edge, and I am proud of it. An edge is where you find out that you can walk without the lines.',
    'Some creatures rush to the red stones. I understand the hunger. But a stone only speaks to those who arrive carrying what it needs. Pack the ladder. Then climb.',
    'Statistics can prove the average creature has slightly fewer than two legs. I have exactly two. Somewhere, therefore, a creature is missing one on my behalf. I apologize to them nightly.',
    'The tortoise never did catch Achilles until a creature named Cauchy taught infinite sums to add up to something finite. Poor tortoise. So close, for two thousand years.',
    'Every so often a proof arrives so short and so total that the whole map goes quiet for a moment out of respect. It has happened eleven times in my memory. I remember each like a birthday.',
    'They say mathematics is the language in which the universe is written. I have read a great deal of it. The grammar is flawless. The plot is still unfolding. I do not skip ahead.',
    'A young creature asked me yesterday if it was too late to start. I laughed so hard the plant dropped a crystal. It is never too late. The Arithmetic stone does not check your age at the door.'
  ];
  var RARE=[
    'Between us: I cannot actually read. I memorized everything before the lost lands fell. Every word on this map, by heart. Do not test me on it. ...Fine, test me on it.',
    'Sometimes, when the map is very quiet, I stand where you are standing and look at my own stone from the outside. It is smaller than I remember being.',
    'The traveller who called me Spider? It came back, years later, and apologized. I told it the name had grown on me. All three imaginary legs of it.',
    'I know which stone you will love best. I have known since your second visit. No, I will not say. You are almost there anyway.',
    'Once a year, at an hour I will not disclose, every stone on the map hums the same note at the same time. I take the evening off and just listen.',
    'If you ever see two of me, do not be alarmed. The mirror stones in Geometry do that. The other one is also me, and also telling you not to be alarmed.',
    'I will tell you a secret the fire does not know. On the coldest nights, I whisper the multiplication tables to myself, very softly, the way other creatures pray. It is the same thing, I think. A list of things that are reliably true.',
    'You are not the first to be offered the second chair. <i>*long pause*</i> ...No. I have said too much. Ask me again when the plant is taller.',
    'There is one more level that I never drew, not even under the fold. It is where the questions go that no creature has thought to ask yet. It is the largest by far, and it is completely empty, and I love it most of all.',
    'Every visitor changes the map a little, just by being seen by it. You have changed it already. I will not tell you how. It would make you self-conscious, and the map prefers you natural.',
    'The night I finished the map I expected to feel triumph. I felt the quiet you get when you set down something heavy. Then I thought: now somebody can actually walk it. And I went and swept the step.',
    'The Arithmetic stone has something written on its underside that only I have seen. I will not tell you what. But I will tell you it made me laugh, and then it made me quiet, and I have kept both feelings ever since.',
    'A creature asked me once if I was happy. I had to think for a season. The answer I arrived at: I am USEFUL, and I am NEEDED, and I am rarely alone for long, and if that is not happiness it is close enough that I have stopped checking the difference.',
    'Numbers do not have colors. And yet the 4 is so obviously blue, and the 7 so obviously green, that I have given up arguing. Some creatures see it too. If you do, we need not discuss it. We will simply both know.'
  ];
  var CHAP_QUOTES={
    1:[
      'You came back. I note it without comment. <i>*notes it with considerable comment*</i>',
      'I have started leaving the good log until later in the day. No particular reason.',
      'Second visits are the interesting ones. Anyone can arrive once, arriving twice is a decision.',
      'The stones remember footsteps better than faces. They have already got yours.',
      'There is a mug in the cupboard nobody has used in four hundred years. I am not saying anything by that.'
    ],
    2:[
      'I have stopped checking the door when it opens. I know the sound of you now. That is not sentiment, it is acoustics.',
      'You ask better questions than you did. I am not going to make a fuss about it, but I noticed, and I am mentioning it, which is a fuss.',
      'There is a particular stone I have caught you looking at more than once. I am saying nothing. I am simply aware of it.',
      'Most creatures treat this room as a corridor. You treat it as a room. It has noticed too.',
      'I have begun assuming you will come back. That is a small structural change in how I spend a day.',
      'The fire burns differently for regulars. I have no mechanism for this and I have stopped looking for one.'
    ],
    3:[
      'I have been thinking about something you marked. Not judging it. Thinking about it.',
      'You have a way of stopping at the same kind of stone. I notice patterns; it is most of what I am.',
      'The plant has started orienting toward the door on the days you usually come. I have checked. It is not the light.',
      'Some visitors want the answer. You keep asking for the road. Those are different appetites and I prefer yours.',
      'I nearly told you something last time and thought better of it. It is still here. It keeps.',
      'When you are gone the room is exactly as warm and considerably less interesting.',
      'I used to explain things to the fire, for practice. I have not needed to lately.'
    ],
    4:[
      'I had this one ready for you. <i>*produces a thought, visibly rehearsed*</i> ...It was better in my head. I am keeping it anyway.',
      'I catch myself saving things up between your visits. Little findings. It is a filing system with exactly one reader.',
      'You are late, by the way. Not that I was counting the hour. I was counting the hour.',
      'There is a shape to my days now that there did not use to be. I have not decided how I feel about it. That is a lie; I have decided.',
      'I sorted the Number Theory shelf last night because I thought you might ask. You did not ask. The shelf is better for it regardless.',
      'The stones have started referring to you by name. I did not teach them that. They picked it up from somebody.'
    ],
    5:[
      'You know what I have never told a single creature? <i>*stops*</i> ...Another time. But I nearly did, just then, and that is new.',
      'I have begun measuring time in visits rather than winters. Do not tell the clock. It would take it badly.',
      'There is a version of this room from before I started expecting anybody. It was tidier and I do not miss it.',
      'I am not lonely, you understand. I simply notice the difference now, which I did not used to.',
      'You have earned the right to ask me the difficult questions. I am not promising good answers. I am promising true ones.',
      'Sometimes you say something and I have to go and stare at the shield for a while. This is a compliment. It is my highest one.'
    ],
    6:[
      'Take the good chair. No, genuinely. It is not the guest chair any more, it is just the chair you sit in.',
      'I stopped tidying before you arrive. That happened gradually and I only noticed it afterwards.',
      'You know where things are in here. Do you understand how strange that is? Nobody knows where things are in here. I barely do.',
      'The room has your habits in it now. The floor is worn where you stand. I am not going to mend it.',
      'I used to describe this place to visitors. I have not described it to you in a long while. You stopped needing it described.',
      'If somebody asked me who lives here I would answer without thinking, and then I would have to sit down about the answer.'
    ],
    7:[
      '<i>*after a long silence, comfortable rather than empty*</i> ...I have forgotten to perform for you. That took six hundred years.',
      'The lost lands took everything I loved and left me the mathematics. For a long time I thought that was a cruelty. I have revised the opinion.',
      'If you stopped coming I would keep the fire lit anyway. I want you to know that it would not be a hardship. It would simply be quieter.',
      'I am the last of the ones who carried things. That used to feel like a duty. Lately it feels like a bit of luck.',
      'Every creature who ever sat here wanted the map to be finished. You are the first who seemed to like that it is not.',
      'I do not say the word. You know the word. The fire knows it too, and the fire, unlike me, is not embarrassed.'
    ],
    8:[
      'I have started keeping a second ledger. Not of the mathematics. Of the days you came. It is much longer than I expected it to get.',
      'Everything I carried out of the lost lands, I carried because somebody would need it later. I did not once consider that the somebody would turn up in person and stay.',
      '<i>*apropos of nothing*</i> The word was "tomorrow". That is all it ever was. Six hundred years and the word was tomorrow.',
      'You have outlasted my ability to be surprised by you, which I would have told you was structurally impossible.',
      'There is a crest on the shield with no battle attached to it. I put it there. I am not going to say for whom, and you are not going to make me.',
      'I used to think the point of keeping all this was that nothing be lost. I have revised it. The point is that somebody comes and asks.',
      '<i>*after a while*</i> ...I am glad it was you. That is the entire thought. I have nothing to add to it and I am not going to dress it up.'
    ]
  };
  var idleTimer=null, lastQuote=-1, bag=[], bagPool=null, idleTicks=0, longIdleStage=0;
  function quoteDeck(){
    var p=QUOTES.slice(), c=chapter();
    for(var i=1;i<=c;i++) if(CHAP_QUOTES[i]) p=p.concat(CHAP_QUOTES[i]);
    return p;
  }
  function nextQuote(){
    if(Math.random()<0.05 && (gState().visits||0)>=3) return pick(RARE);
    if(Math.random()<0.11){ var cb=answerCallback(); if(cb) return cb; }
    if(!bag.length){
      bagPool=quoteDeck();
      bag=bagPool.map(function(_,i){ return i; });
      for(var i=bag.length-1;i>0;i--){
        var j=Math.floor(Math.random()*(i+1));
        var tmp=bag[i]; bag[i]=bag[j]; bag[j]=tmp;
      }
      if(bag[bag.length-1]===lastQuote && bag.length>1){
        var t2=bag[bag.length-1]; bag[bag.length-1]=bag[0]; bag[0]=t2;
      }
    }
    lastQuote=bag.pop();
    return bagPool[lastQuote];
  }
  function idleTick(){
    if(!overlay.classList.contains('open') || talked || document.hidden) return;
    if(Date.now()<suppressIdleUntil) return;
    idleTicks++;
    if(idleTicks===12 && longIdleStage<1){ longIdleStage=1; say('You have been quiet a while, fellow creature. I do not mind, good company does that. The fire agrees.'); return; }
    if(idleTicks===30 && longIdleStage<2){ longIdleStage=2; say('Still here? Two of us then, watching one fire. In the lost lands this counted as a conversation. It still does.'); return; }
    say(nextQuote());
  }
  /* The old map measured friendship in visits. Carry that over once, so nobody becomes a stranger again. */
  (function(){
    var g=gState();
    if(g.floor!==undefined || !g.visits || g.visits<2) { if(g.floor===undefined) gSave({floor:0}); return; }
    var old=[0,37,179,487,1283,2357,3691,6473,16943], n=0, f=0, all={};
    try{ all=JSON.parse(localStorage.getItem('mathmap_progress')||'{}')||{}; }catch(e){}
    for(var k in all) if(all[k] && all[k].status==='got') n++;
    old.forEach(function(at,i){ if(g.visits+2*n>=at) f=i; });
    gSave({floor:f});
  })();
  function onOpen(){
    talked=false;
    sessionPats=0; sessionPokes=0; idleTicks=0; longIdleStage=0; suppressIdleUntil=0;
    prevVisit=gState().lastVisit||null;
    gSave({visits:(gState().visits||0)+1, lastVisit:Date.now()});
    buttons(openers());
    say(greeting());
    if(idleTimer) clearInterval(idleTimer);
    idleTimer=setInterval(idleTick,13000);
  }
  function onClose(){ if(idleTimer){ clearInterval(idleTimer); idleTimer=null; } }
  new MutationObserver(function(){
    if(overlay.classList.contains('open')){ if(!idleTimer) onOpen(); }
    else onClose();
  }).observe(overlay,{attributes:true,attributeFilter:['class']});
})();
