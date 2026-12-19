/* Honest race-level DNF / FL from source files only. 23 Nov 2026 */
window.LLL_F1_RACE_STATUS = {
  "asOf": "2026-12-01",
  "note": "Race-level DNF and fastest-lap only where source race files exist. Career FL counts come from f1-drivers.js (fl field). No invented season aggregates or football card stats.",
  "races": [
    {
      "race": "2026 United States Grand Prix",
      "date": "2026-10-25",
      "circuit": "Circuit of the Americas",
      "source": "https://www.formula1.com/en/results/2026/races/1297/united-states/race-result",
      "finishers": 19,
      "dnf": [
        {
          "driver": "Valtteri Bottas",
          "team": "Cadillac",
          "laps": 48
        },
        {
          "driver": "Franco Colapinto",
          "team": "Alpine",
          "laps": 35
        },
        {
          "driver": "Oliver Bearman",
          "team": "Haas F1 Team",
          "laps": 24
        }
      ],
      "fastestLap": "Charles Leclerc",
      "pole": "Kimi Antonelli"
    },
    {
      "race": "2026 Las Vegas Grand Prix",
      "date": "2026-11-21",
      "circuit": "Las Vegas Strip Circuit",
      "source": "https://www.formula1.com/en/results/2026/races",
      "finishers": 18,
      "dnf": [
        {"driver": "Fernando Alonso", "team": "Aston Martin", "laps": 49},
        {"driver": "Arvid Lindblad", "team": "Racing Bulls", "laps": 19},
        {"driver": "Sergio Pérez", "team": "Cadillac", "laps": 17}
      ],
      "dns": [{"driver": "Alexander Albon", "team": "Williams"}],
      "fastestLap": "Liam Lawson (single source, not added to career fl counts)",
      "pole": "Max Verstappen",
      "penalties": "10-second race penalties: Lewis Hamilton, Charles Leclerc. Grid penalties: Bearman 35, Sainz/Stroll/Piastri 10, Antonelli 5 places."
    },
    {
      "race": "2026 Qatar Grand Prix",
      "date": "2026-11-29",
      "circuit": "Lusail International Circuit",
      "source": "https://www.formula1.com/en/results/2026/races/1301/qatar/race-result",
      "finishers": 19,
      "dnf": [
        {"driver": "Fernando Alonso", "team": "Aston Martin", "laps": 34},
        {"driver": "Lance Stroll", "team": "Aston Martin", "laps": 25},
        {"driver": "Arvid Lindblad", "team": "Racing Bulls", "laps": 12}
      ],
      "fastestLap": "Kimi Antonelli",
      "fastestLapSource": "formula1.com fastest laps: 1:25.407 on lap 37, read 19 December 2026",
      "pole": "George Russell"
    }
  ],
  "careerFastestLapsNote": "Per-driver career fastest-lap counts are in f1-drivers.js as field fl (861 drivers indexed)."
};
