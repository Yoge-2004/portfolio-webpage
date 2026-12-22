<p align="center">
  <a href="https://yoge-2004.github.io/portfolio-webpage/"><img src="assets/readme/banner.svg" width="100%" alt="Yogeshwaran Muthuraman, a portfolio in nine 3D worlds"></a>
</p>

<p align="center">
  <a href="https://yoge-2004.github.io/portfolio-webpage/"><b>Open the live site</b></a><br>
  <a href="https://yoge-2004.github.io/portfolio-webpage/">https://yoge-2004.github.io/portfolio-webpage/</a>
</p>

<img src="assets/readme/terminal.svg" width="100%" alt="Software Engineer at LTM, ICISD’26 researcher">

An interactive 3D portfolio that walks through my work in nine worlds. Built with HTML, CSS, vanilla JavaScript, Three.js and GSAP, with no build step.

<a href="https://yoge-2004.github.io/portfolio-webpage/"><img src="assets/og-preview.jpg" width="100%" alt="Studio desk with a lamp, keyboard and curved display"></a>

<img src="assets/readme/divider.svg" width="100%" alt="">

## The nine worlds

<img src="assets/readme/worlds.svg" width="100%" alt="1. Studio desk: Lamp, coffee, live terminal; 2. LTM: Services and pipelines; 3. Sutherland: Amazon Retail Support; 4. Robowaves: Java internship; 5. B.E. CSE: Panimalar Engineering College; 6. JobGuard: Explainable fraud AI; 7. ExpenseTracker: Receipt OCR, web and mobile; 8. Vault and Library: Passkeys, multi-branch; 9. Museum: Verified credentials">

<img src="assets/readme/divider.svg" width="100%" alt="">

## Featured projects

<img src="assets/readme/projects.svg" width="100%" alt="JobGuard, ExpenseTracker PRO, Digital Diary and Library OS">

## Journey

<img src="assets/readme/journey.svg" width="100%" alt="Panimalar, then Robowaves, Sutherland and LTM">

## Tech stack

<img src="assets/readme/stack.svg" width="100%" alt="Java, Spring Boot, Python, FastAPI, PyTorch, PostgreSQL, JavaScript, Three.js, GSAP, WebGL, React Native, JavaFX">

<img src="assets/readme/divider.svg" width="100%" alt="">

## Run it locally

```bash
git clone https://github.com/Yoge-2004/portfolio-webpage.git
cd portfolio-webpage
python3 -m http.server 8000   # then open http://localhost:8000
```

ES modules don’t load from `file://`, so serve the folder over HTTP.

<details>
<summary><b>How it fits together</b></summary>

```mermaid
flowchart LR
  H[index.html] --> A[js/app.js]
  A --> D[data.js<br>content]
  A --> W[worlds3d.js<br>3D worlds]
  A --> M[motion.js<br>animation]
  A --> B[workbench.js<br>workbench]
  A --> S[audio.js<br>sound]
```

</details>

<details>
<summary><b>Project layout</b></summary>

```text
assets/   images, audio narration, videos, certificates
css/      stylesheets
js/       application modules
vendor/   Three.js and GSAP, served locally
sw.js     offline support
```

</details>

## License

Copyright © 2026 Yogeshwaran Muthuraman. All rights reserved. No part of this project may be copied, modified or redistributed without written permission; see [LICENSE](LICENSE). Bundled libraries in `vendor/` keep their own licenses.

## Contact

- Live site: <https://yoge-2004.github.io/portfolio-webpage/>
- GitHub: [Yoge-2004](https://github.com/Yoge-2004)
- Email: <yogeshwaranmuthuraman56@gmail.com>
- License: [All rights reserved](LICENSE)
