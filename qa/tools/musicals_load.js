const vm=require('vm'),fs=require('fs');const w={};const c=vm.createContext({window:w});for(const f of ['musicals-data.js','musicals-more.js','musicals-extra.js','musicals-deep-data.js','musicals-scenes.js','musicals-team-data.js','musicals-dossier-data.js','musicals-histories.js'])try{vm.runInContext(fs.readFileSync(f,'utf8'),c)}catch(e){console.log(f,e.message)}
module.exports=w;
