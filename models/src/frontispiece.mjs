// The frontispiece is drawn in the same coordinate system as the leader lines.
// The arm is made of rigid links with a separate carriage and two open fingers.
export function frontispiece(){
  const ticks=Array.from({length:67},(_,i)=>`<path d="M0 -53v${i%6===0?6:2.5}" transform="rotate(${i*4-122})"/>`).join('');
  const axle=(x,y,r)=>`<g transform="translate(${x},${y})">
    <circle r="${r}" fill="#eeeede" stroke-width="1.9"/><circle r="${r-3}" fill="url(#shading)" stroke-width=".75"/>
    <circle r="${r*.69}" fill="#f9f8ee" stroke-width="1.2"/>
    <circle r="${r*.49}" fill="#d7e1e2" stroke-width="1.1"/><circle r="${r*.37}" fill="url(#shading)" stroke-width=".7"/>
    <circle r="${r*.17}" fill="#234c67"/>
    ${[0,60,120,180,240,300].map(a=>`<circle r="1.3" cy="${r*.82}" transform="rotate(${a})" fill="#284b63" stroke="none"/>`).join('')}
    </g>`;
  const guide=(field,text,x,y,d,align='start')=>`<a href="#field/${field}" class="diagram-mark" aria-label="阅读${text}领域史">
    <path d="${d}" stroke-width="1" fill="none"/><circle cx="${d.split(' ')[0].substring(1)}" cy="${d.split(' ')[1]}" r="2.9" fill="#a34b32" stroke="#f8f8f3"/>
    <text x="${x}" y="${y}" text-anchor="${align}">${text}</text>
    <rect x="${align==='start'?x-6:x-88}" y="${y-23}" width="94" height="32" stroke="none" fill="transparent"/></a>`;
  const shades=Array.from({length:8},(_,i)=>`<path d="M${514+i*9} 205v23"/>`).join('');
  const beams=Array.from({length:26},(_,i)=>`<path d="M${(124+i*3.1).toFixed(1)} 64v-${(4+Math.abs(Math.sin(i*.9)*Math.cos(i*.3))*21).toFixed(1)}"/>`).join('');
  return `<svg class="engraving" viewBox="0 0 710 323" xmlns="http://www.w3.org/2000/svg" role="group" aria-labelledby="diagram-title diagram-description">
  <title id="diagram-title">递出一只红杯</title><desc id="diagram-description">机械臂在红杯上方张开夹爪，相机观察杯子所在的桌面。选择图中的五处标注可进入相应领域，选择杯子可阅读交汇案例。</desc>
  <defs>
    <pattern id="shading" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><path d="M0 0v4" stroke="#365974" stroke-width="1" opacity=".7"/></pattern>
    <pattern id="floor" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(58)"><path d="M0 0v5" stroke="#425e6d" stroke-width=".95" opacity=".6"/></pattern>
    <pattern id="red-shade" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)"><path d="M0 0v3" stroke="#7a241b" stroke-width="1.3"/></pattern>
    <linearGradient id="nickel" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#d9e1df"/><stop offset=".25" stop-color="#f8f8f0"/><stop offset=".6" stop-color="#f4f4e8"/><stop offset="1" stop-color="#b8ced1"/></linearGradient>
    <linearGradient id="glaze"><stop stop-color="#a4422a"/><stop offset=".23" stop-color="#cf6342"/><stop offset=".37" stop-color="#d16a47"/><stop offset=".72" stop-color="#b3492e"/><stop offset="1" stop-color="#933522"/></linearGradient>
  </defs>
  <g stroke="#284f69" stroke-width="1.45" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <g stroke-width=".72" opacity=".38">
      ${[0,1,2,3,4,5,6].map(i=>`<path d="M${100-i*12} ${199+i*15}H${692-i*10}"/>`).join('')}
      ${Array.from({length:14},(_,i)=>`<path d="M${102+i*45} 199l-72 90"/>`).join('')}
    </g>
    <path d="M102 199h585M30 289h587" stroke-width=".85" opacity=".65"/>
    <g stroke="#427579" stroke-width=".85" stroke-dasharray="4 4" opacity=".85">
      <path d="M99 162L183 199 282 199 309 274 196 274Z" fill="#73a09c" fill-opacity=".065"/>
      <path d="M99 162L309 274M99 162L282 199M99 162L183 199 196 274M180 274H328M217 294l66-83"/>
      <path d="M252 175v112M184 199h142M311 185v96"/>
    </g>
    <g transform="translate(435 63)" stroke-width=".72" opacity=".6">
      <circle r="52" stroke-dasharray="3 4"/>${ticks}
      <path d="M-70 0H66M0-59V70" stroke-dasharray="5 4"/>
    </g>
    <path d="M175 179Q330 250 448 121" stroke-dasharray="2 5" opacity=".55" stroke-width="1"/>
    <g stroke="none" fill="url(#floor)">
      <ellipse cx="521" cy="244" rx="118" ry="14"/><ellipse cx="237" cy="269" rx="68" ry="8"/>
      <ellipse cx="78" cy="237" rx="48" ry="7"/>
    </g>
    <!-- Tall camera mount with a swivel and lens -->
    <g>
      <ellipse cx="74" cy="237" rx="29" ry="5" fill="#e0e6df"/><path d="M45 237v-4a29 5 0 1 1 58 0v4a29 5 0 0 1-58 0" fill="url(#nickel)"/>
      <ellipse cx="74" cy="233" rx="29" ry="4.6" fill="#f4f4e9"/>
      <path d="M64 233l4-13h12l5 13q-11 4-21 0" fill="url(#shading)"/><path d="M70 173h8v49q-4 1-8 0Z" fill="url(#nickel)"/>
      <path d="M75 176v46" stroke-width=".75"/><path d="M65 167h18v9l-4 8H68l-3-6Z" fill="#e6ebe6"/>
      <g transform="translate(72 151) rotate(17)">
        <path d="M-35-16h57v34h-57Z" fill="url(#nickel)"/>
        <path d="M-35-16l9-6h56l-8 6Z" fill="#f5f4e8"/><path d="M22-16l8-6v34l-8 6Z" fill="url(#shading)"/>
        <path d="M-27-11v24M14-12v26M-10-10H8" stroke-width="1"/>
        <path d="M-25 6H13v9h-38Z" fill="url(#shading)" stroke="none"/>
        <path d="M-35-4q-18-2-17 19t25 17" stroke-width="2"/>
        <path d="M-35-1q-14-2-13 16t23 13" stroke-width=".7"/>
        <path d="M25-10h19v20H25Z" fill="#74929f"/><path d="M29-11v22M34-11v22M38-11v22"/>
        <ellipse cx="45" cy="0" rx="4.8" ry="11.6" fill="#eff1e6"/><ellipse cx="46" rx="3.1" ry="8.4" fill="#284f69"/>
        <path d="M46-6v5" stroke="#fffefa"/>
        <circle cx="-18" cy="-7" r="2" fill="#a7442c" stroke="none"/>
      </g>
      ${axle(74,172,9)}
    </g>
    <!-- The base, counterweight and upper arm -->
    <g>
      <path d="M473 238l28-19h95l28 19v6l-26 11h-98l-27-11Z" fill="url(#shading)"/>
      <path d="M473 238l28-19h95l28 19-26 11h-98Z" fill="#f4f4eb"/>
      <path d="M501 249v6m97-6v6M487 237h9m106 0h9M500 242h12m75 0h11"/>
      <path d="M497 216v16c0 11 104 11 104 0v-16Z" fill="url(#nickel)"/>
      <ellipse cx="549" cy="216" rx="52" ry="8" fill="#f6f5e9"/>
      <path d="M506 197v19c0 10 86 10 86 0v-19Z" fill="#b0c2c4"/>
      <g stroke-width=".8">${shades}</g>
      <path d="M503 173v29c0 10 94 10 94 0v-29l-11-15h-71Z" fill="url(#nickel)"/>
      <path d="M583 175v30l14-3v-29Z" fill="url(#shading)" stroke-width=".65"/>
      <path d="M513 169l-2 30 24 6M583 191l8 4M600 228q-48 13-102 0" stroke-width=".95"/>
      <path d="M536 138l-76-86-41 30 104 107 34-21Z" fill="#b9cbd0"/>
      <path d="M452 44l100 105-28 26-108-97Z" fill="url(#nickel)" stroke-width="2"/>
      <path d="M428 78l97 96 10-12-92-91Z" fill="url(#shading)" stroke-width=".85"/>
      <path d="M462 64l74 78-11 10-76-76Z" stroke-width="1.2"/>
      <path d="M470 80l52 54m-46-53 49 50" stroke-width=".7"/>
      <path d="M469 49c22-8 68 42 84 73" stroke-width="3.8"/>
      <path d="M469 49c22-8 68 42 84 73" stroke="#e4e9df" stroke-width="1"/>
      ${axle(548,162,40)}
      <path d="M533 168l15-6 6-14" stroke="#a44530" stroke-width="2"/>
    </g>
    <!-- Forearm runs above a flexible service cable -->
    <g>
      <path d="M417 85c-16 36-110 44-136 30" stroke-width="4.6"/>
      <path d="M417 85c-16 36-110 44-136 30" stroke="#fffefa" stroke-width="1.1"/>
      <path d="M427 42L246 84l6 36 183-32Z" fill="#b0c4c9"/>
      <path d="M431 38L248 82l7 30 180-29Z" fill="url(#nickel)" stroke-width="2"/>
      <path d="M421 73l-168 31 2 9 180-30Z" fill="url(#shading)" stroke-width=".9"/>
      <path d="M409 54l-118 27 3 13 119-23Z" fill="#e3e9e4"/>
      <path d="M309 85l80-17" stroke-width=".9"/>
      <path d="M359 56l9 39m-14-38 9 39M288 73l7 38m-12-36 7 35"/>
      ${axle(435,63,33)}
      <path d="M235 100v34h35v-34Z" fill="url(#shading)"/>
      ${axle(252,99,23)}
      <path d="M230 130h44v13l-6 7h-32l-6-7Z" fill="url(#nickel)"/>
      <path d="M230 136h44M236 143h32M243 151v6h18v-6Z"/>
      <path d="M206 156h92v19h-92Z" fill="url(#nickel)"/>
      <path d="M211 167h82v5h-82Z" fill="url(#shading)" stroke-width=".7"/>
      <path d="M223 159h58v4h-58Z" fill="#9bb4bf"/>
      <path d="M242 158v6m19-6v6M210 160h5m74 0h5"/>
      ${[1,-1].map(sign=>`<g transform="translate(252 0) scale(${sign} 1)">
      <path d="M22 173h19v10l30 17v19h-9v-15l-40-19Z" fill="url(#nickel)"/>
      <path d="M33 183l33 19v16" stroke-width=".9"/>
      <path d="M60 214h11v17H50Z" fill="#284f69"/>
      <path d="M61 218h8m-8 4h8m-8 4h8" stroke="#f8f8f3" stroke-width=".8"/>
      <circle cx="32" cy="180" r="3" fill="#e0e8e4"/></g>`).join('')}
    </g>
    <g stroke="#53756e" stroke-width="1.6">${beams}</g>
    <path d="M121 68h86" stroke="#53756e" stroke-width=".7"/>
    <g stroke-width="1" opacity=".65"><path d="M213 199h-6v7m90 0v-7h-6m-84 59v7h6m82 0h6v-7" stroke="#a0442d"/></g>
    <a class="red-cup" href="#cross/cup" aria-label="交汇案例，把红杯递给我">
      <g stroke="#8e3625">
        <path d="M281 226c33-18 35 30-2 26" stroke-width="9"/>
        <path d="M281 226c33-18 35 30-2 26" stroke="#cc6643" stroke-width="5.5"/>
        <path d="M225 261v6c2 7 50 7 52 0v-6Z" fill="#8e3827"/>
        <path d="M215 210l6 51c2 10 58 10 60 0l6-51Z" fill="url(#glaze)" stroke-width="1.6"/>
        <path d="M248 216q23 5 39-5l-6 50q-9 7-36 7q21-17 3-52" stroke="none" fill="url(#red-shade)" opacity=".8"/>
        <path d="M223 221l3 25m4-24 3 17" stroke="#faac78" stroke-width="1.2" opacity=".76"/>
        <ellipse cx="251" cy="210" rx="36" ry="8" fill="#fbdbb5"/>
        <ellipse cx="251" cy="210" rx="32" ry="5.7" fill="#993c28"/>
        <path d="M224 212q23-6 53-1" stroke="#d37a52"/>
      </g>
    </a>
  </g>
  ${guide('language','自然语言',119,29,'M158 41 L158 35H119')}
  ${guide('vision','计算机视觉',14,96,'M71 127 L71 103H14')}
  ${guide('spatial','三维空间',106,311,'M173 240 L145 288H106')}
  ${guide('planning','路径规划',342,152,'M386 164 L402 157H342')}
  ${guide('embodied','具身智能',688,75,'M576 140 L614 82H688','end')}
  </svg>`;
}
