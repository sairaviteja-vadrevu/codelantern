# Design

## World
Friendly blocks: a softer neubrutalism the owner chose from three mockups. Pages are made of rounded, flat-coloured tiles with thin ink outlines. The lessons are a picture story about people at Moonwell, a school of magic. Each person keeps the same job everywhere: Mira is you, the letter with wings is the message, Professor Alder is the server, Hazel and Linden are extra servers, Orla the map keeper is DNS, Mr Button the doorkeeper is the web server or load balancer, Sir Grim the suit of armour checks logins, Rafe in the dark cloak is the attacker (and a friend at the end), Tobin and Juno are other users. No animal characters. The time of day moves with the tale: dusk, night, and dawn at the end. Drawings live in `src/ui/cast.tsx`, stories in `src/data/stories.ts`.

## Colour
Flat fills, never gradients. Text on any coloured fill is always `--ink`.

| Token | Hex | Use |
|---|---|---|
| `--ink` | #1b1523 | Text, outlines, main buttons, code blocks |
| `--floor` | #f3efff | Page background |
| `--yellow` | #ffd84d | Home headline, hops 1 and 10, packets |
| `--sky` | #b4dcff | Hops 2 and 8 |
| `--pink` | #ffc6e5 | Hops 3 and 7 |
| `--orange` | #ffb79e | Hops 4 and 9, "easy mistake" notes |
| `--lilac` | #d9c7ff | Hop 5 |
| `--lime` | #bff0ce | Hop 6 |
| `--court` | #7fe0a6 | Success only |
| `--bad` | #ff8a78 | Failure only |
| `--focus` | #7a2bd6 | Keyboard focus |

Night: floor #17121f, sheets #241d30, outlines #efeaf8. Set a chapter with a `c-*` class, which defines `--hop`.

## Type
- Bricolage Grotesque Variable (`--head`): headings and big numbers, weight 720.
- Onest Variable (`--sans`): reading text and controls, weight 400 to 650.
- Geist Mono Variable (`--mono`): code, commands and addresses only.

## Form
- 2px lines everywhere. Corners: `--r` 22px for tiles, `--r2` 14px inside them, `--r3` 8px for small parts, full pills for buttons.
- Nothing has a shadow at rest. A hard offset shadow appears on hover and means "this can be pressed".
- The main action is a solid ink pill.

## Motion
- Signature: characters walk to their place in the next picture. Only the thing to tap jumps, on a yellow spot.
- Everything else moves only to show a result. No scroll reveals.
- Reduced motion: no walking or jumping, results appear directly, the traffic simulator starts paused.

## Voice
Plain words first, then the proper term. Sentence case. Say what a technique costs.
