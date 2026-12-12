# Tram Surfer 2

Use Astra 6.3 High for planning, design and human documentation. Use Astra 6.3 Medium for everything else, including implementation, asset preparation, builds and testing. The owner authorises delegating coding and testing to Medium agents. These instructions express the requested model settings and do not switch models automatically.

Keep this project independent. Never look up or inspect the earlier Tram Surfer game, its repository, screenshots or conversations. Use only this project's brief, assets and playtest feedback.

## Design decisions

- Melbourne comes first. Draw on local landmarks, street furniture, shopfronts, tram liveries and sounds. Reserve Japanese pop influences for character art, music and occasional lettering.
- Keep the low-resolution 2.5D chase camera, smooth movement across three paths and clear, runnable tram roofs without pantographs.
- Give each Melbourne tram a distinct silhouette. Use curved green and cream heritage W cabs, orange 1975-style Z trams with angled entryways, and streamlined articulated G trams.
- Favour oncoming trams over signs and barriers. When two trams arrive together, put a single coin trail on one accessible roof or leave both roofs bare and vary the third path between a roll, a jump and a trampoline launch.
- Trams and ferries normally approach the camera. Keep roof coins attached to the vehicle. A trampoline only launches the kid when he jumps onto it. Allow some leeway during the lift. Running across the pad leaves him in the path of the oncoming vehicle.
- Use the scruffy, wide-eyed, collarless wild dingo from concept 04. One mistake slows the kid and brings the dingo into view. A second mistake in under 20 seconds ends the run.
- Keep coins sparse and single file even on tram roofs. Blue coins are rare and double both points and acceleration. Preserve a gradual climb to top speed.
- Only offer purple coins near the normal speed cap. The timed burst makes a long jump across a street pothole or a stretch of open water possible. The airborne mushroom awards points only. Other gaps have a trampoline approach. Keep a clear path around each gap.
- Generate instrumental music entirely with synthesis, including percussion and vinyl noise. No samples or vocals. Follow runner speed within each style's tempo range, including slowdowns after a hit. Generate a fresh track for each zone visit and blend it in with the scenery while holding the beat. Alternate the following styles about every 90 seconds across the whole run.
- Keep the music evolving within a run. Vary motifs, chord voicings, bass figures and percussion over time. Each retry and each new browser session should have fresh musical choices, independent of the route.
- Dusty boom-bap runs at 72–88 BPM. Use warm Rhodes-style minor ninths, soft pads, sparse minor pentatonic phrases, round bass, swung kick, backbeat and lazy hats, vinyl crackle and light reverb.
- 1980s Japanese city pop runs at 90–104 BPM. Use a bright major key, lush major sevenths, the royal road and Just the Two of Us progressions, glassy FM keys and bells, syncopated bass, a steady kick, claps and shakers.
- Start on Swanston Street. Blend into gold-tiled Bourke Street, tree-lined St Kilda Road, Collins Street at night and the Yarra with ferries and floating crates in random order. Allow at least two intervening segments before any repeat. Limit the Yarra to 30 seconds. About one in thirty street trees should be a pink cherry blossom.
- On the Yarra, blue-green water acts as a void. Ferries travel through open water channels. Give the player a visible, reachable pontoon for jumping sideways off the roof.
- Keep the browser build compatible with a GitHub Pages project subpath under hexagonal.zone.
