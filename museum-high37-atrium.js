/* Eight doors lead the way. Preserve legacy wing index behind a disclosure. */
(()=>{'use strict';const directory=document.querySelector('.high37-wing-index');if(!directory)return;
const target=directory.querySelector('#wings');document.querySelectorAll('a[href="#wings"],a[href^="#wing-"]').forEach(a=>a.addEventListener('click',()=>directory.open=true));
if(location.hash==='#wings'||location.hash.startsWith('#wing-'))directory.open=true;
})();
