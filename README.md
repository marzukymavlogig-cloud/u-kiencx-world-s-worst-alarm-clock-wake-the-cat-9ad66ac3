# u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3 — the alarm is her pillow

[![make.fun · u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3](https://make.fun/badge/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3.svg)](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3)
[![rank](https://make.fun/badge/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/marzukymavlogig-cloud/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/rank.svg)](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3)
[![reward](https://make.fun/badge/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/marzukymavlogig-cloud/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/reward.svg)](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3)

Entry for the [make.fun bounty u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3):
"World's Worst Alarm Clock: Wake the Cat" — one caption-free funny image of a
hopeless alarm clock failing to wake an impossibly sleepy orange cat.

## The picture

The cat is asleep **on** the alarm, using it as a pillow. One foreleg flops
down and pins a bell silent; the other paw dangles limp over the dial. Under
her weight the little red clock is squashed, legs splayed, one shoe kicked
clean off, its free bell ringing in motion arcs, eyes bulging up at her,
mouth open in a scream, sweat flying. She does not stir: shut happy-arc
eyes, contented mouth, sleep bubbles rising. No text anywhere — the dial has
ticks, never numerals, and sleep is bubbles, never letters.

Seventeen drafts were weighed in `main.ts` (megaphone, earmuffs, dynamite,
glass jar, a dozen clocks, rooster costume…); the pillow gag won because
effort and refusal share one silhouette and need zero decoding.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/entry.png (1024x1024 PNG, 142,344 bytes)
```

`main.ts` (Node 22, standard library only, no network) rasterises the scene
with a signed-distance-field painter and a hand-rolled PNG encoder, writes
`entry.png` to `$MAKEFUN_OUTPUT_DIR` (default `/output`), and fails loudly if
the file would exceed the 1 MiB gate. Deterministic: two runs are
byte-identical (`cmp` clean).
