'use strict';
const $=s=>document.querySelector(s);
const el=(tag,text,parent)=>{const node=document.createElement(tag);node.textContent=text;parent.append(node);return node};
const panel=$('article'),modal=$('dialog');
function button(name,click,parent=panel,primary=false){
 const b=el('button',name,parent);b.onclick=click;if(primary)b.classList.add('primary');return b;
}
function show(title,sub='The Reader Symposium'){
 panel.replaceChildren();el('small',sub,panel);el('h2',title,panel);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('#close').focus();
}
$('#close').onclick=()=>modal.close();
const rooms=[
 ['The Reader Symposium','97d8','gates','Choose a doorway or begin a Great Books seminar.',['syllabus','library','council','games']],
 ['Grand Library','97d8','bottom','Choose a text, import an edition, or pick up where you left off.',['great-books','reader','my-library','upload','my-reading','drm-free-books','library-bookmarks','bible','bible-guides','founding-documents','unified-library','gutenberg','url']],
 ['Symposium','9a62','single','Choose a voice for a question, or bring your five guests to the table.',['symposium','voices','msg-chat','ask','ai-center','profile']],
 ['Study Hall','e117','top','Measure your pace. Practice a skill. Check what you understood.',['training','wpm','reading-skills','comprehension-library','vocabulary-builder','mnemonics','language-learning','learning-courses','training-side']],
 ['Scriptorium','e117','bottom','Keep a commonplace book and turn your observations into action.',['mark-notebook','library-notes','action-center','random-notes','library-bookmarks','reflection','book-builder','illustrated-upload']],
 ['Observatory','e9bd','top','Trace your progress and follow an idea across centuries.',['progress-awards','syntopicon','knowledge-graph','action-center','scores']],
 ['Gallery of Curiosities','e9bd','bottom','Discover a new source, follow a topic, or listen while you read.',['browse','topic-feeds','my-links','music','drm-free-books','random-notes','current-reading','news','weather','frankenstein-demo']],
 ['Game Room','games','single','Play five rounds. Earn a gold seal with a perfect score.',['quiz','authors','cipher','scores']]
];
const labels={
 'founding-documents':'Founding documents','bible-guides':'Bible guides','book-builder':'Book builder','illustrated-upload':'Illustrate a book','unified-library':'Unified search',gutenberg:'Project Gutenberg','current-reading':'Current reading',news:'News',weather:'Weather','frankenstein-demo':'Illustrated Frankenstein',url:'Import a web page',
 syllabus:'Great Books program',library:'Grand Library',council:'Council of Five',games:'Game Room',
 'great-books':'Great Books','my-library':'My library',reader:'Reader',upload:'Read Anything','my-reading':'Reading list','drm-free-books':'Free books','library-bookmarks':'Bookmarks',bible:'Bible study',
 symposium:'Convene council',voices:'Questions',ask:'Ask companion','msg-chat':'Chat','ai-center':'AI tools',profile:'Edit council',
 training:'Training Lab',wpm:'Speed test','reading-skills':'Reading skills','comprehension-library':'Comprehension','vocabulary-builder':'Vocabulary',mnemonics:'Mnemonics','language-learning':'Languages','learning-courses':'Courses','training-side':'Training side panel',
 'mark-notebook':'Notebook','library-notes':'My notes','action-center':'Action Center','random-notes':'Random notes',reflection:'Seminar journal',
 'progress-awards':'Progress & awards',syntopicon:'Great Ideas','knowledge-graph':'Knowledge graph',scores:'Trophy case',
 browse:'Browse','topic-feeds':'Topic feeds','my-links':'My links',music:'Music',quiz:'Book quiz',authors:'Who wrote it?',cipher:'Title scramble',
 'profile-preferences':'Account & preferences',help:'Help',about:'About',contact:'Support',terms:'Terms',privacy:'Privacy',docs:'Project documents',home:'Workspace home'
};
const key='msg.estate.profile.v1';
let state={};
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#kicker').textContent='Storage unavailable · session only'}}
const names=['Socrates','Hypatia','Montaigne','Ada Lovelace','Marcus Aurelius'];
const voices=()=>names.map((name,i)=>state['seat'+i]||name);
const questions=['What assumption would you challenge in ','What evidence would change your view of ','Where does your experience complicate ','What new possibility do you see in ','How might you act differently after reading '];
let room=0;
function launch(action,extra={}){
 parent.postMessage({estate:true,action,...extra},location.origin);
}
function act(id){
 if(actions[id])actions[id]();else launch(id);
}
function link(id,parent=panel,primary=false){return button(labels[id],()=>act(id),parent,primary)}
const positions=[[[69,50],[35,40],[85,32]],[[82,39],[39,57],[57,39]],[],[[69,52],[25,43],[47,31]],[[52,58],[20,39],[79,43]],[[39,40],[78,24],[17,54]],[[29,54],[69,33],[78,54]],[[72,61],[18,48],[45,38]]];
function travel(i){
 modal.close();room=i;try{sessionStorage.setItem('rs.room',i)}catch{}
 const [name,file,style,description,ids]=rooms[i];
 $('main').classList.toggle('council',i===2);
 const img=new Image();img.alt='';img.src='/'+file+'.webp';img.className=style;
 $('#view').replaceChildren(img);
 $('#kicker').textContent=(state.reader?state.reader+' · ':'')+(i?'The Reader Symposium  /  '+String(i).padStart(2,'0'):'The estate  ·  Great Books');
 $('h1').textContent=name;$('#hint').textContent=description;
 $('#objects').replaceChildren();$('#tools').replaceChildren();
 ids.slice(0,3).forEach((id,j)=>link(id,$('#tools'),!j));
 if(ids.length>3)button(i?'All tools  +':'Game Room',()=>i?tools():travel(7),$('#tools'));
 const pins=i===2?voices():ids.slice(0,3).map(id=>labels[id]);
 pins.forEach((label,j)=>{
   const pin=button('',()=>i===2?promptSeat(j):act(ids[j]),$('#objects'));
   const [x,y]=i===2?[[21,60],[35,54],[53,56],[72,55],[88,59]][j]:innerWidth<850?[[50,36],[27,21],[72,49]][j]:positions[i][j];
   pin.className='pin';pin.style.left=x+'%';pin.style.top=y+'%';
   el('span',label.length>18?label.slice(0,16)+'…':label,pin);
 });
 document.querySelectorAll('nav button').forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));
 window.scrollTo(0,0);
}
function tools(){show(rooms[room][0]);for(const id of rooms[room][4])link(id)}
function map(){
 show('Estate map');
 rooms.forEach(([name],i)=>button(i?name:'Estate grounds',()=>travel(i)));
 for(const id of ['syllabus','profile-preferences','home','help','docs','about','contact','privacy','terms'])link(id);
}
function profile(){
 show('Your Council of Five');
 const fields=['Reader name','Current book or subject',...names.map((n,i)=>'Seat '+(i+1)+' · '+n)];
 const inputs=fields.map((title,i)=>{
  const input=el('input','',el('label',title,panel));
  input.name=['reader','subject'][i]||'seat'+(i-2);input.placeholder=names[i-2]||'';
  input.value=state[input.name]||'';input.maxLength=i===1?100:32;return input;
 });
 el('p','Names set the discussion roster. The portrait stays the same. Your journal, preferences and scores are stored in this browser profile.',panel);
 button('Save council',()=>{for(const input of inputs)state[input.name]=input.value.trim();delete state.topic;save();travel(room)},panel,true);
}
function promptSeat(j){
 show(voices()[j],'Council of Five · Discussion prompt');
 const topic=questions[j]+(state.subject||'the current text')+'?';
 el('p',topic,panel);button('Take question to Symposium',()=>convene(topic));link('reflection');
}
function convene(topic){launch('symposium',{topic:topic||state.topic||(state.subject?'What is at stake in '+state.subject+'?':''),people:voices()})}
const course=[
 ['The Iliad','Honor','Books 1 and 24','What can Priam ask of Achilles that Agamemnon cannot?'],
 ['The Odyssey','Identity','Books 9 and 23','When does revealing a name become dangerous?'],
 ['Agamemnon','Justice','The return and the final exchange','When does punishment become revenge?'],
 ['Antigone','Law','The decree and the defense','What does a citizen owe the dead?'],
 ['Medea','Exile','The opening lament and the debate with Jason','How does exile alter the meaning of justice?'],
 ['Oedipus the King','Knowledge','The encounter with Tiresias and the recognition','Is the pursuit of truth a free choice?'],
 ['Republic','Education','Book VII, the cave','Why must the philosopher return to the cave?'],
 ['Hamlet','Action','Acts III and V','What distinguishes restraint from failure to act?'],
 ['Macbeth','Ambition','Acts I and V','When does a prediction become a decision?'],
 ['The Wealth of Nations','Labor','Book I, chapters 1–3','What limits the benefits of specialization?'],
 ['Moby-Dick','Obsession','Chapters 1, 36 and 135','How does one person’s purpose become a collective fate?']
];
const coreLength=course.length;
course.push(...(state.additions||[]));
async function extendCourse(){
 show('Build your seminar','Great Books collection');
 let books;
 try{books=(await fetch('/estate-books.json').then(r=>r.json())).books}
 catch{el('p','Could not load the catalog. Reopen this panel to try again.',panel);return}
 if(!modal.open||$('article h2').textContent!=='Build your seminar')return;
 const field=(caption,type)=>el(type,'',el('label',caption,panel));
 const search=field('Filter by title, author or volume','input');
 const select=field('Choose a work','select');
 function filter(){
  select.replaceChildren();
  books.forEach(({volume,title,author},i)=>{
   const label='Vol. '+volume+' · '+title+' — '+author;
   if(label.toLowerCase().includes(search.value.trim().toLowerCase()))el('option',label,select).value=i;
  });
 }
 filter();search.oninput=filter;
 const passage=field('Reading assignment','input');
 passage.placeholder='Chapter, passage or page range';
 const question=field('Question for the Council','textarea');
 question.placeholder='Which passage offers the strongest challenge to the author’s argument?';
 const feedback=el('p','',panel);
 button('Add session',()=>{
  if(!select.value){feedback.textContent='Select a work first.';return}
  const {title,author}=books[select.value];
  const addition=[title,author,passage.value.trim()||'Choose one passage and read it twice.',question.value.trim()||question.placeholder];
  course.push(addition);state.additions=course.slice(coreLength);lesson(course.length-1);
 },panel,true);
 button('Back to program',syllabus);
}
function syllabus(){
 show('The Great Books seminar',(state.done||[]).length+' / '+course.length+' sessions complete');
 el('p','A first sequence through the collection. Read the assigned passage, bring evidence to discussion, and record a response.',panel);
 if(state.lesson!=null)button('Resume · '+course[state.lesson][0],()=>lesson(state.lesson),panel,true);
 button('Add a work from the collection',extendCourse);
 course.forEach(([title,idea],i)=>button((state.done?.includes(i)?'✓ ':'')+(i+1)+' · '+title+' — '+idea,()=>lesson(i)));
 link('great-books');
}
function lesson(i){
 const [title,idea,reading,topic]=course[i];
 state.lesson=i;state.subject=title;state.topic=topic;save();
 show(title,'Session '+(i+1)+'  /  '+idea);
 el('p',reading,panel);el('p',topic,panel);
 button('Find edition & study guide',()=>launch('great-books',{title}),panel,true);
 link('training');link('wpm');button('Discuss with the Council',()=>convene(topic));link('syntopicon');
 button('Write a response',()=>journal(i));if(i<6)button('Test recall',()=>play('quiz',title));else link('authors');
 button(state.done?.includes(i)?'Reopen session':'Mark session complete',()=>{
  const done=new Set(state.done);if(done.has(i))done.delete(i);else done.add(i);state.done=[...done];save();syllabus();
 });button('← Reading sequence',syllabus);
}
function journal(i=state.lesson??0){
 show('Seminar journal',course[i][0]);el('p',course[i][3],panel);
 const area=el('textarea','',el('label','Your response · saved locally as you type',panel));
 area.value=state.notes?.[i]||'';area.oninput=()=>{state.notes??={};state.notes[i]=area.value;save()};
 button('Return to session',()=>lesson(i));button('All sessions',syllabus);
}
const actions={syllabus,library:()=>travel(1),council:()=>travel(2),games:()=>travel(7),profile,
 symposium:()=>convene(),voices:()=>{show('Council of Five');voices().forEach((name,i)=>button(name,()=>promptSeat(i)))},
 reflection:()=>journal(),scores,quiz:()=>play('quiz'),authors:()=>play('authors'),cipher:()=>play('cipher')};
$('#map').onclick=map;$('#profile').onclick=profile;$('#exit').onclick=()=>launch(null);
rooms.forEach(([name],i)=>button(['Grounds','Library','Symposium','Study Hall','Scriptorium','Observatory','Gallery','Game Room'][i],()=>travel(i),$('nav')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)launch(null)});
let lastWidth=innerWidth;
window.addEventListener('resize',()=>{if(!modal.open&&innerWidth!==lastWidth){lastWidth=innerWidth;travel(room)}});
let start=0;try{start=Number(sessionStorage.getItem('rs.room'))}catch{}
travel(rooms[start]?start:0);

