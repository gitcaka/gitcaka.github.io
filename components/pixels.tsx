// Small pixel sprites drawn on integer grids for the rooftop UI.
const sprites = {
  face: [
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
  ],
  heart: [
    '  xxx   xxx  ',
    ' xrrrxxxrrrx ',
    'xrwrrrxrrrrrx',
    'xrwrrrrrrrrrx',
    'xrrrrrrrrrrrx',
    'xhrrrrrrrrrhx',
    ' xhrrrrrrrhx ',
    '  xhrrrrrhx  ',
    '   xhrrrhx   ',
    '    xhrhx    ',
    '     xhx     ',
    '      x      ',
  ],
  star: [
    '    y    ',
    '    y    ',
    '   yyy   ',
    '  yywyy  ',
    'yyywwwyyy',
    '  yywyy  ',
    '   yyy   ',
    '    y    ',
    '    y    ',
  ],
  flag: [
    '   xxxxxx   ',
    '  xrrrrrrx  ',
    ' xrrwwrrrrx ',
    'xrrwrrrrrrrx',
    'xrrrrxxrrrrx',
    'xrrrxxxxrrrx',
    'xrrrxxxxrrrx',
    'xrrrrxxrrrrx',
    ' xrrrrrrrrx ',
    '  xrrrrrrx  ',
    '  xhrrrrhx  ',
    '   xhrrhx   ',
    '    xhhx    ',
    '     xx     ',
  ],
  document: [
    ' cccccccc    ',
    ' cc    ccc   ',
    ' cc    c cc  ',
    ' cc    c  cc ',
    ' cc    ccccc ',
    ' cc       cc ',
    ' cc ccccc cc ',
    ' cc       cc ',
    ' cc ccccc cc ',
    ' cc       cc ',
    ' cc ccc   cc ',
    ' cc       cc ',
    ' ccccccccccc ',
  ],
  play: [
    'cc       ',
    'cccc     ',
    'cccccc   ',
    'cccccccc ',
    'ccccccccc',
    'cccccccc ',
    'cccccc   ',
    'cccc     ',
    'cc       ',
  ],
  down: [
    'cc        cc',
    'cccc    cccc',
    '  cccccccc  ',
    '    cccc    ',
    '            ',
    'cc        cc',
    'cccc    cccc',
    '  cccccccc  ',
    '    cccc    ',
  ],
  bubble: [
    '  xxxxxxxxxx  ',
    ' xwwwwwwwwwwx ',
    'xwwwwwwwwwwwwx',
    'xwwwwwwwwwwwwx',
    'xwwxxwxxwxxwwx',
    'xwwxxwxxwxxwwx',
    'xwwwwwwwwwwwwx',
    ' xwwwwwwwwwwx ',
    '  xxxxxwwxxx  ',
    '      xwx     ',
    '      xx      ',
  ],
  mark: [
    '  xxxxx  ',
    ' xyyyyyx ',
    'xyywwwyyx',
    'xyyxxxyyx',
    'xyyxxxyyx',
    'xyyxxxyyx',
    'xyyxxxyyx',
    'xyyyyyyyx',
    'xyyxxxyyx',
    ' xyyyyyx ',
    '  xxxxx  ',
    '         ',
    '   xxx   ',
    '  xyyyx  ',
    '   xyx   ',
    '    x    ',
  ],
};
const colors: Record<string, string> = {
  x: '#211431',
  b: '#322642',
  g: '#604065',
  y: '#ffd065',
  o: '#f38033',
  w: '#fff8de',
  r: '#ff6669',
  h: '#c93659',
  p: '#ffd39e',
  s: '#f5886d',
  c: 'currentColor',
};
function paths(sprite: string[]) {
  const paths: Record<string, string> = {};
  sprite.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const id = row[x];
      if (id === ' ') continue;
      const left = x;
      while (row[x + 1] === id) x++;
      const width = x - left + 1;
      paths[id] =
        (paths[id] || '') +
        'M' +
        left +
        ' ' +
        y +
        'h' +
        width +
        'v1h-' +
        width +
        'z';
    }
  });
  return Object.entries(paths).map(([id, d]) => (
    <path key={id} fill={colors[id]} d={d} />
  ));
}
const art = Object.fromEntries(
  Object.entries(sprites).map(([name, sprite]) => [name, paths(sprite)]),
);
export function Pixel({ name }: { name: keyof typeof sprites }) {
  const sprite = sprites[name];
  return (
    <svg
      className={'pixel pixel-' + name}
      aria-hidden="true"
      shapeRendering="crispEdges"
      viewBox={'0 0 ' + sprite[0].length + ' ' + sprite.length}
    >
      {art[name]}
    </svg>
  );
}
