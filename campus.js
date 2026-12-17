// Campus Martius and the gardens across the Tiber. Angles run from south to east.
export function draw(k, kind, w, d, front) {
  const { box: b, cyl: c, rock, ivory, stone, trim, brick, red, wine,
    gold, wood, dark, leaf } = k
  const blue = 0x24476c, teal = 0x217877, bronze = 0x93602e, saffron = 0xf49a33
  const jade = 0x427370, rose = 0xbb5148, water = 0x38acb8, foam = 0x94e0d4
  const { PI: pi, sin, cos, tan, hypot, atan2 } = Math
  const X = w / 2, Z = d / 2, signs = [-1, 1]

  // A tangent bay, with local u along the cornice and v outward.
  function bay(x, z, a = 0) {
    const px = (u, v) => x + u * cos(a) + v * sin(a)
    const pz = (u, v) => z - u * sin(a) + v * cos(a)
    function slab(u, y, v, width, height, depth, color, roll = 0, pitch = 0) {
      b(px(u,v), y, pz(u,v), width, height, depth, color, roll, a, pitch)
    }
    function arch(y, radius, v, depth, color) {
      for (let j = -4; j <= 4; j++) {
        const t = j * pi / 9
        slab(radius*sin(t), y+radius*cos(t), v, radius*.37,
          j ? .43 : .67, depth, j ? color : gold, -t)
      }
    }
    function pillar(u, y, v, h, r, color) {
      column(px(u,v), y, pz(u,v), h, r, color)
    }
    function idol(u, y, v, h, color = ivory) {
      slab(u,y+.46,v,h*.52,.92,h*.52,blue)
      slab(u,y+.97,v,h*.6,.15,h*.6,gold)
      k.statue(px(u,v),y+1.05,pz(u,v),h,color)
    }
    return { slab, arch, pillar, idol }
  }
  function column(x,y,z,h,r,color) {
    c(x,y+.19,z,r*1.4,.38,ivory)
    c(x,y+h/2,z,r,h-.55,color,10,.84)
    c(x,y+h-.55,z,r,.18,gold)
    c(x,y+h-.23,z,r,.46,ivory,8,1.48)
  }
  function tree(x,y,z,h,pine=false) {
    c(x,y+h*.31,z,h*.044,h*.62,wood,7,.68)
    if (pine) {
      rock(x,y+h*.77,z,h*.39,h*.22,h*.36,leaf[3])
      rock(x+h*.1,y+h*.87,z,h*.31,h*.17,h*.31,leaf[1])
    } else {
      rock(x,y+h*.52,z,h*.145,h*.39,h*.145,leaf[3])
      c(x,y+h*.81,z,h*.118,h*.48,leaf[1],7,.05)
    }
  }
  function roundel(x,z,r) {
    for (const [i,color] of [wine,gold,blue,ivory,teal].entries())
      c(x,.044+i*.007,z,r*[1,.94,.9,.76,.71][i],.07,color,32)
    for (let j=0;j<12;j++) {
      const a=j*pi/6
      b(x+r*.45*sin(a),.107,z+r*.45*cos(a),r*.21,.013,r*.21,j%2?gold:ivory,0,a+pi/4)
    }
    c(x,.107,z,r*.26,.024,gold,12)
  }
  function gate(z,h,span) {
    const {slab,arch,pillar} = bay(0,z)
    for (const s of signs) {
      slab(s*(span+2.8)/2,h/2,0,span-2.8,h,1.2,stone)
      pillar(s*3.35,0,.76,h,.42,rose)
      slab(s*(span+3.6)/2,h*.53,.63,span-4.1,h*.61,.12,blue)
      slab(s*(span+3.6)/2,h*.53,.72,1.2,1.2,.14,gold,pi/4)
    }
    arch(h-3,2.85,0,1.55,ivory)
    slab(0,h+.22,0,span*2+.4,.5,2.3,wine)
    slab(0,h+.6,0,span*2+.8,.28,2.6,ivory)
  }

  if (kind === 'pantheon' || kind === 'hadrian' || kind === 'mausoleum') {
    const temple = kind === 'pantheon', square = kind === 'hadrian'
    const R = X-1.35, z = temple ? -Z+X : 0, h = temple ? 14 : square ? 9 : 7
    if (!front) {
      if (square) b(0,.028,0,w,.055,d,trim)
      else c(0,.028,z,R+1,.055,trim,48)
      roundel(0,z,R*.44)
      for (const s of signs) {
        b(s*2.46,.075,(Z+z)/2,.23,.022,Z-z,blue)
        b(s*2.7,.075,(Z+z)/2,.15,.022,Z-z,gold)
      }
      for (let j=0;j<24;j++) {
        const a=j*pi/12
        if (cos(a)>.94) continue
        const {slab}=bay((R-5)*sin(a),z+(R-5)*cos(a),a)
        slab(0,.069,0,2,.024,2,ivory,pi/4)
        slab(0,.086,0,1.45,.016,1.45,j%2?jade:wine,pi/4)
      }
    }
    const n=32, step=2*pi/n
    for (let j=0;j<n;j++) {
      const a=j*step
      if ((cos(a)>.38)!==front) continue
      const {slab,pillar,idol,arch}=bay(R*sin(a),z+R*cos(a),a)
      const span=2*R*tan(step/2)
      const opening = j===0 || (!temple && !square && (j===1 || j===31))
      if (!opening) {
        const cut = (j===1 || j===31) ? Math.max(0,3.05-span/2) : 0
        const shift = (j===1?1:-1)*cut/2
        slab(shift,h/2,0,span+.19-cut,h,1.5,temple?brick:stone)
        slab(shift,h*.45,-.78,span-.14-cut,h*.77,.18,j%2?rose:blue)
        if (j%2===0) {
          pillar(0,0,-1.3,h*.82,.44,j%4?ivory:jade)
          if (!square) slab(0,h*.46,.85,.47,h*.92,.44,trim)
        } else if (j%4===3 && cos(a)<.8) {
          idol(0,0,-2.04,temple?4:3)
          arch(h*.57,1.24,-.99,.45,ivory)
        }
        slab(shift,.53,0,span+.23-cut,1.06,1.95,trim)
      }
      slab(0,h-.96,0,span+.24,.6,1.95,wine)
      slab(0,h-.49,0,span+.25,.28,2.1,gold)
      slab(0,h-.12,0,span+.27,.46,2.42,ivory)
    }
    if (temple) {
      if (front) {
        // Sloping copper panels surround a real open oculus.
        for (let j=0;j<32;j++) {
          const a=j*step
          const {slab}=bay(0,z,a)
          for (let i=0;i<8;i++) {
            const t=i*.17, u=t+.17
            const r=R*cos(t), q=R*cos(u), y=h+13*sin(t), dy=13*(sin(u)-sin(t))
            const pitch=atan2(dy,r-q), len=hypot(dy,r-q)
            slab(0,y+dy/2,(r+q)/2,2*r*tan(step/2)+.08,.52,len+.12,
              i<2?trim:j%2?jade:teal,0,pitch)
            slab(0,y+dy/2-.34*cos(pitch),(r+q)/2-.34*sin(pitch),
              q*.138,.18,len*.72,i%2?trim:stone,0,pitch)
          }
          slab(0,h+12.74,R*cos(1.36),.92,.66,.64,gold)
        }
        gate(z+R,11,6)
        b(0,11.75,20.4,27,1.5,8.8,ivory)
        b(0,11.75,24.85,26,.84,.19,wine)
        for(let i=-12;i<=12;i++) {
          const rise=4.25-.32*Math.abs(i)
          b(i,12.5+rise/2,20.4,1.01,rise,8.7,rose)
          b(i,11.75,24.93,.27,.42,.12,gold)
        }
        for(const s of signs) {
          b(s*6.7,14.75,20,14.1,.55,10,brick,-s*.31)
          b(s*6.7,14.7,24.83,14.2,.42,.32,ivory,-s*.31)
        }
        c(0,14.2,24.85,1.42,.28,gold,16,1,0,0,pi/2)
        k.statue(0,17.05,20,3.6,gold)
      } else {
        b(0,.03,20,27,.06,10,stone)
        for(const s of signs) for(const x of [3.6,6.4,9.45,12.5]) {
          column(s*x,0,23.4,11,.69,blue)
          if(x>6) column(s*x,0,19.6,11,.65,rose)
        }
      }
    } else {
      if (square) {
        for(let j=0;j<4;j++) {
          if ((j===0)!==front) continue
          const a=j*pi/2, {slab,pillar,idol}=bay(21*sin(a),21*cos(a),a)
          for(let i=-5;i<=5;i++) {
            if (!j && Math.abs(i)<=1) continue
            const u=i*3.9
            slab(u,4,0,4,8,1.1,stone)
            slab(u,4,.56,2.94,5,.14,trim)
            pillar(u,0,.47,8,.34,ivory)
          }
          slab(0,8.45,0,43.9,1,2,wine)
          slab(0,9,0,44,.32,2,ivory)
          for(const s of signs) idol(12*s,9.16,-.15,3.4)
        }
      }
      if(front) {
        gate(Z-1.5,h,6)
        if(square) b(0,h+.25,0,w,.5,d,stone)
        else c(0,h+.25,0,R+1,.5,stone,40)
        for(let i=0;i<2;i++) {
          const r=R*(.89-i*.28), y=h+.5+i*5
          c(0,y+2,0,r,4,i?stone:trim,40,square?1:.83)
          c(0,y+4,0,r*(square?1.02:.86),.52,ivory,40)
          c(0,y+4.6,0,r*(square?1:.85),.8,leaf[1],40,.92)
          for(let j=0;j<20;j++) {
            const a=j*pi/10
            if(square) column(r*sin(a),y,r*cos(a),4,.36,j%2?rose:ivory)
            if(j%2===0) tree(r*.79*sin(a),y+5,r*.79*cos(a),4+i)
          }
        }
        c(0,h+12,0,3.4,3,blue,12,.8)
        c(0,h+13.6,0,3,.4,gold)
        k.statue(0,h+13.8,0,square?7:5,gold)
      } else for(const s of signs) {
        const x=s*(square?8:6)
        b(x,.7,Z-5,2.6,1.4,2.6,blue)
        c(x,6.4,Z-5,1.18,10,rose,4,.49,0,pi/4)
        c(x,12.2,Z-5,.58,1.6,gold,4,0,0,pi/4)
        k.block(x,Z-5,2.6,2.6)
      }
    }
    return
  }

  // Seat rows rise outwards. Radial bays widen with the radius of each tread.
  function stand(x,z,a,span,depth,rows,index,curve=0) {
    const {slab,pillar,arch}=bay(x,z,a)
    const rise=.79, h=rows*rise, step=depth/rows
    const width=v=>span*(curve?1+v/curve:1)
    const aisle=index%4===0, paint=index%2?red:saffron
    for(let i=0;i<rows;i++) {
      const v=(i-rows+.5)*step, y=rise*(i+1), W=width(v+step/2)
      slab(0,y/2,v,W+.045,y,step+.025,aisle?trim:i%3?stone:ivory)
      if(aisle) slab(0,y-.21,v-step*.49,W*.58,.43,step*.54,ivory)
      else slab(0,y+.045,v+.14,W*.73,.1,step*.54,i%3?paint:blue)
    }
    slab(0,h*.5,0,span+.06,h,.8,brick)
    slab(0,h*.34,.416,span*.66,h*.68,.07,wine)
    slab(0,h*.29,.48,span*.51,h*.58,.08,dark)
    arch(h*.57,span*.29,.55,.36,stone)
    pillar(-span*.46,0,.47,h,.32,ivory)
    slab(0,h,0,span+.21,.43,1.58,ivory)
    slab(0,h+.37,0,span+.16,.32,1.28,blue)
    if(index%4!==0) {
      slab(0,h+2.4,-.36,.17,4.3,.17,wood)
      slab(0,h+4.1,-2.48,span+.05,.14,5.28,index%2?rose:ivory,0,.16)
      slab(0,h+4.16,-5.04,width(-4.8),.68,.14,paint)
      slab(0,h+3.27,-2.37,.14,.15,5,bronze,0,.53)
    }
  }
  if(kind==='theatre') {
    const radius=X-1.32, center=5
    if(!front) {
      roundel(0,center,8.3)
      for(let i=0;i<18;i++) {
        const a=pi/2+(i+.5)*pi/18
        stand(radius*sin(a),center+radius*cos(a),a,2*radius*tan(pi/36),13,10,i,radius)
        for(const r of [radius-3,radius-8.5])
          k.block(r*sin(a),center+r*cos(a),5.5,5.5)
      }
      for(const s of signs) {
        b(s*12,.052,10,18,.1,5,wood)
        for(let i=0;i<6;i++) b(s*(4+i*3),.11,10,.11,.012,5,gold)
        bay(0,0).idol(s*19,0,8.7,4,gold)
      }
    } else {
      gate(17,10,6)
      for(const s of signs) {
        for(let j=0;j<4;j++) {
          const x=s*(8.2+4.4*j)
          for(let level=0;level<2;level++) {
            const y=level*6, {slab,pillar,idol}=bay(x,16.8)
            slab(0,y+3,0,4.45,6,1,level?rose:blue)
            slab(0,y+2.8,-.54,3,4.7,.19,wine)
            pillar(s*1.91,y,-1.54,5.65,.43,ivory)
            pillar(s*1.91,y,1,5.65,.38,trim)
            idol(0,y,-1.3,3.1,level?gold:ivory)
            slab(0,y+5.76,0,4.48,.5,4.9,stone)
            slab(0,y+5.45,0,4.43,.2,4.65,gold)
          }
          b(x,12.25,16.8,4.45,.48,5.3,brick)
        }
      }
    }
    return
  }

  if(kind==='stadium'||kind==='smallcircus') {
    const race=kind==='smallcircus', R=X-1.28, end=-Z+X
    const length=Z-4-end, count=Math.round(length/5), span=length/count
    const depth=race?7:9
    if(!front) {
      b(0,.023,0,2*R,.046,d-5,0xe8b56f)
      for(let j=0;j<14;j++) {
        const a=pi/2+(j+.5)*pi/14
        stand(R*sin(a),end+R*cos(a),a,2*R*tan(pi/28),depth,7,j,R)
        const r=R-depth/2
        k.block(r*sin(a),end+r*cos(a),depth*.8,depth*.8)
      }
      for(const s of signs) {
        for(let j=0;j<count;j++)
          stand(s*R,end+(j+.5)*span,s*pi/2,span,depth,7,j)
        k.block(s*(R-depth/2),end+length/2,depth,length)
        for(const offset of [0,.55])
          b(s*(R-depth-1-offset),.064,end+length/2,.18,.032,length,ivory)
        const {idol}=bay(0,0)
        idol(s*6,0,Z-10,4,gold)
      }
      if(race) {
        b(0,.64,-31,3.9,1.28,50,blue)
        b(0,1.34,-31,4.3,.2,50.4,ivory)
        b(0,1.46,-31,3.6,.1,49,water)
        k.block(0,-31,4.3,50.4)
        c(0,10,-31,1.7,17,rose,4,.42,0,pi/4)
        c(0,19.5,-31,.72,2,gold,4,0,0,pi/4)
        for(const s of signs) {
          for(let j=-1;j<=1;j++) {
            const z=-31+s*(22+j*1.6)
            c(0,3.6,z,.78,4.3,brick,10,.09)
            rock(0,5.86,z,.32,.32,.32,gold)
          }
          for(let j=0;j<7;j++) {
            const z=-31+s*(5+j*2)
            c(0,2.48,z,.16,2,bronze)
            rock(0,3.8,z,.53,.78,.53,j%2?ivory:gold)
          }
        }
      } else {
        roundel(0,end,7)
        for(const z of [-28,35]) b(0,.072,z,20,.025,.26,ivory)
        for(let j=-3;j<=3;j++) b(j*2.5,.072,3,.09,.022,61,trim)
      }
    } else {
      gate(Z-2,9,6)
      for(const s of signs) for(let j=0;j<3;j++) {
        const span=(X-6)/3, x=s*(6+span*(j+.5))
        const {slab,pillar,arch}=bay(x,Z-2)
        slab(0,3,0,span,6,.72,rose)
        slab(0,1.95,.41,span*.64,3.9,.16,wood)
        arch(3.8,span*.32,.56,.48,ivory)
        pillar(s*(span/2-.6),0,.57,6,.36,stone)
        slab(0,6.2,0,span,.55,4,brick)
      }
    }
    return
  }

  function gallery(x,z,a,length,count,color) {
    const {slab,pillar}=bay(x,z,a), span=length/count
    slab(0,3,1.1,length,6,.52,color)
    slab(0,.64,1.1,length,1.28,.65,trim)
    slab(0,6,0,length,.46,3.1,ivory)
    slab(0,6.5,0,length,.58,3.55,brick)
    for(let j=0;j<count;j++) {
      const u=(j+.5)*span-length/2
      pillar(u,0,-1.1,5.84,.38,stone)
      slab(u,3.4,.8,span*.72,3.6,.14,wine)
      slab(u,3.4,.69,1.45,1.45,.14,gold,pi/4)
      slab(u,3.4,.6,1.1,1.1,.15,teal,pi/4)
      slab(u,6.89,0,.26,.28,3.58,rose)
    }
  }
  if(kind==='naumachia') {
    if(front) {
      gate(Z-2,10,6)
      for(const s of signs) gallery(s*19.25,Z-2,0,26.5,6,teal)
      return
    }
    gallery(0,-Z+2,pi,w-4,14,blue)
    b(0,.032,0,w,.064,d,stone)
    b(0,.074,-4,49,.04,59,water)
    b(0,.099,16,7,.035,46,trim)
    k.block(0,-20.25,7,26.5)
    for(let i=0;i<23;i++) b(0,.119,-6+i*2,6.92,.015,1.88,wood)
    for(const s of signs) {
      for(let j=0;j<14;j++) stand(33*s,-32.5+5*j,s*pi/2,5,7,6,j)
      k.block(s*29.5,0,7,70)
      k.block(s*14,-4,21,59)
      b(s*24.85,.36,-4,.7,.72,60,teal)
      for(let i=0;i<=10;i++) {
        c(s*3.27,.6,-6+4*i,.23,1.2,bronze)
        c(s*3.27,1.23,-6+4*i,.32,.17,gold)
      }
      bay(0,0).idol(s*6,0,30,5)
      for(let i=0;i<48;i++) {
        const x=5+(i*7.67)%18, z=-32+(i*13.47)%56
        b(s*x,.102,z,.45+(i%5)*.35,.012,.18,i%3?foam:ivory,0,.15*sin(i))
      }
      // Opposed triremes with raised sterns, bronze rams and banks of oars.
      for(let j=0;j<2;j++) {
        const x=14*s, z=-18+28*j, paint=s>0?red:blue
        const {slab}=bay(x,z,s>0?.13:pi+.13)
        slab(0,.82,0,4.45,1.46,16,wood)
        slab(0,1.61,0,4.8,.2,16,trim)
        for(const side of signs) {
          for(let i=0;i<4;i++) {
            slab(0,1.06+i*.34,side*(8.5+i),4-i*.96,1.9,1.08,paint)
            slab(0,2.08+i*.34,side*(8.5+i),4.1-i*.96,.17,1.1,gold)
          }
          slab(side*2.3,1.99,0,.25,.76,16,paint)
          slab(side*2.3,2.41,0,.31,.12,16,gold)
          for(let i=-6;i<=6;i++) {
            slab(side*4.28,.86,i,5.1,.13,.14,wood,-side*.3)
            slab(side*6.56,.18,i,1,.16,.4,bronze,-side*.15)
            slab(side*2.46,2.02,i,.15,.65,.65,i%2?gold:ivory,pi/4)
          }
        }
        slab(0,.46,11,.64,.6,4.8,bronze)
        slab(0,7,0,.31,11,.31,wood)
        slab(0,11.5,0,10,.27,.27,wood)
        for(let i=-4;i<=4;i++)
          slab(i,8.45,.23,1.01,6,.16,i%2?ivory:paint,0,-.075)
        slab(0,8.5,.49,2,2,.16,gold,pi/4)
        slab(1.35,12.25,0,2.7,.68,.14,paint)
        slab(0,3,-6,3.7,2.6,3,paint)
        slab(0,4.42,-6,4,.26,3.5,gold)
      }
    }
    return
  }

  if(kind==='horti') {
    if(front) {
      gate(Z-1.55,7,6)
      for(const s of signs) {
        b(s*23,1.1,Z-1,34,2,1.5,leaf[3])
        for(let j=0;j<6;j++) tree(s*(9+j*5.6),0,Z-2,5+j%3)
      }
      return
    }
    b(0,.024,0,w,.048,d,leaf[2])
    b(0,.052,0,9,.025,d,stone)
    b(0,.069,0,w,.024,8,trim)
    for(const z of [-17,0,17]) roundel(0,z,4)
    gallery(0,-Z+2,pi,w-4,16,rose)
    for(const s of signs) {
      gallery(s*(X-2),0,s*pi/2,d-6,10,teal)
      for(let i=0;i<7;i++) tree(s*32,0,6.7*(i-3),8+i%3,i%2===0)
      for(const t of signs) {
        const x=s*18,z=t*13
        b(x,.056,z,23,.03,17,trim)
        b(x,.078,z,22,.024,16,leaf[1])
        for(const side of signs) {
          b(x+side*8,.44,z,3,.82,15,leaf[3])
          for(let i=-6;i<=6;i++) {
            rock(x+side*8,.95,z+i,1.38,.61,.81,leaf[i%2?1:0])
            for(let j=-1;j<=1;j++)
              rock(x+side*8+j,1.48-.16*Math.abs(j),z+i,.26,.24,.27,
                [rose,ivory,saffron][(i+7+j)%3])
          }
          k.block(x+side*8,z,3,15)
          bay(x,z).idol(side*4.7,0,-t*6,2.8)
          // Marble couches with bolsters and a small serving table.
          b(x,.49,z+side*6,5,.84,1.4,stone)
          b(x,.99,z+side*6,5,.22,1.44,t>0?wine:blue)
          for(const u of signs) b(x+u*2.14,1.25,z+side*6,.53,.48,1.4,gold)
          c(x,.47,z+side*4.54,.24,.94,bronze)
          c(x,1,z+side*4.54,.76,.14,ivory)
          c(x,1.25,z+side*4.54,.23,.4,rose,8,1.8)
        }
        k.block(x,z,7,7)
        c(x,.38,z,3.72,.72,ivory,24)
        c(x,.76,z,3.52,.08,teal,24)
        c(x,.81,z,3.35,.04,water,24)
        c(x,1.76,z,.66,2,jade)
        c(x,2.88,z,.67,.66,stone,16,2.7)
        c(x,3.24,z,1.68,.08,foam,16)
        k.statue(x,3.29,z,3.6,gold)
        for(let i=0;i<8;i++) {
          const a=i*pi/4
          b(x+1.96*sin(a),2,z+1.96*cos(a),.15,2.42,.14,foam,0,a,.18)
        }
      }
    }
  }
}
