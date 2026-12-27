import { useId } from 'react';

export type Heading = 'left' | 'right' | 'up' | 'down';

// The map and the journal can show the same figure at once. Keep the paint
// servers local to each SVG, including during server rendering and hydration.
function usePaint() {
  const instance = useId();
  const id = (name: string) => instance + '-' + name;
  return Object.assign((name: string) => 'url(#' + id(name) + ')', { id });
}

type Paint = ReturnType<typeof usePaint>;

function Finish({ paint, cat = false }: { paint: Paint; cat?: boolean }) {
  const { id } = paint;
  const light = (
    name: string,
    sheen: string,
    base: string,
    shade: string,
    edge: string,
    cx = '35%',
    cy = '25%',
    r = '80%',
  ) => (
    <radialGradient id={id(name)} cx={cx} cy={cy} r={r}>
      <stop stopColor={sheen} />
      <stop offset=".49" stopColor={base} />
      <stop offset=".89" stopColor={shade} />
      <stop offset="1" stopColor={edge} />
    </radialGradient>
  );
  return (
    <defs>
      <radialGradient id={id('floor')}>
        <stop stopColor="#412541" stopOpacity=".64" />
        <stop offset=".58" stopColor="#452940" stopOpacity=".38" />
        <stop offset="1" stopColor="#4e3135" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id('blush')}>
        <stop stopColor="#ff786d" />
        <stop offset="1" stopColor="#ff8272" stopOpacity="0" />
      </radialGradient>
      {light('ivory', '#fffff8', '#fff8e6', '#e8c5a7', '#b87659')}
      {light(
        'eyes',
        '#704634',
        '#3c2224',
        '#190f1e',
        '#130e16',
        '48%',
        '89%',
        '75%',
      )}
      {cat ? (
        <>
          {light('ginger', '#ffdc87', '#ffad41', '#ea621d', '#be411d')}
          {light('fur', '#ffcb65', '#ff8a27', '#d94e16', '#953018')}
          {light('shade', '#fdd8a1', '#e2b78d', '#bb7654', '#9b5530')}
          {light(
            'pink',
            '#ac3635',
            '#f36e52',
            '#ffb47e',
            '#ffd291',
            '51%',
            '31%',
          )}
          {light('gold', '#ffffdb', '#ffd331', '#f8960f', '#b84711')}
          {light('silk', '#ff8261', '#f94036', '#ae1228', '#781b26')}
        </>
      ) : (
        <>
          {light(
            'skin',
            '#ffedc0',
            '#ffce9c',
            '#f39062',
            '#c0442b',
            '41%',
            '42%',
            '62%',
          )}
          {light(
            'hair',
            '#625162',
            '#362c39',
            '#1b1523',
            '#130e16',
            '34%',
            '19%',
            '76%',
          )}
          {light('fleece', '#ffe997', '#ffbc39', '#f07213', '#b13713')}
          {light('hem', '#ffbb46', '#ff8512', '#de4a13', '#ad2811')}
          {light('denim', '#687596', '#384363', '#232641', '#151329')}
        </>
      )}
    </defs>
  );
}

function Eye({
  paint,
  x,
  y,
  scale = 1,
}: {
  paint: Paint;
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ' 1)'}>
      <g className="cq-eye">
        <ellipse cy=".7" rx="7.7" ry="9" fill="#fff8d8" />
        <ellipse cy="-.7" rx="7.6" ry="8.7" fill={paint('eyes')} />
        <ellipse cy="-1.4" rx="5.3" ry="6.1" fill="#120d18" />
        <circle cx="-2.7" cy="-4.3" r="2.5" fill="#fff" />
        <circle cx="3.5" cy="2.7" r="1" fill="#fff" />
        <path
          d="M-3 5Q0 7 2 5.7"
          fill="none"
          stroke="#f0ab72"
          strokeWidth="1.3"
          opacity=".6"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function Crown({ paint }: { paint: Paint }) {
  return (
    <g transform="translate(61 28) rotate(5)">
      <ellipse cy="1" rx="17" ry="4.5" fill="#b13e15" opacity=".5" />
      <path
        d="M-16 0L-21-17Q-20-20-18-18L-10-11Q-8-9-6-12L-1-22Q0-24 1-22L7-12Q8-9 11-11L18-18Q21-20 21-17L16 0Q0 5-16 0Z"
        fill={paint('gold')}
        stroke="#d66a0d"
        strokeWidth="1"
      />
      {[-20, 0, 20].map((x) => (
        <circle
          key={x}
          cx={x}
          cy={x ? -17 : -22}
          r="3.2"
          fill={paint('gold')}
        />
      ))}
      <path
        d="M-15-2Q0 2 15-2"
        stroke="#ffe280"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <circle r="5.3" cy="-6.5" fill="#fff7ac" />
      <circle r="3.9" cy="-6.5" fill={paint('silk')} />
      <circle r="1.15" cy="-8" cx="-1.2" fill="white" />
    </g>
  );
}

function Tail({ paint }: { paint: Paint }) {
  return (
    <g transform="translate(78 102)">
      <g className="cq-tail">
        <path
          d="M-2 10C28 13 49 0 41-28C38-44 15-42 20-24C26-8 16-5-2-7Z"
          fill={paint('ginger')}
        />
        <path
          d="M23-16Q31-13 42-19L42-13Q31-6 22-10ZM17-6Q23-2 27 6L21 8Q20 0 13-5"
          fill="#c74b11"
          opacity=".85"
        />
        <path d="M20-24C15-42 38-44 41-28Q33-21 20-24" fill={paint('ivory')} />
        <path
          d="M23-31Q24-35 28-35"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="2.8"
        />
      </g>
    </g>
  );
}

// Each leg pivots at the shoulder. Pairs across the diagonal move together.
function Leg({
  paint,
  x,
  alternate,
  far,
}: {
  paint: Paint;
  x: number;
  alternate: boolean;
  far: boolean;
}) {
  return (
    <g transform={'translate(' + x + ' ' + (far ? 86 : 89) + ')'}>
      <g className={'cq-leg' + (alternate ? ' cq-opposite' : '')}>
        <rect
          x="-8.5"
          y="0"
          width="17"
          height="25"
          rx="8.5"
          fill={far ? '#bb451c' : paint('fur')}
        />
        <path
          d="M-9 25C-9 15 10 15 10 25C10 31 5 31 0 31S-9 30-9 25"
          fill={paint(far ? 'shade' : 'ivory')}
        />
        {!far && (
          <path
            d="M-3 30V27M2 30V27"
            stroke="#c48869"
            strokeOpacity=".54"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
}

function Collar({
  paint,
  side,
  back,
}: {
  paint: Paint;
  side: boolean;
  back: boolean;
}) {
  return (
    <g transform={side ? 'translate(16 0)' : undefined}>
      <ellipse cx="61" cy="87" rx="24" ry="8" fill={paint('floor')} />
      <path d="M35 72H87L83 88C77 94 43 94 38 88Z" fill={paint('silk')} />
      <path
        d="M41 87Q57 92 80 87"
        stroke="#ff8567"
        strokeWidth="1.7"
        fill="none"
        strokeLinecap="round"
      />
      {!back && (
        <g transform={side ? 'translate(75 96)' : 'translate(61 96)'}>
          <ellipse cy="2" rx="8.5" ry="8" fill="#80230d" opacity=".4" />
          <circle r="8" fill={paint('gold')} />
          <circle r="2.1" cy="2.5" fill="#822717" />
          <path d="M0 3V7" stroke="#822717" strokeWidth="1.7" />
          <ellipse
            cx="-2.7"
            cy="-3.6"
            rx="2.4"
            ry="1.4"
            fill="#fffbe6"
            transform="rotate(-15 -2.7 -3.6)"
          />
        </g>
      )}
    </g>
  );
}

function Tabby({
  paint,
  side,
  back,
  hat,
}: {
  paint: Paint;
  side: boolean;
  back: boolean;
  hat: boolean;
}) {
  return (
    <g transform={side ? 'translate(21 0) scale(.92 1)' : undefined}>
      <g className="cq-kitten-head">
        <path
          d="M17 47C16 35 16 9 24 9Q31 8 49 26L80 26Q95 9 101 10C108 11 108 38 104 47Z"
          fill={paint('fur')}
        />
        {!back && (
          <>
            <path d="M22 43Q19 14 26 15Q33 17 42 31" fill={paint('pink')} />
            <path d="M86 30Q101 6 102 23Q103 34 100 44" fill={paint('pink')} />
          </>
        )}
        <path
          d="M16 57C18 34 34 21 60 21C88 21 105 36 106 58C109 79 85 87 61 87C35 87 12 79 16 57Z"
          fill={paint('ginger')}
        />
        <path
          d={
            side
              ? 'M70 22Q75 22 80 24C84 43 75 44 70 22M52 22Q56 21 60 21C70 41 62 42 52 22M85 27Q90 29 93 32C94 45 90 43 85 27'
              : 'M55 21Q60 21 66 21C66 44 54 44 55 21M38 26L46 23C52 42 45 43 38 26M75 23L83 26C76 43 69 42 75 23'
          }
          fill="#da5212"
          opacity=".83"
        />
        <path d="M17 51Q39 56 16 59M16 63Q39 62 18 70" fill="#d85311" />
        {!side && (
          <path d="M105 51Q83 56 106 59M106 63Q83 62 104 70" fill="#bc4416" />
        )}
        {!back && (
          <>
            <path
              d={
                side
                  ? 'M27 78C35 72 57 75 72 64C86 55 82 44 90 44C97 44 91 57 104 60C112 62 113 70 105 74C97 84 83 87 61 87Q39 87 27 78Z'
                  : 'M21 73C29 71 47 68 53 57C57 50 56 44 61 44C66 44 65 50 69 57C75 68 93 71 101 73Q90 87 61 87Q32 87 21 73Z'
              }
              fill={paint('ivory')}
            />
            <ellipse
              cx={side ? 47 : 33}
              cy="68"
              rx="12"
              ry="6"
              fill={paint('blush')}
            />
            {!side && (
              <ellipse cx="89" cy="68" rx="12" ry="6" fill={paint('blush')} />
            )}
            <Eye x={side ? 64 : 41} y={57} paint={paint} />
            <Eye
              x={side ? 98 : 81}
              y={57}
              paint={paint}
              scale={side ? 0.6 : 1}
            />
            <g
              transform={
                side ? 'translate(89 66) scale(.9 1)' : 'translate(61 66)'
              }
            >
              <path
                d="M-8 4Q-4 9 0 4Q4 9 8 4M0 4V1"
                fill="none"
                stroke="#61271d"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path d="M-4 0C-9-5 9-5 4 0Q0 6-4 0" fill="#7d3326" />
              <ellipse cy="-2" rx="2.4" ry=".9" fill="#f48874" />
            </g>
            <path
              d={
                side
                  ? 'M53 69L27 65M53 73L30 76M102 67L117 63M103 70L118 72'
                  : 'M34 69L10 65M34 73L12 77M88 69L112 65M88 73L110 77'
              }
              fill="none"
              stroke="#864125"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity=".8"
            />
          </>
        )}
        <path
          d="M27 41Q29 36 34 33M38 31L39 30.5"
          fill="none"
          stroke="#fff9cd"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity=".46"
        />
        {hat && <Crown paint={paint} />}
      </g>
    </g>
  );
}

export function Cat({
  facing = 'down',
  walking = false,
  hat = false,
}: {
  facing?: Heading;
  walking?: boolean;
  hat?: boolean;
}) {
  const paint = usePaint();
  const side = facing === 'left' || facing === 'right';
  const back = facing === 'up';
  return (
    <svg
      className={'visitor-cat' + (walking ? ' walking' : '')}
      viewBox="0 0 128 128"
      aria-hidden="true"
    >
      <Finish paint={paint} cat />
      <ellipse cx="64" cy="117" rx="58" ry="11" fill={paint('floor')} />
      <g
        transform={
          facing === 'left' ? 'translate(128 0) scale(-1 1)' : undefined
        }
        className={side ? 'cq-profile' : undefined}
      >
        <Leg paint={paint} x={side ? 50 : 39} alternate far />
        <Leg paint={paint} x={side ? 94 : 83} alternate={false} far />
        <g className="cq-kitten-body">
          {!back && (
            <g transform={side ? 'translate(128 0) scale(-1 1)' : undefined}>
              <Tail paint={paint} />
            </g>
          )}
          <ellipse
            cx={side ? 63 : 61}
            cy="91"
            rx={side ? 38 : 30}
            ry="22"
            fill={paint('fur')}
          />
          {!back && (
            <ellipse
              cx={side ? 83 : 61}
              cy="93"
              rx="19"
              ry="19"
              fill={paint('ivory')}
            />
          )}
          {side && (
            <path d="M33 78Q37 96 41 73L45 72Q46 95 52 70" fill="#c34b15" />
          )}
        </g>
        <Leg paint={paint} x={side ? 37 : 47} alternate={false} far={false} />
        <Leg paint={paint} x={side ? 76 : 75} alternate far={false} />
        <g className="cq-kitten-body">
          <Collar paint={paint} side={side} back={back} />
          <Tabby paint={paint} side={side} back={back} hat={hat} />
          {back && (
            <g transform="translate(-16 -7)">
              <Tail paint={paint} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

function HostFace({ paint }: { paint: Paint }) {
  return (
    <g className="cq-host-head">
      <path
        d="M12 69C-3 20 29 5 48 8Q73 6 86 28C95 42 92 60 82 70Z"
        fill={paint('hair')}
      />
      {[12, 84].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="57" rx="8" ry="10" fill={paint('skin')} />
          <ellipse cx={x} cy="58" rx="4" ry="5" fill="#cb633d" opacity=".66" />
        </g>
      ))}
      <path
        d="M13 47C15 19 29 19 48 19C69 19 82 21 83 48C84 72 72 81 48 81C23 81 11 71 13 47Z"
        fill={paint('skin')}
      />
      <path
        d="M13 45Q30 49 40 35Q40 42 35 44Q52 45 66 28Q72 39 82 42L77 20L24 18Z"
        fill="#b34125"
        opacity=".35"
      />
      <ellipse cx="24" cy="64" rx="11" ry="6.6" fill={paint('blush')} />
      <ellipse cx="72" cy="64" rx="11" ry="6.6" fill={paint('blush')} />
      <path
        d="M25 45Q30 41 36 43M60 43Q67 41 71 45"
        fill="none"
        stroke="#593122"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g transform="translate(0 8) scale(1 .86)">
        <Eye paint={paint} x={31} y={56} scale={0.82} />
        <Eye paint={paint} x={65} y={56} scale={0.82} />
      </g>
      <ellipse cx="48" cy="61" rx="3.5" ry="2.8" fill={paint('skin')} />
      <path d="M40 66Q48 69 56 66C54 76 42 76 40 66Z" fill="#6e3022" />
      <path d="M43 71Q48 68 53 71Q48 76 43 71" fill="#ff806a" />
      <path
        d="M15 56Q14 48 18 43C25 45 37 36 40 31Q42 37 36 42Q56 42 66 26Q68 34 77 38L81 53C89 47 94 28 81 18Q84 8 68 10Q58 1 48 6C42 1 33 3 28 8Q19 12 13 9Q11 14 18 18Q-4 25 15 56"
        fill={paint('hair')}
      />
      <path
        d="M10 38Q22 38 28 21Q20 36 14 37Q13 46 15 56Q14 48 18 43C25 45 37 36 40 31Q42 37 36 42Q56 42 66 26Q68 34 77 38L81 53C89 48 92 27 83 22Q87 33 82 37Q73 34 67 16Q58 34 46 34Q50 30 47 19Q37 33 30 33Q37 23 35 17Q22 37 10 38Z"
        fill="#100d16"
        opacity=".44"
      />
      <path
        d="M18 27Q24 24 29 18M31 15Q36 10 45 11M52 12Q58 11 61 14"
        fill="none"
        stroke="#c6b8c0"
        strokeWidth="3.3"
        strokeLinecap="round"
        opacity=".23"
      />
    </g>
  );
}

function Sleeve({ paint }: { paint: Paint }) {
  return (
    <g className="cq-host-arm">
      <ellipse cx="18" cy="105" rx="7.3" ry="8.7" fill={paint('skin')} />
      <ellipse cx="22" cy="104" rx="4" ry="5" fill={paint('skin')} />
      <rect x="10" y="95" width="17.5" height="11" rx="5" fill={paint('hem')} />
      <path
        d="M11 95C11 85 20 75 27 75C43 75 34 91 28 100Q9 105 11 95Z"
        fill={paint('fleece')}
      />
    </g>
  );
}

function Trainer({ paint }: { paint: Paint }) {
  return (
    <g>
      <rect
        x="24"
        y="108"
        width="21"
        height="22"
        rx="8"
        fill={paint('denim')}
      />
      <path
        d="M20 130Q20 127 30 127L44 127L45 132Q45 137 32 137Q20 137 20 130"
        fill="#452932"
      />
      <path
        d="M19 131C18 124 24 122 31 122C39 121 47 123 45 132Q41 136 25 135Q20 135 19 131"
        fill={paint('ivory')}
      />
      <path
        d="M22 125C26 118 41 119 43 125Q41 129 35 126Q26 123 22 125"
        fill={paint('hem')}
      />
      <path
        d="M27 122L33 123M30 120L35 121"
        stroke="#fff1ce"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Host() {
  const paint = usePaint();
  return (
    <svg className="plaza-host" aria-hidden="true" viewBox="0 0 96 140">
      <Finish paint={paint} />
      <ellipse cx="48" cy="132" rx="48" ry="8" fill={paint('floor')} />
      <Trainer paint={paint} />
      <g transform="translate(96 0) scale(-1 1)">
        <Trainer paint={paint} />
      </g>
      <g className="cq-host-body">
        <Sleeve paint={paint} />
        <g transform="translate(96 0) scale(-1 1)">
          <Sleeve paint={paint} />
        </g>
        <rect
          x="23"
          y="104"
          width="50"
          height="11"
          rx="5"
          fill={paint('hem')}
        />
        <path
          d="M20 104C23 76 30 72 48 72C66 72 73 76 76 104Q77 113 48 112Q19 113 20 104"
          fill={paint('fleece')}
        />
        <path
          d="M37 97H59Q60 102 65 104V109Q48 112 31 109V104Q36 102 37 97Z"
          fill={paint('hem')}
        />
        <path
          d="M32 103Q36 101 37 97H59Q61 101 64 103"
          fill="none"
          stroke="#ffe27a"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M16 75Q16 59 48 62Q80 59 80 75Q80 83 48 89Q16 83 16 75"
          fill={paint('hem')}
        />
        <path
          d="M18 74Q25 82 48 82Q68 82 78 74Q77 83 48 88Q19 81 18 74"
          fill={paint('fleece')}
        />
        <path
          d="M43 85L42 94M53 85L54 92"
          stroke="#ac451a"
          strokeWidth="4"
          opacity=".6"
          strokeLinecap="round"
        />
        <path
          d="M43 85L42 94M53 85L54 92"
          stroke="#fff5d3"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <HostFace paint={paint} />
      </g>
    </svg>
  );
}
