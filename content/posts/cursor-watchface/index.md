+++
title = "cursor_"
date = 2026-12-30
description = "A console-style watchface for the Pebble Time 2: every minute a cursor eats the old time and types the new one."

[extra]
theme = "bench"
project = "small-builds"
backdrop = "watch"
backdrop_label = "A watch drawn in glowing characters, swinging gently; on its screen your own time, and every minute a cursor erases it and types the new one"
+++

I like smartwatches, I really do. The original Pebble was my first - I still have it in one of the boxes with my old stuff.. somewhere.

I think the first thing that is very logical to do is to try and figure out how to show all the information the smartwatch can potentially give you so that it's accessible at a glance at all times. And the second logical thing is to boil it down to what you actually need on your wrist at all times. I conclude that I mostly need just time 🤭 The rest is.. on a "don't call us, we'll call you" basis.

Also, watchfaces are there in the noble list of things I believe every person needs to design themselves, along with a TODO list, a note app, a time tracker, and a budgeting app.

It's a watchface for the Pebble Time 2: green phosphor on black, the time big in JetBrains Mono, the date small underneath. Every minute a cursor wakes up at the end of the time, walks left eating each digit, and types the new time back in.

![The watchface on my wrist: 22:02 and wed 30 dec in red digits on the black screen of a Pebble Time 2](on-the-wrist.jpg)

<img src="rollover.gif" alt="The watchface in the emulator: 04:01 with a cursor after it; the cursor walks left erasing the digits one by one, then types 04:02 back in and disappears" width="400" height="456">

From the phone you can pick the colour of the digits and switch to a 12-hour clock.

## Don't call us, we'll call you

A red line appears at the bottom only when it has something to say: `bat 5%` when the battery is under ten percent, `no bt` when the watch has lost the phone, and both side by side when both are true. It types in and out with the same cursor.

<img src="no-bt.gif" alt="The watchface at 21:12; at the bottom a red cursor appears, types no bt, rests, then erases it again" width="400" height="456">

Until this week the percent sign never showed. The fonts are trimmed down to just the characters the face uses, and `%` wasn't on the list, so a low battery read "bat 5" and nothing more.

It's on the Pebble store: [cursor_](https://apps.repebble.com/96c87b8cbb2344eeae32b4e5).
