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
