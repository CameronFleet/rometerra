export const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
}
export const publicFiles = new Set(
  'index.html style.css phone.css main.js kit.js field.js brawl.js baths.js street-view.js icons.js game.js streets.js chronicle.js campaign.js view.js art.js world.js map.js node_modules/three/build/three.module.js node_modules/three/build/three.core.js'.split(
    ' ',
  ),
)
