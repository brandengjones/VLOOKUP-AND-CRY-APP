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
- Click or press **Space** to fire; use **Escape** to release the mouse.
- Hold **W**, **A**, **S**, or **D** to move forward, left, backward, or right in the range.
- Each shot gives the camera a brief upward kick that settles back to your aim.
- Press **R** to reload, **E** to reset the target, **T** to cycle targets, and **Q** to cycle devices.
- Reloading visibly lowers the loadout and moves its magazine or cartridge out and back into place.

Stylized bullets, rockets, and grenades travel visibly from the loadout toward the crosshair before impact; launchers create a cosmetic blast on impact or at the end of their travel. Hits cut irregular openings through targets and leave accumulating material-specific edge damage: plywood splinters, brick chips, concrete cracks and crumbles, and steel dents and sparks. The target stays in place as it wears out, with reset or target selection restoring it. The covered range has a textured concrete floor, a raised backstop, and a painted outdoor landscape backdrop. Each loadout has fictional ammunition, timing, damage in game points (GP), and an arbitrary energy display in joules (J). These values are not real-world measurements or predictions and must not be used to assess weapons or materials.

A small PPE-equipped worker quickly assembles each selected or reset target, then walks over to the player and gives a gloved thumbs-up.
