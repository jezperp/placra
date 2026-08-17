import { describe, expect, it } from 'vitest'
import { proposeCallups } from './callupEngine.js'

function player(overrides) {
  return {
    id: Math.random(),
    level: 'B',
    isGoalkeeper: false,
    isStarred: false,
    totalCallups: 0,
    lastCalledAt: null,
    ...overrides,
  }
}

describe('proposeCallups', () => {
  it('A-spelare är endast behöriga till A-matcher', () => {
    const a = player({ id: 1, level: 'A' })
    const result = proposeCallups({ players: [a], difficulty: 'B', outfieldSlots: 9 })
    expect(result.outfield).toHaveLength(0)
  })

  it('C-spelare är endast behöriga till B-matcher', () => {
    const c = player({ id: 1, level: 'C' })
    const resultA = proposeCallups({ players: [c], difficulty: 'A', outfieldSlots: 9 })
    const resultB = proposeCallups({ players: [c], difficulty: 'B', outfieldSlots: 9 })
    expect(resultA.outfield).toHaveLength(0)
    expect(resultB.outfield).toHaveLength(1)
  })

  it('B-spelare är behöriga till både A- och B-matcher', () => {
    const b = player({ id: 1, level: 'B' })
    const resultA = proposeCallups({ players: [b], difficulty: 'A', outfieldSlots: 9 })
    const resultB = proposeCallups({ players: [b], difficulty: 'B', outfieldSlots: 9 })
    expect(resultA.outfield).toHaveLength(1)
    expect(resultB.outfield).toHaveLength(1)
  })

  it('prioriterar lägst totalt antal kallelser', () => {
    const fewCallups = player({ id: 1, level: 'B', totalCallups: 1 })
    const manyCallups = player({ id: 2, level: 'B', totalCallups: 5 })
    const result = proposeCallups({
      players: [manyCallups, fewCallups],
      difficulty: 'B',
      outfieldSlots: 1,
    })
    expect(result.outfield[0].id).toBe(1)
  })

  it('använder stjärna som tiebreaker vid lika antal kallelser', () => {
    const starred = player({ id: 1, level: 'B', totalCallups: 2, isStarred: true })
    const notStarred = player({ id: 2, level: 'B', totalCallups: 2, isStarred: false })
    const result = proposeCallups({
      players: [notStarred, starred],
      difficulty: 'B',
      outfieldSlots: 1,
    })
    expect(result.outfield[0].id).toBe(1)
  })

  it('använder äldst senast kallad som sista tiebreaker', () => {
    const calledRecently = player({
      id: 1,
      level: 'B',
      totalCallups: 2,
      lastCalledAt: '2026-08-01',
    })
    const calledLongAgo = player({
      id: 2,
      level: 'B',
      totalCallups: 2,
      lastCalledAt: '2026-01-01',
    })
    const result = proposeCallups({
      players: [calledRecently, calledLongAgo],
      difficulty: 'B',
      outfieldSlots: 1,
    })
    expect(result.outfield[0].id).toBe(2)
  })

  it('fyller målvaktsplats separat från utespelare', () => {
    const gk = player({ id: 1, level: 'B', isGoalkeeper: true })
    const outfielder = player({ id: 2, level: 'B', isGoalkeeper: false })
    const result = proposeCallups({
      players: [gk, outfielder],
      difficulty: 'B',
      outfieldSlots: 9,
      goalkeeperSlots: 1,
    })
    expect(result.goalkeepers).toHaveLength(1)
    expect(result.goalkeepers[0].id).toBe(1)
    expect(result.outfield).toHaveLength(1)
    expect(result.outfield[0].id).toBe(2)
  })

  it('respekterar antal platser (slots)', () => {
    const players = Array.from({ length: 15 }, (_, i) => player({ id: i, level: 'B' }))
    const result = proposeCallups({ players, difficulty: 'B', outfieldSlots: 9, goalkeeperSlots: 1 })
    expect(result.outfield).toHaveLength(9)
    expect(result.proposed).toHaveLength(9)
  })
})
