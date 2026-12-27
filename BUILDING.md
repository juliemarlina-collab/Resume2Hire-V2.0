# How to build Resume2Hire
The root `index.html` is the finished page that GitHub Pages shows. It points to files in `assets/`.

1. `npm ci`
2. Copy `index.source.html` over `index.html`
3. `npx vite build --base=/Resume2Hire-V2.0/ --outDir dist`
4. Upload `dist/index.html` and the new files in `dist/assets/`, together with every source file that changed.

Always upload the source files with the finished files, so that the next change starts from the live version.
