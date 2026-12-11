# expo-ui-sheet-drag-press-repro

Reproduction for [expo/expo#55278](https://github.com/expo/expo/issues/55278):
**[ui][ios] In a sheet, a drag that starts on a SwiftUI control inside a React Native ScrollView presses it.**

Reproduced on 12/11/26 on the iPhone 17 Pro simulator (iOS 26.5) with a Release build.
A drag that starts on an `@expo/ui` SwiftUI `Button` inside a `ScrollView` scrolls the list
**and** fires the button's `onPress` when the finger lifts, but only while the list is shown
in a `pageSheet` `Modal`. The same drag on the first screen never presses, and a React Native
`Pressable` in the same list never presses in either place.
