# Art direction

How to get from a brief to a page people remember. Four parts: the idea, the frame, the
sequence, and the finish.

## 1. The idea

Decoration is what a page has when it lacks an idea. An idea is a **literal consequence of
something true about the subject**, and it decides things for you: the layout, the colour, what
moves.

Write down:

1. **What only this subject has.** A mechanism, a material, a ritual, a unit of measure, a place, a
   sound, an argument. Be concrete: not "craftsmanship" but "the glaze is still wet for nine
   minutes".
2. **Three concepts from three different worlds**, each finishing the sentence "the page *is*…".
   Take the worlds from different kinds of thing: the object itself, the way it is used, the
   notation or tools of its trade, its time of day, its scale, its opposite.
3. **The consequence of each.** What would the first screen be? What would scrolling do? What
   would never appear on this page?

| Subject | First thought (drop it) | An idea with consequences |
|---|---|---|
| A portable lantern | Dark page, glowing product shot | Scroll is the clock. The page goes from afternoon to dawn, and at night the lamp is what lights the words |
| A sleep clinic | Soft blue gradients, moon icon | The page gets quieter: each screen has less on it than the last, until one sentence is left |
| A freight company | Trucks, a world map | The whole site is one container seen from inside; its doors open at each port |
| A type foundry | A grid of specimens | One letter, enormous. You travel along its outline, and the stops are the sections |
| A payroll tool | Dashboard screenshot, three benefits | One payslip at true size, and every line of it opens into the thing it explains |

Choose the one that:

- can be told in a sentence that makes someone want to see it;
- would be wrong for a competitor;
- gives you a **first frame** and a **change** (something visibly different by the end);
- you can make well with what you have. Code can make objects, light, type, diagrams, simulations
  and maps. It can't make photographs of people; ask for them or choose an idea without them.

Restraint is an idea too. Apple-level work is usually *one* spectacular thing and near-silence
around it, not many effects.

## 2. The frame

Design each screen as a photograph or a poster. Decide these on purpose:

**Scale.** Something should be far bigger than is sensible: a word at 40vw, a lens filling the
screen, a number with its edges cut off. Then something small and exact near it. Ratios of 10:1
and more between display and text are normal at this level. Mid-sized everything is what makes a page
look like a template.

**Crop.** Let the subject leave the frame. A cropped object is large; the same object whole and
centred with margins is a catalogue picture. Never put the hero visual in a rounded rectangle
beside the text unless the rectangle is the idea.

**Depth.** Give each frame at least three planes and let them overlap: atmosphere, huge type,
the subject *in front of* the type, small text in front of everything. A transparent canvas between
two layers of HTML does this (see [three-d.md](three-d.md) §5).

**Tension.** Put the weight off-centre and leave the empty side empty. Centre something only when
stillness is the point.

**Type as material.** Type can be architecture, horizon, mask, light, or the thing the object casts
a shadow on. Use the axes of a variable font: width and weight are composition tools.

**Colour as place.** Prefer a full-bleed world (sky, enamel, felt, paper of a real colour) over a
white page with accents. Let the palette travel if the story has time in it.

**Text that reads.** Overlap the display type freely, but keep a word recognisable. Sentences and
controls stay in clear space, with real contrast behind them.

A quick test: shrink the screenshot to 200 px wide. If the frame is still striking and you can tell
what it is about, the composition works.

## 3. The sequence

Think like a film editor: 5–8 frames, each different in kind from its neighbours.

- **Vary the distance.** Wide, close, macro, wide. A move from the whole object to the inside of one
  part is worth more than ten fade-ins.
- **Change one big thing per cut**: scale, side, light, density, or ground colour.
- **Carry something across.** The object travels, turns and re-lights between frames, rather than
  each section owning its own picture. This is what makes a page feel directed.
- **Pair a loud frame with a quiet one.** After the showpiece, one sentence on an empty ground.
- **Give the visitor something to do**, once, that belongs to the subject: set the lantern's
  signal, pull the drawer, tune the string. A true interaction beats three scroll effects.
- **End on an image**, not a banner. The last frame should answer the first one.

Write the sequence as a shot list before coding:

```
1  Afternoon   wordmark 41vw behind the lantern, roof cropped by the top edge
2  Apart       five parts lift along one axis, names pinned to them, sky unchanged
3  Inside      macro: the glass rings overflow the right side; dusk arrives; the lamp warms
4  Night       lamp only. The beam sweeps the sentence, and lights it
5  Signals     the visitor picks a rhythm; the lantern plays it
6  Dawn        same lantern, whole, small beside three huge words. One field, one button
```

If two shots have the same description, cut one.

## 4. The finish

What separates a studio page from a good attempt:

- **Light agrees.** Highlights, shadows, glows and gradients all come from the same direction and
  the same time of day, in 3D and in CSS.
- **Edges agree.** One attitude to corners. One line weight.
- **Optical alignment.** Large type is pulled so that its stem, not its box, meets the margin.
- **Motion has mass.** Things follow the scroll with a little lag and settle. Nothing snaps,
  nothing bounces without a reason.
- **States are designed**: hover, focus, selected, empty, error and sent, in the page's own terms.
- **The small copy is as good as the headline**: labels, notes, the error message.
- **The phone has its own staging.** Reframe each shot for a tall screen: usually the subject above
  and the words below, with its own camera distance. Shrinking a wide frame makes them collide.

## 5. When it isn't working

| What you see | Usually means | Try |
|---|---|---|
| Tidy, pleasant, forgettable | No scale contrast, nothing cropped | Double the largest thing, halve the rest |
| Impressive but could be any brand | The effect came before the idea | Go back to §1, list what only this subject has |
| Busy | Several stars in one frame | Keep one; move another to its own frame or delete it |
| Every section feels the same | Same distance, same layout family | Change the distance or the ground colour, or merge two |
| The object looks like a toy | Lighting and edges | [three-d.md](three-d.md) §2–3 |
| Text and subject ignore each other | They were laid out separately | Overlap them, pin labels to parts, let one light the other |
