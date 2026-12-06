# The Monday Globe — Monday 7 December 2026

[![make.fun · u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/badboy0771/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/badboy0771/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)

A newspaper front page drawn procedurally in pure TypeScript (Node 22,
stdlib only) that sums up the world's news of **Monday 7 December 2026**
in a single 1024×1024 PNG. No network, no randomness, no clock: two runs
produce byte-identical output. All type is set from a glyph atlas
rasterized at build time from DejaVu (`fontdata.mjs`); the PNG is encoded
by hand (zlib + CRC).

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/entry.png (1024x1024, ~59 KB), mirrored to output/entry.png
```

## What the picture shows

- **Lead — Bitcoin bounces back above $46,000.** After Friday's flash
  crash below $42,000 and a Saturday low near $40,900 — its lowest since
  early 2024 — Bitcoin recovered to $46,572 on Sunday (+5.4%), wiping out
  over $2 billion in leveraged bets. A five-day price chart shows the
  fall and the rebound (AskTraders, Finnhub, 6 Dec 2026).
- **The Fed — a hike is priced in for Wednesday.** Futures put a
  quarter-point rise to 4.00%–4.25% at ~95% odds for 9 Dec; November CPI
  lands Thursday (CME FedWatch via FinanceFeeds, Yardeni QuickTakes).
- **Wall Street — stocks end the week flat after Friday's sell-off.**
  The S&P 500 closed Friday at 7,297.07, down 1.47%, as Nvidia fell 7.8%
  after delaying its quarterly filing.
- **Gaza — Israel says it killed Hamas military chief** Nafez Sbeih in an
  overnight operation.
- **Washington — Schumer to retire from the Senate in 2028.** Senate
  Majority Leader Chuck Schumer will not seek re-election.
- **Pakistan — mine attack kills eight.** Militants attacked a copper
  and gold mine, killing eight hostages; the operator suspended work.
- **Sport — India's U-19 women sweep England 5–0** in the T20 series in
  Surat.

## Sources

AskTraders, Finnhub, FinanceFeeds, Yardeni QuickTakes, BNN Bloomberg,
JagranJosh — 6–7 Dec 2026.
