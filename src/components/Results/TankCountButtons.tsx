import useModules from '@/hooks/useModules'
import {MAX_FUEL_TANKS, MAX_OXIDIZER_TANKS} from '@/domain/rocketFuel'

function TankCountButtons({tank, labelledBy}: {tank: 'fuel' | 'oxidizer'; labelledBy: string}) {
  const {fixedFuelTankCount, fixedOxidizerTankCount, setFixedTankCount} = useModules()
  const isFuel = tank === 'fuel'
  const count = isFuel ? fixedFuelTankCount : fixedOxidizerTankCount
  const max = isFuel ? MAX_FUEL_TANKS : MAX_OXIDIZER_TANKS

  return (
    <div className="Results_tankCounts" role="group" aria-labelledby={labelledBy}>
      {[undefined, ...Array.from({length: max}, (_, index) => index + 1)].map((value) => (
        <button
          key={value ?? 'auto'}
          type="button"
          aria-pressed={count === value}
          onClick={() => setFixedTankCount(tank, value)}
        >
          {value ?? 'Auto'}
        </button>
      ))}
    </div>
  )
}

export default TankCountButtons
