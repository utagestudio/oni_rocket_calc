import TankCountSelect from '@/components/Results/TankCountSelect'
import {OXIDIZER_PER_TANK_KG} from '@/domain/rocketFuel'
import './OxidizerTank.sass'
import useModules from '@/hooks/useModules'
import Tank from '@/components/Results/Tank'
import AssetImage from '@/components/AssetImage'
type Props = {
  required: number
}

function OxidizerTank({required}: Props) {
  const {oxidizerTanks, oxidizerType, setOxidizerType} = useModules()

  return <>
    <Tank required={required} limitAmountPerTank={OXIDIZER_PER_TANK_KG} numberOfTanks={oxidizerTanks.length} image={oxidizerType === 'solid' ? 'img_solid_oxidizer_tank' : 'img_liquid_oxidizer_tank'} >
      <TankCountSelect tank="oxidizer" />
      <div className="OxidizerTank">
        <ul className="OxidizerTank_selector">
          <li><button type="button" className={`OxidizerTank_type -solid ${oxidizerType === 'solid' ? '-selected' : ''}`} aria-label="Use Oxylite" aria-pressed={oxidizerType === 'solid'} onClick={() => setOxidizerType('solid')}>
            <AssetImage className="OxidizerTank_typeImg" imageName="img_oxylite.webp" alt="Oxylite" />
            Oxylite
          </button></li>
          <li><button type="button" className={`OxidizerTank_type -liquid ${oxidizerType === 'liquid' ? '-selected' : ''}`} aria-label="Use Liquid Oxygen" aria-pressed={oxidizerType === 'liquid'} onClick={() => setOxidizerType('liquid')}>
            <AssetImage className="OxidizerTank_typeImg" imageName="img_liquid_oxygen.webp" alt="Liquid Oxygen" />
            Liquid Oxygen
          </button></li>
        </ul>
      </div>
    </Tank>
  </>
}

export default OxidizerTank
