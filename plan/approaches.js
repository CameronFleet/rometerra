// Great buildings people walk into get a paved approach, a clear line to the door and room at the two front corners for a camera about 15 to 20 m behind the player.
// deep: how far the open ground reaches in front; side: how far beyond each front corner; back: how far it runs back along the sides. Metres.
const plain = { deep: 15, side: 8, back: 6 }
export const approaches = {
  pantheon: { deep: 64, side: 15, back: 15, line: 'pantheoncourt', note: 'the whole forecourt is paved as wide as the porch, up to the street; colonnades or stalls only along its sides' },
  castor: plain, saturn: { ...plain, deep: 10 }, concord: { ...plain, deep: 8 }, roma: plain, diana: plain, philip: plain, neptune: { ...plain, back: 0 }, capitol: { ...plain, deep: 12, side: 0, back: 0 },
  diocletian: plain, caracalla: plain, constantine: plain, trajan: plain, agrippa: plain, neronis: plain, theatre: plain, marcellus: plain, balbus: plain, odeum: plain,
  forumtrajan: plain, caesarforum: { deep: 12, side: 8, back: 0 }, nerva: { deep: 12, side: 4, back: 0, front: 'sw' }, peace: null,
}
