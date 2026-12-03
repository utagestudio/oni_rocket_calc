export type RocketFuelInput = {
  head: tItem
  engine: tEngine
  modules: tItem[]
  thrusters: tThruster[]
  distanceKm: number
  oxidizerType: 'solid' | 'liquid' | string
  fuelTankMassKg: number
  oxidizerTankMassKg?: number
  fixedFuelTankCount?: number
  fixedOxidizerTankCount?: number
}

export type RocketFuelResult =
  | {
      feasible: true
      fuelKg: number
      fuelTankCount: number
      oxidizerTankCount: number
    }
  | {
      feasible: false
      reason: string
      fuelKg: -1
      fuelTankCount: number
      oxidizerTankCount: number
    }

export const FUEL_PER_TANK_KG = 900
export const OXIDIZER_PER_TANK_KG = 2700
export const MAX_FUEL_TANKS = 3
// 複数搭載を試算するための入力上限。ゲーム内の搭載上限とは独立している。
export const MAX_OXIDIZER_TANKS = 3

export function normalizeTankCount(value: unknown, max: number) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= max
    ? value
    : undefined
}
const THRUSTER_RANGE_KM = 12_000
const THRUSTER_WET_MASS_KG = 800
const OXIDIZER_TANK_MASS_KG = 100

type FeasibleSearchResult =
  | { feasible: true; fuelKg: number; fuelTankCount: number; oxidizerTankCount: number }
  | { feasible: false; reason: string }

type SearchValues = {
  baseMassKg: number
  massIncreasePerFuelTankKg: number
  efficiencyKmPerKg: number
  targetRangeKm: number
  fixedFuelTankCount?: number
  isSteam: boolean
  thrusterCount: number
}

export function calculateRocketFuel(input: RocketFuelInput): RocketFuelResult {
  const isSteam = input.engine.name === 'Steam Engine'

  // 燃料・酸化剤・タンク内容物を除いた、ロケット本体の質量を求める。
  const dryMassKg =
    input.head.mass +
    input.engine.mass +
    input.thrusters.reduce((mass, thruster) => mass + thruster.mass, 0) +
    input.modules.reduce((mass, module) => mass + module.mass, 0)

  // Liquid Oxygen は Oxylite より効率が高いものとして扱う。
  const efficiencyKmPerKg =
    input.engine.efficiency * (isSteam || input.oxidizerType === 'solid' ? 1 : 1.33)

  const fixedFuelTankCount = isSteam ? undefined : normalizeTankCount(input.fixedFuelTankCount, MAX_FUEL_TANKS)
  const fixedOxidizerTankCount = isSteam ? undefined : normalizeTankCount(input.fixedOxidizerTankCount, MAX_OXIDIZER_TANKS)
  const oxidizerTankMassKg = input.oxidizerTankMassKg ?? OXIDIZER_TANK_MASS_KG
  const result = fixedFuelTankCount !== undefined || fixedOxidizerTankCount !== undefined
    ? findFuelWithFixedTanks({
        baseMassKg: dryMassKg + (fixedOxidizerTankCount ?? 1) * oxidizerTankMassKg,
        massIncreasePerFuelTankKg: input.fuelTankMassKg,
        efficiencyKmPerKg,
        targetRangeKm: input.distanceKm,
        isSteam,
        thrusterCount: input.thrusters.length,
        fixedFuelTankCount,
      }, fixedOxidizerTankCount ?? 1)
    : findMinimalFuel({
        targetRangeKm: input.distanceKm,
        dryMassKg,
        efficiencyKmPerKg,
        isSteam,
        fuelTankMassKg: input.fuelTankMassKg,
        oxidizerTankMassKg,
        thrusterCount: input.thrusters.length,
      })

  if (!result.feasible) {
    return {
      feasible: false,
      reason: result.reason,
      fuelKg: -1,
      fuelTankCount: fixedFuelTankCount ?? 0,
      oxidizerTankCount: fixedOxidizerTankCount ?? 0,
    }
  }

  return result
}

function findFuelWithFixedTanks(values: SearchValues, oxidizerTankCount: number): FeasibleSearchResult {
  const maxFuelKg = Math.min(
    (values.fixedFuelTankCount ?? MAX_FUEL_TANKS) * FUEL_PER_TANK_KG,
    oxidizerTankCount * OXIDIZER_PER_TANK_KG,
  )

  // 燃料を積みすぎると航続距離が下がるため、容量内を軽い順に調べる。
  for (let fuelKg = 1; fuelKg <= maxFuelKg; fuelKg++) {
    if (canReach(fuelKg, values)) {
      return {
        feasible: true,
        fuelKg,
        fuelTankCount: values.fixedFuelTankCount ?? fuelTankCountForFuel(fuelKg),
        oxidizerTankCount,
      }
    }
  }

  return {feasible: false, reason: '指定タンク構成では到達不可'}
}

function findMinimalFuel({
  targetRangeKm,
  dryMassKg,
  efficiencyKmPerKg,
  isSteam,
  fuelTankMassKg,
  oxidizerTankMassKg,
  thrusterCount,
}: {
  targetRangeKm: number
  dryMassKg: number
  efficiencyKmPerKg: number
  isSteam: boolean
  fuelTankMassKg: number
  oxidizerTankMassKg: number
  thrusterCount: number
}): FeasibleSearchResult {
  const targetRange = Math.max(0, targetRangeKm)
  const baseMassKg = Math.max(0, dryMassKg + (isSteam ? 0 : oxidizerTankMassKg))
  const efficiency = Math.max(0, efficiencyKmPerKg)

  // 非 Steam エンジンでは、燃料タンクが1本増えるごとにタンク自体の質量が増える。
  const massIncreasePerFuelTankKg = isSteam ? 0 : Math.max(0, fuelTankMassKg)
  const fuelPerTankKg = Math.max(1, Math.floor(FUEL_PER_TANK_KG))

  const values = {
    baseMassKg,
    massIncreasePerFuelTankKg,
    efficiencyKmPerKg: efficiency,
    targetRangeKm: targetRange,
    isSteam,
    thrusterCount,
  }

  // Keep the current model unchanged: Steam searches one fuel segment,
  // non-Steam engines search up to three fuel tank segments.
  // 到達距離は燃料量に対して単調増加ではなく、重くなりすぎると悪化する。
  // そのため、まず理論上のピーク位置を使って探索対象のセグメントを絞る。
  const penaltyDerivativeCoeff = isSteam ? 3.2 : 6.4
  const peakConstant = Math.pow((efficiency * 300) / penaltyDerivativeCoeff, 1 / 2.2)
  const maxFuelTankCount = isSteam ? 1 : MAX_FUEL_TANKS

  for (let fuelTankCount = 1; fuelTankCount <= maxFuelTankCount; fuelTankCount++) {
    // 燃料タンク数ごとに、探索する燃料量の範囲を 1..900, 901..1800 のように区切る。
    const start = (fuelTankCount - 1) * fuelPerTankKg + 1
    const end = fuelTankCount * fuelPerTankKg

    // このセグメントで想定するタンク質量を含めたロケット質量。
    // baseMassKg には酸化剤タンク質量をすでに含めている。
    const segmentMassKg = baseMassKg + massIncreasePerFuelTankKg * fuelTankCount
    const effectiveFuelMassMultiplier = isSteam ? 1 : 2

    // 連続値として見たときに到達距離が最大になる燃料量。
    const continuousFuelPeak =
      (300 * peakConstant - segmentMassKg) / effectiveFuelMassMultiplier

    // ピーク位置とセグメント端点を見て、このセグメント内に到達可能な点があり得るか判定する。
    let mayHavePositive = false
    if (continuousFuelPeak < start) {
      if (canReach(start, values)) {
        mayHavePositive = true
      } else {
        return { feasible: false, reason: '全セグメントで到達不可（ピーク通過済み）' }
      }
    } else if (continuousFuelPeak > end) {
      if (canReach(end, values)) mayHavePositive = true
    } else {
      const lowerCandidate = Math.max(start, Math.floor(continuousFuelPeak))
      const upperCandidate = Math.min(end, Math.ceil(continuousFuelPeak))
      if (canReach(lowerCandidate, values) || canReach(upperCandidate, values)) {
        mayHavePositive = true
      }
    }

    if (!mayHavePositive) continue

    // 到達可能な点があり得る場合、到達可能になる最小燃料量を二分探索で探す。
    const rightMono = Math.min(
      end,
      Math.floor(Math.max(start, Math.min(continuousFuelPeak, end))),
    )
    let lo = start - 1
    let hi: number

    if (continuousFuelPeak <= start) {
      hi = start
    } else if (continuousFuelPeak >= end) {
      hi = end
    } else {
      hi = rightMono
      if (!canReach(hi, values)) {
        let h = hi + 1
        while (h <= end && !canReach(h, values)) h++
        if (h > end) continue
        hi = h
      }
    }

    while (lo + 1 < hi) {
      const mid = Math.floor((lo + hi) >> 1)
      if (canReach(mid, values)) hi = mid
      else lo = mid
    }

    // 境界付近の丸め誤差に備えて、到達可能な最小値まで前詰めする。
    if (canReach(lo, values)) hi = lo
    let fuelKg = hi
    while (fuelKg - 1 >= start && canReach(fuelKg - 1, values)) fuelKg--

    return {
      feasible: true,
      fuelKg,
      fuelTankCount,
      oxidizerTankCount: isSteam ? 0 : 1,
    }
  }

  return { feasible: false, reason: '探索上限を超過（パラメータ異常の可能性）' }
}

function fuelTankCountForFuel(fuelKg: number) {
  return fuelKg <= 0 ? 0 : Math.ceil(fuelKg / FUEL_PER_TANK_KG)
}

function canReach(fuelKg: number, values: SearchValues) {
  const {
    baseMassKg,
    massIncreasePerFuelTankKg,
    efficiencyKmPerKg,
    targetRangeKm,
    isSteam,
    thrusterCount,
  } = values

  // 指定燃料量を積むために必要な燃料タンク数を求め、その分のタンク質量を加える。
  const fuelTankCount = values.fixedFuelTankCount ?? fuelTankCountForFuel(fuelKg)
  const massByFuelTanksKg = baseMassKg + massIncreasePerFuelTankKg * fuelTankCount

  // 非 Steam エンジンでは燃料と同量の酸化剤を積む前提にする。
  const fuelAndOxidizerMassKg = isSteam ? fuelKg : fuelKg * 2
  const thrusterWetMassKg = thrusterCount * THRUSTER_WET_MASS_KG
  const totalMassKg = massByFuelTanksKg + fuelAndOxidizerMassKg + thrusterWetMassKg

  // ONI の到達距離計算に合わせ、質量によるペナルティを差し引いて到達可否を判定する。
  const penalty = Math.max(totalMassKg, Math.pow(totalMassKg / 300, 3.2))

  return efficiencyKmPerKg * fuelKg - penalty >= targetRangeKm - THRUSTER_RANGE_KM * thrusterCount
}
