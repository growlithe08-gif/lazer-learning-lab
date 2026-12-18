/* Additional source-backed culinary profiles, without inventing restaurant-to-chef current-employment claims. */
(function(){const a=window.MICHELIN_CHEFS;if(!Array.isArray(a))return;
const extras=[{id:'crenn',name:'Dominique Crenn',born:'Saint-Germain-en-Laye, France, 1965',nationality:'French-American',bio:'Chef associated with Atelier Crenn in San Francisco; Michelin documented its 2019 Guide promotion to three stars.',shows:[],judge:[],other:[{restaurant:'Atelier Crenn',note:'2019 Guide 3-Star historical milestone (not a verified current rating)'}]},
{id:'pic',name:'Anne-Sophie Pic',born:'Valence, France, 1969',nationality:'French',bio:'Leads the Pic family culinary legacy in Valence; Maison Pic regained its third Michelin star in the 2007 Guide under her leadership.',shows:[],judge:[],other:[{restaurant:'Maison Pic',note:'2007 Guide 3-Star historical milestone (not a verified current rating)'}]}];
extras.forEach(c=>{if(!a.some(x=>x.id===c.id))a.push(c)});})();
