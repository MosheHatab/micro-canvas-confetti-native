# micro-canvas-confetti-native

## 1.1.0

### Minor Changes

- bb345fe: Fixes and performance:

  - Piece lifetimes (`ticks`, `duration`) now follow elapsed time, so bursts last as long on 90/120 Hz screens as on 60 Hz (they were cut short before).
  - `confettiSequence(...).cancel()` now settles `promise`, so awaiting a cancelled sequence no longer hangs.
  - **Behavior change:** the `reset` on a burst's handle now stops only that burst. The exported `reset()` still clears everything.
  - Mounting a second `<ParticleHost>` logs a dev warning and draws nothing; unmounting it no longer clears the first host's pieces.
  - Fewer per-frame allocations: frames are written into a reused object, dead pieces are hidden once, and pieces are memoized.

## 1.0.0

### Major Changes

- 7b4b266: Publish the major release of the micro-canvas-confetti-native module, with improved rendering and performance
