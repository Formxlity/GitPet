# GitPet

Raise a pixel dragon with public GitHub activity. [Play in a browser](https://formxlity.github.io/GitPet/) · [中文](README.md)

[![GitPet demo card](docs/gitpet.svg)](https://formxlity.github.io/GitPet/)

The game interface is in Simplified Chinese. Tap **模拟提交** in the demo to level up, **摸摸** to pet the dragon, **喂食** to feed it, and **换装** to change hats. Enter a personal GitHub username and tap **同步** to load public stats. Refresh manually with **刷新数据**.

Each commit earns 10 XP and one coin. Each star earns five coins. Rewards are calculated from the highest totals seen in this browser. Level up every five commits. Unlock wings at five commits and the final form at 20 commits with a three-day streak. Tap the dragon to wake it.

**生成宠物卡片** creates a static SVG. Save it beside your README, then paste the generated Markdown. The visit link shares a username, pet name, outfit and time of day. Visitors cannot change your save.

No account sign-in, private repository access or write permissions. The browser queries GitHub directly on sync or a friend visit. Commit totals come from indexed default branches. Streaks use the latest 100 commits and local dates. Star totals exclude forks among the 100 most recently updated public repositories owned by the user. The figures can differ from GitHub's contribution graph. Saves are local to the browser.

Serve the repository as static files. Run `node --test` with Node 18+ to test the game logic. No build tools or packages required.
