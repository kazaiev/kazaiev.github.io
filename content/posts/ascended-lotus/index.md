+++
title = "The Ascended Lotus"
date = 2026-12-30
description = "An incense holder that knows when a stick is burning: an IR beam across the well, and a glow under the petals that breathes until the ember passes."

[extra]
theme = "lotus"
project = "ascended-lotus"
backdrop = "lotus"
backdrop_label = "Half a dodecahedron drawn in glowing characters, its five petals open and a stick of incense standing in it, turning slowly while the light inside its petals breathes"
+++

I always wanted to have a more interactive incense burner, just a little bit of magic added to your meditation.

We designed a simple one based on a dodecahedron first - and I absolutely loved it. It was both very geometric, maybe even a dash brutalist, with the hex screw heads visible and strict geometry - and, at the same time, there was something gentle, flower-like in its build. I printed it out of translucent smoked PETG, and we decided it takes after a dragonfly wing a little, too.

![The first holder on a wooden table in late sun: five smoked translucent petals with the honeycomb infill showing through, a stick standing in the brass in the middle, and a cutting rooting in a glass jar behind it](riveted-side.jpg)

![The first holder from above: the pentagon well inside the five petals, the brass standoff in the centre and the screw heads around the inner ring](riveted-top.jpg)

![The first holder with a stick of lily incense in it, beside its box](riveted-lilly.jpg)

It's the lower half of a dodecahedron, cut along its zigzag equator. Five petals print flat and screw to a middle part with ten M3 screws into heat-set inserts, and a brass standoff in the floor of the well holds the stick.

The next iteration would require a bit of soldering and some firmware. The IR LED was used to detect the stick right above the holder. When the stick is there, the holder glows. When it burns down, the holder turns off. I am very pleased with the result!

![The Ascended Lotus lit: five translucent petals glowing amber from inside, their honeycomb infill showing through, and a stick of incense standing in the brass standoff in the middle of the pentagon well](lotus.jpg)

## How it knows

An IR LED and a photodiode face each other across the well, a few millimetres above the brass. While a stick stands in the beam, an LED noodle under the petals fades in and breathes. When the ember burns down past the beam, the light fades out on its own.

A XIAO ESP32-S3 in the base runs it, and the firmware is in Rust, on esp-hal.

![The Ascended Lotus taken apart: the middle part, with the LED noodle laid along its edge, and the base beside it, with the XIAO ESP32-S3 and the magnets that hold the two together](ascended-halves.jpg)

## Two things that went wrong

The photodiode went in backwards at first: the receiver read the same voltage whether the beam was clear or covered. A check with the meter found it before anything was resoldered.

The first firmware let its idea of a clear beam drift down while a stick blocked it, so the glow would have faded out about three minutes into a burn. Now it holds that reference for as long as the beam is blocked.

## The first burn

About half an hour of burning, sped up to under a minute:

<video controls playsinline preload="metadata" poster="poster.jpg" width="720" height="1280">
  <source src="ascended-lotus.mp4" type="video/mp4">
  This video doesn't play here. <a href="ascended-lotus.mp4">Download it</a> (MP4, 9 MB, 57 seconds).
</video>

The STLs, the wiring and the Rust firmware are on GitHub: [kazaiev/ascended-lotus](https://github.com/kazaiev/ascended-lotus).
