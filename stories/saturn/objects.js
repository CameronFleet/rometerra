import * as T from 'three'
import { actor, batches, group } from './props.js'
import { documentSlip, finger } from './scenes/dust.js'

const gold=0xe6ad46, oak=0x90441e, ink=0x392738, paper=0xffdc9c, red=0xa6281e
const blue=0x18696b, skin=0xca784c, bronze=0xa86a36
export function fittings(root) {
  const parts = {}
  const figures = []
  function man(id,x,z,yaw=0) {
    const p=actor(root,id,x,z,{},true)
    p.g.rotation.y=yaw
    figures.push(p)
    return p
  }
  function piece(id,x,y,z,draw) {
    const g=group(root,x,y,z)
    g.name=id
    parts[id]=g
    const { add,build }=batches(g)
    draw(add,g)
    build()
    return g
  }
  function desk(y=0.9) {
    piece('table',0,y,0,a=>{
      for(let i=-3;i<=3;i++) a('block',i%2 ? oak : 0x803923,0,0,i*0.34,4.18,0.13,0.335)
      for(const x of [-1.73,1.73]) for(const z of [-0.89,0.89])
        a('block',0x502827,x,-y/2,z,0.18,y,0.18)
      a('block',blue,0,0.075,0,2.1,0.027,2.36)
      for(const x of [-0.94,0.94]) a('block',gold,x,0.091,0,0.025,0.01,2.36)
    })
  }
  function make(id,x,y,z,shape=id) {
    return piece(id,x,y,z,(a,g)=>{
      const block=(...args)=>a('block',...args)
      const post=(...args)=>a('post',...args)
      const pot=(...args)=>a('pot',...args)
      const wire=(...args)=>a('wire',...args)
      switch(shape) {
        case 'wick': case 'brazier': case 'loop': case 'torch': {
          const flame=group(g,0,0.15,0)
          flame.name='flame'
          const fire=batches(flame)
          for(let i=-1;i<=1;i++) fire.add('pot',i ? 0xff811d : 0xffed72,i*0.09,0.13,0,0.12,i ? 0.29 : 0.5,0.13,-i*0.31,0,0,'lit')
          fire.build()
          flame.visible=shape!=='wick'
          if(shape==='torch') {
            post(oak,0,-0.47,0,0.093,1.18,0.093)
            post(ink,0,0,0,0.17,0.31,0.17)
          } else {
            pot(bronze,0,0,0,0.62,0.24,0.48)
            post(ink,0,0.13,0,0.06,0.13,0.06)
            post(gold,0,-0.105,0,0.34,0.09,0.34)
            if(shape==='loop') wire(gold,-0.23,0.18,0,0.36,0.41,0.34)
            else {
              post(bronze,0,-y/2,0,0.1,y,0.1)
              post(gold,0,-y+0.1,0,0.43,0.16,0.43)
            }
          }
          break
        }
        case 'bar': block(bronze,0,0,0,1.66,0.2,0.18)
          for(const s of [-1,1]) block(gold,s*0.66,0,0,0.12,0.24,0.21)
          break
        case 'book': case 'tablet': case 'spine':
          block(oak,0,0,0,0.99,0.13,0.78)
          block(ink,0,0.075,0,0.88,0.038,0.66)
          for(let i=-2;i<=2;i++) block(paper,0,0.1,i*0.11,0.52+i*0.067,0.02,0.022)
          for(const d of [-1,1]) wire(gold,-0.49,0,d*0.21,0.14,0.24,0.17)
          break
        case 'seal': case 'twin': case 'dolphin': {
          const slip=documentSlip(g)
          slip.scale.setScalar(0.68)
          slip.rotation.x=-Math.PI/2
          slip.position.x=-0.25
          break
        }
        case 'wax': case 'underside': case 'stamp':
          post(red,0,0,0,0.59,0.13,0.59)
          wire(gold,0,0.075,0,0.47,0.47,0.13,0,Math.PI/2)
          for(const d of [-1,1]) block(gold,d*0.06,0.08,0,0.037,0.025,0.28,0,0,d*0.41)
          break
        case 'roll':
          post(paper,0,0,0,0.31,0.91,0.31,Math.PI/2)
          for(const s of [-1,1]) post(red,s*0.26,0,0,0.33,0.07,0.33,Math.PI/2)
          break
        case 'jar': pot(oak,0,0,0,0.61,0.74,0.61)
          post(0xdf843c,0,0,0,0.624,0.11,0.624)
          post(0xb65b31,0,0.41,0,0.27,0.3,0.27)
          post(ink,0,0.564,0,0.215,0.016,0.215)
          for(const s of [-1,1]) wire(0xb04d22,0.24*s,0.23,0,0.27,0.4,0.34)
          break
        case 'purse': case 'sack':
          pot(0xba743c,0,0,0,0.72,0.72,0.63)
          a('cone',0xb66932,0,0.24,0,0.56,0.34,0.56)
          post(red,0,0.34,0,0.33,0.09,0.33)
          wire(gold,0,0.39,0,0.34,0.5,0.36)
          break
        case 'ring': case 'hook': case 'upper-hook':
          wire(shape==='ring' ? 0x98aabd : gold,0,0,0,0.54,0.53,0.59)
          block(gold,0,0.23,0,0.27,0.11,0.21)
          break
        case 'first-name': case 'last-name': case 'sheet': case 'margin': case 'tally': case 'plea': case 'packet':
          block(paper,0,0,0,0.96,0.048,0.72)
          for(let i=0;i<5;i++) block(ink,-0.07,0.029,i*0.095-0.19,0.53+0.058*(i%3),0.012,0.02)
          if(shape==='margin' || shape==='plea') {
            block(red,0.35,0.03,0,0.02,0.015,0.62)
            for(let i=-3;i<=3;i++) block(ink,0.406,0.03,i*0.07,0.063,0.015,0.025)
          }
          if(shape==='packet') for(const s of [-1,1]) block(red,s*0.31,0,0,0.06,0.105,0.74)
          break
        case 'stylus': post(gold,0,0,0,0.074,0.88,0.074,0.44,Math.PI/2.5)
          break
        case 'belt': block(0x542824,0,0,0,1.15,0.24,0.11)
          wire(gold,0,0,0.085,0.39,0.34,0.43)
          break
        case 'palm': case 'ink': case 'inked-hand': case 'guard': case 'sleeve':
          pot(skin,0,0,0,0.39,0.18,0.41)
          for(let i=-1;i<=2;i++) {
            pot(skin,i*0.084,0,0.21,0.084,0.14,0.31)
            if(shape.startsWith('ink') && i>0) pot(ink,i*0.084,0.052,0.29,0.086,0.055,0.13)
          }
          post(shape==='guard' ? red : blue,0,0,-0.36,0.32,0.58,0.32,0,Math.PI/2)
          post(gold,0,0,-0.14,0.34,0.056,0.34,0,Math.PI/2)
          break
        case 'left-five': case 'right-five':
          for(let i=-2;i<=2;i++) {
            a('ingot',0xbec9d5,i*0.21,0,0,0.2,0.19,0.61)
            block(0x8195ac,i*0.21,0.098,0,0.09,0.012,0.1)
          }
          break
        case 'root': case 'reeds':
          for(let i=-4;i<=4;i++) post(i%2 ? 0x74813e : 0xa39e50,i*0.09,0.19,0,0.047,0.83+0.21*Math.cos(i*4),0.05,-0.11*i)
          break
        case 'cord': wire(0xebad62,0,0,0,0.61,0.61,0.32,0,1.27)
          post(0x8e4b25,0.24,0,0,0.094,0.84,0.094,1.09)
          break
        case 'column': post(0xb89a74,0,0.5,0,0.74,2.9,0.74)
          post(0xe4bc83,0,-0.54,0,0.98,0.39,0.98)
          break
        case 'red-hem': block(red,0,0,0,0.68,0.21,0.57)
          break
        default: block(0xd9b689,0,0,0,1.08,0.14,0.48)
          block(gold,0,0.08,0,0.85,0.025,0.054)
      }
    })
  }
  function light(id) {
    return piece(id,0,0,0,a=>{
      for(const s of [-1,1]) a('pot',0xffdd72,s*0.074,0,0,0.054,0.23,0.07,-s*0.76,0,0,'lit')
    })
  }
  const hand=finger(root,0.64)
  hand.visible=false
  hand.rotation.x=-1.35
  return { parts, figures, man, desk, make, piece, hand, light }
}
