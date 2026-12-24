"""Lucius's theme. A knock at a door (short, short, LONG: the anapaest, the ancients' marching foot) and then somebody comes tumbling downstairs.
Written as (beats, note); None is a rest. Home is D, white keys: today's Dorian, which a Greek theorist would have called Phrygian."""
A=[ # the door
 [(.5,'D4'),(.5,'D4'),(1.5,'A4'),(.5,'F4'),(.5,'G4'),(.5,'E4')],            # knock knock, open; down the stairs, missing some
 [(1,'F4'),(.5,'D4'),(.5,'E4'),(1,'C4'),(1,None)],                           # one step too many
 [(.5,'D4'),(.5,'D4'),(1.5,'A4'),(.5,'C5'),(.5,'B4'),(.5,'A4')],            # knocks again, sure of himself: the bright sixth
 [(.5,'G4'),(.5,'A4'),(2,'E4'),(1,None)],                                    # nobody home
 [(.5,'D4'),(.5,'D4'),(1.5,'B4'),(.5,'A4'),(.5,'G4'),(.5,'F4')],            # overshoots
 [(1,'A4'),(.5,'F4'),(.5,'G4'),(1,'E4'),(1,None)],
 [(.5,'F4'),(.5,'E4'),(.5,'D4'),(.5,'C4'),(.75,'E4'),(.25,'C4'),(1,'A3')],
 [(.5,'D4'),(.5,'D4'),(1,'D4'),(2,None)]]                                    # delivered. knock, knock, knock
B=[ # the view from the corner
 [(1.5,'A4'),(.5,'B4'),(1,'C5'),(1,'A4')],
 [(1.5,'G4'),(.5,'A4'),(2,'F4')],
 [(.5,'G4'),(.5,'E4'),(1,'C5'),(1,'G4'),(1,'C4')],
 [(3,'E4'),(1,None)],
 [(1.5,'A4'),(.5,'B4'),(1,'C5'),(1,'D5')],
 [(1,'B4'),(1,'G4'),(2,'A4')],
 [(.5,'F4'),(.5,'F4'),(1.5,'C5'),(.5,'B4'),(.5,'A4'),(.5,'G4')],
 [(3,'A4'),(1,None)]]
# The bout: the same knock in five (short short LONG = 1+1+3, the ancient five-time foot), white keys from E moved to D: today's Phrygian, their Dorian.
FIVE=[[(1,'D4'),(1,'D4'),(3,'A4')],[(1,'F4'),(1,'G4'),(1,'Eb4'),(2,'D4')],[(1,'D4'),(1,'D4'),(3,'A4')],[(1,'C5'),(1,'Bb4'),(3,'A4')],
 [(1,'D4'),(1,'D4'),(3,'Bb4')],[(1,'A4'),(1,'G4'),(1,'F4'),(2,'G4')],[(1,'F4'),(1,'Eb4'),(1,'D4'),(2,'C4')],[(3,'D4'),(2,None)],
 [(1,'Eb4'),(1,'Eb4'),(3,'Bb4')],[(1,'G4'),(1,'F4'),(1,'G4'),(2,'Eb4')],[(1,'C4'),(1,'C4'),(3,'G4')],[(1,'F4'),(1,'Eb4'),(2,'D4'),(1,None)],
 [(1,'G4'),(1,'G4'),(3,'D5')],[(1,'C5'),(1,'Bb4'),(1,'A4'),(2,'Bb4')],[(1,'Bb4'),(1,'Bb4'),(3,'Eb5')],[(2,'D5'),(1,'C5'),(2,'D5')],
 [(1,'Bb4'),(1,'C5'),(3,'D5')],[(1,'C5'),(1,'Bb4'),(1,'A4'),(2,'G4')],[(1,'F4'),(1,'F4'),(3,'Eb4')],[(1,'D4'),(1,'D4'),(2,'D4'),(1,None)]]
def seq(bars,start,barlen,tr=0):
    """-> [(beat, dur, midi, bar index, position in bar)]"""
    from engine import nn
    o=[]
    for i,b in enumerate(bars):
        t=0
        for d,n in b:
            if n: o.append((start+i*barlen+t,d,nn(n)+tr,i,t))
            t+=d
        assert abs(t-barlen)<1e-6,(i,t)
    return o
