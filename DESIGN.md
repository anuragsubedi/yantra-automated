# Robot Treehouse • working direction

The central question is whether helping a little machine makes its eventual kindness feel personal. Test recognition first. Can a player find the drone, greet it and tell it noticed them without reading a tutorial? Start outside to see both landmarks and judge thumb reach before committing to interior camera work. A greeting costs nothing, changes no inventory and can be repeated.

## Visual grammar
Fern Hollow is a sunlit miniature woodland. Layer cool mist and firs behind a warm timber cabin with a vermilion roof. Keep large silhouettes readable at 390 CSS pixels. Give the visitor a saffron hood, the courier twin rotors and a dark face with mint eyes. Reserve saturated cyan for robot signals. Use a tilt and an eager bounce for acknowledgment. Keep text short and anchored to a single action. When the outage becomes playable, cool the forest towards dusk and reserve amber windows for the payoff. Check the path in grayscale and with the HUD covered.

## Proposed experiments, one approved slice at a time
1. Foundation here. Watch a first approach in portrait. If players orbit past the drone, tune framing and turn speed before adding objectives.
2. Route. Spawn on the dark deck. Trace a loose wire down wide steps to the blinking courier. Use a ramp collider beneath treads. Pass when a thumb can take the player down and back without jumping, clipping or losing the camera.
3. Help. A jammed clip blocks the rotor. Arrange release → spin → lift on three large illustrated buttons. Animate the first blocked step on error, allow immediate reorder. Success earns a hover and the familiar greeting. Test a wrong order then a correct one.
4. Reciprocity. Point out a fuse across a ravine. Dispatch once, show departure, return with the fuse and have the drone switch the lights on, then sheepishly illuminate its own face. Test whether players connect the two events without a reward screen.
5. Away time. Save a versioned record with mission ID, phase and absolute due time on dispatch. Reconcile on load and visibility change. Derive the lit house from a single delivered state. Verify reload before, at and after deadline, repeated resumes, invalid saves and reset. No ticking in background.

Later progression should unlock places and relationships. A cargo hook retrieves a spool, the spool lets a climber rig a bridge, a builder uses the new route to extend the deck. Let the player choose whose project goes first. Leave completed work waiting indefinitely. No streaks or tapping economy. Decide on a second robot only after watching the first return with a player.

## v0.2 · Windfall
The ladder is the first vertical route. For the small screen it aligns the player automatically, climbs in world space, and limits deck orbit to keep the wall behind the character. The cabin interior is closed. The first test is whether players follow the gold marker from drone to ladder to press and walk onto the completed lookout without needing help.

The currency is stored electrical charge. Pip brings the turbine online, giving one initial unit. Each eight seconds of generation earns one unit up to six. Power tools spend three to build with the stacked boards. The bell spends one for a fleeting response. Moving, experimenting, light and retries are free. Clouds and time of day affect atmosphere only. The 180 second day and generation share real elapsed time. The first release assumes one active tab and device-local time.

Puzzles progress from ordering commands to compressing a repeated action. Next experiment after playtesting could introduce a conditional command for Pip's cargo flight. Watch where players get lost and whether they understand the battery before adding more resources.

## v0.3 · Moonseed
After the lookout, Pip can fly for a moonseed. A flight costs two charge. Pip takes 18 seconds including a visible departure and return. A single saved deadline supports suspended tabs and reloads. The returned package waits for collection. Only the carried seed enables planting at the terracotta pot, and a six-second growth animation catches up on return. The flowers brighten with nightfall. This is one permanent gift, with no daily timer or repeat harvest. Old Windfall saves begin with no trip. Keep the save key stable.

Playtest for whether players spot Pip's changed action after descending, connect the package with the planter and revisit it after dusk.
