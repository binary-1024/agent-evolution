// Original frontispiece. A magnifier over a fork in a recorded sequence.
// Geometry is illustrative, not a plot of benchmark performance.
export function plate(db){
  const range=(size,fn)=>Array.from({length:size},(_,i)=>fn(i)).join('');
  const link=(id,x,y,txt,leader,dx,dy)=>{
    const method=db.methods.find(m=>m.id===id);
    return '<a href="#evolution/'+id+'" aria-label="'+method.title+'"><title>'+method.title+' · '+method.shift+'</title>'+
      '<path d="'+leader+'" stroke="currentColor" stroke-width="1" fill="none"/><circle cx="'+dx+'" cy="'+dy+'" r="2.8" fill="currentColor"/>'+
      '<text x="'+x+'" y="'+y+'" text-anchor="middle">'+txt+'</text><rect x="'+(x-60)+'" y="'+(y-26)+'" width="120" height="39" fill="transparent"/></a>';
  };
  const lines=range(23,i=>'<path d="M'+(45+i*24)+' 53v163"/>')+range(8,i=>'<path d="M32 '+(53+i*23)+'h555"/>');
  const hatch=range(140,i=>{
    const angle=i*360/140;
    return '<path transform="rotate('+angle+')" d="M0 -92v'+(i%5?3:6)+'"/>';
  });
  const point=(x,y,c='#1f5972',r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" fill="#fafaf5" stroke-width="1.8"/>';
  const nodes=(coords,c,r)=>coords.map(([x,y])=>point(x,y,c,r)).join('');
  const paths=(mag)=>{
    const thin=mag?2.4:1.7;
    return `<g fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="${thin}">
      <path stroke="#498779" d="M37 150Q62 150 76 127T108 103H156Q171 103 181 114L212 145Q226 157 246 157H271Q291 157 302 172T330 187H379Q397 187 411 171T450 155H482Q496 155 511 137T540 119H570" stroke-dasharray="5 5"/>
      <path stroke="#7191a2" stroke-dasharray="2 5" d="M37 150H79Q104 150 118 167T153 183H176Q193 183 210 166L259 117Q276 100 301 100H376Q398 100 413 117T446 133H479Q495 133 507 118L537 89H595"/>
      <path stroke="#1e4d6c" d="M37 150H125Q144 150 157 137L184 110Q195 100 213 100H252Q266 100 282 84T315 66H353Q370 66 387 83L420 116Q434 129 449 118L471 96Q484 83 499 92L525 110Q538 119 551 119H578"/>
      <path stroke="#a4492b" d="M251 100C275 100 280 132 303 132H330Q348 132 355 115L374 77Q378 69 387 83"/>
      <path stroke="#a4492b" d="M292 129l-5-8m5 8-10 0M357 112l-8 4m8-4 2 9"/>
      ${nodes([[111,103],[185,118],[246,157],[330,187],[414,168],[482,155],[526,122]],'#3a786b',3.8)}
      ${nodes([[153,183],[270,108],[414,118],[478,133],[539,89]],'#648391',3)}
      ${nodes([[37,150],[125,150],[199,102],[251,100],[314,66],[353,66],[387,83],[444,120],[492,89],[552,119]],'#1e4d6c',4.7)}
      ${nodes([[303,132],[330,132]],'#a4492b',5.5)}
      <g transform="translate(330 132)" stroke="#a4492b" stroke-width=".85"><circle r="12" stroke-dasharray="3 3"/><path d="M0 -16v7M0 9v7M-16 0h7M9 0h7"/></g>
    </g>`;
  };
  return `<figure class="method-plate">
    <svg viewBox="0 0 624 266" xmlns="http://www.w3.org/2000/svg" role="group" aria-labelledby="glass-title glass-desc">
      <title id="glass-title">同一终点，多条执行轨迹</title>
      <desc id="glass-desc">放大镜下的橙色分支走了不同的步骤，又回到原有路径。选择四处注释，分别阅读重复运行、过程验证、终态验证与裁判审计。</desc>
      <defs>
        <pattern id="engrave" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path d="M0 0V4" stroke="#32576d" stroke-width="1.35"/></pattern>
        <clipPath id="glass"><circle cx="309" cy="117" r="81.4"/></clipPath>
      </defs>
      <g stroke="#c0cdd1" stroke-width=".62" stroke-dasharray="2 4">${lines}</g>
      <g fill="none" stroke="#87a0ac" stroke-width=".9">
        <path d="M21 55h28m-14-14v28m532 147h28m-14-14v28M33 221h184m193-170h170"/>
        ${range(24,i=>'<path d="M'+(33+8*i)+' 221v'+(i%4?3:7)+'"/>')}
        ${range(22,i=>'<path d="M'+(410+8*i)+' 51v-'+(i%4?3:7)+'"/>')}
      </g>
      ${paths(false)}
      <g transform="translate(578 119)" stroke="#235574" fill="#f8f8f3"><circle r="14" stroke-width="1.7"/><circle r="10"/><circle r="5" fill="#a54a2d" stroke="none"/><path d="M-18 0h11M7 0h11M0-18v11M0 7v11"/></g>
      <g transform="translate(309 117)" stroke="#234c65" stroke-linejoin="round">
        <g transform="rotate(33)">
          <path fill="#f8f8f3" stroke-width="1.8" d="M93-7H115L122-12H136Q168-9 201-15L223-15Q237-14 237 0T223 15H202Q169 9 136 12H122L115 7H93Z"/>
          <path fill="url(#engrave)" d="M95-5H115L121-9H138L137 8H122L115 6H95Z"/>
          <path fill="#d9e2e1" d="M140-11Q173-8 201-14H222Q232-14 235-5L201-6Q165-2 140-5Z"/>
          <path fill="url(#engrave)" d="M140 0Q174-2 222 0L236-1Q235 14 222 14H204Q164 9 140 11Z"/>
          <path d="M140-7Q164-4 211-9H223M143 4Q170 3 227 6M142 8Q170 7 221 10M140-1Q175 1 229-4" fill="none"/>
          ${[109,115,120,126,135,140,214,219].map((x,i)=>'<rect x="'+x+'" y="-'+[8,9,12,13,13,12,15,16][i]+'" width="3" height="'+2*[8,9,12,13,13,12,15,16][i]+'" rx="1.5" fill="#f8f8f3"/>').join('')}
        </g>
        <circle cx="1" cy="3" r="98" fill="url(#engrave)" stroke-width="1.8"/>
        <circle r="97" fill="#f8f8f3" stroke-width="2.3"/>
        <circle r="94" fill="none" stroke-width="1.1"/>
        <circle r="85.5" fill="#d6e2e3" stroke-width="1.4"/>
        <circle r="81.6" fill="#f8f8f3" stroke-width="1.6"/>
        <g stroke-width=".85">${hatch}</g>
        <path fill="none" d="M-75-67A101 101 0 0 1 51-87M-56 84A101 101 0 0 1-99 18" stroke-width=".65"/>
      </g>
      <g clip-path="url(#glass)">
        <g stroke="#92a9b2" stroke-width=".62" stroke-dasharray="2 5" fill="none">${lines}</g>
        <g transform="translate(309 117) scale(1.43) translate(-309 -117)">${paths(true)}</g>
      </g>
      <g class="callouts">
        ${link('reliability',105,35,'重复运行','M105 43V72L84 93',84,93)}
        ${link('state',529,35,'终态验证','M560 42L602 64V102L592 110',592,110)}
        ${link('audit',127,252,'裁判审计','M171 244H196L239 201',239,201)}
        ${link('trajectory',337,252,'轨迹验证','M337 230V211L340 166',340,166)}
      </g>
    </svg>
    <figcaption><span>图 01</span>同一终点，多条执行轨迹。点图中标注读技术史。</figcaption>
  </figure>`;
}
