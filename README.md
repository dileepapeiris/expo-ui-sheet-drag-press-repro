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

## Steps

Each drag starts with the finger on a button and moves up 90 pt so the list scrolls
(the offset ends at about 80 after the pan's slop). The finger rests 150 ms before it lifts
so there is no fling. After every drag the list is reset to offset 0 and a screenshot is
taken. Three speeds were used, two drags each, on every button:

| Kind | Touch down | Movement |
| --- | --- | --- |
| quick | moves at once | 90 pt over 300 ms |
| slow | moves at once | 90 pt over 700 ms |
| held | still for 400 ms | then 90 pt over 400 ms |

The whole sequence runs first on the first screen and then inside the page sheet.
At the end, one plain tap on each of the three buttons in the sheet checks that taps still press.
Touches were injected into DeviceHub with `tools/simtouch.swift` and `tools/drags.sh`;
the exact order and timing are in [media/tap-log.txt](media/tap-log.txt).

## Results

Presses counted after 6 drags per button (2 quick, 2 slow, 2 held). Every drag scrolled
the list (offset 72 to 81 in the screenshots).

### First screen (no sheet)

| Button | quick | slow | held | Total presses |
| --- | --- | --- | --- | --- |
| `@expo/ui` Button (default) | 0 / 2 | 0 / 2 | 0 / 2 | **0 / 6** |
| `@expo/ui` Button (plain) | 0 / 2 | 0 / 2 | 0 / 2 | **0 / 6** |
| RN `Pressable` | 0 / 2 | 0 / 2 | 0 / 2 | **0 / 6** |

### Page sheet

| Button | quick | slow | held | Total presses |
| --- | --- | --- | --- | --- |
| `@expo/ui` Button (default) | 0 / 2 | 1 / 2 | 2 / 2 | **3 / 6** |
| `@expo/ui` Button (plain) | 0 / 2 | 2 / 2 | 2 / 2 | **4 / 6** |
| RN `Pressable` | 0 / 2 | 0 / 2 | 0 / 2 | **0 / 6** |

A plain tap on each button afterwards pressed it once (counters 4 · 5 · 1), so the
buttons themselves work.

So the fault is specific to the sheet and to the SwiftUI buttons: in the sheet every
held drag and most slow drags pressed the button that the finger started on, while the
React Native `Pressable` beside them was never pressed, and nothing was pressed on the
first screen. The 300 ms drags did not press here; the reporter saw quick drags press on
iOS 27.2, so the threshold may differ by iOS version or drag speed.

## Media

Screenshots are taken right after each drag, before the reset, so they show the counters
and the scroll offset that the drag produced.

| File | What it shows |
| --- | --- |
| [media/screen-vs-sheet.png](media/screen-vs-sheet.png) | after the same 6 drags on the default button: screen 0 presses, sheet 3 presses |
| [media/sheet-default-button-drags.gif](media/sheet-default-button-drags.gif) | the 6 drags on the sheet's default button; the counter rises on the slow and held drags |
| [media/sheet-recording.mp4](media/sheet-recording.mp4) | the whole sheet part of the run (70 s) |
| [media/recording.mp4](media/recording.mp4) | the full run, first screen then sheet (134 s) |
| [media/tap-log.txt](media/tap-log.txt) | every drag with its kind, start point and screenshot |
| [media/versions.txt](media/versions.txt) | simulator, Xcode and package versions |

Per-step screenshots: `media/screen-NN-<button>-<kind>.png` for the first screen and
`media/sheet-NN-<button>-<kind>.png` for the sheet, numbered in the order of the tap log.
`*-00-initial.png` is the state before any drag and `sheet-19-after-taps.png` the state after
the three control taps.

## Likely cause

The reporter's lldb notes in the issue match what this run shows. The SwiftUI button is
driven by SwiftUI's own `UIKitResponderGestureRecognizer` on the `_UIHostingView`. When
the `UIScrollView` pan begins, UIKit fails only recognizers that have not begun yet, and
`cancelsTouchesInView` only cancels touches delivered to views, so SwiftUI's recognizer,
already in the changed state, keeps tracking the touch and fires the button when the finger
lifts. Why the same drag outside a sheet does cancel the button is still open; the sheet's
presentation (a `UISheetPresentationController` with its own pan for dismissal) changes the
set of recognizers on the touch. Apple's forums report the same fault for SwiftUI hosted in
UIKit inside sheets (FB18927179).

React Native's `Pressable` is unaffected because it is cancelled through the touch
responder system when the scroll view becomes the responder.

## Workaround

The reporter's workaround is a passive window-level gesture recognizer that, when a pan with
`cancelsTouchesInView` begins, disables and re-enables the touch's recognizers inside a
`_UIHostingView`, which cancels them. Setting `delaysContentTouches` on the ScrollView
stops the quick drags but not the held ones. Until a fix lands in `expo-modules-core` or
`@expo/ui`, a React Native `Pressable` or `Button` inside sheets behaves as expected.

## Fix

Fix PR: [expo/expo#55368](https://github.com/expo/expo/pull/55368), branch
[`fix/expo-modules-core-swiftui-scroll-pan-press`](https://github.com/dileepapeiris/expo/tree/fix/expo-modules-core-swiftui-scroll-pan-press)
on the fork. `expo-modules-core` gets a `ScrollPanTouchGate` next to `SystemMenuTouchGate`:
a passive gesture recognizer on the window that never delays or cancels touches. When a touch
starts inside an Expo SwiftUI hosting view, it follows every `UIScrollView` pan that tracks the
touch, and when that pan begins it cancels (disables and re-enables) the touch's recognizers
that have already begun inside a hosting view under that scroll view. Recognizers that have not
begun are left to UIKit, which fails them itself, and nested scroll views are left to UIKit too.

The same diff is in [media/after-fix/expo-modules-core-scroll-pan-touch-gate.patch](media/after-fix/expo-modules-core-scroll-pan-touch-gate.patch)
(monorepo paths under `ios/ExpoModulesCore/`; in the published 58.2.1 package the folder is `ios/Core/`).

### Trying the patch

`expo-modules-core` and `expo-modules-worklets` ship precompiled in SDK 58, so the patched sources
only compile when both build from source. `package.json` sets that:

```json
"expo": { "autolinking": { "ios": { "buildFromSource": ["ExpoModulesCore", "ExpoModulesWorklets"] } } }
```

Apply the patch to `node_modules/expo-modules-core/ios/Core/Views/SwiftUI/`, run `pod install`
in `ios/`, and build Release again. With `ExpoModulesCore` from source but the worklets module
still precompiled, the link fails on a missing `Worklet: AnyArgument` witness table.

### Before and after

Same script, same simulator, same Release configuration; only the two patched source files differ.

| Button in the page sheet | Before (6 drags) | After (6 drags) |
| --- | --- | --- |
| `@expo/ui` Button (default) | 3 presses (slow 1/2, held 2/2) | **0 presses** |
| `@expo/ui` Button (plain) | 4 presses (slow 2/2, held 2/2) | **0 presses** |
| RN `Pressable` | 0 presses | 0 presses |
| plain tap on each afterwards | pressed once each | pressed once each |

On the first screen all three stay at 0 presses in both runs, and every drag still scrolled
(offsets 70 to 209 in the after run; the larger values are quick drags that flung).

![before and after](media/after-fix/sheet-before-vs-after.png)

### After-fix media

| File | What it shows |
| --- | --- |
| [media/after-fix/sheet-before-vs-after.png](media/after-fix/sheet-before-vs-after.png) | sheet after 6 drags on the default button: 3 presses before, 0 after |
| [media/after-fix/sheet-before-vs-after.gif](media/after-fix/sheet-before-vs-after.gif) | the 6 default-button drags side by side, before on the left |
| [media/after-fix/sheet-default-button-drags.gif](media/after-fix/sheet-default-button-drags.gif) | the same 6 drags with the fix |
| [media/after-fix/sheet-recording.mp4](media/after-fix/sheet-recording.mp4) | the sheet part of the fixed run (70 s) |
| [media/after-fix/recording.mp4](media/after-fix/recording.mp4) | the full fixed run (134 s) |
| [media/after-fix/tap-log.txt](media/after-fix/tap-log.txt) | every drag of the fixed run |

Per-step screenshots of the fixed run use the same names as the bug run under `media/after-fix/`.
