// The toolbar drawings use the same narrow brass edge as the ticket.
const line={
  gear:'M10 2h4l.6 2.7 2.2 1.2 2.6-.8 2 3.5-2 2v2.8l2 2-2 3.5-2.6-.8-2.2 1.2L14 22h-4l-.6-2.7-2.2-1.2-2.6.8-2-3.5 2-2v-2.8l-2-2 2-3.5 2.6.8 2.2-1.2z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8m3-11q6 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  moon:'M20 15A9 9 0 0 1 9 3 9 9 0 1 0 20 15Z',
  eye:'M2 12Q12-3 22 12 12 27 2 12z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 21v-3q0-4 7-4t7 4v3z',
  pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12zM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  up:'m6 14 6-6 6 6',close:'M6 6l12 12M6 18 18 6',ok:'M4 13l5 5L20 6',
  add:'M4 12h16M12 4v16',sub:'M4 12h16',left:'M3 12a9 9 0 1 1 3 7 M3 5v7h7',
  right:'M21 12a9 9 0 1 0-3 7 M21 5v7h-7',
  home:'M2 12 12 3l10 9m-17-2v11h5v-6h4v6h5V10',
  aim:'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0M12 2v6m0 8v6M2 12h6m8 0h6',
  flag:'M5 22V3Q9 1 13 4t7 0v10q-4 3-8 0t-7 0',
  star:'M12 2l3 6.4 7 1-5 5 .99 7L12 18l-6 3.4 1-7-5-5 7-1Z',
  rail:'M3 18V8h9V4H3v4m2 0v4h5V8m3 3h6V7h-2v4m-1-5h4m-6 7h6v4h1M2 17h19M8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0M14 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0M20 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  arrow:'m12 2 8 18-8-4-8 4Z',
  back:'M20 12H4m6-6-6 6 6 6'
};
const art={
  hammer:`<g transform="rotate(34 24 25)">
    <rect x="20" y="13" width="9" height="35" rx="4" fill="url(#honey)"/>
    <path d="M23 20v24m3-24v20" stroke="#9b5124" stroke-width="1"/>
    <rect x="6" y="4" width="36" height="18" rx="5" fill="url(#cedar)"/>
    <path d="M10 8q6-2 14-1t11 0M12 12q5-3 13-1t9 0M11 18q8-4 22-1" stroke="#ac5b2c" stroke-width="1" fill="none"/>
    <path d="M11 6v14m24-14v14" stroke="#ffe1a0" stroke-width="2"/>
    <ellipse cx="39" cy="13" rx="4.6" ry="8.7" fill="#aa5422"/><ellipse cx="39" cy="13" rx="2" ry="5" stroke="#eb9951" fill="none"/>
    </g>`,
  bag:`<path d="M16 11q1-10 8-8t8 8" fill="none" stroke="#d69354" stroke-width="3"/>
    <path d="M5 16q1-7 9-7h20q8 0 9 7l3 21q0 6-7 6H9q-7 0-7-6z" fill="url(#leather)"/>
    <rect x="7" y="13" width="34" height="30" rx="5" fill="url(#leather)"/>
    <path d="M7 16q0-7 7-7h20q6 0 7 7v8q-17 6-34 0z" fill="url(#cedar)"/>
    <path d="M9 13v9q14 6 30 0V13" stroke="#fff0bb" stroke-dasharray="2 2" stroke-width="1" fill="none"/>
    ${[12,31].map(x=>`<rect x="${x}" y="10" width="5" height="28" rx="2" fill="#814127"/><rect x="${x-1}" y="24" width="7" height="6" rx="1" stroke="#ffd078" stroke-width="2" fill="#5c331c"/>`).join('')}`,
  camera:`<path d="M6 12V8h8v5M16 14l3-7h13l3 7" fill="#ecc388"/>
    <rect x="2" y="12" width="44" height="29" rx="5" fill="url(#ivory)"/>
    <path d="M3 21h42v15H3z" fill="#75442b"/><rect x="34" y="15" width="7" height="4" rx="1" fill="#25383b"/>
    <circle cx="10" cy="18" r="2" fill="#dc5631"/><circle cx="24" cy="27" r="12.3" fill="url(#ivory)"/>
    <circle cx="24" cy="27" r="9.6" fill="#1b2021"/><circle cx="24" cy="27" r="6.8" fill="#294654" stroke="#6f858b"/>
    <circle cx="26.5" cy="24" r="2.6" fill="white" stroke="none"/>`,
  smile:`<circle cx="24" cy="24" r="21" fill="url(#honey)"/><path d="M9 16Q16 3 30 7" fill="none" stroke="#fff5b6" stroke-width="2.6"/>
    <g fill="#512711"><ellipse cx="16" cy="19" rx="2" ry="3"/><ellipse cx="32" cy="19" rx="2" ry="3"/></g>
    <path d="M13 28Q24 44 35 28" fill="none" stroke-width="3.3" stroke="#60320d"/>
    <g stroke="none" fill="#ed8a40"><ellipse cx="11" cy="26" rx="3" ry="2"/><ellipse cx="37" cy="26" rx="3" ry="2"/></g>`
};
export function icon(name){
  const pretty=art[name];
  return `<svg aria-hidden="true" viewBox="0 0 ${pretty?'48 48':'24 24'}" fill="none" stroke="${pretty?'#582d17':'currentColor'}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${pretty?1.45:1.95}">${pretty||`<path d="${line[name]}" fill="${['star','moon','arrow'].includes(name)?'currentColor':'none'}"/>`}</svg>`;
}
export function decorate(){
  const tones={honey:['#fff3aa','#ffd366','#f8a32e','#bc5e16'],cedar:['#ffe9ad','#e7a559','#d0853b','#a8501e'],
    leather:['#faad69','#b9612c','#793a20','#492c21'],ivory:['#ffeed2','#edc78b','#e4ae69','#aa6331']};
  document.getElementById('tones').innerHTML=Object.entries(tones).map(([key,colors])=>
    `<linearGradient id="${key}" x2="0%" y2="100%">${colors.map((c,i)=>`<stop offset="${i/3}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('');
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
}
