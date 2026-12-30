# MatteMagik ✨ – Unified Kids Math Adventure & Parent Analytics

A 100% offline-capable, bilingual (**Svenska 🇸🇪 & English 🇬🇧**) Progressive Web App (PWA) combining **Triumf 1A (15 skills)**, **Lgr22 Grade 1 Math**, and **Part-Part-Whole Number Bubbles** into one randomized, tablet-friendly adventure.

## ✨ Key Features

- **12 Randomized Math Worlds × 3 Difficulty Levels (`⭐ Easy`, `🌟 Medium`, `🚀 Challenge`)**:
  1. 🦊 Counting & Number Line (tap-to-count, missing star, neighbors, animal legs)
  2. 🫧 Number Bubbles (Part-Part-Whole in 2 or 3 bubbles with visual helper counters)
  3. 🦄 Compare, Order & Ordinals (`=`, `≠`, `<`, `>`, tap-to-sort numbers, 1st–5th)
  4. 🤝 Ten-Friends & Fact Families (10-frames, bonds to 10 & 20, `+/-` families)
  5. 🦜 Addition, Subtraction & Stories (bridging through 10 & everyday stories)
  6. ⚖️ Balance Scale & Equal Sign (interactive tilting scale for `4 + 3 = ? + 5`)
  7. 🍒 Odd, Even, Doubles & Halves (pair-up cherries, mirror doubles, fair sharing)
  8. 🦉 Clock & Time (whole, half, quarter & Roman numerals — properly localized for Swedish *"halv 8"* = `7:30` and English *"half past 7"* = `7:30`)
  9. 👑 Coins, Shopping & Change (interactive coin-tapper wallet, totals & change)
  10. 🦚 Shapes, Patterns & Mirror Symmetry (interactive 6-column mirror grid painting)
  11. 🦒 Measuring with a Ruler (`0 cm` start and shifted-start cm measurement)
  12. ⛄ Position & Spatial Words (on, under, beside, above, in front, behind, between, left/right)
- **Addictive Kid-Friendly Loop**:
  - 4 Switchable Themes (`🦄 Unicorn`, `🚀 Space`, `🐬 Ocean`, `🦁 Safari`)
  - Combo Streak counter (`🔥`) with escalating musical chimes & bonus stars
  - XP Rank progression, 3 Daily Quests, and 20 collectible Stickers & Trophies (`👑`)
  - Dynamic step-by-step **"💡 Visa knep! / Show Trick!"** visual hints tailored to every randomized question
  - Interactive **Math Toolbox (`🧰`)**: Live Ten-Frame, Interactive Balance Scale Sandbox, Analog Clock Lab, and Odd/Even Explorer
  - Bilingual read-aloud voice (`🔊`) + offline Web Audio sound effects
- **Android Tablet Portrait & Landscape Ready**:
  - **Landscape view**: Split two-column stage (Visual Arena on the left, large touch buttons & hints on the right — zero vertical scrolling!)
  - **Portrait view**: Clean vertical stack with oversized touch targets
- **Parent Analytics Dashboard (`📊 Förälder / Parents`)**:
  - Tracks total solved, 1st-try accuracy %, average response time, hint usage, streaks, and 7-day activity
  - Auto-identifies **🌟 Strengths** and **🎯 Areas for Improvement** with concrete home-coaching tips
  - One-tap **`🎯 Practice Weak Areas Now`** adaptive smart mode
  - **Diagnostic Mistake Log** (exact missed questions, child's answer vs. correct answer) + **Session History** with child self-reflection (`🤔 / 😊 / 🤩`)
  - **CSV & JSON export**, plus a multiplication **Parent Gate** before resetting stats

---

## 🚀 Step 1: Host Free on GitHub Pages (2 Minutes)

1. Create a new repository on [github.com](https://github.com/new) (e.g., `kids-math-adventure`, set to **Public** for free GitHub Pages).
2. Upload the contents of this `KidsMath` folder (`index.html`, `manifest.webmanifest`, `sw.js`, `css/`, `js/`, `icons/`):
   ```powershell
   cd C:\Data\App_Web\KidsMath
   git init
   git add index.html manifest.webmanifest sw.js README.md css js icons
   git commit -m "Initial release of MatteMagik PWA"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/kids-math-adventure.git
   git push -u origin main
   ```
   *(Or simply drag-and-drop `index.html`, `manifest.webmanifest`, `sw.js`, `css`, `js`, and `icons` into GitHub's web uploader!)*
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment → Branch**, select **`main`** and **`/ (root)`**, then click **Save**.
5. Within ~60 seconds, your app will be live at:
   `https://<YOUR-USERNAME>.github.io/kids-math-adventure/`

---

## 📱 Step 2: Install on an Android Tablet (Portrait & Landscape, Offline)

Once hosted on GitHub Pages:

1. Open **Google Chrome** on your Android tablet and visit your GitHub Pages URL.
2. Tap the **📲 Installera App / Install App** button in the top bar of MatteMagik (or tap Chrome's `⋮` menu → **Add to Home screen / Install app**).
3. MatteMagik now appears on the tablet's home screen with its own icon, launches **full-screen without browser bars**, rotates smoothly between **Portrait and Landscape**, and works **100% offline** even with Wi-Fi turned off!

---

## 📦 Step 3 (Optional): Create a Native Android `.apk` File in 2 Clicks

If you ever want an installable `.apk` file (or Google Play package) with zero coding:

1. Go to [https://www.pwabuilder.com](https://www.pwabuilder.com).
2. Paste your GitHub Pages URL (`https://<YOUR-USERNAME>.github.io/kids-math-adventure/`) and click **Start**.
3. Click **Package for stores → Android → Download Package**.
4. PWABuilder immediately gives you a signed `.apk` you can copy to any Android tablet and install directly!
