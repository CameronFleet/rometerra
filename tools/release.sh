#!/bin/bash
# Copies the gallery with only the buildings that have passed review to ready/ (for publishing).  tools/release.sh insula horreum ...
cd "$(dirname "$0")/.."; rm -rf ready.new; mkdir -p ready.new/{data,plan,before,vendor}
cp gallery/{index.html,shell.js,shell.css,figure.js,mesh.js} ready.new/; cp gallery/vendor/* ready.new/vendor/
for id in "$@"; do cp gallery/data/$id.js ready.new/data/; cp gallery/plan/$id.js ready.new/plan/; done
node -e '
const fs=require("fs"),ids=process.argv.slice(1);(async()=>{const rows=[];for(const id of ids){rows.push({id,name:(await import(process.cwd()+"/ready.new/data/"+id+".js")).default.about.name});const b=(await import(process.cwd()+"/ready.new/plan/"+id+".js")).default.before;if(b)fs.copyFileSync("gallery/before/"+b,"ready.new/before/"+b)}fs.writeFileSync("ready.new/list.js","export default "+JSON.stringify(rows)+"\n")})()' "$@"
rm -rf ready; mv ready.new ready; du -sh ready; cat ready/list.js
