/* Accent-insensitive search helper: "São Tomé".lllFold() === "sao tome". Used by the search and filter bars. */
(function(){'use strict';if(String.prototype.lllFold)return;
var X={'ø':'o','ł':'l','đ':'d','æ':'ae','œ':'oe','ß':'ss','ı':'i','þ':'th','ð':'d'};
Object.defineProperty(String.prototype,'lllFold',{value:function(){var s=String(this).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();return s.replace(/[øłđæœßıþð]/g,function(c){return X[c]})},writable:true,configurable:true});})();
