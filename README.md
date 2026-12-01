# Dropzone Dash

An original, colorful first-person arcade range with a broad battle-royale feel. Its chunky loadout props, game-point durability, and impact responses are invented for gameplay, not Fortnite assets or representations of real firearms or material performance.

## Run locally

Serve this folder over HTTP, then open the local address in a browser:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. The page loads Three.js from a pinned CDN, so an internet connection is required.

## Controls

- Select a target and fictional arcade loadout in the side panel.
- Choose **Enter range** to capture the mouse, or drag within the scene to aim if mouse capture is unavailable.
- Click or press **Space** to fire; use **Escape** to release the mouse.
- Each shot gives the camera a brief upward kick that settles back to your aim.
- Press **R** to reset the target, **T** to cycle targets, and **Q** to cycle devices.

All target durability and loadout power values are fictional game points (GP). The game does not model real firearms, ammunition, or material performance.
