// Made by tools/landmarks/great.mjs from tools/street/models. Do not edit.
let parts = [{"corners":18,"count":36,"unit":0.000221488083,"mid":[-22.87838,8.1425,-1.541761],"low":[-28.350022,0.885,-5.732094],"high":[-17.406739,15.4,2.648572],"data":"gACAAIAAAACAAIAAAACAAIAAnwBgAGAAPwBgAGAAPwBgAGAA/wABAAEA/gABAAEA/gABAAEAfwCAAIAA/wCAAIAA/wCAAIAAGT1gw5zDKj1fxJzDKj1fw53Dtg8N8BzwGg8N8BzwGg8N8BzwIyMaGgAAIyMaGgAAIyMaGgAAISEYGAAAISEYGAAAISEYGAAAGhoSEgAAGhoSEgAAGhoSEgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwEAAQIAAgEAAAAAAwEAAQIAAgEAAAAAAwEAAQIAAgEA"}]
// Handed over once, so the text is not kept beside the arrays made from it.
export const take = () => {
  const p = parts
  parts = null
  return p
}
