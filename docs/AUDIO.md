# Sound

`src/services/audio.ts` plays everything. It picks up any mp3 in `src/assets/audio/<music|ambience|sfx|voice>/` at build time, so adding a sound means adding a file. With no files the game falls back to its built-in beeps.

## File names

- `music/<theme>.mp3` and `ambience/<theme>.mp3`: one per level theme, plus `music/menu.mp3`.
- `sfx/<name>-<take>.mp3`: `found`, `bonus`, `miss`, `radar`, `click`, `coo`, `huff`, `flap`, and `win`. The same take never plays twice running.
- `voice/<moment>-<take>.mp3`: `start`, `miss`, `bonus`, `radar`, `found`, `win`. `win` plays for three stars only.
- `voice/level-<theme>.mp3`: the pigeon's opening line for that level. It plays the first time the level is opened on a device, then joins the `start` lines at random.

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
| `voice-level-office` | Monday morning. No wonder I'm hiding. | `TbH9URtLgGyi9HBoIvAv` |
| `voice-level-ikea` | You'll find me before you find the fucking exit. | `mewfFJPW8UAgGgL9X7V2` |
| `voice-level-festival` | Three days of mud, and you still chose to smell like that. | `Cm9o1FuanoYn0oIrIfhn` |
| `voice-level-airport` | Delayed four hours? I've got wings, you mug. | `cgQ52VSPXfaPFw1tDpKo` |
| `voice-level-black-friday` | Half-price tellies, and not a scrap of fucking dignity. | `1mau76isW2UG1VOQG9kZ` |
| `voice-level-christmas` | Touch my stuffing and I'll peck your baubles off. | `vhLFUqoAqoU9WC8bmxp2` |
| `voice-level-brunch` | Fourteen quid for eggs? And they call me cuckoo. | `VBjELYTH7DhGopECI3za` |
| `voice-level-panto` | You'll find me? Oh no you fucking won't! | `22s24iyNssXdcJfwFXd5` |
| `voice-level-waiting-room` | Friday night in A and E. Which idiot stuck what up where? | `cppSYVESs1bOh8kW0ApH` |
| `voice-level-tech-party` | Free beer, and they're still talking about their fucking app. | `7gAmaZKANjS5C1n7U7MI` |
| `voice-level-launderette` | Go on, rummage through strangers' pants. Weirdo. | `5iW4KG6XAcV1ohaMMeLj` |
| `voice-level-aquarium` | All these fish, and not one fucking chip. | `9pOmgrNvyv0j1xIRiRf8` |
| `voice-level-wedding` | Table nine. That's where they put the bastards nobody likes. | `XNsn5Rg69o7xivYVnk16` |
| `voice-level-supermarket` | Midnight, and you're buying one cucumber. No judgement. | `y3HpoyYatYfV7oaxPXjU` |
| `voice-level-rail` | This pigeon is delayed, due to not giving a fuck. | `MaXf9Kais7n6mfqYFWse` |
| `voice-level-gallery` | I shat on a canvas once. It sold for two million. | `QtReW7ufztEOnZJV124B` |
| `voice-level-gym` | Look at you, finally visiting a gym. | `5Nvam2Y67lKPgB86DisH` |
| `voice-level-car-boot` | Pissing down, and you're here for a second-hand kettle. | `oHkflO1Gj65lMuZty9kU` |
| `voice-level-tattoo` | That's not Chinese for strength. It says soup. | `4RGnGI78OtCEuZsVNEDc` |
| `voice-level-spaceport` | In space, no one can hear you fuck up. | `agi1PBMturFUonWjUFjZ` |
| `voice-level-bedtime` | Is everyone asleep? No? For fuck's sake. | `MMGwvc7P220CzSL0KOa9` |
| `voice-level-driving-test` | Mirror, signal, bollocks. You've failed already. | `zu2IRwTZkvvl8ZLHidsS` |
| `voice-level-tax-deadline` | One minute to midnight. You had all fucking year. | `swiN8NBhz4DuVCiFqRta` |
| `voice-level-moving-day` | Third floor, no lift. Good luck with the sofa, dickhead. | `54G0PwXWFFTNTvfbBCmE` |
| `voice-level-ferry-fiasco` | No ferry. Just you, me and a soggy fucking sandwich. | `5RAAieosmq1SKBla25ES` |
| `voice-start-4` | Oh good. It's you again. | `LHAMOtYmYvNIzHP6sWf3` |
| `voice-start-5` | Right, let's watch you balls this up. | `eDyTRzwtDL3rWZvPKd74` |
| `voice-start-6` | I'm hiding. You're squinting. Let's go. | `T3belaZA77W14RVSMVqz` |
| `voice-start-7` | Nothing better to do? Me neither. | `4XaPkxm8E3l6EBzAettk` |
| `voice-start-8` | Take your time. I'm not fucking helping. | `J2syAJfI7xYz3Z1K1l9X` |
| `voice-miss-9` | That's a stranger. Say sorry. | `G6W6foWuBjUT8L4OsmRT` |
| `voice-miss-10` | Swing and a miss, bellend. | `DpaH8dz7eeovDHQ8Jz9g` |
| `voice-miss-11` | Is this your first day with fingers? | `joXI0ag6Oh0GcS8ia5TM` |
| `voice-miss-12` | My nan's got better aim, and she's a pie. | `ZCah72j6E4VToKawroQi` |
| `voice-miss-13` | Absolutely not, you plum. | `YejdDa798xJKkJ6yuDjF` |
| `voice-miss-14` | Bloody hell, that was embarrassing. | `zEcuK6GLJ9APWfc9ryao` |
| `voice-radar-3` | Need a grown-up to help, do you? | `7uPzCvemNAFF2KTBZsQx` |
| `voice-radar-4` | Oh, the radar. How brave of you. | `bDTDL2sLfSI2FnFeJE7j` |
| `voice-radar-5` | That radar's a fucking grass. | `J9BEWmGWVvtMZrXtkF5U` |
| `voice-radar-6` | Technology. The last resort of a numpty. | `N723dPcl28e73lW18XO5` |
| `voice-bonus-3` | That was my mate, you absolute bastard. | `NlEhFK3D4r1GW0HKV9qo` |
| `voice-bonus-4` | He owed me a chip anyway. | `PLFq1aOOhhJawyDNZI34` |
| `voice-bonus-5` | Fine, keep him. He snores. | `ibDGmaIR29bDps9Zdv5V` |
| `voice-bonus-6` | Put him down, you don't know where he's been. | `To7yrbTo2nTQm22OqPNa` |
| `voice-bonus-7` | Shit. They've got one of the lads. | `BvCWCEnz0HRouCS5M25k` |
| `voice-win-2` | Perfect score. Nobody likes a swot. | `HJhVeBpdf3EXHL3FUpdb` |
| `voice-win-3` | Three stars. Now go outside, for fuck's sake. | `xrBFIYOGPBYFlksOMCV4` |
| `voice-win-4` | Alright, clever arse. Do it again. | `3CLP9rq1BeG3rg9Ktnt8` |
| `voice-win-5` | Three stars, and still no life. | `uEpvAofEMOHa3D9v2447` |
| `voice-win-6` | Bloody hell. You're actually good at this. | `GtPBwJySUyGzyDUvuvNL` |
