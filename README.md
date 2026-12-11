# expo-ui-sheet-drag-press-repro

Reproduction for [expo/expo#55278](https://github.com/expo/expo/issues/55278):
**[ui][ios] In a sheet, a drag that starts on a SwiftUI control inside a React Native ScrollView presses it.**

Reproduced on 12/11/26 on the iPhone 17 Pro simulator (iOS 26.5) with a Release build.
A drag that starts on an `@expo/ui` SwiftUI `Button` inside a `ScrollView` scrolls the list
**and** fires the button's `onPress` when the finger lifts, but only while the list is shown
in a `pageSheet` `Modal`. The same drag on the first screen never presses, and a React Native
`Pressable` in the same list never presses in either place.

## Versions

| | |
| --- | --- |
| expo | 58.1.2 |
| @expo/ui | 58.1.1 |
| expo-modules-core | 58.2.1 |
| react-native | 0.88.2 |
| react | 19.3.0 |
| Simulator | iPhone 17 Pro, iOS 26.5 (23F77) |
| Xcode | 27.2 (27B52), macOS 27.2 |
| Build | `npx expo run:ios --configuration Release --no-bundler` |

Full output of the version checks: [media/versions.txt](media/versions.txt).

## Run it

```sh
npm install
npx expo run:ios --configuration Release --no-bundler
```

The issue reporter saw it in a Release build, so that is what this repo uses. A Debug
build is not needed to see it, but Release removes the dev-server variable.

## What the screen shows

`App.tsx` is the reporter's example with counters moved into a fixed header so they stay
visible while the list scrolls:

- a header with three counters (**default** = `@expo/ui` `Button`, **plain** = the same
  button with `buttonStyle('plain')`, **pressable** = a React Native `Pressable`), the
  current `scroll offset`, and a **Reset scroll** button that jumps the list back to 0;
- a `ScrollView` with the three buttons at the top followed by 40 filler rows;
- an **Open the same list in a page sheet** button that presents the same list in a
  `Modal` with `presentationStyle="pageSheet"`.
