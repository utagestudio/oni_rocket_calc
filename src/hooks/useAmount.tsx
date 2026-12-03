import {useAmountContext} from '@/provider/AmountProvider'
import useModules from '@/hooks/useModules'
import {useDistanceContext} from '@/provider/DistanceProvider'
import {calculateRocketFuel} from '@/domain/rocketFuel'

function useAmount() {
  const {head, engine, modules, oxidizerType, thruster, findItem, fixedFuelTankCount, fixedOxidizerTankCount} = useModules()
  const {distance} = useDistanceContext()
  const amount = useAmountContext()
  const fuelTank = findItem("Fuel Tank")

  const oxidizerTank = findItem(oxidizerType === 'solid' ? 'Solid Oxidizer Tank' : 'Liquid Oxidizer Tank')

  const amountCalculate = () => {
    if (!fuelTank) {
      throw new Error('Fuel Tank is not found in data.json')
    }

    amount.methods.setAmount(0)
    const res = calculateRocketFuel({
      head,
      engine,
      modules,
      thrusters: thruster,
      distanceKm: distance,
      oxidizerType,
      fuelTankMassKg: fuelTank.mass,
      oxidizerTankMassKg: oxidizerTank?.mass,
      fixedFuelTankCount,
      fixedOxidizerTankCount,
    })

    if (res.feasible) {
      amount.methods.setAmount(res.fuelKg)
      console.log(`必要最小燃料: ${res.fuelKg} kg（k=${res.fuelTankCount}）`);
    } else {
      amount.methods.setAmount(-1)
      console.log(`到達不可: ${res.reason}`);
    }
    return res
  }

  return {
    amount: amount.amount,
    isCalculating: amount.isCalculating,
    amountCalculate,
    setIsCalculating: amount.methods.setIsCalculating
  }
}

export default useAmount
