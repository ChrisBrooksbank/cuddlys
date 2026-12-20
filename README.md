# Cuddlys

Meet Monty, a plush moose modelled in Three.js from five photos of a real toy. This first playable prototype is a character selection screen. Monty is the first character, with three slots reserved for future friends.

![Monty on a woodland stump beside his action buttons](docs/monty.png)

## Try Monty

Drag Monty to rotate him, or focus the model and use the left and right arrow keys. Choose **Wave**, **Jump**, **Spin** or **Dance**. You can switch actions mid-move. The 20-second dance includes an original tune, a shuffle and a bow.

**Choose Monty** saves the selection in this browser. **Change character** clears it. The sound button also remembers your preference.

## Run locally

Use Node.js 22.12+ and a browser with WebGL 2.

```sh
git clone https://github.com/ChrisBrooksbank/cuddlys.git
cd cuddlys
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create the production files in `dist/`.

## Browser checks

With Chrome installed and the development server running at `http://127.0.0.1:5173/`, run `npm test` in a second terminal. Playwright checks action playback, switching moves, sound controls and selection persistence.

## Working with the model

| File | Purpose |
| --- | --- |
| `src/monty.json` | Estimated proportions, joint offsets, fabric colours and animation timing |
| `src/monty.js` | Procedural geometry, articulated joints, plush fibres and materials |
| `src/motion.js` | Poses, foot placement and transitions |
| `src/music.js` | Web Audio score for five eight-beat phrases at 120 BPM |
| `src/scene.js` | Illustrated woodland and stump |

Call `createMonty(quality)` and add its `root` to a Three.js scene. Coordinates use Y up and +Z forward, with the origin between the soles. Each frame, call `pose(seconds, clipName, normalizedProgress)` with progress from 0 to 1. Call `interrupt(seconds)` just before switching actions to blend from the current pose over 310 ms.

The repository includes the fabric reflectance data in `src/pile.bin`. The original photos and their private metadata stay local. To regenerate the data with the original 4032 × 2268 back view, run `node capture.mjs path/to/back.jpg`. The sampling coordinates are specific to that photo.
