/* Scholar's Exam record: best score (0-160), last score, attempts, best streak and Scholar Ranks, kept in lll_explorer_v1 under rooms.exam. */
(function(){'use strict';
var MAX=160;
var RANKS=[[0,'Curious Beginner','🔭'],[20,'Knowledge Seeker','🧭'],[40,'Junior Scholar','📖'],[60,'Dedicated Researcher','🔬'],[80,'Senior Scholar','🎓'],[100,'Master Scholar','🏛️'],[130,'Grand Scholar','👑']];
function X(){return window.LLLX||null}
function get(){var x=X(),r=x?x.load().rooms:null,e=r&&r.exam;if(!e||typeof e!=='object'||e.v!==2)e={};
 var run=e.run&&typeof e.run==='object'&&Array.isArray(e.run.pick)&&Array.isArray(e.run.ok)?e.run:null;
 return {v:2,best:Math.max(0,Math.min(MAX,+e.best||0)),last:e.last==null?null:+e.last,attempts:+e.attempts||0,streak:+e.streak||0,bestStreak:+e.bestStreak||0,run:run}}
function put(e){var x=X();if(!x)return;x.load().rooms.exam=e;x.save()}
function rank(p){var i=0;RANKS.forEach(function(r,k){if(p>=r[0])i=k});return i}
function award(p){var x=X();if(!x)return;var t=x.load().trophies;Object.keys(t||{}).forEach(function(id){if(/^exam-rank-\d/.test(id))delete t[id]});
 RANKS.forEach(function(r,k){if(k&&p>=r[0])x.addTrophy({id:'exam-scholar-rank-'+k,kind:'quest',icon:r[2],title:'Scholar Rank: '+r[1],sub:'Scholar’s Exam · score '+r[0]+' or more',note:'Earned in the Scholar’s Exam with a score of at least '+r[0]+' out of '+MAX+'.'})})}
window.LLL_EXAM={RANKS:RANKS,MAX:MAX,get:get,put:put,rank:rank,award:award};
})();
