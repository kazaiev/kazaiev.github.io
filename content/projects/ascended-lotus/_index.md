+++
transparent = true
title = "Ascended Lotus"
description = "An incense holder that knows when a stick is burning."
template = "project.html"
weight = 3
sort_by = "date"

[extra]
theme = "lotus"
title_html = 'Ascended <span class="accent-2">Lotus</span>'
card = "img/ascended-lotus-card.png"
backdrop = "solid"
solid = "lotus"
hero_label = "Half a dodecahedron drawn in glowing characters, its five petals open and a stick of incense standing in it, turning slowly while the light inside its petals breathes"
+++

The lower half of a dodecahedron, cut along its zigzag equator, with five petals screwed to a middle part and a brass standoff that holds the stick. An IR beam crosses the well: while a stick blocks it, an LED noodle under the petals glows and breathes, and when the ember burns down past the beam, the light fades out. A XIAO ESP32-S3 runs it, in Rust.

The STLs, the wiring and the Rust firmware are on GitHub: [kazaiev/ascended-lotus](https://github.com/kazaiev/ascended-lotus).
