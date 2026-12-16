(()=>{
 'use strict';
 const root=document.querySelector('#sweet-library');if(!root)return;
 const book=root.querySelector('.sweet-book');
 const chapters=[...root.querySelectorAll('.sweet-chapter')];
 const bookmarks=[...root.querySelectorAll('[data-sweet-year]')];
 function sync(){
  for(const chapter of chapters){
   const visible=book.open&&chapter.open;
   for(const frame of chapter.querySelectorAll('iframe[data-sweet-src]')){
    if(visible&&!frame.hasAttribute('src'))frame.src=frame.dataset.sweetSrc;
    else if(!visible&&frame.hasAttribute('src'))frame.removeAttribute('src');
   }
  }
  for(const button of bookmarks)button.setAttribute('aria-expanded',String(book.open&&root.querySelector('#sweet-chapter-'+button.dataset.sweetYear).open));
 }
 book.addEventListener('toggle',sync);
 for(const chapter of chapters)chapter.addEventListener('toggle',()=>{
  if(chapter.open)for(const other of chapters)if(other!==chapter)other.open=false;
  sync();
 });
 for(const button of bookmarks)button.addEventListener('click',()=>{
  const target=root.querySelector('#sweet-chapter-'+button.dataset.sweetYear);
  book.open=true;
  for(const chapter of chapters)chapter.open=chapter===target;
  sync();
  target.querySelector('summary').focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 });
 sync();
})();
