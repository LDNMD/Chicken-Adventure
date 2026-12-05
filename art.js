'use strict';

const PixelArt = (() => {
  const palettes = [
    ['#79b9da','#b3d8e2','#e0eacb','#628eb5','#55879c','#406e7b','#557d53','#395e42','#263f3b','#aab069'],
    ['#5575a6','#adc8d3','#d8e1cf','#576a95','#446c7c','#345760','#416e56','#284c42','#1e343b','#92ac6e'],
    ['#9187b9','#ddd0dc','#fde8d1','#726a9c','#617c9c','#52627f','#83a8b6','#4a7489','#35475f','#c4dee0'],
    ['#713852','#bd6262','#ffbd79','#7e495e','#794751','#65384a','#a25c54','#6b3a46','#462c3e','#e28f5e'],
    ['#3b335f','#766390','#d6a4aa','#55466e','#494063','#393754','#59436b','#372d51','#251f3b','#9e72a1'],
    ['#498e97','#9dc7b0','#e2e4ab','#578890','#446f6e','#34595c','#609a68','#325b57','#203e3c','#c0d189'],
    ['#403d54','#746c76','#e7c38f','#575569','#534d5b','#464355','#86766c','#56485a','#28273d','#daaf79'],
    ['#7f6559','#c9a47e','#f4d3a0','#977567','#816c61','#62554c','#9f8866','#675748','#483a38','#d7b078'],
    ['#2d3960','#627b9a','#e0ddf0','#4e5778','#424b69','#373d5b','#627ca2','#353956','#272941','#a6b7ed'],
    ['#405f8e','#b8dbe9','#eff9fb','#6c94b9','#557ca3','#476982','#a1c9dd','#507792','#344760','#bdf0fb'],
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
    arrows: ['w...w...w.','.w...w...w','..w...w...','...w...w..','....w...w.','.....ww..w','....www.ww','...www.www','....w...w.'],
    paw: ['.w..w..w..','.ww.ww.ww.','.ww.ww.ww.','..........','....sss...','...swwss..','..swwwwss.','..sswwsss.','...ss.ss..'],
    heart: ['.rr..rr.','rrrrrrrr','rrlrrrrr','rrrrrrrr','.rrrrrr.','..rrrr..','...rr...'],
    coin: ['...gggg...','..gllllg..','.gllggllg.','gllggggllg','gllgllgllg','gllggggllg','gllgggllog','.glllllog.','..goooog..','...gggg...'],
    moon: ['......pp..','....pp....','...pp.....','..pp......','..pp......','..pp......','..ppw....w','...ppwwww.','....pppp..'],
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
  const mapLocations = [
    { x: 72, y: 222 },
    { x: 132, y: 161, from: 0, bends: [[83, 200], [104, 197], [111, 177]] },
    { x: 178, y: 62, from: 1, bends: [[150, 146], [150, 124], [166, 111], [166, 84]] },
    { x: 261, y: 109, from: 2, bends: [[202, 75], [229, 75], [240, 98]] },
    { x: 326, y: 46, from: 3, bends: [[272, 83], [291, 72], [300, 50]] },
    { x: 165, y: 239, from: 0, side: true, bends: [[103, 232], [129, 232], [146, 239]] },
    { x: 62, y: 102, from: 1, side: true, bends: [[113, 145], [113, 125], [93, 125], [87, 108]] },
    { x: 274, y: 214, from: 2, side: true, bends: [[187, 94], [191, 133], [215, 158], [236, 170], [242, 202]] },
    { x: 344, y: 151, from: 3, side: true, bends: [[287, 115], [302, 132], [323, 132]] },
    { x: 251, y: 40, from: 2, side: true, bends: [[199, 52], [221, 52], [231, 42]] },
    { x: 91, y: 34, from: 6, side: true, bends: [[65, 79], [78, 66], [78, 48]] },
  ];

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

  function worldMap(canvas, unlocked, visible) {
    const ctx = canvas.getContext('2d');
    const random = noise(2658);
    const coast = [[24,116],[37,102],[34,89],[51,75],[84,69],[97,49],[124,46],[140,29],[165,28],
      [181,15],[209,18],[225,33],[250,34],[269,19],[302,23],[316,14],[349,22],[365,40],[364,62],
      [379,82],[372,112],[384,132],[379,159],[364,178],[347,177],[333,196],[337,219],[320,240],
      [296,248],[280,265],[251,263],[233,279],[204,277],[188,290],[157,285],[138,273],[111,279],
      [80,271],[60,253],[40,251],[21,230],[24,207],[14,184],[21,161],[16,140]];

    ctx.fillStyle = '#24465c';
    ctx.fillRect(0, 0, 400, 300);
    for (let i = 0; i < 410; i++) {
      ctx.fillStyle = i % 4 === 0 ? '#396278' : '#2d5169';
      ctx.fillRect(Math.floor(random() * 400), Math.floor(random() * 300), 2 + Math.floor(random() * 8), 1);
    }
    for (const [x, y] of [[18,54],[64,32],[85,35],[246,293],[368,210],[385,248],[30,267]]) {
      polygon(ctx, '#1c3848', [[x-7,y+3],[x,y-3],[x+12,y-4],[x+16,y+1],[x+9,y+6],[x-2,y+7]]);
      polygon(ctx, '#829171', [[x-7,y],[x,y-6],[x+12,y-7],[x+16,y-2],[x+9,y+3],[x-2,y+4]]);
    }
    polygon(ctx, '#19323e', coast.map(([x, y]) => [x, y + 4]));
    ctx.save();
    polygon(ctx, '#739363', coast);
    ctx.clip();
    polygon(ctx, '#4d755e', [[15,74],[97,58],[143,90],[158,120],[153,170],[126,193],[94,186],[60,199],[17,192]]);
    polygon(ctx, '#6f8379', [[42,67],[105,49],[132,46],[151,91],[121,117],[88,117],[64,132],[39,119]]);
    polygon(ctx, '#a2c4bd', [[114,44],[166,15],[227,10],[249,44],[237,77],[209,106],[174,114],[145,98]]);
    polygon(ctx, '#bfdbd0', [[143,43],[167,18],[222,18],[232,47],[215,69],[188,85],[156,75]]);
    polygon(ctx, '#995b53', [[228,71],[279,49],[324,68],[341,111],[313,158],[277,181],[240,158],[225,124]]);
    polygon(ctx, '#705064', [[259,25],[304,11],[351,16],[386,48],[399,105],[362,159],[337,178],[306,155],[318,118],[296,89],[268,69]]);
    polygon(ctx, '#594766', [[288,32],[331,12],[369,22],[387,65],[368,111],[341,124],[317,107],[300,77]]);
    polygon(ctx, '#aecfe0', [[220,35],[246,34],[269,20],[289,23],[285,43],[271,59],[245,65],[224,54]]);
    polygon(ctx, '#e4f9f3', [[230,39],[269,21],[282,24],[270,40],[250,49],[238,48]]);
    polygon(ctx, '#9b8962', [[212,173],[243,169],[263,183],[299,177],[332,189],[344,228],[314,255],[279,267],[248,259],[230,238]]);
    polygon(ctx, '#779e7d', [[99,228],[150,209],[192,224],[210,255],[232,275],[197,296],[129,287]]);
    for (let i = 0; i < 2300; i++) {
      const x = Math.floor(random() * 400);
      const y = Math.floor(random() * 300);
      ctx.fillStyle = i % 3 === 0 ? '#e8e2ad22' : '#17253624';
      ctx.fillRect(x, y, 1 + Math.floor(random() * 4), 1 + i % 2);
    }
    ctx.restore();
    polygon(ctx, '#487f87', [[193,102],[186,120],[188,135],[179,150],[184,177],[174,191],[181,216],[205,239],
      [215,253],[201,273],[183,276],[162,267],[153,250],[162,235],[171,229],[161,211],[162,187],[173,174],
      [171,153],[180,131],[179,119],[186,103]]);
    polygon(ctx, '#70abb0', [[188,113],[186,134],[177,151],[182,176],[170,194],[175,217],[192,234],[207,250],
      [203,264],[187,270],[173,265],[160,251],[166,241],[177,233],[168,216],[166,192],[176,176],[175,154],
      [183,133],[182,119]]);
    polygon(ctx, '#df865e', [[261,141],[270,150],[268,156],[276,166],[291,170],[298,162],[307,161],[298,158],
      [289,165],[280,160],[279,153],[270,144],[267,132],[262,133]]);
    polygon(ctx, '#ffc480', [[268,145],[275,154],[275,160],[289,169],[298,162],[303,162],[298,160],[289,167],[277,158],[277,154]]);

    for (const [x, y, scale] of [[44,169,.65],[64,155,.75],[79,176,.8],[90,156,.65],[107,142,.72],[118,120,.6],
      [49,199,.52],[37,228,.57],[80,249,.52],[113,258,.6],[128,247,.48],[225,236,.62],[218,219,.53],[202,209,.56]]) {
      tree(ctx, x, y, scale, '#35574a', '#547f60');
    }
    for (const [x, y, size] of [[132,71,14],[151,60,18],[164,48,17],[204,55,24],[221,62,17],
      [144,91,14],[212,90,15],[79,91,12],[96,106,9],[257,145,16],[277,131,19],[292,149,14]]) {
      const snow = x >= 120 && x < 240;
      polygon(ctx, snow ? '#688f93' : '#5f545b', [[x-size,y],[x-3,y-size],[x+3,y-size],[x+size,y]]);
      polygon(ctx, snow ? '#deeee2' : '#a27e6d', [[x-size,y],[x-3,y-size],[x+3,y-size],[x+4,y-5],[x-1,y-7]]);
    }
    ctx.save();
    ctx.translate(42, 218);
    ctx.scale(.36, .36);
    windmill(ctx, 0, 0);
    ctx.restore();
    tower(ctx, 346, 68, 12, 25, '#71658a', '#493e60', '#beb2cc');
    tower(ctx, 357, 69, 10, 17, '#635574', '#473b58', '#aa91b5');
    tower(ctx, 296, 204, 11, 17, '#857155', '#615244', '#cbbb8b');
    tower(ctx, 307, 207, 7, 12, '#8e7656', '#635244', '#cbbb8b');

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    mapLocations.slice(1).forEach(({ x, y, from, bends, side }, index) => {
      if (!visible[index + 1]) return;
      const start = mapLocations[from];
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      for (const [stepX, stepY] of bends) ctx.lineTo(stepX, stepY);
      ctx.lineTo(x, y);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#23313ab8';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.setLineDash(side ? [3, 4] : []);
      ctx.strokeStyle = unlocked[index + 1] ? (side ? '#bcebd0' : '#f5d794') : '#a9ada8';
      ctx.lineWidth = 1.75;
      ctx.stroke();
    });
    ctx.setLineDash([]);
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

  const landscapeZones = new WeakMap();
  function landscape(canvas, zone) {
    if (landscapeZones.get(canvas) === zone) return;
    landscapeZones.set(canvas, zone);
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
      if (zone < 3 || zone === 9) polygon(ctx, haze, [[x-4*size,y-55*size],[x+17*size,y-77*size],[x+24*size,y-77*size],[x+43*size,y-50*size],[x+24*size,y-58*size],[x+19*size,y-51*size],[x+10*size,y-59*size]]);
    }
    ridge(ctx, 107, 26, mid, random);
    for (let x = 0; x < 565; x += 7 + random() * 11) tree(ctx, Math.floor(x), 143 + Math.floor(random() * 9), .65 + random() * .5, near, mid);
    ridge(ctx, 134, 19, near, random);
    ridge(ctx, 158, 14, dirt, random);
    const path = ['#b9ad74','#aaa087','#b9c9c6','#c97962','#8d718f','#70b1c3','#ac8e76','#b99a73','#8599bb','#b9ecf5'][zone];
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
    } else if (zone < 5) {
      tower(ctx, 363, 161, 27, 59, far, dark, light);
      tower(ctx, 386, 161, 47, 37, near, dark, light);
      tower(ctx, 429, 161, 31, 74, far, dark, light);
      if (zone === 4) tower(ctx, 384, 145, 27, 74, mid, near, '#eda5db');
    } else if (zone === 5) {
      for (const [x, y] of [[274,172],[348,164],[393,155],[452,160]]) {
        ctx.fillStyle = grass;
        for (let i = 0; i < 13; i += 3) ctx.fillRect(x + i, y - 9 + i % 5, 2, 10);
      }
      ctx.fillStyle = '#8e7458';
      ctx.fillRect(345, 165, 50, 7);
      ctx.fillRect(352, 172, 3, 8);
      ctx.fillRect(387, 172, 3, 8);
    } else if (zone === 6) {
      tower(ctx, 352, 163, 27, 44, mid, dark, light);
      ctx.fillStyle = dark;
      ctx.fillRect(382, 130, 37, 32);
      ctx.fillStyle = '#a18066';
      ctx.fillRect(378, 124, 45, 6);
      ctx.fillRect(379, 130, 5, 31);
      ctx.fillRect(418, 130, 5, 31);
    } else if (zone === 7) {
      tower(ctx, 346, 160, 17, 36, far, dark, light);
      tower(ctx, 420, 156, 31, 47, mid, dark, light);
      ctx.fillStyle = dark;
      ctx.fillRect(395, 108, 3, 49);
      polygon(ctx, '#b4655b', [[398,109],[428,109],[420,115],[423,121],[398,121]]);
    } else if (zone === 9) {
      for (const [x, base, span, size] of [[106,178,19,46],[321,155,19,52],[348,158,30,80],[382,159,24,111],[412,159,27,77],[443,163,17,49]]) {
        polygon(ctx, mid, [[x-span,base],[x+span,base],[x+span*.65,base-size*.6],[x,base-size],[x-span*.7,base-size*.58]]);
        polygon(ctx, detail, [[x-span*.7,base],[x,base-size],[x+span*.27,base-size*.53],[x+span*.26,base]]);
        polygon(ctx, light, [[x,base-size],[x+span*.27,base-size*.53],[x+span*.15,base-size*.23],[x-span*.2,base-size*.44]]);
      }
      for (const [x, y, height] of [[78,180,19],[112,188,28],[466,183,26],[496,192,35]]) {
        polygon(ctx, '#74a6c6', [[x-9,y],[x,y-height],[x+10,y-4],[x+4,y+4]]);
        polygon(ctx, '#dbf8fa', [[x-9,y],[x,y-height],[x+2,y-3]]);
      }
    } else {
      for (const [x, height] of [[340,42],[380,49],[425,58]]) {
        tower(ctx, x, 162, 17, height, mid, dark, light);
      }
      polygon(ctx, far, [[340,122],[363,104],[404,103],[442,107],[442,113],[406,110],[365,111],[340,127]]);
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

  // Each pose gives the grip position, blade angle, body lean and body height.
  const idlePose = [22, -24, -.68, 0, 1];
  const motion = (windup, contact, recovery) => [[0, idlePose], [.57, windup], [1, contact], [1.38, recovery], [2, idlePose]];
  const attackPoses = {
    basic: motion([13,-38,-2.28,-3,1], [26,-27,-.08,4,1], [25,-21,.36,2,1]),
    peck: motion([12,-19,.26,-5,.88], [20,-20,.18,11,.93], [26,-22,-.26,3,1]),
    shell: motion([12,-22,-1.42,-1,.84], [18,-18,-1.55,0,.74], [19,-22,-1.28,0,.89]),
    charge: motion([5,-19,-3.38,-4,.85], [9,-20,-3.11,9,.83], [25,-26,-.29,7,.94]),
    ember: motion([13,-44,-2.18,-4,1.03], [28,-29,-.19,7,.94], [31,-21,.38,4,.92]),
    frost: motion([16,-42,-1.71,-3,1.02], [27,-15,.28,5,.82], [25,-18,.12,2,.87]),
    storm: motion([20,-30,-1.08,-4,.89], [16,-43,-1.54,0,1.06], [19,-38,-1.46,-2,1.02]),
    drain: motion([13,-27,-2.12,-3,1], [28,-29,-.02,3,.93], [9,-23,-2.63,-2,.98]),
    meteor: motion([16,-40,-1.39,-4,1.03], [27,-27,.13,3,.89], [22,-23,.24,0,.92]),
    gravity: motion([11,-44,-2.06,-5,1.03], [28,-17,.29,7,.79], [27,-18,.28,4,.86]),
    nova: motion([13,-32,-1.34,-2,.84], [16,-44,-1.57,0,1.09], [23,-33,-.93,1,1.02]),
    arrows: motion([16,-29,-1.32,-3,.91], [15,-45,-1.61,0,1.08], [24,-33,-1.04,3,1]),
  };

  function weaponPose(phase, form, id) {
    const frames = attackPoses[id] || attackPoses.basic;
    const upper = Math.max(1, frames.findIndex(([time]) => time >= phase));
    const [start, before] = frames[upper - 1];
    const [end, after] = frames[upper];
    const t = (phase - start) / (end - start);
    const [x, y, angle, lean, height] = before.map((value, index) => value + (after[index] - value) * t);
    return { x: x + (form === 2 ? 5 : 0), y: y - (form === 2 ? 6 : 0), angle, lean, height };
  }

  function swordTrail(ctx, phase, form) {
    const outer = [];
    const inner = [];
    for (let index = 0; index < 7; index++) {
      const pose = weaponPose(Math.max(.57, phase - .38 + index * .38 / 6), form, 'basic');
      const dx = Math.cos(pose.angle);
      const dy = Math.sin(pose.angle);
      outer.push([pose.x + dx * 45, pose.y + dy * 45]);
      inner.unshift([pose.x + dx * 34, pose.y + dy * 34]);
    }
    polygon(ctx, '#c6ecfc65', [...outer, ...inner]);
    stroke(ctx, '#e7f7fda0', outer, 1.5);
  }

  function drawSword(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    polygon(ctx, '#2e3048', [[7,-5],[34,-5],[46,0],[34,5],[7,5]]);
    polygon(ctx, '#8099bc', [[8,-3],[34,-3],[42,0],[34,3],[8,3]]);
    polygon(ctx, '#edf5fb', [[9,-3],[34,-3],[42,0],[9,0]]);
    ctx.fillStyle = '#302a3e';
    ctx.fillRect(-12, -4, 19, 8);
    ctx.fillRect(4, -9, 6, 18);
    ctx.fillStyle = '#94523d';
    ctx.fillRect(-9, -2, 15, 4);
    ctx.fillStyle = '#d9a35f';
    ctx.fillRect(-12, -2, 4, 4);
    ctx.fillRect(6, -7, 3, 14);
    ctx.fillStyle = '#ffe4a0';
    ctx.fillRect(6, -7, 3, 3);
    ctx.restore();
  }

  function armedHero(ctx, form, player, reducedMotion) {
    const attack = player.attack;
    const id = attack?.id;
    const phase = attack ? Combat.attackPhase(attack) : 0;
    const pose = weaponPose(phase, form, id);
    if (!attack && (player.guard || player.ward)) pose.angle = -1.32;
    if (id === 'basic' && !reducedMotion && phase > .74 && phase < 1.47) swordTrail(ctx, phase, form);
    if (id && id !== 'basic' && phase > .16 && phase < 1) skillWindup(ctx, id, pose, phase, reducedMotion);
    ctx.save();
    ctx.translate(pose.lean, 0);
    ctx.scale(1, pose.height);
    hero(ctx, 0, 0, form, 2.55);
    ctx.restore();

    const shoulder = [pose.lean + (form === 2 ? 17 : 7), (form === 2 ? -31 : -25) * pose.height];
    const elbow = [(shoulder[0] + pose.x) / 2, Math.max(shoulder[1], pose.y) + 3];
    const arm = [shoulder, elbow, [pose.x, pose.y]];
    stroke(ctx, '#383147', arm, 8);
    stroke(ctx, form === 2 ? '#8f73ae' : form === 1 ? '#ec9e4e' : '#efae55', arm, 5);
    drawSword(ctx, pose.x, pose.y, pose.angle);
    const x = Math.round(pose.x);
    const y = Math.round(pose.y);
    ctx.fillStyle = '#383147';
    ctx.fillRect(x - 4, y - 4, 8, 7);
    ctx.fillStyle = form === 2 ? '#c3a2da' : '#ffd176';
    ctx.fillRect(x - 3, y - 3, 6, 4);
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
  const beetle = [
    '....d...........d....','.....d.........d.....','......ddd...ddd......','...dddvvvvvvvddd.....',
    '..dvlllllllllllvdd...','.dvlvvvvlvvvvllvdkd..','.dvlvvvvlvvvvllvdkkd.','dvvlvvvvlvvvvllvdkld.',
    'dvvvldddldddllvvdkkd.','.ddvvvvvvvvvvvddkkd..','...ddddddddddd.ddd...','...dd..dd..dd..dd....',
  ];
  const flyingFoe = [
    'd.......d...d.......d','.dd....dvdddvd....dd.','..dvdddvvvvvvvdddvd..','...dvvllkvvvkvllvvd...',
    '....dvvlvvvvvlvvd....','.....ddwwwlwwwdd.....','.......ddddddd.......','.........d.d.........',
  ];
  const spittingFoe = [
    '.......ddddddd......','.....ddlvlvlvldd....','....dvvvlvlvvvvd....','...dvvlvvlvvvlvvd...',
    '...dvvvkvvvvvvvd....','..dvvvvvvvvwvd......','...dddwwwwddd.......','.....ddwwddd........',
    '....dwwddwwd........','....dddddddd........',
  ];
  const raccoon = [
    '......ddd........ddd.........','.....dvld........dlvd........','.....dvllddddddddllvd........',
    '.....ddvvvvvvvvvvvvdd........','....dvvvvvllllvvvvvvd........','...dllllkkllllkkllvvld.......',
    '..dvlkkukkllllkkukklvd.......','..dvkkkkkllkkllkkkkkvd.......','..dvvkkkllkkkkllkkkvvd.......',
    '...dvvllllllllllllvvd........','....ddlllkkllklllddd.........','.....dvvvlllllvvd....ddddd...',
    '....ddvvllllllvvdd.ddvvkkvd..','...dvvvllllllllvvddvvkkvvvd..','...dkkvllllllllvkkdkkvvkkd...',
    '...ddvvllllllllvvdkvvkkdd....','....dvvvllllllvvddvvkdd......','....ddvvvllllvvvddddd........',
    '.....dkkkddddkkkd............','.....ddddd..ddddd............',
  ];
  const soldier = [
    '....ddddd.......','...dllllld......','..dllllllld.....','..dvvvvvdld.....',
    '..dvkkvvkdd.....','...dvllvdd...w..','...dddld....ww..','..dwwwvd...ww...',
    '.dwwwwvvdddw....','.dwwwwlvdod.....','.dwwwwlvdod.....','..dwwwvvdd......',
    '...ddddddd......','....dvdvd.......','...ddvdvdd......','...ddddddd......',
  ];
  const warEngine = [
    '........ddddd.................','.......dvlllvd................','.....ddvvlllvd...............',
    '....dvvddvvvddddd............','....dvlvvlllvdvlvddd.........','....dvlvvlllvdvvlvvdddd......',
    '...ddvdddvvvddvvlvvdwwdddddd.','..dvvvvvvdlldvvvlvddvvvvvvvd.','..dvlvlvvdoodvvvlvddwwwwwwvd.',
    '..dvvvvvvdoddvvvlvddvvvvvvvd.','..dvlvlvvdddddvvvlddddddddddd','..dvvvvvvvvvvvvvlvvddd.......',
    '.ddwwwwwwwwwwwwwwwwwdd.......','.dwwwdwdddwdddwdddwdd........','dwwdddwdddwdddwdddwwd........',
    'dwwdvvwddvwddvwddvwwd........','dwwdvvwddvwddvwddvwwd........','.dwwddwddwwdwwwddwwd.........',
    '..dddddddddddddddddd.........',
  ];
  const iceQueen = [
    '.......l...l...l.......','.......vl.vlv.lv.......','.......dvlllvvd........',
    '........dlllld.........','.......dlllllld........','......dllkvkllld.......',
    '......dvllllllvd....w..','.....dvdllllldvd...wlw.','.....dvddldlddvd...wvw.',
    '....dvvvlllllvvvd...ow.','...dvvvvllwllvvvvd..ow.','...dvvdvlwwwlvdvvd..ow.',
    '..dvvddvlllllvddvvd.ow.','..dvvddvvlllwvddvvd.ow.','..dvvvdvvwllvvdvvvd.ow.',
    '.dvvvvdwvvwvvwdvvvvdow.','.dvvvdwvvvlvvvwdvvvdow.','dvvvdwvvvvwvvvvwdvvvdd.',
    'dvvdwvwvvvwlwvwwdvvvd..','dddwvvwvvvwvvvwvvdddd..','.dddddddddddddddddd....',
  ];
  const snowLeopard = [
    '................dd.dd.....','..............ddwldwld....','...dd.........dwllllld....',
    '..dwld...dddddwlklklld....','.dwld.dddwvwwvwwllllldd...','.dwldddwllwwllwwlllwklld..',
    '..dwvwwvwlkwlwklvwlwwlwd..','...ddddwlwwwwwwwwwllddd...','......dwlwwwwwlllwld......',
    '.......dddwwddddwwdd......','........dwdwd..dwdwd......','........ddddd..ddddd......',
  ];

  function foeColors(zone, enemy, hit) {
    const palette = palettes[zone];
    const colors = {
      d: '#242d3f', k: '#2c3347', l: ['#d9f49f','#a7e7c0','#dddff7','#ffc681','#f7b7db'][zone] || palette[2],
      v: ['#8cd36a','#64b595','#a3b9e8','#e78b68','#b96f9e'][zone] || palette[9],
      w: ['#53a884','#458c85','#687eae','#a65c66','#734c8b'][zone] || palette[4],
    };
    if (enemy.final) Object.assign(colors, { d: '#252236', k: '#3f3c51', v: '#928b9a', l: '#f4e9d8', u: '#fff5d6' });
    if (enemy.boss === 'engine') Object.assign(colors, { d: '#312637', k: '#462f43', v: '#a47867', l: '#dfb083', w: '#675668', o: '#ff9c61' });
    if (enemy.boss === 'queen') Object.assign(colors, { d: '#293b62', k: '#443857', v: '#6da9cf', l: '#ecf8f5', w: '#b8ecf5', o: '#78d7e9' });
    if (enemy.sprite === 'soldier') Object.assign(colors, { d: '#363140', k: '#393140', v: '#a5775c', l: '#e9c09a', w: '#73788a', o: '#cd886a' });
    if (hit) colors.v = '#ffcfc4';
    return colors;
  }

  function foe(ctx, x, floor, zone, enemy, hit) {
    const colors = foeColors(zone, enemy, hit);
    const rows = enemy.sprite === 'soldier' ? soldier : enemy.shell ? beetle
      : enemy.kind === 'fly' ? flyingFoe : enemy.kind === 'spit' ? spittingFoe : slime;
    const size = enemy.sprite === 'soldier' ? enemy.kind ? 1.9 : 2.75 : enemy.kind ? 1.75 : 2.8;
    pixels(ctx, rows, colors, x - Math.floor(rows[0].length * size / 2), floor - Math.floor(rows.length * size), size);
  }

  // The outer limbs and weapons are drawn separately so their pose stays readable at battle scale.
  const hornedBody = monster.map((row, index) => index >= 8 && index <= 13 ? '.....' + row.slice(5, -5) : row);
  const raccoonBody = raccoon.map((row, index) => index >= 11 && index <= 17 ? row.slice(0, 18) : row);
  const queenRobe = iceQueen.map((row, index) => index >= 6 && index <= 16 ? row.slice(0, 20) : row);
  const engineHull = warEngine.slice(0, 12).map(row => row.slice(0, 19));
  const engineTracks = warEngine.slice(12);

  function bossLimb(ctx, colors, shoulder, elbow, hand, width = 11) {
    const arm = [shoulder, elbow, hand];
    stroke(ctx, colors.d, arm, width);
    stroke(ctx, colors.v, arm, width - 4);
    ctx.fillStyle = colors.d;
    ctx.fillRect(Math.round(hand[0]) - 6, Math.round(hand[1]) - 5, 12, 10);
    ctx.fillStyle = colors.l;
    ctx.fillRect(Math.round(hand[0]) - 3, Math.round(hand[1]) - 4, 7, 5);
  }

  function drawWarEngine(ctx, colors, pose) {
    const { load, hit, kind, gait } = pose;
    const highAim = kind === 'zone';
    const recoil = kind === 'shot' || highAim;
    const hullX = -5 * load + (recoil ? -9 : 11) * hit;
    const hullY = 4 * load - (highAim ? 9 : 4) * hit + gait * 2;

    pixels(ctx, engineTracks, colors, -45, -25, 3.6);
    if (gait) {
      ctx.fillStyle = '#776378';
      for (let link = 0; link < 8; link++) ctx.fillRect(-43 + link * 10 + gait * 3, -7, 5, 3);
    }
    ctx.save();
    ctx.translate(hullX, hullY);
    pixels(ctx, engineHull, colors, -44, -68, 3.6);
    ctx.translate(13 - (recoil ? 11 * hit : 0), -34);
    const angle = highAim ? -.24 - .7 * load - .82 * hit
      : kind === 'rush' ? -.16 - .65 * load + .44 * hit : -.15 - .24 * load + .18 * hit;
    ctx.rotate(angle);
    polygon(ctx, colors.d, [[-10,-10],[29,-10],[29,-13],[42,-13],[42,13],[29,13],[29,10],[-10,10]]);
    polygon(ctx, colors.w, [[-7,-7],[39,-7],[39,7],[-7,7]]);
    stroke(ctx, colors.l, [[-4,-5],[36,-5]], 3);
    ctx.fillStyle = load || hit ? '#ffd58c' : colors.k;
    ctx.fillRect(35, -4, 6, 8);
    if (recoil && hit > .03) {
      polygon(ctx, '#ff8a59', [[42,-10],[55,-4],[65+hit*12,0],[56,5],[42,10]]);
      polygon(ctx, '#fff0a1', [[42,-5],[55,-2],[63+hit*8,0],[54,3],[42,5]]);
    }
    ctx.restore();
  }

  function queenStaff(ctx, hand, angle, energy) {
    ctx.save();
    ctx.translate(hand[0], hand[1]);
    ctx.rotate(angle);
    stroke(ctx, '#35476f', [[-23,0],[33,0]], 7);
    stroke(ctx, '#a0d5ea', [[-23,-1],[33,-1]], 3);
    polygon(ctx, '#4567a0', [[27,0],[35,-10],[48,-10],[55,0],[48,10],[35,10]]);
    polygon(ctx, energy ? '#e6fcff' : '#9cdcf3', [[32,0],[37,-7],[47,-7],[51,0],[46,7],[37,7]]);
    if (energy) orbit(ctx, '#a5e7fb', 44, 0, 13 + energy * 7, 14 + energy * 8, 0);
    ctx.restore();
  }

  function drawIceQueen(ctx, colors, pose) {
    const { kind, load, hit, gait } = pose;
    const raises = kind === 'zone';
    const cast = kind === 'zone' || kind === 'shot';
    const bodyX = -6 * load + (raises ? 3 : 10) * hit;
    const bodyY = gait * 1.5 + (raises ? -15 * load - 5 * hit : 3 * load - 4 * hit);
    ctx.save();
    ctx.translate(bodyX, bodyY);
    pixels(ctx, queenRobe, colors, -37, -69, 3.3);
    const hand = [21 - 6 * load + (raises ? 5 : 23) * hit, -33 - (raises ? 23 : 13) * load + (raises ? 2 : 4) * hit];
    bossLimb(ctx, colors, [8,-39], [19-3*load,-29-10*load], hand, 10);
    const angle = raises ? -1.5 - .35 * load + .55 * hit : -1.2 - .55 * load + (kind === 'rush' ? 1.87 : 1.28) * hit;
    queenStaff(ctx, hand, angle, cast ? Math.max(load, hit) : 0);
    ctx.restore();
  }

  function drawClawedBoss(ctx, colors, data, pose) {
    const { kind, load, hit, gait, visual } = pose;
    const guard = kind === 'guard';
    const cast = kind === 'shot' || kind === 'zone';
    const rows = data.final ? raccoonBody : hornedBody;
    const size = data.final ? 3.25 : 3;
    ctx.save();
    ctx.translate(-8 * load + (guard ? -6 : 10) * hit, -gait - (cast ? 4 * load : 0) - 3 * hit);
    ctx.scale(1 + .1 * hit - .05 * load, 1 - .13 * load + .06 * hit);
    if (data.final) {
      const spin = visual === 'raccoonTail' ? hit : 0;
      const rear = [-39,-16-load*12];
      const bend = [-52+46*spin,-29-load*13-19*spin];
      const tip = [-41+73*spin,-41+hit*11-27*spin];
      const tail = [[-20,-14], rear, bend, tip];
      stroke(ctx, colors.d, tail, 15);
      stroke(ctx, colors.v, tail, 10);
      for (const [from, to] of [[rear,bend],[bend,tip]]) {
        const x = from[0] + (to[0]-from[0]) * .53;
        const y = from[1] + (to[1]-from[1]) * .53;
        stroke(ctx, colors.k, [[x,y],[x+(to[0]-from[0])*.21,y+(to[1]-from[1])*.21]], 6);
      }
    } else {
      bossLimb(ctx, colors, [-17,-32], [-21-8*load,-24-11*load], [-25-11*load,-21-9*load], 10);
    }
    pixels(ctx, rows, colors, -Math.floor(rows[0].length * size / 2), -Math.floor(rows.length * size), size);
    const hand = [guard ? 27 : 26 - 9*load + (cast ? 12 : 23)*hit, -29 - (cast ? 19 : 11)*load - (guard ? 14 : 0)*hit + (cast ? -9 : 10)*hit];
    bossLimb(ctx, colors, [13,-33], [21-5*load+9*hit,-24-8*load], hand);
    if (hit) {
      for (let claw = 0; claw < 3; claw++) {
        const y = hand[1] - 4 + 4 * claw;
        stroke(ctx, '#fbecd0', [[hand[0]+2,y],[hand[0]+7+hit*5,y-2]], 2);
      }
    }
    if (data.final) pixels(ctx, icons.crown, iconColors, -17, -75, 2);
    if (guard && hit) orbit(ctx, '#d5bcfa', 16, -32, 26, 29, 0);
    ctx.restore();
  }

  function drawBoss(ctx, x, foot, zone, data, enemy, elapsed, reduced) {
    const phase = Combat.enemyAttackPhase(enemy);
    const load = phase !== null && phase < 1 ? phase * phase : 0;
    const hit = phase === null || phase < 1 ? 0 : Math.max(0, 1 - (phase - 1) * 2.5);
    const phaseShift = enemy.phase === 'recover' && !enemy.plan ? enemy.phaseShift || 0 : 0;
    const jump = phaseShift ? Math.min(1, enemy.timer / .8) : 0;
    const retreat = -phaseShift * jump;
    const rush = enemy.plan?.kind === 'rush' ? -(enemy.rushDistance || 0) * hit * .58 : 0;
    const rise = phaseShift && !reduced ? Math.sin(jump * Math.PI) * 18 : 0;
    const gait = enemy.moving && !reduced ? Math.sin(elapsed * 18) : 0;
    const pose = { kind: phase === null ? 'idle' : enemy.plan.kind, visual: enemy.plan?.visual, load, hit, gait };
    const colors = foeColors(zone, data, enemy.hurt > 0);
    ctx.save();
    ctx.translate(Math.round(x + retreat + rush), Math.round(foot - rise));
    ctx.scale(enemy.face, 1);
    if (data.boss === 'engine') drawWarEngine(ctx, colors, pose);
    else if (data.boss === 'queen') drawIceQueen(ctx, colors, pose);
    else drawClawedBoss(ctx, colors, data, pose);
    ctx.restore();
  }

  function drawLeopard(ctx, state, field, camera, reduced) {
    const pet = Combat.petActor(state, field);
    if (!pet) return;
    const colors = { d: '#303745', w: '#a9b8c2', l: '#f3f1e7', k: '#455359', v: '#68717f' };
    const bob = reduced || !field.player.moving || pet.pounce ? 0 : Math.abs(Math.sin(field.elapsed * 24)) * 2;
    ctx.save();
    ctx.translate(Math.round(pet.x - camera), Math.round(pet.y - bob));
    ctx.scale(pet.face * (pet.pounce ? 1.16 : 1), pet.pounce ? .79 : 1);
    pixels(ctx, snowLeopard, colors, -20, -18, 1.5);
    ctx.restore();
  }

  const skillLight = {
    basic: '#fff0b3', peck: '#fce18b', shell: '#e7f0fd', charge: '#72baff', ember: '#ff9c52',
    frost: '#9df7ff', storm: '#ffe468', drain: '#bc9fff', meteor: '#ff7554', gravity: '#c392f0', nova: '#fff1ae', arrows: '#f4daa4',
  };

  function stroke(ctx, color, path, width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let index = 0; index < path.length; index++) {
      const [x, y] = path[index];
      if (index === 0) ctx.moveTo(Math.round(x), Math.round(y));
      else ctx.lineTo(Math.round(x), Math.round(y));
    }
    ctx.stroke();
  }

  function orbit(ctx, color, x, y, radius, height, offset) {
    ctx.fillStyle = color;
    for (let ray = 0; ray < 14; ray++) {
      const angle = offset + Math.PI * 2 * ray / 14;
      ctx.fillRect(Math.round(x + Math.cos(angle) * radius), Math.round(y + Math.sin(angle) * height), ray % 3 ? 3 : 5, 2);
    }
  }

  function wardShape(ctx, color, radius) {
    stroke(ctx, color, [[-radius,-26],[-radius*.65,-48],[0,-55],[radius*.65,-48],[radius,-26],
      [radius*.65,-7],[0,2],[-radius*.65,-7],[-radius,-26]], 3);
  }

  function skillWindup(ctx, id, pose, phase, reduced) {
    const color = skillLight[id];
    if (!color) return;
    ctx.save();
    ctx.globalAlpha *= .34 + phase * .48;
    if (id === 'charge') {
      for (let line = 0; line < 4; line++) {
        const offset = 10 + line * 9;
        const end = -9 - line * 5;
        const start = end - 14 - phase * 27;
        stroke(ctx, line % 2 ? '#d4f0ff' : color, [[start, -offset], [end, -offset-2]], 2);
      }
    } else if (id === 'shell') {
      orbit(ctx, color, 0, -25, 13 + phase * 19, 18 + phase * 9, reduced ? 0 : phase * 1.1);
    } else {
      const tipX = pose.x + Math.cos(pose.angle) * 38;
      const tipY = pose.y + Math.sin(pose.angle) * 38;
      const reach = 5 + phase * 10;
      orbit(ctx, color, tipX, tipY, reach, reach * .73, reduced ? 0 : phase * 2);
      if (id === 'nova' || id === 'storm' || id === 'frost') {
        stroke(ctx, '#fff4d7', [[tipX - reach * .5, tipY], [tipX + reach * .5, tipY]]);
        stroke(ctx, color, [[tipX, tipY - reach * .48], [tipX, tipY + reach * .48]]);
      }
    }
    ctx.restore();
  }

  function meteorShape(ctx, x, y) {
    polygon(ctx, '#982f42', [[x-47,y-72],[x-9,y-44],[x+13,y-14],[x+12,y+5],[x-7,y+10],[x-22,y-8]]);
    polygon(ctx, '#f06a4c', [[x-37,y-56],[x-6,y-31],[x+9,y-9],[x+8,y+4],[x-9,y+6],[x-17,y-8]]);
    polygon(ctx, '#ffb767', [[x-26,y-38],[x+4,y-15],[x+6,y+2],[x-8,y+3]]);
    ctx.fillStyle = '#ffe8a2';
    ctx.fillRect(Math.round(x - 6), Math.round(y - 6), 10, 8);
  }

  function hammerShape(ctx, y) {
    polygon(ctx, '#30233f', [[-32,y-14],[25,y-14],[34,y-6],[34,y+9],[23,y+16],[-28,y+16],[-35,y+9],[-35,y-4]]);
    polygon(ctx, '#614688', [[-28,y-10],[23,y-10],[29,y-5],[29,y+8],[21,y+12],[-27,y+12],[-30,y+7],[-30,y-2]]);
    stroke(ctx, '#c392f0', [[0,y-13],[0,y-49]], 6);
    stroke(ctx, '#e2c4ff', [[-24,y-10],[22,y-10],[29,y-5],[29,y+7]], 3);
    stroke(ctx, '#ad8ad6', [[-22,y+8],[-16,y],[10,y],[17,y+8]], 2);
  }

  function arrowShape(ctx, x, y, direction, down = 1) {
    stroke(ctx, '#5c4b44', [[x-direction*15,y-down*37], [x,y]], 3);
    stroke(ctx, '#fae2ae', [[x-direction*15,y-down*37], [x,y]], 1.6);
    polygon(ctx, '#fff2ce', [[x,y],[x-direction*8,y-down*8],[x+direction*3,y-down*12]]);
  }

  function drawIncomingSkill(ctx, attack, point, camera, reduced) {
    const phase = Combat.attackPhase(attack);
    const id = attack.id;
    if (phase >= 1) return;
    ctx.save();
    ctx.translate(Math.round(point.x - camera), Math.round(point.y));
    ctx.scale(attack.face, 1);
    ctx.globalAlpha = reduced ? .65 : .35 + .6 * phase;
    orbit(ctx, skillLight[id], 0, -2, 23 + phase * 6, 5, 0);
    if (id === 'meteor') {
      const progress = reduced ? .6 : phase;
      meteorShape(ctx, -56 * (1 - progress), -19 - 118 * (1 - progress));
    } else if (id === 'gravity') {
      const progress = reduced ? .62 : phase;
      hammerShape(ctx, -20 - (1 - progress) * 73);
    } else if (id === 'arrows') {
      const progress = reduced ? .6 : phase;
      for (const [x, offset] of [[-40,0], [-15,16], [10,3], [32,21]]) {
        arrowShape(ctx, x - (1 - progress) * 22, -15 - (1 - progress) * 132 - offset, 1);
      }
    } else {
      const spark = -78 + phase * 20;
      stroke(ctx, '#ffdf79', [[-11,spark-17],[3,spark-5],[-3,spark-2],[9,spark+9]]);
      stroke(ctx, '#e8c566', [[9,spark-25],[17,spark-18],[12,spark-15]]);
    }
    ctx.restore();
  }

  function impactSparks(ctx, id, color, progress) {
    const spread = 10 + progress * 23;
    if (id === 'frost') {
      for (let ray = 0; ray < 5; ray++) {
        const x = (ray - 2) * spread / 2;
        const y = -4 - (ray % 3) * spread * .46;
        polygon(ctx, ray % 2 ? color : '#dcfbff', [[x-4,y+2],[x+3,y-8],[x+5,y-2],[x,y+4]]);
      }
    } else if (id === 'storm') {
      stroke(ctx, color, [[-spread,-spread*.55],[-6,-4],[-9,4],[0,3],[spread,spread*.47]], 3);
      stroke(ctx, '#fff6c0', [[2,1],[7,-7],[17,-7]]);
    } else if (id === 'ember' || id === 'meteor' || id === 'gravity') {
      for (let ray = 0; ray < 7; ray++) {
        const angle = Math.PI * (1 + ray / 6);
        ctx.fillStyle = ray % 2 ? color : id === 'gravity' ? '#ead7ff' : '#ffdc91';
        ctx.fillRect(Math.round(Math.cos(angle) * spread), Math.round(Math.sin(angle) * spread * .7), ray % 2 ? 4 : 6, 3);
      }
    } else {
      orbit(ctx, color, 0, 0, spread, 5 + progress * 12, progress);
      ctx.fillStyle = '#fff4d7';
      ctx.fillRect(-2, -2, 4, 4);
    }
  }

  function landedSkill(ctx, id, progress) {
    if (id === 'storm') {
      const bolt = [[14,-102],[-9,-74],[9,-77],[-11,-47],[8,-50],[-8,-25],[0,-14]];
      if (progress < .7) {
        stroke(ctx, '#b98c58', bolt, 8);
        stroke(ctx, '#fff2a1', bolt, 3.5);
        stroke(ctx, '#fff4cb', [[-11,-47],[-31,-35],[-27,-27]]);
        stroke(ctx, '#ffe468', [[8,-50],[28,-48],[23,-35]]);
      }
      orbit(ctx, '#ffeb8e', 0, -9, 13 + progress * 28, 5 + progress * 6, progress);
    } else if (id === 'meteor') {
      if (progress < .33) meteorShape(ctx, 0, -19);
      orbit(ctx, '#ff925a', 0, -6, 15 + progress * 52, 7 + progress * 9, .18);
      impactSparks(ctx, id, '#ff8354', progress);
    } else if (id === 'gravity') {
      if (progress < .52) hammerShape(ctx, -19 + progress * 5);
      orbit(ctx, '#ab7ddc', 0, -5, 22 + progress * 61, 6 + progress * 10, .34);
      impactSparks(ctx, id, '#c59cf0', progress);
    } else if (id === 'arrows') {
      for (const [x, delay] of [[-47,.03], [-25,.11], [-10,0], [12,.07], [34,.14], [51,.24]]) {
        const flight = Math.min(1, Math.max(0, (progress - delay) * 4.3));
        const tip = -6 - (1 - flight) * 47;
        arrowShape(ctx, x - (1 - flight) * 16, tip, 1);
      }
      orbit(ctx, '#fbd398', 0, -6, 21 + progress * 39, 5 + progress * 7, 0);
    }
  }

  function skillEffect(ctx, effect, camera, reduced) {
    const color = skillLight[effect.id];
    if (!color) return;
    const progress = reduced ? .48 : 1 - effect.time / effect.duration;
    ctx.save();
    ctx.translate(Math.round(effect.x - camera), Math.round(effect.y));
    ctx.scale(effect.face, 1);
    ctx.globalAlpha = reduced ? .82 : Math.min(1, (1 - progress) * 2.7);
    if (effect.kind === 'impact' || effect.kind === 'land' || effect.kind === 'heal') {
      if (effect.kind === 'impact') impactSparks(ctx, effect.id, color, progress);
      else if (effect.kind === 'land') landedSkill(ctx, effect.id, progress);
      else {
        for (const [x, offset] of [[-18,0], [1,9], [18,3]]) {
          const y = -offset - progress * 33;
          stroke(ctx, '#a9edbf', [[x-4,y],[x+4,y]], 2);
          stroke(ctx, '#a9edbf', [[x,y-4],[x,y+4]], 2);
        }
      }
      ctx.restore();
      return;
    }

    switch (effect.id) {
      case 'peck': {
        const travel = progress * 22;
        polygon(ctx, color, [[24+travel,-35],[80+travel,-34],[105+travel,-27],[73+travel,-26],[30+travel,-28]]);
        polygon(ctx, '#fff3c0', [[12+travel,-23],[57+travel,-24],[82+travel,-18],[48+travel,-16]]);
        stroke(ctx, '#e49e57', [[32+travel,-42],[60+travel,-42]]);
        break;
      }
      case 'shell':
        wardShape(ctx, color, 21 + progress * 17);
        stroke(ctx, '#9bc5ed', [[-9,-49],[-4,-38],[-12,-32],[-7,-21]]);
        orbit(ctx, '#fff4d5', 0, -26, 21 + progress * 18, 29, 0);
        break;
      case 'charge':
        for (let line = 0; line < 5; line++) {
          const y = -43 + line * 8;
          const drift = progress * 30 - line * 9;
          polygon(ctx, line % 2 ? '#d1f0ff' : color, [[drift-47,y],[drift+53,y-3],[drift+86,y],[drift+50,y+4]]);
        }
        break;
      case 'ember':
        for (let flame = 0; flame < 5; flame++) {
          const rise = Math.max(.2, Math.min(1, .52 + progress * 3.4 - flame * .13));
          const x = 23 + flame * 17 + progress * 11;
          const top = -16 - rise * (19 + (flame % 3) * 9);
          polygon(ctx, flame % 2 ? '#ffd17a' : '#ff7552', [[x-10,-15],[x-5,top+8],[x+3,top],[x+6,top+9],[x+16,top+5],[x+19,-17]]);
          ctx.fillStyle = color;
          ctx.fillRect(x + 9, top - 7, 3, 4);
        }
        break;
      case 'frost':
        for (let shard = 0; shard < 6; shard++) {
          const x = -17 + shard * 22;
          const peak = 13 + ((shard + 1) % 3) * 8 + Math.min(1, progress * 3.1) * 25;
          polygon(ctx, '#509fdb', [[x-10,-7],[x+9,-peak],[x+16,-16],[x+22,-7]]);
          polygon(ctx, color, [[x-7,-8],[x+9,-peak],[x+8,-10]]);
          ctx.fillStyle = '#e8ffff';
          ctx.fillRect(x + 10, -peak - 7, 3, 3);
        }
        break;
      case 'drain':
        orbit(ctx, '#9269d8', 0, -28, 37 + progress * 45, 12 + progress * 14, progress * 4);
        orbit(ctx, color, 0, -30, 25 + progress * 38, 10 + progress * 11, -progress * 4);
        break;
      case 'storm':
      case 'meteor':
      case 'gravity':
        ctx.translate(78, 0);
        landedSkill(ctx, effect.id, progress);
        break;
      case 'nova':
        for (let index = 0; index < 8; index++) {
          const angle = index * Math.PI / 4;
          const radius = 35 + progress * (index % 2 ? 41 : 79);
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius * .62;
          polygon(ctx, index % 2 ? '#eeb862' : color, [[-5,-26],[x,y-26],[8,-28],[5,-23]]);
        }
        orbit(ctx, '#ffea9b', 0, -26, 32 + progress * 85, 18 + progress * 44, .4);
        break;
    }
    ctx.restore();
  }

  function bossEffect(ctx, effect, camera, reduced) {
    const progress = reduced ? .5 : 1 - effect.time / effect.duration;
    const radius = effect.size || 58;
    ctx.save();
    ctx.translate(Math.round(effect.x - camera), Math.round(effect.y));
    ctx.scale(effect.face, 1);
    ctx.globalAlpha = reduced ? .7 : Math.min(1, (1 - progress) * 2.25);
    switch (effect.id) {
      case 'reinforcement':
        orbit(ctx, '#ffd290', 0, -4, 14 + progress * 23, 5 + progress * 4, 0);
        impactSparks(ctx, 'charge', '#ffc687', progress);
        break;
      case 'engineBlast':
        orbit(ctx, '#ffae6e', 0, -3, radius * (.38 + progress * .76), 5 + progress * 10, .18);
        for (const [x, flare] of [[-27,31], [0,71], [24,43]]) {
          polygon(ctx, '#b25548', [[x-20,0],[x-11,-flare*(1-progress*.55)],[x+2,-flare-13],[x+16,-flare*.54],[x+24,0]]);
          polygon(ctx, '#ffd98d', [[x-7,0],[x+1,-flare*(1-progress*.75)],[x+10,0]]);
        }
        impactSparks(ctx, 'meteor', '#fa9a54', progress);
        break;
      case 'engineSweep':
        stroke(ctx, '#ee9a64', [[-29,-13],[-4,-27],[22,-29],[62,-17],[105,-10]], 4);
        stroke(ctx, '#ffdc9d', [[0,-17],[39,-20],[91,-10]], 2);
        orbit(ctx, '#ffb675', 34, -5, 42 + progress*34, 9, 0);
        break;
      case 'queenFall':
        for (const [x, height] of [[-radius*.63,46],[0,91],[radius*.62,52]]) {
          const base = -5 + progress * 8;
          polygon(ctx, '#5b93ca', [[x-14,base],[x-8,base-height*.72],[x+4,base-height],[x+16,base-20],[x+17,base]]);
          polygon(ctx, '#c2f9ff', [[x-14,base],[x+4,base-height],[x+5,base-12],[x-1,base]]);
        }
        orbit(ctx, '#d4f4ff', 0, -10, radius*(.62+progress*.48), 14, .12);
        break;
      case 'queenWave':
        for (let index = 0; index < 4; index++) {
          const x = index*21 + progress*27;
          stroke(ctx, index%2 ? '#d3f9ff' : '#80b8ee', [[x-35,-24],[x-14,-37-index*3],[x+19,-25],[x+44,-13-index*3]], 3);
        }
        break;
      case 'raccoon':
        orbit(ctx, '#e5a5ee', 0, -30, 32+progress*52, 17+progress*12, progress);
        stroke(ctx, '#ffddfa', [[16,-65],[41,-69],[55,-46],[78,-41]], 3);
        break;
      case 'raccoonTail':
        stroke(ctx, '#dfacd9', [[-40,-37],[-21,-63],[18,-73],[57,-57],[81,-25]], 3);
        orbit(ctx, '#ffddfa', 18, -36, 34 + progress * 43, 17, progress);
        break;
      case 'bossSweep':
        ctx.globalAlpha *= Math.max(0, 1 - progress * 1.4);
        polygon(ctx, '#ffba7b8e', [[18,-58],[50,-60],[75,-43],[67,-28],[42,-15],[61,-32],[62,-42],[44,-51]]);
        stroke(ctx, '#ffe5ae', [[49,-55],[70,-43],[67,-32],[56,-24]], 2.5);
        break;
      case 'bossGuard':
        orbit(ctx, '#dfc9ff', 15, -30, 27 + progress * 12, 24 + progress * 9, .23);
        break;
      default:
        orbit(ctx, '#ff9a71', 18, -24, 23+progress*42, 10+progress*11, 0);
        stroke(ctx, '#ffd39a', [[-6,-31],[24,-43],[55,-35],[67,-23]], 3);
    }
    ctx.restore();
  }

  function arena(canvas, landscapeCanvas, zone, form, state, field, reduceMotion) {
    const ctx = canvas.getContext('2d');
    const colors = palettes[zone];
    const { width, height } = canvas;
    const { player, platforms } = field;
    const result = state.battle.result;
    const ground = Combat.ground;
    const camera = Math.round(Math.max(0, Math.min(field.width - width, player.x - width * .42)));
    const playerX = Math.round(player.x - camera);
    const backdropWidth = Math.round(height * 2.45);
    const backdropX = -(Math.round(camera * .32) % backdropWidth);
    ctx.imageSmoothingEnabled = false;
    for (let x = backdropX; x < width; x += backdropWidth) {
      ctx.drawImage(landscapeCanvas, x, 0, backdropWidth, ground + 3);
    }
    ctx.fillStyle = '#18243d25';
    ctx.fillRect(0, 0, width, ground);
    ctx.fillStyle = colors[8];
    ctx.fillRect(0, ground, width, height - ground);
    ctx.fillStyle = colors[7];
    ctx.fillRect(0, ground, width, 14);
    ctx.fillStyle = colors[9];
    ctx.fillRect(0, ground, width, 3);
    for (let x = Math.floor(camera / 17) * 17; x < camera + width; x += 17) {
      const grit = (x / 17 * 31 + zone) % 21;
      ctx.fillStyle = colors[6];
      ctx.fillRect(x - camera, ground + 4 + grit, 3 + grit % 6, 2);
      if (grit % 3 === 0) ctx.fillRect(x - camera, ground - 4, 2, 5);
    }
    for (const [x, span, y] of platforms) {
      ctx.fillStyle = colors[8];
      ctx.fillRect(x - camera + 3, y + 5, span - 6, 10);
      ctx.fillStyle = colors[7];
      ctx.fillRect(x - camera, y, span, 8);
      ctx.fillStyle = colors[9];
      ctx.fillRect(x - camera, y, span, 3);
    }
    const alive = field.enemies.filter(enemy => Combat.enemyHp(state, enemy) > 0);
    const visible = alive.filter(enemy => enemy.x - camera > -85 && enemy.x - camera < width + 85);
    for (const enemy of alive) {
      if (enemy.phase !== 'windup' || result !== 'active' || enemy.plan.kind === 'guard') continue;
      const enemyX = Math.round(enemy.x - camera);
      if (enemy.plan.kind === 'zone') {
        const center = enemy.plan.mark - camera;
        const radius = enemy.plan.radius;
        const color = enemy.plan.visual === 'queenFall' ? '#d3f4ff' : '#ffd28a';
        ctx.fillStyle = enemy.plan.visual === 'queenFall' ? '#92d9ff52' : '#f5a04d60';
        ctx.fillRect(center - radius, ground - 23, radius * 2, 22);
        orbit(ctx, color, center, ground - 4, radius, 8, 0);
        ctx.fillStyle = color;
        ctx.fillRect(center - radius, ground - 4, radius * 2 * (1 - enemy.timer / enemy.plan.windup), 3);
        continue;
      }
      const span = enemy.plan.reach;
      const from = enemy.face < 0 ? enemyX - span : enemyX;
      ctx.fillStyle = enemy.plan.heavy ? '#ff665f70' : '#ffd4836a';
      ctx.fillRect(from, ground - 6, span, 5);
      ctx.fillStyle = '#ffd999';
      ctx.fillRect(from, ground - 7, span * (1 - enemy.timer / enemy.plan.windup), 2);
    }
    for (const shot of result === 'active' ? field.shots : []) {
      const x = Math.round(shot.x - camera);
      if (shot.visual === 'arrow') {
        const direction = Math.sign(shot.velocity);
        stroke(ctx, '#efcd94', [[x-direction*14,shot.y], [x+direction*7,shot.y]], 2);
        polygon(ctx, '#fff1ca', [[x+direction*8,shot.y],[x+direction*3,shot.y-3],[x+direction*3,shot.y+3]]);
        continue;
      }
      const radius = shot.small ? 5 : 8;
      const cold = shot.visual === 'queenWave';
      const shadow = shot.visual === 'raccoon' || shot.visual === 'raccoonTail';
      ctx.fillStyle = cold ? '#619de5' : shadow ? '#9b659a' : shot.small ? '#679d85' : '#d76b5d';
      ctx.fillRect(x - radius, shot.y - 4, radius * 2, 9);
      ctx.fillStyle = cold ? '#bdf7ff' : shadow ? '#f5bbec' : shot.small ? '#b9eaa1' : '#ffcf90';
      ctx.fillRect(x - radius + 2, shot.y - 6, radius + 2, 12);
    }
    const aim = result === 'active' && Combat.skillAim(state, field);
    if (aim) drawIncomingSkill(ctx, player.attack, aim, camera, reduceMotion);
    ctx.fillStyle = '#141b2f72';
    ctx.beginPath();
    ctx.ellipse(playerX, ground + 1, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const enemy of visible) {
      const enemyX = Math.round(enemy.x - camera);
      const data = Combat.enemyData(state, enemy);
      const bob = data.kind === 'fly' && !reduceMotion ? Math.round(Math.sin(field.elapsed * 8 + enemy.x * .02) * 3) : 0;
      const foot = enemy.y + bob;
      if (data.boss || data.elite || data.final) {
        drawBoss(ctx, enemyX, foot, zone, data, enemy, field.elapsed, reduceMotion);
      } else {
        const phase = enemy.leader ? Combat.enemyAttackPhase(enemy) : null;
        const load = phase !== null && phase < 1 ? phase * phase : 0;
        const hit = phase !== null && phase >= 1 ? Math.max(0, 1 - (phase - 1) * 2.5) : 0;
        ctx.save();
        ctx.translate(enemyX + enemy.face * Math.round(12 * hit - 5 * load), foot);
        const direction = data.shell || data.kind === 'spit' || data.sprite === 'soldier' ? enemy.face : 1;
        ctx.scale(direction * (1 + .15 * hit), 1 - .22 * load + .08 * hit);
        foe(ctx, 0, 0, zone, data, enemy.hurt > 0);
        ctx.restore();
      }
      if (!enemy.leader) {
        ctx.fillStyle = '#192233';
        ctx.fillRect(enemyX - 15, foot - 31, 30, 5);
        ctx.fillStyle = '#f58b80';
        ctx.fillRect(enemyX - 14, foot - 30, Math.round(28 * enemy.hp / data.hp), 3);
      }
      if (enemy.phase === 'windup' && result === 'active') {
        const offset = data.final || data.boss ? 100 : enemy.leader ? 84 : 46;
        pixels(ctx, icons.bolt, iconColors, enemyX - 4, foot - offset, 1.4);
      }
    }
    drawLeopard(ctx, state, field, camera, reduceMotion);
    const bob = player.grounded && player.moving && !reduceMotion ? Math.round(Math.abs(Math.sin(field.elapsed * 31)) * 4) : 0;
    ctx.save();
    ctx.translate(playerX, Math.round(player.y) - bob);
    ctx.scale(player.attack?.face || player.face, 1);
    if (player.dash) ctx.globalAlpha = .64;
    else if (player.hurt && !reduceMotion && Math.floor(field.elapsed * 23) % 2) ctx.globalAlpha = .58;
    armedHero(ctx, form, player, reduceMotion);
    ctx.restore();
    if (result === 'active' && (player.guard || player.ward)) {
      ctx.save();
      ctx.translate(playerX, player.y);
      if (player.wardId === 'shell' && player.ward) wardShape(ctx, skillLight.shell, 30);
      else orbit(ctx, (player.ward && skillLight[player.wardId]) || '#a8daee', 0, -26, 29, 31, 0);
      ctx.restore();
    }
    for (const effect of field.effects) {
      if (effect.kind === 'boss') bossEffect(ctx, effect, camera, reduceMotion);
      else skillEffect(ctx, effect, camera, reduceMotion);
    }
  }

  return { icon, landscape, portrait, arena, worldMap, mapLocations };
})();
