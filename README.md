# danyalmubashir.github.io

My portfolio is a coin. Heads is the day job, tails is the games. One button tosses it.

**[Flip it](https://danyalmubashir.github.io/)** or **[read it as a page](https://danyalmubashir.github.io/?plain)**

![Tails: an arcade, a glass dome of small creatures, a workbench and a chess table, all standing on a coin](assets/shot-tails.jpg)

Click anything to open it. Drag to turn the coin, press `F` to flip it, and use the arrow keys if you'd like to walk about. The football works. So does the chess board.

## How it's put together

- [three.js](https://threejs.org), with no game engine and no downloaded models. `src/kit.js` is a small modelling kit, and `src/world.js` builds both sides of the coin from it.
- `src/ink.js` does the drawing. One pass lays down flat colour and hatches the shade onto each surface. A second finds the edges and inks over them with an unsteady pen.
- When nothing is moving, it's drawn twelve times a second.
- Every word lives in `build.mjs`, which writes `index.html`. That page works without JavaScript or WebGL, and the panels on the coin read from the same text.

```
npm install
npm run build
python3 -m http.server
```

Set in [Dela Gothic One](https://github.com/syakuzen/DelaGothic) and [Zilla Slab](https://github.com/mozilla/zilla-slab) (SIL Open Font License).
