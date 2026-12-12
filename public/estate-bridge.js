(() => {
 if(self!==top)return;
 const selectors={
  training:'[data-training-lab-launch]',docs:'[data-msg-docs-launch]',ask:'[data-learning-side-frame="askbeth"]',
  'training-side':'[data-learning-side-frame="training"]',wpm:'[data-test="wpm"]'
 };
 const reads='great-books bible upload syntopicon founding-documents bible-guides book-builder illustrated-upload unified-library gutenberg current-reading weather news frankenstein-demo url'.split(' ');
 for(const id of reads)selectors[id]='[data-read="'+id+'"]';
 const actions='home reader my-library my-reading topic-feeds browse library-bookmarks library-notes random-notes vocabulary-builder my-links progress-awards action-center reading-skills comprehension-library mnemonics language-learning learning-courses mark-notebook music msg-chat profile-preferences about contact privacy terms help symposium ai-center knowledge-graph drm-free-books'.split(' ');
 for(const id of actions)selectors[id]='[data-action="'+id+'"]';
 const home=document.createElement('button');
 home.hidden=true;home.dataset.action='home';document.body.append(home);
 const brand=document.querySelector('.site-header .brand');
 const entry=document.getElementById('estate-entry');
 const modal=document.createElement('dialog');
 modal.id='estate-shell';modal.setAttribute('aria-label','The Reader Symposium');
 document.body.append(modal);
 let frame;
 function open(){
  if(modal.open)return;
  document.querySelector("#app #pause-reader:not(:disabled)")?.click();
  entry.closest('details').open=false;
  frame=document.createElement('iframe');frame.title='The Reader Symposium';
  frame.src='/estate.html';modal.replaceChildren(frame);modal.showModal();frame.focus();
 }
 modal.onclose=()=>{if(!modal.open){modal.replaceChildren();frame=null}};
 entry.onclick=open;
 brand.title='Return to the estate';
 brand.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});
 function whenReady(selector,fn){
  let tries=0;
  function find(){
   const target=Array.from(document.querySelectorAll(selector)).find(x=>x.getClientRects().length);
   if(target)fn(target);else if(++tries<40)setTimeout(find,100);
  }
  find();
 }
 function seatCouncil(topic,people){
  whenReady('#symposium-topic',input=>{
   const root=input.closest('section')?.querySelector('#symposium-custom-person')?input.closest('section'):document;
   if(topic){input.value=topic;input.dispatchEvent(new Event('input',{bubbles:true}))}
   if(!Array.isArray(people)||people.length!==5)return;
   const boxes=()=>Array.from(root.querySelectorAll('[data-symposium-person]'));
   const custom=root.querySelector('#symposium-custom-person');
   if(!custom||!boxes().length)return;
   for(const box of boxes())box.checked=false;
   for(const name of people){
    const box=boxes().find(b=>b.closest('label').querySelector('strong')?.textContent.toLowerCase()===name.toLowerCase());
    if(box){box.checked=true;box.dispatchEvent(new Event('change',{bubbles:true}))}
    else{custom.value=name;root.querySelector('#symposium-add-person').click()}
   }
  });
 }
 window.addEventListener('message',e=>{
  if(!modal.open||e.origin!==location.origin||e.source!==frame?.contentWindow||!e.data?.estate)return;
  const {action,title,topic,people}=e.data;
  if(action!==null&&!Object.hasOwn(selectors,action))return;
  modal.close();
  if(!action)return;
  let target=document.querySelector('.site-header '+selectors[action])||document.querySelector(selectors[action]);
  if(!target&&(actions.includes(action)||reads.includes(action))){
   target=document.createElement('button');target.dataset[reads.includes(action)?"read":"action"]=action;target.hidden=true;
   document.body.append(target);setTimeout(()=>target.remove(),1000);
  }
  if(!target||target.disabled){alert('This tool is currently unavailable in your workspace.');return}
  target.click();
  if(action==='symposium')seatCouncil(topic,people);
  if(action==='great-books'&&title)whenReady('#great-books-filter',field=>{
   field.value=title;field.dispatchEvent(new Event('input',{bubbles:true}));
   document.querySelectorAll('[data-great-book-card] h2').forEach(h=>{
    if(h.textContent===title)h.closest('details').open=true;
   });
  });
 });
 if(location.search==='?estate=1'||(!location.search&&!location.hash&&location.pathname==='/'))open();
})();
