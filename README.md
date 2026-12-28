# danyalmubashir.github.io

My portfolio is a street. Walk left for the day job, right for the games. The sun sets as you go.

**[Take the walk](https://danyalmubashir.github.io/)** or **[read it as a page](https://danyalmubashir.github.io/?plain)**

![Danyal and a black cat in a park at sunset](assets/shot-park.jpg)

Arrow keys or WASD to walk, `E` to look at something, or just hold the mouse (or a finger) where you want to go. The ball works. So does the chess board.

## How it's put together

- [three.js](https://threejs.org), no game engine and no downloaded models. `src/kit.js` is a small modelling kit and `src/world.js` builds everything from it.
- The time of day is a function of where you stand. `src/main.js` blends the sky, sun, fog, lights and window glow from your position.
- Every word lives in `build.mjs`, which writes `index.html`. That page works without JavaScript or WebGL, and the panels in the street read from the same text.

```
npm install
npm run build
python3 -m http.server
```

Set in [Gabarito](https://github.com/naipefoundry/gabarito) (SIL Open Font License).
