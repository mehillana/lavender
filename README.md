<div align="center">

# lavender.

### the private calendar that listens, plans, remembers, and occasionally judges your schedule (lovingly).

![Version](https://img.shields.io/badge/version-v19%20Yakisoba-ff6f9c?style=for-the-badge)
![License](https://img.shields.io/badge/license-GPLv3-e57ba8?style=for-the-badge)
![Price](https://img.shields.io/badge/price-%240%20forever-3fb3a6?style=for-the-badge)
![Tracking](https://img.shields.io/badge/tracking-none%20%F0%9F%AB%A1-f2a05a?style=for-the-badge)
![Accounts](https://img.shields.io/badge/accounts-nope-6b9bf2?style=for-the-badge)

![Made in](https://img.shields.io/badge/made%20in-Sant%20Cugat%20del%20Vall%C3%A8s-6dbb72?style=flat-square)
![Runs in](https://img.shields.io/badge/runs%20in-your%20browser-8b6bf0?style=flat-square)
![Servers](https://img.shields.io/badge/servers-0-e57ba8?style=flat-square)
![Ads](https://img.shields.io/badge/ads-0-3fb3a6?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-offline-friendly-f2a05a?style=flat-square)
![Languages](https://img.shields.io/badge/languages-7-6b9bf2?style=flat-square)
![Vibes](https://img.shields.io/badge/vibes-immaculate-6dbb72?style=flat-square)

**Open source. Free forever. Yours.**

</div>

---

## 🍜 TL;DR: noodles, but for your time

Lavender is a **private, local-first calendar and daily planning workspace** that lives in your browser.

No account. No cloud. No ads. No tracking. No popup asking for your consent to do the one thing you expressly did not consent to.

Type:

```text
Dinner with Marta Friday 8pm
```

Lavender makes it an event. It does not ask you to fill six tiny boxes like you're applying for a loan.

Your calendar, diary, habits and focus blocks stay in your browser. Lavender has nowhere to send them. It has, in fact, no server, so please stop offering it one.

---

## 📚 Table of contents

- [🚀 Quick start](#-quick-start)
- [✨ What can it do?](#-what-can-it-do)
- [🥭 Mangosoft](#-mangosoft)
- [🍜 yakisoba-1](#-yakisoba-1)
- [📅 Calendar views and planning](#-calendar-views-and-planning)
- [🌍 World Days, seasons and moon phases](#-world-days-seasons-and-moon-phases)
- [📔 Diary, mood and habits](#-diary-mood-and-habits)
- [⏱️ Focus, Insights and Countdown](#️-focus-insights-and-countdown)
- [🎮 Quests](#-quests)
- [🎨 Themes and typography](#-themes-and-typography)
- [🌐 Languages](#-languages)
- [⌨️ Keyboard shortcuts](#️-keyboard-shortcuts)
- [📦 Import and export](#-import-and-export)
- [🔒 Privacy](#-privacy)
- [🆚 Lavender vs. the big ones](#-lavender-vs-the-big-ones)
- [🤝 Contributing](#-contributing)
- [⚖️ License and legal](#️-license-and-legal)
- [💜 Credits](#-credits)

---

## 🚀 Quick start

Zero installers. Zero cloud setup. Zero Docker whales pretending a YAML file is a personality.

1. Open `index.html` in a modern browser.
2. Use the **Smart bar**: `Dentist tomorrow at 10:30`.
3. Watch it become a real event.
4. Optional: install Lavender as a PWA and use it offline.

For the full ceremony:

```text
you      > Move dinner with Marta to Friday at 9pm, add her birthday,
           log mood happy, and find a focus block on Thursday.

lavender > ✓ Dinner moved to Friday 21:00
           ✓ Marta's birthday added
           ✓ Diary mood set to happy
           ✓ Three focus slots suggested

you      > (leans back in chair like a movie villain)
```

You can also host it as a static site. Any web server, a Raspberry Pi, a USB stick, or the server in your cousin's garage: Lavender is not picky. It is a static app.

---

## ✨ What can it do?

| Thing | What you get |
|---|---|
| **Natural-language scheduling** | Dates, times, ranges, people and event types understood from everyday sentences. |
| **Four kinds of time** | Events, celebrations, tasks and "other" for ideas and reminders that refuse categorization. |
| **Notes inside events** | Text, headings and checklists attached to the event instead of trapped in a separate app. |
| **Multiple calendars** | One per person or context, with individual colours and on/off visibility. |
| **Custom event colours** | Every meeting deserves an emotional support gradient. |
| **Starred items** | Hide the noise and leave only the things that matter. |
| **12/24-hour time** | Pick your clock and stop arguing on behalf of 17th-century conventions. |
| **Reminders and repeats** | Daily, weekly, monthly or yearly, with reminders from the start through to hours before. |
| **Undo and redo** | `Ctrl+Z` and `Ctrl+Y`. Your mistakes are now reversible plot twists. |
| **Right-click actions** | Star, duplicate, move to tomorrow, mark done or delete. |
| **Search** | Finds events and notes quickly. |
| **Google Calendar hand-off** | Add an event through a direct Google Calendar link. |
| **ICS and JSON** | Import/export calendars and make a full backup. |
| **PWA** | Installable and usable without a network. |

---

## 🥭 Mangosoft

Mangosoft is not a chat full of ellipses while a datacentre goes `vroom`.

It is a **bar of selectors**: choose the action, preview exactly what will happen, then apply it live.

### Create

- Event, celebration, task or other.
- Today, tomorrow, next Monday or a chosen date.
- One day or a multi-day plan.
- Start time and duration.
- Repeat rules.
- Person/calendar.
- Colour.
- Live overlap warnings.

### Change

Filter by type, date range or name, inspect the matching items, and then:

- move them,
- change their type,
- duplicate them,
- assign a person,
- recolour them,
- change time or duration,
- star them,
- mark them done,
- or delete them.

Bulk changes finally work the way bulk changes should: together, on purpose, and with Undo nearby.

### Ask

- Summaries for today or the week.
- Free slots.
- Conflict checks.
- Three alternative slots for collisions.
- Birthday and calendar lookups.
- Natural-language changes.
- Long-term memory across your own local history.
- Focus-block suggestions for gaps in your schedule.

Saved bars turn a useful setup into a reusable preset. `Ctrl+K` opens Mangosoft from anywhere in the app.

---

## 🍜 yakisoba-1

The current engine is **yakisoba-1**: one local engine behind create, change, ask, bulk operations, summaries, conflict resolution, focus suggestions and local history.

It runs in the browser. It does not phone a model, unless you count the 100% fictional model in which a calendar engine can be worried about.

It also understands:

- English
- Catalan
- French
- Aranese
- Chinese
- Portuguese
- Japanese

Noodle naming lore: **chaufa** took us through the early eras; **yakisoba** is the current universe, and v19 is the one currently sitting on the calendar and looking suspiciously organised.

---

## 📅 Calendar views and planning

- Day, Week, Month, Year and Agenda views.
- Next 60 days in Agenda.
- Week numbers.
- A go-to-date picker.
- Today strip.
- Week grid with calm navigation.
- Multi-day tasks with a definite finish line.
- Per-person calendars, each with its own colour.
- Starred, event, celebration, task and other filters.
- Holidays and seasons.
- Print/PDF support.

Example: "Launch plan Monday to Friday" becomes a five-day task instead of a Monday promise that mysteriously haunts every subsequent week.

---

## 🌍 World Days, seasons and moon phases

Lavender includes:

- International World Days.
- Equinoxes and solstices.
- Easter and festive dates.
- Moon phases.
- A live **This month in Lavender** section with observances and monthly ideas.

Everything can be toggled in Settings, so you can show the universe when useful and hide it when Mercury is already enough.

---

## 📔 Diary, mood and habits

Lavender keeps a private diary with:

- Date-by-date entries.
- Mood colours.
- Free text.
- Sleep, water and energy tracking.
- Searchable diary history.
- Weekly and monthly summaries.
- Habit checklists.
- Quick time blocks.
- Mood trends and heatmaps.

Habits open your day at a glance: events, mood, water, habits and quick blocks. Tick one consistently and briefly become the sort of person who owns a drawer with labels.

Diary entries and habit state stay on the same device and in the same local backup.

---

## ⏱️ Focus, Insights and Countdown

### Focus

- Pomodoro timer.
- Breaks.
- Calm background noise.
- Finished sessions saved as focus blocks on the calendar.

### Insights

- Weekly totals.
- Events per weekday.
- 12-week heatmap.
- A calendar-shaped way to learn that Thursday has developed opinions.

### Countdown

- Days left for celebrations, tasks and starred items.
- Useful suspense, but in tasteful PDF-compatible packaging.

---

## 🎮 Quests

Lavender has two kinds of quests:

- **Milestone quests** teach the app and grow your level:
  Seedling → Sprout → Bud → Bloom → Full bloom.
- **Monthly quests** and monthly suggestions adapt to the current month and can add ideas to the calendar in one click.

Planning becomes slightly more satisfying when it occasionally gives you XP. Lavender does not ask you to defeat the final boss of taxes.

---

## 🎨 Themes and typography

Available themes include:

- Lavender
- Dawn
- Ocean
- Mist
- Night
- Maple
- Harvest
- Embers
- Frost
- Pine
- Rain
- Sakura
- Meadow
- Citrus
- Lagoon
- Dusk
- Snowfall
- Yakisoba
- Ginger
- Custom

**Yakisoba** is the refined dark theme: ink violet, peach and pink glow. **Ginger** is the light companion for people who prefer their calendar not to resemble a goth's filing cabinet.

Typography:

| Name | Font |
|---|---|
| Lavender Simple Google | Google Sans |
| Lavender Github Cubed | Mona Sans |

You can also build a custom theme from two colours and a dark/light setting.

---

## 🌐 Languages

Lavender currently includes interface translations for:

| Language |
|---|
| English |
| Català |
| Français |
| Aranés |
| 中文 |
| Português |
| 日本語 |

That is seven languages and precisely no excuse for the calendar to remain mysterious.

---

## ⌨️ Keyboard shortcuts

| Key | Does |
|---|---|
| `D` | Day view |
| `W` | Week view |
| `M` | Month view |
| `Y` | Year view |
| `T` | Go to today |
| `C` | Create |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+K` | Open Mangosoft |

---

## 📦 Import and export

- `.ics` import and export for Google Calendar, Apple Calendar and other calendar applications.
- `.json` full backup and restore.
- `.txt` diary export.
- `.ics` direct import.
- Full data backup from Settings.
- Print/PDF support.
- Google Calendar event links.

Browsers can be dramatic about clearing storage. Download a JSON backup now and then, especially before deleting browser data, changing devices or issuing a formal apology to 2019.

---

## 🔒 Privacy

- ✅ No account.
- ✅ No central server receiving your calendar.
- ✅ No analytics or trackers.
- ✅ No ads.
- ✅ No cloud AI.
- ✅ All calendar, diary and habit data stays in browser storage.
- ✅ Full `.json` backups controlled by you.
- ✅ Open source and auditable.

The app loads fonts from Google Fonts. If you prefer a fully offline/fully self-hosted typography situation, replace or self-host the fonts. Lavender itself does not need an account or a server.

---

## 🆚 Lavender vs. the big ones

| | Lavender | Google Calendar | Apple Calendar |
|---|:---:|:---:|:---:|
| Plain-language scheduling | ✅ | ➖ | ➖ |
| Works with no account | ✅ | ❌ | ❌ |
| Your data stays on your device | ✅ | ❌ | ➖ |
| Notes and checklists inside events | ✅ | ➖ | ➖ |
| Diary, habits and focus timer | ✅ | ❌ | ❌ |
| Local bulk changes | ✅ | ➖ | ➖ |
| `.ics` import/export | ✅ | ✅ | ✅ |
| Free forever, no ads | ✅ | ➖ | ➖ |

Google and Apple are excellent for team sharing and ecosystem sync. Lavender is deliberately a private, browser-local alternative: less orbiting datacentres, more calendar on your own machine.

---

## 🔄 Current version

**Lavender v19 Yakisoba** is the current release represented by this repository.

It brings the current Yakisoba presentation together with the Mangosoft selector bar, yakisoba-1, World Days, monthly quests, seven languages, diary and habits, focus tools, PWA support and local `.ics` / `.json` workflows.

---

## 🤝 Contributing

Lavender welcomes forks and careful improvements.

- Keep the **privacy-first** spirit: no trackers, no accounts, no surprise servers.
- Keep new features genuinely local unless a contribution is explicitly designed otherwise.
- Preserve the GPLv3 license.
- If you fork the project, please pick your own name. Lavender, Mangosoft, Mango One and the chaufa/yakisoba engine names belong to the original project.
- Be kind. It is a calendar, not a competitive sport.

---

## ⚖️ License and legal

Lavender is licensed under the **GNU General Public License v3.0**.

Google Calendar and Apple Calendar are trademarks of their respective owners. Lavender mentions them only for interoperability and comparison.

---

## 💜 Credits

Envisioned, designed and developed with unreasonable amounts of joy by **Etienne González Zárate (eichi)** in **Sant Cugat del Vallès, Catalonia** 🇪🇸.

<div align="center">

**Made happily. Free of charge. Forever.**

*lavender.* 🪻 *Open your week. Set it on the bar.*

</div>
