// Local elevations. A bay's positive depth always points out from the court.
const pi = Math.PI, tau = 2 * pi
const sides = [-1, 1]
const lapis = 0x294779, sea = 0x167578, bronze = 0x98612e, sand = 0xeab46b
const rose = 0xc44935, saffron = 0xf49b30, pool = 0x58c6c4, ink = 0x362535

export function draw(k, kind, w, d, front) {
  const { box, cyl, rock, stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark } = k
  const W = w / 2, D = d / 2
  function frame(x, z, a, span) {
    const c = Math.cos(a), s = Math.sin(a)
    const X = (u, v) => x + u*c + v*s
    const Z = (u, v) => z - u*s + v*c
    const b = (u,y,v,l,h,t,color,r=0,p=0) =>
      box(X(u,v),y,Z(u,v),l,h,t,color,r,a,p)
    return { X, Z, b, a, span }
  }
  // Join successive points on the ellipse. The slope of a chord differs
  // from the polar angle, especially at the ends of the long axis.
  function oval(rx, rz, i, n) {
    const t = tau*i/n, m = pi/n
    const x = rx*Math.sin(t), z = rz*Math.cos(t)
    const dx = rx*Math.cos(t), dz = rz*Math.sin(t)
    return frame(x*Math.cos(m), z*Math.cos(m), Math.atan2(-dz,dx),
      2*Math.sin(m)*Math.hypot(dx,dz))
  }
  function column(x,z,y,h,r,color) {
    cyl(x,y+.22,z,r*1.44,.44,ivory,8)
    cyl(x,y+h/2,z,r,h-.7,color,10,.83)
    cyl(x,y+h-.69,z,r,.21,gold,10)
    cyl(x,y+h-.32,z,r*1.04,.64,ivory,8,1.45)
  }
  function roundel(f,u,y,v,r,color) {
    const disc = (off,size,c) => cyl(f.X(u,v+off),y,f.Z(u,v+off),size,.14,c,12,1,0,f.a,pi/2)
    disc(0,r,gold)
    disc(.09,r*.8,color)
    disc(.18,r*.32,gold)
  }
  function arch(f,y,h,r,depth,color) {
    const {b,span} = f
    const spring = y+h-r-.83
    for (const s of sides) {
      const width = span/2-r
      b(s*(span/2-width/2),y+h/2,0,width+.08,h,depth,color)
      b(s*(r+width/2),spring,0,width+.28,.28,depth+.32,ivory)
      // Spandrels behind the individual voussoirs
      for (let j=0;j<5;j++) {
        const x = r*(j+.5)/5
        const top = Math.sqrt(r*r-x*x)+spring
        b(s*x,(top+y+h)/2,0,r/5+.02,y+h-top,depth,color)
      }
    }
    for (let j=-5;j<=5;j++) {
      const t = j*pi/11, R = r+.22
      b(R*Math.sin(t),spring+R*Math.cos(t),0,R*.308,j===0?.81:.59,
        depth+(j===0?.55:.24),j===0?trim:j%2?stone:ivory,-t)
    }
  }
  // Trim only the inner ends of the two wedges beside the entrance.
  function seatingBay(rx,rz,i,n) {
    const f = oval(rx,rz,i,n)
    if (i!==1 && i!==n-1) return f
    const cut = Math.max(0,(2.6+Math.abs(Math.sin(f.a))-Math.abs(f.X(0,0))) /
      Math.cos(f.a)+f.span/2+.2)
    const u = (i===1?1:-1)*cut/2
    return frame(f.X(u,0),f.Z(u,0),f.a,f.span-cut)
  }
  function sandFloor(rx,rz,n) {
    for (let j=0;j<n;j++) {
      const t = (2*j+1)/n-1
      box(0,.035,t*rz,2*rx*Math.sqrt(1-t*t),.07,2*rz/n+.003,sand)
    }
  }
  function colosseum() {
    const n = 44
    if (!front) {
      sandFloor(29,21,64)
      // Raked bands in the sand and the white starting marks.
      for (let i=0;i<n;i++) {
        const track = oval(24,16,i,n)
        track.b(0,.082,0,track.span+.04,.016,.34,0xd79a53)
        track.b(0,.083,-.52,track.span+.04,.017,.12,0xffda8b)
      }
      for (const s of sides) {
        box(s*12,.086,0,.24,.023,7,ivory)
        for (const t of sides) box(s*11.31,.09,t*3.5,1.62,.023,.24,ivory)
      }
    } else {
      for (const s of sides) {
        box(s*2.94,2.98,31,.74,5.96,17,shadow)
        box(s*2.84,1.12,31,.66,2.24,17,wine)
        for (let j=0;j<4;j++) {
          box(s*2.96,3,23+j*5,.87,6,.62,trim)
          box(s*2.96,5.65,23+j*5,.96,.48,.92,ivory)
        }
      }
      box(0,6.13,31,6,.38,17,wood)
    }
    for (let i=0;i<n;i++) {
      const facing = Math.cos(i*tau/n)>.22
      const f = oval(W-1.3,D-1.3,i,n)
      const {b,X,Z,span} = f
      const hue = [red,lapis,sea,wine][Math.floor(i/2)%4]
      // The velarium is rigged in strips between the attic and inner cable.
      if (front) {
        for (let j=0;j<6;j++) {
          const g = oval(W-2-j*2.25,D-2-j*2.25,i,n)
          g.b(0,30.6-j*.45,0,g.span+.17,.13,2.45,i%2?ivory:i%4===0?red:saffron,0,-.197)
          g.b(-g.span/2,30.72-j*.45,0,.1,.11,2.48,bronze,0,-.197)
          if (j===5) g.b(0,27.88,-1,g.span+.1,.67,.13,i%2?trim:hue)
        }
      }
      if (facing!==front) continue
      for (let level=0;level<3;level++) {
        const y = level*7.4
        arch(f,y,7.12,span*(level ? .342 : .365),1.54,level===1?stone:0xefd3a6)
        const u = -span/2
        b(u,y+.48,.75,1.22,.96,1.12,trim)
        column(X(u,.84),Z(u,.84),y+.91,5.79,.46,level===2?ivory:stone)
        b(0,y+6.8,0,span+.24,.37,2.42,trim)
        b(0,y+7.16,0,span+.34,.38,2.96,ivory)
        b(0,y+7.39,.98,span+.26,.1,.68,bronze)
        if (level || i!==0) {
          b(0,y+3.5,-2.26,span+.4,7.1,.62,level?wine:dark)
          b(0,y+.35,-.91,span,.7,2.66,shadow)
          if (level && (i+level)%4===0) {
            k.statue(X(0,-.53),y+.7,Z(0,-.53),4.28,ivory)
          } else if (level) {
            b(0,y+3.68,-1.68,span*.44,4.88,.25,hue)
            b(0,y+1.52,-1.5,span*.44,.23,.16,gold)
            roundel(f,0,y+3.45,-1.45,1.02,bronze)
          } else {
            for (let j=-2;j<=2;j++) b(j*.68,2.42,-1.13,.16,4.6,.2,wood)
            b(0,2,-1,span*.74,.22,.22,bronze)
          }
        }
      }
      b(0,24.88,0,span+.12,5.45,1.7,stone)
      b(-span/2,24.93,.92,.88,5.32,.46,ivory)
      b(0,27.45,0,span+.36,.54,2.65,ivory)
      b(0,26.96,.88,span+.18,.28,.37,trim)
      if (i%2) {
        b(0,24.9,.86,2.55,3.12,.19,trim)
        b(0,24.9,.98,2.13,2.74,.13,ink)
        b(0,23.46,1.1,2.8,.26,.48,ivory)
      } else roundel(f,0,24.86,.91,1.45,bronze)
      b(-span/2,28.75,0,.26,7.4,.26,wood)
      b(-span/2,32.53,0,.38,.36,.38,gold)
      b(-span/2+1,31.86,0,2,.93,.1,hue)
      // Continuous entrance tunnel through the southern seating wedge.
      const wall = seatingBay(27,19,i,n)
      if (i!==0) {
        wall.b(0,1.68,0,wall.span+.23,3.36,1.06,wine)
        wall.b(0,3.32,0,wall.span+.24,.34,1.38,ivory)
        wall.b(0,.43,0,wall.span+.15,.75,1.22,trim)
        if (i%11===0) {
          wall.b(0,1.55,-.68,3.6,3.1,.25,ink)
          for (let j=-3;j<=3;j++) wall.b(j*.47,1.52,-.88,.12,3.04,.17,bronze)
          for (const s of sides) wall.b(s*1.87,1.61,-.8,.34,3.22,.6,trim)
          wall.b(0,2.12,-1,3.64,.19,.16,gold)
        } else if (!(i%2)) roundel(wall,0,1.94,-.83,.76,red)
      }
      for (let j=0;j<16;j++) {
        if (!i && j<4) continue
        const g = seatingBay(28.15+j*1.47,20.08+j*1.17,i,n)
        const y = 3.66+j*1.29, base = i?0:6
        g.b(0,(base+y)/2,0,g.span+.21,y-base,1.66,j%5===0?wine:trim)
        g.b(0,y,0,g.span+.19,.34,1.74,j%5===0?gold:ivory)
        // Section colours, gaps at the staircases and the imperial box.
        if(i%4!==2 && (i*13+j*17)%7>0 && (i!==22||j>8)){
          for(let a=-1;a<=1;a++){
            if((a+i+j)%5===0)continue
            const u=a*g.span*.29
            const cloth=[ivory,lapis,sea,red,trim,rose,saffron][(i*3+j+a+7)%7]
            g.b(u,y+.56,0,.87,.84,.69,cloth)
            g.b(u,y+1.25,-.14,.59,.6,.61,(i+j)%3?0xbc754f:0x8d4832)
            g.b(u,y+1.59,-.1,.67,.23,.68,a===0?ink:wood)
          }
        }
        if (i%4===2) {
          g.b(0,y+.21,0,1.45,.17,1.77,rose)
          g.b(0,y-.33,-.89,1.45,1,.17,rose)
        }
      }
      // Marble-framed entrances interrupt the upper banks of seats.
      if (i%4===0 && i!==0) {
        const gate = oval(39,28.55,i,n)
        gate.b(0,14,-.74,3.45,3.98,2.7,shadow)
        gate.b(0,13.94,-2.14,2.7,3.88,.16,ink)
        for (const s of sides) {
          gate.b(s*1.58,14,-2.21,.47,4.25,.48,ivory)
          gate.b(s*1.58,15.76,-2.3,.66,.41,.62,trim)
        }
        gate.b(0,16.18,-.97,4.12,.47,3.38,stone)
        gate.b(0,16.61,-.97,4.28,.41,3.5,hue)
        gate.b(0,16.87,-.97,4.44,.15,3.6,gold)
      }
      b(0,24,-1.08,span+.15,3.75,.58,hue)
      b(0,22.4,-1.48,span+.12,.25,.4,gold)
      if (i===22) {
        // Imperial box above the podium
        wall.b(0,5.88,2,12,4.95,4.8,wine)
        wall.b(0,8.4,2,12.6,.37,5.1,ivory)
        for (const s of sides) {
          column(s*5.3,-19,8.58,6,.47,sea)
          k.statue(s*3.8,8.58,-19.7,3.5,gold)
        }
        wall.b(0,14.82,2,13.5,.5,6.1,red)
        wall.b(0,14.48,-1,13.6,.25,.29,gold)
        throne(0,8.6,-20)
      }
    }
  }
  function castrense() {
    const n = 16
    if (!front) sandFloor(10,14,14)
    for (let i=0;i<n;i++) {
      if ((Math.cos(tau*i/n)>.25)!==front) continue
      const f = oval(W-1,D-1,i,n)
      const {span,b} = f
      if (!i) arch(f,0,7,2.62,1.15,brick)
      else {
        b(0,4,0,span+.22,8,1.29,brick)
        b(0,3,.69,3.44,4.85,.15,wine)
        cyl(f.X(0,.71),5.38,f.Z(0,.71),1.72,.17,wine,12,1,0,f.a,pi/2)
        b(0,.6,.79,4,.44,.66,trim)
        if (i%4===0) k.statue(f.X(0,1),.82,f.Z(0,1),4.9,stone)
        else roundel(f,0,4.45,.93,1.12,i%2?sea:red)
        for (let j=0;j<5;j++) {
          const g = seatingBay(9.48+j*1.29,13.98+j*1.29,i,n)
          const h = 2.28+j*1.07
          g.b(0,h/2,0,g.span+.32,h,1.64,j===0?wine:shadow)
          g.b(0,h,0,g.span+.4,.23,1.78,stone)
        }
      }
      const angle = (i-.5)*tau/n
      column((W-.32)*Math.sin(angle),(D-.32)*Math.cos(angle),0,7.34,.42,trim)
      b(0,7.61,0,span+.46,.62,2.04,stone)
      b(0,8.12,0,span+.42,.48,1.66,rose)
      b(0,8.46,0,span+.5,.21,1.96,ivory)
    }
  }
  function ludus() {
    if (front) {
      arch(frame(0,D-1,0,9),0,7,2.84,1.33,stone)
      for (const s of sides) {
        box(s*12.75,3,D-1,16.5,6,1.36,brick)
        for (let j=0;j<3;j++) {
          const x = s*(7.5+j*5)
          box(x,3.7,D-.29,2.38,2.97,.25,wine)
          roundel(frame(x,D-.1,0,3),0,3.85,0,.88,j===1?sea:red)
        }
        box(s*18.3,6.34,0,5.41,.52,d,rose, s*.15)
      }
      box(0,6.32,D-1.4,w,.65,2.8,red)
      box(0,7,D-1,10,.53,2,trim)
      box(0,6.72,-12,w,.59,6,brick,0,0,.17)
      return
    }
    box(0,.018,0,w,.036,d,trim)
    sandFloor(13,8,24)
    box(0,3.06,-14.5,w,6.12,1,brick)
    for (let i=-3;i<=3;i++) {
      const x = i*5.1
      box(x,2.21,-13.91,3.66,4.42,.24,dark)
      for (let j=-1;j<=1;j++) box(x+j*.91,2.18,-13.72,.16,4.36,.17,bronze)
      box(x,4.55,-13.75,4,.36,.62,stone)
      column(x,-9.58,0,6.04,.38,stone)
    }
    box(0,6.05,-9.58,w,.49,1,wine)
    for (const s of sides) {
      box(s*20.5,3,0,1,6,d,brick)
      box(s*16,5.89,0,.82,.45,d,wood)
      k.block(s*18,0,5.6,24)
      for (let j=-1;j<=2;j++) {
        const z = 5*j
        column(s*16,z,0,5.7,.38,stone)
        // Bunks, rolled bolsters and folded cloaks
        box(s*18,.49,z,3.45,.83,1.83,wood)
        box(s*18,.99,z,3.44,.28,1.84,ivory)
        box(s*19.27,1.24,z,.64,.34,1.52,stone)
        box(s*17,1.15,z,1.16,.15,1.87,j%2?lapis:red)
        const x = s*12
        box(x,.32,z,1.31,.64,1.27,dark)
        cyl(x,1.85,z,.24,3.51,wood,8)
        cyl(x,2.18,z,.55,1.67,sand,8,.82)
        for (const y of [1.53,2.72]) cyl(x,y,z,.56,.17,wine,8)
        k.block(x,z,1.25,1.25)
      }
      // Racks of practice swords and shields facing the sand
      const x = s*7.54
      box(x,.55,-7.59,5,1.1,.91,wood)
      for (let j=-2;j<=2;j++) {
        box(x+j,1.53,-7.59,.2,2.65,.19,trim,-.13)
        box(x+j+.12,2.26,-7.59,.73,.17,.23,bronze)
        box(x+j,.85,-6.98,.96,1.59,.24,j%2?red:sea)
        box(x+j,.85,-6.82,.52,.52,.16,gold,pi/4)
      }
      k.block(x,-7.42,5,1.55)
      k.statue(s*5,0,11,4.4,bronze)
    }
  }
  function throne(x,y,z) {
    box(x,y+.58,z,2.46,1.16,1.98,bronze)
    box(x,y+1.23,z,2.51,.33,2,wine)
    box(x,y+2,z-.9,2.67,3.96,.28,gold)
    box(x,y+2.55,z-.7,2.21,2.35,.18,red)
    for (const s of sides) {
      box(x+s*1.16,y+1.52,z,.32,1.11,2.03,gold)
      rock(x+s*1.16,y+2.1,z+.9,.28,.32,.32,gold)
    }
    roundel(frame(x,z,0,3),0,y+3,-.56,.55,lapis)
  }
  function residence(sun) {
    const paint = sun?sea:wine, accent = sun?saffron:lapis
    const hall = 13-D, wing = W-16, end = D-5
    function mosaic(x,z,l,t,c) {
      box(x,.065,z,l,.026,t,c)
      box(x,.082,z,l-.52,.016,t-.52,gold)
      box(x,.097,z,l-.76,.012,t-.76,ivory)
      const r = Math.min(l,t)*.29
      for (let i=0;i<2;i++) box(x,.108+i*.006,z,r*2,.005,r*2,i?paint:c,i*pi/4)
      cyl(x,.121,z,r*.69,.006,gold,12)
      cyl(x,.126,z,r*.48,.003,c,8)
    }
    function couch(x,z,c) {
      for (const s of sides) {
        box(x+2*s,.43,z,.32,.86,1.82,bronze)
        box(x+2*s,1.28,z,.57,.69,1.88,gold)
        rock(x+1.67*s,1.43,z,.51,.41,.83,ivory)
      }
      box(x,.83,z,4.78,.31,2,wood)
      box(x,1.1,z,4.7,.37,2.01,c)
      box(x,1.31,z,1.65,.08,2.09,stone)
    }
    function feast(x,z) {
      cyl(x,.62,z,.78,1.24,bronze,8,.48)
      cyl(x,1.27,z,1.74,.23,ivory,12)
      cyl(x,1.46,z,.81,.18,gold,10,1.25)
      for (let i=0;i<7;i++) rock(x+.59*Math.sin(i*2),1.67+i*.023,z+.59*Math.cos(i*2),
        .24,.25,.24,[wine,saffron,k.leaf[1]][i%3])
      for (const s of sides) {
        cyl(x+s*1.28,1.57,z,.14,.36,bronze,8,.62)
        cyl(x+s*1.28,1.88,z,.17,.36,gold,8,1.63)
      }
    }
    function cypress(x,z,h) {
      cyl(x,.66,z,1.08,1.32,brick,8,1.32)
      cyl(x,1.33,z,1.54,.32,trim,8)
      cyl(x,2.2,z,.29,2,wood,7)
      rock(x,2+h*.38,z,1.48,h*.43,1.48,k.leaf[3])
      rock(x,2+h*.63,z,1.11,h*.37,1.09,k.leaf[1])
    }
    function basin(x,z,l,t) {
      box(x,.39,z,l,.78,t,trim)
      box(x,.82,z,l+.22,.25,t+.22,ivory)
      box(x,.96,z,l-.73,.08,t-.73,pool)
      for (const s of sides) {
        box(x+s*(l/2-.14),1,z,.39,.32,t,stone)
        box(x,1,z+s*(t/2-.14),l,.32,.39,stone)
      }
      for (let i=0;i<12;i++) {
        const a = tau*i/12
        rock(x+l*.35*Math.sin(a),1,z+t*.35*Math.cos(a),.45,.045,.26,0xb1ebe2)
      }
      cyl(x,1.99,z,.92,2,ivory,10,.62)
      cyl(x,3,z,.79,.88,bronze,12,3)
      cyl(x,3.47,z,2.27,.11,pool,12)
      for (let i=0;i<6;i++) {
        const a = i*pi/3
        cyl(x+2.38*Math.sin(a),2.15,z+2.38*Math.cos(a),.09,2.44,0x91e6ec,6)
      }
      cyl(x,3.63,z,1,.35,gold,8)
      k.statue(x,3.8,z,3.9,ivory)
      k.block(x,z,l,t)
    }
    // A painted dado, framed panels and alternating bronze and marble bust niches.
    function fresco(f,h,count) {
      const {b,span} = f, step = span/count
      b(0,h/2,0,span,h,1,stone)
      b(0,1,.54,span,2,.22,ink)
      b(0,2,.66,span,.19,.29,gold)
      b(0,h-.9,.55,span,1.33,.24,paint)
      b(0,h-.23,.38,span+.2,.46,1.83,ivory)
      for (let j=0;j<count;j++) {
        const x = (j+.5-count/2)*step, y = h/2+.24
        b(x,y,.56,step-.36,h-4,.18,j%2?rose:paint)
        b(x,y,.69,step*.71,h-4.8,.14,gold)
        b(x,y,.78,step*.67,h-5.13,.11,j%2?wine:lapis)
        b(x,y,.88,1.58,1.58,.11,j%2?accent:sea,pi/4)
        roundel(f,x,y,.99,.64,bronze)
        b(x,h-.88,.72,.69,.69,.17,gold,pi/4)
      }
    }
    function portico(f,h,n,color) {
      const {b,X,Z,span} = f
      b(0,h+.28,0,span+1.4,.67,1.78,ivory)
      b(0,h+.97,0,span+1.3,.86,1.55,paint)
      b(0,h+1.51,0,span+1.51,.24,1.98,gold)
      for (let i=0;i<=n;i++) {
        const u = span*(i/n-.5)
        column(X(u,0),Z(u,0),0,h,.63,color)
        b(u,h+.98,.81,.59,.59,.18,gold,pi/4)
        b(u,h+.98,-.81,.59,.59,.18,gold,pi/4)
      }
    }
    function pediment(z,y,width,depth) {
      const slope = .31, half = width/2
      for (const s of sides) {
        box(s*half/2,y+slope*half/2,z,half*1.06,.67,depth,brick,-s*Math.atan(slope))
        box(s*half/2,y+slope*half/2,z+depth/2,half*1.06,.61,.63,ivory,-s*Math.atan(slope))
        for (let j=0;j<10;j++) {
          const h = slope*half*(1-j/10)
          box(s*half*(j+.5)/10,y+h/2,z,half/10+.01,h,depth-.43,paint)
        }
      }
      box(0,y,z,width,.55,depth+.44,ivory)
      box(0,y+slope*half+.24,z,.81,.57,depth+.25,gold)
      roundel(frame(0,z+depth/2,0,width),0,y+half*.132,0,half*.11,bronze)
    }
    if (front) {
      // Gatehouse and flanking garden loggias
      arch(frame(0,D-1.8,0,12),0,10,3.72,2.13,stone)
      portico(frame(0,D-1,0,15),10,1,paint)
      pediment(D-4,11.63,18,7)
      for (const s of sides) {
        const length = W-6.5
        portico(frame(s*(6+length/2),D-2,0,length),8,8,stone)
        box(s*(6+length/2),9.93,D-3.16,length,.67,6.32,brick)
        box(s*(W-8),10.29,0,16,.72,d,sun?gold:brick,-s*.09)
        box(s*(W-8),10.67,0,.57,.66,d,rose)
        box(s*(wing+14)/2,12.92,hall-1,wing-14,.86,24,brick)
      }
      if (sun) {
        // Faceted gilded vault with an open crown of eight windows
        cyl(0,16.73,hall,13.97,3.52,gold,8,.88,0,pi/8)
        cyl(0,19.94,hall,12.34,3.02,saffron,8,.69,0,pi/8)
        cyl(0,22.38,hall,8.6,2,gold,8,.55,0,pi/8)
        for (let j=0;j<8;j++) {
          const a = j*pi/4
          cyl(4*Math.sin(a),24.55,hall+4*Math.cos(a),.34,2.54,ivory,8)
        }
        cyl(0,26,hall,5,.6,bronze,8)
        cyl(0,26.94,hall,4.91,1.4,gold,8,.22)
        rock(0,28.23,hall,1,1,1,gold)
      } else {
        pediment(hall,16.63,32,26)
        for (const s of sides) k.statue(s*12,18.34,hall+11,4.34,ivory)
      }
      return
    }
    box(0,.025,0,w,.05,d,stone)
    fresco(frame(0,.6-D,0,w),11,19)
    const approach = hall+11
    box(0,.064,(D+hall)/2,6,.026,D-hall,paint)
    for (const s of sides) {
      box(s*2.69,.084,(D+hall)/2,.22,.016,D-hall,gold)
      for (let j=0;j<14;j++) {
        const z = hall+(D-hall)*(j+.5)/14
        box(s*2.25,.102,z,.45,.018,.45,ivory,0,pi/4)
      }
      fresco(frame(s*(W-.6),0,-s*pi/2,d),9,13)
      portico(frame(s*wing,0,-s*pi/2,d-4),9,10,sun?ivory:trim)
      const side = s*(W-8)
      // Private dining rooms, divided by painted screens
      for (let j=0;j<4;j++) {
        const depth = (d-10)/4, z = (j-1.5)*depth
        mosaic(side,z,12,depth-2,j%2?lapis:wine)
        couch(side,z-3,j%2?red:sea)
        feast(side,z+.36)
        k.block(side,z-1,5.1,6.28)
        if (j!==3) {
          box(side,3.5,z+depth/2,12,7,.72,paint)
          box(side,7,z+depth/2,12.28,.43,1,trim)
          k.block(side,z+depth/2,12,.72)
        }
        cypress(side+s*4.1,z+3,4.71)
      }
      const length = wing-14, x = s*(14+length/2)
      portico(frame(x,hall+9,0,length),11,4,ivory)
      mosaic(x,hall,length-1,17,accent)
      couch(x,hall-3,paint)
      feast(x,hall)
      k.block(x,hall-1,5,6.2)
      for (const sign of sides) {
        const u = x+sign*(length/2-3)
        cyl(u,1,hall,1.74,2,trim,8)
        cyl(u,2.1,hall,1.95,.38,gold,8)
        k.statue(u,2.29,hall,5.6,stone)
        k.block(u,hall,3.5,3.5)
      }
      const garden = (approach+end)/2, size = end-approach
      const bx = s*(wing*.48)
      mosaic(bx,garden,wing*.61,size*.79,accent)
      basin(bx,garden,sun?18:10,sun?10:24)
      for (let j=0;j<5;j++) {
        const z = approach+4+j*(size-8)/4
        cypress(s*(wing-4),z,6+(j%2)*2.6)
        k.block(s*(wing-4),z,2.72,2.72)
      }
      for (const t of sides) {
        const z = garden+t*(size*.395-2)
        couch(bx,z,paint)
        k.block(bx,z,4.9,2.12)
        for (const sign of sides) {
          const u = bx+sign*6.6
          cyl(u,.79,z,1.26,1.58,bronze,8)
          k.statue(u,1.58,z,4.5,ivory)
          k.block(u,z,2.4,2.4)
        }
      }
    }
    mosaic(0,hall,22,21,lapis)
    if (sun) {
      for (let i=0;i<8;i++) {
        const g = oval(13.48,13.48,i,8)
        if (i>=3 && i<=5) fresco(frame(g.X(0,0),g.Z(0,0),g.a+pi,g.span),13,2)
        const u = -g.span/2
        column(g.X(u,0),g.Z(u,0),0,13.7,.85,sea)
        g.b(0,14.38,0,g.span+.54,1.42,1.61,ivory)
        g.b(0,14.39,0,g.span+.54,.54,1.74,gold)
      }
    } else {
      portico(frame(0,hall+11,0,28),15,5,rose)
      for (const s of sides) portico(frame(s*14,hall,-s*pi/2,22),15,3,stone)
      fresco(frame(0,hall-10.6,0,28),16,5)
    }
    for (let j=0;j<3;j++) box(0,.26+j*.49,hall-4,13-j*1.48,.51,7-j, j===1?trim:ivory)
    k.block(0,hall-4,13,7)
    throne(0,1.5,hall-4)
    for (const s of sides) {
      k.statue(s*4,1.5,hall-4,5.62,gold)
      const x = s*8
      couch(x,hall+3,wine)
      k.block(x,hall+3,4.9,2.12)
    }
  }
  switch (kind) {
    case 'colosseum': return colosseum()
    case 'castrense': return castrense()
    case 'ludus': return ludus()
    case 'aurea': return residence(true)
    case 'palace': return residence(false)
  }
}
