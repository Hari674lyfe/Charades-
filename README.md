# Charades

Simple party charades game — React only, no backend or database.

## How to play

1. Choose **Easy**, **Medium**, or **Hard** (how hard to act, not hard English).
2. Press **Start** when everyone is ready (timer does not start until then).
3. Act out the **one-word** clue on screen. Tap **Got it!** or **Skip**.
4. When 5 minutes is up, the word hides and you return home. Score is saved on this device.

Layout is responsive (Bootstrap-style breakpoints): phone, tablet, and laptop each get a fitting layout.

## Run locally

Double-click `run_charades.bat`, or:

```bash
cd charades
npm install
npm run dev
```

## Host on GitHub Pages

1. Create a new empty repo on GitHub named `charades` (no README).
2. In this folder, run:

```bash
git commit -m "Initial charades game"
git remote add origin https://github.com/YOUR_USERNAME/charades.git
git push -u origin main
```

3. On GitHub: **Settings → Pages → Build and deployment → Source** → choose **GitHub Actions**.
4. Wait for the **Deploy to GitHub Pages** Action to finish (Actions tab).
5. Open: `https://YOUR_USERNAME.github.io/charades/`

Scores still save only on each person's phone/computer (browser storage), not in GitHub.
