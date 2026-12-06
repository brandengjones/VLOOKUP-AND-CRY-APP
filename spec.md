# Project specification

## Purpose

Create a browser-based, first-person arcade range with stylized rifle-inspired equipment, visible projectiles, and non-predictive target responses.

## Users

Players who want a casual, single-player arcade target-range game.

## Inputs

- Choose a target appearance: plywood, brick, concrete, 2x4 in. bundle, 2x6 in. bundle, or steel.
- Choose an AR-15-inspired rifle, M16-inspired rifle, rocket launcher, or grenade launcher.
- Adjust the target distance from 20 ft to 75 ft without resetting its damage.
- Aim with captured mouse-look or by dragging in the scene; move with W, A, S, and D; fire with the mouse or Space; reload with R; reset a target with E; cycle targets with T; and cycle devices with Q.

## Calculations

- Each projectile travels visibly before removing a fixed number of game points on a direct hit. Launcher blasts are cosmetic and do not damage nearby targets.
- Target durability, device power, energy in joules, ammunition counts, projectile speed and timing are arbitrary game values. They do not model real materials, firearms, ammunition, trajectories, penetration, or structural strength.
- A target is marked disabled when its game-point durability reaches zero.

## Outputs

- A real-time 3D first-person covered range with a continuous concrete floor, outdoor landscape backdrop, and raised backstop; a stylized loadout aligned toward the crosshair; distinct traveling bullet, rocket, and grenade models; material-specific particles and accumulating impact marks; launcher blasts; hit/miss feedback; a brief upward camera recoil that settles after each shot; shot count; and target durability. Direct hits create irregular openings through the target and progressive material-specific edge damage. Worn-out targets remain visible until reset or target selection. A small worker wearing a hard hat, high-visibility vest, eye protection, gloves, and boots rapidly assembles each target, then walks toward the player and gives a clear gloved thumbs-up with curled fingers and an extended thumb.
- Every displayed durability and damage value is labeled in game points (GP); shot counts are labeled in shots.

## Screens

- One responsive first-person arcade range screen with target and loadout selectors, game-only stats, controls, and a 3D scene.

## Out of scope

- Real-world weapon, ammunition, ballistic, penetration, material-strength, or construction-damage modeling.
- Third-party game branding, characters, artwork, or exact real firearm models.
- Using game output for construction, safety, testing, or weapon-selection decisions.

## Platform and structure

- Static browser application using HTML, CSS, JavaScript modules, and Three.js from a pinned CDN URL. An internet connection is needed to load Three.js.
- `index.html`: page structure and accessible controls.
- `styles.css`: responsive layout and visual styling.
- `src/game.js`: 3D scene, fictional game rules, and user interactions.
- `README.md`: setup and run instructions.

The visual theme is original and broadly arcade/battle-royale-inspired; it does not use another game's branding or assets. Loadout archetypes and models are invented, with game-only values.

## Validation plan

- Serve the project locally and confirm the range renders without browser console errors.
- Confirm each target choice visibly updates the selected target and resets its game-point durability.
- Confirm each device displays its fictional game-point damage and energy and can damage a target only after a projectile hits it.
- Confirm projectiles travel, launcher blasts appear, material particles differ, and reloading restores ammunition.
- Confirm each shot produces a brief upward camera kick that smoothly settles back to the aimed view.
- Confirm each loadout points toward the crosshair and each projectile type travels visibly from its muzzle; confirm the range roof renders.
- Confirm target distance changes from 20 ft to 75 ft, preserves damage, and all loadouts can hit at both extremes.
- Confirm repeated hits create visible openings and increasingly damaged edges, material effects differ for wood, brick, concrete, and steel, and resetting or changing targets clears holes and marks.
- Confirm the range has a textured concrete floor through to its edges, an outdoor backdrop and backstop, and the foreground loadout does not clip into the table.
- Confirm miss feedback, shot count, reset, target cycling, device cycling, pointer-lock or drag-to-aim controls, and fallback instructions work.
- Confirm W, A, S, and D move the player, R reloads, and E resets the target.
- Confirm target damage builds progressively instead of disappearing all at once, the worn-out target remains visibly damaged, and reset or target selection restores it.
- Confirm the PPE-equipped worker rapidly builds each selected or reset target, walks to the player-side lane, gives a gloved thumbs-up with an extended thumb, and does not block the crosshair.
- Confirm the game-only disclaimer is visible and all displayed numeric game values include their units.

## Team workflow

- Keep changes focused and explain behavior changes in this specification.
- Run the validation plan after changes to the game.
- Use a feature branch and pull request for collaboration; pull the latest main branch before starting work.

## Team contributions

- **Branden:** Added material-specific projectile and impact effects, expanded the range visuals and adjustable distance, and refined loadout alignment and projectile visuals.
- **Orland:** Established the arcade-style theme and fictional gameplay framing, integrated collaborator updates, and developed the PPE worker's rapid construction, walk-up, and thumbs-up animation.
- **Baker:** Added smooth camera recoil and polished the range controls and visuals.
