// three.js without its renderer, by path: an import map (index.html) does not reach into a worker, so what the
// streaming worker loads (dense.js, drape.js) asks for three this way. The page gets the very same classes from it.
export * from '../../node_modules/three/build/three.core.js'
