/** The same four modules as the navigation mark, drawn on an isometric grid. */
export function Artwork() {
  return <svg className="lab-art" viewBox="75 0 330 238" fill="none" aria-hidden="true">
    <defs>
      <pattern id="iso" width="56" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 0 56 28M0 28 56 0" stroke="currentColor" strokeOpacity=".12" strokeWidth=".8" />
      </pattern>
      <radialGradient id="fade"><stop offset=".34" stopColor="white" /><stop offset="1" /></radialGradient>
      <mask id="fader"><ellipse cx="235" cy="120" rx="260" ry="162" fill="url(#fade)" /></mask>
      <linearGradient id="graphite" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#51545d"/><stop offset="1" stopColor="#1e2026"/>
      </linearGradient>
      <linearGradient id="porcelain" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="white"/><stop offset="1" stopColor="#f0f1f2"/>
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2=".2" y2="1">
        <stop stopColor="#fff" stopOpacity=".38"/><stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>
      <filter id="tile-shadow" x="-50%" y="-50%" width="210%" height="240%">
        <feDropShadow dx="0" dy="8" stdDeviation="5" floodColor="#282424" floodOpacity=".14" />
      </filter>
      <path id="face" d="M-48 -4Q-56 0 -48 4L-8 24Q0 28 8 24L48 4Q56 0 48 -4L8 -24Q0 -28 -8 -24Z" />
      <path id="edge" d="M-52 0v13q0 2 4 4l40 20q8 4 16 0l40-20q4-2 4-4V0Z" />
      <g id="block">
        <use href="#edge" fill="currentColor" />
        <path d="M0 24v15q4 0 8-2l40-20q4-2 4-4V0Z" fill="#151624" opacity=".13" />
        <use href="#face" fill="var(--tile)" />
        <use href="#face" fill="url(#glass)" stroke="#fff" strokeOpacity=".62" strokeWidth=".85" />
      </g>
      <g id="plus" stroke="#777b82" strokeWidth="1.1"><path d="M-4 0h8M0 -4v8"/></g>
    </defs>
    <rect width="470" height="238" fill="url(#iso)" mask="url(#fader)" />
    <g stroke="#89909b" strokeDasharray="3 4" opacity=".6">
      <path d="m44 154 336-168M100 210 436 42M44 70l336 168M128 28l280 140" />
      <path d="M238 18V202m-112-84v30m224-30v30" />
    </g>
    <g opacity=".85"><use href="#plus" x="100" y="126"/><use href="#plus" x="128" y="28"/>
      <use href="#plus" x="352" y="210"/><use href="#plus" x="380" y="70"/></g>
    <g transform="translate(238 147)" filter="url(#tile-shadow)">
      <path d="M-119 0v8q0 5 7 8L-12 66q12 6 24 0l100-50q7-3 7-8V0" fill="#191b20" />
      <path d="M-112 -7q-14 7 0 14l100 50q12 6 24 0L112 7q14-7 0-14L12-57q-12-6-24 0Z" fill="url(#graphite)" stroke="#464951" />
      <path d="M-114 6-12 57q12 6 24 0L113 7" stroke="white" strokeOpacity=".45"/>
    </g>
    <g transform="translate(238 125)" filter="url(#tile-shadow)">
      <path d="M-119 0v7q0 4 7 7L-12 64q12 6 24 0l100-50q7-3 7-7V0" fill="var(--lab-secondary)" />
      <path d="M-112 -7q-14 7 0 14l100 50q12 6 24 0L112 7q14-7 0-14L12-57q-12-6-24 0Z" fill="url(#porcelain)" stroke="var(--lab-secondary)" strokeWidth=".6"/>
      <path d="m-103 0 103-51L103 0 0 52Z" stroke="#b9bec8" strokeDasharray="3 3"/>
    </g>
    <g filter="url(#tile-shadow)" className="lab-blocks">
      <use href="#block" x="238" y="61" />
      <use href="#block" x="181" y="90" style={{ "--tile": "var(--lab-secondary)", color: "var(--lab-secondary)" } as React.CSSProperties} />
      <use href="#block" x="238" y="119" />
    </g>
    <path d="M244 61v28m103-28v28M295 87v29" stroke="var(--art-edge)" strokeDasharray="3 3"/>
    <g filter="url(#tile-shadow)" className="lab-highlight"><use href="#block" x="295" y="51" /></g>
    <g transform="translate(295 51) matrix(1 .5 -1 .5 0 0)" fill="var(--lab-on-accent)">
      <rect x="-10" y="-10" width="8.5" height="8.5" rx="2.2" />
      <rect x="-10" y="1.5" width="8.5" height="8.5" rx="2.2" />
      <rect x="1.5" y="1.5" width="8.5" height="8.5" rx="2.2" />
      <rect fill="var(--lab-secondary)" x="2" y="-11.5" width="8.5" height="8.5" rx="2.2" transform="rotate(13 6 -7)"/>
    </g>
  </svg>;
}

/** A project brief and its runnable preview, drawn at the same angle as the kit. */
export function SkillArtwork() {
  return <svg className="lab-art" viewBox="0 0 330 238" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="sheet-edge" x1="0" x2="1">
        <stop stopColor="#c6cbd0"/><stop offset=".46" stopColor="#f0f2f6"/><stop offset="1" stopColor="#aeb6c4"/>
      </linearGradient>
      <linearGradient id="s-paper" x1="0" y1="0" x2=".8" y2=".9">
        <stop stopColor="white"/><stop offset="1" stopColor="#e4e9ed"/>
      </linearGradient>
      <filter id="paper-shadow" x="-50%" y="-80%" width="200%" height="270%">
        <feDropShadow dx="0" dy="12" stdDeviation="7" floodColor="#000" floodOpacity=".28"/>
      </filter>
      <path id="sheet" d="M46 113q-8-5 0-10l133-68q8-4 16 0l88 45q8 5 0 10l-133 68q-8 4-16 0Z"/>
      <path id="sheet-side" d="M42 108v8q0 3 4 5l88 45q8 4 16 0l133-68q4-2 4-5v-8l-145 72Z"/>
    </defs>
    <g stroke="#fff" strokeOpacity=".14" strokeDasharray="4 5">
      <path d="M5 93 267 227M0 144 260 12M57 220 330 81M93 13l237 121M38 189 326 42"/>
    </g>
    <g stroke="#fff" opacity=".46">
      <path d="M77 43h10m-5-5v10m199 136h10m-5-5v10M15 165h8m-4-4v8"/>
    </g>
    <g transform="translate(0 39)" filter="url(#paper-shadow)">
      <use href="#sheet-side" fill="var(--art-edge)" />
      <use href="#sheet" fill="var(--lab-accent)" stroke="#ffffff85" />
    </g>
    <g transform="translate(0 22)" filter="url(#paper-shadow)">
      <use href="#sheet-side" fill="#697384"/>
      <use href="#sheet" fill="#aab1bb" stroke="#c8cbd0"/>
    </g>
    <g filter="url(#paper-shadow)">
      <use href="#sheet-side" fill="url(#sheet-edge)"/>
      <use href="#sheet" fill="url(#s-paper)" stroke="white" strokeWidth="1.5"/>
      <g transform="matrix(1 .51 -1 .51 187 39)">
        <path d="M13 16h44" stroke="#2a3038" strokeWidth="10" strokeLinecap="round"/>
        <path d="M12 31h72M12 115h43" stroke="#cbd0d9" strokeWidth="5" strokeLinecap="round"/>
        {[47, 70, 93].map((y, i) => <g key={y} transform={"translate(8 "+ y + ")"}>
          <rect width="15" height="15" rx="4" fill={i === 2 ? "#d3d9e0" : "var(--lab-accent)"}/>
          {i < 2 && <path d="m4 7 2.5 3 5-6" stroke="var(--lab-on-accent)" strokeLinecap="round" strokeWidth="2.5" />}
          <rect x="22" y="4" width={i === 1 ? 38 : 50} height="6" rx="3" fill="#9aa5b2"/>
        </g>)}
      </g>
    </g>
    <g transform="translate(233 119) rotate(-12)" filter="url(#paper-shadow)">
      <rect x="-34" y="-34" width="68" height="68" rx="18" fill="var(--art-edge)" transform="translate(-3 6)"/>
      <rect x="-34" y="-34" width="68" height="68" rx="18" fill="var(--lab-accent)" stroke="#ffffff80"/>
      <path d="M-8-14q-5-3-5 3v22q0 6 5 3L12 3q6-3 0-6Z" fill="var(--lab-on-accent)"/>
    </g>
  </svg>;
}

export function CollaborationArt() {
  return <svg viewBox="0 0 360 220" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="ag-light" x2=".2" y2="1">
        <stop stopColor="white"/><stop offset="1" stopColor="#e2e7fd"/>
      </linearGradient>
      <linearGradient id="ag-violet" x2=".15" y2="1">
        <stop stopColor="#7575f9"/><stop offset="1" stopColor="#4949b5"/>
      </linearGradient>
      <filter id="ag-depth" x="-40%" y="-50%" width="180%" height="220%">
        <feDropShadow dy="10" stdDeviation="8" floodColor="#384170" floodOpacity=".19"/>
      </filter>
      <path id="ag-tile" d="M-72 6Q-84 0-72-6L-12-37Q0-43 12-37L72-6Q84 0 72 6L12 37Q0 43-12 37Z"/>
      <path id="ag-side" d="M-78 0v12q0 4 6 7l60 31q12 6 24 0l60-31q6-3 6-7V0Z"/>
    </defs>
    <g stroke="#72799e" opacity=".32" strokeDasharray="4 5">
      <path d="M4 115 225 5M26 208 354 44M1 43l333 165M145 5l211 106"/>
    </g>
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M85 108v19q0 6 8 10l83 41q10 5 20 0l65-32v-29M262 103V80q0-5-6-8l-79-39q-10-5-20 0L91 66v31" stroke="#7986c9" strokeWidth="2.5"/>
      <circle cx="130" cy="155" r="5" fill="#716ad7" stroke="#eeefff" strokeWidth="2"/>
      <circle cx="218" cy="53" r="5" fill="#716ad7" stroke="#eeefff" strokeWidth="2"/>
      <g transform="translate(101 84)" filter="url(#ag-depth)">
        <use href="#ag-side" fill="#b0bce5"/><use href="#ag-tile" fill="url(#ag-light)" stroke="white"/>
        <path d="M-32 3C-12 0-5-4 0-22C5-4 14 0 32 3C14 5 5 8 0 23C-5 8-12 5-32 3Z" fill="#685edc"/>
        <path d="m24-17 2 5 8 2-8 2-2 5-3-5-7-2 7-2Z" fill="#978af8"/>
      </g>
      <g transform="translate(254 118)" filter="url(#ag-depth)">
        <use href="#ag-side" fill="#35338c"/><use href="#ag-tile" fill="url(#ag-violet)" stroke="#9391ff"/>
        <path d="m-10-16 25 1 2 12m-30 3 18 9" stroke="#fff" strokeWidth="6" transform="rotate(26) translate(-2 0)"/>
      </g>
    </g>
  </svg>;
}

export function DesignArtwork() {
  return <svg viewBox="0 0 350 226" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="design-page" x1="0" y1="0" x2=".8" y2="1">
        <stop stopColor="#fff"/><stop offset="1" stopColor="#eff9f7"/>
      </linearGradient>
      <filter id="design-shadow" x="-40%" y="-50%" width="180%" height="210%">
        <feDropShadow dy="10" stdDeviation="9" floodColor="#175447" floodOpacity=".18"/>
      </filter>
    </defs>
    <g stroke="#356959" strokeOpacity=".25" strokeDasharray="4 5">
      <path d="M10 96 185 6M24 196 334 38M5 29l333 172M174 10l168 86"/>
    </g>
    <g transform="matrix(.94 -.35 .56 .56 31 100)" filter="url(#design-shadow)">
      <rect y="10" width="214" height="152" rx="13" fill="#71b7a7"/>
      <rect width="214" height="152" rx="13" fill="url(#design-page)" stroke="white" strokeWidth="2"/>
      <g fill="#9ac9bb">
        <rect x="14" y="14" width="55" height="9" rx="4"/>
        <rect x="156" y="14" width="14" height="9" rx="4"/>
        <rect x="177" y="14" width="22" height="9" rx="4"/>
      </g>
      <rect x="13" y="39" width="56" height="100" rx="6" fill="#d7ede6"/>
      <rect x="21" y="50" width="40" height="9" rx="4" fill="#2b9580"/>
      <path d="M25 70H49M25 83H52M25 96H43" stroke="#97bcb2" strokeWidth="5" strokeLinecap="round"/>
      <rect x="82" y="39" width="118" height="61" rx="6" fill="#bce3d8"/>
      <path d="M85 91 117 60l23 20 21-14 35 26" fill="#37a58a"/>
      <circle cx="180" cy="55" r="8" fill="#fff4bc"/>
      <g stroke="#117967" strokeWidth="2.4" fill="white">
        <rect x="82" y="39" width="118" height="61" fill="none"/>
        <rect x="78" y="35" width="8" height="8"/><rect x="196" y="35" width="8" height="8"/>
        <rect x="78" y="96" width="8" height="8"/><rect x="196" y="96" width="8" height="8"/>
      </g>
      <path d="M85 113h70M85 127h48" stroke="#8daea5" strokeWidth="6" strokeLinecap="round"/>
    </g>
    <g filter="url(#design-shadow)" stroke="#fff" strokeLinejoin="round" strokeWidth="4">
      <path d="m219 114 67 26-26 11 17 25-14 8-16-25-15 19Z" fill="#106856"/>
    </g>
  </svg>;
}
