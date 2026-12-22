// Sky, light and ground for the whole game: the three looks (day, and the dusk and night quests ask for), a painted sky in one draw, and the ground's grain.
// No textures to load and no lights beyond the game's own sun and sky light.
//   times[name]: colours and strengths     heaven(T, looks): the sky's mesh, .userData.set(k)     grain(material, looks): soil, dust and pebbles on any flat colour
const c = (hex) => hex
// sky: the top of the sky; mid: a third of the way up; fog: at the horizon, and what distance fades to. from: where the sun (or moon) stands.
export const times = {
  day: { name: 'Day', sky: c(0x5aa3cf), mid: c(0x9fd0de), fog: c(0xf3dfc4), sun: c(0xfff0d4), sunI: 2.95, hemiSky: c(0xcfe4ff), hemiGround: c(0xf6c8a6), hemiI: 1.28, from: [-86, 142, 65], cloud: 0.42, cloudLit: c(0xfffaf0), cloudDark: c(0xd3dce2), lamp: 0, stars: 0 },
  dusk: { name: 'Dusk', sky: c(0x4a5a92), mid: c(0xc98396), fog: c(0xe39a72), sun: c(0xff8f56), sunI: 1.35, hemiSky: c(0x9d9ad8), hemiGround: c(0x8a5048), hemiI: 1.12, from: [-160, 40, 60], cloud: 0.52, cloudLit: c(0xffb07c), cloudDark: c(0x8a5c86), lamp: 1, stars: 0.25 },
  night: { name: 'Night', sky: c(0x0c1430), mid: c(0x1c2a52), fog: c(0x2a3457), sun: c(0x9db6f2), sunI: 0.75, hemiSky: c(0x6076b8), hemiGround: c(0x3a2b30), hemiI: 1.02, from: [90, 130, 70], cloud: 0.4, cloudLit: c(0x46588c), cloudDark: c(0x1a2548), lamp: 1.1, stars: 1 },
}
// The plainer looks Rome had before, kept for a region (Ostia), whose own ground and paint were made under them: sky to haze, no clouds.
const plain = (k) => ({ ...k, mid: k.sky, from: [-172, 285, 130], cloud: 0, cloudLit: k.sky, cloudDark: k.sky, stars: 0, plain: 1 })
export const regional = {
  day: plain({ name: 'Day', sky: c(0xafd8df), fog: c(0xf6d8ba), sun: c(0xffedce), sunI: 2.47, hemiSky: c(0xe1ebff), hemiGround: c(0xffccd6), hemiI: 1.58, lamp: 0 }),
  dusk: plain({ name: 'Dusk', sky: c(0xe0a27c), fog: c(0xc98d72), sun: c(0xffa45c), sunI: 1.55, hemiSky: c(0xb09ad0), hemiGround: c(0x7d4a3a), hemiI: 1.08, lamp: 1 }),
  night: plain({ name: 'Night', sky: c(0x131b31), fog: c(0x1a2239), sun: c(0x9db3ea), sunI: 0.5, hemiSky: c(0x5a6ba0), hemiGround: c(0x33251f), hemiI: 0.82, lamp: 1 }),
}
// Value noise, the same on every phone (no sine: they round it differently).
const NOISE = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`
export function heaven(T) {
  const u = { high: { value: new T.Color() }, mid: { value: new T.Color() }, low: { value: new T.Color() }, lit: { value: new T.Color() }, dark: { value: new T.Color() }, glow: { value: new T.Color() }, sun: { value: new T.Vector3(0, 1, 0) }, cloud: { value: 0.4 }, stars: { value: 0 }, drift: { value: 0 }, moon: { value: 0 }, plain: { value: 0 } }
  const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 dir;void main(){dir=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position=q.xyww;gl_Position.z=q.w*.99999;}',
    fragmentShader: `precision highp float;varying vec3 dir;uniform vec3 high,mid,low,lit,dark,glow,sun;uniform float cloud,stars,drift,moon,plain;${NOISE}
    void main(){
      vec3 d=normalize(dir);float up=d.y,near=max(0.,dot(d,sun));
      vec3 c=mix(low,high,smoothstep(.015,.3,up));
      if(plain<.5){
      c=mix(low,mid,smoothstep(.0,.13,up));c=mix(c,high,smoothstep(.07,.5,up));
      // warmth round the sun, and the sun or moon itself
      c+=glow*(pow(near,6.)*.16+pow(near,40.)*.28)*smoothstep(-.02,.12,up);
      if(stars>.01&&up>.02){vec2 g=vec2(atan(d.z,d.x)*38.,up*62.);vec2 k=floor(g);float s=h21(k);if(s>.93){vec2 o=fract(g)-.5-.34*(vec2(h21(k+7.),h21(k+13.))-.5)*2.;c+=vec3(.95,.92,.8)*stars*(1.-smoothstep(.02,.13,length(o)))*(.35+.65*fract(s*57.))*smoothstep(.02,.16,up);}}
      float disc=smoothstep(mix(.9988,.99935,moon),mix(.9992,.9996,moon),near);
      c=mix(c,mix(glow*1.25+.25,vec3(1.,.97,.86),moon),disc);
      // clouds in flat painted tones, like the buildings: long banks, lit from the sun's side
      if(up>.015){
        vec2 p=d.xz/(up+.16)*1.15+vec2(drift,0.);p.x*=.62;
        vec2 toward=normalize(sun.xz+vec2(.001))*.16;
        float a=vn(p*1.5)*.6+vn(p*3.7+9.)*.28+vn(p*8.3+3.)*.12,b=vn((p+toward)*1.5)*.6+vn((p+toward)*3.7+9.)*.28+vn((p+toward)*8.3+3.)*.12;
        float edge=1.-cloud,body=smoothstep(edge+.085,edge+.115,a),side=smoothstep(-.03,.035,a-b);
        vec3 k=mix(dark,lit,.35+.65*side);k=mix(k,lit,.35*step(a,edge+.17));
        c=mix(c,mix(low,k,smoothstep(.02,.16,up)),body*smoothstep(.015,.09,up)*.92);
      }
      }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }))
  m.frustumCulled = false
  m.renderOrder = 5
  // set(look) shows a look; of(look) makes a plain copy of one, get() of what shows now; blend(a, b, t) goes between two (for a fade).
  const COLOURS = { high: 'sky', mid: 'mid', low: 'fog', lit: 'cloudLit', dark: 'cloudDark', glow: 'sun' }, NUMBERS = ['cloud', 'stars', 'moon', 'plain']
  const of = (k) => ({ ...Object.fromEntries(Object.entries(COLOURS).map(([n, from]) => [n, new T.Color(k[from])])), sun: new T.Vector3(...k.from).normalize(), cloud: k.cloud, stars: k.stars, moon: k.stars > 0.9 ? 1 : 0, plain: k.plain || 0 })
  const get = () => ({ ...Object.fromEntries([...Object.keys(COLOURS), 'sun'].map((n) => [n, u[n].value.clone()])), ...Object.fromEntries(NUMBERS.map((n) => [n, u[n].value])) })
  const blend = (a, b, t) => {
    for (const n in COLOURS) u[n].value.copy(a[n]).lerp(b[n], t)
    u.sun.value.copy(a.sun).lerp(b.sun, t).normalize()
    for (const n of NUMBERS) u[n].value = a[n] + (b[n] - a[n]) * t
  }
  Object.assign(m.userData, { of, get, blend, set: (k) => { const o = of(k); blend(o, o, 1) } })
  return m
}
// Grain for any flat, matt ground: slow patches of damp and dust, faint wheel and foot wear, small stones and tufts that fade out before they could shimmer.
// kind 0 earth, 1 grass, 2 paving (patches only), 3 land: earth or grass by the colour under it (green: grass).   Colours stay those of the material (or its corner colours).
const TURF = `k=mix(k*vec3(.8,.9,.78),k*vec3(1.16,1.07,.88),smoothstep(.25,.75,slow));k*=1.+(mids-.5)*.16*less;
      if(fine>.01){float t=vn(p*vec2(3.1,2.3));k=mix(k,k*vec3(.76,.88,.66),smoothstep(.62,.68,t)*.6*fine);
      vec2 g=p*1.3,gi=floor(g);float s0=h21(gi);if(s0>.965){vec2 o=fract(g)-.5;k=mix(k,vec3(.92,.82,.5),(1.-smoothstep(.08,.12,length(o)))*fine);}}`
const EARTH = `k=mix(k*vec3(.86,.81,.76),k*vec3(1.09,1.07,1.02),smoothstep(.25,.75,slow));k*=1.+(mids-.5)*.12*less;
      if(fine>.01){float t=vn(p*2.1+3.);k=mix(k,k*vec3(.88,.84,.78),smoothstep(.6,.66,t)*.45*fine);
      vec2 g=p*1.7,gi=floor(g);float s0=h21(gi);if(s0>.86){vec2 o=(fract(g)-.5-(vec2(h21(gi+3.),h21(gi+8.))-.5)*.5)*vec2(1.,1.5);float q=.05+.09*fract(s0*91.),e=length(o);k=mix(k,k*.7,(1.-smoothstep(q,q+.05,length(o+vec2(-.02,-.03))))*.7*fine);k=mix(k,mix(vec3(.78,.7,.56),vec3(.46,.4,.33),step(.5,fract(s0*37.))),(1.-smoothstep(q-.025,q,e))*fine*.85);}}`
const PAVED = `k=mix(k*vec3(.9,.87,.84),k*vec3(1.05,1.04,1.02),smoothstep(.25,.75,slow));k*=1.+(mids-.5)*.08*less;`
export function grain(material, kind = 0) {
  const was = material.onBeforeCompile
  material.onBeforeCompile = function (s, r) {
    was?.call(this, s, r)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLand;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLand;${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      {vec2 p=vLand.xz;float far=length(vLand-cameraPosition),fine=(1.-smoothstep(22.,75.,far)),less=(1.-smoothstep(90.,260.,far));
      float slow=vn(p*.045)*.6+vn(p*.13+5.)*.4,mids=vn(p*.42+11.);
      vec3 k=diffuseColor.rgb;
      ${kind === 3 ? `vec3 base=k;float green=smoothstep(-.02,.06,base.g-base.r);if(green<.99){${EARTH}}vec3 dry=k;k=base;if(green>.01){${TURF}}k=mix(dry,k,green);` : [EARTH, TURF, PAVED][kind]}
      diffuseColor.rgb=k;}`)
  }
  const key = material.customProgramCacheKey?.bind(material)
  material.customProgramCacheKey = () => (key ? key() : '') + 'grain' + kind
  return material
}
