import { useId } from "react";
import "./skill-covers.css";

type Paint = { paper: string; accent: string; edge: string };

function Migration({ paper, accent, edge }: Paint) {
  return <g transform="translate(-3 -10)">
    <g transform="translate(97 64)">
      {[66, 33, 0].map(offset => <g key={offset} transform={`translate(0 ${offset})`}>
        <path d="M-55 0V24a55 23 0 0 0 110 0V0Z" fill={edge} />
        <ellipse rx="55" ry="23" fill={paper} stroke="white" strokeWidth="1.5" />
        <circle cx="-38" cy="28" r="3.4" fill="#ed6441" />
        <circle cx="-26" cy="32" r="3.4" fill="#ee9d7f" />
      </g>)}
      <ellipse rx="33" ry="12" fill="#f5c3ae" />
      <ellipse rx="33" ry="11" cy="2" fill="#ffdbc8" />
    </g>
    <path d="M171 71q39-40 81-6m-19 4 20-3-4-19" stroke="#dd512e" strokeWidth="8" />
    <g transform="translate(247 116)">
      {[37, 18, 0].map(offset => <g key={offset} transform={`translate(0 ${offset})`}>
        <path d="M-77 0v9q0 4 7 8l58 29q12 6 24 0l58-29q7-4 7-8V0Z" fill="#b33c29" />
        <path d="M-70 6Q-84 0-70-6L-12-35Q0-41 12-35L70-6Q84 0 70 6L12 35Q0 41-12 35Z"
          fill={accent} stroke="#ffb99e" strokeWidth="1.5" />
      </g>)}
      <g transform="matrix(1 -.5 1 .5 -45 4)" stroke="white" strokeWidth="3">
        <rect width="53" height="37" rx="4" />
        <path d="M1 11H52M1 24H52M18 11V36M36 11V36" />
      </g>
    </g>
  </g>;
}

function Summary({ paper, accent, edge }: Paint) {
  return <g transform="translate(12 -2)">
    <g transform="matrix(.87 -.41 .7 .52 26 96)">
      <rect y="12" width="164" height="169" rx="12" fill={edge} />
      <rect width="164" height="169" rx="12" fill={paper} stroke="white" strokeWidth="2" />
      <path d="M22 24h62" stroke="#265ba6" strokeWidth="10" />
      <rect x="14" y="57" width="136" height="18" rx="5" fill="#b6dcff" />
      <rect x="14" y="112" width="109" height="18" rx="5" fill="#b6dcff" />
      <path d="M22 48h110M22 66h119M22 84h78M22 103h112M22 121h92M22 139h61" stroke="#799ac8" strokeWidth="5.5" />
    </g>
    <g transform="translate(157 112) rotate(-10)">
      <rect x="-3" y="7" width="137" height="87" rx="15" fill="#2155b9" />
      <rect width="137" height="87" rx="15" fill={accent} stroke="#b0e1ff" strokeWidth="1.5" />
      {[26, 44, 62].map((y, i) => <g key={y} transform={`translate(21 ${y})`}>
        <circle r="3.5" fill="#95efff" />
        <path d={i === 2 ? "M14 0h47" : "M14 0h79"} stroke="white" strokeWidth="6" />
      </g>)}
    </g>
    <path d="M255 20Q260 47 284 51Q260 55 255 82Q250 55 226 51Q250 47 255 20Z" fill={accent} />
    <path d="M294 55Q296 68 308 70Q296 72 294 85Q292 72 280 70Q292 68 294 55Z" fill="#65a8fc" />
  </g>;
}

function AppEngineering({ paper, accent, edge }: Paint) {
  return <g transform="translate(9 10) scale(.94)">
    <g transform="translate(167 72)">
      {[62, 31, 0].map(offset => <g key={offset} transform={`translate(0 ${offset})`}>
        <path d="M-111 0v18q0 4 8 8l83 42q10 5 20 0l103-52q8-4 8-8v-18Z" fill={edge} />
        <path d="M-103 6Q-119 0-103-7L0-59Q10-64 20-59L103-17Q119-10 103-3L0 49Q-10 54-20 49Z"
          fill={paper} stroke="#bde9f1" strokeWidth="1.6" />
        <path d="m-91 22 40 20" stroke="#407986" strokeWidth="5" />
        <circle cx="-31" cy="52" r="3.6" fill="#097465" />
      </g>)}
      <g transform="matrix(1 -.5 1 .5 -113 0)">
        <g fill="#167a88">
          {[13, 23, 33].map(x => <circle key={x} cx={x} cy="13" r="3.5" />)}
        </g>
        <path d="M47 13h62" stroke="#8ec8d4" strokeWidth="6" />
        <rect x="8" y="25" width="25" height="69" rx="5" fill="#8ec8d4" />
        <path d="M15 37h11m-11 11h11m-11 11h8" stroke="#237689" strokeWidth="4" />
        <rect x="40" y="25" width="75" height="69" rx="6" fill="#115263" />
        <path d="m61 47-11 12 11 12m33-24 11 12-11 12" stroke="white" strokeWidth="7" />
        <path d="m83 39-11 40" stroke="#54f4d7" strokeWidth="7" />
      </g>
    </g>
    <g transform="translate(256 137) rotate(11)">
      <circle cy="5" cx="3" r="42" fill="#066669" />
      <circle r="42" fill={accent} stroke="#97ffec" strokeWidth="1.5" />
      <path d="m-19 0 13 13 25-27" stroke="white" strokeWidth="9" />
    </g>
  </g>;
}

function Film({ accent, edge }: Paint) {
  return <g transform="matrix(1 -.11 .1 .83 72 87)">
    <rect y="8" x="-5" width="207" height="134" rx="14" fill={edge} />
    <rect width="207" height="134" rx="14" fill={accent} stroke="#fff4b0" strokeWidth="2" />
    {[0, -11].map(angle => <g key={angle} transform={`rotate(${angle} 12 2) translate(0 ${angle ? -22 : 0})`}>
      <rect x="-2" width="211" height="26" rx="5" fill="#29313c" />
      {[36, 79, 122, 165].map(x =>
        <path key={x} transform={`translate(${x})`} d={angle ? "M0 0h22L6 26H-16Z" : "M-16 0H6l16 26H0Z"} fill="#fffdf3" />)}
    </g>)}
    <path d="M-2-11q0-8 8-8h6q6 0 10 7l17 33q3 8-6 8H5q-7 0-7-8Z" fill="#465264" stroke="#626e7a" />
    <g fill="#cbd2d8"><circle cx="9" cy="-8" r="4"/><circle cx="10" cy="17" r="4"/><circle cx="25" cy="17" r="4"/></g>
    <circle cx="103" cy="85" r="35" fill="#b83621" />
    <circle cx="104" cy="81" r="35" fill="#ed4139" stroke="#ff7865" strokeWidth="1.5" />
    <path d="M96 64q-4-2-4 3v28q0 5 4 3l25-14q5-3 0-6Z" fill="white" />
  </g>;
}

const covers = {
  "databricks-sp-migration": { Scene: Migration, tint: "#ffede2", rim: "#df9478", light: "#ff8a59", dark: "#e7452e", guide: "#ad5a3e" },
  "ai-summary-toolkit": { Scene: Summary, tint: "#e1efff", rim: "#7dacec", light: "#599eff", dark: "#2e65e3", guide: "#4a7bba" },
  "rapid-app-engineering": { Scene: AppEngineering, tint: "#afdae4", rim: "#509aab", light: "#38dac6", dark: "#049183", guide: "#9ed1df" },
  "shell-promo": { Scene: Film, tint: "#fff7c1", rim: "#d9980c", light: "#ffe560", dark: "#ffc107", guide: "#a5772d" },
};

export function SkillCover({ id }: { id: keyof typeof covers }) {
  const uid = useId();
  const { Scene, tint, rim, light, dark, guide } = covers[id];
  return <svg viewBox="0 0 360 226" fill="none" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={uid + "-paper"} x2=".3" y2="1">
        <stop stopColor="white"/><stop offset="1" stopColor={tint}/>
      </linearGradient>
      <linearGradient id={uid + "-edge"}>
        <stop stopColor={rim}/><stop offset=".34" stopColor={tint}/><stop offset=".5" stopColor={rim}/><stop offset="1" stopColor={rim}/>
      </linearGradient>
      <linearGradient id={uid + "-accent"} x2=".3" y2="1">
        <stop stopColor={light}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <filter id={uid + "-shadow"} x="-40%" y="-50%" width="180%" height="210%">
        <feDropShadow dy="10" stdDeviation="9" floodColor="#24293e" floodOpacity=".19"/>
      </filter>
    </defs>
    <g stroke={guide} opacity=".26">
      <path d="M5 133 257 7M61 216 352 70M8 59l308 154M130 7l224 112" strokeDasharray="4 5"/>
      <path d="M48 48h10m-5-5v10m238 125h10m-5-5v10M34 173h8m-4-4v8" strokeWidth="1.5"/>
    </g>
    <g filter={`url(#${uid}-shadow)`}>
      <Scene paper={`url(#${uid}-paper)`} accent={`url(#${uid}-accent)`} edge={`url(#${uid}-edge)`} />
    </g>
  </svg>;
}
