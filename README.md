# Tram Surfer 2

A wild dingo is chasing you down Swanston Street. Ride tram roofs, hop between pontoons and chase the purple lightning coin across five parts of Melbourne. Every run brings a new route and a freshly synthesised soundtrack.

![Tram Surfer 2 title artwork with the kid and the dingo racing past Flinders Street Station](public/title.webp)

## Your first ride

Choose **Play** to meet SURFER / サーファー and DINGO / ディンゴ. You can skip the opening. **Retry** takes you straight into a new run.

Stay in the centre for the first six coins. Follow the ramp onto the raised walkway. When the front of the oncoming green and cream W class draws level with you, move right. You can step straight onto the roof.

The next tram has a trampoline in its path. Line up with the blue pad and jump when the arrows turn yellow. Land on the pad to bounce over the front of the tram and onto its roof. If you run across the pad, you stay at street level. Move aside quickly or the tram will catch you.

When two trams approach together, look at their roofs. A line of coins marks the tram to board. If both roofs are bare, line up with the remaining path. Roll under the high sign, jump the low barrier or land on the trampoline to clear the stack beyond it.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move one path | Left or Right, A or D | Swipe sideways |
| Jump a barrier | Up, W or Space | Swipe up |
| Roll under a sign | Down or S | Swipe down |
| Pause or resume | Esc or P | Tap pause or Resume |
| Start or retry | Space | Tap Play or Retry |

Each metre earns one point. Yellow coins add 10 points and 0.25 km/h. Blue coins double both rewards. After eight seconds without a coin you gradually slow down. A stumble brings the dingo close. Stay clear of trouble for 20 seconds to shake him off. A second stumble before then ends the run.

## Mega jumps

At 44 km/h or faster, watch for a rare purple coin. It gives you three seconds at 80 km/h. Stay in that lane and jump when prompted. Catch the mushroom over the pothole or open water for 1,000 points. The mushroom adds no extra speed.

An ordinary jump at 48 km/h falls short. If you miss the purple coin, change lanes. Some gaps have a trampoline instead. Jump onto the pad to cross, or take a clear lane around it. Falling into the void ends the run, even if the dingo is far behind.

## Around Melbourne

The first 25 seconds take you along Swanston Street. Keep running as the scenery changes. Your score, speed and any dingo countdown carry across the boundary.

Each run shuffles the next four stops. Watch for golden paving along Bourke Street, the trees lining St Kilda Road and the lights of Collins Street after dark. The Yarra lasts 25 seconds. At least two other places pass before a location can return.

On the Yarra, follow the timber pontoons and watch for oncoming ferries. Some ferry routes have open water beyond the stern. When an arrow points sideways, move that way before you run out of roof. The kid hops across to the next pontoon. You can also jump and steer across yourself. Landing in the river ends the run.

Every so often, a pink cherry blossom slips into the rows of street trees.

## Soundtrack

Listen for the beat to pick up as you collect coins and ease back when you stumble. Each location brings a new arrangement, with the beat carrying through the scenery change. The style switches roughly every 90 seconds, independently of the route.

- **Dusty boom-bap** moves from 72 to 88 BPM. Warm minor ninth chords, swung drums and vinyl crackle sit behind a sparse melody.
- **1980s Japanese city pop** moves from 90 to 104 BPM. Glassy FM piano and bells play over major sevenths, syncopated bass and a steady kick.

The browser synthesises the instruments, percussion and record noise as you play. There are no samples or vocals.

## Development

Use Node.js 22.12 or newer and npm. From the project directory, run `npm ci` and then `npm run dev`. Run `npm test` for the simulation tests and `npm run build` for a static site in `dist/`. The build uses relative asset paths so it can be served from a GitHub Pages project directory. Use `npm run preview` to check the build locally.

The game uses JavaScript, Canvas 2D and Web Audio. Scores and sound preferences stay in browser storage. Audio begins on the first play gesture.

Run `npm run standalone` to build both the site and `offline/Tram-Surfer-2.html`. The HTML file includes the game, artwork, fonts and font licences. Open it in a browser to play offline.

## GitHub Pages

In the repository's **Settings → Pages**, choose **GitHub Actions** as the source. The [Pages workflow](.github/workflows/pages.yml) tests and builds the game on pushes to `main`. You can also run it manually under **Actions → Deploy game to GitHub Pages**.

The intended project address is `https://hexagonal.zone/tram-surfer-2/`. The project inherits the account site's custom domain. Leave the project custom domain field empty.

## Licence

Tram Surfer 2 is available under the [MIT License](LICENSE). The bundled Barlow and Barlow Condensed fonts retain their SIL Open Font License. The web build includes the font notices in `FONT-LICENSES.txt`, and the offline game embeds both the MIT and font notices.
