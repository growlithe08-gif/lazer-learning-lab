// T8cn: renders every country flag locally (from the Noto Color Emoji font bundled on this machine) into flags/<code>.png,
// so no flag depends on flagcdn.com and no dark placeholder square can appear.  Run: NODE_PATH=$(npm root -g) node qa/build-flags.js
const {chromium}=require('playwright');const fs=require('fs');
const CODES='ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw eu un'.split(' ');
const SUB={'gb-eng':'gbeng','gb-sct':'gbsct','gb-wls':'gbwls'};
const emo=c=>SUB[c]?String.fromCodePoint(0x1F3F4)+[...SUB[c]].map(ch=>String.fromCodePoint(0xE0000+ch.charCodeAt(0))).join('')+String.fromCodePoint(0xE007F):[...c.toUpperCase()].map(ch=>String.fromCodePoint(0x1F1E6+ch.charCodeAt(0)-65)).join('');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent('<canvas id=c width=200 height=160></canvas>');
const all=CODES.concat(Object.keys(SUB));let n=0;
for(const c of all){const url=await p.evaluate(e=>{const cv=document.getElementById('c'),x=cv.getContext('2d');x.clearRect(0,0,200,160);x.font='120px "Noto Color Emoji"';x.textBaseline='top';x.fillText(e,10,10);
 const d=x.getImageData(0,0,200,160).data;let x0=200,y0=160,x1=0,y1=0;for(let y=0;y<160;y++)for(let xx=0;xx<200;xx++){if(d[(y*200+xx)*4+3]>20){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<x0)return null;const w=x1-x0+1,h=y1-y0+1,o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(cv,x0,y0,w,h,0,0,w,h);return o.toDataURL('image/png')},emo(c));
 if(url){fs.writeFileSync('flags/'+c+'.png',Buffer.from(url.split(',')[1],'base64'));n++}else console.log('no glyph',c)}
console.log('flags written',n);await b.close()})();
