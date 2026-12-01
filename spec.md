# Project specification

## Purpose

Create a browser-based, first-person shooting-range game with fictional equipment and non-predictive target responses.

## Users

Players who want a casual, single-player target-range game.

## Inputs

- Choose a target appearance: plywood, brick, concrete, 2x4 in. bundle, 2x6 in. bundle, or steel.
- Choose a fictional energy device.
- Aim with captured mouse-look or by dragging in the scene, fire with the mouse or Space, reset a target with R, cycle targets with T, and cycle devices with Q.

## Calculations

- Each fictional device removes a fixed number of game points from the selected target when the crosshair hits it.
- Target durability and device damage are arbitrary game values. They do not model real materials, ammunition, weapons, trajectories, penetration, or structural strength.
- A target is marked disabled when its game-point durability reaches zero.

## Outputs

- A real-time 3D range view, crosshair, stylized impact marks, hit/miss feedback, shot count, and target durability.
- Every displayed durability and damage value is labeled in game points (GP); shot counts are labeled in shots.

## Screens

- One responsive first-person range screen with target and device selectors, game-only stats, controls, and a 3D scene.

## Out of scope

- Real-world weapon, ammunition, ballistic, penetration, material-strength, or construction-damage modeling.
- Using game output for construction, safety, testing, or weapon-selection decisions.

## Platform and structure

- Static browser application using HTML, CSS, JavaScript modules, and Three.js from a pinned CDN URL. An internet connection is needed to load Three.js.
- `index.html`: page structure and accessible controls.
- `styles.css`: responsive layout and visual styling.
- `src/game.js`: 3D scene, fictional game rules, and user interactions.
- `README.md`: setup and run instructions.

## Validation plan

- Serve the project locally and confirm the range renders without browser console errors.
- Confirm each target choice visibly updates the selected target and resets its game-point durability.
- Confirm each fictional device displays its game-point damage value and can damage a target only when the crosshair hits it.
- Confirm miss feedback, shot count, reset, target cycling, device cycling, pointer-lock or drag-to-aim controls, and fallback instructions work.
- Confirm the target becomes disabled at zero GP and can be restored by reset or target selection.
- Confirm the game-only disclaimer is visible and all displayed numeric game values include their units.

## Team workflow

- Keep changes focused and explain behavior changes in this specification.
- Run the validation plan after changes to the game.
- Use a feature branch and pull request for collaboration; pull the latest main branch before starting work.
