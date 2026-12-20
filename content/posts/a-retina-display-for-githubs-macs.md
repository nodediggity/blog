---
title: "GitHub’s Macs don’t have a Retina display, so I gave them one"
description: "Running Mac snapshot tests in CI, on a display that doesn’t exist."
date: 2026-12-20
---

I make [Brim](https://brim.bar), a Mac menu bar app, and I test how it looks with snapshots. Each test draws a view, and compares it with a picture that I've checked and committed. There were 53 of them, and they all passed on my Mac.

On GitHub Actions they were all skipped. The run was green, and it had checked nothing about how the app looked.

This is how I got them running, with a second display that doesn't exist.

## Why the display matters at all

My snapshots are drawn at 2×, the scale of a Retina display: two pixels for every point. The tests never show a window. They draw a view straight into a bitmap that's already twice the size, so you'd think that the Mac's actual screen was irrelevant.

It isn't. Views also round their layout to whole pixels, so AppKit needs to know how big a pixel is. A view in a window takes its scale from the window. A view without one falls back to the main display. On a 1× display it rounds to whole points instead of half points, things shift slightly, and the picture no longer matches.

I looked for a way to tell the view its scale. I overrode the public scale on `NSScreen` and `NSWindow`, and nothing changed. When I overrode AppKit's private methods on the view itself, 51 of the 53 tests failed, so that's where the answer comes from. No public API sets it.

That left the display. So the tests checked for a 2× main display and skipped themselves without one, and GitHub's machines don't have one.

## What GitHub's machines have

They're virtual Macs. I added a step that printed the screen, and got this:

```
main screen (1024.0, 768.0) at 1.0×
```

My first idea was to switch it to a 2× mode. Tools such as `displayplacer` can do that, but they can only pick from the modes that macOS offers. This display offered twelve, and every one was 1×.

I could have recorded a second set of snapshots at 1×. But nearly every Mac that Brim runs on has a Retina display, so I'd have been testing a picture that few people would see.

If the display has no 2× mode, I needed another display.

## A display made of software

macOS can create displays that have no hardware behind them. There's a class for it in CoreGraphics called `CGVirtualDisplay`. It's private API, so there's no header and no documentation, and you declare the parts that you need yourself.

You describe a monitor, give it some modes, and it appears as if you'd plugged it in:

```objectivec
CGVirtualDisplayDescriptor *descriptor =
    [[NSClassFromString(@"CGVirtualDisplayDescriptor") alloc] init];
descriptor.name = @"Brim CI";
descriptor.maxPixelsWide = 2 * width;   // width is 1440 points
descriptor.maxPixelsHigh = 2 * height;  // height is 900
descriptor.sizeInMillimeters =
    CGSizeMake(2 * width * 25.4 / 220, 2 * height * 25.4 / 220);

CGVirtualDisplay *display =
    [[NSClassFromString(@"CGVirtualDisplay") alloc]
        initWithDescriptor:descriptor];

settings.hiDPI = 1;
settings.modes = @[
    [[modeClass alloc] initWithWidth:2 * width height:2 * height refreshRate:60],
    [[modeClass alloc] initWithWidth:width height:height refreshRate:60],
];
[display applySettings:settings];
```

The physical size is made up, but it should be believable. I used 220 pixels per inch, about what a MacBook has.

The list of modes caught me out. My experiment had both of them and worked. When I tidied it up for the real thing, I took out the 1440 × 900 one, because it looked redundant: I wanted the 2880 × 1800 pixels. The next run failed. macOS only offers "1440 × 900 points at 2×" if the display has both modes. With the larger one alone, you get a big 1× display. The line now has a comment.

## Making it the main one

Views use the *main* display, and a new one isn't that. There's no "set main display" call, either. The main display is simply the one whose corner is at the origin of the desktop.

So the tool finds the 2× mode, puts the virtual display at (0, 0) and moves the real one to its right:

```objectivec
CGBeginDisplayConfiguration(&config);
CGConfigureDisplayWithDisplayMode(config, virtual, mode, NULL);
CGConfigureDisplayOrigin(config, virtual, 0, 0);
CGConfigureDisplayOrigin(config, other, width, 0);
CGCompleteDisplayConfiguration(config, kCGConfigureForSession);
```

This part is all public API.

The display lasts only as long as the process that made it. The tool therefore prints a line and then sits in its run loop. A script starts it in the background, waits until the main display reports 2×, and lets the workflow carry on. When the job ends, the process goes, and the display goes with it.

```
virtual display 2, 1440 × 900 points at 2×, is the main display
```

## 49 out of 53

The first run on the virtual display matched 49 of the 53 snapshots. The other four failed for two reasons that had nothing to do with scale.

**Scroll bars.** A Mac without a trackpad shows scroll bars all the time, and they take room from the content. A virtual Mac has no trackpad. The tests now draw every view with overlay scroll bars, whatever the Mac's setting.

**Rounding.** The virtual machine's GPU rounds a few colours differently. Between 50 and 110 pixels in a picture were out by one level in 255. No one could see that, but a byte-for-byte comparison can. A snapshot now matches if every channel of every pixel is within one level. I kept it that tight on purpose: a tolerance such as "99% of pixels" could hide a missing icon.

After that, all 53 passed on GitHub. They now run on every pull request. Making the display takes about 20 seconds, and the tests take about a minute.

## Should you do this?

It's private API, so it could break with any macOS update. I'm comfortable with that here because of where it lives. It's one file that's only used in CI, and it's never part of Brim. If it stops working, the job fails and tells me.

Don't run it on your own Mac without thinking, though. It does what it says, and your main display becomes one that you can't see.

Before you try it, check whether you need it. If your views are drawn in a window, or your pictures don't depend on the Mac's scale, you may not.

What I'd take from it, even if you never need a virtual display, is to look at what your CI skips. Mine was green while 53 tests did nothing. Now, when a check can't run, it puts a notice on the run that says so and why.

The whole thing is about 120 lines: [`virtual-display.m`](https://github.com/nodediggity/brim/blob/main/scripts/virtual-display.m) and [the script that starts it](https://github.com/nodediggity/brim/blob/main/scripts/virtual-display.sh).
