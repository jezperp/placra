// Ren funktion för att föreslå kallelser till en aktivitet.
// Ingen Supabase-koppling här — lätt att enhetstesta isolerat.

/**
 * @param {Object} params
 * @param {Array} params.players - alla spelare: { id, level ('A'|'B'|'C'), isGoalkeeper, isStarred, totalCallups, lastCalledAt }
 * @param {'A'|'B'} params.difficulty - aktivitetens svårighetsgrad
 * @param {number} [params.outfieldSlots=9]
 * @param {number} [params.goalkeeperSlots=1]
 * @returns {{ goalkeepers: Array, outfield: Array, proposed: Array }}
 */
export function proposeCallups({
  players,
  difficulty,
  outfieldSlots = 9,
  goalkeeperSlots = 1,
}) {
  const eligible = players.filter((p) => isEligible(p.level, difficulty))

  const goalkeeperPool = sortByPriority(eligible.filter((p) => p.isGoalkeeper))
  const outfieldPool = sortByPriority(eligible.filter((p) => !p.isGoalkeeper))

  const goalkeepers = goalkeeperPool.slice(0, goalkeeperSlots)
  const outfield = outfieldPool.slice(0, outfieldSlots)

  return {
    goalkeepers,
    outfield,
    proposed: [...goalkeepers, ...outfield],
  }
}

function isEligible(level, difficulty) {
  if (level === 'B') return true
  if (level === 'A') return difficulty === 'A'
  if (level === 'C') return difficulty === 'B'
  return false
}

function sortByPriority(pool) {
  return [...pool].sort((a, b) => {
    if (a.totalCallups !== b.totalCallups) {
      return a.totalCallups - b.totalCallups
    }
    if (a.isStarred !== b.isStarred) {
      return a.isStarred ? -1 : 1
    }
    const aLast = a.lastCalledAt ? new Date(a.lastCalledAt).getTime() : 0
    const bLast = b.lastCalledAt ? new Date(b.lastCalledAt).getTime() : 0
    return aLast - bLast
  })
}
