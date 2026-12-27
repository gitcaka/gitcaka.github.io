'use client';
import { useEffect, useRef, useState } from 'react';

const source = 1,
  destination = 5;
const axis = (step: number) => 56 + step * 24;
const ink = '#201636',
  amber = '#ffbd46',
  light = '#fff2ca',
  aqua = '#64f2de';

type Phase = 'empty' | 'pick' | 'carry' | 'place' | 'done';

function Depot() {
  return (
    <>
      <path fill="#281d4b" d="M0 0h256v112H0z" />
      <path fill="#634690" d="M0 16h256v63H0z" />
      <path fill="#b65f99" d="M0 40h256v35H0z" />
      <path fill="#ff9b75" d="M0 57h256v18H0z" />
      <path fill="#ffcb81" d="M0 65h256v10H0z" />
      <path
        fill="#efa0ae"
        d="M10 42h19v-2h5v-2h11v3h10v3H10zM150 52h35v-3h19v-2h17v4h20v3h-91zM170 30h16v-2h8v-3h10v2h5v4h14v2h-53z"
      />
      <path fill="#ffde8c" d="M208 50h3v-4h5v-2h9v2h5v4h3v13h-25z" />
      <path
        fill="#84527f"
        d="M0 49h13v6h6v3h8v4h31v-4h7v-7h8v6h11v5h9v-5h28v7h25v-4h30v-5h6v-5h7v7h15v-5h5v-8h3v7h4v6h19v-8h12V35h9v42H0z"
      />
      <path
        fill="#4a365f"
        d="M0 55h4v-8h12v18h15V52h3v-3h5v3h3v14h3v-6h9v8h25v-3h17v-9h6v-2h5v2h4v7h11v-5h11v10h9v-7h9v-9h12v9h3v7h13v-8h8v5h10v-4h4v-6h9v12h9v-7h12v-6h7v-6h15v-4h3v35H0z"
      />
      <path
        stroke="#ffb678"
        strokeDasharray="2 3"
        strokeWidth="2"
        d="M6 51h9M6 55h8M6 63h10M33 56h9M33 62h8M98 60h13M98 65h13M153 57h9M153 62h9M203 59h6M240 53h12M241 58h9M218 64h10"
      />
      <path fill={ink} d="M0 70h256v11H0zM0 10h256v7H0z" />
      {[11, 49, 126, 205, 243].map((x) => (
        <g key={x} transform={'translate(' + x + ' 0)'}>
          <path fill="#362952" d="M-3 16h6v55h-6zM-14 16h28L3 27h-6z" />
          <path fill="#181937" d="M-3 17h2v54h-2zM-11 17h22v2h-22z" />
          <path fill="#aa6592" d="M2 24h1v46H2z" />
        </g>
      ))}
      <path fill="#74557f" d="M0 72h256v3H0zM0 3h256v5H0z" />
      <path fill="#bd86a9" d="M0 3h256v1H0z" />
      <path fill="#180e33" d="M0 76h256v32H0z" />
      <path fill="#433457" d="M0 78h256v25H0z" />
      <path fill="#6d4a70" d="M0 82h256v2H0zM0 104h256v3H0z" />
      <path
        stroke="#e29777"
        strokeDasharray="7 4"
        strokeWidth="2"
        d="M0 106h256"
      />
      <path
        stroke={ink}
        strokeWidth="1"
        d="M12 78L-3 103M69 78l-10 25M124 78v25M167 78l9 25M233 78l12 25M0 95h256"
      />
      <path fill="#272044" d="M0 65h19v35H0zM20 88h20v12H20z" />
      <path fill="#a76a75" d="M0 67h17v10H0zM0 80h17v18H0zM22 90h16v8H22z" />
      <path fill="#ffd289" d="M0 67h7v6H0zM3 80h7v5H3zM26 90h6v4h-6z" />
      <path fill={ink} d="M55 89h51v12H55z" />
      <path fill="#977699" d="M57 91h47v6H57z" />
      <path
        stroke="#413258"
        strokeWidth="4"
        strokeDasharray="3 3"
        d="M59 94h43"
      />
      <path fill={ink} d="M143 88h55V72h25v3h4l8 11h4v12h-96z" />
      <path fill="#48caca" d="M146 91h55V75h21v3h3l7 11h4v7h-90z" />
      <path fill="#167b93" d="M146 94h90v2h-90z" />
      <path fill="#302544" d="M205 78h16v2h3l5 8h-24z" />
      <path fill="#96e8d7" d="M207 79h11v2h-4v2h-4v2h-3z" />
      <path fill="#fff4b8" d="M232 89h5v4h-5zM205 90h5v2h-5z" />
      <path fill="#fa8266" d="M201 69h8v3h-8zM145 91h5v3h-5z" />
      {[158, 220].map((x) => (
        <g key={x} transform={'translate(' + x + ' 97)'}>
          <path fill={ink} d="M-4-6h8v2h2v8H4v2h-8V4h-2v-8h2z" />
          <path fill="#9a87b5" d="M-3-3h6v6h-6z" />
          <path fill={light} d="M-1-1h2v2h-2z" />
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
  const links = 'M-48 16 L' + elbow.join(' ') + ' L0 ' + (tip - 8);
  return (
    <>
      <path fill={ink} d="M-56 1h22v12h-6v7h-16z" />
      <path fill={amber} d="M-55 3h19v6h-19z" />
      <path fill="#fff4af" d="M-55 3h19v2h-19z" />
      <path fill={aqua} d="M-41 6h3v2h-3z" />
      <path d={links} stroke={ink} strokeWidth="13" fill="none" />
      <path d={links} stroke="#e16935" strokeWidth="9" fill="none" />
      <path
        d={links}
        stroke={amber}
        transform="translate(0 -1)"
        strokeWidth="6"
        fill="none"
      />
      <path
        d={links}
        stroke="#ffec86"
        transform="translate(0 -3)"
        strokeWidth="1"
        fill="none"
      />
      {[[-48, 16], elbow, [0, tip - 8]].map(([x, y], i) => (
        <g
          key={['root', 'elbow', 'wrist'][i]}
          transform={'translate(' + x + ' ' + y + ')'}
        >
          <path fill={ink} d="M-5-8H5v3h3V5H5v3H-5V5h-3V-5h3z" />
          <path fill="#ff8b2a" d="M-4-6h8v2h2v8H4v2h-8V4h-2v-8h2z" />
          <path fill={amber} d="M-4-6h8v2h2v3H-6v-3h2z" />
          <path fill="#38214c" d="M-4-4h8v8h-8z" />
          <path fill={aqua} d="M-2-2h4v4h-4z" />
        </g>
      ))}
      <path
        transform={'translate(0 ' + tip + ')'}
        fill={ink}
        d="M-9 -3H9V0H-9z"
      />
    </>
  );
}

function Box({ x, top }: { x: number; top: number }) {
  return (
    <g transform={'translate(' + x + ' ' + top + ')'}>
      <path fill={ink} d="M-14 0h28v22h-28z" />
      <path fill="#ed894f" d="M-12 2h24v18h-24z" />
      <path fill="#ffc15d" d="M-12 2H6v18h-18z" />
      <path fill="#ffe7a6" d="M-12 2h24v2h-24z M-6 4H0v7h-6z" />
      <path fill="#ac4f3b" d="M-10 14h2v4h-2zM-7 14h4v4h-4zM-2 14h1v4h-1z" />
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
      <svg viewBox="0 0 256 112" aria-hidden="true" shapeRendering="crispEdges">
        <Depot />
        <g
          transform={'translate(' + axis(target) + ' 67)'}
          stroke={aligned ? aqua : '#ffe597'}
          strokeWidth="2"
          fill="none"
        >
          <path d="M-17 4v-7h7m20 0h7v7m0 12v7h-7m-20 0h-7v-7" />
          {!aligned && <path fill={light} stroke={ink} d="M-6-12h12L0-6z" />}
        </g>
        {!carrying && <Box x={axis(target)} top={67} />}
        <g
          className="parcel-axis"
          style={{ transform: 'translateX(' + axis(step) + 'px)' }}
        >
          <path
            d={'M0 ' + tip + ' V67'}
            stroke={aligned ? aqua : miss ? '#ff8179' : light}
            strokeWidth="2"
            strokeDasharray="3 2"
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
