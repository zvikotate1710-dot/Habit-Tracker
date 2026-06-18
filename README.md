# HabitFlow — Daily Habit Tracker

## Project Layout

```
habitflow/
├── index.html   ← App structure & markup
├── style.css    ← All visual styling & theme
├── app.js       ← All logic, state & interactions
└── README.md    ← This file
```

## How It Works

### Adding Habits
- Type a habit into the input bar and press **Enter** or click **+**
- Habits are stored in `localStorage` — they persist on page refresh

### Completing Habits
- Click the checkbox next to any habit to mark it done
- The progress ring, percentage, and stats update instantly

### Progress Assessment
| Completion | Badge         |
|------------|---------------|
| 0%         | NOT STARTED   |
| 1–24%      | JUST BEGUN    |
| 25–49%     | BUILDING      |
| 50–74%     | HALFWAY       |
| 75–99%     | ALMOST THERE  |
| 100%       | ✦ PERFECT DAY |

### Other Features
- **Filter tabs** — view All / Pending / Completed habits
- **Week Streak** — dots light up on days you hit 100%
- **Clear completed** — remove finished tasks
- **Motivational quotes** — rotate as you complete tasks
- **Fully responsive** — works on mobile and desktop

## Running Locally
Just open `index.html` in any modern browser. No build step, no dependencies.
