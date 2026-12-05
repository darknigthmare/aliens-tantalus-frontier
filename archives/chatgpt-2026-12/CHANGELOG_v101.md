# Aliens 1986 DLC v101 — Audio/VFX & Presentation Gold

## New
- 64 presentation cues synchronized with the 64 v94 set-pieces.
- 16 optional chapter ambience slots.
- 9 reusable set-piece stingers: quiet, scan, dread, storm, pressure, panic, resolve, royal, finale.
- 8 optional event SFX slots for loader, airlock, Queen, glass, metal, hive burn, room station and sentry contact.
- Dedicated v101 visual presentation overlay: vignette, flash, grain and motion streaks with reduced-motion suppression.
- Optional audio router probes MP3/WAV/OGG/M4A/WebM before using a safe synthesized fallback.
- `.missing.txt` witness files can remain in the project; they never block or override real media.

## Integration
- Chapter ambience starts without replacing the core mission soundtrack.
- Stage changes route their own presentation stinger only on first visit.
- Room actions v96, local damage v99, Power Loader impacts and the airlock cycle route contextual cues.
- Resume state persists stage cues so a load does not replay already-heard stingers.

## Safety / gameplay invariants
- No additional objective or mastery target.
- No enemy spawn, health, damage, timer, topology, door or hazard mutation.
- Missing media is never fatal.
- Reduced Motion suppresses presentation camera impulse and reduces full-screen flashes.
- No film audio or copyrighted music is included.
