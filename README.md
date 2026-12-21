# tesser_mesh

A TesserAkt Max for Live MIDI effect for composing light on a two-dimensional surface. A clip specifies gestures. A mesh gives each MIDI note a polygon and a set of neighbours. The same clip can play a grid, a radial design or a hand-drawn layout.

## Try it

**[Open the layout editor ↗](https://adrianartacho.github.io/tesser_mesh/)** or click **Layout editor** in the top right of the Live device. The button opens the public editor with its default grid. It sends no mesh or Set data. You can import JSON locally, edit links, and choose **Export mesh** for use with **Import JSON** in Live. **Export device** downloads a new effect with your layout built in.

1. Put [tesser_mesh.amxd](tesser_mesh.amxd) on an empty MIDI track. The device uses Max 9's [v8ui](https://docs.cycling74.com/reference/v8ui/) and embeds its scripts. The development setup used Live 12.4.17 and Max 9.1.5.
2. Launch [Mesh Study.mid](examples/Mesh%20Study.mid) as a Session clip. Leave the track at **No Output** for a silent preview. The clip spends one bar each on Point, Column, Ripple, Walk, Ray and Sweep, then layers two more bars of ripples and walks.
3. For a different surface, choose **Import JSON**, select a layout and save the Set. Each instance stores its own resolved polygons, edges and manual settings in a [stored-only pattr parameter](https://docs.cycling74.com/userguide/m4l/live_pattr/). The JSON file is only needed on import. Keep the device file with the project when moving a Set.
4. To play without a clip, choose a mode and click the device's mesh. Hold for Point and Column. Drag horizontally across a control to change it. **Test vel** affects the mouse only. **Blackout** clears all voices.

Try **Iris**, select **Ripple** and play the centre cell. The next four steps contain 6, 12, 18 and 24 cells. For offline use, open the repository's [index.html](index.html) directly in a browser. The editor shares the device's geometry and gesture code. Its playback is local and independent of Live.

![The first ring around note 36 on the Iris mesh](img/iris.png)

## Score a gesture

Set CC 20 before the note. For example, put CC 20 at 2 a sixteenth before note 37. With velocity 1 the origin lights first, followed by its immediate neighbours. At velocity 19 the front travels up to three edges. Change CC 20 to 3 and the same note and velocity trace a three-step walk.

| CC 20 | Gesture | Pitch | Velocity 1–127 | Duration |
| --- | --- | --- | --- | --- |
| 0 | Point | Exact cell | Brightness | Held |
| 1 | Column | Band position | Brightness | Held |
| 2 | Ripple | Exact origin | Maximum rings | One shot |
| 3 | Walk | Exact origin | Steps | One shot |
| 4 | Ray | Exact origin | Heading in Auto, unused with fixed direction | Until blocked |
| 5 | Sweep | Starting band | Brightness | To the far edge |

- **Space.** The default 8 × 8 grid starts at 36 and ends at 99, row by row from the top left. Exact modes ignore unmapped notes. Column and Sweep divide pitches 0–127 across the bands. Polygon centres determine band membership. Empty bands are skipped, with the nearest occupied band used at launch.
- **Distance.** Ripple visits cells once in order of fewest links from the origin. On a square grid the rings are diamonds. Walk takes one link per step and reverses only at a dead end. Both use `1 + floor((velocity − 1) × 16 / 127)` for a range of 1–16 steps. A disconnected region stays out of reach.
- **Polyphony.** Controls are sampled at note-on. Changing mode leaves existing gestures running. Velocity zero releases the matching held pitch. A new held note of the same pitch replaces the previous hold. One-shots finish independently. Up to 128 voices mix by maximum brightness, with the oldest voice dropped at capacity.

| MIDI control | Values | Default |
| --- | --- | --- |
| CC 20 · Gesture | 0–5 as above. Higher values are ignored | 2 |
| CC 21 · Step | 0–31 quarter, 32–63 eighth, 64–95 sixteenth, 96–127 thirty-second | 64 |
| CC 22 · Trail | Same four ranges give 0, 1, 2 or 3 fading steps. Brightness halves at each step | 32 |
| CC 23 · Level | 0–127 peak brightness. Point, Column and Sweep scale it by velocity | 112 |
| CC 24 · Seed | 0 for fresh walks, 1–127 for repeatable walks from a given origin | 7 |
| CC 25 · Direction | 0–127 clockwise from right, in degrees rounded from CC × 360 / 128 | Auto |
| CC 120 or 123 | Clear all voices at any value | — |

The device follows Live tempo and advances relative to each trigger on a 12 ms UI clock. This is a real-time visual preview with scheduler jitter. Under heavy load some intermediate frames can be skipped. Stopping a running transport clears the display. Manual settings are stored with the mesh. Clip CC playback changes runtime settings without writing every event into Live's undo history. Use explicit CC values at the beginning of a clip for repeatability.

## Direction

Set **CC 25** before a note. The same direction stays in effect across gesture changes until you send another value, adjust the compass or choose **Auto dir**. Point and Ripple ignore it. A change affects new notes, so two rays can travel in different directions at once.

| CC 25 | Degrees | Arrow | Column at low pitch | Sweep starts at low pitch |
| --- | --- | --- | --- | --- |
| 0 | 0° | Right → | Bottom row | Left edge |
| 32 | 90° | Down ↓ | Left column | Top edge |
| 64 | 180° | Left ← | Top row | Right edge |
| 96 | 270° | Up ↑ | Right column | Bottom edge |

Try [Compass.mid](examples/Compass.mid) on the device. It plays two bars each of Column, Walk, Ray and Sweep. Each gesture turns clockwise every two beats at constant velocity 96. For a diagonal, try CC 25 at 16 for 45° down and right.

- **Column** holds a band parallel to the arrow. At 0° it lights a horizontal row, at 90° a vertical column and at 45° a diagonal from top left to bottom right. Turning 180° reverses the order of the pitches.
- **Sweep** moves a band along the arrow. At 0° it travels right and at 90° it travels down.
- **Walk** takes the closest available bearing on its first step. Later steps favour that bearing while retaining random turns. At an edge it can turn and keep walking.
- **Ray** advances through linked polygons that touch a straight line through the starting centre. At a boundary it stops. CC 23 sets brightness.

Click or drag around the compass to aim. The dial snaps near multiples of 45°. In Max, Shift-drag vertically for 1° increments and hover to see the closest CC value. The editor also accepts degrees typed into the number box. Manual settings use whole degrees from 0 to 359.

**Auto dir** restores the original behaviour. Column shows 90° with vertical bands ordered from left to right. Sweep travels right, Walk follows the seed without a preferred direction, and Ray uses velocity to steer. For Ray, velocities 1, 33, 65 and 97 point right, down, left and up. Auto preserves the original neighbour paths, including small forward steps along irregular edges. Select Auto before replaying [Mesh Study.mid](examples/Mesh%20Study.mid) after Compass.

## Prepare a mesh

**Grid** accepts a column count, row count and first note.

```json
{"grid":[8,8,36]}
```

**Polygons** use a shared coordinate system with x increasing rightwards and y downwards. The following two cells are neighbours because they share an edge.

```json
{
  "name": "Pair",
  "columns": 2,
  "cells": [
    {"note":37, "points":[[0,0],[1,0],[1,1],[0,1]]},
    {"note":82, "points":[[1,0],[2,0],[2,1],[1,1]]}
  ]
}
```

VirtualFace JSON with polygon keys, midiNote and points is also accepted. Images, labels and hardware channels are omitted from device state. Use simple non-overlapping polygons with at least three vertices, at most 4,096 vertices in total and unique integer pitches from 0 to 127. Imports are limited to 1 MiB. The optional columns value defaults to the rounded square root of the cell count times the aspect ratio, bounded by 1 and the cell count.

Without an edges array the importer looks for overlapping, nearly parallel boundaries with opposing interiors. Sharing only a corner is insufficient. The default tolerance is 0.6% of the shorter dimension of the occupied bounds. Use `"tolerance": 0` for precise tilings. Hand-drawn gaps and narrow cells can mislead inference.

**Review the graph** by shift-clicking a cell in the editor. Mint shows the selection, teal its neighbours and amber the playing notes. Choose **Edit links** and select a pair to add or remove a two-way link. **Export mesh** writes the complete graph. Import that export in the device and save the Set. An explicit edges array replaces inference, including when empty. [Two rooms](examples/two-rooms.mesh.json) uses one deliberate link across a gap between 37 and 40.

## Output and hardware

The effect consumes input MIDI, merging channels, and generates channel 1 MIDI notes. Pitch identifies a lit cell, velocity carries its 7-bit intensity and note-off turns it off. A change in level sends an off before the new on. Use a downstream MIDI receiver that interprets these events as light changes. The device has no physical pixel mapping, colour model or LED driver. Dense ripples can generate substantial MIDI traffic.

## Build and test

Node 20 suffices. No package install is required. Edit the sources and rebuild the device. The build also refreshes the embedded script in the Max project's editable patcher.

```sh
node tools/build.js
node tools/editor.js
node tools/score.js
node --test tests/*.test.js
```

GitHub Pages serves the root of `main`. Edit `preview.html` and the scripts in `src/`, then run `node tools/editor.js` to rebuild the self-contained `index.html` with the stock grid and device template. Commit that file with its sources.

To make a separate device with a custom startup mesh, pass an input JSON and a new output filename. The output contains the geometry and explicit links. Keep private designs in a private folder.

```sh
node tools/build.js examples/two-rooms.mesh.json /tmp/TwoRooms.amxd
```

For a portable editor that can also build devices, generate a standalone HTML file. The layout argument is optional.

```sh
node tools/editor.js /tmp/MeshEditor.html examples/two-rooms.mesh.json
```

Open that file, import or edit a mesh and use **Export device**. Drop the downloaded effect on a fresh MIDI track. The export sets the startup layout and direction, keeping the other standard performance defaults. An existing Set's stored settings and mesh take precedence.
