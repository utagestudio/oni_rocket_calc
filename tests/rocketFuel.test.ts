import assert from 'node:assert/strict'
import test from 'node:test'

import {calculateRocketFuel, type RocketFuelResult} from '../src/domain/rocketFuel'

const commandCapsule: tItem = {
  type: 'head',
  name: 'Command Capsule',
  image: '',
  image2x: '',
  mass: 200,
}

const researchModule: tItem = {
  type: 'modules',
  name: 'Research Module',
  image: '',
  image2x: '',
  mass: 200,
}

const solidFuelThruster: tThruster = {
  type: 'thruster',
  name: 'Solid Fuel Thruster',
  image: '',
  image2x: '',
  mass: 200,
  baseRange: 12_000,
}

const fuelTankMassKg = 100

function engine(name: string, mass: number, efficiency: number): tEngine {
  return {
    type: 'engine',
    name,
    image: '',
    image2x: '',
    mass,
    efficiency,
  }
}

function calculate({
  rocketEngine,
  distanceKm = 10_000,
  oxidizerType = 'solid',
  thrusters = [],
  fixedFuelTankCount,
  fixedOxidizerTankCount,
}: {
  rocketEngine: tEngine
  distanceKm?: number
  oxidizerType?: 'solid' | 'liquid'
  thrusters?: tThruster[]
  fixedFuelTankCount?: number
  fixedOxidizerTankCount?: number
}) {
  return calculateRocketFuel({
    head: commandCapsule,
    engine: rocketEngine,
    modules: [researchModule],
    thrusters,
    distanceKm,
    oxidizerType,
    fuelTankMassKg,
    fixedFuelTankCount,
    fixedOxidizerTankCount,
  })
}

test('Steam Engine does not require oxidizer tanks', () => {
  const expected: RocketFuelResult = {
    feasible: true,
    fuelKg: 653,
    fuelTankCount: 1,
    oxidizerTankCount: 0,
  }

  assert.deepEqual(calculate({rocketEngine: engine('Steam Engine', 2000, 20)}), expected)
  assert.deepEqual(
    calculate({
      rocketEngine: engine('Steam Engine', 2000, 20),
      oxidizerType: 'liquid',
    }),
    expected,
  )
})

test('non-Steam engines calculate solid oxidizer fuel amounts', () => {
  const cases: Array<[tEngine, RocketFuelResult]> = [
    [
      engine('Petroleum Engine', 200, 40),
      {feasible: true, fuelKg: 285, fuelTankCount: 1, oxidizerTankCount: 1},
    ],
    [
      engine('Biodiesel Engine', 200, 50),
      {feasible: true, fuelKg: 225, fuelTankCount: 1, oxidizerTankCount: 1},
    ],
    [
      engine('Hydrogen Engine', 500, 60),
      {feasible: true, fuelKg: 192, fuelTankCount: 1, oxidizerTankCount: 1},
    ],
  ]

  for (const [rocketEngine, expected] of cases) {
    assert.deepEqual(calculate({rocketEngine}), expected)
  }
})

test('exact target range is reachable without adding extra fuel', () => {
  assert.deepEqual(
    calculateRocketFuel({
      head: commandCapsule,
      engine: engine('Petroleum Engine', 200, 40),
      modules: [researchModule, researchModule, researchModule, researchModule],
      thrusters: [],
      distanceKm: 10_000,
      oxidizerType: 'solid',
      fuelTankMassKg,
    }),
    {feasible: true, fuelKg: 300, fuelTankCount: 1, oxidizerTankCount: 1},
  )
})

test('liquid oxidizer applies the current efficiency multiplier', () => {
  const cases: Array<[tEngine, RocketFuelResult]> = [
    [
      engine('Petroleum Engine', 200, 40),
      {feasible: true, fuelKg: 211, fuelTankCount: 1, oxidizerTankCount: 1},
    ],
    [
      engine('Biodiesel Engine', 200, 50),
      {feasible: true, fuelKg: 168, fuelTankCount: 1, oxidizerTankCount: 1},
    ],
    [
      engine('Hydrogen Engine', 500, 60),
      {feasible: true, fuelKg: 143, fuelTankCount: 1, oxidizerTankCount: 1},
    ],
  ]

  for (const [rocketEngine, expected] of cases) {
    assert.deepEqual(calculate({rocketEngine, oxidizerType: 'liquid'}), expected)
  }
})

test('Solid Fuel Thruster range bonus is included in reachability', () => {
  assert.deepEqual(
    calculate({
      rocketEngine: engine('Petroleum Engine', 200, 40),
      distanceKm: 22_000,
      thrusters: [solidFuelThruster],
    }),
    {feasible: true, fuelKg: 311, fuelTankCount: 1, oxidizerTankCount: 1},
  )
})

test('multiple Solid Fuel Thrusters stack their range bonus and wet mass', () => {
  assert.deepEqual(
    calculate({
      rocketEngine: engine('Petroleum Engine', 200, 40),
      distanceKm: 58_000,
      thrusters: [solidFuelThruster, solidFuelThruster],
    }),
    {feasible: true, fuelKg: 1055, fuelTankCount: 2, oxidizerTankCount: 1},
  )
})

test('non-Steam peak search uses oxidizer tank mass only once', () => {
  assert.deepEqual(
    calculate({
      rocketEngine: engine('Boundary Test Engine', 1200, 25),
      distanceKm: 39_000,
    }),
    {feasible: true, fuelKg: 2687, fuelTankCount: 3, oxidizerTankCount: 1},
  )
})

test('non-Steam fuel tank count changes at 900kg segment boundaries', () => {
  const rocketEngine = engine('Petroleum Engine', 200, 40)

  assert.deepEqual(
    calculate({
      rocketEngine,
      distanceKm: 33_399,
    }),
    {feasible: true, fuelKg: 900, fuelTankCount: 1, oxidizerTankCount: 1},
  )

  assert.deepEqual(
    calculate({
      rocketEngine,
      distanceKm: 33_400,
    }),
    {feasible: true, fuelKg: 900, fuelTankCount: 1, oxidizerTankCount: 1},
  )

  assert.deepEqual(
    calculate({
      rocketEngine,
      distanceKm: 33_401,
    }),
    {feasible: true, fuelKg: 903, fuelTankCount: 2, oxidizerTankCount: 1},
  )

  assert.deepEqual(
    calculate({
      rocketEngine,
      distanceKm: 66_199,
    }),
    {feasible: true, fuelKg: 1800, fuelTankCount: 2, oxidizerTankCount: 1},
  )

  assert.deepEqual(
    calculate({
      rocketEngine,
      distanceKm: 66_200,
    }),
    {feasible: true, fuelKg: 1814, fuelTankCount: 3, oxidizerTankCount: 1},
  )
})

test('unreachable routes return a failed result shape', () => {
  assert.deepEqual(
    calculate({
      rocketEngine: engine('Steam Engine', 2000, 20),
      distanceKm: 180_000,
    }),
    {
      feasible: false,
      reason: '探索上限を超過（パラメータ異常の可能性）',
      fuelKg: -1,
      fuelTankCount: 0,
      oxidizerTankCount: 0,
    },
  )
})

test('fixed tanks add dry mass even when their capacity is unused', () => {
  const rocketEngine = engine('Petroleum Engine', 200, 40)
  const automatic = calculate({rocketEngine})
  const fixedFuel = calculate({rocketEngine, fixedFuelTankCount: 2})
  const fixedOxidizer = calculate({rocketEngine, fixedOxidizerTankCount: 2})
  const bothFixed = calculate({rocketEngine, fixedFuelTankCount: 2, fixedOxidizerTankCount: 2})

  assert.ok(automatic.feasible && fixedFuel.feasible && fixedOxidizer.feasible && bothFixed.feasible)
  assert.equal(fixedFuel.fuelTankCount, 2)
  assert.equal(fixedFuel.oxidizerTankCount, 1)
  assert.equal(fixedOxidizer.fuelTankCount, 1)
  assert.equal(fixedOxidizer.oxidizerTankCount, 2)
  assert.ok(fixedFuel.fuelKg > automatic.fuelKg)
  assert.equal(fixedOxidizer.fuelKg, fixedFuel.fuelKg)
  assert.ok(bothFixed.fuelKg > fixedFuel.fuelKg)
  assert.ok(bothFixed.fuelKg < 900)
})

test('fixed fuel capacity can prevent a trip and its tank counts remain available', () => {
  const rocketEngine = engine('Petroleum Engine', 200, 40)
  const distanceKm = 40_000
  assert.equal(calculate({rocketEngine, distanceKm}).feasible, true)
  const result = calculate({rocketEngine, distanceKm, fixedFuelTankCount: 1, fixedOxidizerTankCount: 2})
  assert.equal(result.feasible, false)
  assert.equal(result.fuelTankCount, 1)
  assert.equal(result.oxidizerTankCount, 2)
})

test('Steam ignores fixed tanks and invalid tank counts fall back to Auto', () => {
  const steam = engine('Steam Engine', 2000, 20)
  const petroleum = engine('Petroleum Engine', 200, 40)
  assert.deepEqual(
    calculate({rocketEngine: steam, fixedFuelTankCount: 3, fixedOxidizerTankCount: 3}),
    calculate({rocketEngine: steam}),
  )
  assert.deepEqual(
    calculate({rocketEngine: petroleum, fixedFuelTankCount: 1.5, fixedOxidizerTankCount: 4}),
    calculate({rocketEngine: petroleum}),
  )
})
