# Un³ native apps (iPhone, iPad, Mac)

One SwiftUI app that runs the same art studio (web/index.html) inside a native window.

Build on a Mac with Xcode:
1. `brew install xcodegen` (once)
2. `cd native && cp ../index.html web/index.html && xcodegen generate`
3. Open `Unwritten.xcodeproj`, pick your team under Signing & Capabilities, choose a device, press Run.

The app is called Un³ on screen. The project, target and bundle id (`com.uhhthanks.unwritten`) keep the earlier name on purpose: saved work belongs to the bundle id, and a new one would start empty.
The icon is Rin's Un³ mark, `../brand/un3.svg`.
