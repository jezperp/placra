// TILLFÄLLIG DUMMY-DATA — används i stället för Supabase tills backend kopplas på.
// Rivs ut när usePlayers/useActivities/useCallups pratar med Supabase på riktigt.

const ADMIN_NAMES = ['Anna', 'Björn', 'Cecilia', 'David']

const FIRST_NAMES = [
  'Erik', 'Sara', 'Johan', 'Maria', 'Anders', 'Emma', 'Lars', 'Sofia',
  'Per', 'Linda', 'Karl', 'Ida', 'Oskar', 'Elin', 'Gustav', 'Hanna',
  'Fredrik', 'Julia', 'Niklas', 'Amanda', 'Tobias', 'Klara', 'Simon',
  'Wilma', 'Axel',
]

// Genererar deterministiska betyg (ingen Math.random) för reproducerbarhet.
function buildRatings(playerIndex, level) {
  const baseValue = { A: 3, B: 2, C: 1 }[level]
  const numRatings = 1 + (playerIndex % 4) // 1–4 betyg per spelare

  return Array.from({ length: numRatings }, (_, i) => {
    const admin = ADMIN_NAMES[(playerIndex + i) % ADMIN_NAMES.length]
    // Sprid betygen +/-1 kring basvärdet så snittet inte alltid landar perfekt.
    const wobble = [0, 1, -1, 0][(playerIndex + i) % 4]
    const value = Math.min(3, Math.max(1, baseValue + wobble))
    return { admin, value }
  })
}

function averageOf(ratings) {
  const sum = ratings.reduce((acc, r) => acc + r.value, 0)
  return sum / ratings.length
}

function levelFromAverage(average) {
  if (average >= 2.5) return 'A'
  if (average >= 1.5) return 'B'
  return 'C'
}

export const players = FIRST_NAMES.map((namn, i) => {
  // Fördela ungefär jämnt över A/B/C, med B som störst grupp (kärnan enligt §3).
  const intendedLevel = i % 4 === 0 ? 'A' : i % 4 === 3 ? 'C' : 'B'
  const ratings = buildRatings(i, intendedLevel)
  const average = averageOf(ratings)

  return {
    id: i + 1,
    namn,
    isGoalkeeper: i % 7 === 0, // ~3-4 målvakter
    isStarred: i % 5 === 0, // några stjärnmarkerade
    totalCallups: (i * 3) % 12, // varierad kallelsehistorik
    lastCalledAt: new Date(2026, 6, 1 + ((i * 5) % 28)).toISOString(),
    ratings,
    average,
    level: levelFromAverage(average),
  }
})

export const activities = [
  { id: 1, namn: 'Träningsmatch A-lag', difficulty: 'A', datum: '2026-08-20', tid: '18:00', plats: 'Hemmaplan' },
  { id: 2, namn: 'Söndagsmatch', difficulty: 'B', datum: '2026-08-23', tid: '11:00', plats: 'Idrottsparken' },
  { id: 3, namn: 'Cupmatch', difficulty: 'A', datum: '2026-08-29', tid: '15:00', plats: 'Bortaplan' },
  { id: 4, namn: 'Interncup', difficulty: 'B', datum: '2026-09-05', tid: '10:00', plats: 'Hemmaplan' },
]
