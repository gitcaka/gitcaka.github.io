'use client';
import { useEffect, useRef, useState } from 'react';

const source = 1,
  destination = 5;
const axis = (step: number) => 56 + step * 24;
const ink = '#153654',
  light = '#fffde1',
  aqua = '#007f71';

type Phase = 'empty' | 'pick' | 'carry' | 'place' | 'done';

function Depot() {
  return (
    <>
      <defs>
        <linearGradient id="parcel-sky" x2="0" y2="1">
          <stop stopColor="#83cfee" />
          <stop offset=".7" stopColor="#daf5fb" />
          <stop offset="1" stopColor="#fff3d6" />
        </linearGradient>
        <linearGradient id="parcel-floor" x2="0" y2="1">
          <stop stopColor="#95bccb" />
          <stop offset=".13" stopColor="#bad6dc" />
          <stop offset="1" stopColor="#e7eee5" />
        </linearGradient>
        <linearGradient id="parcel-steel" x2=".13" y2="1">
          <stop stopColor="#f0fdff" />
          <stop offset=".54" stopColor="#b8d6e6" />
          <stop offset="1" stopColor="#6f94aa" />
        </linearGradient>
        <linearGradient id="parcel-blue" x2="0" y2="1">
          <stop stopColor="#62d8d6" />
          <stop offset=".46" stopColor="#1fa6b1" />
          <stop offset="1" stopColor="#147187" />
        </linearGradient>
        <linearGradient id="parcel-glass" x2=".35" y2="1">
          <stop stopColor="#bce6f6" />
          <stop offset=".57" stopColor="#5591ae" />
          <stop offset="1" stopColor="#2c526b" />
        </linearGradient>
        <linearGradient id="parcel-orange" x2=".35" y2="1">
          <stop stopColor="#fff1af" />
          <stop offset=".35" stopColor="#ffb447" />
          <stop offset=".8" stopColor="#ff802f" />
          <stop offset="1" stopColor="#d45317" />
        </linearGradient>
        <linearGradient id="parcel-cardboard" x2=".2" y2="1">
          <stop stopColor="#ffd48c" />
          <stop offset="1" stopColor="#ef9c46" />
        </linearGradient>
        <radialGradient id="parcel-hub" cx=".32" cy=".24" r=".8">
          <stop stopColor="#ffffff" />
          <stop offset=".55" stopColor="#d8eaf4" />
          <stop offset="1" stopColor="#7094ac" />
        </radialGradient>
        <pattern
          id="parcel-warning"
          patternUnits="userSpaceOnUse"
          width="10"
          height="6"
          patternTransform="skewX(-35)"
        >
          <rect width="10" height="6" fill="#31536b" />
          <rect width="5" height="6" fill="#ffbc5d" />
        </pattern>
      </defs>
      <rect width="256" height="78" fill="url(#parcel-sky)" />
      <circle cx="194" cy="34" r="11" fill="#fff7c9" />
      <path
        fill="#ffffff"
        opacity=".85"
        d="M10 42Q12 36 20 37C22 24 38 25 40 35Q49 33 54 42ZM136 34Q139 29 144 30C146 20 157 22 160 28Q166 26 172 34ZM202 40Q204 35 208 35C212 27 221 28 224 35Q231 34 234 40Z"
      />
      <path
        fill="#9bcbd8"
        d="M0 48Q42 41 56 54C88 68 135 33 160 48S213 49 256 42V77H0Z"
      />
      {[
        [0, 46, 14],
        [18, 55, 16],
        [36, 46, 10],
        [49, 38, 15],
        [68, 55, 9],
        [106, 52, 11],
        [130, 43, 16],
        [151, 49, 14],
        [215, 48, 8],
        [230, 37, 18],
        [250, 52, 10],
      ].map(([x, y, w]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect width={w} height="36" rx="1.6" fill="#8ab7ca" />
          <path d={`M0 1h${w * 0.58}v32H0z`} fill="#bcdce6" />
          <path
            d="M3 4v28"
            stroke="#f5fcff"
            strokeWidth="2.6"
            strokeDasharray="1.4 2.2"
          />
        </g>
      ))}
      <path fill="#70b9c6" d="M0 66H256V78H0Z" />
      <path
        d="M0 68H256M0 71H256"
        stroke="#f8f9cd"
        strokeDasharray="6 8 1 7 4 13"
      />
      <g fill="none" stroke="#cb7862" strokeLinecap="round" opacity=".82">
        <path d="M-7 48q47 30 95-5 45 31 97 0 48 26 76 1" />
        <path strokeWidth="2" d="M0 62H256M88 40V72M185 40V72" />
        {[
          5, 17, 34, 47, 60, 74, 82, 94, 100, 107, 115, 157, 166, 173, 180, 191,
          201, 212, 222, 233,
        ].map((x) => (
          <path
            key={x}
            d={`M${x} 62V${45 + Math.min(13, Math.min(Math.abs(88 - x), Math.abs(185 - x)) * 0.48)}`}
          />
        ))}
      </g>
      {[11, 126, 245].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill="#7193a5" d="M-3 12h7v64h-7z" />
          <path d="M-3 13h5v62h-5z" fill="url(#parcel-steel)" />
          <path
            d="M-16 14L0 29 16 14"
            stroke="#6490a7"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M-16 12L0 27 16 12"
            stroke="#dceef4"
            strokeWidth="3.5"
            fill="none"
          />
        </g>
      ))}
      <rect y="73" width="256" height="39" fill="url(#parcel-floor)" />
      <path d="M0 71H256" stroke="#7398ad" strokeWidth="4" />
      <path
        d="M0 70H256M0 81H256M0 98H256M120 73l-3 40M61 73l-12 40M188 73l12 40M232 73l21 40"
        stroke="#ffffff"
        strokeOpacity=".7"
        strokeWidth=".8"
      />
      <path
        d="M0 109H256"
        stroke="#e3964c"
        strokeWidth="2.5"
        strokeDasharray="12 5"
      />
      <rect width="256" height="16" fill="#3c5a71" />
      <rect y="1" width="256" height="12" fill="url(#parcel-steel)" />
      <path stroke="#345972" d="M0 7H256" strokeWidth="4" />
      <path stroke="#9cbccc" d="M0 8H256" strokeDasharray="2 2" />
      <path stroke="#f0ffff" d="M0 12H256" />
      <g transform="translate(4 0)">
        <Box x={5} top={72} />
        <Box x={5} top={50} />
        <Box x={31} top={76} />
      </g>
      <ellipse cx="81" cy="100" rx="30" ry="3.2" fill="#537f94" opacity=".28" />
      <rect x="54" y="89" width="53" height="12" rx="5" fill="#3a6279" />
      <rect
        x="54"
        y="89"
        width="53"
        height="9"
        rx="4"
        fill="#153654"
        stroke="#e1f3f6"
      />
      {Array.from({ length: 7 }, (_, i) => (
        <circle
          key={i}
          cx={60 + i * 6.8}
          cy="93.5"
          r="2.8"
          fill="url(#parcel-hub)"
        />
      ))}
      <ellipse
        cx="191"
        cy="103"
        rx="52"
        ry="3.5"
        fill="#537f94"
        opacity=".35"
      />
      <path
        fill="url(#parcel-blue)"
        stroke="#136781"
        strokeWidth=".7"
        d="M143 91Q143 89 145 89H198V73Q198 69 202 69H220Q225 69 228 74L235 86Q239 88 239 92V95Q239 98 235 98H147Q143 98 143 95Z"
      />
      <path
        d="M146 90H198M202 70H220Q224 70 226 73"
        stroke="#bcfaff"
        strokeWidth="1.4"
        fill="none"
      />
      <rect
        x="200"
        y="66"
        width="8"
        height="3.5"
        rx="1.7"
        fill="url(#parcel-orange)"
      />
      <path
        d="M204 75Q204 73 206 73H220Q223 73 224 75L230 85H206Q204 85 204 83Z"
        fill="url(#parcel-glass)"
        stroke="#1b5871"
      />
      <path d="M206 76V75H216L206 81Z" fill="#d3f4ff" opacity=".8" />
      <path stroke="#11637a" d="M220 73V85M201 73V94" />
      <path
        stroke="#e2fbfd"
        d="M205 88h4"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="234" y="89" width="5" height="4" rx="1.5" fill="#ffffbf" />
      <rect x="144" y="91" width="4" height="3" rx="1" fill="#ff764c" />
      <rect
        x="169"
        y="92"
        width="21"
        height="3"
        rx="1"
        fill="url(#parcel-warning)"
      />
      {[158, 220].map((x) => (
        <g key={x} transform={`translate(${x} 97)`}>
          <circle r="7" fill={ink} />
          <circle r="4.5" fill="url(#parcel-hub)" />
          <circle r="2" fill="#4c728c" />
        </g>
      ))}
    </>
  );
}

function Arm({ tip }: { tip: number }) {
  // The trolley carries the shoulder at (-48,16) relative to the tool axis.
  // Intersect two circles of radius 37 to keep both links rigid at every height.
  const rise = tip - 8 - 16;
  const offset = Math.sqrt(37 ** 2 / (48 ** 2 + rise ** 2) - 0.25);
  const elbow = [-24 - rise * offset, 16 + rise / 2 + 48 * offset];
  const joints = [[-48, 16], elbow, [0, tip - 8]];
  return (
    <>
      <rect x="-56" y="1" width="23" height="14" rx="4" fill="#27536a" />
      <rect
        x="-55"
        y="1.5"
        width="21"
        height="10.5"
        rx="3"
        fill="url(#parcel-orange)"
      />
      <rect x="-43" y="4.5" width="8" height="4.5" rx="2" fill="#184b62" />
      <circle cx="-37.5" cy="6.7" r="1.5" fill="#90ffe0" />
      <g transform={`translate(0 ${tip})`}>
        <path d="M-5-8H5L9-1H-9Z" fill="url(#parcel-steel)" />
        <rect x="-10" y="-2" width="20" height="2.5" rx="1" fill="#123d59" />
        <path d="M-6-2H6" stroke="#44dddc" />
      </g>
      {joints.slice(1).map(([x, y], i) => {
        const [px, py] = joints[i];
        const angle = (Math.atan2(y - py, x - px) * 180) / Math.PI;
        return (
          <g
            key={i === 0 ? 'upper' : 'lower'}
            transform={`translate(${px} ${py}) rotate(${angle})`}
          >
            <rect
              y="-5.5"
              width="37"
              height="13"
              rx="6"
              fill="#244a64"
              opacity=".4"
            />
            <rect
              y="-6.5"
              width="37"
              height="13"
              rx="6"
              fill="url(#parcel-orange)"
              stroke="#c97423"
              strokeWidth=".6"
            />
            <rect x="10" y="-2" width="17" height="4" rx="2" fill="#cc6320" />
            <rect x="11" y="-1" width="15" height="3" rx="1.5" fill="#ffcc70" />
            <path d="M7-4.4H30" stroke="#fff1be" strokeLinecap="round" />
          </g>
        );
      })}
      {joints.map(([x, y], i) => (
        <g
          key={['root', 'elbow', 'wrist'][i]}
          transform={`translate(${x} ${y})`}
        >
          <circle r="8" cy="1" fill="#254663" />
          <circle
            r="8"
            fill="url(#parcel-hub)"
            stroke="#65859a"
            strokeWidth=".5"
          />
          <circle r="5.7" fill="url(#parcel-blue)" />
          <circle r="4.6" fill="#153654" />
          <circle r="2.3" fill="#61f6e2" />
          <circle cx="-.8" cy="-.9" r="1.1" fill="white" />
        </g>
      ))}
    </>
  );
}

function Box({ x, top }: { x: number; top: number }) {
  return (
    <g transform={`translate(${x} ${top})`}>
      <rect x="-14" width="28" height="22" rx="2.2" fill="#ca712e" />
      <rect
        x="-14"
        width="23"
        height="21.6"
        rx="2"
        fill="url(#parcel-cardboard)"
      />
      <path d="M-13.5 1Q-13 0-12 0H12Q13.5 0 14 1L9 3.5H-14Z" fill="#ffe5a6" />
      <path fill="#fff6cf" d="M-6 3.5L-1 0H5L0 3.5V10L-3 8.8L-6 10Z" />
      <path
        stroke="#bd6d2e"
        strokeWidth=".5"
        d="M-13 3.5H8L13.5 1"
        fill="none"
      />
      <rect x="-12" y="13" width="11" height="6" rx="1" fill="#fff6d9" />
      <path
        d="M-10 14v4M-8 14v4M-7 14v4M-5 14v4M-3 14v4"
        stroke="#88502e"
        strokeWidth=".7"
      />
      <path
        d="M2 15L4 13 6 15M4 13V18M2 18H6"
        stroke="#9b571d"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
}

export function ParcelTrial({ zh, onWin }: { zh: boolean; onWin: () => void }) {
  const [step, setStep] = useState(3);
  const [phase, setPhase] = useState<Phase>('empty');
  const [depth, setDepth] = useState(0);
  const [miss, setMiss] = useState(false);
  const frame = useRef(0);
  const busy = useRef(false);
  const won = useRef(false);
  const [attached, setAttached] = useState(false);
  const carrying = attached;
  const target =
    carrying || phase === 'done' || phase === 'place' ? destination : source;
  const aligned = target === step;
  const moving = phase === 'pick' || phase === 'place' || phase === 'done';
  const tip = 40 + Math.round(27 * depth);
  const boxTop = carrying ? tip : 67;
  const gap = target - step;
  const hint =
    phase === 'done'
      ? zh
        ? '投递成功！'
        : 'Delivered!'
      : moving
        ? zh
          ? '吸盘作业中…'
          : 'Gripper moving…'
        : aligned
          ? carrying
            ? zh
              ? '已对准车厢，放下包裹。'
              : 'Aligned! Drop the parcel.'
            : zh
              ? '已对准纸箱，吸取包裹。'
              : 'Aligned! Pick up the parcel.'
          : zh
            ? (miss ? '未对准，' : '') +
              '向' +
              (gap < 0 ? '左' : '右') +
              '移 ' +
              Math.abs(gap) +
              ' 格，对准' +
              (carrying ? '车厢。' : '纸箱。')
            : (miss ? 'Missed. ' : '') +
              'Move ' +
              Math.abs(gap) +
              (Math.abs(gap) === 1 ? ' step ' : ' steps ') +
              (gap < 0 ? 'left' : 'right') +
              ' to the ' +
              (carrying ? 'truck.' : 'box.');
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(dx: number) {
    if (busy.current) return;
    setMiss(false);
    setStep((s) => Math.min(6, Math.max(0, s + dx)));
  }
  function grab() {
    if (busy.current) return;
    if (!aligned) {
      setMiss(true);
      return;
    }
    busy.current = true;
    setMiss(false);
    setPhase(carrying ? 'place' : 'pick');
    const start = performance.now();
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches
      ? 160
      : 780;
    const animate = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const travel = Math.min(1, Math.min(progress, 1 - progress) / 0.42);
      setDepth(travel * travel * (3 - 2 * travel));
      if (progress >= 0.5) setAttached(!carrying);
      if (progress < 1) frame.current = requestAnimationFrame(animate);
      else if (carrying) {
        if (!won.current) {
          won.current = true;
          setPhase('done');
          onWin();
        }
      } else {
        busy.current = false;
        setPhase('carry');
      }
    };
    frame.current = requestAnimationFrame(animate);
  }
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const key = event.key.toLowerCase();
      if (!['arrowleft', 'arrowright', 'a', 'd', ' ', 'e'].includes(key))
        return;
      event.preventDefault();
      event.stopPropagation();
      if (key === 'arrowleft' || key === 'a') move(-1);
      else if (key === 'arrowright' || key === 'd') move(1);
      else if (!event.repeat) grab();
    }
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  });
  return (
    <div className="parcel-trial">
      <svg viewBox="0 0 256 112" aria-hidden="true" strokeLinejoin="round">
        <Depot />
        <g
          transform={'translate(' + axis(target) + ' 67)'}
          stroke={aligned ? aqua : '#ee5b0d'}
          strokeLinecap="round"
          strokeWidth="2"
          fill="none"
        >
          <path d="M-17 4v-7h7m20 0h7v7m0 12v7h-7m-20 0h-7v-7" />
          {!aligned && <path fill={light} stroke={ink} d="M-5-12h10L0-7z" />}
        </g>
        {!carrying && <Box x={axis(target)} top={67} />}
        <g
          className="parcel-axis"
          style={{ transform: 'translateX(' + axis(step) + 'px)' }}
        >
          <path
            d={'M0 ' + tip + ' V67'}
            stroke={aligned ? aqua : miss ? '#d04032' : ink}
            strokeLinecap="round"
            strokeWidth="2"
            strokeDasharray="1 3"
          />
          <Arm tip={tip} />
          {carrying && <Box x={0} top={boxTop} />}
        </g>
      </svg>
      <output className={miss ? 'parcel-miss' : ''}>{hint}</output>
      <div className="parcel-pad">
        <button
          type="button"
          aria-disabled={moving || step === 0}
          onClick={() => move(-1)}
        >
          ◀ {zh ? '左移' : 'Left'}
        </button>
        <button type="button" aria-disabled={moving} onClick={grab}>
          {carrying ? (zh ? '放下' : 'Drop') : zh ? '吸取' : 'Pick up'}
        </button>
        <button
          type="button"
          aria-disabled={moving || step === 6}
          onClick={() => move(1)}
        >
          {zh ? '右移' : 'Right'} ▶
        </button>
      </div>
      <small>
        {zh ? '方向键移动 · 空格操作' : 'Arrow keys to move · Space to grip'}
      </small>
    </div>
  );
}
