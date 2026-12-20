// A self-contained night skyline for the route header.
function scene(){
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  return `<svg class="scene" viewBox="0 0 820 252" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2=".18" y2="1"><stop stop-color="#102641"/><stop offset=".59" stop-color="#356782"/><stop offset="1" stop-color="#eca579"/></linearGradient>
    <linearGradient id="edge"><stop stop-color="#102641"/><stop offset=".36" stop-color="#102641" stop-opacity=".25"/><stop offset=".66" stop-color="#102641" stop-opacity="0"/></linearGradient>
    <linearGradient id="fog" x2="0" y2="1"><stop stop-color="#fae6bd" stop-opacity="0"/><stop offset="1" stop-color="#ffeed2" stop-opacity=".48"/></linearGradient>
    <linearGradient id="lamp" x2="0" y2="1"><stop stop-color="#ffda89" stop-opacity=".7"/><stop offset="1" stop-color="#ffd689" stop-opacity="0"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffe3a3" stop-opacity=".43"/><stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/></radialGradient>
    <g id="pole"><path d="M0 207V92q0-14 13-14h19" stroke="#10243b" stroke-width="4" fill="none"/><rect x="18" y="76" width="22" height="5" rx="2" fill="#ffdb89"/><circle cx="29" cy="80" r="46" fill="url(#glow)"/><path d="M18 81l-42 115H91L40 81" fill="url(#lamp)"/></g>
    <g id="wheel"><circle r="15" fill="#0a1a2c"/><circle r="8" fill="#648295"/><circle r="4" fill="#132c43"/></g>
  </defs>
  <path fill="url(#sky)" d="M0 0h820v252H0z"/>
  ${repeat(50,i=>`<circle cx="${(i*137)%812}" cy="${7+(i*i*73)%108}" r="${i%5===1?1.35:.65}" fill="#fdf6d7" opacity=".65"/>`)}
  <circle cx="603" cy="57" r="95" fill="url(#glow)"/><circle cx="603" cy="57" r="28" fill="#ffedbc"/>
  <g fill="#97bdc4" opacity=".24"><path d="M512 66q42-12 103 0t96 1M435 76q92-6 153 1t79 0M185 81q54-18 193 2"/></g>
  <path fill="#365973" d="M0 126L80 80l88 47 113-24 93 39 93-35 77 26 120-26 87 5 69-25v115H0z"/>
  ${repeat(23,i=>`<g transform="translate(${i*39},${104+i*23%52})"><path fill="#2e4e65" d="M0 90V0h9v-5h15v5h18v90z"/>${repeat(4,j=>`<path fill="#ffd799" opacity="${.15+(j+i)%3*.25}" d="M${j*9+3} 7h4v6h-4z"/>`)}</g>`)}
  <path d="M0 84h820v97H0z" fill="url(#fog)"/>
  <g stroke="#1b374d" fill="none"><path d="M140 20q150 122 280 45 141 84 360-15l44-30M135 20q180 96 285 45 145 62 360-15l44-20"/><path stroke-width="4" d="M420 49v145M780 36v170M403 65h35M761 50h38"/></g>
  <g fill="#122e45"><path d="M58 111h295l75 29H0z"/><path fill="#547286" d="M58 107h295l75 29H0z"/><path d="M0 143h419v6H0zM232 144h9v66h-9zM384 144h9v66h-9z"/>
  <path stroke="#fed186" stroke-width="4" d="M201 149h64m19 0h37m32 0h50"/>
  <rect y="164" width="360" height="41" rx="8" fill="#253e58"/><path d="M0 189h360v7H0z" fill="#c47754"/>
  ${repeat(14,i=>`<rect x="${i*25+6}" y="170" width="18" height="12" fill="#f8ce8e" rx="2"/>`)}
  <path d="M0 201h820v51H0z"/><path d="M0 211h820M0 246h820" stroke="#51647a" stroke-width="2"/>
  <path d="M0 232h820" stroke-width="3" stroke="#8a988f" stroke-dasharray="32 28"/>
  <use href="#pole" x="451"/><use href="#pole" x="-745" transform="scale(-1,1)"/>
  <g transform="translate(290 86)"><path d="M5 5v114m85-114v114" stroke="#122e45" stroke-width="5"/><rect width="96" height="42" rx="3" fill="#f5b84e" stroke="#132841" stroke-width="3"/><text x="48" y="17" font-weight="800" font-size="14" text-anchor="middle">${s.from==='Bihta Junction'?'बिहटा':'स्टेशन'}</text><text x="48" y="34" font-weight="800" letter-spacing="3" font-size="13" text-anchor="middle">${s.from==='Bihta Junction'?'BIHTA':'RAIL'}</text></g>
  <g transform="translate(485 126)"><ellipse cx="99" cy="96" rx="119" ry="7" fill="#091a2a" opacity=".85"/>
  <path d="M10 3h147q16 0 21 12l15 32q7 4 7 16v21q0 6-7 6H4q-6 0-6-6V18Q-2 3 10 3" fill="#ffb53c"/>
  <path d="M23 3l6-6h72l6 6" fill="#a5bbc3"/><path d="M-2 65h201v9H-2" fill="#e57437"/>
  <path d="M143 13h20q5 0 9 8l12 26h-41z" fill="#17334a"/><path d="M152 15h10l10 30h-8z" fill="#36576b"/>
  ${repeat(5,i=>`<rect x="${5+i*22}" y="13" width="19" height="32" rx="3" fill="#18384f"/><path fill="#ffdd89" d="M${7+i*22} 15h15v23h-15z"/><circle cx="${15+i*22}" cy="35" r="6" fill="#213b4d"/>`)}
  <path d="M115 13h25v72h-25z" fill="#18364b"/><path d="M118 17h8v44h-8zm11 0h8v44h-8z" fill="#fde0a0"/>
  <rect x="184" y="64" width="16" height="8" rx="3" fill="#fff0ab"/>
  <path fill="url(#lamp)" d="M200 64l146 27v7L200 72z"/><path stroke="#10243b" stroke-width="4" d="M-3 85h203"/>
  <use href="#wheel" x="33" y="87"/><use href="#wheel" x="163" y="87"/><text x="56" y="61" font-weight="800" font-size="10">FogBell</text></g>
  <g fill="#0c2239"><path d="M0 219h403v5H0zM245 190h13v22h-13zm20-6h19v28h-19z"/>${repeat(3,i=>`<g transform="translate(${390+i*22} ${175+i%2*6})"><circle r="6"/><rect x="-8" y="6" width="16" height="25" rx="6"/><path stroke="#0c2239" stroke-width="5" d="M-4 23v16m8-16v16"/></g>`)}</g>
  <path d="M0 0h820v252H0z" fill="url(#edge)"/></g></svg>`
}
