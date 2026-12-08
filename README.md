# Dropzone Dash

An original, colorful first-person arcade range. The rifle-inspired props, launchers, projectiles, and material effects are stylized for gameplay, not representations of real firearm or material performance.

## Run locally

Serve this folder over HTTP, then open the local address in a browser:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. The page loads Three.js from a pinned CDN, so an internet connection is required.

## Controls

- Select a target and range loadout in the side panel.
- Move the target distance slider between 20 ft and 75 ft; changing distance preserves existing target damage.
- Choose **Enter range** to capture the mouse, or drag within the scene to aim if mouse capture is unavailable.
- Click or, with the range focused, press **Space** to fire; use **Escape** to release the mouse. Space keeps its usual control behavior when a button, selector, or slider is focused.
- Hold **W**, **A**, **S**, or **D** to move forward, left, backward, or right in the range.
- Each shot gives the camera a brief upward kick that settles back to your aim.
- Press **R** to reload, **E** to reset the target, **T** to cycle targets, and **Q** to cycle devices, including after using the selectors or distance slider.
- Reloading visibly lowers the loadout and moves its magazine or cartridge out and back into place.

Stylized bullets, rockets, and grenades travel visibly from the loadout toward the crosshair before impact; launchers create a flash, shockwave, and smoke on impact or at the end of their travel. Direct launcher hits also damage nearby pieces within a fictional blast radius, with the rocket reaching farther than the grenade. Hits progressively break targets apart, leaving jagged openings: wood sheds pointed splinters, brick and concrete crumble into irregular rubble, and steel sheds thin, twisted shards. Stronger loadouts break away more material per hit. Brick cracks before a piece falls, while tougher steel develops deeper dents before an opening forms. Sections disconnected from the bottom of the target fall together; large sections held by only a narrow connection also fall. These sections tip forward in front of the wall and settle flat on the floor. For arcade play, shots aimed at an existing opening damage the nearest remaining pieces. Fallen debris stays until reset or target selection, and the target is destroyed only when all pieces have fallen. The condition readout shows the percentage of pieces remaining rather than game points. These are fictional gameplay rules, not structural modeling. The covered range has a textured concrete floor, a raised backstop, and a painted outdoor landscape backdrop. Each loadout has fictional ammunition, timing, damage strength, and an arbitrary energy display in joules (J). These values are not real-world measurements or predictions and must not be used to assess weapons or materials.

To run the support, falling-section, and blast checks, serve the project and run `await import("./tests/support.test.js"); await import("./tests/falling.test.js"); await import("./tests/blast.test.js")` in the browser console. The imports throw an error if a check fails.

A small PPE-equipped worker quickly assembles each selected or reset target, then walks over to the player and gives a gloved thumbs-up.
