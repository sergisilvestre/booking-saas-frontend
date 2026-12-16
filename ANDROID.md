# Booking Android app (Capacitor)

The Android app wraps the static export (`out/`) of this web project. Package: `es.sergisilvestre.booking`.

## Build a signed release bundle

Requires JDK 21 and the Android SDK (see `scripts/build-android.sh` for the default paths).

```bash
scripts/build-android.sh        # AAB for Google Play -> android/app/build/outputs/bundle/release/app-release.aab
scripts/build-android.sh apk    # APK for sideloading
```

The script reads `.env.android` (git-ignored) for `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.

## Signing

- Keystore and passwords live outside the repo: `~/android-keystores/booking.jks` and `~/android-keystores/booking.properties`.
- Copy the properties file to `android/keystore.properties` (git-ignored) before building.
- Back the keystore up. Enable Play App Signing in the Play Console so the key can be recovered.

## Google sign-in

The app uses native Google sign-in (`@capgo/capacitor-social-login`). In Google Cloud, create an **Android** OAuth client for package `es.sergisilvestre.booking` with the SHA-1 of the signing key (and of the Play App Signing key once enabled). The web client id stays the one the API verifies.

## API

The API must allow the origin `https://localhost` in CORS (already added to `config/cors.php`).

## Version bump

Raise `versionCode` and `versionName` in `android/app/build.gradle` before every Play upload.
