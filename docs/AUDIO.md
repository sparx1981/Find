# Sound

`src/services/audio.ts` plays everything. It picks up any mp3 in `src/assets/audio/<music|ambience|sfx|voice>/` at build time, so adding a sound means adding a file. With no files the game falls back to its built-in beeps.

## File names

- `music/<theme>.mp3` and `ambience/<theme>.mp3`: one per level theme, plus `music/menu.mp3`.
- `sfx/<name>-<take>.mp3`: `found`, `bonus`, `miss`, `radar`, `click`, `coo`, `huff`, `flap`, and `win`. The same take never plays twice running.
- `voice/<moment>-<take>.mp3`: `start`, `miss`, `bonus`, `radar`, `found`, `win`. `win` plays for three stars only.

Lines for a wrong tap must not hint at where the bird is: no "warmer", "colder" or "close".

## Adding or replacing sounds

1. Save the raw files in one folder as `<kind>-<name>.mp3`, for example `music-office.mp3` or `sfx-coo-1.mp3`.
2. For music, add the tempo to `scripts/music-loops.json` as `"theme": {"bpm": 120}`, then run `python3 scripts/find-music-loops.py <folder>`. It looks for two matching points a whole number of bars apart and saves where the track should loop.
3. Run `node scripts/prepare-audio.mjs <folder>`. It evens out the volume, compresses the files and joins each loop end to start.
4. Listen to the join in each loop, and check for long silences inside a track.

## Where the sounds came from

Generated with ElevenLabs. Each file maps to a generation ID in the project's audio flow.

| File | Generation |
| --- | --- |
| `ambience-airport` | `6RLSUdjcpk0BXX2gNtZ9` |
| `ambience-aquarium` | `w9sMcv4SpZZBU6orAMdV` |
| `ambience-bedtime` | `JvIYyVQi5x0emcNexysv` |
| `ambience-black-friday` | `PkUqsAwUvmgwWo5nSPaT` |
| `ambience-brunch` | `ml7iy3XZ93mr6RoAoklq` |
| `ambience-car-boot` | `NECJvO1CM7dNSdWSh1P0` |
| `ambience-christmas` | `vZJXA6b6ZVFCB1GoD3k8` |
| `ambience-driving-test` | `SKWj1U4kSfb4qaTuKdYN` |
| `ambience-ferry-fiasco` | `kcuJoePfaF1hAkoukD0J` |
| `ambience-festival` | `G3FlXPqGIx4NRwaWYUyS` |
| `ambience-gallery` | `N4mYVz3cyEZ54E68uE7o` |
| `ambience-gym` | `IxFuSbTLtBZR22wEUJWc` |
| `ambience-ikea` | `0CKBfR7qmFwKjQNkCbPz` |
| `ambience-launderette` | `0h8Rq2BQYMv4WHJbXSom` |
| `ambience-moving-day` | `n600prcVdHdzT9sh8SrD` |
| `ambience-office` | `lPJPpqHcQg5Io3S0rLH9` |
| `ambience-panto` | `5jCEEy2Ar1YbFJVsRvDI` |
| `ambience-rail` | `xDqbL79Eo8XGKnRWpHGd` |
| `ambience-spaceport` | `VIHTFZjvcIdpnRl0u4Fq` |
| `ambience-supermarket` | `dO1OVuF066IbDYg8a2Qd` |
| `ambience-tattoo` | `cqyucEzqYPottgRjMGXR` |
| `ambience-tax-deadline` | `TaNVnWg2IhNO3zGVICV7` |
| `ambience-tech-party` | `M3AHIdTnaoRt7PSrjOtl` |
| `ambience-waiting-room` | `IKCBQRX7pv3oearaK7DG` |
| `ambience-wedding` | `kgbqNGEAjgqyA1BdPzlL` |
| `music-airport` | `57ABdSrAC1ziXYTvXUDG` |
| `music-aquarium` | `SbxSTwvobJBrgIro3jTs` |
| `music-bedtime` | `JMv0jBZQunWb609xiSID` |
| `music-black-friday` | `Yf4PZYb1sDZpZXgVt3V0` |
| `music-brunch` | `IvJ7NHIJzsGPqlw8H7V3` |
| `music-car-boot` | `YMUDx3U2CC2XpnapbXhi` |
| `music-christmas` | `t4GSfzK6FCUJtHp48ukr` |
| `music-driving-test` | `RzHqbr3jBoV2h0w4cDXZ` |
| `music-ferry-fiasco` | `r3BxkOA2nLK3HUSJsfFM` |
| `music-festival` | `LhGz2ILoE0RcDUi3mY9Q` |
| `music-gallery` | `LRLIxK37UP1TMHiOI1tK` |
| `music-gym` | `kEAiKMRC4FZ8T8r0ASIl` |
| `music-ikea` | `sWFZiOYzyst6X7AprDxr` |
| `music-launderette` | `doykXJnsIaTGQO6Nf3gb` |
| `music-menu` | `Bjd6xboNu8dGyDuYuuA9` |
| `music-moving-day` | `6htdMUMJv0VvUrBH8auI` |
| `music-office` | `GnufPWJKdtpELOS3cRcH` |
| `music-panto` | `B4aCJRTUsOrLevSL0wi6` |
| `music-rail` | `nYdIrs7IkHDwUGXW76fA` |
| `music-spaceport` | `wxAfuu88rPCJ79WUN5vU` |
| `music-supermarket` | `1Y2LH6iln2IH5yQRCZ4E` |
| `music-tattoo` | `h7x8yJq40rXLABy31n4s` |
| `music-tax-deadline` | `EveLu7mllXzFAwyx1nms` |
| `music-tech-party` | `Rt4iPjfcNpxWcft3bfrr` |
| `music-waiting-room` | `UkbcoSrc3rUAp5nXpV0N` |
| `music-wedding` | `3kMeWhn3rSsnN2GmuBBY` |
| `sfx-bonus-1` | `UVXLf29XklCV5hNqcyel` |
| `sfx-bonus-2` | `ssCpNFMVun17mCbmoRbw` |
| `sfx-click-1` | `1jtJuykh9STTPWExgUf4` |
| `sfx-click-2` | `S16ERMPdYMmzyecKnMKy` |
| `sfx-coo-1` | `hvCcbXzfSUUzXKbOYl7R` |
| `sfx-coo-2` | `hUvzUNca36gF1MmybKfw` |
| `sfx-coo-3` | `u3x4sKBuqNfDeDA2Pcd0` |
| `sfx-coo-4` | `t1FMnzpHtiPxgpyRVEH4` |
| `sfx-flap-1` | `uJHQBhaRDDOneaasfij8` |
| `sfx-flap-2` | `M16lXoj6Uob57KQl12CM` |
| `sfx-found-1` | `4Zp9HpePGs92zoEKnTVC` |
| `sfx-found-2` | `Mt8x5BdA6LHWFt1kOhCC` |
| `sfx-huff-1` | `s36ePANs6y92p8CgfbbX` |
| `sfx-huff-2` | `SNsNfT6Dkcydw9LiYpjI` |
| `sfx-huff-3` | `JBHJ7dGj33FEOzEWAe6r` |
| `sfx-miss-1` | `jT4zrSx7fpevUscl1kfq` |
| `sfx-miss-2` | `Z6n7zoDYAlIC0xFU9NSA` |
| `sfx-miss-3` | `d1XP6rUMR6uLhtV0ATQz` |
| `sfx-radar-1` | `NId4hMXOUkakunh4Tp6z` |
| `sfx-radar-2` | `SkIv6OfWIR5piIuR7h80` |
| `sfx-win` | `BY73UPiV12vVsZpFrhcO` |

## Spoken lines

Voice: Grimblewood Thornwhisker (`ouL9IsyrSnUkCmfnD02u`), model `eleven_v4`, one take each.

| File | Line | Generation |
| --- | --- | --- |
| `voice-start-1` | Come on then. Find me, you nosy bastard. | `SkGsKhJaln0D4I4cvVKU` |
| `voice-start-2` | Zero fucks given. Off you pop. | `x3LlQu0dem1LvHFGrmBx` |
| `voice-start-3` | Where's the flying fuck? Wouldn't you like to know. | `QQzVIvp5G2LLCKhskBP7` |
| `voice-miss-1` | Nope. That's not me, dickhead. | `keO0td1ZE6G0UZQYbhCZ` |
| `voice-miss-2` | Are your eyes painted on? | `xsfrEtk18XpJIB88TSGi` |
| `voice-miss-3` | Wrong! Try using your eyes. | `7vqA3znd7Li1hWzj6CAf` |
| `voice-miss-4` | Stop poking people, you pervert. | `HALVF6lOBWnbdTj6Nl9q` |
| `voice-miss-5` | Did you even look, you muppet? | `nazPOzgGBll8lM6XDnMe` |
| `voice-miss-6` | Nice try, you daft sod. | `eYi5PA5tGChTNj6aZjTh` |
| `voice-miss-7` | Ooh, so wrong it hurts. | `OyZEQiIbphinS0CJSjur` |
| `voice-miss-8` | Keep going, I've got all fucking day. | `PVlI7yeGRQ51mBKgEVgf` |
| `voice-radar-1` | Cheating already? Pathetic. | `3IFU4XUH42Kqx6yekExt` |
| `voice-radar-2` | That's right, use the radar, you lazy bastard. | `V5GWKO5KINAuRdGHESSm` |
| `voice-bonus-1` | Bonus bird! Traitorous little shit. | `LN36EFjhTlfHZlbJLD0E` |
| `voice-bonus-2` | Oi! That one's with me, you thieving git. | `Qy0lub6RwV4mR20Xp9sq` |
| `voice-found-1` | Oh, for fuck's sake. You found me. | `MsUH9xx459mrtb31LVhG` |
| `voice-found-2` | Alright, alright. Smug twat. | `UE4OHIsRAgDOtXepUHaD` |
| `voice-found-3` | Took you long enough, you blind git. | `EpLmM28IkWneEPWOD3aH` |
| `voice-found-4` | Bollocks. Rumbled. | `tRH9tW7PMAlO8wGDnbfV` |
| `voice-found-5` | Piss off, I was comfy. | `QN8mEsAknAidFSXZRVEP` |
| `voice-found-6` | Well done, Sherlock. Want a fucking medal? | `johRtSPxjYCmDyqjWmze` |
| `voice-win-1` | Three stars? Alright, show-off. | `H3DXbjzDO1HrHksvuDAV` |
