'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import styles from '../app/home.module.css';
import story from './rent-story.module.css';

const steps = [
  ['Add your lease', 'Upload your contract and check the address and dates against the document.'],
  ['Check the rent', 'Choose the rent month and due date. Confirm the amount and your landlord’s bank details.'],
  ['Send for review', 'Read the summary, confirm the details and submit. Your application gets its own reference number.'],
  ['Follow your application', 'Open your dashboard for the review result or a request for changes. You can start next month’s application from here.'],
];

// Each pose is in the same drawing space, so both objects travel continuously between steps.
const poses = [
  {key: [148, 60, -13, 1.08], paper: [369, 193, 10, .96]},
  {key: [96, 56, 9, .78], paper: [308, 191, -5, 1.13]},
  {key: [105, 99, -17, .70], paper: [312, 185, 3, 1.13]},
  {key: [125, 130, -28, .62], paper: [314, 185, -3, 1.13]},
  {key: [124, 110, -10, .66], paper: [313, 188, 2, 1.12]},
];

function poseTransform(a: number[], b = a, fraction = 0) {
  const [x, y, degrees, scale] = a.map((value, i) => value + (b[i] - value) * fraction);
  return `translate(${x} ${y}) rotate(${degrees}) scale(${scale})`;
}

function KeyRing() {
  return <g stroke="#392839" strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round">
    <g transform="rotate(27 -10 62)">
      <path d="M-36 44 Q-12 27 6 52 L9 79 Q8 95 -4 99 L-4 171 -11 181 -23 179 -23 168 -32 165 -30 150 -23 149 -23 99 Q-39 94 -40 74Z" fill="#b9a8c0" transform="translate(4 4)"/>
      <path d="M-36 44 Q-12 27 6 52 L9 79 Q8 95 -4 99 L-4 171 -11 181 -23 179 -23 168 -32 165 -30 150 -23 149 -23 99 Q-39 94 -40 74Z" fill="#edcd79"/>
      <ellipse cx="-15" cy="60" rx="10" ry="8" fill="#a58aa9"/><path d="M-12 104v58M-32 77q6 12 18 12" fill="none" strokeWidth="2"/>
    </g>
    <g transform="rotate(-10 22 69)">
      <path d="M24 48Q33 46 42 57L97 133Q105 145 96 159L50 233Q40 247 29 239L-30 163Q-39 151 -32 138L12 61Q18 49 24 48Z" fill="#432349" transform="translate(5 6)"/>
      <path d="M24 48Q33 46 42 57L97 133Q105 145 96 159L50 233Q40 247 29 239L-30 163Q-39 151 -32 138L12 61Q18 49 24 48Z" fill="#7945a4"/>
      <path d="M25 64Q29 59 34 66L86 138Q91 145 86 152L43 222Q40 228 35 222L-20 156Q-25 149 -21 142Z" fill="none" stroke="#e3c6f4" strokeWidth="1.8"/>
      <circle cx="26" cy="72" r="7" fill="#edcd79"/><circle cx="26" cy="72" r="3" fill="#392839" stroke="none"/>
      <g fill="#fff3df" stroke="none" textAnchor="middle" transform="rotate(-4 34 153)"><text x="34" y="132" fontSize="17" fontWeight="800" letterSpacing="2">SEOUL</text><text x="33" y="181" fontSize="53" fontFamily="Georgia,serif" fontStyle="italic">01</text></g>
    </g>
    <path d="M-17 58C-49 34 -31 2 -4 1C31 -2 54 27 42 51Q37 64 26 70" fill="none" strokeWidth="9"/>
    <path d="M-17 58C-49 34 -31 2 -4 1C31 -2 54 27 42 51Q37 64 26 70" fill="none" stroke="#f3dec0" strokeWidth="4.3"/>
    <path d="M-31 27Q-27 9 -9 7" fill="none" stroke="white" strokeWidth="2"/>
  </g>;
}

const sheets = [
  {title:'Rent note', amount:'₩750,000', sub:'MONTHLY RENT', foot:'EXAMPLE'},
  {title:'Lease', amount:'01 — 12', sub:'CONTRACT PERIOD', foot:'ATTACHED'},
  {title:'Rent details', amount:'₩750,000', sub:'MONTHLY RENT', foot:'CHECK DETAILS'},
  {title:'Application', amount:'REF. 001', sub:'SUBMITTED FOR REVIEW', foot:'RECEIVED'},
  {title:'My dashboard', amount:'In review', sub:'APPLICATION STATUS', foot:'TRACK STATUS'},
];

function Paper({index}: {index: number}) {
  const sheet = sheets[index];
  return <g fill="#392839" fontFamily="Arial,sans-serif">
    <text x="-86" y="-91" fontFamily="Georgia,serif" fontStyle="italic" fontSize={index === 4 ? 27 : 31}>{sheet.title}</text>
    <path d="M-85 -71L85 -73" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 4"/>
    <text x="-85" y="-42" fontSize="10" fontWeight="bold" letterSpacing="1.2">{sheet.sub}</text>
    <text x="-87" y="-5" fontSize="32" fontWeight="bold" letterSpacing="-1.6">{sheet.amount}</text>
    {index === 1 ? <g stroke="#85617e" strokeWidth="2.4" fill="none"><path d="M-85 18h119m-119 12H6m-91 14h137m-137 33q13 -24 18 -3t20 -2q3 12 24 2"/><path d="m48 64 20 -21 10 7 -21 22 -11 4Z" fill="#d1de92"/></g>
      : index === 2 ? <g><text x="-84" y="28" fontSize="13">Landlord account</text><text x="-84" y="54" fontSize="19" fontWeight="bold">•••• 0000</text><path d="M-84 75H67" stroke="#ac9ba8" strokeWidth="2"/></g>
      : index >= 3 ? <g stroke="#603b68" fill="none" strokeWidth="2.5"><path d="M-74 24v42"/><circle cx="-74" cy="26" r="7" fill="#d1de92"/><circle cx="-74" cy="61" r="7" fill={index===4?'#d1de92':'#fff7e5'}/><path d="M-54 26h87m-87 35h65"/></g>
      : <g stroke="#392839"><path d="M-84 20H78m-162 15H53" stroke="#b9a8ab"/>{[3,2,5,2,4,1,3,5,2,3,1,4,2,5,2,1,3,2,4,3,1,5].map((w,i)=><path key={i} d={`M${-82+i*6} 52v22`} strokeWidth={w}/>)}</g>}
    <g transform="rotate(-4 45 101)"><rect x="-22" y="88" width="111" height="25" rx="3" fill="#e4ecaa" stroke="#5a6743" strokeWidth="1.5"/><text x="33" y="105" fill="#39442d" textAnchor="middle" fontSize="10" fontWeight="bold" letterSpacing="1">{sheet.foot}</text></g>
  </g>;
}

// Small printed objects sit on the edge of the sheet as it changes hands.
function ToolDrawing({step}: {step: number}) {
  if (step === 1) return <g transform="rotate(17)"><path d="M-9 18v-40q0 -14 11 -14t11 14v42q0 19 -17 19t-17 -19v-38" fill="none" stroke="#36293e" strokeWidth="7"/><path d="M-9 18v-40q0 -14 11 -14t11 14v42q0 19 -17 19t-17 -19v-38" fill="none" stroke="#c2d5c3" strokeWidth="3"/></g>;
  if (step === 2) return <g transform="rotate(32)"><path d="M-7 -55q7 -4 14 0v76l-7 18 -7 -18Z" fill="#e8bf68"/><path d="M-7 -44H7v8H-7Z" fill="#b4c8c3"/><path d="M-7 -55q7 -5 14 0v12H-7Z" fill="#d7979c"/><path d="m-7 21 7 18 7 -18Z" fill="#f9e4b9"/><path d="m-2 33 2 6 2 -6M1 -33v49" fill="none"/></g>;
  if (step === 3) return <g transform="rotate(12)"><path d="M-9 5v-13c-16 -16 -13 -36 9 -36s24 20 9 36V5Z" fill="#885099"/><path d="M-30 6q30 -9 60 0v13h-60Z" fill="#cba274"/><path d="M-34 20h68v9h-68Z" fill="#614460"/><path d="M-11 -27q0 -8 9 -8" fill="none" stroke="#d6acce"/></g>;
  return <g transform="rotate(8)"><rect x="-31" y="-30" width="63" height="62" rx="5" fill="#ffefcb"/><path d="M-31 -15h63v-10q0 -6 -7 -6h-49q-7 0 -7 6Z" fill="#b79ac6"/><path d="M-16 -36v12m32 -12v12m-27 27 8 9L15 -5" fill="none" strokeWidth="4"/></g>;
}

export default function RentStory() {
  const storyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = storyRef.current;
    if (!root) return;
    const key = root.querySelector<SVGGElement>('[data-key]');
    const paper = root.querySelector<SVGGElement>('[data-paper]');
    if (!key || !paper) return;
    const faces = Array.from(root.querySelectorAll<SVGGElement>('[data-sheet]'));
    const tools = Array.from(root.querySelectorAll<SVGGElement>('[data-tool]'));
    const rows = Array.from(root.querySelectorAll<HTMLLIElement>('li'));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width:760px)');
    let frame = 0;
    let visible = true;
    function paint() {
      frame = 0;
      if (!visible || !root || !key || !paper) return;
      const focusLine = window.innerHeight * (mobile.matches ? .69 : .55);
      const first = root.getBoundingClientRect().top - 72;
      const stops = [first, ...rows.map(row => {
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2 - focusLine;
      })];
      let segment = 0;
      while (segment < stops.length - 2 && stops[segment + 1] <= 0) segment++;
      const progress = Math.max(0, Math.min(1, -stops[segment] / Math.max(1, stops[segment + 1] - stops[segment])));
      const eased = progress * progress * (3 - 2 * progress);
      const selected = segment + (progress >= .5 ? 1 : 0);
      key.setAttribute('transform', reduce.matches ? poseTransform(poses[0].key) : poseTransform(poses[segment].key, poses[segment+1].key, eased));
      paper.setAttribute('transform', reduce.matches ? poseTransform(poses[0].paper) : poseTransform(poses[segment].paper, poses[segment+1].paper, eased));
      const blend = Math.max(0, Math.min(1, (progress - .41) / .18));
      faces.forEach((face,i) => {
        const opacity = reduce.matches ? Number(i === selected) : i === segment ? 1-blend : i === segment+1 ? blend : 0;
        face.setAttribute('opacity', String(opacity));
      });
      tools.forEach((tool,i) => {
        const weight = i+1 === segment ? 1-eased : i === segment ? eased : 0;
        const t = reduce.matches ? Number(i+1 === selected) : weight;
        tool.setAttribute('opacity', String(t));
        tool.setAttribute('transform', `translate(${90 + 17*(1-t)} ${18 - 31*(1-t)}) rotate(${14*(1-t)})`);
      });
      rows.forEach((row,i) => row.toggleAttribute('data-current', selected === i+1));
    }
    function schedule() { if (visible && !frame) frame = requestAnimationFrame(paint); }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }) : null;
    observer?.observe(root);
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(root);
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    reduce.addEventListener('change', schedule);
    schedule();
    return () => {
      observer?.disconnect(); resize?.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
      reduce.removeEventListener('change', schedule);
    };
  }, []);

  return <div className={story.sequence} ref={storyRef}>
    <section className={story.opener} id="home-content" aria-labelledby="home-title"><div className={styles.heroCopy}>
      <h1 id="home-title">Your rent,<br/><em>in Korea.</em></h1>
      <p>Try paying rent by card in Korea. Apply in English, check your lease and follow your monthly rent request from your dashboard.</p>
      <div className={styles.heroActions}><Link className={styles.primary} href="/dashboard">Start an application <ArrowRight size={18} aria-hidden="true"/></Link><a className={styles.textLink} href="#apply">Try the demo <ArrowDownRight size={18} aria-hidden="true"/></a></div>
    </div></section>
    <div className={story.rail} aria-hidden="true"><div className={story.sticky}>
      <svg className={story.drawing} viewBox="0 0 560 380" focusable="false">
        <defs><pattern id="rent-print-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#72478d"/></pattern></defs>
        <path d="M37 263Q4 174 101 112Q171 76 260 96Q355 120 440 85Q501 65 524 132Q555 214 479 283Q427 345 289 332Q190 325 117 315Q60 311 37 263Z" fill="#cbb2e2"/>
        <path d="M71 266q141 5 190 43t180 -8" fill="none" stroke="#93729e" strokeWidth="2" strokeDasharray="4 8"/>
        <ellipse cx="332" cy="320" rx="146" ry="20" fill="url(#rent-print-dots)" opacity=".56"/>
        <g data-paper="" transform={poseTransform(poses[0].paper)}>
          <path d="M-105 -133L103 -134L104 125l-10 8 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 6Z" fill="#714d80" transform="translate(5 6)"/>
          <path d="M-105 -133L103 -134L104 125l-10 8 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 7 -10 -7 -10 6Z" fill="#fff6e2" stroke="#392839" strokeWidth="2.8" strokeLinejoin="round"/>
          {sheets.map((s,i)=><g key={s.title} data-sheet="" opacity={i===0?1:0}><Paper index={i}/></g>)}
          <path d="m-33 -143 62 -3 -3 7 4 6 -4 6 2 5 -62 2 2 -6 -3 -5 3 -6Z" fill="#dbe9a2" stroke="#738150" strokeWidth="1.3"/>
          {steps.map(([name],i)=><g key={name} data-tool="" opacity="0" stroke="#392839" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"><ToolDrawing step={i+1}/></g>)}
        </g>
        <g data-key="" transform={poseTransform(poses[0].key)}><KeyRing/></g>
      </svg>
    </div></div>
    <section className={story.guide} id="how" aria-labelledby="how-title">
      <h2 id="how-title">From lease<br/>to <em>review.</em></h2>
      <ol>{steps.map(([title,description],i)=><li key={title}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
      <a className={styles.textLink} href="#apply">Try the steps yourself <ArrowDownRight size={17} aria-hidden="true"/></a>
    </section>
  </div>;
}
