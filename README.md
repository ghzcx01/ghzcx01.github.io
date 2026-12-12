# Chenxi Zhao

A static personal site. Open index.html in any modern browser. No build step or third-party services are required.

## GitHub Pages

Use the repository ghzcx01/ghzcx01.github.io. If a homepage already exists, review changes on a branch before replacing its files. Keep any existing CNAME and project directories. Put the contents of this archive at the repository root, with index.html at the top level. In Settings > Pages select Deploy from a branch, main, /(root), then save. Check the Pages deployment before sharing https://ghzcx01.github.io/.

## Editing

- index.html contains the bio, profile links, education and a no-JavaScript publication fallback.
- main.js contains paper entries, filtering, citations, and controls. When adding a paper, update the fallback in index.html as well.
- The pipeline thumbnails open an enlarged diagram. Select Zoom in to scroll the details. Escape closes the viewer.
- SMVRT+ uses Figure 1 from the LaTeX source. SMVRT uses the architecture SVG from the CVPR source with a responsive viewBox. GBG-SLAM uses the original tracking and mapping JPG. PanoSplat uses slide 4 of the MIG talk. PVT and Point Voxel Bi-directional Fusion use Figure 2 from pages 4 and 5 of their respective PDFs.
- The pipeline entries in main.js and the static fallback in index.html use relative asset paths. Keep both in sync when updating a figure.
- terrain.js contains the interactive landscape and basketball. style.css controls appearance.
- Chenxi-Zhao-CV.pdf is a condensed public CV. Avoid replacing it with a document that contains private information.
