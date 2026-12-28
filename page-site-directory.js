/* site-directory.html: script of this page only. It stands in a file so that the Content-Security-Policy can forbid inline scripts. */
(function(){var i=document.getElementById("directory-search"),b=document.querySelector(".dir-feature");if(i&&b)i.addEventListener("input",function(){b.hidden=!!i.value.trim()})})()
