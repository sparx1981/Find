# Releasing on Google Play

## Build
1. Put `keystore.properties` (storeFile, storePassword, keyAlias, keyPassword) in `android/`. Never commit it or the `.jks` file.
2. Raise `versionCode` in `android/app/build.gradle` for every upload.
3. `npm run android:sync`, then `cd android && ./gradlew bundleRelease`.
4. Upload `android/app/build/outputs/bundle/release/app-release.aab`.

## Play Console, once
1. Create the app: Game, Free, package `com.sparx1981.flyingfck` (permanent).
2. Upload the bundle to Internal testing and accept Play App Signing.
3. Set up a payments profile, then Monetise > One-time products: id `unlock_all_levels`, price £1.20, activate.
4. Add your Google account under Licence testing, so test purchases cost nothing.
5. Fill in: content rating (strong language, crude and sexual humour, drink), target audience 18+, data safety (no data collected or shared), ads (none), privacy policy URL, store listing.
6. Buy, restore and refund once in testing before going to production.

A personal developer account opened after 13 November 2023 must run a closed test with 12 testers for 14 days before production.

## Still needed
- Icon 512x512, feature graphic 1024x500, at least two phone screenshots.
- Confirm the ElevenLabs plan covers commercial use of the voices, sounds and pictures.
