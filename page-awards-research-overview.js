/* awards-research-overview.html: script of this page only. It stands in a file so that the Content-Security-Policy can forbid inline scripts. */
document.querySelector('#filter').addEventListener('input',e=>{const q=e.target.value.toLowerCase();for(const tr of document.querySelectorAll('tbody tr'))tr.hidden=!tr.cells[0].textContent.toLowerCase().includes(q)});
