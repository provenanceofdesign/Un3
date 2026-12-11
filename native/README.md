# Unwritten. native apps (iPhone, iPad, Mac)

One SwiftUI app that runs the same art studio (web/index.html) inside a native window.

Build on a Mac with Xcode:
1. `brew install xcodegen` (once)
2. `cd native && cp ../index.html web/index.html && xcodegen generate`
3. Open `Unwritten.xcodeproj`, pick your team under Signing & Capabilities, choose a device, press Run.
