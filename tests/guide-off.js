// The scripted playtests play the mini-games themselves, so they turn the guidance layer
// (first-time cards, ghost hand, hints) off. tests/guide.js tests it.
export const guideOff = () => localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
