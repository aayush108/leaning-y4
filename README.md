# Striker Academy: Year 4 Learning Game ⚽

A football-themed learning game for UK Year 4 (ages 8–9). Kids score goals, collect
coins, badges and fun-fact cards, and unlock kits, mascots and stadiums while they
practise English, Maths, Geography and Science. Works offline as a PWA on tablets,
phones and laptops.

## What's inside

| Subject | Games |
| --- | --- |
| **English** | Free-Kick Grammar, Spelling Test Shootout, VAR Scouting Reports (reading), Press Box Chronicle (writing) |
| **Maths** | Maths Match Day (72 questions across 9 topics), Times Table Penalty Shootout (endless generated sums, best-time tracking) |
| **Geography** | World Cup Explorers map and quiz (43 questions) |
| **Science** | Five interactive labs: electricity, states of matter, sound, digestion and food chains, habitats (55+ questions) |
| **Everything** | Daily Cup: a mixed six-question match with a daily coin bonus |

## Making it feel like play

- **Who's playing?** Each child makes a profile (name and avatar). Progress is saved separately per player, and the game greets them by name.
- **Rewards:** coins, XP and levels, 23 badges, plus a locker with kits, mascots and stadiums to unlock.
- **Fun facts:** finishing a round unlocks a "Did you know?" card. 84 facts to collect, plus a Fun Fact of the Day.
- **Celebrations:** confetti, streak cheers, level-up messages and a round bonus.
- **Parent Corner** (PIN `1234` by default): per-skill progress for every subject, save/restore, sound settings.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check and production build
```

Questions live in `src/data/` (`mathsData.ts`, `extraScience.ts`, `extraHumanities.ts`, `funFacts.ts`, …).
Answer order is shuffled every time the app loads, so the right answer isn't always "A".

Pushing to `main` deploys to GitHub Pages (see `.github/workflows/deploy.yml`).
