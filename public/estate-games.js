'use strict';
function shuffle(input){
 const a=[...input];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function scores(){
 show('Trophy case','Personal bests · This browser');
 const entries=Object.entries(state.best||{});
 if(!entries.length)el('p','Finish a game to record your first score.',panel);
 for(const [name,n] of entries)el('p',(n===5?'✦ ':'')+name+' · '+n+' / 5',panel);
 for(const id of ['quiz','authors','cipher'])link(id);
}
let catalog;
async function play(mode,title){
 show(labels[mode],'Loading the collection');
 try{
  if(!catalog)catalog=await fetch('/estate-books.json').then(r=>r.json());
 }catch{show('Could not load the books');button('Try again',()=>play(mode,title));return}
 if(!modal.open)return;
 const {books,quizzes}=catalog;
 let deck,game=labels[mode];
 if(mode==='quiz'){
  const guide=quizzes.find(q=>q.title===title?.toUpperCase());
  if(!guide){
   show('Choose a book','Classic guide quizzes');
   if(title)el('p','There is no dedicated quiz for this session yet. Choose another book or practice with the whole catalog.',panel);
   link('authors');
   for(const q of quizzes)button(q.title,()=>play(mode,q.title));
   return;
  }
  game+=' · '+guide.title;
  deck=shuffle(guide.questions).slice(0,5).map(([question,answer])=>{
   const wrong=shuffle([...new Set(guide.questions.map(q=>q[1]))].filter(a=>a!==answer)).slice(0,3);
   return {question,answer,options:shuffle([answer,...wrong])};
  });
 }else{
  const unique=books.filter(b=>books.filter(x=>x.title===b.title).length===1);
  deck=shuffle(unique.filter(b=>mode==='authors'||(/^[a-zA-Z ]+$/.test(b.title)&&b.title.length<=24))).slice(0,5).map(b=>{
   const wrong=shuffle([...new Set(unique.map(x=>x.author))].filter(a=>a!==b.author)).slice(0,3);
   if(mode==='authors')return {question:'Who wrote “'+b.title+'”?',answer:b.author,options:shuffle([b.author,...wrong])};
   const letters=shuffle(b.title.toUpperCase().replaceAll(' ',''));
   return {question:b.author+' · '+b.title.split(' ').map(w=>w.length).join(' + ')+' letters',answer:b.title,letters};
  });
 }
 let n=0,score=0;
 function round(){
  if(n===deck.length){
   state.best??={};state.best[game]=Math.max(score,state.best[game]||0);save();
   show(score===5?'✦ Gold seal earned':score+' / 5 correct',game);
   button('Play again',()=>play(mode,title));link('scores');button('Back to Game Room',()=>travel(7));return;
  }
  const {question,answer,options,letters}=deck[n];
  show(question,game+' · '+(n+1)+' / 5 · Score '+score);
  function check(correct){
   if(correct)score++;
   show(correct?'Correct':'The answer was',game+' · Round '+(n+1));
   el('p',answer,panel).className=correct?'good':'bad';
   button(++n===deck.length?'See results':'Next question',round,panel,true);
  }
  if(options)options.forEach(option=>button(option,()=>check(option===answer)));
  else{
   const line=el('h3','',panel),tiles=el('div','',panel),picked=[];
   tiles.className='row';
   const update=()=>{line.textContent=picked.map(b=>b.textContent).join('')+'＿'.repeat(letters.length-picked.length)};
   letters.forEach(c=>{
    const tile=button(c,()=>{tile.disabled=true;picked.push(tile);update();
     if(picked.length===letters.length)check(line.textContent===answer.toUpperCase().replaceAll(' ',''));
    },tiles);
   });
   update();button('Undo letter',()=>{if(picked.length)picked.pop().disabled=false;update()});
   button('Reveal answer',()=>check(false));
  }
 }
 round();
}
