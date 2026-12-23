#!/bin/bash
# Copies the gallery with only the buildings that have passed review to ready/ (for publishing).  tools/release.sh insula horreum ...
cd "$(dirname "$0")/.."; set -e; rm -rf ready.new; mkdir -p ready.new/{data,plan,before,vendor}
cp gallery/{index.html,shell.js,shell.css,figure.js,mesh.js,look.js,names.js,sources.js,crowd.js,atlas.js} ready.new/; cp gallery/vendor/* ready.new/vendor/
for id in "$@"; do cp gallery/data/$id.js ready.new/data/; cp gallery/plan/$id.js ready.new/plan/
  for p in $(grep -hoE "from '\./[a-z0-9]+\.js'" gallery/plan/$id.js | grep -oE "[a-z0-9]+\.js" || true); do cp gallery/plan/$p ready.new/plan/  # a plan shared by several, with its version
    sed -i '' "s#from '\./$p'#from './$p?v=$(shasum < gallery/plan/$p | cut -c1-8)'#" ready.new/plan/$id.js; done; done
node -e '
const fs=require("fs"),hash=(a)=>{const h=require("crypto").createHash("sha1");a.forEach(x=>h.update(x));return h.digest("hex").slice(0,8)},ids=process.argv.slice(1);(async()=>{const rows=[];for(const id of ids){const kinds=(await import(process.cwd()+"/ready.new/plan/"+id+".js")).default.kinds?.map(k=>k.name);rows.push({id,...(kinds?.length>1?{kinds}:{}),v:hash(["data","plan"].map(k=>fs.readFileSync("ready.new/"+k+"/"+id+".js"))),name:(await import(process.cwd()+"/ready.new/data/"+id+".js")).default.about.name});const b=(await import(process.cwd()+"/ready.new/plan/"+id+".js")).default.before;if(b)fs.copyFileSync("gallery/before/"+b,"ready.new/before/"+b)}fs.writeFileSync("ready.new/list.js","export default "+JSON.stringify(rows)+"\n")})()' "$@"
# names carry a version, so phones fetch what changed and keep the rest
v=$(cat ready.new/{shell,mesh,look,names,sources,list,figure,crowd,atlas}.js ready.new/shell.css | shasum | cut -c1-8)
sed -i '' -E "s#from '\./(figure|mesh|look|names|sources|list|crowd|atlas)\.js'#from './\1.js?v=$v'#" ready.new/shell.js ready.new/atlas.js
sed -i '' -E "s#(shell\.css|shell\.js)\"#\1?v=$v\"#" ready.new/index.html
node tools/live.mjs ready.new || echo 'NOTE: without the badges of the game'
rm -rf ready; mv ready.new ready; du -sh ready; cat ready/list.js
