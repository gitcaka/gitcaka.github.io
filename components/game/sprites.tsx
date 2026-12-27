const colors: Record<string, string> = {
  x: '#29173c',
  d: '#562642',
  c: '#b94b30',
  o: '#f27c2a',
  a: '#ffb039',
  y: '#ffda61',
  w: '#fff5d7',
  s: '#f0b68a',
  b: '#663b5b',
  p: '#ffcd97',
  r: '#d03a50',
  l: '#ffdf9a',
  u: '#463967',
  t: '#7566a4',
  q: '#231533',
  g: '#855069',
};

function ink(rows: string[]) {
  const paint: Record<string, string> = {};
  for (const [row, pixels] of rows.entries()) {
    for (let x = 0; x < pixels.length;) {
      const id = pixels[x],
        start = x++;
      if (id === ' ') continue;
      while (pixels[x] === id) x++;
      paint[id] =
        (paint[id] || '') +
        'M' +
        start +
        ' ' +
        row +
        'h' +
        (x - start) +
        'v1h-' +
        (x - start) +
        'z';
    }
  }
  return Object.keys(paint).map((key) => (
    <path key={key} fill={colors[key]} d={paint[key]} />
  ));
}
const catHead = ink([
  '  xx          xx  ',
  ' xaxxx      xxxax ',
  ' xasaxxaaaaxxasax ',
  ' xapsoxxxxxxosppx ',
  ' xaoaaoaoaoaaaopx ',
  ' xoaaaoaaoaaaaaox ',
  ' xaaaaaawwaaaaaax ',
  'xaaaaaawwwwaaaaaax',
  'xooaxxaawwaaxxaoxx',
  'xsaaxxwwwwwwxxaasx',
  'xwwwxxwwppwwxxwwwx',
  ' xspwwwwxxwwwwpsx ',
  ' xxwwwxxwwxxwwwxx ',
  '   xxwwwwwwwwxx   ',
  '     xxxxxxxx     ',
]);
const profile = ink([
  '    xx       xx   ',
  '   xaxxx    xax   ',
  '   xasaaxxxxapx   ',
  '   xopsoaoaoaox   ',
  '  xaooaaoaoaaaox  ',
  ' xaaaaoaaaaaaaaxx ',
  ' xooaaaaaaaawwwax ',
  ' xaaaaaaaaaxxwawx ',
  ' xooaaaaaaaxxawwwx',
  ' xaaaaaaawwxxwwppx',
  ' xoaassswwwpwwwxx ',
  '  xsswwwwwwwwwxx  ',
  '   xxwwwwwwwwx    ',
  '     xxxxxxxx     ',
]);
const backHead = ink([
  '  xx          xx  ',
  ' xaxx        xxax ',
  ' xaoaxxxxxxxxaoox ',
  ' xoaaoaaaaoaaaaoox',
  ' xaaaaoaaoaaaaaox ',
  ' xaaaaoaaoaaaaaax ',
  'xooaaaoaaoaaaooaax',
  'xaaaaoaoaaaoaaaaax',
  'xooaaaaaaaaaaaooax',
  'xaoaaaaaooaaaaaaox',
  ' xoooooaaaaaoooox ',
  ' xxaaooooaoooaaxx ',
  '   xxossssssoxx   ',
  '     xxxxxxxx     ',
]);
const catBody = ink([
  '   xxxxxxxx   ',
  '  xrrrrrrrrx  ',
  ' xwppprrrdrrxx',
  ' xwwwwrrdwwwxx',
  'xaoowwwwwwaoox',
  'xaoawwwwwwawox',
  'xawwwwwwwwwwsx',
  ' xsswwwwwwssx ',
  '  xxxssssxxx  ',
  '     xxxx     ',
]);
const tail = ink([
  '   xxx  ',
  '  xwwwx ',
  ' xwwwwx ',
  ' xsaax  ',
  '  xaoox ',
  '   xaaax',
  '   xooox',
  '   xaaax',
  '  xaaox ',
  '  xaox  ',
  ' xaox   ',
  ' xox    ',
  ' xx     ',
]);
const paw = ink([' xox ', ' xax ', 'xwwxx', 'xwwsx', 'xxxxx']);
export type Heading = 'left' | 'right' | 'up' | 'down';

export function Cat({
  facing = 'down',
  walking = false,
  hat = false,
}: {
  facing?: Heading;
  walking?: boolean;
  hat?: boolean;
}) {
  const side = facing === 'left' || facing === 'right';
  return (
    <svg
      className={'visitor-cat' + (walking ? ' walking' : '')}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <ellipse cx="16" cy="30" rx="11.5" ry="1.7" fill="#331938" opacity=".4" />
      <g
        transform={
          facing === 'right' ? 'translate(32 0) scale(-1 1)' : undefined
        }
      >
        <g className="cat-bob">
          <g transform="translate(21 15)">
            <g className="cat-tail">{tail}</g>
          </g>
          <g transform="translate(9 18)">{catBody}</g>
          <g transform="translate(9 26)">
            <g className="paw-a">{paw}</g>
          </g>
          <g transform="translate(18 26)">
            <g className="paw-b">{paw}</g>
          </g>
          {side ? (
            <g transform="translate(23 6) scale(-1 1)">{profile}</g>
          ) : (
            <g transform="translate(6 6)">
              {facing === 'up' ? backHead : catHead}
            </g>
          )}
          {hat && <g transform="translate(9 0)">{crown}</g>}
        </g>
      </g>
    </svg>
  );
}
const crown = ink([
  '      x      ',
  'xx   xyx   xx',
  'xyx xywyx xyx',
  'xyyxyyyyyxyyx',
  'xyyyyyyyyyyyx',
  ' xyyyoroyyyx ',
  ' xaoooooooax ',
  '  xxxxxxxxx  ',
]);
const hostHead = ink([
  '       xx xx        ',
  '     xxbbxbbxx      ',
  '   xxbgbbbgbbbxx    ',
  '  xbbggbgggbbbbx    ',
  '   xbbgbbbbbbgbbxx  ',
  '  xbbbgbbbbxbbgbbx  ',
  '  xbbbxbbbxpxbbbxx  ',
  '  xbbxpxxxpppxbbx   ',
  '  xxxpppppppppxxx   ',
  '  xpxppxxppxxpxpx   ',
  '  xsxppxxppxxpxsx   ',
  '   xxpspppppspxx    ',
  '    xxpppxpppxx     ',
  '   xyyxxxxxxxyyx    ',
  '  xywoyysssyyowyx   ',
  '  xyyooyyyyooyyyx   ',
  ' xyyoywoooowyoyyyx  ',
  ' xyyooyyyyyyooyyox  ',
  ' xxxxxxxxxxxxxxxxx  ',
]);
const suit = ink([
  '    xxxxxxxx    ',
  '  xxuyyxxuuyxx  ',
  ' xyooyyxxuuyoyx ',
  ' xyooyyxxuuyoyx ',
  ' xyooyyyyyyooyx ',
  ' xyooyyyyyyooyx ',
  ' xsooyyooooyosx ',
  ' xwwxooooooxwwx ',
  '  xxuuuxxuuuxx  ',
  '    xux  xux    ',
  '   xxux  xuxx   ',
  '  xwwsx  xswwx  ',
  '  xxxxx  xxxxx  ',
]);
export function Host() {
  return (
    <svg
      className="plaza-host"
      aria-hidden="true"
      viewBox="0 0 24 35"
      shapeRendering="crispEdges"
    >
      <ellipse cx="12" cy="33" rx="11" ry="1.8" fill="#331938" opacity=".46" />
      <g transform="translate(4 20)">{suit}</g>
      <g className="host-head">
        <g transform="scale(1.2)">{hostHead}</g>
      </g>
    </svg>
  );
}
