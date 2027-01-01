# Cuddlys

[Play Cuddlys](https://cuddlys.netlify.app/)

## [Visit the village](https://cuddlys.netlify.app/?village)

Choose a toy and press **Visit village**. Tap the ground or use the arrow keys to walk. Tap a building or sign to enter. Look for a mushroom that glints gold.

- [Championship](https://cuddlys.netlify.app/?cup) pairs you with one rival for Curling, Slot Racers and Tennis. Choose Woodland, Golden Acorn or Ultimate Cuddly difficulty. A win earns two points and a draw earns one. Return here between events to resume. The final podium shows the winner or a shared finish.
- [Trophy cabinet](https://cuddlys.netlify.app/?cabinet) tracks cup wins and eight badges. Visit the [dressing room](https://cuddlys.netlify.app/?cabin) to equip an unlocked accessory on each character. Progress and outfits stay in the current browser.
- [Photo studio](https://cuddlys.netlify.app/?studio) lets you choose each toy, drag to position, set expressions and poses, change the sky, and add balloons. Save an 1800 × 1050 PNG locally.
- [The Lost Star](https://cuddlys.netlify.app/?film) is a 25-second Three.js short with an original melody. Choose Play in the cinema to start.

## [Crazy Golf](https://cuddlys.netlify.app/?golf)

Play nine holes solo, pass the device between two to four golfers or invite a friend online. Tap the green to aim, fine-tune direction and power with the sliders, then press Putt. For a tougher round, switch off aim help before starting solo or pass and play. Choose Map for an overhead view. The dots preview the full shot, including banks and optional left or right curve. On Tidal Pools and Perogi’s Reef, hit the blue whirlpool to shoot out of the gold one. Bank off the rails and slow down near the flag. Each hole has an eight-stroke limit. The lowest total wins.

For online golf, choose **Invite a friend online** and send the link privately. The first other browser to open it gets the second seat. Keep the same browser and link to resume within 24 hours. The server stores the seats and shots. Room access expires after 24 hours and expired records are removed when the room is revisited. There are no accounts or public matchmaking.

Vite supports all local modes. Online play also requires the Netlify function in `netlify/functions/fairway.mjs` and Netlify Blobs. Use `netlify dev` or a Netlify preview. Run `node check-village.mjs` against Vite on port 5173 for course physics and browser checks, including simulated cup results. Run `node check-online.mjs https://YOUR-PREVIEW.netlify.app/` to play the first hole in two independent browsers.

## The Perfect Picture

[Watch the 30-second opening film](https://cuddlys.netlify.app/?movie). It plays on the first visit unless reduced motion is enabled. Skip with Escape or **Skip intro**. Press the Cuddlys logo to replay. If your browser blocks audio, use **Sound on**. Direct links to the games bypass the film.

The pre-rendered MP4 includes an original stereo score. The off-line Three.js set uses the game rigs at their measured heights, an illustrated woodland background generated for the film, procedural props and animated lights. Only the video ships with the game. To rebuild it, install FFmpeg with libx264 and use the project dependencies after `npm ci`.

```sh
npx playwright install chromium
node film/render.mjs /tmp/cuddlys-frames
bash film/encode.sh /tmp/cuddlys-frames
```

Pass times in seconds after the frame directory to render individual preview frames. To resume a render, set `START` and optionally `END` to the first and exclusive last frame numbers. The full range is 0 through 719. Run `node check-intro.mjs` alongside the Vite dev server to test playback.

## [Cuddly Tennis](https://cuddlys.netlify.app/?tennis)

Choose two different Cuddlys, then play a friend on the same device or take on Gentle, Club or Pro. Win four points by two to take a game. The server changes each game. Choose Replay after any point to watch the last 12 seconds with a slow-motion finish.

Hold Hit to serve or chase a return. Steer during the shot to aim. Aim towards the net to go deep or back towards your baseline to land short. Move into position first and press just before contact for a Perfect return. Mix short slices and high lobs, then spend a full gold meter on a star drive.

| Input | Move and aim | Hit | Slice | Lob | Star |
| --- | --- | --- | --- | --- | --- |
| Player 1 | WASD | Space | F | G | H |
| Player 2 | Arrows | Enter | K | L | Semicolon |
| Gamepad | Left stick | A | B | X | Y |
| Mouse | Point on court | Left | Right | Middle | Star button |

On touchscreens use the stick and shot buttons. Player 2 uses the upper controls. Connect two controllers for separate gamepads. In the lobby use the D-pad to change players, X for opponent, Y for length and A to start.

Run `node check-tennis.mjs` alongside Vite on port 5173 for scoring, ball physics and Chrome gameplay checks.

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

Pick a character, then open Slot Racers or visit `/?racing`. Hold Space, W, Up, the red pedal or the track to accelerate. Release on LIFT to recover grip. Carry speed through a bend and lift near the apex to earn an exit boost. C switches between the chase camera and the overhead view. Escape pauses or resumes.

For local two-player races use A and L or the two touch pedals. Both drivers share the overhead camera. The browser keeps the best human lap for each layout.

Choose **Edit track** to reshape a circuit. Drag the start flag or any blue point, tap a section to add a point, or select a point and remove it. Use Undo to reverse edits. Save & drive selects the new layout and replaces the single **My Track** slot in this browser. The original two circuits remain available.

With the development server running, use `node check-racing.mjs` to check both built-in circuits, solo and local races, camera switching, pause, replay, track validation and a saved custom race in Chrome.
