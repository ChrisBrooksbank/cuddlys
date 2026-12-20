const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
let seed=7
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const use=(id,x,y,s=1,color='')=>'<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+s+')" fill="'+color+'"/>'
const forest=(color,y,h)=>repeat(40,i=>use('pine',i*39-15,y+rand()*45,h*(.48+rand()*.6),color))
const edge=repeat(6,i=>use('pine',i*52-20,708-rand()*45,2.9-i*.39,['#246656','#328061','#378768','#499873','#57a881','#62b38a'][i]))
const bushes=(color,y)=>repeat(12,i=>'<circle fill="'+color+'" cx="'+i*33+'" cy="'+(y+Math.sin(i*.2)*100+rand()*40)+'" r="'+(50+rand()*50)+'"/>')
const side=edge+bushes('#4f9967',610)+bushes('#69af64',655)
const front=bushes('#509650',872)+bushes('#307950',910)+repeat(22,i=>use('leaf',rand()*260,870+rand()*110,rand()+.7,i%2?'#499a5e':'#286849'))
const meadow=repeat(190,i=>{
 const x=rand()*1440,y=655+rand()*245,s=(y-585)/300
 if(x>495&&x<945&&y>693)return ''
 return use(i%9?'grass':'daisy',x,y,s*(rand()+.6),i%3?'#89bb54':'#e2ea82')
})
document.querySelector('#forest').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#91dada"/><stop offset=".58" stop-color="#fff9cf"/></linearGradient>
<linearGradient id="field" x2="0" y2="1"><stop stop-color="#e0ee91"/><stop offset="1" stop-color="#8fc753"/></linearGradient>
<g id="pine"><path d="M-6 0L-5 -66H5L7 0Z"/><path d="M0 -235Q-10 -198 -30 -175Q-37 -166 -14 -169Q-22 -145 -43 -128Q-54 -116 -24 -120Q-35 -98 -55 -82Q-64 -73 -33 -76Q-42 -55 -66 -38Q-72 -29 -51 -30Q0 -23 51 -30Q72 -29 66 -38Q42 -55 33 -76Q64 -73 55 -82Q35 -98 24 -120Q54 -116 43 -128Q22 -145 14 -169Q37 -166 30 -175Q10 -198 0 -235"/></g>
<path id="cloud" fill="#ffffea" d="M0 0Q0 -27 45 -31C53 -105 170 -99 186 -48Q235 -60 247 -22Q281 -20 284 0Q150 15 0 0"/>
<path id="grass" d="M0 0Q-18 -24 -3 -10Q-1 -39 4 -9Q24 -27 9 0Z"/>
<path id="leaf" d="M0 0Q-62 -46 -43 -66Q-23 -80 -7 -32Q-12 -92 9 -92Q30 -90 13 -36Q47 -68 51 -53Q56 -36 0 0"/>
<g id="daisy">${repeat(6,i=>'<ellipse fill="#fffde6" cy="-8" rx="4.5" ry="7" transform="rotate('+i*60+')"/>')}<circle fill="#ffb63d" r="5.5"/></g>
<g id="cap"><rect fill="#ffe5ac" x="-10" y="-32" width="21" height="37" rx="8"/><path fill="#df5734" d="M-35 -23Q-40 -38 -13 -57Q0 -66 14 -57Q40 -36 35 -23Q0 -14 -35 -23"/><g fill="#fff2cb"><circle cx="-19" cy="-34" r="5"/><circle cy="-48" r="7"/><circle cx="18" cy="-33" r="6"/></g></g>
</defs>
<rect width="1440" height="900" fill="url(#sky)"/>
${use('cloud',-81,215,1.37)}${use('cloud',1060,197,1.7)}${use('cloud',767,277,.58)}${use('cloud',317,148,.46)}
<path fill="#a6d8b6" d="M0 300Q245 234 670 478Q1130 246 1440 296V700H0"/>
${forest('#91cfac',565,1.02)}${forest('#77bf9c',630,1.02)}
<path fill="#a0d778" d="M0 532Q430 600 960 549T1440 516V900H0"/>
<path fill="url(#field)" d="M0 670Q490 506 1440 650V900H0"/>
${side}<g transform="translate(1440) scale(-1 1)">${side}</g>
${meadow}${front}<g transform="translate(1440) scale(-1 1)">${front}</g>
${use('cap',184,820,1.24)}${use('cap',231,832,.75)}${use('cap',1320,761,.95)}
${use('daisy',104,796,1.4)}${use('daisy',1247,851,1.5)}${use('daisy',1184,865,1)}${use('daisy',1352,825,1.6)}
</svg>`
document.querySelector('#stump').innerHTML=`<svg viewBox="0 0 500 140" preserveAspectRatio="none">
<ellipse cx="250" cy="106" rx="269" ry="35" fill="#497934" opacity=".28"/>
<path fill="#98552f" d="M10 53H490L496 96C497 152 3 152 4 96Z"/>
${repeat(24,i=>'<path d="M'+(11+i*20)+' 50l-3 '+(42+32*Math.sin(i*.135))+'q8 7 16 1l3 -43" fill="'+['#aa6736','#c27a43','#bc7040'][i%3]+'"/>')}
<ellipse cx="250" cy="55" rx="243" ry="47" fill="#e6a25a"/>
<ellipse cx="250" cy="50" rx="243" ry="47" fill="#ffda8c"/>
${repeat(5,i=>'<ellipse cx="250" cy="50" rx="'+(225-i*45)+'" ry="'+(41-i*8)+'" stroke="#eeb567" fill="none" stroke-width="2"/>')}
<ellipse id="shadow" cx="250" cy="59" rx="117" ry="21" fill="#592b17" opacity=".43" style="filter:blur(5px)"/>
${use('grass',23,120,1.85,'#70a444')}${use('grass',465,127,1.8,'#70a444')}${use('daisy',478,111,.97)}
</svg>`
