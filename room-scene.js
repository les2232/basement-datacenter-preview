/* Original dollhouse art. Positions are measured along the room's two floor axes;
 * the same projection anchors furniture, equipment and the characters' feet. */
(() => {
  'use strict';

  const svgNS = 'http://www.w3.org/2000/svg';
  const width = 332, depth = 286, wallHeight = 148;
  const walls = {
    basement: { top: '#c8a184', left: '#a68471', right: '#876d71', floor: '#b18d76', edge: '#665563', trim: '#e0b390', grout: '#846d69' },
    warehouse: { top: '#afd4db', left: '#7297aa', right: '#516c85', floor: '#84a3a6', edge: '#41586f', trim: '#b1d2d0', grout: '#516b7d' },
    office: { top: '#e8ba99', left: '#b99586', right: '#8a7281', floor: '#a67e6c', edge: '#695765', trim: '#e5b598', grout: '#806658' },
    mall: { top: '#e1aba6', left: '#a67d89', right: '#796476', floor: '#bb9995', edge: '#715568', trim: '#dbc2ab', grout: '#947b82' },
    dam: { top: '#adc5aa', left: '#809b91', right: '#627d7c', floor: '#92a99b', edge: '#4c6968', trim: '#c7c9a5', grout: '#738d85' },
    penthouse: { top: '#eed1b4', left: '#ccab97', right: '#b18f90', floor: '#c7ae98', edge: '#817078', trim: '#ead0ab', grout: '#a28a7b' },
    bunker: { top: '#97a18a', left: '#768472', right: '#69766c', floor: '#899485', edge: '#4a5b56', trim: '#adb198', grout: '#66766d' },
    orbital: { top: '#d9e1d1', left: '#a5b6ba', right: '#8b9da9', floor: '#a6b4b6', edge: '#5d7184', trim: '#cedcd3', grout: '#83959e' },
    volcano: { top: '#b58b82', left: '#836572', right: '#745662', floor: '#926e73', edge: '#523f50', trim: '#bd907a', grout: '#705461' },
  };

  const wood = ['#e2b081', '#ae795f', '#845e57'];
  const walnut = ['#ac806a', '#77565b', '#614751'];
  const metal = ['#78929b', '#516476', '#344452'];
  const cream = ['#f2dbb7', '#cab49d', '#aa938c'];
  const round = n => Math.round(n * 100) / 100;
  const floorPoint = (u, v, h = 0) => [round(.90 * u - .84 * v), round(.39 * u + .42 * v - h)];
  const points = array => array.map(p => p.join(',')).join(' ');
  function poly(p, fill) { return '<polygon points="' + points(p) + '" fill="' + fill + '"/>'; }
  function traced(p, fill, stroke, weight = 1.5) { return '<path d="' + p + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + weight + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function line(x, y, a, b, color, w = 1) { return traced('M'+x+' '+y+'L'+a+' '+b, 'none', color, w); }
  function rect(x,y,w,h,fill,r=0) { return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'; }
  function ellipse(x,y,rx,ry,fill) { return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>'; }
  function group(shape, transform) { return '<g transform="'+transform+'">'+shape+'</g>'; }
  function at(shape, u, v, h=0, scale=1) {
    const [x,y] = floorPoint(u,v,h);
    return group(shape,'translate('+x+' '+y+') scale('+scale+')');
  }
  function tile(u,v,w,d,h,fill) {
    return poly([[u,v],[u+w,v],[u+w,v+d],[u,v+d]].map(p => floorPoint(...p,h)),fill);
  }
  function block(u,v,h,w,d,t,c) {
    const a=floorPoint(u,v+d,h), b=floorPoint(u+w,v+d,h), e=floorPoint(u+w,v,h);
    const A=floorPoint(u,v+d,h+t), B=floorPoint(u+w,v+d,h+t), E=floorPoint(u+w,v,h+t);
    return poly([a,b,B,A],c[1])+poly([b,e,E,B],c[2])+tile(u,v,w,d,h+t,c[0]);
  }
  // Paint on one of the two upright faces, with conventional x-right, y-down coordinates.
  function face(side,u,v,h,art) {
    const [x,y]=floorPoint(u,v,h);
    return group(art,'matrix('+(side==='front'?'.9 .39':'.84 -.42')+' 0 1 '+x+' '+y+')');
  }
  function ground(u,v,x,y,r,w,color) {
    const [a,b]=floorPoint(u,v,r),[c,d]=floorPoint(x,y,r);
    return line(a,b,c,d,color,w);
  }
  function feetShadow(u,v,w,d) {
    return tile(u+4,v+5,w+3,d,0,'#2c22372d')+tile(u+2,v+2,w,d,0,'#30243632');
  }
  function range(n, fn) { return Array.from({length:n},(_,i)=>fn(i)).join(''); }
  function shelving(u,v,w,d,h,levels) {
    const steel=['#93acb1','#697d88','#465968'];
    return block(u,v,0,3,3,h,steel)+block(u+w-3,v,0,3,3,h,steel)
      +levels.map(z=>block(u,v,z,w,d,3,wood)).join('')
      +block(u,v+d-3,0,3,3,h,steel)+block(u+w-3,v+d-3,0,3,3,h,steel);
  }
  function carton(u,v,z,w,d,h) {
    return block(u,v,z,w,d,h,['#ddaa77','#bc896d','#996f62'])
      +tile(u+w*.39,v,w*.17,d,z+h+.15,'#ebcba2')
      +face('front',u,v+d,z+h,rect(w*.39,0,w*.17,h*.34,'#e4bb92')+rect(w*.09,h*.56,w*.2,h*.16,'#efe1bd')+line(w*.09,h*.82,w*.34,h*.82,'#926154',1.3));
  }
  // The extra carton at the edge of the rug is in front of the walkers.
  const frontCarton=[126,263,34,20];
  function packed(u,v,z,w,d,h,top) {
    const arrow=traced('M0 3h8V0l7 6-7 6V9H0Z','#38284b','none');
    const tape=top?'#61f3de':'#ffedab';
    const label=size=>group(rect(-2,-1,19,14,'#fff5d3',1.5)+arrow,'translate('+((size-15)/2)+' '+((h-12)/2)+')');
    return block(u,v,z,w,d,h,['#ffce7c','#df884c','#b75435'])
      +ground(u,v+d,u+w,v+d,z+h,1.6,'#ffedaf')
      +tile(u+w/2-3,v,6,d,z+h,tape)+tile(u,v+d/2-3,w,6,z+h,tape)
      +face('front',u,v+d,z+h,rect(w/2-3,0,6,6,tape)+line(0,h-1,w,h-1,'#873f39',2)
        +(top?label(w):rect(4,8,w-8,5,'#8e4336',2)))
      +face('side',u+w,v+d,z+h,rect(d/2-3,0,6,6,tape)+line(0,h-1,d,h-1,'#803d42',2)
        +(top?rect(6,7,d-12,4,'#703543',2):label(d)));
  }
  // Pack both existing piles in place. The one beside the washer is
  // still visible when a plant hides the front corner on a small phone.
  function movingBoxes() {
    return '<g data-moving-boxes="">'
      +packed(11,224,0,24,22,14,false)+packed(12,225,14,22,20,17,true)
      +packed(275,210,0,29,30,18,false)+packed(276,211,18,27,28,18,true)
      +carton(296,243,0,16,17,12)+tile(296,249,16,5,12,'#61f3de')+'</g>';
  }
  // Pin both the paper and the live drawing above the stairs. A poster
  // leaves only a narrow strip for the plan.
  const planWidth=poster=>poster?57:95;
  const onWallPlan=(poster,art)=>face('side',0,57+planWidth(poster),138,art);
  function expansionPlans(poster) {
    const w=planWidth(poster);
    const diagram=rect(2,3,w,62,'#36183273',2)+rect(-2,-2,w+4,63,'#ffefca',2)
      +rect(0,0,w,59,'#164a94',1)+rect(2,2,w-4,55,'#1763b4',1)
      +range(Math.floor(w/8),i=>line(i*8+4,3,i*8+4,55,'#4085c6',.8))
      +range(7,i=>line(3,5+i*8,w-3,5+i*8,'#4085c6',.8))
      +rect(w/2-20,-4,40,14,'#ffe395',1)+printInk('PLANS',w/2-16,0,1.14,'#482e52')
      +[6,w-6].map(x=>ellipse(x,5,3.8,3.6,'#792441')+ellipse(x,3,3.6,3.6,'#ff664b')+ellipse(x-1,2,1.2,1.2,'#fff2be')).join('');
    return '<g data-expansion-plans="">'+onWallPlan(poster,diagram)+'</g>';
  }
  // Keep the ink in the live SVG so earnings never re-rasterize the room.
  // Each quarter of the move goal fills one room, including partial credit.
  function planInk(poster,percent,ready) {
    const w=planWidth(poster), inset=poster?2:6;
    const rooms=range(4,i=>{
      const split=w/2+(i<2?inset:-inset);
      const x=i%2?split+2:5, y=i<2?14:36;
      const width=i%2?w-5-x:split-2-x;
      const fill=Math.min(1,Math.max(0,percent/25-i));
      const walls=fill===1?'stroke="#0c365f"':'stroke="#d0faff" stroke-dasharray="8 4"';
      const room=rect(0,0,width,18,'#0e4488')
        +rect(0,0,round(width*fill),18,'#80ffe1')
        +'<rect width="'+width+'" height="18" fill="none" stroke-width="2.6" '+walls+'/>'
        +(fill===1?stroke('M5 12V5H'+(width-6),'#24949f',2.5):'');
      return group(room,'translate('+x+' '+y+')');
    });
    const arrow='M-6 0H6M1-5l5 5-5 5';
    const mark=ready
      ? '<g data-move-ready="">'+ellipse(0,0,18,18,'#113563')+ellipse(0,0,15,15,'#ffdc65')
        +stroke('M-8 0l6 6L9-7','#422944',5)+'</g>'
      : stroke(arrow,'#0c365f',6.6)+stroke(arrow,'#ffdc65',3.4);
    return onWallPlan(poster,rooms+group(mark,'translate('+(w-(poster?17:25))+' '+(ready?35:45)+')'));
  }
  function bench(u,v,w,d,h,workshop=false) {
    const legs=workshop?['#60917a','#235448','#17352f']:walnut;
    return feetShadow(u,v,w,d)+[[2,2],[w-6,2],[2,d-6],[w-6,d-6]].map(([x,y])=>block(u+x,v+y,0,4,4,h,legs)).join('')
      +block(u,v,h,w,d,4,wood)+tile(u+2,v+2,w-4,.9,h+4.1,'#f6c796');
  }
  function plant(u,v,k=1) {
    const art=ellipse(0,3,12,5,'#2d273630')+traced('M-8 -9 Q0 -13 8 -9L6 0Q0 4 -6 0Z','#bd7d65','#855968',.8)+ellipse(0,-9,8,3.5,'#e6ac81')
      +traced('M0 -9Q-2 -22 -14 -23Q-12 -13 0 -9Z','#71967b','#48645c',1)
      +traced('M0 -9Q0 -27 10 -32Q14 -22 0 -9Z','#9fb988','#5f8676',1)
      +traced('M0 -9Q7 -25 18 -22Q15 -14 0 -9Z','#619381','#456f65',1)
      +traced('M0 -9Q-11 -19 -8 -33Q1 -30 0 -9Z','#91ac79','#638670',1);
    return at(art,u,v,0,k);
  }

  function shell(loc) {
    const c=walls[loc];
    let art=at(ellipse(0,0,209,59,'url(#room-ground-shadow)'),172,154,-2)
      +block(-4,-4,-14,width+8,depth+8,13,[c.edge,'#584851','#403b49'])
      +tile(0,0,width,depth,0,c.floor);
    if(loc==='mall') {
      for(let i=0;i<8;i++) for(let j=0;j<7;j++) {
        if((i+j)%2===0) art+=tile(i*42,j*42,Math.min(42,width-i*42),Math.min(42,depth-j*42),.1,'#cfb4a3');
      }
    }
    const step=loc==='office'?22:loc==='mall'?42:53;
    for(let u=step;u<width;u+=step) art+=ground(u,0,u,depth,.2,1,c.grout);
    for(let v=step;v<depth;v+=step) {
      if(loc==='office') {
        for(let u=(Math.floor(v/step)%3)*22;u<width;u+=66) art+=ground(u,v,Math.min(width,u+22),v,.2,1,c.grout);
      } else art+=ground(0,v,width,v,.2,1,c.grout);
    }
    art+=tile(0,0,width,depth,.3,'url(#room-floor-light)');
    // Small wear marks follow the floor grain, and the walls cast shadows into the corner.
    for(let i=1;i<25;i++){
      const u=(i*127)%315+3, v=(i*71)%268+2;
      art+=ground(u,v,u+3+(i%6),v,.4,.8,'#f5ddbf33');
    }
    art+=tile(0,0,width,8,.45,'#3e35461c')+tile(0,0,7,depth,.46,'#4031411b');
    art+=block(-6,-6,0,6,depth+6,wallHeight,[c.top,c.edge,c.left])+block(0,-6,0,width,6,wallHeight,[c.top,c.right,c.edge]);
    art+=face('side',0,depth,wallHeight,rect(0,0,depth,wallHeight,'url(#room-wall-light)'))
      +face('front',0,0,wallHeight,rect(0,0,width,wallHeight,'url(#room-wall-shade)'));
    if(loc==='basement'){
      let masonry='';
      for(let y=18;y<wallHeight;y+=24){
        masonry+=line(0,y,330,y,'#534c552e',1.3);
        for(let x=(y%48===18?16:45);x<330;x+=58) masonry+=line(x,y-22,x,y,'#534c5533',1.3);
      }
      art+=face('front',0,0,wallHeight,masonry)+face('side',0,depth,wallHeight,'<g clip-path="url(#room-concrete-clip)">'+masonry+'</g>');
    }
    art+=block(-3,-3,wallHeight,6,depth+6,4,[c.trim,c.edge,c.top])+block(2,-3,wallHeight,width-2,6,4,[c.trim,c.top,c.edge]);
    art+=block(0,0,1,3,depth,7,[c.trim,c.edge,c.edge])+block(3,0,1,width-3,3,7,[c.trim,c.edge,c.edge]);
    return art;
  }

  function windowFrame(w,h,sky) {
    return rect(-3,-3,w+6,h+6,'#574e5b',2)+rect(0,0,w,h,sky)+rect(-5,h,w+10,4,'#d5b698',1);
  }
  function pegboard() {
    let holes='';
    for(let x=4;x<47;x+=6) for(let y=3;y<32;y+=6) holes+=ellipse(x,y,.8,.8,'#80645c');
    return rect(-2,-2,54,40,'#775858',1)+rect(0,0,50,35,'#c59a77',1)+holes
      +rect(7,6,11,14,'#eee3a7')+rect(9,5,4,2,'#c6896c')
      +traced('M28 5v10l-3 2M38 7v12l3 2','none','#657c7b',2.7)+rect(2,29,46,3,'#866458');
  }
  function tournamentFlyer(height) {
    // A small notice board is clamped to the tower-side end of the existing workbench.
    const ink='#3e3352', paper='#fff0c7', accent='#9a4565';
    const poster=traced('M1 1h58v41l-7 7H1Z','#53445455','none')
      +traced('M0 0h58v41l-7 7H0Z',paper,'#584751',1.4)
      +traced('M51 48v-7h7Z','#d4af8b','none')
      +'<text x="29" y="13" text-anchor="middle" textLength="50" lengthAdjust="spacingAndGlyphs" font-family="sans-serif" font-size="7" font-weight="bold" fill="'+ink+'">TOURNAMENT NIGHT</text>'
      +traced('M3 19h4v5h5m-9 5h4v-5 M55 19h-4v5h-5m9 5h-4v-5','none',accent,1.8)
      +traced('M20 18q-5 0-7 7l-2 7q-1 6 4 5l8-6h12l8 6q5 1 4-5l-2-7q-2-7-7-7l-6 2h-6Z',ink,'none')
      +traced('M18 25h7m-3.5-3.5v7','none',paper,2.2)
      +ellipse(39,23,1.9,1.9,'#efac74')+ellipse(35.5,26.5,1.9,1.9,paper)
      +rect(12,40,34,1.4,accent)+ellipse(29,3,2,2,'#8b5260')+ellipse(28.5,2.4,.8,.8,'#d5adb1');
    const stand=block(143,179,height,3,3,29,metal)+block(143,202,height,3,3,29,metal)
      +face('side',147,213,height+71,rect(0,0,60,50,'#766258',1));
    return '<g data-customer-flyer="lan">'+stand+face('side',148,212,height+70,poster)+'</g>';
  }
  function lamp(u,v,h,pendant) {
    let shape=line(0,-h,0,-9,'#5a5158',2.4)+ellipse(0,1,29,29,'url(#room-bulb-glow)');
    if(pendant) shape+=traced('M-14 -1Q-9 -13 0 -12Q9 -13 14 -1Z','#61827c','#4d6362',1)+ellipse(0,-1,14,3,'#f0c192');
    shape+=rect(-3,-10,6,8,'#685e60',1)+ellipse(0,0,4.5,6,'#ffe5a3')+ellipse(-1,-1,1.7,3,'#fff5cf');
    return at(shape,u,v,wallHeight-h);
  }
  // This layer is shared by the room and its PNG. Only the first-shift
  // basement uses it. Keep the strongest light at the laptop bench.
  function nightShell() {
    const halo=(id,color)=>'<radialGradient id="'+id+'"><stop stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>';
    const glow=(id,color,shadow)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+color+'"/><stop offset="1" stop-color="'+shadow+'"/></linearGradient>';
    let art='<defs>'+halo('gold','#ffa749')+halo('ice','#5db8c8')+halo('brass','#e79745')
      +glow('sky','#1b3b54','#6ba7ae')+glow('brick','#38665c','#183a35')
      +glow('paint','#587e69','#294d41')+glow('fascia','#643e2c','#36291f')
      +'<radialGradient id="lamplight" cx=".29" cy=".54" r=".6"><stop stop-color="#ffc069" stop-opacity=".6"/>'
      +'<stop offset=".62" stop-color="#db882f" stop-opacity=".13"/><stop offset="1" stop-color="#231b16" stop-opacity=".28"/></radialGradient></defs>'
      +block(-5,-5,-17,width+10,depth+10,16,['#211e17','url(#fascia)','#30251e'])
      +tile(0,0,width,depth,0,'#3c2a1f');
    const oak=['#885938','#96623f','#875436','#9d6944','#815234'];
    for(let j=0;j<13;j++) {
      const v=j*22;
      for(let u=-((j*47)%108);u<width;u+=108){
        const x=Math.max(u,0),w=Math.min(u+108,width)-x;
        art+=tile(x,v,w-1,21,0,oak[(u+216+j*3)%5])+tile(x,v,w-1,1,.1,'#eeb87c61');
        if(w>45) art+=tile(x+w*.3,v+7,w*.45,.9,.1,'#40231845')+tile(x+9,v+17,w*.27,1,.1,'#efbd8245');
      }
    }
    // The visible cut edge has the same inlaid orange stripe as the walls.
    const stripe=w=>rect(0,2,w,2.3,'#d48040')+rect(0,5,w,1,'#f2bf78');
    art+=face('front',-5,depth+5,-1,stripe(width+10))+face('side',width+5,depth+5,-1,stripe(depth+10))
      +tile(0,0,width,depth,.2,'url(#lamplight)')+tile(0,0,width,13,.3,'#231e1855')+tile(0,0,14,depth,.3,'#231e1855')
      +block(-7,-7,0,7,depth+7,wallHeight,['#c59a66','#1c342e','url(#paint)'])
      +block(0,-7,0,width,7,wallHeight,['#9b764b','url(#brick)','#112b25']);
    let bricks='';
    for(let j=0;j<7;j++) {
      bricks+=rect(0,19+j*20,width,1.6,'#0c272049');
      for(let x=j%2?14:38;x<width;x+=48) bricks+=rect(x,j*20,1.5,20,'#0c27203d');
    }
    const dado=w=>rect(0,99,w,49,'#0b2b26a1')+rect(0,94,w,4,'#cc7336')+rect(0,92,w,1.5,'#deb675');
    art+=face('front',0,0,wallHeight,bricks+dado(width))
      +face('side',0,depth,wallHeight,dado(depth)+range(14,i=>rect(6+i*20,0,1.5,148,'#10271f50'))
        +rect(0,0,125,116,'url(#ice)'))
      +block(-4,-4,wallHeight,8,depth+5,6,['#d7aa72','#624328','#8d552e'])
      +block(4,-4,wallHeight,width-4,8,6,['#e0b577','#764623','#50331f'])
      +block(0,0,0,5,depth,9,['#95653d','#30281c','#553920'])+block(5,0,0,width-5,5,9,['#916644','#49301f','#2b241f'])
      +block(1,1,0,6,6,147,['#cc985b','#674226','#48301d']);
    return '<g data-workshop="basement">'+art+'</g>';
  }

  function nightWindow() {
    const scene=rect(-5,-6,97,55,'#122b26',3)+rect(-2,-2,91,47,'#92a990',2)+rect(0,0,87,43,'url(#sky)')
      +ellipse(63,14,9,9,'#ffe9b5')+ellipse(67,11,7,7,'#355e71')
      +range(11,i=>ellipse(3+(i*37)%80,3+(i*13)%19,i%3?.85:1.5,1,'#fffdea'))
      +traced('M0 28L12 19L24 29L46 20L62 33L78 23L87 27V43H0Z','#375a63','none')
      +traced('M0 37L14 29L29 33L55 28L72 35L87 32V43H0Z','#17373b','none')
      +range(6,i=>rect(6+i*13,36+i%2,3,3,'#ffc670'))
      +rect(41,0,4,43,'#163029')+rect(41,0,1.3,43,'#82b4b0')+rect(-4,43,95,6,'#17332e',1);
    return face('side',0,272,128,scene)+block(0,183,79,11,95,4,['#be9569','#82542e','#4d3523']);
  }

  function lights(packing) {
    let string=traced('M0 0Q81 32 150 0Q231 30 319 0','none','#142722',2.6);
    for(const [x,y] of [[13,5],[40,11],[70,16],[99,15],[125,9],[151,0],[179,8],[209,14],[238,15],[268,13],[298,7]]){
      string+=line(x,y,x,y+5,'#132c26',3.4)+ellipse(x,y+8,12,13,'url(#gold)')
        +ellipse(x,y+8,3,4,'#efa94b')+ellipse(x,y+8,2.1,3,'#ffe6a6');
    }
    const bulbs=face('front',7,0,144,string);
    // The expansion plan takes over the space above the stairs.
    if(packing) return bulbs;
    // Workshop lamp anchored to the side wall, above the folding table.
    const bracket=face('side',0,111,107,rect(0,0,13,22,'#133e34',2)+rect(3,3,7,16,'#c29152',1));
    const arm=traced('M-88 -49l2 -32 21 2 3 21','none','#162b26',6)
      +traced('M-88 -49l2 -32 21 2 3 21','none','#b9965a',2)
      +ellipse(-86,-81,4.5,4.5,'#17312c')+ellipse(-86,-81,2,2,'#eeb972');
    const shade=ellipse(0,10,42,38,'url(#gold)')+rect(-6,-17,12,11,'#743a20',2)
      +traced('M-20 1Q-12 -16 0 -13Q13 -15 20 1Z','#e97932','#442b18',2)
      +traced('M-13 -3q5-7 13-7','none','#ffb661',2)
      +ellipse(0,1,20,4,'#f7bc68')+ellipse(0,2,15,3,'#fff1ba');
    return bulbs+bracket+arm+group(shade,'translate(-62 -58)');
  }

  // A paid match changes the wall on the next render, including older saves.
  function leagueLevel(playtest,location,history) {
    if(playtest!=='first-shift' || location!=='basement') return -1;
    return history?.finals?.completed?3:history?.qualifier?.completed?2:history?.lan?.completed?1:0;
  }

  // The sign is earned in three steps. Plain vector lettering survives the
  // offline PNG export without a network font or an external SVG dependency.
  function leagueSign(level) {
    const lit=level>=2, champion=level===3, gold=champion?'#ffe15f':'#ffae49';
    const cup='M14 11h22q0 21-11 21T14 11ZM14 14H7q0 11 10 11M36 14h7q0 11-10 11M25 32v7m-8 0h16';
    const star='M0 -9l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z';
    let panel=ellipse(85,24,106,55,champion?'url(#gold)':lit?'url(#ice)':'url(#brass)')
      +rect(-3,1,178,55,'#11251d',7)+rect(-3,-3,178,54,champion?gold:lit?'#62ffed':'#d69558',7)
      +rect(0,0,172,48,'#142e25',5)+rect(3,3,166,42,'#234739',4)
      +traced(cup,lit?gold:'none',lit?'#fff3ab':'#e79745',3.4)
      +printInk('LEAGUE',51,15,3.25,champion?'#fffac7':lit?'#77fff4':'#f2d9ae');
    if(champion) panel+=group(traced(star,gold,'#fff7ba',2),'translate(165 -3) scale(1.55)');
    return '<g data-league-sign="'+level+'">'+face('front',31,0,105,panel)+'</g>';
  }

  function nightWall(level,decor,packing) {
    // A spanner, a screwdriver and the same perforated tickets as the counter.
    const board=level ? leagueSign(level) : face('front',57,0,108,
      rect(-3,-3,132,53,'#122f28',3)+rect(0,0,126,45,'#ae7647',2)
      +range(5,j=>range(17,i=>ellipse(6+7*i,6+8*j,1,1,'#654126')))
      +rect(0,42,126,5,'#674625')+rect(0,41,126,2,'#d09a5f')
      +traced('M12 5v8h6V5q11 9.5 0 15v14q-3 6-6 0V20Q2 16 12 5Z','#cfdbc3','#514229',1.6)
      +ellipse(15,33,1.5,1.5,'#314538')
      +line(36,6,36,32,'#bac9ac',3)+rect(31,19,10,17,'#d85d28',3)+rect(33,20,3,12,'#ffac5b',1)
      +ellipse(55,16,8,8,'#245045')+ellipse(55,16,3,3,'#956437')
      +range(2,i=>group(rect(1,2,23,29,'#683f2a')+rect(0,0,23,29,'#ebd5a2')
        +rect(0,22,23,7,'#e58740')+rect(4,7,15,3,'#608474')+rect(4,13,10,2,'#947950')
        +range(5,x=>rect(1+x*4.4,20,2.5,1,'#956437'))+ellipse(12,1,2.5,2.5,'#733921'),
        'translate('+(69+26*i)+' 7) rotate('+(i?5:-7)+' 12 1)')));
    const shelf=block(226,0,101,60,12,4,wood)
      +block(229,2,105,8,8,15,['#ffdc81','#ee7b5a','#963b52'])
      +block(237,2,105,5,8,18,['#f5cf90','#efbd65','#c07a5f'])
      +at(plant(0,0,.84),271,7,105)
      +face('front',239,0,94,traced('M34 -3Q37 35 16 31M30 5q-6 6-10 1M33 15q6 6 12 0','none','#408b88',3)
        +range(6,i=>ellipse(21+(i*17)%24,-4+i*7,4,5,i%2?'#60c19b':'#3d9086')));
    return (decor.window?face('side',0,265,124,windowFrame(73,24,'#183e37')):nightWindow())
      +board+shelf+lights(packing);
  }

  function basement(customers,level=-1,decor={},packing=false) {
    let art=level>=0?nightWall(level,decor,packing):face('side',0,265,124,windowFrame(73,24,'#50596c')+rect(2,3,31,17,'#81919c')+rect(37,3,32,17,'#748596')+line(6,16,17,7,'#a9b7bd',2)+line(40,15,49,7,'#adbec3',1.5)+rect(34,0,3,24,'#463f4c'))
      +face('side',0,150,87,traced('M0 3H61Q67 3 67 10V46','none','#625e66',5)+traced('M0 2H61Q67 2 67 9V46','none','#a6a099',2)+rect(58,40,18,24,'#66616b',1)+rect(60,42,14,19,'#999394')+line(63,53,71,53,'#5f5d66',2))
      +face('front',68,0,107,pegboard())
      +face('front',130,0,125,traced('M0 0H172V45','none','#695a65',4)+traced('M0 0H172V45','none','#b79c91',1.5))
      +face('front',198,1,105,rect(0,0,67,2,'#866864')+rect(5,2,3,5,'#80645d')+rect(57,2,3,5,'#80645d')+rect(12,-12,10,12,'#ac9a88',1)+rect(13,-14,8,3,'#d3bc99')+rect(36,-17,9,17,'#829183',1)+rect(38,-20,5,4,'#aa9a7a'))
      +face('side',0,depth,wallHeight,rect(0,0,depth,wallHeight,'url(#room-lamp-wash)'))
      +lamp(46,64,35,false);
    // The washer sits on rubber feet, with a navy glass drum and a folded towel.
    art+=feetShadow(7,169,37,43)+block(7,169,1,37,43,42,cream)
      +face('front',7,212,43,rect(2,3,32,8,'#a6a5a0',1)+ellipse(28,7,2.3,2.3,'#ede2bd')+ellipse(19,25,12.1,12,'#797782')+ellipse(19,25,9.1,9.3,'#3b4e64')+traced('M13 28q4 5 10 0','none','#83a2a7',2.4))
      +block(11,176,43,23,18,3,['#d99584','#b27270','#9c696b'])+block(13,178,46,18,15,2,['#e3ad98','#ce8c7f','#ae7776'])
      +face('front',174,0,54,rect(0,0,8,10,'#d2b99d',1)+rect(2,2,1,3,'#554c54')+rect(5,2,1,3,'#554c54'));
    // Copper supply pipes and an old cylindrical water heater share the back wall.
    art+=at(ellipse(1,1,19,7,'#45354133')+
      traced('M-6 -60v-12h19v-12M6 -61v-8h12v-15','none','#9b7464',2.6)+
      traced('M-14 -60Q0 -68 14 -60v55Q0 3 -14 -5Z','url(#room-boiler)','#827369',1)+
      ellipse(0,-60,14,4,'#cfc7ac')+ellipse(-3,-61,4,1.5,'#8a8c81')+
      traced('M-14 -46q14 6 28 0M-14 -12q14 6 28 0','none','#a69c87',1)+
      rect(-7,-35,9,9,'#bf9d74',1)+rect(-5,-33,5,2,'#f2d4a0')+ellipse(8,-17,2.1,2.1,'#a97668'),
      297,17,1);
    if(level>=0) return art; // The night wall already carries its own string lights.
    let bulbs=traced('M0 0Q85 25 164 6Q211 23 288 8','none','#6f5c60',1.4);
    for(const [x,y] of [[21,5],[53,10],[85,12],[118,12],[150,8],[183,11],[215,14],[247,13],[279,9]]) {
      bulbs+=line(x,y,x,y+2.4,'#685158',1.1)+ellipse(x,y+4,5.5,5.5,'url(#room-bulb-glow)')+ellipse(x,y+4,1.55,2,'#ffe2a0');
    }
    art+=face('front',12,0,140,bulbs);
    return art;
  }

  function shelfBay(v) {
    const beams=['#98adb1','#73939d','#425f76'], shelves=['#c7b29a','#b18c76','#887375'];
    let s='';
    for(const y of [v,v+70]) s+=block(3,y,0,3,3,109,beams);
    for(const z of [9,49,89]) {
      s+=block(2,v,z,26,75,4,shelves);
      s+=carton(6,v+5,z+4,17,21,19)+carton(6,v+31,z+4,17,14,13);
      if(z!==49)s+=carton(7,v+50,z+4,15,16,16);
    }
    return s+block(26,v,0,3,3,109,beams)+block(26,v+71,0,3,3,109,beams);
  }
  function warehouse(){
    let s='';
    for(let v=24;v<depth;v+=26) s+=face('side',0,v,144,rect(0,0,1.4,136,'#7d9ba7'));
    for(let u=13;u<width;u+=33)s+=face('front',u,0,146,rect(0,0,1.6,139,'#677e95'));
    s+=face('front',132,0,122,windowFrame(102,40,'#99c5d0')+traced('M0 27l15-11 12 4 17-12 9 8 11-3 26 14 12-7v20H0Z','#7195a6','none')+traced('M0 31l14-7 11 4 20-9 15 6 17-4 25 13v6H0Z','#d1e0d6','none')+rect(49,0,4,40,'#536c82'))
      +face('front',17,0,130,rect(0,0,87,7,'#405c76',2)+rect(4,3,78,3,'#d7f2e7',1.5))
      +shelfBay(130)+shelfBay(208);
    for(let n=0;n<4;n++)s+=tile(289,207+n*10,36,5,.5,'#c5b491');
    return s;
  }

  function cityWindow() {
    const w=190,h=76;
    let s=windowFrame(w,h,'url(#room-night)')+ellipse(156,13,6,6,'#f4d49f');
    const heights=[24,32,19,48,29,34,52,41,25,32,17,27];
    heights.forEach((t,i)=>{
      const x=i*16;
      s+=rect(x,h-t,14,t,i%3===0?'#423f60':'#544b69');
      for(let j=0;j<t-7;j+=7) for(let k=0;k<2;k++) if((i+j+k)%3)s+=rect(x+3+k*5,h-t+5+j,2.2,3.4,(i+j)%3?'#ce9f86':'#849eaf');
    });
    for(const x of [0,48,96,144,187])s+=rect(x,0,3,h,'#4b4859');
    return s+rect(0,25,w,2,'#68576a');
  }
  function office(){
    return face('front',104,0,127,cityWindow())
      +face('side',0,243,120,rect(0,0,54,48,'#645761',1)+rect(3,3,48,42,'#f1cead')+traced('M4 40l12-18 9 8 10-17 16 28Z','#8aa18e','none')+ellipse(15,13,5,5,'#dc9779'))
      +face('side',0,156,84,rect(0,0,70,3,'#96766b')+rect(5,-16,4,16,'#876c79')+rect(10,-21,5,21,'#acc2ad')+rect(17,-17,5,17,'#d5a57e')+rect(23,-20,3,20,'#855e66')+rect(45,-7,12,7,'#e9bf9e',2))
      +bench(12,170,44,37,33)+block(16,175,37,18,15,2,cream)+plant(17,230,1.45)
      +lamp(45,48,28,true);
  }
  function mall(){
    function shop(w,sign,color){
      let a=rect(-3,-2,w+6,84,'#5b515e',2)+rect(0,2,w,20,color)+rect(0,24,w,57,'#796c76');
      if(sign) a+=group(traced('M8 1H2Q0 1 0 3V4Q0 6 2 6H6Q8 6 8 8V10Q8 12 6 12H0 M12 12l4-11h2l4 11 M14 8h6 M27 1v11h8 M47 1h-8v11h8 M39 6h6','none','#fff0d1',2.1),'translate('+((w-47)/2)+' 5)');
      else a+=rect(w*.22,10,w*.56,3,'#d9bba6',1);
      for(let i=27;i<81;i+=6) a+=rect(1,i,w-2,1.3,'#a28b91');
      return a+rect(-4,81,w+8,3,'#c2a69d');
    }
    let s=face('front',16,0,108,shop(87,true,'#a96070'))+face('front',125,0,104,shop(113,false,'#79847b'))
        +face('side',0,255,115,rect(0,0,69,70,'#665764',2)+rect(3,3,63,61,'#958087')+rect(7,8,54,11,'#6f6472')+traced('M12 30h16v13h18v11','none','#d3b7a0',3)+ellipse(14,30,3,3,'#e6ae82'));
    // Two stationary rails and stair treads, ascending toward the back of the hall.
    for(let n=0;n<10;n++)s+=block(7,162+n*8,0,32,8,(10-n)*4.8,['#b1a2a1','#8a818b','#696575']);
    for(const u of [5,40]){
      const a=floorPoint(u,161,63),b=floorPoint(u,244,15),c=floorPoint(u,244,4),e=floorPoint(u,161,51);
      s+=poly([a,b,c,e],'#9ca0a1')+line(...a,...b,'#535161',3);
    }
    return s+plant(18,265,1.04);
  }


  // Three spillways, a pipe gallery and a bronze generator share the turbine hall.
  function dam() {
    const water = '#8fd7c8', foam = '#d2f1dc';
    let river = rect(0, 0, 252, 72, '#b7d9cc')
      + traced('M0 29L24 14l18 6 27-16 24 17 31-15 28 13 24-9 34 17 24-15 18 10v22H0Z', '#72958c', 'none')
      + rect(0, 29, 252, 43, '#548e92')
      + traced('M0 36q33-5 68-2t73 0t111-1', 'none', '#abddca', 2);
    for (const x of [10, 89, 168]) {
      river += rect(x, 35, 71, 37, '#627d7d') + rect(x + 3, 38, 65, 5, '#435c62')
        + group(traced('M0 0h61l4 9v22H-3V13Z', water, 'none'), 'translate(' + (x + 5) + ' 41)')
        + range(6, i => line(x + 7 + i * 10, 43, x + 4 + i * 10, 68 - i % 3 * 3, foam, 1.7));
    }
    let pipes = '';
    for (const x of [7, 55, 103]) {
      pipes += rect(x, 0, 35, 87, '#507779', 9) + rect(x + 6, 0, 20, 87, '#79a7a0', 7)
        + rect(x + 9, 2, 4, 81, '#b1c7af', 2)
        + [18, 54, 80].map(y => rect(x - 2, y, 39, 4, '#44676d', 1) + rect(x, y, 32, 1, '#b7c9ad')).join('');
    }
    const generator = ellipse(0, 1, 20, 7, '#314c503b') + rect(-17,-19,34,17,'#486e69')
      + ellipse(0,-3,17,6,'#486e69') + ellipse(0,-19,18,7,'#b5ac79')
      + ellipse(0,-21,14,5,'#608d79') + ellipse(0,-23,5,2.6,'#dec695');
    return face('front', 39, 0, 134, windowFrame(252, 72, water) + river + rect(0, 31, 252, 2, '#d7e2ca'))
      + face('side', 0, 242, 131, pipes)
      + at(generator, 16, 181) + at(generator, 16, 229)
      + face('front', 16, 0, 62, rect(0,0,29,24,'#426067',2) + ellipse(9,9,5,5,'#e8d9a5') + line(9,9,12,6,'#8e6556',1.4)
        + ellipse(21,9,4,4,'#ced6b7') + rect(5,18,16,2,'#80c6a0'));
  }

  function penthouse() {
    function panorama(w, heights) {
      let sky = rect(0, 0, w, 86, 'url(#room-penthouse-dusk)')
        + group(traced('M0 62q29-13 54-7t52-3t67 4t77-6v36H0Z', '#a098a5', 'none'), 'scale('+(w/250)+' 1)');
      for (let i = 0; i < heights.length; i++) {
        const x = i * 21, h = heights[i];
        sky += rect(x, 86 - h, 19, h, i % 2 ? '#706e85' : '#756a7d')
          + range(Math.floor(h / 8), y => rect(x + 3, 89 - h + y * 8, 3, 2.5, '#d7bc9c')
            + rect(x + 12, 89 - h + y * 8, 3, 2.5, '#b4a7a4'));
      }
      for (let x = 0; x < w; x += 43) sky += rect(x, 0, 2.3, 86, '#75626b');
      return sky;
    }
    const left = windowFrame(126, 86, '#e1ab9e') + panorama(126, [12,22,31,15,29,18]);
    const right = windowFrame(250, 86, '#e1ab9e') + panorama(250, [26,17,29,20,34,14,26,22,36,53,27,16])
      + ellipse(176,18,10,10,'#f9d3a8') + line(198,31,198,14,'#756a7d',1.2);
    const sofa = ['#dfac91', '#be8576', '#926977'];
    return face('side', 0, 137, 135, left) + face('front', 7, 0, 135, right)
      + face('side', 0, 268, 124, range(9, i => rect(i*5,0,2.6,96,'#af7c70')))
      + block(9,185,2,24,54,6,walnut) + block(7,184,8,26,57,8,sofa)
      + block(7,184,16,6,57,15,sofa) + block(12,183,16,22,5,9,sofa) + block(12,236,16,22,5,9,sofa)
      + plant(19, 264, 1.5)
      + face('front', 277, 0, 129, rect(0,0,36,43,'#ba986f',1)+rect(2,2,32,39,'#e6c6ad')
        + traced('M4 32q12-29 23-17q4 7-5 11q-10 3-7-12','none','#8e686c',2.6))
      + at(line(0,-46,0,-6,'#9c8174',1.7)+ellipse(0,1,12,7,'#ebbf91')+ellipse(0,1,8,4,'#f9d7ae'),50,61,103);
  }

  function bunker(customers) {
    const olive = '#70846c', pale = '#aeb6a0';
    const blastDoor = rect(0,0,95,111,'#404f50',6) + rect(4,3,87,108,'#829284',5)
      + rect(9,8,77,98,'#596a61',4) + rect(14,13,67,88,olive,3)
      + rect(20,19,56,12,'#465c54',2) + rect(22,22,51,4,'#9ba893',1)
      + ellipse(45,55,18,18,'#4a5a56') + ellipse(45,55,14,14,'#9da691') + ellipse(45,55,11,11,'#5d7063')
      + range(4, i => group(line(45,43,45,67,'#bbc1a6',2.1),'rotate('+(i*45)+' 45 55)'))
      + ellipse(45,55,3.5,3.5,'#d1bd8b')
      + [19,48,83].map(y => rect(2,y,11,6,'#adb49c',1) + rect(81,y,11,6,'#adb49c',1)).join('');
    let plotting = rect(0,0,102,61,'#4e5c54',2)+rect(4,4,94,51,'#b8b595');
    plotting += range(6, i => line(8+i*16,6,8+i*16,53,'#979e86',.8))
      + range(4, i => line(6,9+i*12,96,9+i*12,'#979e86',.8))
      + traced('M8 35l14-5 11-13 12 4 9-9 21 3 16 13-7 8-19 2-11 13-17-4-18 2Z','#929f86','#758771',1)
      + traced('M17 36l17-10 20 9 23-14','none','#b77e65',2)
      + [17,34,54,77].map((x,i)=>ellipse(x,[36,26,35,21][i],2.5,2.5,'#8f6254')).join('');
    const siren=rect(-10,0,20,5,'#5a625a',1)+traced('M-7 0v-8q0-8 7-8t7 8v8Z','#d3916c','#816659',1.3)
      + line(-4,-9,-4,-5,'#f2c093',1.6);
    return (customers ? '' : face('front',49,0,130,blastDoor)) + face('front',169,0,125,plotting)
      + face('side',0,242,126,traced('M0 9h210 M0 16h210','none','#53655e',4)
        + range(6, i=>rect(11+i*37,5,4,16,pale,1)))
      + face('side',0,236,84,rect(0,0,45,35,'#485951',2) + range(6,i=>rect(5,4+i*4.5,35,1.7,'#a2ad98')))
      + face('front',96,0,145,siren)
      + range(3,i=>block(8,174+i*25,0,21,24,10,['#aaa786','#818469','#6a705f']))
      + range(2,i=>block(8,188+i*25,10,20,24,9,['#b4ad91','#929072','#76735e']));
  }

  function orbital(customers) {
    const stars = range(28,i => ellipse((9+i*53)%189, (4+i*29)%65, i%5===0?1.5:.8, i%5===0?1.5:.8, '#e0e9dd'));
    const aperture = 'M15 0H173L190 15V55L174 72H15L0 57V16Z';
    const window = traced(aperture,'#243648','#a9b8b8',8)
      + '<defs><clipPath id="room-cupola"><path d="'+aperture+'"/></clipPath></defs><g clip-path="url(#room-cupola)">'
      + rect(0,0,190,72,'#29374f') + stars
      + traced('M-7 73Q76 5 198 40V86H-7Z','#76aeb9','#bad8da',2.4)
      + traced('M25 72q24-19 54-26l29 5 8 8-21 6-14-4-16 8-25 3zM133 44l29 3 14 8-18 7-11-8-18-2z','#99bd9a','none')
      + traced('M17 71q30-22 59-23m26-4q24-4 49 1m-72 22q20-8 51-4','none','#d5e0d5',2)
      + traced('M36 0l15 24v35L39 74 M156 0l-14 23v33l16 18', 'none','#7a899a',4)
      + '</g>';
    const porthole = ellipse(0,0,21,21,'#6e8290') + ellipse(0,0,17,17,'#b9c4be') + ellipse(0,0,14,14,'#34465e')
      + ellipse(4,-3,2,2,'#c3d8dc') + line(-8,8,-3,5,'#a2c2ca',1.3);
    const lock = rect(0,0,61,84,'#70808d',5)+rect(4,4,53,77,'#c8cec2',4)
      + traced('M14 8h31l5 9v40l-6 12H15l-6-11V16Z','#99a8a8','#697d88',1.8)
      + rect(14,24,30,15,'#586976',4)+rect(16,26,26,10,'#789a9e',3)+rect(18,52,21,4,'#59757d',2);
    return face('front',96,0,131,window) + (customers ? '' : face('side',0,198,130,lock))
      + [74,239].map(v=>face('side',0,v,105,porthole)).join('')
      + face('front',10,0,134,range(3,i=>rect(0,7+i*13,53,6,'#7f9299',3))+rect(3,54,41,2,'#c5d5c7'))
      + [15,282].map(u=>face('front',u,0,142,rect(0,0,30,5,'#cce9db',2))).join('')
      + range(4,i=>tile(276,180+i*15,33,3,.7,'#b0c7c3'));
  }

  function volcano() {
    // A jagged basalt opening looks across the caldera. The tiny lectern faces the lava.
    const opening = 'M0 25l20-17 34 5 27-11 34 7 32-7 27 5 34-5 21 12 29-6 17 19-4 51-42 7-44-3-36 6-42-7-42 4-31-8-33 2z';
    const caldera = traced(opening,'#513c4c','#795864',6)
      + '<defs><clipPath id="room-caldera"><path d="'+opening+'"/></clipPath></defs><g clip-path="url(#room-caldera)">'
      + rect(0,0,277,90,'url(#room-lava-sky)')
      + traced('M0 50l21-12 24 9 26-21 20 15 15-13 15 10 30-27 12 2 17 21 21-7 26 13 24-16 34 21v48H0Z','#594451','none')
      + traced('M0 59l39-9 41 6 77-44 7 2 32 34 28 4 18-9 41 17v24H0Z','#694b51','none')
      + traced('M159 15l-14 15 6 3-29 12 5 6-35 11 58 4-19 8 94 9','none','#e9865c',6.6)
      + traced('M159 15l-14 15 5 3-29 13 4 4-32 12 58 3-19 9 92 9','none','#ffd388',2)
      + '</g>';
    const ribs = range(7,i=>{const h=[54,79,67,97,65,81,55][i];return block(3,95+i*20,0,14,18,h,['#756071','#554653','#433b49']);});
    const lectern = feetShadow(268,213,34,23)+block(264,212,0,38,28,4,['#9c7774','#74586a','#574955'])
      + block(279,223,4,8,7,24,walnut)+block(270,217,28,26,16,3,['#ca9572','#a47369','#79565b'])
      + tile(274,219,12,9,31.2,'#e2c6a2') + at(traced('M0 0q-2-8 5-12l2-1','none','#424452',1.6)+ellipse(7,-13,3,1.7,'#605c67'),289,221,32);
    return face('front',24,0,137,caldera) + ribs + lectern
      + face('side',0,273,124,traced('M0 2l35 14-9 14 32 21-11 12','none','#e49b71',2.2))
      + at(ellipse(0,-20,26,13,'#d3816736')+traced('M-8-25l4-14 4 7 4-14 4 21z','#e89a66','none')
        + traced('M-9-23h18l-5 7h-8z','#bc8e76','#795b62',1)+rect(-2,-16,4,16,'#7b6267'),18,252);
  }

  // Each machine shares a single drawing across its slots. Details sit on the same
  // planes as the furniture, so the monitor lids, vents and lamps stay in perspective.
  function laptop() {
    const screen=block(1,2,1,24,2,17,['#b1b7aa','#546270','#414859'])
      +face('front',2,4.1,17,rect(0,0,22,14,'#263d47',1)+rect(1.3,1.1,19,11,'url(#room-screen)')+line(3,5,11,5,'#b1efc1',.9)+line(3,7,8,7,'#7ddbb1',.8));
    return screen+block(0,4,0,26,15,1.5,['#9da69e','#68787c','#53636d'])
      +tile(2,5,22,6,1.7,'#55626d')+tile(10,14,6,3,1.7,'#bdc0ae');
  }
  // A dock and an external display replace the open lid at each service spot.
  function dock(workshop) {
    const frame=workshop?['#dbc59b','#25453a','#142c27']:['#a5c9d8','#25253f','#434363'];
    return block(7,3,0,12,6,1.7,frame)+block(11,3,1,4,3,8,frame)
      +block(-1,1,5,28,3,20,frame)
      +block(1,10,0,24,9,1.8,frame)+tile(2,11,22,5,2,'#75869c')
      +tile(4,13,18,1,2.1,'#ccd7dc')+tile(18,17,5,1.4,2.1,'#64ffdc');
  }
  function laptopScreen(slot,station,active) {
    // Each display sits on the angled glass of its shared laptop sprite.
    const screen = create('g', {'data-laptop-slot':slot, 'aria-hidden':'true', 'pointer-events':'none'});
    const glass=fill=>rect(1.3,1.1,19,11,fill,.6);
    const panel=art=>station ? face('front',-1,4.1,25,group(art,'scale(1.29 1.42)')) : face('front',2,4.1,17,art);
    const activity=active
      ? traced('M4 3.7l2.5 1.9L4 7.5','none','#214450',1.6)
        +rect(8,4,10,2.8,'#29445740',.6)
        +'<g class="doll-screen-work">'+rect(8,4,10,2.8,'#264553',.6)+'</g>'
        +rect(4,9,10,1.3,'#34646d',.4)
      : traced('M4.2 4.3l2.8 2-2.8 1.9m5.5.1h3.1','none','#29625c',1.5);
    screen.innerHTML = panel(glass('#25343c'))
      + '<g class="doll-laptop-glow">' + ellipse(5,station?-10:-4,24,17,'url(#doll-laptop-halo)')
      + tile(2,5,22,6,1.7,'#baffdb45') + panel(glass('url(#doll-laptop-phosphor)')+activity) + '</g>';
    return screen;
  }
  function tower() {
    let a=block(0,0,0,17,25,33,cream);
    a+=face('front',0,25.1,33,rect(2,3,13,4,'#7f8184',.8)+rect(3,4,9,1,'#bbb9a8')+rect(2,10,12,2,'#a59e91')+ellipse(12,18,1.7,1.7,'#76ae9b')+range(4,i=>rect(3,23+i*1.5,10,.6,'#8a8983')));
    return a+face('side',17.1,24,29,range(5,i=>line(3+i*2,14,3+i*2,23,'#918e86',.8)));
  }
  function wiredTowerBankArt() {
    const steel = ['#adbec0', '#71858b', '#4d5c68'];
    const cases = ['#f2dbb7', '#cfb79b', '#a69188'];
    function computer(u, z) {
      const faceplate = rect(3, 3, 7.5, 2, '#6a7177', .6)
        + rect(3, 6.5, 5.6, 1, '#ac9384')
        + rect(3, 15.5, 7.5, 8, '#485461', .9)
        + range(3, i => rect(4, 17 + i * 2, 5.5, .7, '#909c97'))
        + '<circle class="bank-power-light" cx="8.5" cy="11.5" r="2" fill="#a8f1cb" stroke="#3f706b" stroke-width=".9"/>';
      return '<g class="bank-tower">' + block(u, 1, z, 13, 22, 27, cases)
        + face('front', u, 23.1, z + 27, faceplate) + '</g>';
    }

    let art = feetShadow(-3, -1, 49, 28);
    // The legs, trays and narrow edge accents make this one piece of furniture.
    art += block(-2, 0, 0, 3, 3, 36, steel) + block(42, 0, 0, 3, 3, 36, steel)
      + block(-3, -1, 1, 49, 27, 3, steel)
      + computer(0, 4) + computer(15, 4) + computer(30, 4)
      + block(-2, 23, 1, 3, 3, 34, steel) + block(43, 23, 1, 2, 3, 34, steel)
      + block(-3, -1, 34, 49, 27, 3, steel)
      + face('front', -3, 26.1, 37, rect(1, .4, 46, .75, '#d4c4a7'))
      + computer(0, 37) + computer(15, 37);

    // A low switch, patch leads and a looped cable are exposed on the right.
    art += block(31, 7, 37, 13, 16, 6, ['#8dada7', '#425764', '#364650'])
      + face('front', 31, 23.1, 43, range(5, i => rect(1.3 + i * 2.3, 1.8, 1.8, 1.6, '#dfcd9f', .3)))
      + face('front', 31, 23.3, 43,
        traced('M2 3v6q0 3 3 3h6q4 0 4 4v6', 'none', '#546b74', 1.6)
        + traced('M6.5 3v4q0 2 3 2h3q5 0 5 4v16q0 6-4 6q-3 0-3-3v-3', 'none', '#a46748', 1.9)
        + traced('M6.5 3v4q0 2 3 2h3q5 0 5 4v16', 'none', '#e2a56c', .85));
    return art;
  }
  function rack(){
    let a=block(0,0,0,30,28,64,metal);
    a+=face('front',0,28.1,64,rect(2,2,26,59,'#333e4f',1.2)+range(8,i=>rect(4,5+i*6.6,22,4.8,i%2?'#667684':'#77848a',.8)+rect(6,6.5+i*6.6,11,1,'#394651')+ellipse(22,7.4+i*6.6,1,1,i%3?'#a2d6ac':'#e5b47d')));
    return a+face('side',30.1,26,56,range(5,i=>line(4+i*3,33,4+i*3,46,'#495768',.85)));
  }
  function gpu(){
    let a=block(0,0,0,42,24,3,metal)+block(0,0,3,3,3,25,metal)+block(38,0,3,3,3,25,metal);
    for(let i=0;i<5;i++)a+=block(2+i*7.5,3,4,4,16,14,['#b0ada0','#797984','#394b5a'])
      +face('side',6+i*7.5,18,18,ellipse(7,7,5.5,5.5,'#334550')+ellipse(7,7,3,3,'#77958b')+ellipse(7,7,1.2,1.2,'#41565a'));
    return a+block(0,21,3,3,3,25,metal)+block(38,21,3,3,3,25,metal)+block(0,0,27,42,2,2,metal)+block(0,21,27,42,3,2,metal)+block(0,2,27,3,19,2,metal)+block(38,2,27,3,19,2,metal)
      +face('front',2,24,8,line(0,1,20,1,'#d7ac78',1.5));
  }
  function cluster(){
    let a=block(0,0,0,40,31,70,['#647a83','#3c495c','#2f374a']);
    for(let i=0;i<3;i++){
      a+=face('front',2+i*12,31.2,68,rect(0,0,10,64,'#667883',1)+rect(1,2,8,59,'#293b4c',1)+range(7,j=>rect(2.5,5+j*8,5,2.3,i===1?'#96dac2':'#75aeb7',.6)));
    }
    return a+face('side',40,30,65,rect(4,2,22,53,'#354456',1)+range(6,i=>line(7,5+i*8,23,5+i*8,'#526375',1)));
  }
  function mainframe(){
    const c=['#b2bcc1','#58697e','#41495d'];
    let a=block(0,0,0,34,34,5,c)+block(3,3,5,28,28,67,['#798ca0','#485976','#37495e'])
      +block(0,0,72,34,34,5,c);
    a+=face('front',4,31.2,68,rect(0,0,26,57,'#283e59',2)+traced('M2 3H23L18 15H7Z','#9ee1dc','#6b9aa7',1)
      +traced('M7 16h12l-2 15h-8Z','#d9b587','#ad8b84',1.4)+traced('M9 32h8l-1 13h-6Z','#8ed6d0','#577e9b',1)+line(13,44,13,54,'#e4c3a4',1.5));
    return a+face('side',31.1,29,67,rect(1,1,22,44,'#3c556c',1)+range(6,i=>line(4,6+i*5,19,6+i*5,'#79929e',1.4)));
  }
  // Paired computing spires share a copper backplane and a low service console.
  function exascale() {
    const copper = ['#e4ad85', '#c38370', '#8c5e64'];
    const ceramic = ['#e4d6bd', '#aaa69c', '#778a8e'];
    let art = block(0,0,0,48,28,4,metal);
    function spire(u, height) {
      let s = block(u,1,4,16,16,height,ceramic);
      s += face('front',u+1,17.2,height+2,
        rect(1,1,12,height-5,'#3c555e',1)
        + range(5, i => rect(2,5+i*6,10,2.2,i%2 ? '#77bfb9' : '#c0ddd0',.6)));
      for (const z of [12, height-3]) s += block(u-.5,.5,z,17,17,2,copper);
      return s;
    }
    art += spire(3,38) + spire(29,53)
      + block(1,0,37,8,6,4,copper) + block(9,0,37,24,6,4,copper)
      + block(1,19,4,46,8,8,ceramic)
      + tile(4,20,39,5,12.2,'#384f60')
      + range(6, i => tile(6+i*5,21,3,2.5,12.4,i<4 ? '#a3e3cb' : '#dcab76'));
    return art;
  }
  function fan() {
    return block(0,0,1,22,11,24,['#aec1b0','#839e9b','#677e84'])
      +face('front',0,11.1,25,rect(2,2,18,19,'#455d63',2)+ellipse(11,11,8,8,'#6d8b8c')+ellipse(11,11,5,5,'#3c565f')+range(7,i=>line(4+i*2.3,5,4+i*2.3,18,'#a5b9ae',.7)))
      +block(1,7,0,4,6,1,metal)+block(16,7,0,4,6,1,metal);
  }
  function ac(){
    return block(0,0,0,15,44,21,['#b9c9c7','#b3b5ad','#8c9ba4'])+
      face('side',15.1,43,20,rect(1,1,40,17,'#a1b4b2',2)+range(6,i=>line(4,4+i*2,28,4+i*2,'#586b78',1.1))+rect(32,5,5,4,'#8bd3bf')+ellipse(34,14,1.5,1.5,'#d7d6b9'));
  }
  function liquid(){
    return block(0,0,0,26,29,5,metal)+block(5,4,5,16,18,27,['#8ab7bd','#527e96','#41677c'])
      +face('front',6,22.2,30,rect(0,0,14,21,'#6ab1bc',2)+rect(2,8,10,11,'#80ddc6',2)+line(3,3,3,16,'#b9ecda',1.3))
      +face('side',26,28,8,traced('M0 2q4 -17 14 -19q7 -2 7 12v5','none','#4f9eaa',3));
  }
  const siblingColors=['#cf8c69','#e1ae89','#614b49','#b5cd91'];
  const sysadminColors=['#a6bfba','#ad7c62','#4b4245','#506e77'];
  // The stool stays at the middle desk even when the operator walks away.
  function siblingStool(){
    return ellipse(-1,1,16,4,'#392d3c45')
      +traced('M-11 -11l-2 12M-5 -11l0 8M0 -11l1 13','none','#674f56',2.6)
      +ellipse(-6,-10,9,3,'#785455')+ellipse(-6,-12,9,3,'#c78e66');
  }
  function siblingFace(){
    const [,skin,hair]=siblingColors;
    return ellipse(0,0,6.7,7.3,skin)
      +traced('M-6 4q-5-13 6-13q8 0 8 9l-4-4-6 1-1 6z',hair,'none')
      +traced('M-3 -7q5 -2 9 2','none','#a07a69',1.5)
      +ellipse(4,0,1.2,1.2,'#483d46')+ellipse(3,3,1.8,.9,'#cf806c');
  }
  function siblingStep(stride){
    const [shirt,skin,,pants]=siblingColors;
    return ellipse(0,1,11,3,'#392d3c45')
      +traced(stride?'M-3 -16l-7 14M2 -16l6 15':'M-3 -16l5 7-4 8M3 -16l4 6-5 5','none',pants,4.4)
      +traced(stride?'M-11 -1h5M8 0h5':'M-3 0h5M1 -5h5','none','#534757',3)
      +traced(stride?'M4 -25l6 9 4 -1':'M4 -25l4 12','none','#c68b6b',4)
      +traced('M-7 -16l1 -11q5 -6 13 0l1 12q-8 3-15-1z',shirt,'#6d5154',1)
      +group(siblingFace(),'translate(2 -36)')
      +traced(stride?'M-3 -25l-7 7-1 5':'M-3 -25l3 9 7 2','none',skin,4);
  }
  function siblingAtDesk(working,tapping=false){
    const [shirt,skin,,pants]=siblingColors;
    const legs=working?'M-1 -17l-3 16M5 -17l3 15':'M-5 -14l8 2 -2 11M-1 -15l9 1 2 12';
    const shoes=working?'M-5 0h5M7 -1h5':'M0 0h5M9 -1h5';
    const torso=working?'M-5 -17l3 -10q4 -7 13 -2l-2 14q-7 2-14-2z':'M-12 -13l1 -11q5 -5 13 1l1 11q-6 2-15-1z';
    const farArm=working?'M9 -28l5 1 2 -10 3 -1':'M0 -21l6 4 4 -2';
    const hand=working ? (tapping?'M3 -27l10 2 8 -11h3':'M3 -27l8 4 6 -17h3')
      : (tapping?'M-5 -21l8 1 8 -13h3':'M-6 -21l3 7 10 -1');
    const head=working ? (tapping?'translate(7 -36)':'translate(4 -38)')
      : (tapping?'translate(0 -30)':'translate(-5 -31)');
    return (working?ellipse(2,1,12,3,'#241d3d59'):'')
      +traced(legs,'none',pants,4.5)+traced(shoes,'none','#534757',3)
      +traced(farArm,'none','#c68b6b',3.8)+traced(torso,shirt,'#6d5154',1)
      +group(siblingFace(),head)+traced(hand,'none','#774e47',5.6)+traced(hand,'none',skin,3.9);
  }
  // Use the same piece of kit coming out of the carton and in the crew's hands.
  function setupKit(kind) {
    if(kind==='screen') return rect(-11,-8,22,15,'#20263c',2)+rect(-9,-6,18,11,'#6286a0',1)
      +traced('M-8 3l10-8h4L-4 3Z','#baf5e8','none')+rect(-12,6,24,3,'#98b6d2',1);
    const strip=rect(-10,-4,20,8,'#302742',2)+rect(-9,-3,18,6,'#fff0bd',1)
      +range(3,i=>rect(-7+i*4,-1.6,2.5,3.2,'#39314b',1))+rect(5,-2,3,4,'#e57340',1);
    if(kind==='strip') return strip;
    return ellipse(0,0,10,10,'#3d2c43')+ellipse(0,0,8.4,8.4,'#ff862e')
      +ellipse(0,0,5,5,'#ffe591')+ellipse(0,0,2.5,2.5,'#503e55')
      +stroke('M6 5q5 7 8 1','#462942',3)+rect(11,0,6,6,'#ff9439',1)
      +(kind==='kit'?group(strip,'translate(-2 6)'):'');
  }
  function openCarton(kit) {
    return block(-12,-10,0,24,20,17,['#693e3b','#df884c','#b75435'])
      +traced('M-19 -17l17-9 -7-6 -18 9Z M-2 -26l21 9 6-7 -21-9Z','#ffdc97','#bb6838',1)
      +traced('M-19 -17L2 -8l-6 6 -21-9Z M2 -8l17-9 7 6 -18 9Z','#ffc06c','#934433',1)
      +'<g>'+setupKit(kit)+'</g>';
  }
  function flatCarton() {
    return block(-13,-11,0,26,22,2,['#ffc374','#bd6d41','#974735'])
      +tile(-3,-11,6,22,2.1,'#69dfcd')+ground(-13,0,13,0,2.2,1.3,'#8e4f37');
  }
  // A two-handed load replaces the Sysadmin's toolbox and the Sibling's stool.
  function porter(role,pose) {
    const sibling=role==='sibling', [shirt,skin,hair,pants]=sibling?siblingColors:sysadminColors;
    const bend=pose==='lower', stride=pose.endsWith('2'), empty=pose.startsWith('empty');
    const fit=pose.startsWith('fit'), kit=pose.match(/^(reel|screen|strip|kit)/);
    if(sibling && empty) return siblingStep(stride);
    const legs=fit?'M-3 -15l-3 14M3 -15l3 14':bend?'M-3 -12l-5 4 2 7M2 -12l6 3-1 8'
      :stride?'M-4 -15l-6 14M3 -15l6 14':'M-3 -15l6 7-6 3M3 -15L0 -1';
    const shoes=bend||fit?'M-8 -1h6M5 -1h6':stride?'M-12 -1h6M8 -1h6':'M-2 -5h5M-2 -1h6';
    const head=sibling?siblingFace():ellipse(0,0,7,8,skin)
      +traced('M-7 1q-3-10 7-11q9 0 8 8l-4-4-8 2-1 5Z',hair,'none')
      +rect(1,-3,7,5,'#23374c',1)+rect(3,-2,4,2,'#95d4dc')+line(-4,-2,2,-2,'#23374c',2);
    const arms=fit?(stride?'M5 -24l8 -5 4 -4M-5 -23l6 6 10-9':'M5 -24l8 -3 4 3M-5 -23l7 7 10-6')
      :empty?(stride?'M-5 -23l-6 9M6 -23l6 8':'M-5 -23l7 9M6 -23l-2 8')
      :pose==='open'?'M6 -23l11 -5M-5 -23l2 6 12 -7'
      :'M6 -23l8 7 6 -2M-5 -23l2 9 9 1';
    const body=traced('M-7 -14v-12q6-6 14 0v12Z',shirt,'#54475b',1)
      +group(head,'translate(1 -36)')+stroke(arms,skin,4.8)
      +(kit?group(setupKit(kit[1])+ellipse(-6,6,3,2.6,skin),'translate(12 -19)'):'');
    return ellipse(0,1,12,3,'#30274355')+stroke(legs,pants,5)+stroke(shoes,'#43384a',3.5)
      +group(body,bend?'translate(4 5) rotate(10 0 -14)':fit && stride?'rotate(9 0 -14)':'translate(0 0)');
  }
  // Poses: idle is the original standing figure. walk1/walk2 are the two steps of a
  // stride with the role's kit in hand, work faces the equipment, type is the
  // Little Sibling's second keystroke frame.
  function worker(role,pose='idle'){
    const colors={sibling:siblingColors,sysadmin:sysadminColors,manager:['#a993b4','#d8a182','#785753','#555569']}[role];
    const legs=pose==='walk2'?'M-5 -13l-4 11 -3 1M4 -13l3 11 4 1':'M-5 -13l-1 11 -3 1M4 -13l0 12 4 0';
    const carrying=pose==='walk1'||pose==='walk2';
    let s=ellipse(1,1,10,3.3,'#392d3c30')
      +traced(legs,'none',colors[3],3.4)
      +traced('M-8 -21q4-5 9-4q6 0 7 8l-1 6q-7 2-15-1z',colors[0],'#5e5962',.8)
      +ellipse(.8,-29,6.1,7.1,colors[1])+traced('M-5 -25q-5-13 6-13q8 1 7 9l-3-4-7 1z',colors[2],'none')
      +ellipse(4,-29,1,.9,'#483d46');
    if(role==='manager'){
      if(pose==='work') s+=traced('M4 -34l8 1-2 11-8-1z','#ddbe93','#826d64',1)+traced('M6 -28l2 2 3-4','none','#5f9c6f',1.4)
        +traced('M-3 -21q4-3 8-9','none',colors[1],2.8);
      else s+=traced('M5 -21l7 1-2 11-7-1z','#ddbe93','#826d64',1)+traced('M-3 -21q3 7 8 5','none',colors[1],2.8);
    }
    if(role==='sysadmin'){
      s+=line(0,-29,7,-30,'#343b43',1.6)+traced('M-7 -20l-3 6 5 2','none',colors[1],2.8);
      const toolbox=(x,y)=>rect(x,y,11,7,'#c8685a',1.5)+rect(x,y,11,2,'#e3927a',1)+traced('M'+(x+3)+' '+y+'v-2h5v2','none','#6b4a4c',1.1);
      if(carrying) s+=traced('M-2 -21l7 6 2 4','none',colors[1],2.8)+toolbox(4,-11);
      if(pose==='work') s+=toolbox(9,-6)+traced('M-2 -21l9-3 4-5','none',colors[1],2.8)+line(11,-29,15,-33,'#7f8f98',1.6);
    }
    if(role==='sibling')s+=traced(pose==='type'?'M-3 -21l5 3 8-4':'M-3 -21l5 5 8-2','none',colors[1],2.8)
      +traced('M-8 -14q6 -2 13 2l-1 10-12-2z','#a9816a','#795f5f',1)
      +traced('M-6 -4l-1 7M2 -2v6','none','#68565a',2);
    return s;
  }

  // Walk-in customers: one body in the staff proportions, dressed by the contract they bring.
  // colors: [shirt, skin, hair, trousers]. The item is what they carry in and hand over.
  const visitorLooks={
    photos:  {colors:['#d5b46f','#e8b48f','#a7a2a3','#6f7f99'],item:'shoebox'},
    science: {colors:['#79afc6','#d29a76','#5a4036','#5d6f8e'],item:'tube',kid:true},
    bakery:  {colors:['#d98a86','#c98f6c','#3f3331','#7d6764'],item:'cake',apron:'#f4ece0'},
    lan:     {colors:['#7a68a3','#e0b18f','#2f2b33','#3e3f52'],item:'drink',headset:true},
    qualifier:{colors:['#478e9c','#cc8d77','#34305a','#35274b'],item:'tablet',headset:true},
    finals:  {colors:['#edac52','#cc8d77','#34305a','#35274b'],item:'tablet',headset:true},
    wedding: {colors:['#56606f','#b67c5c','#2b2422','#2f3640'],item:'camera'},
    archive: {colors:['#8c6f84','#efc3a0','#6a4a3a','#4a4250'],item:'files',tie:'#5d6f8e'},
    crunch:  {colors:['#c46a5a','#d5a07e','#2f2a2a','#43495a'],item:'laptop',hood:true},
    lab:     {colors:['#eeede6','#b88566','#3a2f2c','#5a6b78'],item:'clipboard',coat:true},
    training:{colors:['#e1a15a','#e7b897','#5a3d2e','#3d4a5c'],item:'tablet',vest:'#5b7c6e'},
    quarter: {colors:['#3c4356','#d4a184','#2b2626','#353b4b'],item:'briefcase',tie:'#a8424b'},
  };
  function carried(kind,x,y){
    const box=(w,h,fill,lid)=>rect(x-w/2,y-h/2,w,h,fill,1)+(lid?rect(x-w/2,y-h/2,w,2,lid,1):'');
    switch(kind){
      case 'shoebox': return box(11,7,'#cf9f76','#e6c39a');
      case 'tube': return traced('M'+(x-5)+' '+(y-9)+'l9 13','none','#d07b58',3.2)+traced('M'+(x-5)+' '+(y-9)+'l1 1','none','#f3d3a3',3.2);
      case 'cake': return box(10,8,'#f6ead7')+rect(x-1,y-4,2,8,'#d86d7a')+rect(x-5,y-1,10,2,'#d86d7a');
      case 'drink': return rect(x-1.5,y-4,4,7,'#6fc98c',1)+rect(x-1.5,y-4,4,1.5,'#d7efe0',1);
      case 'camera': return box(10,8,'#4c4a55','#6b6976')+ellipse(x+1,y+.5,2.2,2.2,'#2b2c34');
      case 'files': return box(12,9,'#c9a46e','#e3c48e')+rect(x-3,y-1,6,2.5,'#f4ead2');
      case 'laptop': return traced('M'+(x-6)+' '+(y-4)+'h11l1 8h-12z','#5d6873','#3c4650',.8);
      case 'clipboard': return box(8,11,'#c79a6a')+rect(x-3,y-3,6,7,'#fbf3e2')+rect(x-2,y-6,4,2,'#7d6a62');
      case 'tablet': return box(8,11,'#3a3f4a')+rect(x-3,y-4,6,8,'#86c4c6');
      case 'briefcase': return box(12,9,'#76503f','#8f6450')+traced('M'+(x-3)+' '+(y-4.5)+'v-2h6v2','none','#4d3a33',1.3);
    }
    return '';
  }
  function visitor(type,pose='idle'){
    const look=visitorLooks[type]||visitorLooks.photos, [shirt,skin,hair,pants]=look.colors;
    const legs=pose==='walk2'?'M-5 -13l-4 11 -3 1M4 -13l3 11 4 1':pose==='walk1'?'M-5 -13l2 11 -3 1M4 -13l-2 11 4 1':'M-5 -13l-1 11 -3 1M4 -13l0 12 4 0';
    let s=ellipse(1,1,10,3.3,'#392d3c30')+traced(legs,'none',pants,3.4);
    if(look.coat) s+=traced('M-8 -20q-2 10 0 15l15 0q1-8-1-15z',shirt,'#8d8a86',.7);
    s+=traced('M-8 -21q4-5 9-4q6 0 7 8l-1 6q-7 2-15-1z',shirt,'#5e5962',.8);
    if(look.apron) s+=traced('M-3 -21h8l1 14h-10z',look.apron,'#a4968a',.7);
    if(look.vest) s+=traced('M-7 -21l5-2 1 12-7-1z',look.vest,'none');
    if(look.tie) s+=traced('M0 -24l2 5 2-5','#f2ead8','none')+line(2,-21,2,-15,look.tie,1.5);
    if(look.hood) s+=traced('M-7 -31q-4 7 1 10l9 0q4-4 0-10','none',shirt,2.6);
    s+=ellipse(.8,-29,6.1,7.1,skin)+traced('M-5 -25q-5-13 6-13q8 1 7 9l-3-4-7 1z',hair,'none')+ellipse(4,-29,1,.9,'#483d46');
    if(look.headset) s+=traced('M-5 -33q5-9 11 0','none','#2f2f36',1.6)+rect(5,-32,3,5,'#2f2f36',1);
    // Idle and walking carry the item low; the handover pose holds it out.
    const out=pose==='work';
    s+=traced(out?'M-2 -21l8-1 5-2':'M-3 -21l4 6 4 3','none',shirt,2.8)+(out?ellipse(11,-24,1.6,1.6,skin):ellipse(5,-12,1.6,1.6,skin));
    s+=out?carried(look.item,13,-27):carried(look.item,7,-9);
    return look.kid?group(s,'scale(.84)'):s;
  }

  // Each contract's colour and icon, for the customer's request bubble and the job's tag.
  const contractArt={
    sync:{color:'#af5737',glyph:'photo'},
    photos:{color:'#c98f3a',glyph:'laptop'}, science:{color:'#4f8fb0',glyph:'tower'}, bakery:{color:'#c95f6b',glyph:'cake'},
    lan:{color:'#7a62b8',glyph:'fan'}, wedding:{color:'#5a7596',glyph:'rack'}, archive:{color:'#9a7550',glyph:'box'},
    qualifier:{color:'#238c92',glyph:'tower'}, finals:{color:'#b66829',glyph:'rack'},
    crunch:{color:'#c2573f',glyph:'gpu'}, lab:{color:'#3f9488',glyph:'liquid'}, training:{color:'#cf8236',glyph:'cluster'},
    quarter:{color:'#3f5f86',glyph:'mainframe'},
  };
  const pen='fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  const glyphs={
    photo:'<rect x="-5.8" y="-4.6" width="11.6" height="9.2" rx="1" '+pen+'/><circle cx="2.6" cy="-1.6" r=".8"/><path d="M-5 2.5l3.4-3.5 3 3 2-1.5L5 2" '+pen+'/>',
    laptop:'<path d="M-4-4.5h8v5.5h-8zM-6 3h12" '+pen+'/>',
    tower:'<path d="M-3-5.5h6v11h-6zM-1-3h2M-1 3h2" '+pen+'/>',
    cake:'<path d="M-5 5h10v-5h-10zM-4 0v-3h8v3M0-3v-2.5" '+pen+'/>',
    heat:'<path d="M-1.3-5.5a1.3 1.3 0 0 1 2.6 0v6a2.6 2.6 0 1 1-2.6 0Z" '+pen+'/>',
    fan:'<circle r="5" '+pen+'/><path d="M0 0q-3-4 0-4.5M0 0q4 1.5 3.5 4M0 0q-2 3.5-4 1.5" '+pen+'/>',
    rack:'<path d="M-4-5.5h8v11h-8zM-4-2h8M-4 1.5h8" '+pen+'/>',
    box:'<path d="M-5-2.5h10v7h-10zM-5-2.5l1.5-2.5h7l1.5 2.5M-1-2.5v2h2v-2" '+pen+'/>',
    gpu:'<path d="M-5.5-3.5h11v7h-11z" '+pen+'/><circle cx="-2" r="1.8" '+pen+'/><circle cx="2.5" r="1.8" '+pen+'/>',
    liquid:'<path d="M0-5.5q5 5.5 0 10q-5-4.5 0-10" '+pen+'/>',
    cluster:'<path d="M-5-5h4v4h-4zM1-5h4v4h-4zM-5 1h4v4h-4zM1 1h4v4h-4z" '+pen+'/>',
    mainframe:'<path d="M-3.5-6h7v12h-7zM-1.5-3.5h3M-1.5-.5h3M-1.5 2.5h3" '+pen+'/>',
    prep:'<path d="M-3-5h6M-3 5h6M-2.2-5q0 3.5 2.2 5q2.2 1.5 2.2 5M2.2-5q0 3.5-2.2 5q-2.2 1.5-2.2 5" '+pen+'/>',
    power:'<path d="M1-5.5l-4.5 6.5h3.5l-1 5 4.5-6.5h-3.5z" '+pen+'/>',
    staff:'<circle cy="-2.5" r="2.4" '+pen+'/><path d="M-4.5 5q0-4 4.5-4t4.5 4" '+pen+'/>',
    pause:'<path d="M-2-4v8M2-4v8" '+pen+'/>',
    check:'<path d="M-4.5 0l3 3 6-6.5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  // The icon a paused job's tag shows: what stopped it.
  const reasonGlyph={heat:'heat',power:'power',machine:'box',staff:'staff'};

  // Whether a waiting customer can be taken now, has to wait, or needs the player to fix
  // something, from the economy's quote (customerQuote). The economy already separates the two:
  // busy (both job slots used) and capacity (too little share free) clear on their own when a
  // job finishes; every other blocker or condition needs the player. Fixes come first, in the
  // order the player would deal with them; the label lists every cause.
  const FIX_ORDER=['machine','staff','power','heat','income','perk'], WAIT_ORDER=['busy','capacity'];
  function ticketStatus(quote) {
    if(!quote) return {ready:'ok',reason:null,fixes:[],waits:[]};
    const kinds=new Set([...(quote.blockers||[]),...(quote.conditions||[])].map(gap=>gap.kind));
    const fixes=FIX_ORDER.filter(kind=>kinds.has(kind)), waits=WAIT_ORDER.filter(kind=>kinds.has(kind));
    return {ready:fixes.length?'fix':waits.length?'wait':'ok',reason:fixes[0]||waits[0]||null,fixes,waits};
  }
  // The badge on a fix: what to fix. A missing machine shows a box, as on a paused job's tag.
  const fixGlyph={machine:'box',staff:'staff',power:'power',heat:'heat',income:'box',perk:'pause'};

  const studios = {
    basement: { draw: basement, rug: ['#916c69', '#c49b85'] },
    warehouse: { draw: warehouse, rug: ['#68838e', '#acb7a5'] },
    office: { draw: office, rug: ['#9c726e', '#d4ae88'] },
    mall: { draw: mall, rug: ['#a17b86', '#c5a7a1'] },
    dam: { draw: dam, rug: ['#6b8980', '#c7bb8e'] },
    penthouse: { draw: penthouse, rug: ['#927b78', '#dac1a2'] },
    bunker: { draw: bunker, rug: ['#697768', '#b5af8c'] },
    orbital: { draw: orbital, rug: ['#7c8f9f', '#c1d3cd'] },
    volcano: { draw: volcano, rug: ['#785765', '#ba9179'] },
  };
  // Illustration masters for the room and the collection. Printed lettering is
  // drawn as strokes so snapshots and tiny thumbnails never require a font.
  const ink = '#534857', paper = '#f6dfb1', brass = '#d69c66', jade = '#659c8c';
  const silhouette = (d, fill, outline = ink, pen = 1.7) => traced(d, fill, outline, pen);
  const stroke = (d, color = ink, pen = 1.7) => traced(d, 'none', color, pen);
  const letters = {
    A:'M0 5l2-5 2 5M1 3h2', B:'M0 5V0h2q3 1 0 2.5q3 1.5 0 2.5Z',
    C:'M4 1Q0-2 0 2.5T4 4', D:'M0 0v5h1q5-2.5 0-5Z', E:'M4 0H0v5h4M0 2.5h3',
    F:'M0 5V0h4M0 2.5h3', G:'M4 1Q0-2 0 2.5T4 4V3H2', H:'M0 0v5M4 0v5M0 2.5h4',
    I:'M0 0h4M2 0v5M0 5h4', K:'M0 0v5M4 0L0 3l4 2', L:'M0 0v5h4',
    M:'M0 5V0l2 3 2-3v5', N:'M0 5V0l4 5V0', O:'M2 0q2 0 2 2.5T2 5T0 2.5T2 0Z',
    P:'M0 5V0h2q4 1.5 0 3H0', R:'M0 5V0h2q4 1.5 0 3H0m2 0 2 2', S:'M4 .5Q0-1 0 1.5q0 1 2 1t2 1.5q0 2-4 .5',
    T:'M0 0h4M2 0v5', U:'M0 0v3q0 2 2 2t2-2V0', V:'M0 0l2 5 2-5', Y:'M0 0l2 2.5L4 0M2 2.5V5',
  };
  function printInk(word,x,y,scale,color) {
    return group([...word].map((ch,i)=>letters[ch] ? group(stroke(letters[ch], color, .9), 'translate('+(i*6)+' 0)') : '').join(''),
      'translate('+x+' '+y+') scale('+scale+')');
  }

  const printArt = {
    'hang-cat': () => rect(0,0,58,69,'#e5c797') + rect(3,3,52,51,'#9cb79a')
      + ellipse(43,15,8,8,'#edc77e') + stroke('M2 11Q21 16 54 9','#67594f',3)
      + stroke('M48 11l3-5m-5 5-2-4','#67594f',1.6)
      + silhouette('M21 29l1-8 5 4 7-1 5-5 0 10q4 5-2 10l-1 6 2 4q-4 4-7-2l-3-1-2 4q-4 0-4-4l1-7q-5-3-2-10z','#cf875f')
      + stroke('M23 26l-2-13m14 11 1-12','#e4a979',4) + stroke('M35 40q12 0 10-9q0-4 3-2q5 12-10 15','#bb7658',3)
      + ellipse(26,29,1.2,1.3,ink)+ellipse(34,28,1.2,1.3,ink)+stroke('M28 32l2 1 2-2','#704e53',1)
      + printInk('HANG IN',8,56,.88,ink)+printInk('THERE',14,63,.72,ink),
    disrupt: () => rect(0,0,58,69,'#244d59') + ellipse(29,25,15,15,'#d7856b')
      + silhouette('M9 48l16-23 3 8 12-18-5 21 14-3-28 20 5-14Z','#e7ba79','none')
      + stroke('M6 49l15-20m17-14 6-6m-6 13 7-6','#9ec1a8',1.5) + printInk('DISRUPT',5,58,1.18,paper),
    blueprint: () => rect(0,0,58,69,'#4d7089')
      + range(7,i=>line(4+i*8,3,4+i*8,64,'#69889a',.5)) + range(8,i=>line(3,4+i*8,55,4+i*8,'#69889a',.5))
      + stroke('M10 43l14-19 17 3 7 14-15 8-23-6Zm14-19 9 25m-15-18 17 3m3-6 4 9m-32 12h36m-35-2v4m34-4v4','#cde1d5',1.5)
      + printInk('PLAN B',7,56,.92,paper),
    bootstraps: () => rect(0,0,58,69,'#d49378') + ellipse(28,27,19,19,'#ebbb83')
      + silhouette('M17 14l11-3 6 18q1 4 8 4l5 4v6q-16 6-34 0v-6l8-5Z','#6d605d')
      + stroke('M15 41q14 5 31-2','#dba97c',2.6)+stroke('M25 18l7-2m-6 7 8-2m-6 7 7-2',paper,1.8)
      + printInk('BOOT UP',6,57,1.04,ink),
  };

  const propArt = {
    'debug-duck': () => silhouette('M-24-15q5 6 13 4q-4-12 4-18q11-8 18 3q4 6 0 12q13 2 11 9q-3 11-23 9q-21-1-23-19Z','#e8b956')
      + silhouette('M8-19q6 2 15 0q-3 7-14 6Z','#dc8961')+ellipse(6,-23,1.9,2.4,ink)
      + silhouette('M-13-9q7-5 16-1q-6 8-15 4Z','#d7a14e','none') + ellipse(-3,-27,3,1.6,'#f8d883'),
    'stress-ball': () => ellipse(0,-1,16,4,'#44374a38') + ellipse(0,-13,18,16,'#cb8d79') + ellipse(-4,-17,12,10,'#e3a38b')
      + stroke('M-6-16l4 1m6-1 3-2m-8 7q4 2 7-1','#6f595d',2) + stroke('M10-25l3 2','#eed0a2',2),
    'ceo-mug': () => ellipse(0,-1,18,4,'#44374a38') + silhouette('M12-23q19-3 15 9q-2 8-16 7l1-4q9 1 11-5q2-5-10-3Z',brass)
      + silhouette('M-16-26q12-5 30-1l-2 24q-12 6-25-1Z','#eac89c') + ellipse(-1,-26,15,4,'#f8e0b7') + ellipse(-1,-26,12,2.5,'#72514b')
      + printInk('CEO',-10,-18,.93,'#755b59') + stroke('M-9-9q9 3 18 0','#a6856c',1),
    clipboard: () => silhouette('M-20-9l27-21 16 12L-3 3Z','#9b7260') + silhouette('M-16-10L7-27l12 9L-4 0Z','#eddbad','none')
      + silhouette('M1-24l8-6 6 4-8 6Z','#829a95') + stroke('M-8-11l3 1 4-5m1 4 8-6m-8 12 11-8','#708779',1.5),
    cactus: () => group(rect(-9,-35,18,26,'#58947d',8)+stroke('M-7-19q-13 4-13-11m26 15q13 0 12-16','#58947d',8)
      +stroke('M-2-29v18m7-17v14M-19-27l1 5','#a6c291',1.4)+ellipse(6,-35,4,3,'#e5a080')
      +silhouette('M-12-12h25l-4 14q-9 3-17-1Z','#c48868')+rect(-14,-14,28,5,'#dfa580',1),'translate(0 -2)'),
    ficus: () => stroke('M-1-15q2-13 0-27m1 16-12-9m13 6 11-11','#836f57',2.6)
      +[[-14,-34,-24],[14,-40,-30],[0,-47,-53],[-14,-44,-20],[11,-30,-29]].map(([x,y,r],i)=>group(ellipse(0,0,10,5.7,i%2?'#60947a':'#86ab86')+line(-6,1,4,0,'#a6c499',.8),'translate('+x+' '+y+') rotate('+r+')')).join('')
      +silhouette('M-13-16h26l-4 17q-9 4-18-1Z','#a7b4a7')+ellipse(0,-16,13,3,'#657c69')+stroke('M-8-9l1 5','#d8d8ba',2),
    tomato: () => stroke('M-1-2V-53','#a58464',2)+stroke('M-6-12q14-18 0-33m9 18 10-8m-13-3-12-7','#638870',3)
      +[[-12,-37],[13,-33],[-2,-44],[-6,-23],[1,-15]].map(([x,y],i)=>group(ellipse(0,0,7,3,i%2?'#77a57b':'#527f67'),'translate('+x+' '+y+') rotate(-28)')).join('')
      +[[-10,-29],[8,-20],[5,-36]].map(([x,y])=>ellipse(x,y,5,4.5,'#d77f66')+stroke('M'+(x-2)+' '+(y-4)+'l3 2 2-3','#557563',1.4)).join('')
      +silhouette('M-15-10h30l-4 11h-22Z','#b87762')+rect(-16,-13,32,5,'#d39470',1),
    'fairy-lights': () => stroke('M-27-32q23 26 54 0','#66575d',2.2)
      +[[-21,-26],[-12,-21],[-1,-19],[11,-20],[22,-26]].map(([x,y],i)=>line(x,y,x,y+5,ink,1.6)+ellipse(x,y+6,5,5,'#f7c98345')+ellipse(x,y+6,2.5,3.8,i%2?'#f5be83':'#f4daa0')).join('')
      +ellipse(-27,-32,2,2,brass)+ellipse(27,-32,2,2,brass),
    'lava-lamp': () => ellipse(0,0,13,3,'#49354135')+silhouette('M-8-44h16l5 27-6 10H-7l-6-10Z','#c399a7')
      + silhouette('M-9-18q4-11 8-6q9-3 10 2l-4 10H-5Z','#ed9c64','none')+ellipse(2,-32,3.8,6,'#f2b374')+ellipse(-5,-36,2.3,2,'#f2b374')
      +silhouette('M-8-44l3-5H5l3 5Z','#aab2a4')+silhouette('M-7-10H7l5 9q-11 5-24 0Z','#879399')+stroke('M-8-37l-2 9','#edd0c2',1.5),
    chandelier: () => stroke('M0-53v21m-19 5q0 13 19 8q19 4 19-8m-32 9 3 9m19-9-3 9','#c29564',2.4)
      +silhouette('M0-34l5 8-5 7-5-7Z','#b6cdc1')+[[-19,-29],[19,-29],[-10,-9],[9,-9],[0,-15]].map(([x,y])=>silhouette('M'+x+' '+(y-5)+'l3 5-3 5-3-5Z','#e9d5a7','#b99874',1)).join(''),
    'alarm-beacon': () => ellipse(0,-1,15,4,'#756d79')+rect(-15,-8,30,7,'#7c8285',2)+silhouette('M-12-8v-14q0-13 12-13t12 13v14Z','#d8876d')
      +stroke('M-7-24q0-5 5-6','#f4c599',2.7)+rect(-12,-11,24,3,'#a26766')+stroke('M-20-28l-5-3m45 3 5-3M0-42v-4','#d7aa7d',1.5),
    'paper-rocket': () => silhouette('M-13-8l8-24q3-10 10-16l7 4q3 17-3 32L1-4Z','#e8d0a1')
      +silhouette('M-4-29l14 5 1-6-13-5Z','#bf7c69','none')+ellipse(2,-20,4,4,'#729ca1')
      +silhouette('M-11-17l-9 8 1 11 9-11m16 0 4 12 4-12-4-8','#c5836a')+stroke('M-4-3l-2 6m6-5-2 7',brass,2),
    'ice-tray': () => silhouette('M-24-9l27-11 22 6-28 13Z','#a4cecb')+silhouette('M-24-9l21 8v5l-20-7Z','#6b9caa')+silhouette('M-3-1l28-13-1 7L-3 5Z','#537f96')
      +range(3,i=>range(2,j=>{const x=-16+i*8+j*7,y=-9-i*3+j*3;return silhouette('M'+x+' '+y+'l5-2 5 1-5 3Z','#e4e8d7','#74a3af',1);})),
    mannequin: () => ellipse(0,1,13,3,'#786775')+line(0,0,0,-21,'#99785d',2.7)+silhouette('M-3-40h6v4l9 4-4 8q-4 3 0 10l-2 4h-13l-1-4q5-8 1-11l-4-7 8-4Z','#d8b495')
      +stroke('M-1-34l3 5-2 15','#ba947a',1.2)+silhouette('M-11-32l6 3 5 11 6-15 5 3-7 21H-5Z','#8baca0', '#688e87',1.2),
    'snow-globe': () => silhouette('M-11-9q-15-10-6-23q7-10 18-7q16 3 16 17q0 9-9 14Z','#afd1cb')
      +silhouette('M-15-16l11-13 4 7 5-3 10 12-13 4Z','#668e91','none')+silhouette('M-9-23l5-6 4 7-5-2Z',paper,'none')
      +stroke('M-12-27q3-6 9-7','#e3ead5',1.8)+ellipse(9,-29,1.2,1.2,paper)+ellipse(3,-18,1.2,1.2,paper)
      +silhouette('M-12-10l24 0 4 9q-15 5-31-1Z','#b98162')+rect(-6,-5,12,2,brass),
    radio: () => line(4,-18,17,-41,'#9c9b8f',1.4)+ellipse(17,-41,1.5,1.5,'#d8c4a6')
      +silhouette('M-20-25q0-3 3-4l32-2 6 4v26l-37 2-4-3Z','#ad7f65')
      +silhouette('M-16-25l33-2v21l-33 2Z','#c39571','#9c755f',1)+rect(-13,-22,16,14,'#716965',2)
      +range(4,i=>line(-11,-20+i*3,1,-20+i*3,'#a48c71',1))+rect(6,-23,9,5,'#d7cdae',1)
      +ellipse(8,-11,2.7,2.7,'#645c62')+ellipse(14,-11,2,2,'#645c62'),
    satellite: () => line(0,0,1,-15,ink,2)+ellipse(0,1,13,3.4,'#7e8790')
      +stroke('M-15-20l29-5',brass,3)+silhouette('M-24-21l13-4 6 11-13 4Z','#759da8')+silhouette('M9-27l14-4 5 10-14 4Z','#779cae')
      +stroke('M-20-17l13-4m18-2 14-4m-42 3 5 11m29-15 5 10','#b2d5cd',1.1)
      +silhouette('M-6-25l8-4 8 5-2 10-7 3-6-5Z','#dbb276')+silhouette('M-9-37q11 1 16 10q-12 5-16-10Z','#c1cbbd')+line(-6,-34,-10,-41,'#a6b9b3',1.6),
  };


  // These patterns are painted flat and projected onto the floor as a single
  // textile, so the hems and pile meet the workbench feet at every location.
  const fabrics = {
    'rag-rug': () => {
      const yarn=['#d39b80','#b97267','#e5be94','#6c9791','#96b0a1','#c69171','#856878'];
      return rect(0,0,100,80,'#bc927b',2)
        + range(22,i=>rect(2,2+i*3.45,96,2.6,yarn[i%yarn.length],1))
        + range(13,i=>line(3+i*7.7,4,3+i*7.7,76,'#f1d4a832',.85))
        + range(22,i=>line(1,2+i*3.55,-2,3+i*3.55,'#d2b099',1.1)+line(99,2+i*3.55,102,1+i*3.55,'#d2b099',1.1));
    },
    'chair-mat': () => silhouette('M14 1h72l12 12v54L85 79H15L2 66V14Z','#787887','#4c545f',2)
      +stroke('M14 8h70l7 9v46l-9 9H17L9 64V18Z','#ca9379',2)
      +stroke('M31 48q6-16 17-18q17-2 19 16m-36 2 14 8 22-10m-19-16 3 22','#acada9',2)
      +ellipse(48,41,6,4,'#c99c82'),
    'circuit-rug': () => rect(0,0,100,80,'#527471',2)+rect(3,3,94,74,'#71938a',1)
      +[0,1,2,3].map(i=>stroke('M7 '+(12+i*12)+'h'+(18+i*2)+'l9 9h9m49 '+(-17+i*2)+'H73l-8 8h-9','#c9b68b',1.5)).join('')
      +range(4,i=>ellipse(43,21+i*12,2,2,'#dfc699')+ellipse(56,19+i*12,2,2,'#dfc699'))
      +stroke('M37 26h26v29H37Z','#446a69',2)+stroke('M42 31h16v19H42Z','#d3be91',1.4),
    'singed-rug': () => silhouette('M2 2h96v23l-5 7 3 6-5 9 7 5v25H1V59l5-5-5-9Z','#aa796c','#69555a',2)
      +stroke('M7 7h85v11m0 40v12H8V59m0-18V12','#dcaa84',2.5)
      +silhouette('M96 24l-12 9 3 5-9 7 7 8 13 7v-9l-6-5 5-9-3-6Z','#695858','none')
      +stroke('M80 50l-11 9m9-16-10 4m14-11-10-2','#84645e',2.2),
  };

  // Panorama masters are wider than a thumbnail. The same illustration is
  // cropped to each room's own frame; shutters and mullions sit in front.
  function neighborhood() {
    let art=rect(0,0,144,68,'#c9d6bb')+ellipse(27,16,8,8,'#f5d098')
      +silhouette('M0 36q18-20 43-8t55-1t46 4v37H0Z','#8eafa0','none')
      +silhouette('M0 41q29-9 52-3t45-2t47 4v28H0Z','#709282','none');
    for(const [x,y,c] of [[9,43,'#d8b28e'],[34,40,'#d7c6a0'],[65,46,'#e2bd92'],[94,40,'#c7a392'],[119,45,'#e3c392']]){
      art+=rect(x,y,16,15,c)+silhouette('M'+(x-3)+' '+y+'l11-9 11 9Z','#a8786c','none')
        +rect(x+3,y+4,4,5,'#607981')+rect(x+10,y+6,3,9,'#8d6d64');
    }
    return art+silhouette('M0 60q35-4 67-1t77-2v11H0Z','#acb292','none')+stroke('M0 64q33-4 64-1t80-3','#e5ceaa',2);
  }
  function skylineView() {
    let art=rect(0,0,144,68,'#8787a1')+rect(0,29,144,39,'#c9979c')+ellipse(106,22,9,9,'#f1bc96');
    [19,31,25,41,27,16,32,46,24,35,21,18].forEach((h,i)=>{
      const x=i*12, y=68-h;
      art+=rect(x,y,11,h,i%2?'#575b74':'#687186')
        +range(Math.floor((h-4)/6),j=>rect(x+2,y+3+j*6,2.2,2.6,i%3?'#dfbb94':'#a5bfbe')+rect(x+7,y+3+j*6,2.2,2.6,'#d3b49b'));
    });
    return art+line(90,23,90,15,'#605e74',1.5);
  }
  function winterView(){
    return rect(0,0,144,68,'#a3c2ce')+ellipse(105,13,7,7,'#eae2c3')
      +silhouette('M0 40l23-22 16 13 21-23 26 29 17-12 20 12 21-15v40H0Z','#889eae','none')
      +silhouette('M44 25L60 8l14 16-10-3-6 4-3-5Z','#e8e6d9','none')
      +silhouette('M0 53q30-15 61-9t83-4v28H0Z','#e2e7d9','none')
      +[8,18,36,91,118,135].map((x,i)=>group(silhouette('M0 0l-6 12h3l-5 9H7l-4-9h3Z','#688986','none'),'translate('+x+' '+(37-i%3*3)+')')).join('')
      +range(17,i=>ellipse((i*41+6)%144,(i*19+2)%43,1,1,'#f3efd9'));
  }
  function spaceView() {
    return rect(0,0,144,68,'#394562')+range(30,i=>ellipse((i*31+13)%144,(i*17+7)%68,i%3?.7:1.2,i%3?.7:1.2,'#e3d4b4'))
      +ellipse(97,25,12,12,'#d49787')+group('<ellipse cx="0" cy="0" rx="21" ry="3.8" fill="none" stroke="#eec698" stroke-width="2"/>','translate(97 25) rotate(-21)')
      +silhouette('M-4 69q33-37 81 1Z','#81a9ad','#bfd2c4',2)+stroke('M10 61l9-4 8 1 8-5','#a0beb1',2);
  }
  function calderaView() {
    return rect(0,0,144,68,'#c18c89')+ellipse(27,15,7,7,'#ebbb8b')
      +silhouette('M0 40l17-12 19 7 14-16 19 15 16-9 13 7 14-10 32 13v33H0Z','#8c6874','none')
      +silhouette('M0 52l34-12 21 3 27-29 6-1 26 27 30 6v22H0Z','#665968','none')
      +stroke('M86 17l-7 11 4 3-15 8 3 3-17 8 30 3-6 5 21 5','#df986a',4.5)
      +stroke('M86 17l-7 11 4 3-15 8 3 3-17 8 30 3-6 5 21 5','#f7c68a',1.3);
  }
  const views = {suburbs:neighborhood, skyline:skylineView, snowfall:winterView, starfield:spaceView, caldera:calderaView};
  const masterView = {
    poster:'-5 -5 68 79',desk:'-32 -40 65 50',plant:'-32 -58 64 67',
    rug:'-5 -5 110 90',lamp:'-34 -59 68 69',window:'0 0 144 68',shelf:'-33 -52 66 62',
  };
  function illustration(id) {
    const paint = printArt[id] || propArt[id] || fabrics[id] || views[id];
    return paint ? paint() : '';
  }
  function thumbnail(id) {
    const item = window.Economy.DECORATIONS.find(item => item.id === id);
    if (!item) return '';
    return '<svg xmlns="'+svgNS+'" aria-hidden="true" focusable="false" viewBox="'+masterView[item.slot]+'">'+illustration(id)+'</svg>';
  }

  const sideWall = (axis, height) => ({side:'side', u:0, v:axis, height});
  const backWall = (axis, height) => ({side:'front', u:axis, v:0, height});
  // The wide rooms use their real exterior glass. In the two enclosed rooms
  // the same print slides into a backlit picture frame on the interior wall.
  const roomFittings = {
    basement: {poster:sideWall(179,144),window:sideWall(265,124),pane:[73,24],shelf:backWall(245,105),lamp:backWall(33,137)},
    warehouse:{poster:backWall(257,134),window:backWall(132,122),pane:[102,40],shelf:backWall(48,98),lamp:sideWall(110,143)},
    office:   {poster:sideWall(243,123),window:backWall(104,127),pane:[190,76],shelf:sideWall(113,84),lamp:backWall(35,137)},
    mall:     {poster:backWall(263,126),window:sideWall(158,128),pane:[79,42],shelf:sideWall(272,117),lamp:backWall(121,142),interior:true},
    dam:      {poster:sideWall(80,141),window:backWall(39,134),pane:[252,72],shelf:sideWall(274,91),lamp:backWall(309,141)},
    penthouse:{poster:backWall(275,134),window:backWall(7,135),pane:[250,86],shelf:sideWall(193,99),lamp:sideWall(273,142)},
    bunker:   {poster:sideWall(276,119),window:backWall(173,121),pane:[94,51],shelf:backWall(293,101),lamp:sideWall(90,142),interior:true},
    orbital:  {poster:backWall(291,129),window:backWall(96,131),pane:[190,72],shelf:sideWall(79,88),lamp:sideWall(269,143)},
    volcano:  {poster:sideWall(277,138),window:backWall(24,137),pane:[277,90],shelf:sideWall(77,83),lamp:backWall(308,140)},
  };
  function surface(anchor,paint) {
    return face(anchor.side,anchor.u,anchor.v,anchor.height,paint);
  }
  function mountedProp(anchor, paint, scale, down = 0) {
    return at(paint,anchor.u+2,anchor.v+2,anchor.height-down,scale);
  }
  function shelfBoard(anchor,span) {
    const diagonal=anchor.side==='side';
    const u=anchor.u, v=anchor.v, z=anchor.height;
    const w=diagonal?12:span, d=diagonal?span:12;
    const left=diagonal?u:u-span/2, top=diagonal?v-span/2:v;
    return block(left,top,z-3,w,d,3,wood)
      +block(left+2,top+2,z-8,4,4,5,walnut)+block(left+w-6,top+d-6,z-8,4,4,5,walnut);
  }
  function landscape(loc,id) {
    const f=roomFittings[loc], [w,h]=f.pane;
    const scene='<svg width="'+w+'" height="'+h+'" viewBox="0 0 144 68" preserveAspectRatio="xMidYMid slice">'+views[id]()+'</svg>';
    let glass=scene;
    if(loc==='orbital') glass='<g clip-path="url(#room-cupola)">'+scene+stroke('M36 0l15 24v35L39 74 M156 0l-14 23v33l16 18','#82909d',4)+'</g>';
    else if(loc==='volcano') glass='<g clip-path="url(#room-caldera)">'+scene+'</g>';
    else if(f.interior) glass=windowFrame(w,h,'#495860')+scene+rect(2,h-3,w-4,2,'#bba888');
    else if(loc==='office'||loc==='penthouse'){
      const step=loc==='office'?48:43;
      for(let x=0;x<w;x+=step)glass+=rect(x,0,2.8,h,'#635c67');
      if(loc==='office')glass+=rect(0,25,w,2,'#6f6470');
    } else if(loc==='dam')glass+=rect(0,31,w,2,'#d7e2ca');
    else glass+=rect(w/2-1.5,0,3,h,'#625f6c');
    return surface(f.window,glass);
  }

  function floorTextile(id) {
    const [x,y]=floorPoint(47,145,.75);
    return group(fabrics[id](),'matrix(1.224 .5304 -1.176 .588 '+x+' '+y+')');
  }
  function posterAt(loc,id) {
    const scale=loc==='orbital'?.63:.84;
    return surface(roomFittings[loc].poster,group(rect(1.5,2.5,59,70,'#493d512e',1)
      +rect(-1.5,-1.5,61,72,'#7c6664',1)+printArt[id]()
      +rect(-.5,-.5,59,1.3,'#e6c5a3')+rect(.8,1.4,3,2,'#fae4bc',.6)+rect(54,1.4,3,2,'#fae4bc',.6),'scale('+scale+')'));
  }
  function lightAt(loc,id) {
    const anchor=roomFittings[loc].lamp;
    if(id==='fairy-lights') return surface(anchor,group(propArt[id](),'translate(0 30) scale(.75)'));
    if(id==='chandelier') return surface(anchor,ellipse(0,2,4.4,2,'#847577'))+mountedProp(anchor,propArt[id](),.85,46);
    const board={...anchor,height:anchor.height-41};
    return shelfBoard(board,24)+mountedProp(board,propArt[id](),.68);
  }
  // Bake the sRGB light into the pigments when a look is selected. Ambient
  // equipment updates can then repaint the room without any SVG filter surfaces.
  const roomTones = {
    basement:[1,.96,.91], warehouse:[.91,.98,1], office:[1,.95,.94],
    mall:[1,.95,.98], dam:[.94,.99,.93], penthouse:[1,.97,.92],
    bunker:[.91,.94,.84], orbital:[.93,.99,1], volcano:[1,.88,.83],
  };
  function decorLayer(loc,slot,id,art) {
    const tone=roomTones[loc];
    const lit=art.replace(/((?:fill|stroke)="#)([0-9a-f]{6})([0-9a-f]{2})?"/gi, (original,prefix,rgb,alpha='') => {
      const value=parseInt(rgb,16);
      const r=Math.round((value>>>16)*tone[0]);
      const g=Math.round(((value>>>8)&255)*tone[1]);
      const b=Math.round((value&255)*tone[2]);
      return prefix+((r<<16)|(g<<8)|b).toString(16).padStart(6,'0')+alpha+'"';
    });
    return '<g data-decor-slot-art="'+slot+'" data-decor-item="'+id+'">'+lit+'</g>';
  }

  const slotNames={poster:'Wall poster',desk:'Desk item',plant:'Plant corner',rug:'Rug',lamp:'Lamp',window:'Window view',shelf:'Shelf item'};
  const markerPaths={
    poster:'M-6-7H6V7H-6ZM-4 4l3-4 2 2 2-3',
    desk:'M-6-4h9v7q-4 4-9 0Zm9 1q8-1 4 5H3',
    plant:'M-4 2h8L3 7h-6ZM0 2v-8m0 6q-7 0-6-5q6 0 6 5Zm0-3q1-5 6-4q1 4-6 5',
    rug:'M-7-4H7v8H-7Zm-2 0v8M9-4v8m-13-5h8',
    lamp:'M-4-7h8l3 8H-7Zm4 8v5m-4 1h8',
    window:'M-7-6H7V6H-7ZM0-6V6m-7-7H7',
    shelf:'M-8 5H8M-6 1v-7h3v7Zm6 0v-6l3-1 2 6Z',
  };
  function targetAnchors(loc,equipped) {
    const {poster,window:win,pane:[w,h],shelf,lamp:lightSlot}=roomFittings[loc];
    function faceCenter(a,x,y) {
      const offset=a.side==='front'?[x,0]:[0,-x];
      return floorPoint(a.u+offset[0],a.v+offset[1],a.height-y);
    }
    return {
      poster:faceCenter(poster,20,27), desk:loc==='warehouse'?floorPoint(144,177,45):floorPoint(139,207,45),
      plant:floorPoint(301,265,20), rug:floorPoint(92,249,0),
      lamp:faceCenter(lightSlot,0,equipped.lamp==='fairy-lights'?10:24),
      window:faceCenter(win,w/2,h/2), shelf:floorPoint(shelf.u,shelf.v,shelf.height+10),
    };
  }


  // Clip only overlapping touch areas to the halfway line between their pins.
  // In a short phone room, tapping a visible pin must always select that slot.
  function slotHitPolygon(slot, anchors, radius) {
    let corners=[[-radius,-radius],[radius,-radius],[radius,radius],[-radius,radius]];
    const [x,y]=anchors[slot];
    for (const [other,[ox,oy]] of Object.entries(anchors)) {
      if (other===slot) continue;
      const dx=ox-x,dy=oy-y, halfway=(dx*dx+dy*dy)/2;
      const distance=([a,b]) => a*dx+b*dy-halfway;
      let clipped=[],prev=corners[corners.length-1], previous=distance(prev);
      for (const point of corners) {
        const current=distance(point);
        if ((previous<=0)!==(current<=0)) {
          const t=previous/(previous-current);
          clipped.push([prev[0]+t*(point[0]-prev[0]),prev[1]+t*(point[1]-prev[1])]);
        }
        if (current<=0) clipped.push(point);
        prev=point; previous=current;
      }
      corners=clipped;
    }
    return points(corners.map(p=>p.map(round)));
  }

  // Where walk-in customers come in and wait. Each studio gets a doorway, three
  // queue spots on open floor, and a reception spot where the Manager greets new arrivals.
  // tests/customers-room.test.js checks that every spot stays free and reachable with any
  // equipment the studio can hold, with all three customers waiting.
  const customerSpots={
    basement:{door:[12,46],entry:{v:64,width:36,height:72},queue:[[291,69],[309,51],[321,27]],reception:[297,123]},
    warehouse:{door:[12,42],entry:{v:84,width:60,height:82},queue:[[291,69],[309,51],[321,27]],reception:[297,123]},
    office:{door:[9,33],entry:{v:55,width:44,height:76},queue:[[279,57],[297,39],[321,21]],reception:[303,117]},
    mall:{door:[15,51],entry:{v:80,width:58,height:74},queue:[[279,57],[297,39],[321,21]],reception:[303,117]},
    penthouse:{door:[9,45],entry:{v:70,width:50,height:81},queue:[[249,201],[273,195],[309,177]],reception:[321,273]},
    dam:{door:[9,45],entry:{v:65,width:40,height:64},queue:[[249,201],[273,195],[309,177]],reception:[321,273]},
    bunker:{door:[51,21],entry:{u:31,width:106,height:110},queue:[[249,201],[273,195],[309,177]],reception:[321,273]},
    orbital:{door:[9,183],entry:{v:199,width:62,height:106},queue:[[291,219],[315,183],[321,159]],reception:[243,207]},
    volcano:{door:[9,39],entry:{v:63,width:48,height:85},queue:[[39,93],[39,63],[39,33]],reception:[105,111]},
  };

  // Openings are painted into the cached room backdrop, below the people and equipment.
  // Use the same wall projection as the studio art and put the threshold under the arrival.
  const studioDoors={
    office(w,h) {
      // Lit hallway, open oak door with ribbed glass and a brass lever.
      return rect(-3,-4,w+6,h+4,'#725959')+rect(0,0,w,h,'#867065')
        +rect(5,4,w-10,h-7,'#d5ae8b')+rect(10,9,18,42,'#bd9278')
        +traced('M0 68l18-11h22v19H0Z','#98745f','none')
        +traced('M28 6l14-6v75l-14-7Z','#a47761','#705557',1.4)
        +traced('M31 13l8-3v29l-8 1Z','#aec3b2','#634e50',1.2)
        +range(3,i=>line(32+i*2,15,32+i*2,36,'#deccaf',.7))
        +line(30,46,35,45,'#e4bd7b',2)+rect(-5,-6,w+10,3,'#d2a785',1);
    },
    mall(w,h) {
      // A pair of automatic glass panels, parted onto the tiled shopping arcade.
      return rect(-3,-3,w+6,h+3,'#655b70',2)+rect(0,0,w,h,'#ddc1ad')
        +rect(6,12,w-12,34,'#8b8489')+rect(11,18,15,22,'#d2a89b')+rect(32,18,12,22,'#accaac')
        +traced('M0 57h58v17H0Z','#af9990','none')+line(16,73,24,56,'#e0c8ac')+line(43,73,34,56,'#e0c8ac')
        +rect(0,8,11,h-8,'#99b5b6')+rect(w-11,8,11,h-8,'#99b5b6')
        +line(10,9,10,h-1,'#617b82',2)+line(w-10,9,w-10,h-1,'#617b82',2)
        +line(2,27,8,19,'#e5dec9',1.6)+line(w-8,35,w-2,27,'#e5dec9',1.6)
        +rect(-3,-3,w+6,9,'#bd7683',2)+rect(w/2-3,1,6,2,'#594755',1);
    },
    penthouse(w,h) {
      // An open brass-framed terrace door with dusk reflected in the sliding glass.
      return rect(-3,-3,w+6,h+3,'#926e68')+rect(0,0,w,h,'url(#room-penthouse-dusk)')
        +traced('M0 43h7v-7h7v10h7V30h10v13h8v-6h11v32H0Z','#8d8595','none')
        +traced('M0 58h50v23H0Z','#b59681','none')+line(1,57,w-1,57,'#e4bd93',2)
        +range(4,i=>line(5+i*13,57,5+i*13,68,'#8b726d',1.5))
        +rect(w-14,0,14,h,'#c4a9a4')+rect(w-13,3,10,h-7,'#ac9aa8')
        +line(w-12,24,w-4,13,'#efd4bd',1.7)+line(w-16,0,w-16,h,'#efd0a0',2)
        +rect(-3,-3,w+6,3,'#efd1a5')+rect(-3,h-2,w+6,2,'#e4bd91');
    },
    dam(w,h) {
      // Raised watertight hatch, riveted coaming and a pipe-gallery ladder beyond.
      return rect(-4,-4,w+8,h+4,'#455d61',5)+rect(-1,-1,w+2,h+1,'#a6af92',4)
        +rect(2,2,w-4,h-2,'#3a5659',3)+rect(7,8,w-14,h-10,'#567478')
        +line(13,15,13,h-5,'#abae83',2)+line(26,15,26,h-5,'#abae83',2)
        +range(5,i=>line(13,21+i*7,26,21+i*7,'#c9c29b',1.6))
        +traced('M3 8l6 5v43l-6 5Z','#819687','#4c6664',1)
        +range(3,i=>ellipse(-2,8+i*20,1,1,'#d3cba1')+ellipse(w+2,8+i*20,1,1,'#d3cba1'));
    },
    bunker(w,h) {
      // The existing vault has slid to the right, leaving the lit passage on its left.
      return rect(-3,-5,w+6,h+5,'#404f50',5)+rect(0,0,w,h,'#889682',4)
        +rect(4,4,45,h-4,'#374849',3)+rect(10,12,29,h-19,'#54685d',2)
        +rect(15,19,18,61,'#42534e',2)+rect(13,14,22,3,'#d1bf89',1)
        +rect(50,2,w-52,h-2,'#687b67',4)+rect(55,7,w-62,h-12,'#84917a',4)
        +rect(60,12,w-72,h-22,'#647762',3)+ellipse(78,55,14,14,'#43574f')
        +ellipse(78,55,10.5,10.5,'#a0ab92')+ellipse(78,55,7,7,'#617464')
        +range(4,i=>group(line(78,46,78,64,'#c3c7a9',1.5),'rotate('+(i*45)+' 78 55)'))
        +[18,49,86].map(y=>rect(w-9,y,10,5,'#aab29b',1)).join('');
    },
    orbital(w,h) {
      // An open pressure lock, concentric seals and lights along the docking passage.
      const opening='M12 0h38l12 13v93H0V14Z';
      return traced(opening,'#aebdbd','#637688',4)
        +traced('M14 7h32l10 11v88H6V19Z','#354858','#dbe0ca',2)
        +traced('M19 17h23l7 9v66H13V27Z','#647d87','#879d9e',2)
        +traced('M23 26h14l6 9v43H18V35Z','#344a5a','#9ab6b1',1.4)
        +[21,43,65].map(y=>rect(7,y,3,9,'#c7e5c9',1)+rect(w-10,y,3,9,'#c7e5c9',1)).join('')
        +traced('M8 103l11-18h24l11 18Z','#889a9c','none')+line(11,h-5,w-11,h-5,'#dce0c9',2);
    },
    volcano(w,h) {
      // The mine lift waits at its landing. Two suspension cables run over the sheaves.
      return rect(-3,-3,w+6,h+3,'#493d4c')+rect(0,0,w,h,'#5f4550')
        +rect(4,13,w-8,h-15,'#3e3845')+traced('M5 52l8-11 5 6 11-16 11 14v27H5Z','#91595a','none')
        +traced('M5 61l14-6 9 3 15-9','none','#eea070',2.2)
        +[8,w-8].map(x=>line(x,-8,x,h-8,'#c2a48d',1.4)+ellipse(x,2,4,4,'#776675')+ellipse(x,2,1.8,1.8,'#ccb398')).join('')
        +rect(2,18,w-4,4,'#b39b86')+rect(3,21,3,h-25,'#8f7c77')+rect(w-6,21,3,h-25,'#8f7c77')
        +line(4,48,14,48,'#cdab82',3)+line(w-15,48,w-5,48,'#cdab82',3)
        +rect(1,h-7,w-2,7,'#b59373')+range(5,i=>line(4+i*8,h-6,8+i*8,h-2,'#52444c',2));
    },
  };
  function studioEntrance(loc,entry) {
    const {u,v,width:w,height:h}=entry, front=u!==undefined;
    const mat=front ? tile(u+2,0,w-4,24,.35,'#6c665e')+tile(u+2,21,w-4,2,.4,'#cfb795')
      : tile(0,v-w+2,18,w-4,.35,'#686969')+tile(15,v-w+2,2,w-4,.4,'#c8b59a');
    return '<g data-customer-entrance="'+loc+'">'+mat+
      face(front?'front':'side',u||0,v||0,h,studioDoors[loc](w,h))+'</g>';
  }
  function entrance(loc,workshop=false){
    const {entry}=customerSpots[loc];
    if(studioDoors[loc]) return studioEntrance(loc,entry);
    const {v,width:w,height:h}=entry;
    if(loc==='basement'){
      // An open cellar door with the stairs climbing toward the warm light of the house.
      const steps=workshop?['#b6824e','#d9aa6d','#432c1c','#624329']:['#7e6560','#a48270','#46393f','#5c4a4b'];
      let stairs='';
      for(let i=0;i<5;i++) stairs+=rect(2,h-12-i*12,w-4,3,steps[i<2?0:1])+rect(2,h-9-i*12,w-4,9,steps[i<2?2:3]);
      return tile(2,v-34,15,32,.35,'#6e4f4b')+tile(4,v-32,11,28,.4,'#8d6a5c')
        +face('side',0,v,h,rect(-3,-3,w+6,h+3,workshop?'#a16c37':'#6b5256',2)+rect(0,0,w,h,workshop?'#221b13':'#3b3040')+stairs
          +rect(0,0,w,26,workshop?'url(#gold)':'#f3c98a2e')+rect(w+3,1,7,h-1,'#a7785f',1)+rect(w+4,h/2,2,4,'#e7c27c',1));
    }
    // A roller door, two thirds up, with the yard and the afternoon outside.
    let slats='';
    for(let y=2;y<h*.42;y+=4) slats+=rect(0,y,w,1,'#62808f');
    let stripe='';
    for(let x=0;x<w;x+=8) stripe+=traced('M'+x+' '+(h*.42+4)+'l4-4h4l-4 4z','#3e3a3c','none');
    return tile(3,v-w+2,13,w-4,.3,'#5f7276')+tile(3,v-w+2,13,1.5,.35,'#e2b84f')+tile(3,v-3.5,13,1.5,.35,'#e2b84f')
      +face('side',0,v,h,rect(-5,-9,w+10,h+9,'#40576b',2)+rect(0,0,w,h,'#d7e6e2')+rect(0,h*.62,w,h*.38,'#a8b79c')
        +rect(0,h*.62,w,2,'#879a85')+rect(6,h*.5,12,h*.12,'#c3cfc4')+rect(0,0,w,h*.42,'#86a1ad')+slats
        +rect(0,h*.42,w,4,'#e2b84f')+stripe+rect(-6,-11,w+12,8,'#5f7a8c',3));
  }

  // The fifth laptop turns the bench into an L, keeping the aisle beside the towers open.
  const benchLeaves=[[148,176,32,28,37],[150,152,30,24,37]];
  function benchLeafCount(location,laptops=0) {
    return location==='basement'?Math.max(0,Math.min(laptops-slots.laptop.length,benchLeaves.length)):0;
  }
  function nightRug(){
    // A gridded cutting mat edged with a brass rule, only for an empty rug slot.
    const mat=tile(43,144,145,117,.4,'#3c2c1b')+tile(45,143,141,115,.5,'#b6834b')
      +tile(48,146,135,109,.6,'#163d36')+tile(52,149,127,101,.65,'#205048')
      +range(9,i=>tile(52+i*15,149,1,101,.7,'#8cbda344'))
      +range(7,i=>tile(52,150+i*15,127,1,.7,'#8cbda344'))
      +range(26,i=>tile(52+5*i,250,1.6,i%5?2:5,.75,'#e5c888'));
    return mat+at(ellipse(0,0,116,55,'url(#gold)'),92,190,10);
  }

  function workshopCat(hot,ready,alert=false) {
    // A folded towel on the washer keeps the cat visible behind both tower banks.
    const fur='#e88346', outline='#773f4a';
    const eyes=hot ? traced('M-13-7l3 2-3 1m10-3-3 2 3 1','none','#492332',1.5)+ellipse(-8,-1,1.7,2,'#a93f4b')
      : ready || alert ? ellipse(-12,-5,1.5,2,'#492332')+ellipse(-4,-5,1.5,2,'#492332')
      : traced('M-13-5q1 2 3 0M-6-5q1 2 3 0','none','#492332',1.3);
    const sweat=hot ? traced('M-20-25q-10 11-5 15t8-1q3-4-3-14Z','#72e4ff','#244663',1.6)
      +ellipse(-23,-14,1.5,2.2,'#efffff') : '';
    const pose=traced('M-13 1q-4-14 11-13Q15-12 15 0Q4 8-13 1Z',fur,outline,1.5)
      +traced('M0 -11l-2 4M5 -10l-2 4','none','#ae4e32',2.2)
      +traced('M-15 -6l-1-9 5 4 6-1 5-3-1 9Q-1 3-9 2Q-18 2-15-6Z','#ffa657',outline,1.5)
      +ellipse(-8,-2,5,3,'#ffe2bc')+eyes+sweat
      +'<g class="doll-cat-tail">'+traced('M13-3Q21 2 16 9t4 8','none',outline,6)
      +traced('M13-3Q21 2 16 9t4 8','none',fur,4)+'</g>';
    // The cat packs itself. The box and the sweat drop can appear together.
    const box=ready ? traced('M-17-12H9l7-4v14L9 3h-26Z','#f8b258',outline)
      +traced('M9-12l7-4v14L9 3Z','#bc6740',outline)
      +traced('M-12-6h8v-3l6 5-6 5v-3h-8Z','#553046','none')
      +rect(3,-12,4,7,'#61f3de')+ellipse(-12,-12,3,2,'#ffe2bc')+ellipse(-4,-12,3,2,'#ffe2bc') : '';
    if(alert) return group(pose,'scale(-1 1)')+traced('M12-19l1-7m5 9 5-5','none','#fff1a0',2.7);
    return at(ellipse(0,2,17,5,'#36142d78')+(ready?group(pose,'translate(0 -13)'):pose)+box,20,193,48,1.14);
  }

  // Speed is relative to the first estimate the player actually saw, including
  // setup. No timers in the save, no effect on payment, no grade on a restored job.
  function customerMood(tag,now) {
    const {estimate,started}=tag;
    if(!Number.isFinite(estimate)) return 'happy';
    const saved=estimate-(now-started)/1000, margin=Math.max(3,estimate*.1);
    return saved>margin?'delighted':saved < -margin?'relieved':'happy';
  }
  function customerPortrait(type,mood) {
    const look=visitorLooks[type]||visitorLooks.photos, [shirt,skin,hair]=look.colors;
    const quick=mood==='delighted', slow=mood==='relieved', ink='#452c37';
    const eyes=quick?'M-5 0q1.5-4 3 0 M2 0q1.5-4 3 0':slow?'M-5-1q1.5 2 3 0 M2-1q1.5 2 3 0':'M-4-1v1M4-1v1';
    return ellipse(0,0,14,14,ink)+ellipse(0,0,12.5,12.5,'#fff1c8')
      +traced('M-8 9Q0 4 8 9Q0 16-8 9Z',shirt,'none')+ellipse(0,-1,8.5,9,skin)
      +traced('M-9 1Q-11-11 0-11T9 1L6-5Q3-3-2-4L-2-6Q-5-3-9 1Z',hair,'none')
      +(look.headset?stroke('M-10 2V-2a10 10 0 0 1 20 0V2',ink,2.5):'')
      +stroke(eyes,ink,1.8)+stroke(quick?'M-3 3Q0 8 3 3Z':'M-2 3q2 2 4 0',ink,1.5)
      +(quick?traced('M12-14C6-21 1-13 12-6C23-13 18-21 12-14Z','#ff635a','#fff1c8',1.5)
        :slow?traced('M10-13Q2-2 10-2T10-13Z','#63d5ff','#fff1c8',1.5):'');
  }

  function deskProp(loc,decor) {
    // Leave the front edge clear for the third keyboard and the power strip.
    if(loc==='warehouse' && decor.desk) return decorLayer(loc,'desk',decor.desk,at(propArt[decor.desk](),144,177,37.5,.5));
    return decor.desk ? decorLayer(loc,'desk',decor.desk,at(propArt[decor.desk](),140,207,37.5,.54))
      : at(rect(-2,-4,4,4,'#cc9077',.7)+ellipse(0,-4,2.3,1,'#f4cda1')+traced('M2 -4q4 0 2 2','none','#c88973',1),141,179,37);
  }
  function foldingTables(leafCount,workshop=false) {
    return bench(54,174,94,40,33,workshop)+carton(64,182,0,19,14,15)
      +tile(127,181,13,13,37.3,'#e0cfb2')+tile(129,183,9,1,37.4,'#a1948c')
      +benchLeaves.slice(0,leafCount).reverse().map(([u,v,w,d,top])=>bench(u,v,w,d,top-4,workshop)).join('');
  }
  function studio(loc, decor, customers=false, flyerHeight=0, leafCount=0,league=-1,station=false,packing=false,warehousePro=false){
    const {draw, rug} = studios[loc];
    const fittings = roomFittings[loc];
    const night=league>=0;
    let art = night ? nightShell()+basement(customers,league,decor,packing) : shell(loc)+draw(customers);
    if (customers && customerSpots[loc]) art += entrance(loc,night);
    if (decor.window) art += decorLayer(loc,'window',decor.window,landscape(loc,decor.window));
    if (decor.poster) art += decorLayer(loc,'poster',decor.poster,posterAt(loc,decor.poster));
    if (packing) art += expansionPlans(decor.poster);
    if (decor.shelf) {
      const board = loc==='basement' || loc==='office' ? '' : shelfBoard(fittings.shelf,29);
      art += decorLayer(loc,'shelf',decor.shelf,board + mountedProp(fittings.shelf,propArt[decor.shelf](),.64));
    }
    if (decor.lamp) art += decorLayer(loc,'lamp',decor.lamp,lightAt(loc,decor.lamp));
    // Cable trays, a low-pile rug and a workbench give a fresh room a place to begin.
    art+=decor.rug ? decorLayer(loc,'rug',decor.rug,floorTextile(decor.rug)) : night ? nightRug() : tile(47,145,136,112,.6,rug[0])+tile(50,148,130,2,.7,rug[1])+tile(50,251,130,2,.7,rug[1])
      +tile(50,149,2,102,.7,rug[1])+tile(178,149,2,102,.7,rug[1]);
    art+=ground(76,162,76,42,1.2,2.1,'#594f58')+ground(76,42,166,42,1.2,2.1,'#594f58')+ground(166,42,166,7,1.2,2.1,'#594f58');
    if(!station) art+=(warehousePro?warehouseDesk():foldingTables(leafCount,night))+deskProp(loc,decor);
    if (flyerHeight) art += tournamentFlyer(flyerHeight);
    if(loc==='basement')art+=packing?movingBoxes():
      carton(11,224,0,24,22,18)+carton(13,224,18,17,17,13)
      +carton(275,210,0,29,30,21)+carton(277,213,21,20,21,15)+carton(296,243,0,16,17,12);
    else if(loc==='office' && !decor.plant)art+=plant(295,234,1.3);
    else if(loc==='mall')art+=carton(294,239,0,18,19,12);
    if (decor.plant) art+=decorLayer(loc,'plant',decor.plant,at(ellipse(1,1,13,4,'#352a3d35')+propArt[decor.plant](),301,265,0,1.04));
    return art;
  }
  const spriteArt={laptop,tower,rack,gpu,cluster,mainframe,exascale,fan,ac,liquid,
    sibling:()=>worker('sibling'),sysadmin:()=>worker('sysadmin'),manager:()=>worker('manager'),
    'sibling-type':()=>worker('sibling','type'),
    ...(globalThis.GameChannel?.playtest==='first-shift'?{
      'sibling-seat':()=>siblingAtDesk(false),'sibling-seat-type':()=>siblingAtDesk(false,true),
      'sibling-reach':()=>siblingAtDesk(true),'sibling-reach-type':()=>siblingAtDesk(true,true),
      'sibling-walk1':()=>siblingStep(true),'sibling-walk2':()=>siblingStep(false),
    }:{}),
    'sysadmin-walk1':()=>worker('sysadmin','walk1'),'sysadmin-walk2':()=>worker('sysadmin','walk2'),'sysadmin-work':()=>worker('sysadmin','work'),
    'manager-walk1':()=>worker('manager','walk1'),'manager-walk2':()=>worker('manager','walk2'),'manager-work':()=>worker('manager','work')};
  // Coordinates are permanent parking spots. New purchases never shuffle another stack.
  const slots={
    ac:[[4,178,83]],rack:[[79,27],[116,27]],gpu:[[125,83],[171,83]],
    cluster:[[186,17],[233,17]],mainframe:[[286,40]],exascale:[[236,94]],
    sysadmin:[[175,134]],sibling:[[97,222]],liquid:[[271,141]],manager:[[227,224]],
    laptop:[[58,185,37],[89,185,37],[118,185,37]],tower:[[160,205],[182,205]],fan:[[27,253],[55,253]],
  };
  const basementLaptops=[...slots.laptop,[149,184,37],[151,153,37]];
  // The wall reads left to right as 6, 1, 2, 3, 4, 5. Leave a service
  // aisle between the two freestanding cabinets beside the Liquid Loop.
  const basementRacks=[...slots.rack,[153,27],[190,27],[227,27],[25,4],[301,138],[254,134]];
  const basementLiquid=[[209,138]];
  const rightmostRack=4; // Right end of the wall, zero-based.
  const aisleRack=6, innerRack=7; // Seventh and eighth purchases.
  const basementFull=(location,racks)=>location==='basement' && racks>=8;
  // Times to set out for each stop on the 60-second match clock.
  const pairedChecks=[
    {at:0,bank:0},   {at:8.5,rack:5}, {at:17,rack:0},
    {at:21,bank:1},  {at:29,rack:1},  {at:37,rack:2},
    {at:41,bank:0,extraRack:aisleRack}, {at:48.5,rack:3},{at:55.8,rack:4},
  ];
  // With both aisle racks, finish four wall checks before crossing to
  // bank B. The long walk back around the towers starts at 36.5 seconds.
  const eightChecks=[
    ...pairedChecks.slice(0,3), {at:21,rack:1}, {at:25,rack:2},
    {at:29,bank:1}, {at:36.5,rack:aisleRack}, {at:46,rack:innerRack},
    {at:50.4,rack:3}, {at:55.9,rack:4},
  ];
  function roomSlots(id,location) {
    if(id==='rack' && location==='basement') return basementRacks;
    if(id==='liquid' && location==='basement') return basementLiquid;
    return id==='laptop' && location==='basement'?basementLaptops:slots[id];
  }
  // The first-shift expansion doubles the workbench vertically. Both rows share
  // the same five service spots, keeping the aisle and the crew's routes intact.
  const shelfTop=76;
  const twoRows=[...basementLaptops,...basementLaptops.map(([u,v])=>[u,v,shelfTop])];
  function laptopLayout(location,count,playtest,milestone) {
    return location==='basement' && playtest==='first-shift' && count>=milestone
      ? twoRows : roomSlots('laptop',location);
  }
  const steel=['#92afc6','#353656','#232940'];
  function drawer(u,workshop=false) {
    return feetShadow(u,178,24,32)+block(u,178,0,24,32,32,workshop?['#8ca48c','#254a3e','#13352d']:steel)
      +face('front',u,210,31,range(2,i=>rect(2,2+13*i,20,11,workshop?'#598477':'#657b9f',1)
        +rect(7,4+13*i,10,2.4,'#ffca72',1)))
      +face('side',u+24,210,31,range(4,i=>rect(6+i*5,5,2,20,workshop?'#36584b':'#505578',.8)));
  }
  // The earned workstation fits the three existing Warehouse service spots.
  function warehouseDesk() {
    return drawer(56)+drawer(122)+block(54,174,31,94,40,6,steel)
      +tile(55,175,92,38,37.1,'#41476b')+face('front',54,214,37,rect(1,0,92,1.4,'#aacbe1'));
  }
  function warehousePower() {
    // From the right edge of the desk, down the leg and along the floor.
    const run='M-41 115q7-3 7 5v19q0 5 5 7l32 14';
    const strip=face('front',54,214,36,rect(0,0,94,6,'#25293f',1)
      +range(3,i=>rect(4+31*i,1,23,4,'#585d78',1)));
    const on=face('front',54,214,36,range(3,i=>rect(4+31*i,1,23,4,'#5affdc',1)
      +rect(4+31*i,1,5,4,'#ecffde',1)));
    return '<g>'+stroke(run,'#392441',5)+stroke(run,'#ff962b',2.8)+'</g><g>'+strip
      +rect(-44,111,7,9,'#17243d',1)+rect(-43,113,5,5,'#ffb651',1)+'</g><g>'+on+'</g>';
  }
  function workstation(decor) {
    const edge=['#b7955b','#193831','#28483c'];
    const rail=(v,z)=>block(149,152,z-6,32,27,6,edge)+block(53,179,z-6,128,v-179,6,edge)
      +tile(54,180,126,v-182,z+.1,'#346153')
      +face('front',53,v,z,rect(1,0,126,1.3,'#fff1bc')+rect(2,2,124,2.5,'#ffb05d',1))
      +face('side',181,v,z,rect(1,2,v-154,2.5,'#d98a46',1));
    const base=block(155,155,0,18,27,32,edge)+drawer(56,true)+drawer(153,true)
      +face('front',80,186,28,traced('M0 0q34 37 73 1','none','#162a26',4)
        +traced('M0 0q34 27 73 1','none','#ef9753',2))
      +rail(214,37)+'<g class="doll-station-prop">'+deskProp('basement',decor)+'</g>';
    const riser=[[54,202],[146,180],[177,180],[177,153]].map(([u,v])=>block(u,v,37,4,4,33,edge)).join('')
      +face('side',181,183,71,traced('M3 0c-8 10 7 23 0 33','none','#162a26',4)
        +traced('M4 0c-8 10 7 23 0 33','none','#ffbd5b',1.6))+rail(205,shelfTop);
    const light=face('front',53,214,35,line(2,1,126,1,'#fffcc3',3));
    const activity=face('front',53,214,35,'<g class="doll-desk-light">'
      +rect(0,-1,18,4,'#d1ffed',2)+rect(8,-1,10,4,'#fffce4',2)+'</g>');
    return '<g class="doll-station-base">'+base+'</g><g class="doll-station-rail">'+riser+'</g>'
      +'<g class="doll-station-power" opacity="0">'+light+'</g>'+activity;
  }
  // Indicator lights and the fan rotor, relative to a model's first slot: [u, v, height].
  const indicatorPositions={rack:[22,28,57],cluster:[7,31,58],mainframe:[15,31,12],exascale:[37,17,49],tower:[12,25,15],laptop:[6,4,12],gpu:[8,24,7],fan:[11,11.2,14]};
  // Floor area each model covers from its slot, as [along u, along v].
  const footprints={laptop:[26,15],tower:[17,25],rack:[30,28],gpu:[42,24],cluster:[40,31],mainframe:[34,34],exascale:[48,28],fan:[22,11],liquid:[26,29]};
  // Customer sprites are made on first use: most rooms never show most of the ten looks.
  const visitorPoses=['idle','walk1','walk2','work'];
  function spriteImage(id,draw){
    const art='<svg xmlns="'+svgNS+'" viewBox="-30 -85 82 122"><defs>'+screenGradient+'</defs>'+draw()+'</svg>';
    return '<image id="doll-'+id+'" x="-30" y="-85" width="82" height="122" href="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art)+'"/>';
  }
  function defs(withSprites){
    // <use> retains individual slot positions and quantities. A shared SVG image per
    // model lets the browser cache its fine detail across instances and HUD updates.
    const sprites=withSprites?Object.entries(spriteArt).map(([id,draw])=>spriteImage(id,draw)).join(''):'';
    return '<defs>'+sprites+
      '<linearGradient id="doll-laptop-phosphor" x2="0" y2="1"><stop stop-color="#edffe3"/><stop offset="1" stop-color="#83edbf"/></linearGradient>'+
      '<radialGradient id="doll-laptop-halo"><stop stop-color="#c4ffcf" stop-opacity=".48"/><stop offset="1" stop-color="#b4ffce" stop-opacity="0"/></radialGradient>'+
      '<linearGradient id="room-penthouse-dusk" x2="0" y2="1"><stop stop-color="#b7abb9"/><stop offset=".65" stop-color="#ecc5a7"/><stop offset="1" stop-color="#dfa485"/></linearGradient>'+
      '<linearGradient id="room-lava-sky" x2="0" y2="1"><stop stop-color="#735669"/><stop offset=".7" stop-color="#dc916e"/><stop offset="1" stop-color="#f2bc86"/></linearGradient>'+
      '<linearGradient id="room-night" x2=".3" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#373c64"/><stop offset="1" stop-color="#bd8690"/></linearGradient>'+
      '<linearGradient id="room-wall-light" x2="1" y2=".6"><stop stop-color="#f8cc9e" stop-opacity=".17"/><stop offset="1" stop-color="#ffd6a7" stop-opacity=".02"/></linearGradient>'+
      '<linearGradient id="room-wall-shade" x2="1" y2=".6"><stop stop-color="#37263b" stop-opacity=".12"/><stop offset="1" stop-color="#352639" stop-opacity=".01"/></linearGradient>'+
      '<radialGradient id="room-ground-shadow"><stop stop-color="#16101c" stop-opacity=".72"/><stop offset="1" stop-color="#16101c" stop-opacity="0"/></radialGradient>'+
      '<radialGradient id="room-floor-light" cx=".33" cy=".35" r=".8"><stop stop-color="#ffdf9d" stop-opacity=".45"/><stop offset=".52" stop-color="#ffe8bf" stop-opacity=".07"/><stop offset="1" stop-color="#382c48" stop-opacity=".17"/></radialGradient>'+
      '<radialGradient id="room-lamp-wash" cx=".72" cy=".3" r=".7"><stop stop-color="#ffe39c" stop-opacity=".4"/><stop offset="1" stop-color="#ffc192" stop-opacity="0"/></radialGradient>'+
      '<linearGradient id="room-boiler"><stop stop-color="#ada897"/><stop offset=".36" stop-color="#d5ceb4"/><stop offset=".78" stop-color="#b6ad98"/><stop offset="1" stop-color="#9f9385"/></linearGradient>'+
      '<radialGradient id="room-bulb-glow"><stop stop-color="#fff1a8" stop-opacity=".8"/><stop offset=".38" stop-color="#ffdb94" stop-opacity=".32"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>'+
      '<clipPath id="room-concrete-clip"><rect width="'+depth+'" height="'+wallHeight+'"/></clipPath></defs>';
  }
  const screenGradient='<linearGradient id="room-screen" x2="0" y2="1"><stop stop-color="#598583"/><stop offset="1" stop-color="#416668"/></linearGradient>';
  function create(name, attrs={}) {
    const node=document.createElementNS(svgNS,name);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,String(value));
    return node;
  }

  function enableRoomDrag(container, svg) {
    const hitArea=container.parentElement;
    const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
    let start=null, dragged=false;
    hitArea.addEventListener('pointerdown',event=>{
      if(!event.isPrimary || svg.classList.contains('doll-decorating')) return;
      dragged=false;
      start=prefersStill.matches || document.body.classList.contains('effects-reduced')
        ? null : {id:event.pointerId,x:event.clientX,y:event.clientY};
    });
    hitArea.addEventListener('pointermove',event=>{
      if(!start || start.id!==event.pointerId) return;
      const dx=event.clientX-start.x,dy=event.clientY-start.y;
      if(!dragged && Math.abs(dx)+Math.abs(dy)<9) return;
      dragged=true;
      const shift=n=>Math.max(-5,Math.min(5,n/12));
      svg.style.transform='translate('+shift(dx)+'px,'+shift(dy)+'px)';
    });
    for(const type of ['pointerup','pointercancel','pointerleave']){
      hitArea.addEventListener(type,event=>{
        if(!start || event.pointerId!==start.id) return;
        start=null;
        if(dragged) svg.style.removeProperty('transform');
      });
    }
    hitArea.addEventListener('click',event=>{
      if(dragged && event.detail){dragged=false;event.stopImmediatePropagation();}
    },true);
  }

  // ---------------------------------------------------------------------------
  // Staff on the floor. The crew only acts out what the game has already done:
  // new equipment that a purchase put in the room, or the Sysadmin keeping an eye
  // on a warm room while it is switched on. It never changes the economy or the save.
  // Positions use the same floor units (u, v) as the parking slots above.
  // ---------------------------------------------------------------------------
  const CREW={
    speed:55,            // floor units per second (about 3 s across the room)
    stepMs:190,          // one stride frame
    frameMs:40,          // walkers move at most this often (25 steps a second)
    installMs:1700, inspectMs:2600, matchCheckMs:3000,
    greetMs:1900, handoverMs:1300, checkMs:1200, setupMaxMs:8000,
    inspectEveryMs:26000,// a warm room gets at most one heat check this often
    staleMs:12000,       // events older than this are not acted out (no replay of away time)
    maxQueue:3, maxWalkers:3,
    cell:6, reach:7,     // path grid and a worker's clearance around furniture
  };
  // Little Sibling has a dedicated workstation route, separate from installers.
  const crewRoles=['sysadmin','manager'];
  // Who sets up equipment the player bought. Staff purchases are credited to the buyer.
  const installers={cooler:['sysadmin','manager'],machine:['manager','sysadmin']};
  // Heights let a worker stay out of places where a baked prop would have to cover them.
  const equipmentHeight={tower:30,rack:58,gpu:32,cluster:62,mainframe:78,exascale:80,fan:24,liquid:44};
  const warehouseStack=[295,215,24,20,34];
  // [u, v, width, depth, height] of floor-standing props in each studio.
  const furniture={
    common:[[54,174,94,40,37]],
    basement:[[7,169,37,43,46],[11,224,24,22,31],[283,8,28,20,84],[275,210,29,30,36],[296,243,16,17,12]],
    warehouse:[[2,130,28,75,112],[2,208,28,76,112],warehouseStack],
    office:[[12,170,44,37,37],[8,221,18,18,40]],
    mall:[[3,161,40,83,63],[8,255,20,20,30],[294,239,18,19,12]],
    dam:[[0,168,30,26,26],[0,216,30,26,26]],
    penthouse:[[7,183,27,58,31],[8,253,22,22,40]],
    bunker:[[8,174,21,74,19]],
    orbital:[],
    volcano:[[3,95,14,138,97],[264,212,38,28,32],[6,244,24,18,30]],
  };
  const officePlant=[285,224,20,20,36], decorPlant=[290,255,22,22,36];
  const workerBox={left:-12,right:12,top:-42,bottom:2}; // screen extent around the feet

  function screenBox([u,v,w,d,h],base=0) {
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const [a,b] of [[u,v],[u+w,v],[u,v+d],[u+w,v+d]]) for(const z of [base,base+h]) {
      const [x,y]=floorPoint(a,b,z);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    return {left,right,top,bottom};
  }
  const overlaps=(a,b)=>a.left<b.right-1 && b.left<a.right-1 && a.top<b.bottom-1 && b.top<a.bottom-1;
  function workerRect(u,v) {
    const [x,y]=floorPoint(u,v);
    return {left:x+workerBox.left,right:x+workerBox.right,top:y+workerBox.top,bottom:y+workerBox.bottom};
  }
  // Floor cells a worker may stand on. `baked` props are painted into the scenery
  // image, so a worker must never stand where one of them would have to cover them.
  // `solid` boxes (equipment, other staff) only need clearance: walkers are depth-sorted
  // among them. `onTop` rectangles are HTML accents painted above the whole picture,
  // such as the fan rotor and indicator lights.
  function floorGrid(baked,solid=[],onTop=[]) {
    const {cell,reach}=CREW, cols=Math.ceil(width/cell), rows=Math.ceil(depth/cell);
    const shapes=[...baked.map(box=>({box,screen:screenBox(box)})),...solid.map(box=>({box,screen:null}))];
    const blocked=new Uint8Array(cols*rows);
    for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) {
      const u=(c+.5)*cell, v=(r+.5)*cell;
      let stop=u<reach || v<reach || u>width-reach || v>depth-reach;
      const body=stop?null:workerRect(u,v);
      for(const {box:[bu,bv,bw,bd],screen} of stop?[]:shapes) {
        const inside=u>bu-reach && u<bu+bw+reach && v>bv-reach && v<bv+bd+reach;
        const behind=u<bu+bw && v<bv+bd;
        if(inside || (screen && behind && overlaps(body,screen))) { stop=true; break; }
      }
      if(!stop) stop=onTop.some(rect=>overlaps(body,rect));
      blocked[r*cols+c]=stop?1:0;
    }
    return {cols,rows,cell,blocked};
  }
  const cellOf=(grid,u,v)=>{
    const c=Math.min(grid.cols-1,Math.max(0,Math.floor(u/grid.cell))), r=Math.min(grid.rows-1,Math.max(0,Math.floor(v/grid.cell)));
    return r*grid.cols+c;
  };
  const centerOf=(grid,i)=>[(i%grid.cols+.5)*grid.cell,(Math.floor(i/grid.cols)+.5)*grid.cell];
  // The free cell nearest to a point, by breadth-first search over the grid.
  function nearestFree(grid,u,v) {
    const start=cellOf(grid,u,v);
    if(!grid.blocked[start]) return start;
    const seen=new Uint8Array(grid.blocked.length), queue=[start];
    seen[start]=1;
    for(let k=0;k<queue.length;k++) {
      const i=queue[k], c=i%grid.cols, r=(i-c)/grid.cols;
      for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const cc=c+dc, rr=r+dr, j=rr*grid.cols+cc;
        if(cc<0||rr<0||cc>=grid.cols||rr>=grid.rows||seen[j]) continue;
        if(!grid.blocked[j]) return j;
        seen[j]=1;queue.push(j);
      }
    }
    return -1;
  }
  function clearLine(grid,[u0,v0],[u1,v1]) {
    const n=Math.ceil(Math.hypot(u1-u0,v1-v0)/(grid.cell/3));
    // Keep a one-unit margin, so a straight walk never grazes the corner of a blocked cell.
    for(let k=1;k<n;k++) {
      const u=u0+(u1-u0)*k/n, v=v0+(v1-v0)*k/n;
      if(grid.blocked[cellOf(grid,u-1,v-1)]||grid.blocked[cellOf(grid,u+1,v-1)]
        ||grid.blocked[cellOf(grid,u-1,v+1)]||grid.blocked[cellOf(grid,u+1,v+1)]) return false;
    }
    return true;
  }
  // A* over the free cells (8 directions, no corner cutting), then a forward pass drops
  // the corners that a straight walk can skip. Returns floor points from `from` to the goal cell.
  function findPath(grid,from,to) {
    const start=nearestFree(grid,...from), goal=nearestFree(grid,...to);
    if(start<0||goal<0) return null;
    const {cols,rows,blocked}=grid, n=blocked.length;
    const cost=new Float64Array(n).fill(Infinity), parent=new Int32Array(n).fill(-1), closed=new Uint8Array(n);
    const gc=goal%cols, gr=(goal-gc)/cols;
    const guess=i=>{const c=i%cols, a=Math.abs(c-gc), b=Math.abs((i-c)/cols-gr);return a>b?a+.414*b:b+.414*a;};
    // Binary heap of cell indices ordered by estimated total cost.
    const heap=[], score=new Float64Array(n);
    const push=i=>{heap.push(i);let k=heap.length-1;while(k){const p=(k-1)>>1;if(score[heap[p]]<=score[i])break;heap[k]=heap[p];k=p;}heap[k]=i;};
    const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let k=0;for(;;){const a=2*k+1,b=a+1;let m=a;
      if(a>=heap.length)break;if(b<heap.length&&score[heap[b]]<score[heap[a]])m=b;if(score[heap[m]]>=score[last])break;heap[k]=heap[m];k=m;}heap[k]=last;}return top;};
    cost[start]=0;score[start]=guess(start);push(start);
    while(heap.length) {
      const i=pop();
      if(closed[i]) continue;
      if(i===goal) break;
      closed[i]=1;
      const c=i%cols, r=(i-c)/cols;
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) {
        if(!dr&&!dc) continue;
        const cc=c+dc, rr=r+dr;
        if(cc<0||rr<0||cc>=cols||rr>=rows) continue;
        const j=rr*cols+cc;
        if(blocked[j]||closed[j]) continue;
        if(dr&&dc&&(blocked[r*cols+cc]||blocked[rr*cols+c])) continue;
        const next=cost[i]+(dr&&dc?1.414:1);
        if(next<cost[j]){cost[j]=next;parent[j]=i;score[j]=next+guess(j);push(j);}
      }
    }
    if(start!==goal && parent[goal]<0) return null;
    const cells=[];
    for(let i=goal;i>=0;i=i===start?-1:parent[i]) cells.push(centerOf(grid,i));
    cells.reverse();
    const points=[blocked[cellOf(grid,...from)]?cells[0]:from.slice(0,2)];
    for(let k=1;k<cells.length;k++) {
      if(k===cells.length-1 || !clearLine(grid,points[points.length-1],cells[k+1])) points.push(cells[k]);
    }
    if(points.length===1) points.push(cells[cells.length-1]);
    return points;
  }
  // Both banks use the same five-case drawing. Its feet extend three units left
  // and one unit behind the drawing origin; crew paths and depth sorting use those bounds.
  // Leave a full worker's clearance on both sides of the aisle at u=213.
  const towerBankSites = [slots.tower[0], [223,184]].map(([u,v]) => {
    const floor = [u-3,v-1,49,27];
    const [left,back,w,d] = floor;
    return { point: floorPoint(u,v), floor, box: {u:left,v:back,w,d,screen:screenBox([...floor,64])} };
  });
  function serviceFootprint(id,index,bankCount,location) {
    if(id==='tower' && bankCount) return towerBankSites[Math.min(index,bankCount-1)].floor;
    const marks=roomSlots(id,location);
    const [u,v]=marks[Math.min(index,marks.length-1)];
    return [u,v,...(footprints[id]||[0,0])];
  }
  // Where a worker stands to tend one unit: in front of it, or beside a box fan so the
  // rotor accent (painted above the picture) never covers them.
  function serviceSpot(id,index,bankCount=0,location='basement') {
    const [u,v,w,d]=serviceFootprint(id,index,bankCount,location);
    if(location==='basement' && id==='rack' && index===aisleRack) return [303,195];
    if(location==='basement' && id==='rack' && index===innerRack) return [291,153];
    if(location==='basement' && id==='liquid') return [213,177];
    if(id==='ac') return [u+44,v+48];
    if(id==='laptop') {
      if(location==='basement' && index>=slots.laptop.length) return [u+w+11,v+d/2];
      return [u+13,v+40];
    }
    if(id==='fan') return [u+w+9,v+d/2];
    return [u+w/2,v+d+9];
  }
  // The floor box and screen extent of one placed unit or standing worker, for depth sorting.
  function unitBox(id,u,v,z=37) {
    let box=[u-6,v-4,12,8], height=40, base=0;
    if(footprints[id]) { box=[u,v,...footprints[id]]; height=equipmentHeight[id]||14; }
    if(id==='laptop') base=z;
    if(id==='ac') { box=[0,v-6,8,14]; base=70; height=30; }
    return {u:box[0],v:box[1],w:box[2],d:box[3],screen:screenBox([...box,height],base)};
  }
  const pathLength=points=>points.reduce((sum,p,i)=>i?sum+Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]):0,0);

  // The crew's state machine. sync() reads the room after each render, credit() names
  // the staff member who bought something, step() advances the walkers. Each worker
  // is idle at their post, walking to a unit, working at it, or walking back.
  // Walk-in customers are actors of the same machine: they walk from the door to a queue
  // spot (their post), wait there, hand over their job if it is accepted, and walk out.
  // Everything they do follows a change in the read-only `customers` view.
  const visitorTasks=new Set(['greet','setup','collect']);
  // The Finals also take the Sysadmin back to the rack between bank visits.
  const bankMatches=new Set(['lan','qualifier','finals']);
  // The machine a customer job is shown on: the type it needs, else the biggest one in the
  // room. Jobs rent a share of every machine, so this is where the job's tag sits and where
  // the crew sets it up, not a claim that those units alone do the work.
  const anchorOrder=['exascale','mainframe','cluster','gpu','rack','tower','laptop'];
  function jobAnchor(job,counts) {
    if(job.machine && (counts[job.machine]||0)>0 && slots[job.machine]) return job.machine;
    return anchorOrder.find(id=>(counts[id]||0)>0)||null;
  }
  // Clutter cartons that appear with the room's stage. Customers keep clear of them always.
  const stageClutter=[[10,84,20,22,26]];
  function advance(actor,dt,speed=CREW.speed) {
    actor.travelled=Math.min(actor.length,actor.travelled+speed*dt/1000);
    actor.walked+=dt;
    let left=actor.travelled;
    const p=actor.path;
    for(let k=1;k<p.length;k++) {
      const seg=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);
      if(left<=seg||k===p.length-1) {
        const t=seg?Math.min(1,left/seg):1;
        const u=p[k-1][0]+(p[k][0]-p[k-1][0])*t, v=p[k-1][1]+(p[k][1]-p[k-1][1])*t;
        const dx=floorPoint(u,v)[0]-floorPoint(actor.u,actor.v)[0];
        if(Math.abs(dx)>.01) actor.facing=dx>0?1:-1;
        actor.u=u;actor.v=v;
        break;
      }
      left-=seg;
    }
    return actor.travelled>=actor.length;
  }
  // Reserve the same aisle through even a fully equipped Warehouse. After
  // opening a carton, approach the bench from opposite sides of the towers.
  const unloading=[279,201];
  const deliveryPath=[customerSpots.warehouse.door,[81,81],[159,159],[273,189],unloading];
  const deliverySpeed=98, carryMs=pathLength(deliveryPath)*1000/deliverySpeed, lowerMs=500, unpackMs=820;
  const toBench={
    sysadmin:[unloading,[309,183],[309,129],[189,129],[189,153],[177,159],[159,171]],
    sibling:[unloading,[273,189],[243,189],[213,213],[213,267],[201,273],[189,273],slots.sibling[0]],
  };
  const toPost=toBench.sysadmin.slice(3).reverse().concat([slots.sysadmin[0]]);
  function startDeliveries(movers,next,now) {
    const roles=['sysadmin','sibling'].filter(role=>next.staff[role]>0);
    roles.forEach((role,i)=>{
      const [u,v]=deliveryPath[0];
      const solo=roles.length===1;
      // The heavy cable reel takes a little longer around the back aisle.
      // This leaves room in front of the towers for the second mover.
      const benchSpeed=!solo && role==='sysadmin'?65:deliverySpeed;
      movers.set(role,{role,u,v,facing:1,walked:0,travelled:0,path:deliveryPath,length:pathLength(deliveryPath),
        start:now+i*(1300+unpackMs),box:2-roles.length+i,phase:'waiting',lower:0,setup:0,solo,
        kit:solo?'kit':role==='sysadmin'?'reel':next.machines.laptop?'screen':'strip',
        benchSpeed,benchMs:pathLength(toBench[role])*1000/benchSpeed,
        setupMs:solo?2200:role==='sysadmin'?2250:1800});
    });
  }
  function walkDelivery(mover,path,ms,speed=deliverySpeed) {
    if(mover.path!==path) {
      Object.assign(mover,{path,length:pathLength(path),travelled:0,walked:0});
    }
    return advance(mover,Math.max(0,ms-mover.walked),speed);
  }
  // Both carriers use elapsed time from the same move. A slow frame cannot
  // close the gap between them, and returning from a long absence skips it.
  function stepDelivery(mover,now) {
    const elapsed=now-mover.start;
    if(elapsed<0) return false;
    const opened=elapsed-carryMs-lowerMs;
    if(opened<unpackMs) {
      walkDelivery(mover,deliveryPath,Math.min(elapsed,carryMs));
      mover.facing=1; // keep both hands on the load, even on the last turn
      mover.phase=elapsed<carryMs?'carry':opened<0?'lower':'unpack';
      mover.lower=Math.min(1,Math.max(0,(elapsed-carryMs)/lowerMs));
      mover.unpack=Math.max(0,opened/unpackMs);
      return false;
    }
    const atBench=opened-unpackMs-mover.benchMs;
    if(atBench<mover.setupMs) {
      walkDelivery(mover,toBench[mover.role],Math.min(opened-unpackMs,mover.benchMs),mover.benchSpeed);
      mover.phase=atBench<0?'equip':'setup';
      mover.setup=Math.max(0,atBench/mover.setupMs);
      if(atBench>=0) mover.facing=mover.role==='sysadmin'?-1:1;
      return false;
    }
    // The Sibling is already at their post.
    mover.phase='return';
    mover.setup=1;
    return mover.role==='sibling' || walkDelivery(mover,toPost,atBench-mover.setupMs);
  }

  // All three work surfaces share a clear front aisle. Step out around
  // the stool when crossing it. Keep the same walking speed as the crew.
  function createSiblingRoute() {
    const home=slots.sibling[0], stops=[serviceSpot('laptop',0),home,serviceSpot('laptop',2)];
    const actor={u:home[0],v:home[1],facing:1,walked:0,station:1,walking:false};
    let lastTime=0, jobId=null, start=0, end=1, visit=false;
    function step(now,job,enabled,still,warehouse=false) {
      const dt=Math.min(100,Math.max(0,now-lastTime));
      lastTime=now;
      if(!enabled || still) {
        jobId=null;
        Object.assign(actor,{u:home[0],v:home[1],facing:1,walked:0,station:1,walking:false});
        return actor;
      }
      const own=job?.crew==='sibling' && job.queuedBehind==null;
      if(own && job.phase==='paused' && job.id===jobId) return actor;
      let station=1;
      if(own && job.phase==='running') {
        if(job.id!==jobId || (end<1 && job.progress>=end)) {
          jobId=job.id;
          start=job.progress;
          // On a long Warehouse order, check both ends of the bench several
          // times. Re-estimate at the middle desk after a speed change.
          const rounds=warehouse && Number.isFinite(job.secondsLeft)?Math.ceil(job.secondsLeft/16):1;
          end=rounds>1?start+(1-start)/rounds:1;
          // Allow about three seconds for the walk and three for typing.
          visit=job.secondsLeft>=6;
        }
        // Match the remaining work, including when an upgrade speeds it up.
        const fraction=(job.progress-start)/Math.max(.0001,end-start);
        if(fraction>=.84 || job.secondsLeft<=1.1) visit=false;
        if(visit) station=fraction<.42?2:0;
      } else jobId=null;

      if(station!==actor.station) {
        const path=[[actor.u,actor.v]];
        if((actor.u<90 || station===0) && actor.v<236) path.push([105,237]);
        path.push(stops[station]);
        Object.assign(actor,{station,path,length:pathLength(path),travelled:0,walked:0,walking:true});
      }
      if(actor.walking && advance(actor,dt)) {
        actor.walking=false;
        actor.facing=1;
      }
      return actor;
    }
    return {step};
  }
  function createCrew({heatOf=()=>0}={}) {
    const actors=new Map(), credits=new Map(), grids=new Map(), pendingCollections=new Map();
    const movers=new Map();
    let round=null, visit=null, held=false;
    let location=null, counts={}, view=null, last=0, floorPlan='', hasCustomerView=false, jobs=new Map();
    const home=role=>slots[role][0].slice(0,2);
    const postOf=actor=>actor.post||home(actor.role);
    const staffActors=()=>[...actors.values()].filter(a=>!a.visitor);
    function reset(now) {
      round=visit=null;
      for(const [key,actor] of actors) {
        if(actor.visitor) { actors.delete(key); continue; }
        Object.assign(actor,{state:'idle',task:null,path:null,queue:[],lastBusy:now,u:home(actor.role)[0],v:home(actor.role)[1]});
      }
      credits.clear(); pendingCollections.clear();
      hasCustomerView=false;
    }
    function rackInstaller(index) {
      const fits=task=>task?.kind==='install' && task.id==='rack' && task.index===index;
      return staffActors().find(actor=>fits(actor.task) || actor.queue.some(fits));
    }
    // A round is a view of the current booking, never a queue of chores to replay.
    // Spend the opening seconds at the first bank, then alternate as work advances.
    function planRound() {
      visit=null;
      held=false;
      const banks=view.towerBankCount;
      const job=view.firstShift && location==='basement' && banks && actors.has('sysadmin') &&
        view.customers?.jobs.find(j=>bankMatches.has(j.type) && j.crew==='sysadmin' && j.queuedBehind==null);
      if(!job || job.phase==='prep') { round=null; return; }
      if(job.phase==='paused') {
        held=round?.id===job.id;
        return;
      }
      if(job.phase!=='running') { round=null; return; }
      if(job.type==='finals' && view.machines.rack>0) {
        const elapsed=job.progress*60;
        const six=view.machines.rack>=6;
        if(round?.id!==job.id || (round.paired && !six)) round={id:job.id,paired:six};
        if(six && elapsed<pairedChecks[1].at) round.paired=true;
        if(six && round.paired) {
          // Switch routes only where their progress agrees. Buying rack
          // eight halfway through the wall must not replay the first pair.
          // Leave half a second earlier on the shared crossing when the
          // eighth rack arrived late. A scan already underway finishes first.
          const useEight=view.machines.rack>innerRack;
          const joiningAisle=elapsed>=pairedChecks[6].at-.5 && elapsed<pairedChecks[7].at;
          if(!round.route || !useEight || elapsed<pairedChecks[3].at || joiningAisle) {
            const next=useEight?eightChecks:pairedChecks;
            if(next!==round.route) { round.route=next; round.leg=null; }
          }
          const route=round.route;
          let leg=0;
          while(leg+1<route.length && elapsed>=route[leg+1].at) leg++;
          const stop=route[leg];
          const rack=stop.extraRack!=null && view.machines.rack>stop.extraRack ? stop.extraRack : stop.rack;
          // The player can buy the aisle cabinet during the return crossing.
          if(round.leg!==leg || stop.extraRack!=null) round.rack=rack;
          round.leg=leg;
          if(rack!=null && rackInstaller(round.rack)?.role==='manager') return;
          visit={kind:'tournament',job:job.id,id:rack!=null?'rack':'tower',
            index:rack!=null?round.rack:Math.min(stop.bank,banks-1),side:'full'};
          return;
        }
        // A late purchase must not rewind the pairs already in progress.
        // Use the repeat bank visit for the new cabinet, then finish as before.
        const racks=Math.min(view.machines.rack,rightmostRack+1);
        const stride=racks===5?8.5:racks===4?9:10;
        const leg=racks===5 && job.secondsLeft<=4.5 ? 7
          : Math.min(racks>=4?6:5,Math.floor(elapsed/stride));
        const rack=leg%2===1 || leg>=6, pair=Math.floor(leg/2), bank=pair%2;
        // Count actual visits. On reload, match progress tells us which
        // rack comes next even when the third bank visit is back at bank one.
        const checked=attendedMachine();
        if(checked?.job===job.id && checked.id==='rack' && checked.index<racks) round.lastRack=checked.index;
        if(rack && round.leg!==leg) {
          // Keep the destination fixed through purchases. Avoid a second
          // trip to a new rack and keep clear of the Manager's installs.
          const next=leg>=6 ? Math.min(racks-1,Math.max(leg-3,round.rack??0))
            : (round.lastRack==null?pair:round.lastRack+1)%racks;
          const installer=rackInstaller(next);
          // The Sysadmin can finish fitting a late rack and check it in place.
          const inPlace=next>=2 && installer?.role==='sysadmin';
          round.rack=installer && !inPlace ? (next+1)%racks : next;
        }
        round.leg=leg;
        if(six && leg===4) {
          if(rackInstaller(5)?.role==='manager') return;
          visit={kind:'tournament',job:job.id,id:'rack',index:5,side:'full'};
          return;
        }
        visit={kind:'tournament',job:job.id,id:rack?'rack':'tower',
          index:rack?round.rack:Math.min(bank,banks-1),
          side:rack || banks===2 ? 'full' : bank===0?'left':'right'};
        return;
      }
      if(!(job.secondsLeft>=CREW.matchCheckMs/1000)) { round=null; return; }
      if(!round || round.id!==job.id || round.banks!==banks) {
        // A new bank earns its own visit only if there's time to check both.
        round={id:job.id,banks,start:job.progress,seconds:job.secondsLeft};
      }
      const elapsed=(job.progress-round.start)*round.seconds/Math.max(.0001,1-round.start);
      const leg=Math.floor((elapsed+6)/12);
      if(banks===1 && leg>1) return;
      const index=banks===2 && round.seconds>=10 ? leg%2 : 0;
      const side=banks===2?'full':leg===0?'left':'right';
      visit={kind:'tournament',id:'tower',job:job.id,index,side};
    }
    function sync(next,now) {
      const all={...next.machines,...next.coolers};
      const moved=location!==next.location;
      view=next;
      for(const role of crewRoles) {
        if(next.staff[role]>0 && !actors.has(role)) {
          const [u,v]=home(role);
          actors.set(role,{role,u,v,state:'idle',task:null,path:null,queue:[],lastBusy:now,facing:1,walked:0});
        } else if(!(next.staff[role]>0)) actors.delete(role);
      }
      if(moved) {
        movers.clear();
        if(next.moveIn && location==='basement' && next.location==='warehouse') startDeliveries(movers,next,now);
        location=next.location; counts=all; grids.clear(); floorPlan='';
        reset(now); syncCustomers(next.customers,now); planRound();
        return;
      }
      for(const [id,n] of Object.entries(all)) {
        const before=counts[id]||0;
        if(n<=before || !slots[id]) continue;
        const kind=id in next.coolers?'cooler':'machine';
        const credited=credits.get(kind+':'+id);
        credits.delete(kind+':'+id);
        const role=[credited,...installers[kind]].find(r=>r && actors.has(r));
        if(role) enqueue(role,{kind:'install',id,index:Math.min(n,roomSlots(id,location).length)-1,at:now});
      }
      counts=all;
      syncCustomers(next.customers,now);
      planRound();
      // Paths are planned on a cached grid until the floor plan changes.
      const plan=Object.entries(all).filter(([id,n])=>n>0 && slots[id]).map(([id,n])=>id+Math.min(n,roomSlots(id,location).length))
        .concat(next.towerBankCount||0,['sibling',...crewRoles].filter(role=>next.staff[role]>0),next.plant?'plant':'',occupied().join('q')).join();
      if(plan!==floorPlan) { grids.clear(); floorPlan=plan; }
      const watcher=actors.get('sysadmin');
      if(watcher && next.sysadminEnabled && next.heat!=='cool' && watcher.state==='idle' && !watcher.queue.length
        && now-watcher.lastBusy>=CREW.inspectEveryMs) {
        const hottest=Object.keys(next.machines).filter(id=>next.machines[id]>0 && footprints[id] && id!=='laptop')
          .sort((a,b)=>next.machines[b]*heatOf(b)-next.machines[a]*heatOf(a))[0];
        if(hottest) enqueue('sysadmin',{kind:'inspect',id:hottest,index:0,at:now});
      }
    }
    // Queue spots taken by a customer, waiting or on the way.
    const occupied=()=>[...actors.values()].filter(a=>a.visitor).map(a=>a.spot).sort();
    const outside=()=>movers.size+[...actors.values()].filter(a=>a.state!=='idle').length;
    function addVisitor(t,now,walkIn) {
      const spots=customerSpots[location], taken=occupied();
      const spot=spots.queue.findIndex((_,i)=>!taken.includes(i));
      if(spot<0) return null;
      const post=spots.queue[spot].slice(), key='v'+t.id;
      const actor={role:'visitor',visitor:true,key,ticket:t.id,look:t.type,ready:t.ready,spot,post,u:post[0],v:post[1],
        state:'idle',task:null,path:null,queue:[],lastBusy:now,facing:-1,walked:0,since:now};
      actors.set(key,actor);
      grids.clear(); // This spot now blocks the routes of the other workers and visitors.
      if(walkIn && outside()<CREW.maxWalkers) {
        [actor.u,actor.v]=spots.door;
        if(head(actor,post)) { actor.path[actor.path.length-1]=post.slice(); actor.length=pathLength(actor.path); actor.state='return'; }
        else [actor.u,actor.v]=post;
      }
      return actor;
    }
    function syncCustomers(c,now) {
      const spots=customerSpots[location];
      if(!c) {
        // Switched off: everyone leaves at once and nothing is acted out.
        for(const [key,actor] of actors) if(actor.visitor) actors.delete(key);
        for(const actor of staffActors()) actor.queue=actor.queue.filter(t=>!visitorTasks.has(t.kind));
        hasCustomerView=false; jobs=new Map(); pendingCollections.clear();
        return;
      }
      // The first view after a load, a move or switching on shows the room as it is now.
      const fresh=!hasCustomerView;
      const waiting=new Map(c.waiting.map(t=>[t.id,t]));
      const live=new Map(c.jobs.map(j=>[j.id,j]));
      if(spots) {
        for(const t of c.waiting) {
          const key='v'+t.id, known=actors.get(key);
          if(known) { known.ready=t.ready; continue; }
          const actor=addVisitor(t,now,!fresh);
          if(actor && !fresh && actors.has('manager')) enqueue('manager',{kind:'greet',ticket:t.id,spot:actor.spot,at:now});
        }
        for(const actor of [...actors.values()]) {
          if(!actor.visitor || waiting.has(actor.ticket) || actor.leaving) continue;
          actor.leaving=true;
          if(fresh) { actors.delete(actor.key); continue; }
          // Accepted: hand the job over at the counter, then go. Declined or replaced: just go.
          if(live.has(actor.ticket)) actor.queue.push({kind:'handover',at:now});
          actor.queue.push({kind:'leave',at:now});
        }
      }
      // Start setup when the economy assigns the employee, including a previously queued job. Little
      // Sibling's jobs and jobs with nobody to set them up show their prep on the job tag only.
      for(const job of c.jobs) {
        const previous=jobs.get(job.id);
        if(fresh || (previous && previous.queuedBehind==null) || job.queuedBehind!=null || job.phase!=='prep' || !actors.has(job.crew)) continue;
        const id=jobAnchor(job,counts);
        if(id) enqueue(job.crew,{kind:'setup',id,index:0,job:job.id,at:now,endsAt:now+Math.max(0,job.prepLeft)*1000});
      }
      hasCustomerView=true;
      jobs=live;
      for(const [id,at] of pendingCollections) {
        if(!live.has(id) || now-at>CREW.staleMs || startCollection(live.get(id),now)) pendingCollections.delete(id);
      }
    }
    function enqueue(role,task) {
      const queue=actors.get(role).queue;
      const same=queue.findIndex(t=>t.kind===task.kind && t.id===task.id && t.index===task.index && t.ticket===task.ticket && t.job===task.job);
      if(same>=0) queue.splice(same,1);
      // Installs keep priority over customer tasks; a full queue drops a customer task first.
      const firstCustomer=queue.findIndex(t=>visitorTasks.has(t.kind));
      if(task.kind==='install' && firstCustomer>=0) queue.splice(firstCustomer,0,task);
      else queue.push(task);
      if(queue.length>CREW.maxQueue) {
        const drop=queue.findIndex(t=>visitorTasks.has(t.kind) && t!==task);
        queue.splice(drop>=0?drop:0,1);
      }
    }
    function credit(role,kind,id) { if(kind==='machine'||kind==='cooler') credits.set(kind+':'+id,role); }
    // One grid per walker: staff keep clear of the other staff posts and the waiting customers,
    // and a customer keeps clear of the staff posts and the other queue spots.
    function gridFor(key) {
      if(!grids.has(key)) {
        const forVisitor=key.startsWith('visitor');
        const baked=[...furniture.common,...(furniture[location]||[]),...(forVisitor?stageClutter:[])], solid=[], onTop=[];
        baked.push(...benchLeaves.slice(0,benchLeafCount(location,counts.laptop)));
        if(view.plant) baked.push(decorPlant);
        else if(location==='office') baked.push(officePlant);
        if(basementFull(location,counts.rack)) solid.push(frontCarton);
        // Keep the approach clear if either machine is installed mid-walk.
        if(location==='basement' && counts.rack>aisleRack && key==='sysadmin') {
          if(!counts.liquid) solid.push([...basementLiquid[0],...footprints.liquid]);
          if(counts.rack===innerRack) solid.push([...basementRacks[innerRack],...footprints.rack]);
        }
        for(const [id,n] of Object.entries(counts)) {
          if(!(n>0) || !equipmentHeight[id]) continue;
          if(id==='tower' && view.towerBankCount){
            for(const bank of towerBankSites.slice(0,view.towerBankCount)) solid.push(bank.floor);
            continue;
          }
          roomSlots(id,location).slice(0,n).forEach(([u,v])=>solid.push([u,v,...footprints[id]]));
          const [u,v,z=0]=slots[id][0], [du,dv,dz]=indicatorPositions[id]||[];
          if(du===undefined) continue;
          const [x,y]=floorPoint(u+du,v+dv,z+dz), r=id==='fan'?7:2.5;
          onTop.push({left:x-r,right:x+r,top:y-r,bottom:y+r});
        }
        for(const other of ['sibling',...crewRoles]) {
          if(other===key || !(view.staff[other]>0)) continue;
          const [u,v]=home(other);
          solid.push([u-6,v-4,12,8]);
        }
        const spots=customerSpots[location];
        if(spots) for(const spot of occupied()) {
          if(key==='visitor'+spot) continue;
          const [u,v]=spots.queue[spot];
          solid.push([u-6,v-4,12,8]);
        }
        grids.set(key,floorGrid(baked,solid,onTop));
      }
      return grids.get(key);
    }
    function head(actor,target,seconds=Infinity) {
      const path=findPath(gridFor(actor.visitor?'visitor'+actor.spot:actor.role),[actor.u,actor.v],target);
      if(!path) return false;
      const length=pathLength(path);
      if(length>seconds*CREW.speed) return false;
      Object.assign(actor,{path,length,travelled:0});
      return true;
    }
    function valid(task) {
      if(task.kind==='tournament') return task.job===(held?round.id:visit?.job);
      if(task.kind==='greet') { const guest=actors.get('v'+task.ticket); return !!guest && !guest.leaving; }
      if(task.kind==='collect') return jobs.has(task.job) && actors.has('v'+task.job);
      if(task.kind==='setup') return jobs.has(task.job) && (counts[task.id]||0)>0;
      return (counts[task.id]||0)>task.index;
    }
    function target(task) {
      if(task.kind==='greet' || task.kind==='collect') {
        // The new cabinet hides the old reception spot. Meet customers to its right.
        if(location==='basement' && counts.rack>aisleRack) return [321,117];
        return customerSpots[location].reception;
      }
      const spot=serviceSpot(task.id,task.index,view.towerBankCount,location);
      // A new rack's default install spot overlaps the previous rack's
      // inspection spot. Keep each worker beside their own machine.
      const fitting=task.kind==='install' && task.index>0;
      if(view.firstShift && task.id==='rack' && jobs.get(fitting?round?.id:task.job)?.type==='finals') {
        if(task.index>=aisleRack) return spot;
        // Work from the aisle beside the end cabinet, clear of the monitors.
        if(task.index===5) return [111,63];
        if(task.index===0 && task.kind==='tournament' && view.machines.rack>=6) return [141,69];
        // Approach the last cabinet from the aisle, facing right. Standing
        // on its far side would put the clipboard on the first customer.
        if(task.index===rightmostRack) {
          if(view.machines.rack>innerRack) return [219,69];
          return view.machines.rack>aisleRack?[219,93]:[spot[0]+13,spot[1]+41];
        }
        spot[0]+=footprints.rack[0]/2;
        // Stand beside the bays during a check so the clipboard clears the scan.
        if(task.kind==='tournament' || fitting) spot[0]+=task.index>0?24:18;
      }
      if(task.kind==='tournament' && task.side!=='full') spot[0]+=task.side==='left'?-12:12;
      return spot;
    }
    // Setup lasts as long as the job's own preparation, at least a short check and at most
    // eight seconds. The job starts when the economy says so, wherever the walker is.
    function duration(task,now) {
      if(task.kind==='tournament') return CREW.matchCheckMs;
      if(task.kind==='inspect') return CREW.inspectMs;
      if(task.kind==='greet' || task.kind==='collect') return CREW.greetMs;
      if(task.kind==='setup') return Math.max(CREW.checkMs,Math.min(CREW.setupMaxMs,task.endsAt-now));
      return CREW.installMs;
    }
    function take(actor,now) {
      while(actor.queue.length) {
        const task=actor.queue[0];
        // An extra rack shares the last visible cabinet. Wait until the
        // Sysadmin has vacated that spot before sending the Manager there.
        if(actor.role==='manager' && task.kind==='install' && task.id==='rack') {
          const busy=actors.get('sysadmin')?.task;
          // A purchase can also extend the row beside a check already in progress.
          if(busy?.kind==='tournament' && busy.id==='rack' &&
            (busy.index===task.index || (busy.index===0 && task.index===5))) return null;
        }
        actor.queue.shift();
        if(now-task.at<=CREW.staleMs && valid(task)) return task;
      }
      return null;
    }
    function begin(actor,now,still) {
      let task=take(actor,now) || (actor.role==='sysadmin' && visit);
      if(!task) return false;
      // Don't set off for a Finals inspection that can't finish before payout.
      const match=task.kind==='tournament' && jobs.get(task.job);
      const check=CREW.matchCheckMs/1000;
      const travel=match?.type==='finals' ? match.secondsLeft-check : Infinity;
      const canReach=(stop,budget)=>budget>=0 && (still || head(actor,target(stop),budget));
      // Reserve the return crossing (4.5s) and a second per adjacent walk.
      // After an interruption, skip only as many stops as necessary to
      // finish the final checks. Never send both workers to the same rack.
      const fullRow=match?.type==='finals' && view.machines.rack>=4;
      const last=fullRow?Math.min(view.machines.rack-1,rightmostRack):0;
      // The paired route finishes with racks 4–5. The earlier route finishes
      // with racks 3–5, even when rack 6 was installed partway through.
      const lastCrossing=round?.paired?round.route.length-3:4;
      const firstAfter=round?.paired?3:2;
      const finishing=fullRow && round.leg>lastCrossing && task.index>=firstAfter;
      // When a worker is already fitting the last rack, give the earlier
      // cabinets priority before doubling back to check the new one.
      const end=finishing && task.index<last && rackInstaller(last)?last-1:last;
      const eight=fullRow && round.route===eightChecks;
      const hop=check+(still ? 0 : eight ? .8 : 1);
      const inAisle=eight && task.id==='rack' && task.index>=aisleRack;
      const across=check+(still?0:.9);
      let budget=travel;
      if(inAisle) {
        // Allow 2.1s to return to the wall and 0.8s along it, plus
        // 0.9s to cross the aisle if both cabinets still need a visit.
        budget-=hop+check+(still?0:2.1);
        if(task.index===aisleRack) budget-=across;
      } else if(fullRow && round.leg===lastCrossing) {
        // Returning from a tower takes longer than returning from a rack.
        const crossing=task.id==='tower'?4.5:task.index===aisleRack?3:2;
        budget-=check+(still?0:crossing)+(last-firstAfter)*hop;
      }
      if(finishing) budget-=(end-task.index)*hop;
      while(!canReach(task,budget)) {
        if(inAisle && task.index===aisleRack && !rackInstaller(innerRack)) {
          task={...task,index:innerRack};
          budget+=across;
          continue;
        }
        if(!finishing || task.index>=end) {
          // An unreachable detour must not erase the task the actor is doing.
          return task.kind!=='tournament' && begin(actor,now,still);
        }
        task={...task,index:task.index+1};
        budget+=hop;
      }
      if(fullRow && task!==visit) { round.rack=task.index; visit=task; }
      actor.task=task;
      // Preparation can end at exactly the first inspection spot.
      if(still || (task.kind==='tournament' && actor.length<1)) {
        actor.state='work';
        actor.until=now+duration(task,now);
        if(!still) face(actor,task);
      } else actor.state='walk';
      return true;
    }
    function face(actor,task) {
      const [x]=floorPoint(actor.u,actor.v);
      let tx;
      if(task.kind==='collect') {
        tx=floorPoint(...customerSpots[location].queue[0])[0];
      } else if(task.kind==='greet') {
        // Face where the customer is headed, even if they are still on their way in.
        tx=floorPoint(...actors.get('v'+task.ticket).post)[0];
      } else {
        const [u,v,w,d]=serviceFootprint(task.id,task.index,view.towerBankCount,location);
        tx=floorPoint(u+w/2,v+d/2)[0];
      }
      actor.facing=tx>=x?1:-1;
    }
    function goHome(actor,now) {
      actor.task=null;actor.lastBusy=now;
      const [u,v]=postOf(actor);
      if(Math.hypot(actor.u-u,actor.v-v)<1 || !head(actor,[u,v])) { actor.u=u;actor.v=v;actor.state='idle';return; }
      actor.path[actor.path.length-1]=[u,v];actor.length=pathLength(actor.path);
      actor.state='return';
    }
    // A customer arriving ('return' to their queue spot), waiting ('idle'), handing over the
    // job ('work') or leaving ('walk' to the door, then gone). A walk that would replay more
    // than the stale cutoff ends at once.
    function stepVisitor(actor,now,dt,still,plan) {
      if(actor.state==='return') {
        if(still || now-actor.since>CREW.staleMs || advance(actor,dt)) {
          [actor.u,actor.v]=actor.post; actor.state='idle'; actor.facing=-1;
        }
        return;
      }
      if(actor.state==='walk') {
        if(still || now-actor.since>CREW.staleMs || advance(actor,dt)) actors.delete(actor.key);
        return;
      }
      if(actor.state==='work') {
        if(now>=actor.until && plan) actor.state='idle';
        return;
      }
      if(!plan || !actor.queue.length) return;
      // A delegated handover waits briefly for the Manager to reach reception.
      if(actor.collect && actor.queue[0].kind==='handover' && now-actor.queue[0].at<CREW.staleMs) {
        const manager=actors.get('manager');
        if(manager?.task?.job!==actor.ticket || manager.task.kind!=='collect' || manager.state!=='work') return;
      }
      const task=actor.queue.shift();
      if(task.kind==='handover') {
        if(now-task.at>CREW.staleMs) return;
        actor.state='work'; actor.until=now+CREW.handoverMs; actor.facing=-1;
        return;
      }
      // Leaving: walk to the door, or vanish when the floor is full, motion is reduced or
      // the departure is old news.
      const door=customerSpots[location]?.door;
      if(still || !door || now-task.at>CREW.staleMs || outside()>=CREW.maxWalkers || !head(actor,door)) { actors.delete(actor.key); return; }
      actor.state='walk'; actor.since=now; actor.walked=0;
    }
    // inFrame: called from an animation frame. Such steps only move and pose people; every
    // decision that plans a path waits for the next game tick (at most 100 ms later), so
    // path planning never lands inside a frame.
    function step(now,still,inFrame=false) {
      const dt=Math.max(0,Math.min(100,now-(last||now)));
      const plan=!inFrame;
      last=now;
      for(const [role,mover] of movers) {
        if(still || !view.staff[role] || stepDelivery(mover,now)) movers.delete(role);
      }
      for(const actor of [...actors.values()]) {
        if(movers.has(actor.role)) continue;
        if(actor.visitor) { stepVisitor(actor,now,dt,still,plan); continue; }
        // Reduced motion: everyone works at their post, so a walker returns there at once.
        if(still && actor.state!=='idle') {
          [actor.u,actor.v]=postOf(actor);
          actor.facing=1;
          if(actor.state==='walk') { actor.state='work'; actor.until=now+duration(actor.task,now); }
          else if(actor.state==='return') actor.state='idle';
        }
        if(actor.task?.kind==='tournament') {
          // Installs and other bookings take the same worker straight from this
          // position. The next visit will use the job's then-current progress.
          if(plan && actor.queue.length && begin(actor,now,still)) continue;
          if(held && actor.task.job===round.id) continue;
          if(visit && actor.task.job===visit.job && actor.state==='work') {
            const same=actor.task.id===visit.id && actor.task.index===visit.index && actor.task.side===visit.side;
            const [u,v]=postOf(actor);
            if(same && (still || actor.u!==u || actor.v!==v)) continue;
          }
        }
        if(actor.state==='idle') {
          if(!plan) continue;
          if(outside()<CREW.maxWalkers && begin(actor,now,still)) actor.walked=0;
        } else if((actor.state==='walk'||actor.state==='work') && !valid(actor.task)) {
          // The unit or the customer is gone (a fire, a sale, a cancel): walk back instead.
          if(!plan) continue;
          if(still) { actor.task=null; actor.state='idle'; } else goHome(actor,now);
        } else if(actor.state==='walk') {
          if(advance(actor,dt)) { actor.state='work'; actor.until=now+duration(actor.task,now); face(actor,actor.task); }
        } else if(actor.state==='work') {
          if(actor.task.kind==='collect' && now-actor.task.at<CREW.staleMs) {
            const guest=actors.get('v'+actor.task.job);
            if(guest && (guest.state==='return' || guest.queue[0]?.kind==='handover' || guest.state==='work')) continue;
          }
          if(now>=actor.until && plan) {
            actor.lastBusy=now;
            const [u,v]=postOf(actor), atHome=Math.hypot(actor.u-u,actor.v-v)<1;
            if(!begin(actor,now,still)) { if(still||atHome) { actor.task=null; actor.state='idle'; } else goHome(actor,now); }
          }
        } else if(actor.state==='return') {
          if(plan && (actor.queue.length || (actor.role==='sysadmin' && visit)) && begin(actor,now,false)) continue;
          if(advance(actor,dt)) { actor.state='idle'; actor.lastBusy=now; }
        }
      }
    }
    // What to draw: away is false only for a staff member standing idle at their post, who is
    // painted by the room's own staff sprite. Customers are always drawn as walkers.
    function poses() {
      const people=[...actors.values()];
      // Sibling normally works at the bench. The Sysadmin already has an
      // actor whose job queue waits here while the delivery pose is visible.
      if(movers.has('sibling')) people.push(movers.get('sibling'));
      return people.map(person=>{
        const actor=movers.get(person.role)||person;
        if(actor.phase) {
          const stride=1+Math.floor(actor.walked/150)%2;
          const pose=actor.phase==='setup'?'fit'+(1+Math.floor(actor.setup*8)%2)
            :actor.phase==='unpack'?(actor.unpack<.5?'lower':'open')
            :actor.phase==='lower'?'lower':(actor.phase==='return'?'empty':actor.phase==='equip'?actor.kit:'carry')+stride;
          const lift=['carry','equip','return'].includes(actor.phase)?Math.abs(Math.sin(actor.walked/150*Math.PI))*1.5:0;
          return {role:actor.role,key:actor.role,sprite:actor.role,u:actor.u,v:actor.v,facing:actor.facing,
            pose,away:true,lift,bubble:null,delivery:actor.phase,box:actor.box,lower:actor.lower,
            kit:actor.kit,unpack:actor.unpack,setup:actor.setup,solo:actor.solo};
        }
        const moving=actor.state==='walk'||actor.state==='return';
        const pose=moving?(Math.floor(actor.walked/CREW.stepMs)%2?'walk2':'walk1'):actor.state==='work'?'work':'idle';
        let bubble=null;
        if(actor.visitor) bubble=actor.state==='work'?'handover':actor.state==='idle'&&!actor.leaving?'request':null;
        else if(actor.state==='work') {
          const kind=actor.task.kind;
          bubble=kind==='tournament'?(held?null:'clipboard')
            :kind==='collect'?(actors.get('v'+actor.task.job)?.state==='work'?'clipboard':'greet')
            :kind==='inspect'?'inspect':kind==='greet'?'greet':kind==='setup'&&actor.role==='sysadmin'?'setup':actor.role==='manager'?'check':'install';
        }
        return {key:actor.key||actor.role,role:actor.role,sprite:actor.visitor?'visitor-'+actor.look:actor.role,
          visitor:!!actor.visitor,ticket:actor.ticket,look:actor.look,ready:actor.ready,
          waiting:!!actor.visitor && actor.state==='idle' && !actor.leaving,
          u:actor.u,v:actor.v,pose,facing:actor.facing,bubble,away:!!actor.visitor||actor.state!=='idle',
          lift:moving?Math.abs(Math.sin(actor.walked/CREW.stepMs*Math.PI))*1.4:0};
      });
    }
    const moving=()=>movers.size>0 || [...actors.values()].some(a=>a.state==='walk'||a.state==='return');
    // Stationary checks advance on game ticks. Only travel needs animation frames.
    const busy=()=>movers.size>0 || [...actors.values()].some(a=>a.queue.length ||
      (a.task?.kind==='tournament'?a.state==='walk'&&!held:a.state!=='idle'));
    function startCollection(job,now) {
      const manager=actors.get('manager');
      if(!manager || !jobs.has(job.id) || !customerSpots[location]) return false;
      let guest=actors.get('v'+job.id);
      // An arrival accepted in the same economy tick was never in a rendered waiting list.
      if(!guest) {
        guest=addVisitor(job,now,true);
        if(!guest) return false;
        guest.leaving=true;
        guest.queue.push({kind:'handover',at:now},{kind:'leave',at:now});
      } else if(guest.state==='work' && !guest.collect) {
        // This render may already have started the ordinary handover before the order receipt.
        guest.state='idle';
        guest.queue.unshift({kind:'handover',at:now});
      }
      guest.collect=true;
      // Pick the item up before setting up this particular job; other work keeps its priority.
      const setup=manager.task?.kind==='setup' && manager.task.job===job.id ? manager.task : null;
      if(setup) { manager.task=null; manager.state='idle'; manager.path=null; }
      enqueue('manager',{kind:'collect',job:job.id,at:now});
      if(setup) enqueue('manager',setup);
      return true;
    }
    function collect(job,now) {
      // A recently replaced customer can still be walking out of the last occupied spot.
      if(!startCollection(job,now)) pendingCollections.set(job.id,now);
    }
    function attendedMachine() {
      const tech=actors.get('sysadmin');
      return !held && tech?.state==='work' && tech.task?.kind==='tournament' ? tech.task : null;
    }
    return {sync,credit,collect,step,poses,moving,busy,actors,grid:gridFor,attendedMachine};
  }

  function mount(container) {
    const frame=document.createElement('div');
    frame.className='doll-picture';
    const scenery=document.createElement('img');
    scenery.className='doll-scenery';scenery.alt='';scenery.draggable=false;
    const backgrounds=new Map();
    const svg=create('svg',{viewBox:'-263 -174 587 463',class:'dollhouse',role:'img','aria-label':'Startup room'});
    svg.innerHTML=defs(true);
    const clutter=create('g',{'aria-hidden':'true'}),things=create('g'),badges=create('g',{'aria-hidden':'true'});
    const parcel=create('g',{'data-moving-carton':'','aria-hidden':'true','pointer-events':'none'});
    const plan=create('g',{'aria-hidden':'true','pointer-events':'none'});
    let planPercent=-1, moveReady=false;
    const settlePlan=()=>plan.classList.remove('doll-plan-glow');
    plan.addEventListener('animationend',settlePlan);
    plan.addEventListener('animationcancel',settlePlan);
    const landed=()=>parcel.classList.remove('doll-arriving');
    parcel.addEventListener('animationend',landed);
    parcel.addEventListener('animationcancel',landed);
    let moveInPending=false;
    const cargo=create('g',{'aria-hidden':'true','pointer-events':'none'});
    const power=create('g',{'aria-hidden':'true','pointer-events':'none'});
    const dockDoor=create('g',{'aria-hidden':'true','pointer-events':'none'});
    const targets=create('g',{class:'doll-decor-targets'});
    const jobLayer=create('g',{class:'doll-jobs','aria-hidden':'true'});
    svg.append(clutter,things,badges,jobLayer,targets);
    const circuit=document.createElement('div');
    circuit.className='doll-lights';circuit.setAttribute('aria-hidden','true');
    const haze=document.createElement('span');
    haze.className='doll-local-haze';haze.setAttribute('aria-hidden','true');
    // Customers and job tags are tapped through plain HTML buttons laid over the picture,
    // sized for fingers whatever the room's scale. Only waiting customers and job tags get one.
    const hits=document.createElement('div');
    hits.className='doll-hits';
    frame.append(scenery,svg,circuit,haze,hits);
    container.replaceChildren(frame);
    enableRoomDrag(container,frame);
    // The dense room and machine paths stay on static surfaces. Only the small
    // indicator, fan and haze accents need to change while the room is running.
    function light(kind,u,v,z,size){
      const node=document.createElement('span');
      const [x,y]=floorPoint(u,v,z);
      node.className='doll-effect doll-'+kind;
      node.setAttribute('aria-hidden','true');
      node.style.left=(100*(x+263-size/2)/587)+'%';node.style.top=(100*(y+174-size/2)/463)+'%';
      node.style.width=(100*size/587)+'%';node.style.height=(100*size/463)+'%';
      if(kind==='rotor'){
        node.innerHTML='<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 11Q-2 10 4 4Q8 3 11 11M11 11Q12 -2 19 5Q20 10 11 11M11 11Q21 20 14 21Q9 20 11 11" fill="#bdcfbf"/><circle cx="11" cy="11" r="1.8" fill="#546d76"/></svg>';
      }
      (kind==='led'?circuit:frame).append(node);
      return node;
    }
    let signLight, customersOn=false, flyerHeight=0, leafCount=0, league=-1, upgraded=false, packing=false, warehousePro=false;
    let lastLocation='',lastStage=-1;
    let equipped={}, decorKey='', editing=false, selectedSlot=null;
    function paintPlan() {
      plan.setAttribute('data-plan-progress',planPercent);
      plan.innerHTML=planInk(equipped.poster,planPercent,moveReady);
    }
    function updatePlan(state) {
      // Divide by a one-percent share of the goal so exact dollar milestones
      // such as $290,000 don't round down to 28% in floating point.
      const percent=packing?Math.min(100,Math.floor(state.lifetime/(window.Economy.CONFIG.moveGoal/100))):-1;
      // A player can reach the move goal before installing all eight racks.
      const ready=state.location==='basement' && window.Economy.canMove(state);
      if(percent===planPercent && ready===moveReady) return false;
      const advance=planPercent>=0 && (Math.floor(percent/25)>Math.floor(planPercent/25) || ready && !moveReady);
      planPercent=percent;
      moveReady=ready;
      if(packing) {
        paintPlan();
        if(!plan.isConnected) clutter.before(plan);
        if(advance && !crewStill() && !crewPaused()) plan.classList.add('doll-plan-glow');
      } else {
        settlePlan();
        plan.remove();
      }
      return true;
    }
    const markers = new Map();
    const editSize=new ResizeObserver(()=>{ if(editing) updateTargets(lastLocation); });
    function background(loc) {
      let cached=backgrounds.get(loc);
      // Retain one image per location, even after many previews. The image is
      // rasterized once, below the equipment and outside its live update loop.
      const key=decorKey+(customersOn?'|door':'')+'|flyer:'+flyerHeight+'|leaves:'+leafCount+'|league:'+league+'|station:'+upgraded+'|packing:'+packing+'|docks:'+warehousePro;
      if (!cached || cached.key!==key) {
        const image='<svg xmlns="'+svgNS+'" viewBox="-263 -174 587 463">'+defs(false)+studio(loc,equipped,customersOn,flyerHeight,leafCount,league,upgraded,packing,warehousePro)+'</svg>';
        cached={key,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(image)};
        backgrounds.set(loc,cached);
      }
      scenery.src=cached.src;
      if(upgraded && upperShelf) upperShelf.querySelector('.doll-station-prop').innerHTML=deskProp(loc,equipped);
    }
    function updateTargets(loc) {
      targets.style.display=editing?'':'none';
      if (!editing || !loc) return;
      const anchors=targetAnchors(loc,equipped);
      const scale=svg.getBoundingClientRect().width/587;
      if (scale<=0) return;
      const hitRadius=Math.max(19,22/scale);
      const pinScale=Math.max(.72,Math.min(2.2,.72/scale));
      for (const [slot,[x,y]] of Object.entries(anchors)) {
        let button=markers.get(slot);
        if (!button) {
          button=create('g',{'data-decor-slot':slot,role:'button',tabindex:0,class:'doll-decor-target'});
          const label=create('g',{'pointer-events':'none'});
          label.append(create('rect',{x:-17,y:-14,width:34,height:28,rx:8,class:'doll-decor-ring'}),
            create('circle',{r:10.2,class:'doll-decor-pin'}),create('path',{d:markerPaths[slot],class:'doll-slot-icon'}));
          button.append(create('polygon',{fill:'transparent'}),label);
          button.addEventListener('keydown',event=>{
            if(event.key!=='Enter' && event.key!==' ')return;
            event.preventDefault();event.stopPropagation();
            button.dispatchEvent(new MouseEvent('click',{bubbles:true}));
          });
          targets.append(button); markers.set(slot,button);
        }
        button.firstElementChild.setAttribute('points',slotHitPolygon(slot,anchors,hitRadius));
        button.lastElementChild.setAttribute('transform','scale('+pinScale+')');
        button.setAttribute('aria-label',slot==='window' && roomFittings[loc].interior?'Wall view':slotNames[slot]);
        button.setAttribute('aria-pressed',String(selectedSlot===slot));
        button.setAttribute('transform','translate('+x+' '+y+')');
      }
    }
    function setDecor(choices,open=false,activeSlot=null) {
      const next={};
      for (const entry of window.Economy.DECORATIONS) {
        if (choices?.[entry.slot]===entry.id) next[entry.slot]=entry.id;
      }
      const key=Object.values(next).join('|');
      const changed=key!==decorKey;
      if (!changed && editing===open && selectedSlot===activeSlot)return;
      if (editing!==open) {
        if (open) editSize.observe(svg);
        else editSize.disconnect();
      }
      const posterChanged=!!equipped.poster!==!!next.poster;
      equipped=next; decorKey=key; editing=open; selectedSlot=activeSlot;
      if(packing && posterChanged) paintPlan();
      frame.classList.toggle('doll-decorating',editing);
      svg.setAttribute('role',editing?'group':'img');
      if (changed && lastLocation) background(lastLocation);
      updateTargets(lastLocation);
    }
    const groups=new Map();
    // Keep a stable paint order and update only the equipment count that changed.
    const order=Object.keys(slots);
    for(const id of order){
      const node=create('g',{'data-model':id});
      things.append(node);
      groups.set(id,{node,count:0,sprites:[],banks:[],badge:null,boxes:[]});
    }
    // Sample small accents on the existing game clock. Running four independent
    // CSS timelines kept the entire room's style tree active between game ticks.
    const room = container.parentElement;
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const towers = groups.get('tower');
    let inspection=null;
    function bankCheck(visit) {
      const start=visit.side==='right'?22:-2, width=visit.side==='full'?46:22;
      // Light the top edge as well as the switch, above the operator's hands.
      const top=visit.side==='right'?15:0, span=visit.side==='full'?28:13;
      return tile(top,1,span,22,64.2,'#ffcc5888')
        +face('front',top,23.2,64,rect(0,0,span,3,'#ffde68',.6))
        +face('front',start,26.3,38,rect(0,0,width,6,'#413953',1)+rect(.6,.6,width-1.2,4.8,'#ffa72f',1)
          +'<g class="doll-scan-light">'+rect(0,1,width*.26,4,'#fffbd2',1)+'</g>');
    }
    function rackCheck() {
      // Trace the server bays vertically, leaving the top edge visible above the clipboard.
      return tile(0,0,30,28,64.2,'#ffcc5888')
        +face('front',0,28.3,64,rect(0,0,30,3,'#ffde68',.6)
          +range(8,i=>ellipse(22,7.4+i*6.6,1.9,1.9,'#ffcc58'))
          +'<g class="doll-scan-light">'+rect(4,5,22,4.8,'#ffa72f',.8)
          +rect(6,6.2,12,2.2,'#fffbd2',.6)+ellipse(22,7.4,1.7,1.7,'#fffbd2')+'</g>');
    }
    function showInspection() {
      const visit=crew.attendedMachine();
      const rack=visit?.id==='rack';
      const unit=visit && (rack?groups.get('rack').sprites:towers.banks)[visit.index];
      if(inspection?.unit===unit && (!unit || unit.dataset.inspected===visit.side)) return;
      if(inspection) {
        delete inspection.unit.dataset.inspected;
        inspection.panel.remove();
        inspection=null;
      }
      if(!unit) return;
      unit.dataset.inspected=visit.side;
      const panel=create('g',{class:rack?'doll-rack-check':'doll-bank-check','aria-hidden':'true','pointer-events':'none'});
      panel.innerHTML=rack?rackCheck():bankCheck(visit);
      unit.append(panel);
      inspection={unit,panel,rack,light:panel.querySelector('.doll-scan-light'),step:-1};
    }
    const laptops = groups.get('laptop');
    const playtest=window.GameChannel?.playtest;
    const cat=create('g',{'aria-hidden':'true','pointer-events':'none'});
    let catTail=null, tailAngle=0, deskLight=null, rushing=false;
    let upperShelf=null;
    const siblingGroup=groups.get('sibling'), siblingRoute=createSiblingRoute();
    let siblingJob=null, stool=null, activeMonitor=null;
    const laptopScreens = [];
    const phosphor = svg.querySelector('#doll-laptop-phosphor');
    let laptopsThrottled = false;
    const sheetScrim = document.getElementById('sheet-scrim');
    let bankPowerPending = false;

    function showBankPower() {
      if (!bankPowerPending) return;
      if (crewStill()) {
        bankPowerPending = false;
        return;
      }
      // The phone shop covers the banks. In the wide layout the room stays visible beside it.
      if (!sheetScrim.hidden || document.hidden || crewPaused() || document.querySelector('dialog[open]')) return;
      bankPowerPending = false;
      towers.node.classList.add('is-powering-on');
    }
    function finishBankPower(event) {
      if (event.animationName === 'bank-power-on') towers.node.classList.remove('is-powering-on');
    }
    towers.node.addEventListener('animationend', finishBankPower);
    towers.node.addEventListener('animationcancel', finishBankPower);
    document.addEventListener('game-panel', showBankPower);

    // The desks persist with the inventory. Only a purchase can start the installation.
    let installationPending=false;
    function finishInstallation(event) {
      if(event && event.animationName!=='station-install') return;
      laptops.node.classList.remove('is-installing');
      upperShelf?.querySelector('.doll-foldaway')?.remove();
    }
    function showInstallation() {
      if(!installationPending) return;
      if(!upperShelf || crewStill()) {
        installationPending=false;
        return;
      }
      if(!sheetScrim.hidden || document.hidden || crewPaused() || document.querySelector('dialog[open]')) return;
      installationPending=false;
      const old=create('g',{class:'doll-foldaway',opacity:0});
      old.innerHTML=foldingTables(leafCount,true);
      upperShelf.prepend(old);
      laptops.node.classList.add('is-installing');
    }
    laptops.node.addEventListener('animationend',finishInstallation);
    laptops.node.addEventListener('animationcancel',finishInstallation);
    document.addEventListener('game-panel',showInstallation);

    // Anchor feedback to visible equipment, even when a stack is represented by
    // one bank or a count badge. Never infer a manual purchase from a save load.
    function unitTop(id,index=-1) {
      const box=groups.get(id).boxes.at(index).screen;
      return [round((box.left+box.right)/2),round(box.top+6)];
    }
    let pendingPurchase=null, arrival=null;
    function install(id,bought) {
      if(playtest!=='first-shift' || !bought || crewStill() ||
         !(anchorOrder.includes(id) || ['ac','fan','liquid'].includes(id))) return;
      const count=groups.get(id).count;
      const major=!count || window.Economy.MILESTONES.some(t=>count<t.count && count+bought>=t.count)
        || (id==='tower' && count<5 && count+bought>=5) || (id==='rack' && count<8 && count+bought>=8);
      if(major || !pendingPurchase?.major) pendingPurchase={id,major,until:performance.now()+4500};
    }
    function clearArrival() {
      arrival?.remove();
      arrival=null;
      cat.classList.remove('doll-away');
    }
    function showPurchase(now) {
      if(arrival && (crewStill() || crewPaused() || !groups.get(arrival.dataset.install).count)) clearArrival();
      if(!pendingPurchase) return;
      const {id,major,until}=pendingPurchase;
      if(now>until || crewStill() || document.hidden || !groups.get(id).count) { pendingPurchase=null; return; }
      if(!sheetScrim.hidden || crewPaused() || document.querySelector('dialog[open]')) return;
      pendingPurchase=null;
      clearArrival();
      const [x,y]=unitTop(id);
      const mark=create('g',{class:'doll-unbox','data-install':id,'aria-hidden':'true','pointer-events':'none'});
      const sparkle=traced('M0-10L2-2L8 0L2 2L0 10L-2 2L-8 0L-2-2Z','#fffad4','#e28b2f',1.5);
      mark.innerHTML=group('<g class="doll-boot">'+sparkle+group(sparkle,'translate(13 -8) scale(.56)')+
        group(sparkle,'translate(-13 4) scale(.47)')+'</g>','translate('+x+' '+(y-7)+')');
      // The cat stays in the packing box once the next room is ready.
      if(major && league>=0 && !moveReady) {
        const [hx,hy]=floorPoint(20,193,48);
        const scout=create('g',{class:'doll-scout'});
        scout.innerHTML=group(workshopCat(room.dataset.heat==='hot',false,true),'translate('+hx+' '+hy+') scale(1.14)');
        // Keep the cat's eyes to the left of the overflowing laptop count.
        const beside=id==='tower' && !towers.banks.length && laptops.badge;
        scout.style.setProperty('--dx',(x-hx-(beside?18:0))+'px');
        scout.style.setProperty('--dy',(y-hy-(beside?4:0))+'px');
        cat.classList.add('doll-away');
        mark.append(scout);
      }
      arrival=mark;
      svg.insertBefore(mark,badges);
      setTimeout(()=>{ if(arrival===mark) clearArrival(); },2500);
    }

    // One set of heat ripples over the highest-heat fleet. The existing mist
    // clock moves them. With reduced motion the same warning stays still.
    const ripples=create('g',{class:'doll-heat-waves','aria-hidden':'true','pointer-events':'none'});
    const waves='M-10 0c-9-9 8-10 0-19 M0-4c-9-9 8-10 0-19 M10 0c-9-9 8-10 0-19';
    ripples.innerHTML=stroke(waves,'#8a2520',5.5)+stroke(waves,'#ffce71',2.8);
    function showStress(hot) {
      if(!hot) { ripples.remove(); return; }
      let hottest=null,peak=0;
      for(const id of anchorOrder) {
        const load=groups.get(id).count*window.Economy.lookup('machine',id).heat;
        if(load>peak) { hottest=id; peak=load; }
      }
      if(!hottest) { ripples.remove(); return; }
      // The outermost laptop is also the cat's perch on a new shelf.
      const [x,y]=unitTop(hottest,hottest==='laptop' && upgraded?-3:-1);
      ripples.setAttribute('transform','translate('+x+' '+(y-3)+')');
      if(!ripples.parentNode) svg.insertBefore(ripples,badges);
    }

    const mistLevels = [.25, .5, .8, .55];
    const screenBars=[];
    let screenBeat=-1;
    let nextAccentAt = 0, fanPhase = -1, lightsOn = true, mistLevel = -1, signOn = true, jobLights = null, lightsTinted = false;

    function updateAccents() {
      const now = performance.now();
      if (now < nextAccentAt) return;
      nextAccentAt = now + 100;
      const still = motionPreference.matches || document.body.classList.contains('effects-reduced') ||
        document.body.classList.contains('effects-paused') || room.classList.contains('outside-view');
      if(inspection) {
        const {rack,unit,light}=inspection;
        const step=still || editing ? 3 : Math.floor(now/170)%(rack?8:7);
        if(inspection.step!==step) {
          const offset=rack?'0 '+(step*6.6):(1+step*(unit.dataset.inspected==='full'?5.3:2.35))+' 0';
          light.setAttribute('transform','translate('+offset+')');
          inspection.step=step;
        }
      }
      const fanPeriod = parseFloat(room.style.getPropertyValue('--fan-period')) || 1800;
      const fan = groups.get('fan').light;
      if (fan) {
        const step = still ? 0 : Math.floor(now / (fanPeriod / 12)) % 12;
        if (fanPhase !== step) {
          fan.firstElementChild.style.transform = 'rotate(' + step * 30 + 'deg)';
          fanPhase = step;
        }
      } else fanPhase = -1;

      // One sleepy twitch between long rests. No separate animation clock.
      if(catTail) {
        const phase=now%7800;
        const angle=still || editing || document.hidden || phase>1250 ? 0 : Math.round(26*Math.sin(phase*Math.PI/625));
        if(angle!==tailAngle) {
          catTail.setAttribute('transform','rotate('+angle+' 13 -3)');
          tailAngle=angle;
        }
      }

      // Stagger terminal output across the row on the same clock as the fan.
      if(screenBars.length) {
        const beat=still || editing || document.hidden ? -1 : Math.floor(now/(laptopsThrottled?520:rushing?120:160))%6;
        if(screenBeat!==beat) {
          screenBeat=beat;
          if(deskLight) deskLight.setAttribute('transform','translate('+(2+Math.max(0,beat)*21)+' 0)');
          screenBars.forEach((bar,i)=>{
            const step=beat<0?4:(beat+6-i%6)%6;
            bar.setAttribute('transform','translate(8 0) scale('+((step+1)/6)+' 1) translate(-8 0)');
          });
        }
      }

      const blinkPeriod = (fanPeriod + 1000) * (rushing ? .7 : 1);
      const lit = still || now % blinkPeriod < blinkPeriod * .8;
      if (lit !== lightsOn) {
        circuit.style.opacity = lit ? '1' : '.48';
        lightsOn = lit;
      }
      // While a customer job runs, the indicator lights spend its share of each blink in the
      // job's colour: a 40% job tints them 40% of the time. Paused jobs rent nothing.
      const tint = !!jobLights && (still || (now % blinkPeriod) / blinkPeriod < jobLights.share);
      if (tint !== lightsTinted) {
        circuit.classList.toggle('doll-lights-job', tint);
        lightsTinted = tint;
      }
      if (jobLights && circuit.style.getPropertyValue('--job-led') !== jobLights.color) circuit.style.setProperty('--job-led', jobLights.color);
      if (signLight) {
        const neonLit = still || now % 9000 < 8400;
        if (neonLit !== signOn) {
          signLight.style.opacity = neonLit ? '1' : '.44';
          signOn = neonLit;
        }
      }
      const sibling = siblingGroup.sprites[0]?.querySelector('use');
      if (sibling && !stool) {
        const href=!still && siblingHalfMs && Math.floor(now / siblingHalfMs) % 2 ? '#doll-sibling-type' : '#doll-sibling';
        if (sibling.getAttribute('href') !== href) sibling.setAttribute('href', href);
      }
      if (!still && room.dataset.heat === 'hot') {
        const level = mistLevels[Math.floor(now / 420) % mistLevels.length];
        if (level !== mistLevel) {
          haze.style.opacity = String(level);
          if(ripples.parentNode) ripples.style.translate='0 -'+Math.round(level*10)+'px';
          mistLevel = level;
        }
      }
    }

    // Staff walkers share the equipment layer and are re-sorted as they move, so a rack
    // in front covers them and they cover a rack behind them. Count badges stay on top.
    const crew=createCrew({heatOf:id=>window.Economy.lookup('machine',id)?.heat||0});
    const walkers=new Map();
    const bubbleFrame='<path d="M-9-8h18q3 0 3 3v9q0 3-3 3H3l-3 4-3-4h-6q-3 0-3-3v-9q0-3 3-3Z" fill="#fff3d6" stroke="#6b5560" stroke-width="1.1"/>';
    const bubbleIcons={
      cheer:traced('M0-7L2-2L7-2L3 1L4 6L0 3L-4 6L-3 1L-7-2L-2-2Z','#ffb645','#95502a',1.3),
      clipboard:'<rect x="-5" y="-5" width="10" height="12" rx="1.5" fill="#efd9ab" stroke="#635540" stroke-width="1.5"/><rect x="-2.5" y="-7" width="5" height="3" rx=".8" fill="#617580"/><path d="M-3 1l2 2 4-5" fill="none" stroke="#407347" stroke-width="1.5"/>',
      fan:'<circle r="6" fill="#deedf0" stroke="#456873" stroke-width="1.3"/><path d="M0 0Q-6-1-3-4Q0-5 0 0M0 0Q3-5 5-2Q6 1 0 0M0 0Q3 5 0 5Q-3 5 0 0" fill="#486c78"/><circle r="1.2" fill="#324c58"/>',
      install:'<path d="M-3-5v3M3-5v3M-5-2h10v2q0 4-5 4t-5-4ZM0 4v3" fill="none" stroke="#4f5f6b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      inspect:'<path d="M-1.4-5.5a1.4 1.4 0 0 1 2.8 0v6.2a2.8 2.8 0 1 1-2.8 0Z" fill="#fbe9c8" stroke="#4f5f6b" stroke-width="1.3"/><circle cy="3" r="1.6" fill="#d86d5b"/><path d="M0 2.5V-2" stroke="#d86d5b" stroke-width="1.2"/>',
      check:'<path d="M-4.5 0l3 3 6-6.5" fill="none" stroke="#4f8a62" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      setup:'<path d="M-4 4.5l4.5-4.5M1.2-1.2a3 3 0 1 0 2.3-4.2l-1.8 1.8-.9-.9 1.8-1.8a3 3 0 0 0-4 3.6" fill="none" stroke="#4f5f6b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      greet:'<path d="M-5-3.5q5-4 10 0M-3.5 1.5q3.5 3 7 0" fill="none" stroke="#b0605a" stroke-width="1.5" stroke-linecap="round"/><circle cx="-2.5" cy="-1" r=".9" fill="#4f5f6b"/><circle cx="2.5" cy="-1" r=".9" fill="#4f5f6b"/>',
      handover:'<path d="M-5-2h7v6h-7zM-5-2l3.5-2.5h7L2-2M5.5-4.5v6L2 4" fill="#e6c39a" stroke="#7a5a4c" stroke-width="1" stroke-linejoin="round"/>',
    };
    // The two corner badges on a waiting customer's bubble, which differ in shape, colour and
    // icon, not in colour alone: a small grey-blue clock for an ordinary wait (a free job slot or
    // machine capacity), and a larger amber square with what to fix (machines, staff, Power,
    // heat). No badge: ready to accept.
    const waitBadge='<g class="doll-badge-wait"><circle cx="10" cy="-7" r="3.8" fill="#dfe6ee" stroke="#5d6f84" stroke-width="1"/>'
      +'<path d="M10-9.2v2.2h1.7" fill="none" stroke="#3f4f63" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g>';
    const fixBadge=reason=>'<g class="doll-badge-fix"><rect x="5" y="-14.5" width="12" height="12" rx="2.6" fill="#f0b443" stroke="#5a3f2a" stroke-width="1.2"/>'
      +'<g transform="translate(11 -8.5) scale(.72)" stroke="#3e3035">'+glyphs[fixGlyph[reason]||'pause']+'</g></g>';
    function bubbleArt(kind) {
      if(!kind.startsWith('request:')) return bubbleFrame+bubbleIcons[kind];
      // A waiting customer shows what they want, and a badge if they can't be taken now.
      const [,type,ready,reason]=kind.split(':');
      const def=contractArt[type]||contractArt.photos;
      return bubbleFrame+'<g stroke="'+def.color+'">'+glyphs[def.glyph]+'</g>'
        +(ready==='wait'?waitBadge:ready==='fix'?fixBadge(reason):'');
    }
    let crewFrame=0, siblingHalfMs=0, ticketLabels=new Map(), onCustomer=null;
    const staffMarks=new Map(), recentOrders=new Map();
    function positionStaffMark(mark,u,v) {
      const [x,y]=floorPoint(u,v);
      const transform='translate('+round(x+15)+' '+round(y-55)+')';
      if(mark.getAttribute('transform')!==transform) mark.setAttribute('transform',transform);
    }
    function paintStaffMarks(customers,now) {
      for(const role of ['sibling','sysadmin','manager']) {
        const receipt=recentOrders.get(role);
        if(receipt && (!customers || now>=receipt.until)) recentOrders.delete(role);
        const settingUp=role==='sibling' && customers?.jobs.some(job=>job.siblingSetup && job.phase==='prep' && job.queuedBehind==null);
        const icon=settingUp?'setup':recentOrders.get(role)?.icon;
        const queued=customers?.jobs.filter(job=>job.crew===role && job.queuedBehind!=null).length||0;
        let mark=staffMarks.get(role);
        if(!icon && !queued) { if(mark) { mark.remove(); staffMarks.delete(role); } continue; }
        if(!mark) { mark=create('g',{class:'doll-staff-order','data-role':role}); badges.append(mark); staffMarks.set(role,mark); }
        const key=(icon||'')+'/'+queued;
        if(mark.dataset.state!==key) {
          mark.dataset.state=key;
          mark.dataset.action=icon||'';
          mark.dataset.queued=String(queued);
          mark.innerHTML=(icon?'<g>'+bubbleFrame+bubbleIcons[icon]+'</g>':'')
            +(queued?'<g transform="translate('+(icon?17:0)+' 0)"><rect x="-9" y="-10" width="21" height="17" rx="4" fill="#fff3dc" stroke="#584a48" stroke-width="1.5"/><path d="M-5-5h5m-5 3h5m-5 3h5" stroke="#584a48" stroke-width="1.3"/><text x="6" y="2" fill="#382d32" text-anchor="middle" font-size="9" font-weight="bold">'+queued+'</text></g>':'');
        }
        const actor=crew.actors.get(role), [u,v]=slots[role][0];
        positionStaffMark(mark,actor?.u??u,actor?.v??v);
      }
    }
    function customerOrder(kind,notice) {
      const now=performance.now(), collect=kind==='collect';
      recentOrders.set(collect?'manager':'sysadmin',{icon:collect?'clipboard':'fan',until:now+4000});
      if(collect) crew.collect(notice.job,now);
    }
    const madeSprites=new Set();
    function ensureSprite(id) {
      if(madeSprites.has(id) || spriteArt[id]) return;
      madeSprites.add(id);
      const [,type,pose='idle']=id.match(/^visitor-([a-z]+)(?:-(walk1|walk2|work))?$/)||[];
      if(!type) return;
      svg.firstElementChild.insertAdjacentHTML('beforeend',spriteImage(id,()=>visitor(type,pose)));
    }
    function walkerFor(pose) {
      let walker=walkers.get(pose.key);
      if(!walker) {
        // One <use> per pose, shown in turn: switching what a <use> points at rebuilds it.
        const node=create('g',{class:'doll-walker','data-walker':pose.key,'data-pose':'idle','aria-hidden':'true'}), body=create('g');
        if(pose.visitor) { node.dataset.customer=pose.look; node.dataset.ticket=pose.ticket; }
        const uses={};
        for(const name of pose.role==='sibling'?['idle']:visitorPoses) {
          const id=pose.sprite+(name==='idle'?'':'-'+name);
          ensureSprite(id);
          uses[name]=create('use',{href:'#doll-'+id});
          if(name!=='idle') uses[name].style.display='none';
          body.append(uses[name]);
        }
        const bubble=create('g',{class:'doll-bubble',transform:'translate(1 -52)'}), art=create('g',{class:'doll-bubble-art'});
        bubble.append(art);node.append(body,bubble);
        node.style.display='none';bubble.style.display='none';
        things.append(node);
        walker={node,body,uses,bubble,art,pose:'idle',facing:1,transform:'',kind:null,away:false,after:undefined,y:0,visitor:pose.visitor,hit:null};
        walkers.set(pose.key,walker);
      }
      if(pose.delivery && !walker.uses[pose.pose]) {
        const body=create('g');
        body.innerHTML=porter(pose.role,pose.pose);
        walker.uses[pose.pose]=body;
        walker.body.append(body);
      }
      return walker;
    }
    function crewStill() {
      return motionPreference.matches || document.body.classList.contains('effects-reduced') || editing;
    }
    function crewPaused() {
      return document.body.classList.contains('effects-paused') || room.classList.contains('outside-view');
    }
    // Paint the walker after every unit it stands in front of and overlaps on screen, and
    // among the other walkers by how far forward they stand.
    function placeWalker(walker,pose) {
      const body=workerRect(pose.u,pose.v);
      let after=null;
      for(const id of order) {
        const g=groups.get(id);
        if(!g.count) continue;
        for(const box of g.boxes) if((pose.u>=box.u+box.w || pose.v>=box.v+box.d) && overlaps(body,box.screen)) after=g.node;
      }
      walker.y=floorPoint(pose.u,pose.v)[1];
      // The back row and aisle share one rack group. A worker at the
      // wall belongs between the rows, with their feet behind the cabinets.
      const racks=groups.get('rack');
      if(after===racks.node && racks.sprites[aisleRack] &&
        pose.v<basementRacks[innerRack][1] && pose.u<basementRacks[innerRack][0]) {
        after=racks.sprites[rightmostRack];
      }
      let ref=after?after.nextSibling:things.firstChild;
      while(ref && ref.classList.contains('doll-walker') && (ref===walker.node || walkerY(ref)<walker.y)) ref=ref.nextSibling;
      if(walker.after===after && walker.node.nextSibling===ref) return;
      walker.after=after;
      if(after===racks.sprites[rightmostRack]) racks.node.insertBefore(walker.node,ref);
      else things.insertBefore(walker.node,ref);
    }
    const walkerY=node=>walkers.get(node.dataset.walker)?.y??0;
    // A waiting customer's button covers them from the feet up.
    function placeHit(button,u,v,z=0) {
      const [x,y]=floorPoint(u,v,z);
      button.base={left:(100*(x+263)/587)+'%',top:(100*(y+174)/463)+'%'};
      button.style.left=button.base.left;
      button.style.top=button.base.top;
      hitsDirty=true;
    }
    function hitButton(kind,id) {
      const button=document.createElement('button');
      button.type='button';
      button.className='doll-hit doll-hit-'+kind;
      button.dataset[kind]=String(id);
      button.addEventListener('click',event=>{
        event.stopPropagation();
        onCustomer?.({[kind]:id},event);
      });
      hits.append(button);
      return button;
    }
    // On a narrow room the customers stand closer than a finger: one button covers the whole
    // queue there instead (CSS picks which), and opens the panel at the front customer.
    let queueHit=null, queueKey='';
    function paintQueue(waiting) {
      const order=[...ticketLabels.keys()];
      waiting.sort((a,b)=>order.indexOf(a.ticket)-order.indexOf(b.ticket));
      const key=waiting.map(p=>p.ticket+'@'+round(p.u)+','+round(p.v)+':'+p.ready).join(' ');
      if(key===queueKey) return;
      queueKey=key;
      hitsDirty=true;
      if(!waiting.length) { queueHit?.remove(); queueHit=null; return; }
      if(!queueHit) {
        queueHit=document.createElement('button');
        queueHit.type='button';
        queueHit.className='doll-hit doll-hit-queue';
        queueHit.addEventListener('click',event=>{
          event.stopPropagation();
          if(queueHit.dataset.ticket) onCustomer?.({ticket:Number(queueHit.dataset.ticket)},event);
        });
        hits.append(queueHit);
      }
      const points=waiting.map(p=>floorPoint(p.u,p.v));
      const left=Math.min(...points.map(p=>p[0])), right=Math.max(...points.map(p=>p[0]));
      queueHit.base={left:(100*((left+right)/2+263)/587)+'%',top:(100*(Math.max(...points.map(p=>p[1]))+174)/463)+'%',
        width:'calc('+(100*(right-left)/587)+'% + 44px)'};
      Object.assign(queueHit.style,queueHit.base);
      queueHit.dataset.ticket=String(waiting[0].ticket);
      const count=waiting.length, fixes=waiting.filter(p=>String(p.ready).startsWith('fix')).length;
      const need=!fixes?'':count===1?', with something to fix':', '+fixes+' with something to fix';
      queueHit.setAttribute('aria-label',(count===1?'1 customer is':count+' customers are')+' waiting'+need+'. Open Customers.');
    }
    // No saved animation state. Missing movers have already finished their
    // part, including on a reload, a skipped move, or a change to stills.
    function paintSetup(poses) {
      const progress=role=>poses.find(p=>p.delivery && (p.role===role || p.solo))?.setup ?? 1;
      const wiring=progress('sysadmin'), desks=progress('sibling');
      const stage=wiring===1 && desks===1?'online':wiring || desks?'installing':'waiting';
      if(stage==='online' && power.dataset.warehouseSetup===stage) return;
      power.dataset.warehouseSetup=stage;
      const [cord,strip,lights]=power.children;
      const connected=wiring>=.62;
      cord.setAttribute('stroke-dasharray',round(Math.min(1,wiring*2)*85)+' 100');
      strip.style.display=wiring>=.3?'':'none';
      lights.style.display=connected?'':'none';
      laptopScreens.forEach((screen,i)=>{
        const socket=laptops.sprites[i];
        const placed=Math.min(1,Math.max(0,(desks-.08-i*.21)*5));
        socket.style.visibility=placed?'':'hidden';
        if(placed===1) socket.firstElementChild.removeAttribute('transform');
        else socket.firstElementChild.setAttribute('transform','translate(0 '+round(-12*(1-placed))+')');
        const lit=connected && placed===1;
        if((screen.dataset.laptopScreen==='lit')!==lit) {
          screen.dataset.laptopScreen=lit?'lit':'dim';
          screen.lastElementChild.setAttribute('opacity',lit?'1':'0');
        }
      });
      if(laptops.badge) laptops.badge.style.visibility=desks>.7?'':'hidden';
    }
    // Direct bookings use a separate spot in the roller doorway. The three
    // walk-in spots and their touch targets still belong to the queue.
    let syncOffer=null, neighbour=null;
    function paintNeighbour(status) {
      if(!status) {
        if(neighbour) {
          neighbour.art.remove(); neighbour.hit.remove();
          neighbour=null;
          hitsDirty=true;
        }
        return;
      }
      if(neighbour?.status===status) return;
      const [u,v]=[19,57];
      if(!neighbour) {
        const art=create('g',{'data-sync-visitor':'','aria-hidden':'true','pointer-events':'none'});
        const hit=hitButton('sync',true);
        things.before(art);
        placeHit(hit,u,v);
        neighbour={art,hit};
      }
      neighbour.status=status;
      neighbour.art.innerHTML=at(visitor('photos','work')+group(bubbleArt('request:sync:'+status),'translate(1 -52) scale(1.25)'),u,v,0,1.08);
      neighbour.hit.setAttribute('aria-label','Neighbour · Photo sync. '+(status==='ok'?'Ready to book.':'Waiting.')+' Open Customers.');
    }
    function paintCargo(poses) {
      const [u,v,w,d,height]=warehouseStack;
      if(!cargo.isConnected) {
        for(const i of [0,1]) cargo.append(create('g',{'data-warehouse-box':i}));
        badges.before(cargo);
        power.innerHTML=warehousePower();
        things.before(power);
      }
      paintSetup(poses);
      paintNeighbour(power.dataset.warehouseSetup==='online'?syncOffer:null);
      for(const i of [0,1]) {
        const box=cargo.children[i], carrier=poses.find(p=>p.box===i && ['waiting','carry','lower','unpack'].includes(p.delivery));
        if(!carrier && box.dataset.state==='unpacked') continue;
        const state=carrier?.delivery||'unpacked';
        if(box.dataset.state!==state) {
          box.dataset.state=state;
          box.style.display=state==='waiting'?'none':'';
          if(state==='carry'||state==='lower') {
            box.innerHTML=packed(-w/2,-d/2,0,w,d,height/2,true)+(state==='carry'?ellipse(-9,0,3.4,2.8,'#e1ae89'):'');
          } else if(state==='unpack') box.innerHTML=openCarton(carrier.kit);
          else if(state==='unpacked') box.innerHTML=flatCarton();
        }
        const [tx,ty]=floorPoint(u+w/2,v+d/2,i*2);
        if(!carrier || state==='unpack') {
          box.setAttribute('transform','translate('+tx+' '+ty+')');
          if(carrier) box.lastElementChild.setAttribute('transform','translate(0 '+round(-16-18*carrier.unpack)+')');
          continue;
        }
        const [x,y]=floorPoint(carrier.u,carrier.v);
        const t=carrier.lower, reach=Math.min(1,t*1.45);
        const drop=reach*reach;
        const bob=t>.7?Math.sin((t-.7)/.3*Math.PI)*2:0;
        const cx=x+12, cy=y-carrier.lift-11;
        box.setAttribute('transform','translate('+round(cx+(tx-cx)*reach)+' '+round(cy+(ty-cy)*drop-bob)+') scale('+round(.74+.26*reach)+')');
      }
      // A room without walk-in customers needs a doorway only during the move.
      if(!customersOn && poses.some(p=>p.delivery)) {
        if(!dockDoor.isConnected) { dockDoor.innerHTML=entrance('warehouse'); clutter.before(dockDoor); }
      } else dockDoor.remove();
    }
    function paintCrew() {
      showInspection();
      const present=new Set(), waiting=[];
      const poses=crew.poses();
      if(lastLocation==='warehouse') paintCargo(poses);
      for(const pose of poses) {
        present.add(pose.key);
        if(pose.visitor && pose.waiting) waiting.push(pose);
        const walker=walkerFor(pose), post=pose.visitor?null:groups.get(pose.role).sprites[0];
        if(walker.delivery!==pose.delivery) {
          walker.delivery=pose.delivery;
          if(pose.delivery) walker.node.dataset.delivery=pose.delivery;
          else delete walker.node.dataset.delivery;
          walker.node.style.visibility=pose.delivery==='waiting'?'hidden':'';
        }
        if(!pose.visitor && staffMarks.has(pose.role)) positionStaffMark(staffMarks.get(pose.role),pose.u,pose.v);
        if(walker.away!==pose.away) {
          walker.away=pose.away;
          walker.node.style.display=pose.away?'':'none';
          if(post) post.style.visibility=pose.away?'hidden':'';
        }
        if(pose.visitor) {
          if(pose.waiting && !walker.hit) {
            walker.hit=hitButton('ticket',pose.ticket);
            placeHit(walker.hit,pose.u,pose.v);
          } else if(!pose.waiting && walker.hit) { walker.hit.remove(); walker.hit=null; hitsDirty=true; }
          if(walker.hit) {
            const label=ticketLabels.get(pose.ticket)||'Customer waiting';
            if(walker.hit.getAttribute('aria-label')!==label) walker.hit.setAttribute('aria-label',label);
          }
        }
        if(!pose.away) continue;
        const [x,y]=floorPoint(pose.u,pose.v);
        const transform='translate('+round(x)+'px,'+round(y-pose.lift)+'px)';
        if(walker.transform!==transform){walker.node.style.transform=transform;walker.transform=transform;placeWalker(walker,pose);}
        if(walker.pose!==pose.pose){
          walker.uses[walker.pose].style.display='none';
          walker.uses[pose.pose].style.display='';
          walker.node.dataset.pose=walker.pose=pose.pose;
        }
        if(walker.facing!==pose.facing){
          if(pose.facing<0) walker.body.setAttribute('transform','scale(-1 1)');
          else walker.body.removeAttribute('transform');
          walker.facing=pose.facing;
        }
        const kind=pose.bubble==='request'?'request:'+pose.look+':'+(pose.ready||'ok'):pose.bubble;
        if(walker.kind!==kind){
          walker.kind=kind;
          walker.node.dataset.bubble=kind?kind.split(':')[0]:'';
          if(pose.visitor) walker.node.dataset.ready=pose.ready||'ok';
          walker.bubble.style.display=kind?'':'none';
          if(kind) walker.art.innerHTML=bubbleArt(kind);
        }
      }
      for(const [key,walker] of walkers) {
        if(present.has(key)) continue;
        if(walker.visitor) {
          // A customer who left is gone for good.
          walker.node.remove(); if(walker.hit) { walker.hit.remove(); hitsDirty=true; } walkers.delete(key);
        } else if(walker.away) {
          walker.away=false;walker.node.style.display='none';
          delete walker.node.dataset.delivery;
          walker.delivery=undefined;
          const post=groups.get(key).sprites[0];
          if(post) post.style.visibility='';
        }
      }
      paintQueue(waiting);
      fitHits();
    }
    function focusMonitor(screen) {
      if(!screen) {
        if(activeMonitor?.parentNode) activeMonitor.remove();
        return;
      }
      if(!activeMonitor) {
        activeMonitor=create('g',{class:'doll-sibling-focus','aria-hidden':'true'});
        activeMonitor.innerHTML=face('front',-1,4.1,25,
          '<rect x=".6" y=".6" width="27" height="19" rx="2" fill="none" stroke="#ffdc65" stroke-width="2.8"/>'
          +traced('M10 22h8l-4 5z','#fff2a5','#513147',1))
          +tile(2,11,22,5,2.1,'#ffbe56')+tile(4,12,18,2,2.2,'#fff6c8');
      }
      if(activeMonitor.parentNode!==screen) screen.append(activeMonitor);
    }
    // Keep the operator on the existing layer in front of the desk drawers.
    // Only the body moves. The stool stays at the original service spot.
    function paintSibling(now,still) {
      const body=siblingGroup.sprites[0]?.querySelector('use');
      // The delivery sprite owns the Sibling until the desk has power.
      const warehouseReady=warehousePro && power.dataset.warehouseSetup==='online';
      if(!body || (league<0 && !warehouseReady)) {
        if(stool) {
          stool.remove(); stool=null;
          body?.removeAttribute('transform');
          delete siblingGroup.node.dataset.activity;
          focusMonitor(null);
          siblingRoute.step(now,null,false,true);
        }
        return false;
      }
      if(!stool) {
        stool=create('g',{class:'doll-stool'});
        stool.innerHTML=siblingStool();
        body.before(stool);
      }
      const ready=warehouseReady || (upgraded && !installationPending && !laptops.node.classList.contains('is-installing'));
      const pose=siblingRoute.step(now,siblingJob,ready,still,warehouseReady);
      const paused=siblingJob?.phase==='paused';
      const working=siblingJob && !paused;
      const [x,y]=floorPoint(pose.u,pose.v), [hx,hy]=floorPoint(...slots.sibling[0]);
      const lift=pose.walking?Math.abs(Math.sin(pose.walked/CREW.stepMs*Math.PI))*1.4:0;
      const transform='translate('+round(x-hx)+' '+round(y-hy-lift)+')'+(pose.facing<0?' scale(-1 1)':'');
      if(body.getAttribute('transform')!==transform) body.setAttribute('transform',transform);
      const beat=Math.floor(now/225)%7;
      const tap=!still && !paused && (working?beat%2===1:now%2200<360);
      const action=paused?'paused':pose.walking?'walking':working?'typing':'seated';
      const href=pose.walking ? '#doll-sibling-walk'+(1+Math.floor(pose.walked/CREW.stepMs)%2)
        : '#doll-sibling-'+(siblingJob?'reach':'seat')+(tap?'-type':'');
      if(body.getAttribute('href')!==href) body.setAttribute('href',href);
      if(siblingGroup.node.dataset.activity!==action) siblingGroup.node.dataset.activity=action;
      if(staffMarks.has('sibling')) positionStaffMark(staffMarks.get('sibling'),pose.u,pose.v);
      focusMonitor(working && ready && !pose.walking ? laptopScreens[pose.station] : null);
      return pose.walking && !paused;
    }
    // Walkers move on animation frames only while someone is out on the floor and the
    // room is on screen. Reduced motion keeps everyone at their post and switches poses.
    // Walking is paced at 25 steps a second, in the stop-motion spirit of the dollhouse.
    // Each step repaints the room picture, so the next frame is requested after a short
    // timer instead of on every animation frame.
    let crewTimer=0;
    function runCrew(now=performance.now(),fromFrame=false) {
      if(crewPaused()) return;
      const still=crewStill();
      crew.step(now,still,fromFrame);
      paintCrew();
      const siblingMoving=playtest==='first-shift' && paintSibling(now,still);
      if(!crewFrame && !crewTimer && !still && (siblingMoving || crew.busy())) {
        crewTimer=setTimeout(()=>{
          crewTimer=0;
          crewFrame=requestAnimationFrame(time=>{crewFrame=0;runCrew(time,true);});
        },CREW.frameMs-16);
      }
    }

    // Job tags: one per machine group with jobs on it, on the machine type the jobs are shown
    // on. A group with several jobs shows the one that most needs attention (paused, then
    // preparing, then the least done) and a count; its button opens the panel at all of them.
    // Tags change on game ticks, never in an animation frame.
    const tags=new Map(), tagGroups=new Map();
    const phaseRank={paused:0,prep:1,running:2};
    function tagPoint(id) {
      const [u,v,z=0]=slots[id][0], [w,d]=footprints[id]||[12,8];
      const top=id==='laptop' && upperShelf?shelfTop:z;
      // Centre the photo tag over the bench, clear of the Window AC count.
      if(id==='laptop' && lastLocation==='warehouse') return floorPoint(111,191,70);
      // The tower normally wears its tag directly over the fourth laptop.
      // Leave the centre free for manual jobs, including the touch area browsers
      // add around buttons on small screens.
      if(id==='tower' && playtest==='first-shift' && lastLocation==='basement') {
        const [x,y]=floorPoint(u+w,v,towers.banks.length?64:33);
        return [x+123,y-8,123];
      }
      // Keep the new trophy visible throughout the Finals.
      if(id==='rack' && league>0) {
        // The right-hand end stays put when the sixth rack appears on the left.
        const visible=Math.min(rightmostRack+1,groups.get(id).sprites.length);
        const [right]=roomSlots(id,lastLocation)[Math.max(0,visible-1)];
        // Clear the customer speech bubbles and their touch targets on phones.
        const [x,y]=floorPoint(right+w,v,visible===5?76:visible===4?59:4);
        return [x+55,y-8,55];
      }
      return floorPoint(u+w/2,v+d/2,top+(equipmentHeight[id]||14)+9);
    }
    function paintTag(group,lead,count) {
      const job=lead.job, def=contractArt[job.type]||contractArt.photos;
      const phase=lead.done?'done':job.phase;
      const progress=phase==='prep'?job.prepProgress:phase==='done'?1:job.progress;
      const key=phase+':'+(phase==='paused'?job.reason:'')+':'+Math.round(progress*100)+':'+job.type+':'+count;
      if(group.key===key) return;
      group.key=key;
      group.node.dataset.phase=phase;
      if(count>1) group.node.dataset.count=String(count); else delete group.node.dataset.count;
      const color=phase==='paused'?'#8f8790':phase==='done'?'#4f8a62':def.color;
      const glyph=phase==='done'?glyphs.check:phase==='prep'?glyphs.prep:phase==='paused'?glyphs[reasonGlyph[job.reason]||'pause']:glyphs[def.glyph];
      group.art.innerHTML='<path d="M0 0v-6" stroke="#6b5560" stroke-width="1.2"/>'
        +'<rect x="-17" y="-23" width="34" height="17" rx="8.5" fill="'+(phase==='paused'?'#e9e2dc':'#fff3dc')+'" stroke="'+color+'" stroke-width="1.6"'+(phase==='paused'?' stroke-dasharray="3 2"':'')+'/>'
        +'<circle cx="-8.5" cy="-14.5" r="4.6" fill="none" stroke="#6b556033" stroke-width="2.2"/>'
        +'<circle cx="-8.5" cy="-14.5" r="4.6" fill="none" stroke="'+color+'" stroke-width="2.2" pathLength="100" stroke-dasharray="'+round(progress*100)+' 100" transform="rotate(-90 -8.5 -14.5)"/>'
        +'<g transform="translate(6 -14.5) scale(.9)" stroke="'+(phase==='paused'?'#b4564a':color)+'">'+glyph+'</g>'
        +(count>1?'<g class="doll-job-count"><circle cx="16" cy="-23" r="6.2" fill="#3e3035" stroke="#fff3dc" stroke-width="1.3"/>'
          +'<text x="16" y="-19.6" text-anchor="middle">'+count+'</text></g>':'');
    }
    // One button per group, re-pointed by fitHits when two groups' buttons would overlap.
    function jobHit() {
      const button=document.createElement('button');
      button.type='button';
      button.className='doll-hit doll-hit-job';
      button.addEventListener('click',event=>{
        event.stopPropagation();
        const ids=(button.dataset.jobs||'').split(' ').filter(Boolean).map(Number);
        if(ids.length) onCustomer?.(ids.length===1?{job:ids[0]}:{jobs:ids},event);
      });
      hits.append(button);
      return button;
    }
    const plainLabel=job=>(job.label||'').replace(/ Open Customers\.$/,'');
    function groupLabel(jobs) {
      if(jobs.length===1) return jobs[0].label||'';
      return jobs.length+' jobs share these machines: '+jobs.map(plainLabel).join(' ')+' Open Customers to choose one.';
    }
    function paintJobs(c,now) {
      const counts={};
      for(const id of anchorOrder) counts[id]=groups.get(id)?.count||0;
      const live=new Set();
      jobLights=null;
      for(const job of c?c.jobs:[]) {
        live.add(job.id);
        const anchor=jobAnchor(job,counts);
        if(!anchor) { tags.delete(job.id); continue; }
        let tag=tags.get(job.id);
        if(!tag) {
          tag={id:job.id,done:false,endedAt:0,removeAt:0,started:now,
            estimate:job.progress===0 && job.prepProgress===0 ? job.secondsLeft : null};
          tags.set(job.id,tag);
        }
        tag.endedAt=0; tag.job=job; tag.anchor=anchor;
        if(job.phase==='running') {
          const share=(jobLights?.share||0)+job.share;
          jobLights={share:Math.min(.6,share),color:jobLights?.color||(contractArt[job.type]||contractArt.photos).color};
        }
      }
      // A job that is gone either finished (customerDone shows the tick and the pay) or was
      // cancelled; a tag that hears nothing within a moment clears quietly.
      for(const [id,tag] of tags) {
        if(live.has(id)) continue;
        if(!c) tags.delete(id);   // switched off: running jobs were cancelled
        else if(tag.done) { if(now>=tag.removeAt) tags.delete(id); }
        else if(!tag.endedAt) tag.endedAt=now;
        else if(now-tag.endedAt>1500) tags.delete(id);
      }
      const byAnchor=new Map();
      for(const tag of tags.values()) {
        if(!byAnchor.has(tag.anchor)) byAnchor.set(tag.anchor,[]);
        byAnchor.get(tag.anchor).push(tag);
      }
      for(const [anchor,group] of tagGroups) if(!byAnchor.has(anchor)) removeGroup(anchor);
      for(const [anchor,members] of byAnchor) {
        let group=tagGroups.get(anchor);
        if(!group) {
          const node=create('g',{class:'doll-job','data-group':anchor}), art=create('g');
          node.append(art); jobLayer.append(node);
          group={node,art,hit:jobHit(),key:'',jobs:[],label:''};
          tagGroups.set(anchor,group);
        }
        // Keep a running job and its touch target above a newly installed shelf.
        const [x,y,offset]=tagPoint(anchor);
        if(group.x!==x || group.y!==y) {
          group.x=x; group.y=y;
          group.node.setAttribute('transform','translate('+x+' '+y+')');
          group.leader?.remove();
          if(offset) {
            group.leader=create('path',{d:'M0 -2v10h-'+offset,fill:'none',stroke:'#614751','stroke-width':1.5});
            // The rack connector passes through the Sysadmin's inspection spot.
            // Keep the badge in front and the line behind the worker.
            if(anchor==='rack') {
              group.leader.setAttribute('transform',group.node.getAttribute('transform'));
              svg.insertBefore(group.leader,things);
            } else group.node.prepend(group.leader);
          }
          group.hit.base={left:(100*(x+263)/587)+'%',top:(100*(y-14.5+174)/463)+'%'};
          hitsDirty=true;
        }
        const active=members.filter(t=>!t.done && !t.endedAt);
        const lead=active.length?active.reduce((a,b)=>(phaseRank[b.job.phase]??3)<(phaseRank[a.job.phase]??3)
          || ((phaseRank[b.job.phase]??3)===(phaseRank[a.job.phase]??3) && b.job.progress<a.job.progress)?b:a)
          :members.find(t=>t.done)||members[0];
        paintTag(group,lead,active.length);
        const ids=active.map(t=>t.id), label=groupLabel(active.map(t=>t.job));
        if(ids.join(' ')!==group.jobs.join(' ') || label!==group.label) {
          group.jobs=ids; group.label=label;
          if(ids.length===1 && members.length===1) group.node.dataset.job=String(ids[0]);
          else if(members.length===1) group.node.dataset.job=String(members[0].id);
          else delete group.node.dataset.job;
          group.node.dataset.jobs=members.map(t=>t.id).join(' ');
          hitsDirty=true;
        }
      }
      fitHits();
    }
    function removeGroup(anchor) {
      const group=tagGroups.get(anchor);
      group.leader?.remove();
      group.node.remove(); group.hit.remove(); tagGroups.delete(anchor);
      hitsDirty=true;
    }
    function celebrate(role,now) {
      const post=groups.get(role);
      if(!post?.count) return;
      // A worker may return to their post during the hop. Keep both poses in
      // sync and never cover an outstanding purchase or queued setup marker.
      const walker=walkers.get(role)?.node;
      post.node.classList.add('doll-cheering');
      walker?.classList.add('doll-cheering');
      if(!recentOrders.has(role)) recentOrders.set(role,{icon:'cheer',until:now+1500});
      setTimeout(()=>{
        post.node.classList.remove('doll-cheering');
        walker?.classList.remove('doll-cheering');
      },1200);
    }
    function customerDone(id,amount) {
      const tag=tags.get(id), group=tag&&tagGroups.get(tag.anchor);
      if(!tag || tag.done || !group) return;   // never seen here: finished while away, nothing to replay
      tag.done=true;
      tag.removeAt=performance.now()+2600;
      const others=[...tags.values()].filter(t=>t!==tag && t.anchor===tag.anchor && !t.done && !t.endedAt);
      if(!others.length) paintTag(group,tag,0);
      else { paintTag(group,others[0],others.length); }
      group.jobs=group.jobs.filter(j=>j!==id); group.label=groupLabel(others.map(t=>t.job));
      hitsDirty=true;
      const float=create('g',{class:'doll-job-float','data-job':id});
      float.append(create('text',{x:0,y:-28,'text-anchor':'middle'}));
      float.firstChild.textContent=amount;
      if(playtest==='first-shift' && !crewStill() && !crewPaused() && !document.hidden) {
        const now=performance.now(), mood=customerMood(tag,now);
        const face=create('g',{'data-mood':mood,transform:'translate(-'+Math.max(38,17+amount.length*4)+' -33)'});
        face.innerHTML=customerPortrait(tag.job.type,mood);
        float.append(face);
        celebrate(tag.job.crew,now);
      }
      group.node.append(float);
      float.addEventListener('animationend',()=>float.remove(),{once:true});
      setTimeout(()=>float.remove(),2600);
      fitHits();
    }

    // Room buttons never cover one another. After the buttons are placed in room units, this
    // pass measures them on screen (where the finger-sized minimums apply) and:
    //  0. uses one queue button when customers stand closer than 24 px apart;
    //  1. merges job buttons that overlap into one button over both, which opens the panel at
    //     every job under it, so each job stays reachable;
    //  2. moves a customer or queue button off the job buttons, keeping at least 24 px each way,
    //     or withdraws it when the room is too small for both.
    // Job buttons win because they sit on fixed machines, while a waiting customer can also be
    // reached from the Customers button. It runs when buttons change and when the room resizes.
    let hitsDirty=false;
    const MIN_HIT=24;
    const hitSize=new ResizeObserver(()=>{ hitsDirty=true; fitHits(); });
    hitSize.observe(hits);
    function restoreJobTargets() {
      // Restore each group's own keyboard action. The last fit may have merged it with a neighbour.
      for(const g of tagGroups.values()) {
        g.hit.hidden=!g.jobs.length;
        g.hit.dataset.jobs=g.jobs.join(' ');
        if(g.jobs.length===1) g.hit.dataset.job=String(g.jobs[0]); else delete g.hit.dataset.job;
        if(g.hit.getAttribute('aria-label')!==g.label) g.hit.setAttribute('aria-label',g.label);
      }
    }
    function fitHits() {
      if(!hitsDirty) return;
      hitsDirty=false;
      const box=hits.getBoundingClientRect();
      if(!box.width || !box.height) {
        restoreJobTargets();   // keyboard still works; ResizeObserver fits geometry when the picture returns
        return;
      }
      // The picture's SVG and hit layer share a transform. Comparing SVG screen and viewport
      // scales cancels the viewBox scale without rounding the picture's fractional CSS width.
      const scale=svg.getScreenCTM().a/svg.getCTM().a;
      const buttons=[...hits.children];
      // Start from the layout in room units.
      for(const b of buttons) {
        if(!b.base) continue;
        b.style.left=b.base.left; b.style.top=b.base.top;
        b.style.width=b.base.width||''; b.style.height='';
        b.classList.remove('doll-hit-fitted','doll-hit-crowded');
      }
      const jobs=[...tagGroups.values()].filter(g=>g.jobs.length);
      restoreJobTargets();
      const shown=b=>!b.hidden && getComputedStyle(b).display!=='none';
      const place=(b,r)=>{
        b.classList.add('doll-hit-fitted');
        b.style.left=((r.l-box.left)/scale)+'px'; b.style.top=((r.t-box.top)/scale)+'px';
        b.style.width=((r.r-r.l)/scale)+'px'; b.style.height=((r.b-r.t)/scale)+'px';
      };
      // 0. Customers who stand closer than a finger (24 px between centres, as WCAG 2.5.8 asks)
      // share one button over the queue, as on narrow rooms; otherwise neighbouring customer
      // buttons are split halfway between them.
      hits.classList.remove('doll-hits-queue');
      const tickets=buttons.filter(b=>b.classList.contains('doll-hit-ticket') && shown(b)).map(b=>({b,r:b.getBoundingClientRect()}))
        .sort((a,b)=>a.r.left-b.r.left);
      const centre=t=>t.r.left+t.r.width/2, apart=(a,b)=>Math.hypot(centre(a)-centre(b),(a.r.top+a.r.bottom-b.r.top-b.r.bottom)/2);
      if(tickets.some((t,i)=>i && apart(t,tickets[i-1])<MIN_HIT*scale)) hits.classList.add('doll-hits-queue');
      else for(let i=1;i<tickets.length;i++) {
        const a=tickets[i-1], b=tickets[i];
        if(a.r.right<=b.r.left) continue;
        const mid=(centre(a)+centre(b))/2;
        a.r={left:a.r.left,top:a.r.top,right:mid-scale/2,bottom:a.r.bottom}; b.r={left:mid+scale/2,top:b.r.top,right:b.r.right,bottom:b.r.bottom};
        place(a.b,{l:a.r.left,t:a.r.top,r:a.r.right,b:a.r.bottom}); place(b.b,{l:b.r.left,t:b.r.top,r:b.r.right,b:b.r.bottom});
      }
      const rect=b=>{ const r=b.getBoundingClientRect(); return {l:r.left,t:r.top,r:r.right,b:r.bottom}; };
      // Two buttons meet when they share more than a quarter of a pixel: a thin sliver along an
      // edge counts, buttons that only touch do not.
      const meet=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t))>.25;
      // 1. Merge overlapping job buttons, in the order the jobs were accepted.
      const order=g=>Math.min(...g.jobs);
      const cells=jobs.sort((a,b)=>order(a)-order(b)).map(g=>({groups:[g],r:rect(g.hit)}));
      for(let merged=true; merged;) {
        merged=false;
        for(let i=0;i<cells.length && !merged;i++) for(let j=i+1;j<cells.length && !merged;j++) {
          if(!meet(cells[i].r,cells[j].r)) continue;
          const a=cells[i].r, b=cells[j].r;
          cells[i]={groups:[...cells[i].groups,...cells[j].groups],r:{l:Math.min(a.l,b.l),t:Math.min(a.t,b.t),r:Math.max(a.r,b.r),b:Math.max(a.b,b.b)}};
          cells.splice(j,1); merged=true;
        }
      }
      for(const cell of cells) {
        if(cell.groups.length<2) continue;
        const [first,...rest]=cell.groups, all=cell.groups.flatMap(g=>g.jobs).sort((a,b)=>a-b);
        for(const g of rest) g.hit.hidden=true;
        first.hit.dataset.jobs=all.join(' '); delete first.hit.dataset.job;
        const views=all.map(id=>tags.get(id)?.job).filter(Boolean);
        first.hit.setAttribute('aria-label',groupLabel(views));
        place(first.hit,cell.r);
      }
      // 2. Move customer and queue buttons off the job buttons: cut each at the job button's
      // edge, or, when what is left is under 24 px, let it reach past its own edge onto the
      // floor (inside the room), and keep the option that still covers most of the original.
      const solid=cells.map(c=>c.r), gap=scale;
      // Inside the room's area (the picture can be smaller than a finger-sized button).
      const area0=container.getBoundingClientRect();
      const inRoom=o=>o.l>=area0.left-.5 && o.t>=area0.top-.5 && o.r<=area0.right+.5 && o.b<=area0.bottom+.5;
      const area=o=>Math.max(0,o.r-o.l)*Math.max(0,o.b-o.t);
      const common=(a,b)=>area({l:Math.max(a.l,b.l),t:Math.max(a.t,b.t),r:Math.min(a.r,b.r),b:Math.min(a.b,b.b)});
      const min=MIN_HIT*scale;
      for(const b of buttons) {
        if(b.classList.contains('doll-hit-job') || !shown(b)) continue;
        const r=rect(b);
        if(!solid.some(h=>meet(r,h))) continue;
        const options=[];
        for(const h of solid) {
          if(!meet(r,h)) continue;
          options.push({...r,r:h.l-gap,l:Math.min(r.l,h.l-gap-min)},{...r,l:h.r+gap,r:Math.max(r.r,h.r+gap+min)},
            {...r,b:h.t-gap,t:Math.min(r.t,h.t-gap-min)},{...r,t:h.b+gap,b:Math.max(r.b,h.b+gap+min)});
        }
        const fits=options.filter(o=>inRoom(o) && !solid.some(h=>meet(o,h)));
        // No room left beside the jobs (a room under two fingers tall): the customer button steps
        // aside rather than cover a job. The Customers button beside the room still opens them.
        if(!fits.length) { b.classList.add('doll-hit-crowded'); continue; }
        place(b,fits.reduce((a,o)=>common(o,r)>common(a,r) || (common(o,r)===common(a,r) && area(o)<area(a))?o:a));
      }
    }

    // customers: the read-only view of walk-in customers from the game, or null when they are
    // off: {waiting:[{id,type,ready,label}], jobs:[{id,type,phase,progress,secondsLeft,prepProgress,prepLeft,
    // reason,share,crew,machine,label}]}. The room reads it and never changes the game.
    function render(state,stage,drops,customers=null,litLaptops=basementLaptops.length,workstationOrdered=false) {
      const locationChanged=lastLocation!==state.location;
      if(locationChanged) { pendingPurchase=null; clearArrival(); }
      const showFlyer=state.location==='basement' && (state.customerHistory?.lan?.completed ?? 0)>=2;
      const leaves=benchLeafCount(state.location,state.machines.laptop);
      const nextLeague=leagueLevel(playtest,state.location,state.customerHistory);
      const milestone=window.Economy.MILESTONES[0].count;
      const laptopSlots=laptopLayout(state.location,state.machines.laptop,playtest,milestone);
      const nextStation=laptopSlots===twoRows;
      const warehouse=state.location==='warehouse';
      const nextDocks=warehouse && playtest==='first-shift' && state.machines.laptop>=milestone;
      const rebuildDesk=locationChanged || nextStation!==upgraded || nextDocks!==warehousePro;
      const nextPacking=basementFull(state.location,state.machines.rack);
      const nextHeight=showFlyer ? (nextStation ? shelfTop : 37) : 0;
      let changed=rebuildDesk || nextHeight!==flyerHeight || leaves!==leafCount || league!==nextLeague || packing!==nextPacking;
      if(nextPacking!==packing) {
        packing=nextPacking;
        if(packing) {
          const [u,v,w,d]=frontCarton;
          parcel.innerHTML=feetShadow(u,v,w,d)+packed(u,v,0,w,d,22,true);
          parcel.classList.toggle('doll-arriving',!locationChanged && drops>0 && !crewStill() && !crewPaused());
          svg.insertBefore(parcel,badges);
        } else parcel.remove();
      }
      upgraded=nextStation;
      warehousePro=nextDocks;
      league=nextLeague;
      flyerHeight=nextHeight;
      leafCount=leaves;
      const doorChanged=!!customers!==customersOn;
      if(doorChanged){
        customersOn=!!customers;
        if(!customersOn) recentOrders.clear();
        frame.classList.toggle('doll-customers',customersOn);
      }
      if(changed || doorChanged) background(state.location);
      if(updatePlan(state)) changed=true;
      const hot=room.dataset.heat==='hot';
      const reaction=league<0?'':moveReady?(hot?'moving-hot':'moving'):(hot?'hot':'sleeping');
      if(reaction!==(cat.dataset.reaction||'')) {
        cat.dataset.reaction=reaction;
        if(reaction) {
          cat.innerHTML=workshopCat(hot,moveReady);
          if(!cat.parentNode) svg.insertBefore(cat,things);
          catTail=cat.querySelector('.doll-cat-tail');
          tailAngle=0;
        } else {
          cat.remove();
          catTail=null;
        }
        changed=true;
      }
      const rush=state.active?.id==='rush';
      if(rushing!==rush) {
        rushing=rush;
        frame.classList.toggle('doll-rushing',rush);
        changed=true;
      }
      if(locationChanged){
        if(state.location!=='warehouse') {
          paintNeighbour(null);
          dockDoor.remove();
          cargo.remove();
          cargo.replaceChildren();
          power.remove();
          delete power.dataset.warehouseSetup;
        }
        // The basement cooler sits behind bank B. Other rooms keep the
        // original paint order. Workers use this same order for occlusion.
        const depthOf=id=>floorPoint(...roomSlots(id,state.location)[0].slice(0,2))[1];
        order.sort((a,b)=>depthOf(a)-depthOf(b));
        for(const id of order) things.append(groups.get(id).node);
        // Rebuild the cooler at its new coordinates even if the count holds.
        groups.get('liquid').sprites.pop()?.remove();
        recentOrders.clear();
        updateTargets(state.location);
        if(state.location==='mall'){
          signLight=light('neon',56,1,93,46);
          signOn=true;
        }else if(signLight){signLight.remove();signLight=null;}
        lastLocation=state.location;
      }
      if(lastStage!==stage){
        const cable=(stage>=1?ground(136,161,199,161,1,2,'#665966')+ground(199,161,199,81,1,2,'#665966'):'');
        clutter.innerHTML=cable+(stage>=2?carton(11,84,0,18,21,12):'')+(stage>=3?carton(10,90,12,14,14,12):'');
        lastStage=stage;
      }
      let towerBankCount = 0;
      if(state.location==='basement' && state.machines.tower>=5){
        towerBankCount = state.machines.tower>=window.Economy.MILESTONES[0].count ? 2 : 1;
      }
      if (towerBankCount !== 2 && towers.banks.length === 2) {
        bankPowerPending = false;
        towers.node.classList.remove('is-powering-on');
      } else if (towerBankCount === 2 && towers.banks.length < 2 && !locationChanged && drops > 0) {
        bankPowerPending = true;
      }
      for(const id of order){
        const n=state.machines[id]??state.coolers[id]??state.staff[id]??0;
        const g=groups.get(id);
        const bankCount = id==='tower' ? towerBankCount : 0;
        const marks=id==='laptop'?laptopSlots:roomSlots(id,state.location);
        const wanted=Math.min(n,marks.length);
        const individualSlots = bankCount ? 0 : wanted;
        if(g.count===n && g.banks.length===bankCount && g.sprites.length===individualSlots && !(id==='laptop' && rebuildDesk)) continue;
        changed=true;
        if(n){
          g.node.setAttribute('data-equipment',id);
          g.node.setAttribute('data-count',String(n));
        }else{
          g.node.removeAttribute('data-equipment');
          g.node.removeAttribute('data-count');
        }
        const indicator = n && !bankCount && indicatorPositions[id];
        if(indicator && !g.light){
          const [u,v,z=0]=marks[0], [dx,dy,dz]=indicator;
          g.light=light(id==='fan'?'rotor':'led',u+dx,v+dy,z+dz,id==='fan'?14:3);
          if (id==='laptop') g.light.classList.add('doll-laptop-led');
        }else if(!indicator && g.light){
          g.light.remove();g.light=null;
        }
        while(g.sprites.length>individualSlots)g.sprites.pop().remove();
        g.boxes=bankCount ? towerBankSites.slice(0,bankCount).map(site=>site.box)
          : marks.slice(0,wanted).map(([u,v,z])=>unitBox(id,u,v,z));
        const station=id==='laptop' && upgraded;
        const docked=station || (id==='laptop' && warehousePro);
        if(id==='laptop' && rebuildDesk) {
          finishInstallation();
          installationPending=station && workstationOrdered && !locationChanged && drops>0;
          if(installationPending) drops--;
          g.node.classList.toggle('doll-workstation',docked);
          g.node.replaceChildren();
          g.sprites.length=laptopScreens.length=screenBars.length=0;
          screenBeat=-1;
          upperShelf=null;
          deskLight=null;
          if(station) {
            upperShelf=create('g',{class:'doll-laptop-shelf'});
            upperShelf.innerHTML=workstation(equipped);
            deskLight=upperShelf.querySelector('.doll-desk-light');
            g.node.append(upperShelf);
          } else delete g.node.dataset.pace;
        }
        while(g.sprites.length<individualSlots){
          const [u,v,z=0]=marks[g.sprites.length], [x,y]=floorPoint(u,v,z);
          const socket=create('g',{transform:'translate('+x+' '+y+')'});
          const unit=create('g',{class:'doll-unit'});
          const footprint=footprints[id];
          if(footprint)unit.innerHTML=feetShadow(0,0,...footprint)+(docked?dock(station):'');
          if(!docked)unit.append(create('use',{href:'#doll-'+id}));
          const onShelf=id==='laptop' && z===shelfTop;
          if(station) {
            unit.style.setProperty('--slot',g.sprites.length);
          }else if(drops>0){
            unit.classList.add('doll-arriving');
            unit.addEventListener('animationend',()=>unit.classList.remove('doll-arriving'),{once:true});
            drops--;
          }
          socket.append(unit);
          // Keep inventory indices stable. The left end of each row
          // paints first so the next cabinet's lights stay visible.
          if(id==='rack' && g.sprites.length===5) g.node.prepend(socket);
          else if(id==='rack' && g.sprites.length===innerRack) g.node.insertBefore(socket,g.sprites[aisleRack]);
          else (onShelf?upperShelf:g.node).append(socket);
          g.sprites.push(socket);
        }
        while(g.banks.length>bankCount) g.banks.pop().remove();
        while(g.banks.length<bankCount){
          const [x,y]=towerBankSites[g.banks.length].point;
          const bank=create('g',{class:'doll-tower-bank',transform:'translate('+x+' '+y+')','aria-hidden':'true','pointer-events':'none'});
          bank.innerHTML=wiredTowerBankArt();
          g.node.append(bank);
          g.banks.push(bank);
        }
        if(n>wanted && !(id in state.staff)){
          if(!g.badge){
            g.badge=create('g',{class:'doll-count'});
            g.badge.append(create('rect',{x:-2,y:0,width:28,height:14,rx:6}),create('text',{x:12,y:10.7,'text-anchor':'middle'}));
            badges.append(g.badge);
          }
          const text='×'+(n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+'k':n);
          // A badge can outlast a change of furniture. Leave the front aisle clear.
          const [x,y]=floorPoint(...marks[0]);
          const offsets={laptop:warehouse?(warehousePro?[-85,11]:[-61,23]):league>=0?[80,54]:[17,23],tower:league>=0 && bankCount?[-18,51]:[10,20],
            rack:state.location==='basement'?[-19,-75]:[9,22],gpu:[14,23],ac:[7,17],fan:[1,19],liquid:[8,22],cluster:[9,24],mainframe:[7,24],exascale:[11,27]};
          const [dx,dy]=offsets[id];
          g.badge.setAttribute('transform','translate('+(x+dx)+' '+(y+dy)+')');
          g.badge.lastChild.textContent=text;
          const w=Math.max(28,6+text.length*6.6);
          g.badge.firstChild.setAttribute('width',w);g.badge.lastChild.setAttribute('x',w/2-2);
        }else if(g.badge){g.badge.remove();g.badge=null;}
        g.count=n;
      }
      const screenCount=warehouse || state.location==='basement'?laptops.sprites.length:0;
      const litScreens=warehouse || litLaptops>=basementLaptops.length?screenCount:Math.min(screenCount,litLaptops);
      const throttled = screenCount > 0 && hot;
      if(upgraded && (!laptops.node.dataset.pace || laptopsThrottled!==throttled)) {
        laptops.node.dataset.pace=throttled?'throttled':'earning';
      }
      if (laptopsThrottled !== throttled) {
        laptopsThrottled = throttled;
        phosphor.firstElementChild.setAttribute('stop-color', throttled ? '#edc38b' : '#edffe3');
        phosphor.lastElementChild.setAttribute('stop-color', throttled ? '#b18d5c' : '#83edbf');
        changed = true;
      }
      while(laptopScreens.length>screenCount) laptopScreens.pop().remove();
      if(screenBars.length>screenCount) screenBars.length=screenCount;
      for(let slot=0;slot<screenCount;slot++) {
        let screen=laptopScreens[slot];
        if (!screen) {
          screen=laptopScreen(slot+1,upgraded || warehousePro,league>=0 || warehouse);
          if(league>=0 || warehouse) screenBars.push(screen.querySelector('.doll-screen-work'));
          laptops.sprites[slot].firstElementChild.append(screen);
          laptopScreens.push(screen);
        }
        const mode=slot<litScreens?'lit':'dim';
        // During move-in the crew turns on each installed screen in sequence.
        if(warehouse && screen.hasAttribute('data-laptop-screen')) continue;
        if (screen.getAttribute('data-laptop-screen')!==mode) {
          screen.setAttribute('data-laptop-screen',mode);
          screen.querySelector('.doll-laptop-glow').setAttribute('opacity',slot<litScreens?'1':'0');
          changed=true;
        }
      }
      const assigned=(league>=0 || warehousePro) && customers?.jobs.filter(job=>job.crew==='sibling' && job.queuedBehind==null);
      siblingJob=assigned && (assigned.find(job=>job.phase==='running') || assigned.find(job=>job.phase==='prep') || assigned[0]);
      const siblingRate=window.Economy.lookup('staff','sibling')?.jobsPerSecond[state.staff.sibling-1]||0;
      siblingHalfMs=siblingRate?Math.max(120,Math.min(500,500/siblingRate)):0;
      const now=performance.now();
      ticketLabels=new Map((customers?.waiting||[]).map(t=>[t.id,t.label]));
      syncOffer=customers?.sync;
      crew.sync({location:state.location,moveIn:moveInPending,machines:state.machines,coolers:state.coolers,staff:state.staff,towerBankCount,firstShift:playtest==='first-shift',
        sysadminEnabled:state.staff.sysadminEnabled!==false,heat:room.dataset.heat||'cool',plant:!!equipped.plant,customers},now);
      moveInPending=false;
      if(staffMarks.size || recentOrders.size || customers?.jobs.length) paintStaffMarks(customers,now);
      paintJobs(customers,now);
      runCrew();
      updateAccents();
      showBankPower();
      showInstallation();
      if(playtest==='first-shift') {
        if(changed || hot!==!!ripples.parentNode) showStress(hot);
        showPurchase(now);
      }
      if(changed){
        const labels={laptop:'Old Laptop',tower:'Desktop Tower',rack:'Rack Server',gpu:'GPU Rig',cluster:'AI Training Cluster',mainframe:'Quantum Mainframe',exascale:'Exascale Array',ac:'Window AC',fan:'Box Fan',liquid:'Liquid Loop',sibling:'Little Sibling',sysadmin:'Sysadmin',manager:'Purchasing Manager'};
        const contents=order.filter(id=>groups.get(id).count).map(id=>{
          const count=groups.get(id).count;
          if(id==='laptop' && litScreens) {
            const description=upperShelf && litScreens===twoRows.length?'ten screens lit in two rows at workstations'
              :['first screen lit','first two screens lit','first three screens lit','first four screens lit','first five screens lit'][litScreens-1];
            return labels[id]+' ×'+count+', '+description+(laptopsThrottled?', slowed by heat':'');
          }
          if(id==='tower' && towerBankCount) {
            const drawn=5*towerBankCount;
            const bankLabel=towerBankCount===1?'one wired bank':'two wired banks';
            return count+' Desktop Towers'+(count>drawn?', '+drawn+' shown':'')+' in '+bankLabel;
          }
          if(id==='rack' && state.location==='basement' && count>=3) {
            if(count>aisleRack) return count+' Rack Servers, '+(count>basementRacks.length?'eight shown, ':'')
              +'six along the wall and '+(count>innerRack?'two':'one')+' freestanding';
            const number=['three','four','five','six'][count-3];
            return count+' Rack Servers, '+number+' in a row';
          }
          return labels[id]+(id in state.staff?' level ':' ×')+count;
        });
        if(flyerHeight) contents.push('Tournament Night flyer from the Gaming café');
        if(reaction && (hot || moveReady)) contents.push('cat'+(hot?' sweating':'')+(moveReady?' in a moving box':''));
        if(rushing) contents.push('rush job in progress');
        if(warehouse) contents.push('moving boxes unpacked at the loading bay, '+(warehousePro?'docked workstations':'workbench')+' wired for power');
        if(packing) contents.push('moving boxes and expansion plans for the next space, '+planPercent+'% of the move goal earned this run'+(moveReady?', ready to move out':''));
        if(league>0) contents.push(league===3?'League sign with a championship star':league===2?'League sign with a glowing trophy':'League sign with an unlit trophy');
        svg.setAttribute('aria-label',window.Economy.LOCATIONS[state.location].room+'. '+(contents.length?contents.join(', '):'An empty workbench is ready for your first laptop.'));
      }
    }
    return {render,setDecor,install,moveIn:()=>{moveInPending=true;},credit:crew.credit,customerDone,customerOrder,onCustomer:fn=>{onCustomer=fn;}};
  }
  // The floor planner and crew are exposed for the Node tests and tools/perf-staff.js.
  window.RoomScene={mount,thumbnail,ticketStatus,basementFull,crew:{createCrew,createSiblingRoute,floorGrid,findPath,serviceSpot,slots,roomSlots,laptopLayout,leagueLevel,furniture,CREW,
    customerSpots,jobAnchor,customerMood,visitorLooks,contractArt,footprints,equipmentHeight,floorPoint,workerRect,overlaps,unitBox}};
  if (typeof module === 'object' && module.exports) module.exports = window.RoomScene;
})();
