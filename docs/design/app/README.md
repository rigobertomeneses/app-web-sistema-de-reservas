# Design · Turnia app

Sketches drawn and approved before the code. The final screens are in
[`docs/screenshots/app/`](../../screenshots/app/); the panel's sketches are in [`../panel/`](../panel/).

| Sketch | Screens |
|---|---|
| [sketch-1](sketch-1-sign-in-home-book.png) | Sign in · Home · Book |
| [sketch-2](sketch-2-confirm-bookings-cancel-profile.png) | Confirmation · My bookings · Cancel · Profile |
| [sketch-3](sketch-3-splash-header-calendar.png) | Splash · Home with the hero header · "More dates" calendar |
| [sketch-4](sketch-4-tabs-dark-notifications.png) | Five tabs with "Book" in the middle · Notices · Notification settings · dark mode |
| [brand-icon-splash](brand-icon-splash.png) | Logo · adaptive icon · native splash · animated splash |

## Identity

The panel uses the same identity ([ADR 0007](../../decisions/0007-panel-shares-the-app-identity.md)).

| | |
|---|---|
| Primary | Petrol green `#0F5C4D` |
| Background | Sand `#F6F3EE` |
| Accent | Apricot `#F2A65A` |
| Text | `#1C2421` |
| Type | Plus Jakarta Sans (400 to 800) |
| Icons | Feather (`@expo/vector-icons`) |
| Shapes | White cards with radius 18, 54 pt buttons, day and time chips |
| Dark mode | Background `#0E1513`, surfaces `#17201D`, primary `#5CC9A7`; same keys as the light palette |
| Center button | 70 pt circle with a gradient and an apricot ring, raised over the tab bar |

![Logo, icon and splash](brand-icon-splash.png)

## Logo, icon and splash

One mark: a calendar with an apricot check on a white tile. The icon, both splashes and the sign-in screen use it,
so moving from one to the next never swaps the image.

| Piece | File (`mobile/assets/`) | Configured in |
|---|---|---|
| Logo (tile with shadow) | `logo.png` | Animated splash and sign-in (`AuthShell`) |
| Native splash | `splash-icon.png` on `#0F5C4D` | `expo-splash-screen` plugin in `app.json` (`imageWidth` 140) |
| Icon | `icon.png` | `app.json` › `icon` |
| Android adaptive icon | `android-icon-{foreground,background,monochrome}.png` | `app.json` › `android.adaptiveIcon` (monochrome for Android 13 themed icons) |
| Web favicon | `favicon.png` | `app.json` › `web.favicon` |

[`brand.py`](brand.py) generates all of them and the board above (`python docs/design/app/brand.py`, with Pillow):
change a color or a proportion there and run it again.

**Two splashes, one sequence.** The system draws the native splash before JavaScript loads (Android 12+ SplashScreen
API: background and centered logo). `SplashScreen.preventAutoHideAsync()` holds it until the root layout mounts;
then `AnimatedSplash` takes over with the logo in the same place and size (140 pt), adds the gradient, the name and
the tagline, waits for the session and the fonts, and fades out. Expo Go shows its own splash; the native one appears
in a development build (`npx expo run:android`).

## References

The pattern was taken, not the brand:

- [Booksy](https://booksy.com/): pick a professional with avatars and an "anyone" option.
- [Fresha](https://www.fresha.com/): day chips and a time grid, with the summary and price fixed at the bottom.
- [Treatwell](https://www.treatwell.com/): a confirmation screen that repeats the choice and the cancellation policy.
- [Material Design 3, bottom sheets](https://m3.material.io/components/bottom-sheets/overview): confirm a destructive
  action in a bottom sheet.
- [Material Design 3, navigation bar](https://m3.material.io/components/navigation-bar/overview) and
  [dark theme](https://m3.material.io/styles/color/dark-theme): five destinations at most, an unread badge, and dark
  surfaces with a lightened primary instead of pure black.
- [Apple, Managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications):
  ask for push permission in context, when the user turns it on, and let them choose which notices they get.

## How they are made

Each sketch is a local HTML file (`*.html`) captured to PNG with headless Chrome. They stay in the repository so they
can be changed and captured again.
