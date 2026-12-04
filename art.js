'use strict';

const PixelArt = (() => {
  const palettes = [
    ['#79b9da','#b3d8e2','#e0eacb','#628eb5','#55879c','#406e7b','#557d53','#395e42','#263f3b','#aab069'],
    ['#5575a6','#adc8d3','#d8e1cf','#576a95','#446c7c','#345760','#416e56','#284c42','#1e343b','#92ac6e'],
    ['#9187b9','#ddd0dc','#fde8d1','#726a9c','#617c9c','#52627f','#83a8b6','#4a7489','#35475f','#c4dee0'],
    ['#713852','#bd6262','#ffbd79','#7e495e','#794751','#65384a','#a25c54','#6b3a46','#462c3e','#e28f5e'],
    ['#3b335f','#766390','#d6a4aa','#55466e','#494063','#393754','#59436b','#372d51','#251f3b','#9e72a1'],
  ];
  const iconColors = {
    g: '#ffcb70', l: '#fff0ae', o: '#e88951', d: '#9b5b58', w: '#d7e3ee',
    s: '#8597b6', b: '#82c8f9', p: '#c0a6f9', r: '#ff9896', m: '#8fe3b8', k: '#303950',
  };
  const icons = {
    logo: ['....oo......','...olloo....','..olllllo...','..llllkloo..','..llllllgggo','.ollllllooo.','olllgllllo..','olllgglllo..','.ollllllo...','..oooooo....','....o.o.....','...oo.oo....'],
    swords: ['.w.........w','wws.......sww','.wws.....sww.','..wws...sww..','...wws.sww...','....wwsww....','.....www.....','...gsswssg...','..ggs...sgg..','...go...og...','..oo.....oo..'],
    shield: ['..bbbbbb..','.bbwwwwbb.','bbwwsswwbb','bwsssssswb','bwssbbsswb','bwssbbsswb','.bwsssswb.','..bwsswb..','...bwwb...','....bb....'],
    flame: ['.....l....','....ll....','...llo.o..','...loo.o..','.olloooo..','.oolloooo.','oolllooooo','oolllllooo','.ollllooo.','..oooooo..'],
    bolt: ['.....ll...','....llg...','...llg....','..llg.....','.llgggggg.','....lggg..','...lggg...','...lgg....','..lgg.....','..lg......'],
    wind: ['.....bbb..','...bb...b.','.......bb.','.bbbbbbb..','..........','bbbbbbbb..','........b.','....bb..b.','......bb..'],
    star: ['.....g.....','....glg....','....glg....','gggglllgggg','.glllllllg.','..glllllg..','..gllgllg..','..glg.glg..','.ggg...ggg.'],
    orb: ['....pp....','..ppwwpp..','.ppwwwppp.','.pwwppppp.','ppwppppppp','pppppppbbp','.ppppbbbpp','..ppbbpp..','....pp....'],
    claw: ['........o.','.....g.oo.','..l.gg.oo.','.ll.gg.oo.','.ll.gg.oo.','.ll.gg.oo.','.ll.gg.oo.','.ll.gg.o..','.l..g.....'],
    heart: ['.rr..rr.','rrrrrrrr','rrlrrrrr','rrrrrrrr','.rrrrrr.','..rrrr..','...rr...'],
    person: ['....gg....','...gggg...','...gllg...','...gggg...','....gg....','..ssssss..','.sswwwwss.','.swwwwwws.','.sswwwwss.'],
    stats: ['.......g..','.......g..','....m..g..','....m..g..','.b..m..g..','.b..m..g..','.b..m..g..','ssssssssss'],
    book: ['...gg.gg...','.ggwwgwwgg.','.gwwgggwwg.','.gwgwgwgwg.','.gwwgggwwg.','.gwwwgwwwg.','.ggwwgwwgg.','...ggggg...'],
    map: ['..gg..gg..','ggwgggwwgg','gwwwgwwwwg','gwmwgwmmwg','gwmmgmwwwg','gwgggwwggg','gg...gg...'],
    scroll: ['.gggggggg.','ggllllllgg','..gwwwwg..','..gwsswg..','..gwwwwg..','..gwsswg..','..gwwwwg..','.gggggggg.'],
    flag: ['..oooooo..','..gllloo..','..gllloo..','..oooooo..','..g.......','..g.......','..g.......','.ggg......'],
    grass: ['..........','......g...','..m..gg...','..mm.gg...','....m.g...','..m.mgm.m.','...mmgmm..','.mmmmmmmm.'],
    tree: ['....mm....','...mmmm...','...mmmm...','..mmmmmm..','..mmmmmm..','.mmmmmmmm.','....oo....','...oooo...'],
    snow: ['....bb....','..bbwwbb..','...bwwb...','bbbbwwbbbb','wwwbwwbwww','...bwwb...','..bbwwbb..','....bb....'],
    crown: ['g.......g','gg..g..gg','glg.g.glg','gllgggllg','.glllllg.','.glllllg.','.ggggggg.'],
    lock: ['..ssss..','.ss..ss.','.ss..ss.','ssssssss','ssskssss','ssskssss','ssssssss'],
    check: ['.........','......mm.','.....mm..','mm..mm...','.mmmm....','..mm.....'],
    sound: ['...b....w.','..bb..w..w','bbb....w.w','bbb....w.w','bbb...w..w','..bb....w.','...b......'],
    mute: ['...s......','..ss...w.w','sss.....w.','sss....w.w','sss.......','..ss......','...s......'],
  };

  function polygon(ctx, color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  }

  function noise(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function pixels(ctx, rows, colors, x, y, size) {
    rows.forEach((row, iy) => {
      for (let ix = 0; ix < row.length; ix++) {
        const color = colors[row[ix]];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x + ix * size, y + iy * size, size, size);
        }
      }
    });
  }

  function icon(canvas, name) {
    const rows = icons[name] || icons.star;
    const ctx = canvas.getContext('2d');
    const width = Math.max(...rows.map(row => row.length));
    const scale = Math.max(1, Math.floor(24 / Math.max(width, rows.length)));
    ctx.clearRect(0, 0, 24, 24);
    pixels(ctx, rows, iconColors, Math.floor((24 - width * scale) / 2), Math.floor((24 - rows.length * scale) / 2), scale);
  }

  function cloud(ctx, x, y, scale, top, bottom) {
    ctx.fillStyle = bottom;
    ctx.fillRect(x, y + 9 * scale, 52 * scale, 7 * scale);
    ctx.fillStyle = top;
    ctx.fillRect(x + 5 * scale, y + 6 * scale, 42 * scale, 7 * scale);
    ctx.fillRect(x + 13 * scale, y + 2 * scale, 30 * scale, 7 * scale);
    ctx.fillRect(x + 23 * scale, y, 13 * scale, 7 * scale);
    ctx.fillRect(x + 46 * scale, y + 9 * scale, 12 * scale, 4 * scale);
  }

  function ridge(ctx, y, amplitude, color, random, width = 560) {
    const points = [[0, 230], [0, y]];
    let height = y;
    for (let x = 0; x <= width + 8; x += 5) {
      if (x % 20 === 0) height = y + Math.floor(random() * amplitude);
      const last = points[points.length - 1][1];
      const next = last + Math.sign(height - last) * Math.min(3, Math.abs(height - last));
      points.push([x, last], [x, next]);
    }
    points.push([width + 8, 230]);
    polygon(ctx, color, points);
  }

  function tree(ctx, x, ground, scale, dark, light) {
    ctx.fillStyle = dark;
    ctx.fillRect(x, ground - 17 * scale, 3 * scale, 17 * scale);
    for (let layer = 0; layer < 4; layer++) {
      const y = ground - (27 - layer * 5) * scale;
      const spread = (2 + layer * 2) * scale;
      ctx.fillRect(x - spread, y, spread * 2 + 3 * scale, 7 * scale);
      ctx.fillStyle = light;
      ctx.fillRect(x - spread, y, spread + 2 * scale, 3 * scale);
      ctx.fillStyle = dark;
    }
  }

  function windmill(ctx, x, y) {
    polygon(ctx, '#374b4e', [[x-18,y],[x-13,y-53],[x-8,y-61],[x+11,y-61],[x+19,y]]);
    polygon(ctx, '#d2b686', [[x-15,y],[x-10,y-52],[x+9,y-52],[x+14,y]]);
    polygon(ctx, '#91826f', [[x+5,y-52],[x+10,y-52],[x+15,y],[x+8,y]]);
    polygon(ctx, '#704a55', [[x-18,y-51],[x-12,y-63],[x,y-73],[x+13,y-63],[x+18,y-51]]);
    polygon(ctx, '#9e6460', [[x-16,y-53],[x,y-72],[x+6,y-66],[x-4,y-53]]);
    ctx.fillStyle = '#564d52';
    ctx.fillRect(x-4,y-13,8,13);
    ctx.fillStyle = '#ffce7c';
    ctx.fillRect(x-3,y-36,5,6);
    ctx.save();
    ctx.translate(x, y-53);
    ctx.rotate(Math.PI / 8);
    for (let blade = 0; blade < 4; blade++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#684c52';
      ctx.fillRect(-1,-35,3,38);
      ctx.fillStyle = '#f1d4a0';
      ctx.fillRect(2,-34,7,22);
      ctx.fillStyle = '#b4977f';
      for (let rib = -31; rib < -13; rib += 5) ctx.fillRect(2,rib,7,1);
    }
    ctx.restore();
    ctx.fillStyle = '#f6cf88';
    ctx.fillRect(x-2,y-55,5,5);
  }

  function tower(ctx, x, base, width, height, stone, edge, light) {
    const top = base - height;
    ctx.fillStyle = stone;
    ctx.fillRect(x, top, width, height);
    for (let i = 0; i < width; i += 9) ctx.fillRect(x + i, top - 6, 5, 7);
    ctx.fillStyle = edge;
    ctx.fillRect(x + width - 4, top, 4, height);
    for (let y = top + 12; y < base - 5; y += 17) {
      ctx.fillRect(x + 3, y, width - 6, 1);
    }
    ctx.fillStyle = '#26233a';
    ctx.fillRect(x + Math.floor(width / 2) - 3, top + 10, 6, 12);
    ctx.fillStyle = light;
    ctx.fillRect(x + Math.floor(width / 2) - 1, top + 14, 2, 5);
  }

  let lastZone = -1;
  let scene;
  function landscape(canvas, zone) {
    if (lastZone === zone && scene === canvas) return;
    lastZone = zone;
    scene = canvas;
    const ctx = canvas.getContext('2d');
    const [sky, haze, light, far, mid, near, grass, dirt, dark, detail] = palettes[zone];
    const random = noise(3701 + zone);
    const gradient = ctx.createLinearGradient(0, 0, 0, 136);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(1, haze);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 560, 218);
    ctx.fillStyle = light;
    for (let y = -23; y < 24; y++) {
      const half = Math.floor(Math.sqrt(576 - y * y));
      ctx.fillRect(444 - half, 39 + y, half * 2, 1);
    }
    for (const [x, y, size] of [[18,31,1],[165,20,1.5],[264,51,1],[389,49,1.25],[485,25,1.2]]) {
      cloud(ctx, x, y, size, light, haze);
    }
    for (const [x, y, size] of [[45,125,1.05],[148,128,.78],[254,128,1.4],[360,127,.9],[490,126,1.5],[560,132,1.2]]) {
      polygon(ctx, far, [[x-85*size,y],[x-18*size,y-54*size],[x-5*size,y-55*size],[x+17*size,y-77*size],[x+24*size,y-77*size],[x+78*size,y]]);
      polygon(ctx, mid, [[x+20*size,y-75*size],[x+78*size,y],[x+21*size,y],[x+30*size,y-24*size],[x+14*size,y-42*size]]);
      if (zone < 3) polygon(ctx, haze, [[x-4*size,y-55*size],[x+17*size,y-77*size],[x+24*size,y-77*size],[x+43*size,y-50*size],[x+24*size,y-58*size],[x+19*size,y-51*size],[x+10*size,y-59*size]]);
    }
    ridge(ctx, 107, 26, mid, random);
    for (let x = 0; x < 565; x += 7 + random() * 11) tree(ctx, Math.floor(x), 143 + Math.floor(random() * 9), .65 + random() * .5, near, mid);
    ridge(ctx, 134, 19, near, random);
    ridge(ctx, 158, 14, dirt, random);
    const path = zone < 3 ? ['#b9ad74','#aaa087','#b9c9c6'][zone] : ['#c97962','#8d718f'][zone];
    polygon(ctx, path, [[404,149],[411,149],[393,158],[366,163],[372,168],[379,172],[343,180],[272,185],[249,192],[252,199],[311,203],[345,218],[248,218],[191,202],[187,194],[208,183],[285,177],[345,172],[338,168],[345,162],[389,155]]);
    ridge(ctx, 200, 17, dark, random);
    for (let i = 0; i < 620; i++) {
      const x = Math.floor(random() * 560);
      const y = 145 + Math.floor(random() * 73);
      ctx.fillStyle = i % 5 === 0 ? detail : i % 2 === 0 ? grass : near;
      ctx.globalAlpha = .52;
      ctx.fillRect(x, y, 1 + Math.floor(random() * 4), 1 + (i % 10 === 0 ? 2 : 0));
    }
    ctx.globalAlpha = 1;
    if (zone === 0) {
      tower(ctx, 287, 154, 14, 25, '#879089', '#63777b', '#c7b895');
      tower(ctx, 301, 154, 17, 14, '#929488', '#63777b', '#d0bc95');
      windmill(ctx, 417, 152);
    } else if (zone === 1) {
      for (const [x, h, s] of [[30,171,2.8],[123,157,2.2],[458,154,2.4],[511,164,3.3]]) tree(ctx, x, h, s, dark, grass);
      tower(ctx, 365, 158, 23, 38, '#587c73', '#435961', light);
    } else if (zone === 2) {
      for (const [x, h, s] of [[73,173,2.1],[385,160,2.5],[465,177,3.2],[509,182,2.3]]) tree(ctx, x, h, s, dark, detail);
      tower(ctx, 332, 156, 42, 34, '#667e97', '#3e5e79', light);
    } else {
      tower(ctx, 363, 161, 27, 59, far, dark, light);
      tower(ctx, 386, 161, 47, 37, near, dark, light);
      tower(ctx, 429, 161, 31, 74, far, dark, light);
      if (zone === 4) tower(ctx, 384, 145, 27, 74, mid, near, '#eda5db');
    }
    for (const [x, y, s] of [[8,219,3.3],[48,221,2.4],[97,220,1.1],[489,220,1.7],[539,222,2.7],[564,220,3.3]]) {
      tree(ctx, x, y, s, dark, grass);
    }
    for (let i = 0; i < 44; i++) {
      const x = Math.floor(random() * 550);
      const y = 180 + Math.floor(random() * 36);
      ctx.fillStyle = i % 2 ? light : detail;
      ctx.fillRect(x, y, 1 + i % 3, 2);
    }
  }

  const chick = [
    '..........dd.........','.........drdd........','........drrood.......','.......ddddddd.......',
    '......dllllllld......','.....dlllyllllld.....','.....dyyyyyydlld.....','.....dyyyyyykdlddd...',
    '....dyyyyyyyyyyyoood.','..ddyyyyyyyyyyyyood..','.dlyyyyyyyyyyydld....','.dlyyyylyyyyyydd.....',
    '..dyyyylyyyydddd.....','...dyyyyyoodood......','....ddooooooood......','......ddddddd........',
    '........d.d..........','.......doo.doo.......','.......ddd.ddd.......',
  ];
  const guardian = [
    '...........ddd...........','..........drrd...........','.........drrrdd..........','........ddddddddd........',
    '.......dllvvvvlld........','......dlvvvvvvvkd........','......dvvvvvdvvvddddd....','.......dvvvvvvvvvoood....',
    '.....ddddvvvdddoodd......','...ddgldddddggdddd.......','..dglgggdggglggggdd......','.dglggggdgllllgggggd.....',
    '.dgggggddggggggdggggd....','dgggdddddgllllgdgggggd...','dggdvvd.dgggggd.dgvvvvd..','dvvdvvd.dgggggd..dvvvvvd.',
    'dvvvdd..ddggddd..dgvlggd.','.ddd....dvvvvd...dggbggd.','.......dvvvvvvd...dggggd.','......dvvvddvvvd...dddd..',
    '......dvvvd.dvvvd........','......dgggd.dgggd........','.....dggggd.dggggd.......','.....dddddd.dddddd.......',
  ];

  function hero(ctx, x, floor, form, size) {
    const colors = { d: '#373042', l: '#fff1b6', y: '#ffc65c', o: '#dd8753', r: '#ee8475', k: '#2b2938',
      b: '#fff2be', g: '#c28b56', v: '#8a659f' };
    if (form >= 2) {
      colors.l = '#eac98d';
      pixels(ctx, guardian, colors, x - Math.floor(12 * size), floor - 24 * size, size);
      return;
    }
    if (form === 1) {
      colors.y = '#f0ac52';
      colors.r = '#dd6b56';
    }
    pixels(ctx, chick, colors, x - Math.floor(10 * size), floor - 19 * size, size);
    if (form === 1) {
      ctx.fillStyle = '#66bfd1';
      ctx.fillRect(x-4*size,floor-9*size,9*size,2*size);
      ctx.fillStyle = '#3b778d';
      ctx.fillRect(x-5*size,floor-8*size,3*size,3*size);
    }
  }

  function portrait(canvas, form) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 64, 64);
    hero(ctx, 32, 54, form, 2);
  }

  const slime = [
    '........dddddd........','......ddlllllldd......','....ddlllllllllldd....','...dllvvlvvvvvllvvd...',
    '..dllvvvvvvvvvvvvvvd..','.dvvvvdvvvvvvdvvvvvvd.','.dvvvvdvvvvvvdvvvvvvd.','dvvvvvvvvkvvvvvvvvvvvd',
    'dvvvvvvvvvvvvvvvvvvvvd','dwwwwvvvvvvvvvvvvwwwwd','.ddwwwwwwwwwwwwwwwwdd.','...dddddddddddddddd...',
  ];
  const monster = [
    '......dd........dd......','......dld......dld......','.......dld....dld.......','.......ddvddddvdd.......',
    '......dvvvvvvvvvvd......','.....dvvvkvvvkvvvvd.....','.....dvllvvvvvllvvd.....','....ddvvvdddddvvvdd.....',
    '...dwwddvvvvvvvddwwd....','..dwwvvdvlllvvvdvvwwd...','.dwwvvvdvvllvvvdvvvwwd..',
    '.dwwvvddvvvvvvvddvvwwd..','.dwwdd.dwwvvvwwd.ddwwd..','..dd....ddddddd....dd...',
    '.......dwwd.dwwd........','......dwwwd.dwwwd.......','......ddddd.ddddd.......',
  ];

  function foe(ctx, x, floor, zone, boss, hit) {
    const colors = {
      d: '#242d3f', k: '#2c3347', l: ['#d9f49f','#a7e7c0','#dddff7','#ffc681','#f7b7db'][zone],
      v: ['#8cd36a','#64b595','#a3b9e8','#e78b68','#b96f9e'][zone],
      w: ['#53a884','#458c85','#687eae','#a65c66','#734c8b'][zone],
    };
    if (hit) colors.v = '#ffcfc4';
    const rows = boss ? monster : slime;
    const size = boss ? 3 : 2.8;
    pixels(ctx, rows, colors, x - Math.floor(rows[0].length * size / 2), floor - Math.floor(rows.length * size), size);
    if (zone === 4 && boss) pixels(ctx, icons.crown, iconColors, x-9, floor-62, 2);
  }

  function arena(canvas, landscapeCanvas, zone, form, boss, active, effect) {
    const ctx = canvas.getContext('2d');
    const colors = palettes[zone];
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(landscapeCanvas, 109, 52, 400, 147, 0, 0, 420, 151);
    ctx.fillStyle = '#12233834';
    ctx.fillRect(0, 0, 420, 151);
    const random = noise(314 + zone);
    ridge(ctx, 109, 15, colors[7], random, 420);
    ridge(ctx, 137, 5, colors[8], random, 420);
    for (let i = 0; i < 105; i++) {
      ctx.fillStyle = [colors[6], colors[5], colors[9]][i % 3];
      ctx.fillRect(Math.floor(random()*420), 116+Math.floor(random()*34), 1+i%4, 1);
    }
    const jump = effect ? Math.sin(effect.progress * Math.PI) : 0;
    const playerX = 104 + Math.round(effect?.target === 'enemy' ? jump * 36 : 0);
    const enemyX = 311 - Math.round(effect?.target === 'player' ? jump * 25 : 0);
    for (const x of [104, 311]) {
      ctx.fillStyle = '#141b2f7d';
      ctx.beginPath();
      ctx.ellipse(x, 125, 31, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    hero(ctx, playerX, 125 - Math.round(effect?.target === 'enemy' ? jump * 7 : 0), form, form === 2 ? 3 : 2.8);
    if (active) foe(ctx, enemyX, 125, zone, boss, effect?.target === 'enemy' && jump > .38);
    if (effect && jump > .25) {
      const targetX = effect.target === 'enemy' ? 311 : 104;
      pixels(ctx, icons[effect.icon] || icons.star, iconColors, targetX + 16, 72 - Math.round(jump*13), 2);
    }
  }

  return { icon, landscape, portrait, arena };
})();
