# Sound

`src/services/audio.ts` plays everything. It picks up any mp3 in `src/assets/audio/<music|ambience|sfx|voice>/` at build time, so adding a sound means adding a file. With no files the game falls back to its built-in beeps.

## File names

- `music/<theme>.mp3` and `ambience/<theme>.mp3`: one per level theme, plus `music/menu.mp3`.
- `sfx/<name>-<take>.mp3`: `found`, `bonus`, `miss`, `radar`, `click`, `coo`, `huff`, `flap`, and `win`. The same take never plays twice running.
- `voice/<moment>-<take>.mp3`: `start`, `miss`, `bonus`, `radar`, `found`, `win`. `win` plays for three stars only.
- `voice/hurry-<mood>-<take>.mp3`: `mild`, `cross` or `furious`. The take number matches the line's place in `HURRY_LINES` in `src/data/roasts.ts`, so the voice and the caption say the same thing. Recorded lines come first in each list, and `SPOKEN_HURRIES` says how many there are.
- `voice/hello-<voice>-<take>.mp3`: what the birds say on the level select screen. The take number matches the line's place in `GREETINGS` in `src/data/greetings.ts`, which also says which bird has which voice. There are 16 per voice. A line with no recording shows in the bubble with a coo.
- `voice/level-<theme>.mp3`: the pigeon's opening line for that level. It plays the first time the level is opened on a device, then joins the `start` lines at random.

Lines for a wrong tap or a slow player must not hint at where the bird is: no "warmer", "colder" or "close".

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
| `ambience-pub-quiz` | `jOmUZ4J94C7Oq15OnWkq` |
| `ambience-hen-do` | `IHI1fNQzPBg98PoSQ0i0` |
| `ambience-kebab` | `gLkHV3sOE16hecwkrCgz` |
| `ambience-speed-dating` | `KSHH2cVqoEZinNgpNS4P` |
| `ambience-club-toilets` | `v8rUGVzqIBCEayD8lvL6` |
| `ambience-karaoke` | `n6RXF6HCfxl0a72aE6UQ` |
| `ambience-casino` | `DZyrkmk9l4rXtI1pJjt3` |
| `ambience-halloween` | `huzi45mwcK6url5wz6Ty` |
| `ambience-bingo` | `Nxl3GCAD2FCyaJmSRHz1` |
| `ambience-walk-of-shame` | `xELWPl2FlpGUHBRibprk` |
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
| `music-pub-quiz` | `yhiCYEcM68xA6hrf0Fv2` |
| `music-hen-do` | `NXOyEfPHBqRbhsKpC8uf` |
| `music-kebab` | `2glMX0JqRWss2uVCKrJ0` |
| `music-speed-dating` | `dMwPs2PFsIUo6zffGdZb` |
| `music-club-toilets` | `ck64OfLyqLqrBGwHHPLY` |
| `music-karaoke` | `5YwH7nw5RqiG2IhnRUmR` |
| `music-casino` | `giuvTSYb1c84kN1ynF2I` |
| `music-halloween` | `on02RLPVveQd3arm2Obb` |
| `music-bingo` | `76dK4QXb4OlnHxiA5TDK` |
| `music-walk-of-shame` | `gB6b1Bhc6rDukhnaNRVc` |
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
| `voice-level-pub-quiz` | Team name? Quiz in my pants. Every fucking week. | `NlBWb7RalpSFkJDgNAaX` |
| `voice-level-hen-do` | Eleven L-plates, one inflatable knob, and not a single sober bridesmaid. | `j3zOyQbTFkc0453OzwGy` |
| `voice-level-kebab` | Three in the morning, and that meat's older than you are. | `Xk0qwH54LK7rawNpQfOc` |
| `voice-level-speed-dating` | Three minutes each? That's two more than you usually manage. | `6BqNMEV9ALtC3OCxgKbp` |
| `voice-level-club-toilets` | Bring a quid for the lollipops. And leave your dignity at the door. | `m2nyuMAMBCRybkjwAdqy` |
| `voice-level-karaoke` | One more power ballad, and I'm shitting in the speaker. | `rN117U5ywnD5hjHLJcNK` |
| `voice-level-casino` | The house always wins. You, on the other hand, are fucked. | `KUPpVNtJZXTJLfYCq4eW` |
| `voice-level-halloween` | Nice costume. Oh. That's just your face. | `WgrE2yXj3wHwlEj6l2Xi` |
| `voice-level-bingo` | Never get between a nan and a full house. She'll fucking end you. | `HCQDKi556nB7DJ2hdyGB` |
| `voice-level-walk-of-shame` | Morning, sunshine. Are those even your pants? | `zYOdW0FqTOqiOL88OWOl` |
| `voice-miss-15` | Wrong. Tragically, spectacularly wrong. | `Q9BIuYkRN0o1SN5ALeXi` |
| `voice-miss-16` | That's not a pigeon, that's a cry for help. | `qR9w6fShy4givtwVy6xV` |
| `voice-miss-17` | Was that a tap, or a sneeze? | `uaLSNrk7GU8dbiRr3Qam` |
| `voice-miss-18` | You couldn't find your own arse with a map and a torch. | `VeB54G45tvQ6G4lJisJv` |
| `voice-miss-19` | Nope. Thanks for joining in, though. | `b1LQSNw9KVzTQrp5Kvyr` |
| `voice-miss-20` | Ten out of ten for effort. Fuck all for accuracy. | `ybT7M1gObonV1n8ajGUu` |
| `voice-miss-21` | That finger needs supervision. | `9SxbgVKpi8NfpqVHc3QC` |
| `voice-miss-22` | That was somebody's nan. | `fzVAOaEoeLTsN8z9KMVQ` |
| `voice-miss-23` | They'd like you to stop touching them. | `wTUHa665GbDMqGHYfLEd` |
| `voice-miss-24` | Oh, for fuck's sake. | `p2WvAuafJFwQf5142Rpv` |
| `voice-miss-25` | I've seen better aim at a pub urinal. | `qltqh6Aec0JdUKJUwKr1` |
| `voice-miss-26` | Bold. Stupid, but bold. | `W6bd0NYFJ8h2IpPdCTV9` |
| `voice-miss-27` | Is this your first time using eyes? | `NvVzaSEyprSwBDnPJwAp` |
| `voice-miss-28` | I can't watch. | `U5meSVwCNlMkTYBVeDiU` |
| `voice-miss-29` | Absolutely fucking not. | `SEybemYY5Av0NC304aQY` |
| `voice-miss-30` | You'd get lost in a lift. | `xpMysQZBh5TKMzPu5L2M` |
| `voice-miss-31` | Your mum would've found me by now. | `upGo1cpq53eebv0C2jGm` |
| `voice-miss-32` | You look for things like a man looks in a fridge. | `Nwc2z32dvac8hN2vso6x` |
| `voice-miss-33` | That was about as useful as a chocolate dildo. | `2e4c9Ku8uUuzigYB0Nl9` |
| `voice-miss-34` | I've had more accurate shits. | `1kBndr9Fkkf1WFKmJylb` |
| `voice-miss-35` | Typical. Poked about, and missed the spot. | `kDkpubNvnAlSKyoefUCp` |
| `voice-miss-36` | Nah. Next. | `PuWFdYg3OEh2wl7mCYfY` |
| `voice-miss-37` | Outwitted by a bird that eats chips off the floor. | `vvQv0BwHQlmBJ4kOWtZK` |
| `voice-miss-38` | Do you need a sit-down? A biscuit, maybe? | `A9lf0AGnaKjz3mC5XoJV` |
| `voice-miss-39` | Stop guessing, you melt. | `KKQWrbgo1E7j33wgB3GK` |
| `voice-miss-40` | Honestly. The fucking state of that. | `3GUdKKdiwOCBDZrnwxK5` |
| `voice-miss-41` | You push doors marked pull, don't you? | `3AF1GxP1BLMdNdGUe5yQ` |
| `voice-miss-42` | Is that your final answer? Because it's shit. | `xafKloZ9U90yvo7KSJjh` |
| `voice-miss-43` | All thumbs, and no idea what to do with them. | `OFSGoUdqC46iGxJ8TRBe` |
| `voice-miss-44` | Embarrassing. For both of us. | `UExMzla59B5GXnBcgOui` |
| `voice-miss-45` | What did that poor sod ever do to you? | `TNCkubRBlbQ7Mj9Loloc` |
| `voice-miss-46` | Put the phone down, and think about what you've done. | `3TxBWUw5aPyJIIhBsR46` |
| `voice-miss-47` | And the crowd goes mild. | `NhrR5Y4AVpN9fdKYdfP2` |
| `voice-miss-48` | No. And you know it's no. | `tATQQ3uWugjK27v7SIcI` |
| `voice-miss-49` | You've got the instincts of a boiled egg. | `DogKOBbT0JDSfGj4O73U` |
| `voice-miss-50` | I'd clap, but I've got wings. | `glh2h0tshBpj4mG7sKXW` |
| `voice-miss-51` | Wrong again, champ. | `LbmvB1Y3DilXpQVr33r0` |
| `voice-miss-52` | Buy them a drink before you prod them like that. | `aDecPAXJotkP1l9hpPVW` |
| `voice-miss-53` | You tapped that on purpose? With your actual finger? | `JoJ9nMVbsLV1iCV9brGA` |
| `voice-miss-54` | Ooh. No. God, no. | `VnN4ZWzNyByyRAi3y3sr` |
| `voice-hurry-mild-1` | Any time you like. | `qWIUgReCnVumb6oqsDnI` |
| `voice-hurry-mild-2` | Are you looking, or just enjoying the view? | `Zpg1BieUBGEAuhYSGOTU` |
| `voice-hurry-mild-3` | Tick tock, sweetheart. | `0xkb08ZwjKOMn2fhmjgN` |
| `voice-hurry-mild-4` | Hello? Is this thing on? | `DxKLBx2X3i3wGDbTJq4O` |
| `voice-hurry-mild-5` | Have you nodded off? | `9APrHBXKw2AU079iBjSJ` |
| `voice-hurry-mild-6` | I had plans today, you know. | `lE79YbFiPVwclNwfhwmu` |
| `voice-hurry-mild-7` | No rush. Well, a bit of a rush. | `c5RYAUC9YYstPUoTucOT` |
| `voice-hurry-mild-8` | Shall I put the kettle on? | `ucDh5L3MwYkAer8IpKr8` |
| `voice-hurry-cross-1` | Get a bloody move on. | `6CTAWETRL7BL0oIILDrL` |
| `voice-hurry-cross-2` | Hurry up. My arse has gone numb. | `0OXit8xshFMi6St3z2Ja` |
| `voice-hurry-cross-3` | I could have flown to Spain by now. | `vGNSswNfY230pG8HDACT` |
| `voice-hurry-cross-4` | Glaciers are overtaking you. | `0jPx2hnj8R3RBtaoV7J0` |
| `voice-hurry-cross-5` | Less gawping, more finding. | `Qc1FZyvMsrGYGRhuCeM9` |
| `voice-hurry-cross-6` | I’ve grown a new feather since you started. | `1mhbuFdVMd666XgSmThP` |
| `voice-hurry-cross-7` | Is there someone else there I can speak to? | `I1htkOPHzN2XiT5vaOvt` |
| `voice-hurry-cross-8` | Oh, come on. It’s a pigeon, not a tax return. | `w63nYQinsuToFkSKQHrY` |
| `voice-hurry-furious-1` | FOR FUCK’S SAKE, HURRY UP. | `yFKKwfHQfXUvbcfbrnN0` |
| `voice-hurry-furious-2` | I will die of old age in this fucking picture. | `HlN8F2Pz9bPL1u8qb7jK` |
| `voice-hurry-furious-3` | Archaeologists will find me before you do. | `8QvoYBTdPos2JnETiBYA` |
| `voice-hurry-furious-4` | Move your arse. I’ve got statues to shit on. | `x3RfXIP5ChmarhjcSE3I` |
| `voice-hurry-furious-5` | Right, that’s it. I’m billing you by the hour. | `AXgDs1N6cwkwA9xDPRTx` |
| `voice-hurry-furious-6` | You’re holding up the entire fucking flock. | `O5RXpJE5FgIdMMHFWXBF` |
| `voice-hurry-furious-7` | Find me, or put me out of my fucking misery. | `kyfWbzqD0f6jWtiztOsQ` |
| `voice-hurry-furious-8` | Are you doing this with your eyes shut? | `4IGe9oUSp8J0M4krGtGH` |
| `voice-hurry-furious-9` | If you go any slower, you’ll be going backwards. | `lAPhcjZYsyl7krHWENMf` |
