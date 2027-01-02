# 3D heart

An interactive heart that shows a healthy heart and eight common types of CHD.
It runs on `three`, which was already in the project. No package was added.

## Where things are

| File | What it does |
| --- | --- |
| `data/conditions.ts` | Every name, text, source link, camera view and label. Edit text here. |
| `components/heart-canvas.tsx` | The heart itself. Loads the 3D code only when it is near the screen. |
| `components/heart-atlas.tsx` | The full page: list, Outside / Inside / Blood flow, Compare with healthy. |
| `components/heart-credits.tsx` | The credit line. It must stay on every page that shows the heart. |
| `components/learning-note.tsx` | The "For learning only" line. It must stay next to the heart. |
| `three/*` | The engine: loading, materials, blood cells, camera. |
| `public/heart/<id>.glb`, `.json` | The heart from outside, used for Outside and Blood flow. |
| `public/heart/<id>-in.glb`, `.json` | The same heart opened from the front, used for Inside. |
| `public/heart/still/*.webp` | Still pictures, shown while loading and when 3D is not available. |

## Rules

- The AI answers CHD or Non-CHD only. Never open a heart from a patient's
  result, and never let the heart suggest where a patient's problem is.
- The hearts are illustrations built on adult anatomy. They are not patient
  data and not fetal hearts. A cardiologist has not checked them yet.

## Credit

Based on "3D Reference Organ for Heart, Female" v1.3 by Kristen Browne and
Heidi Schlehlein, HuBMAP Human Reference Atlas, made from the Visible Human
Dataset of the National Library of Medicine.
https://doi.org/10.48539/HBM449.SHRV.225
Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
Changes: cleaned and rebuilt as solid models, great vessels, coronary
arteries, valves and blood flow added, and eight defects modelled. The opened
hearts (`-in`) are new teaching models drawn for this project.
