import useModules from '@/hooks/useModules'
import {MAX_FUEL_TANKS, MAX_OXIDIZER_TANKS} from '@/domain/rocketFuel'

function TankCountSelect({tank}: {tank: 'fuel' | 'oxidizer'}) {
  const {fixedFuelTankCount, fixedOxidizerTankCount, setFixedTankCount} = useModules()
  const isFuel = tank === 'fuel'
  const count = isFuel ? fixedFuelTankCount : fixedOxidizerTankCount
  const max = isFuel ? MAX_FUEL_TANKS : MAX_OXIDIZER_TANKS

  return (
    <label className="Tank_count">
      {isFuel ? 'Fuel tank count' : 'Oxidizer tank count'}
      <select value={count ?? ''} onChange={(event) => setFixedTankCount(tank, Number(event.target.value) || undefined)}>
        <option value="">Auto</option>
        {Array.from({length: max}, (_, index) => (
          <option key={index + 1} value={index + 1}>{index + 1}</option>
        ))}
      </select>
    </label>
  )
}

export default TankCountSelect
