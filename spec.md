# Project specification

## Purpose

Create a browser-based, first-person arcade range with stylized rifle-inspired equipment, visible projectiles, and non-predictive target responses.

## Users

Players who want a casual, single-player arcade target-range game.

## Inputs

- Choose a target appearance: plywood, brick, concrete, 2x4 in. bundle, 2x6 in. bundle, or steel.
- Choose an AR-15-inspired rifle, M16-inspired rifle, rocket launcher, or grenade launcher.
- Adjust the target distance from 20 ft to 75 ft without resetting its damage.
- Aim with captured mouse-look or by dragging in the scene; move with W, A, S, and D; fire with the mouse or Space when the range is focused; reload with R; reset a target with E; cycle targets with T; and cycle devices with Q. Letter shortcuts also work after using selectors and the range slider; Space retains its normal behavior on focused controls.

## Calculations

- Each projectile travels visibly before damaging target pieces on a direct hit. Launcher hits also apply splash damage to nearby pieces on that target; explosions from misses remain cosmetic.
- The AR-15, M16, grenade launcher, and rocket launcher apply respectively 1, 2, 8, and 10 fictional damage units per direct hit. A normal piece requires 1 unit; brick requires 3 units and steel requires 6 units. Brick cracks and steel dents before a piece falls. Stronger hits apply more damage and can affect multiple pieces. Brick has smaller pieces than the other panels.
- Grenade hits additionally apply 1 fictional damage unit to each of up to 2 other pieces within 0.7 fictional scene units of the impact; rockets affect up to 3 pieces within 1 fictional scene unit. The direct and splash effects do not double-count the same piece.
- Device power, energy in joules, ammunition counts, projectile speed and timing are arbitrary game values. They do not model real materials, firearms, ammunition, trajectories, penetration, or structural strength.
- Shots aimed at existing openings still count as hits for arcade play and affect the nearest remaining pieces. Removed pieces split into persistent material-specific debris, leaving jagged openings. The target is destroyed only when no pieces remain. The condition readout reports the percentage of pieces remaining.
- Target pieces are connected to their horizontal and vertical neighbors, including across adjacent bundle boards. Only the bottom row is anchored. Disconnected sections fall together; sections of at least 3 pieces on a single-cell connection or at least 6 pieces on a two-cell connection also fall. This is an arbitrary arcade support rule, not a structural prediction.
- Falling sections move in front of the remaining wall, rotate forward, and settle flat on the floor without intersecting the wall or floor.

## Outputs

- A real-time 3D first-person covered range with a continuous concrete floor, outdoor landscape backdrop, and raised backstop; a stylized loadout aligned toward the crosshair; distinct traveling bullet, rocket, and grenade models; jagged openings and material-specific debris (wood splinters, brick and concrete rubble, and thin steel shards); launcher blasts; hit/miss feedback; a brief upward camera recoil that settles after each shot; shot count; and target condition. Debris remains until reset or target selection. A small worker wearing a hard hat, high-visibility vest, eye protection, gloves, and boots rapidly assembles each target, then walks toward the player and gives a clear gloved thumbs-up with curled fingers and an extended thumb.
- Condition is labeled as a percentage of pieces remaining; shot counts are labeled in shots.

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
- `src/support.js`: fictional target-support and collapse rules.
- `src/falling.js`: falling-section movement and wall/floor clearance.
- `src/blast.js`: fictional blast-radius selection.
- `tests/support.test.js`: browser-runnable support-rule checks.
- `tests/falling.test.js`: browser-runnable falling-section checks.
- `tests/blast.test.js`: browser-runnable blast-radius checks.
- `README.md`: setup and run instructions.

The visual theme is original and broadly arcade/battle-royale-inspired; it does not use another game's branding or assets. Loadout archetypes and models are invented, with game-only values.

## Validation plan

- Serve the project locally and confirm the range renders without browser console errors.
- Confirm each target choice visibly updates the selected target and restores its pieces.
- Confirm each device displays its fictional damage strength and energy and can damage a target only after a projectile hits it.
- Confirm projectiles travel, launcher blasts appear, material particles differ, and reloading restores ammunition.
- Confirm each launcher deals more direct damage and damages additional pieces within its blast radius, rockets reach farther than grenades, and shots outside the target remain misses.
- Confirm each shot produces a brief upward camera kick that smoothly settles back to the aimed view.
- Confirm each loadout points toward the crosshair and each projectile type travels visibly from its muzzle; confirm the range roof renders.
- Confirm target distance changes from 20 ft to 75 ft, preserves damage, and all loadouts can hit at both extremes.
- Confirm repeated hits enlarge jagged openings; wood produces pointed splinters, brick and concrete produce irregular rubble, and steel produces thin shards. Confirm the debris remains on the ground and resetting or changing targets clears it and restores the target.
- Confirm brick cracks on the first two light hits on a piece and falls on the third, tracks separate pieces independently, and breaks into smaller chunks. Stronger loadouts should damage more pieces. Resetting, selecting a target, or changing distance must respectively restore or preserve its damage.
- Confirm steel dents and dents deepen before a hole forms, withstands more hits than brick, and accumulates damage independently by area. Check that stronger loadouts reach an opening sooner, distance changes preserve dents, and reset or target selection clears them.
- Confirm disconnected sections and large sections on one- or two-piece connections fall in front of the wall, settle flat on the floor without clipping, persist across distance changes, and clear on reset. Run the browser checks described in the README.
- Confirm the range has a textured concrete floor through to its edges, an outdoor backdrop and backstop, and the foreground loadout does not clip into the table.
- Confirm miss feedback, shot count, reset, target cycling, device cycling, pointer-lock or drag-to-aim controls, and fallback instructions work.
- Confirm W, A, S, and D move the player, R reloads, E resets the target, and letter shortcuts still work after using each selector and the distance slider. Confirm Space fires with the range focused and retains native behavior on focused controls.
- Confirm target textures remain stable as damage accumulates, repeated shots at an opening still register, the destroyed warning appears only when all pieces have fallen, and reset or target selection restores it.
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
