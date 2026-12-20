# Cuddlys

[Play Cuddlys](https://cuddlys.netlify.app/)

## [Cuddly Curling](https://cuddlys.netlify.app/?curling)

Choose two to four riders and set each to Player or CPU. Human players share the device. Each rider throws three sleds per round. The starting player rotates each round. For equal turns with the last shot, choose as many rounds as players.

Tap the ice to line up a straight shot, then adjust aim, curl and power and press Launch. Alternatively, pull down anywhere on the ice and release. Hold Sweep during the slide to reduce friction and curl for up to 0.68 seconds. Use the map button for a top-down view of crowded rings.

The centre of each sled scores 5 in red, 3 in white or 1 in blue. The plus signs show provisional points. A last-second collision can change the entire round. Tied leaders share the podium.

Try Gentle and the full guide for a first game. For a challenge, use Expert and the short guide. Each of the five rounds has a different layout. Aim with left and right arrows, change power with up and down, and use A and D for curl. Hold Shift for fine aim and power adjustments. Press Space to launch and hold it again to sweep.

Run `node check-curling.mjs` alongside the Vite development server for physics, AI and Chrome gameplay checks.

Meet Monty the moose, Hamish the cow, George the monkey and Perogi the Kraków dragon. Each is an articulated Three.js model based on photos of the real plush toy.

![Perogi breathing fire on the woodland stump](docs/perogi.png)

![Monty on a woodland stump beside his action buttons](docs/monty.png)

![Hamish on the same stump at 19 cm](docs/hamish.png)

![George on the stump at 36 cm](docs/george.png)

## Try a character

Select a portrait, then drag the toy to rotate him, or focus the model and use the left and right arrow keys. Choose **Wave**, **Jump**, **Spin** or **Dance**. You can switch actions mid-move. Each toy has its own idle movements, wave, jump and spin. They dance to the same 20-second tune.

- **Monty** steps side to side, points disco-style, kicks, shuffles and bows.
- **Hamish** sways in his seated pose, claps his hooves, shakes his bell and bounces into a curtsy.
- **George** lifts his knees, swings his arms, does windmills and star jumps, then spins and freezes on one foot.
- **Perogi** beats his wings, swishes his tail, glides, hops and bows. Try his two extra actions. **Breathe fire** sends a stream of sparks across the stump. **Fly** takes him up over the clearing and back down again.

Use the green **Choose** button to save your favourite in this browser. **Change character** clears it. The sound button also remembers your preference.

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

## Physical scale

One Three.js world unit represents one metre. Monty measures 26 inches (66.04 cm) from antler tip to sole. Hamish measures 19 cm in his seated pose. George stands 36 cm tall. Perogi measures 26 cm from his feet to his highest pink spike. Each model scales uniformly to its measured height at the start of the idle pose. All four toys share the same camera scale on the stump. Portraits are individually framed. Animation can change apparent height.

For Monty, the owner also measured 5.5 cm between eye centres, 17 cm from shoulder to hoof, 26 cm across the tummy and 11 cm of snout projection. These are reference measurements for refining the photo-based proportions. All five values are stored in metres in `src/monty.json`.

## Working with the model

| File | Purpose |
| --- | --- |
| `src/monty.json` | Estimated proportions, joint offsets, fabric colours and animation timing |
| `src/monty.js` | Moose geometry and articulated joints |
| `src/hamish.js` | Seated cow, measurements, ribbon, bell and horns |
| `src/george.js` | Monkey with a stitched nose and curved tail |
| `src/perogi.js` | Dragon with articulated wings, tail spikes and animated fire |
| `src/plush.js` | Shared plush fibres, materials and physical scale |
| `src/motion.js` | Individual routines, foot placement and transitions |
| `src/music.js` | Web Audio score for five eight-beat phrases at 120 BPM |
| `src/scene.js` | Illustrated woodland and stump |

Call `createMonty(quality)`, `createHamish(quality)`, `createGeorge(quality)` or `createPerogi(quality)` and add its `root` to a Three.js scene. Coordinates use Y up and +Z forward, with the origin between the soles. Each frame, call `pose(seconds, clipName, normalizedProgress)` with progress from 0 to 1. Call `interrupt(seconds)` just before switching actions to blend from the current pose over 310 ms.

The repository includes the fabric reflectance data in `src/pile.bin`. The original photos and their private metadata stay local. To regenerate the data with the original 4032 × 2268 back view, run `node capture.mjs path/to/back.jpg`. The sampling coordinates are specific to that photo.

## Slot Racers

Open Slot Racers from the character selector or visit `/?racing`. Hold Space or the red pedal to accelerate and release when LIFT appears. In local two-player races use A and L or the two touch pedals. Escape pauses or resumes. Each circuit saves its fastest human lap in this browser.

With the development server running, use `node check-racing.mjs` to exercise both circuits, solo and local racing, pause and replay in Chrome.
