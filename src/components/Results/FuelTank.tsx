import TankCountSelect from '@/components/Results/TankCountSelect'
import {FUEL_PER_TANK_KG} from '@/domain/rocketFuel'
import useModules from '@/hooks/useModules'
import Tank from '@/components/Results/Tank'
type Props = {
  required: number
}

function FuelTank({required}: Props) {
  const {fuelTanks} = useModules()
  return <>
    <Tank required={required} limitAmountPerTank={FUEL_PER_TANK_KG} numberOfTanks={fuelTanks.length} image='img_fuel_tank'>
      <TankCountSelect tank="fuel" />
    </Tank>
  </>
}

export default FuelTank
