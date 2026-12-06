const byId=id=>document.getElementById(id);
const menu=byId('menu'), nav=byId('nav');
const narrow=matchMedia('(max-width:700px)');
function showMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
function layout(){menu.hidden=!narrow.matches;showMenu(false)}
nav.classList.add('js');
layout();
narrow.addEventListener('change',layout);
menu.addEventListener('click',()=>showMenu(menu.getAttribute('aria-expanded')==='false'));
nav.addEventListener('click',()=>showMenu(false));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){showMenu(false);menu.focus()}
});
for(const preview of document.querySelectorAll('.preview')){
  const controls=preview.querySelector('.switch');
  if(!controls) continue;
  function selectMode(mode) {
    for (const button of controls.children) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
    for (const link of preview.querySelectorAll('[data-shot]')) {
      link.hidden = link.dataset.shot !== mode;
    }
    preview.querySelector('.stage').dataset.mode = mode;
  }
  const initialMode = () => selectMode(narrow.matches ? 'mobil' : 'desktop');
  initialMode();
  narrow.addEventListener('change', initialMode);
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) selectMode(button.dataset.mode);
  });
}
