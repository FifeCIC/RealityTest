import React from 'react'
export function Icon({name,size=18}){
 const paths={check:'M4 12l5 5L20 6',arrow:'M4 12h16m-6-6 6 6-6 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',cards:'M8 4h12v16H8zM5 6 2 7l3 14 3-1M14 8v8m-3-4h6',play:'M6 4l14 8-14 8z',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M19 5 5 19',book:'M12 6q-5-3-10-1v14q5-1 10 1 5-2 10-1V5q-5-2-10 1v14',menu:'M3 6h18M3 12h18M3 18h18',home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',star:'m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',look:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',back:'M20 12H4m6 6-6-6 6-6',gear:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zm6 10h4v6h-4z'}
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
function Tree({x,y,s=1,color='#195750'}){
 return <g transform={'translate('+x+' '+y+') scale('+s+')'}><path d="M0 0V-100" stroke="#123733" strokeWidth="7"/><path d="M0-142l-22 55h9l-20 40h12L-42-13h84L21-47h12L13-87h9z" fill={color}/><path d="M0-142l-22 55h9l-20 40h12L-42-13H0z" fill="#94c995" opacity=".14"/></g>
}
function House({x,y,s,n,on}){
 const wall=['#ef9760','#f6db9d','#75bdad'][n],roof=['#b44729','#28655b','#22536b'][n];
 return <g transform={'translate('+x+' '+y+') scale('+s+')'}><g className="rise" style={{animationDelay:n*.18+'s'}}>
 <ellipse cx="8" cy="1" rx="83" ry="9" fill="#092e2c" opacity=".5"/>
 <g transform="translate(27 -147)" className="smoke">{[0,1,2].map(i=><circle key={i} cx="0" cy="0" r={5+i} style={{animationDelay:-i*1.65+'s'}} fill="#f9f1ce"/>)}</g>
 <path fill={wall} d="M-62 0v-97l45-44 82 51V0z"/><path fill="#0b373b" opacity=".33" d="M27-98h38V0H27z"/>
 <path fill={roof} d="M-20-150h49l48 61H15z"/><path fill="#0d2936" opacity=".47" d="M-20-150h49l48 61H15z"/>
 <path d="M18-122v-39h16v39" fill={roof}/><path d="M16-158h21" stroke="#f0b178" strokeWidth="6"/>
 <path d="M-64-87l46-57 45 57z" fill={wall}/><path d="M-72-86l54-66 54 66" stroke={roof} fill="none" strokeWidth="13" strokeLinejoin="round"/><path d="M-77-88l59-72 58 72" fill="none" stroke="#ffc88d" strokeWidth="4" strokeLinejoin="round"/>
 <circle cx="-18" cy="-111" r="9" fill="#143d42" stroke="#fff2cb" strokeWidth="3"/><path d="M-18-117v12m-6-6h12" stroke="#efc991" strokeWidth="2"/>
 {[-51,-15,39].flatMap((xx,i)=>[-77,-37].map((yy,j)=>i===1&&j===1?null:<g key={i*2+j} transform={'translate('+xx+' '+yy+')'}><rect width={i===2?16:25} height="26" rx="1" fill={on?'#ffdf74':'#254c51'} className={on?'glow':i===n&&!j?'wink':''} stroke="#fff2cb" strokeWidth="2.5"/><path d={'M'+(i===2?8:12)+' 0v25M0 11h'+(i===2?16:25)} stroke="#ad8761" strokeWidth="2"/><path d={'M-3 28h'+(i===2?22:31)} stroke="#fff2cb" strokeWidth="4"/></g>))}
 <path d="M-14 0v-38H9V0" fill="#143f41" stroke="#ffedbb" strokeWidth="3"/><circle cx="3" cy="-17" r="2" fill="#f7ac53"/><path d="M-19-1H15" stroke="#bdb69a" strokeWidth="5"/>
 <g transform="translate(-52 -4)"><circle r="13" fill="#286351"/><circle cx="-14" cy="2" r="10" fill="#357a57"/><circle cx="12" cy="3" r="8" fill="#458960"/></g></g></g>
}
export function Scene({kind='house',lit=[],unique='hero'}){
 const id=React.useId().replaceAll(':','')+unique, url=k=>'url(#'+id+k+')'
 return <svg className="scene" viewBox="0 0 600 320" aria-hidden="true">
 <defs><linearGradient id={id+'s'} x2="0" y2="1"><stop stopColor="#103f43"/><stop offset="1" stopColor="#67ab91"/></linearGradient><radialGradient id={id+'m'}><stop stopColor="#ffdfa0" stopOpacity=".4"/><stop offset="1" stopColor="#ffdd93" stopOpacity="0"/></radialGradient></defs>
 <rect width="600" height="320" fill={url('s')}/>
 <circle cx="453" cy="69" r="99" fill={url('m')}/><circle cx="453" cy="69" r="38" fill="#ffeaaa"/><circle cx="435" cy="61" r="6" fill="#f8d78c"/><circle cx="460" cy="45" r="4" fill="#f8d78c"/>
 {Array.from({length:33},(_,i)=><circle key={i} cx={i*117%597} cy={8+i*71%118} r={i%3===0?1.7:1} fill="#fbf4c6" opacity={.38+i%5/7}/>)}
 {[84,209,344,540].map((x,i)=><path key={x} className="twinkle" style={{animationDelay:-i+'s'}} transform={'translate('+x+' '+(31+i*47%83)+')'} d="M0-8Q1 0 7 0 1 1 0 8-1 1-7 0-1-1 0-8" fill="#fff5b5"/>)}
 <g className="cloud" fill="#b5dbbe" opacity=".36"><path d="M95 92q5-15 23-13 8-28 32-18 10 3 13 16 20-4 28 15z"/><path d="M460 92q9-17 25-12 10-27 32-21 16 4 20 22 20-2 25 11z"/></g>
 <path fill="#498e7f" d="M0 196L109 98l56 49 75-44 108 72 65-64 52 27 75-44 60 46v180H0Z"/>
 <path d="M0 147q80-60 223 38T600 119v201H0Z" fill="#267568"/>
 <path d="M0 197q135-72 258-10t342-25v158H0Z" fill="#174f4a"/>
 {Array.from({length:25},(_,i)=><Tree key={i} x={i*26} y={231+Math.sin(i)*16} s={.31+(i*9%11)/28}/>)}
 <path d="M0 267Q144 219 335 243T600 224V320H0" fill="#347c60"/>
 <Tree x={73} y={257} s={1.22} color="#164c44"/><Tree x={539} y={250} s={1.15} color="#153e3e"/><Tree x={589} y={244} s={1.45} color="#13453d"/>
 {kind==='house'?[[164,254,.84],[309,246,1.05],[459,258,.79]].map(([x,y,s],i)=><House key={i} x={x} y={y} s={s} n={i} on={lit.includes(i)}/>):kind==='tree'?[173,302,436].map((x,i)=><g key={i}><Tree x={x} y={256} s={1.15+i%2*.34} color={lit.includes(i)?'#a6cb68':'#319071'}/>{[0,1,2].map(j=><circle key={j} cx={x-18+j*17} cy={210-j*23} r="5" fill="#ffcc61"/>)}</g>):
 <g className="bus"><rect x="132" y="120" width="343" height="130" rx="21" fill="#f6ab43"/><path d="M132 205h342v22H132z" fill="#ed6648"/>{[0,1,2,3,4,5].map(i=><rect key={i} x={146+i*53} y="137" width="45" height="52" rx="6" fill={lit.includes(i%3)?'#fff4b2':'#194250'}/>)}{[200,404].map(x=><g key={x}><circle cx={x} cy="246" r="25" fill="#0d3235"/><circle cx={x} cy="246" r="12" fill="#accbb6"/></g>)}<circle cx="466" cy="218" r="8" fill="#fff5ab"/></g>}
 <path d="M0 274q156-15 300-3t300-12v61H0" fill="#225a45"/>
 <path d="M0 293Q160 270 323 289T600 273V320H0" fill="#113c33"/>
 <g transform="translate(369 290)" fill="#092521"><path d="M-10 4Q-16-8-5-16L-10-30l8 4 5-8 5 8 8-3-3 15Q19-3 15 5Z"/><path className="tail" d="M0 2q-25 2-23-15" stroke="#092521" fill="none" strokeWidth="5" strokeLinecap="round"/><g className="blink"><circle cx="0" cy="-20" r="2" fill="#fff999"/><circle cx="9" cy="-20" r="2" fill="#fff999"/></g></g>
 {Array.from({length:20},(_,i)=><circle key={i} className="fire" style={{animationDelay:-i*.31+'s'}} cx={i*83%600} cy={248+i*17%68} r={1+i%2} fill="#ffdc71"/>)}
 </svg>
}
