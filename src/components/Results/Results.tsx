"use client"

import './Results.sass'
import FuelTank from '@/components/Results/FuelTank'
import OxidizerTank from '@/components/Results/OxidizerTank'
import useModules from '@/hooks/useModules'
import ForThruster from '@/components/Results/ForThruster'
import useAmount from '@/hooks/useAmount'
import {useId, useLayoutEffect, useMemo} from 'react'
import {useDistanceContext} from '@/provider/DistanceProvider'
import SteamTank from '@/components/Results/SteamTank'
import TankCountButtons from '@/components/Results/TankCountButtons'
import FuelAmount from '@/components/Results/FuelAmount'
type Props = {}

function Results({}: Props) {
  const {head, engine, thruster, modules, oxidizerType, fixedFuelTankCount, fixedOxidizerTankCount, setNumberOfFuelTanks, setNumberOfOxidizerTanks} = useModules()
  const {amount,  amountCalculate, setIsCalculating} = useAmount()
  const {distance} = useDistanceContext()
  const fuelTitleId = useId()
  const oxidizerTitleId = useId()

  // 依存値を1つのオブジェクトにまとめてメモ化
  const params = useMemo(() => ({
    head, engine, thruster, modules, oxidizerType, fixedFuelTankCount, fixedOxidizerTankCount, distance
  }), [head, engine, thruster, modules, oxidizerType, fixedFuelTankCount, fixedOxidizerTankCount, distance])

  // 構成変更後の中間表示を避けるため、描画前に燃料量とタンク数をまとめて更新する。
  useLayoutEffect(() => {
    setIsCalculating(true)
    const result = amountCalculate()
    setNumberOfFuelTanks(result.fuelTankCount)
    setNumberOfOxidizerTanks(result.oxidizerTankCount)
    setIsCalculating(false)
  }, [params])


  return <>
    <div className="Results">
      <div className="Results_wrap">
        {<>
          {engine.name === "Steam Engine" &&
            <div className="Results_cell -steam">
              <div className="Results_title">Steam</div>
              <div className="Results_content">
                <SteamTank required={amount} />
              </div>
            </div>
          }

          {engine.name !== "Steam Engine" && <>
            <div className="Results_cell -fuel">
              <div className="Results_tankHeader">
                <div id={fuelTitleId} className="Results_title">Fuel Tanks</div>
                <TankCountButtons tank="fuel" labelledBy={fuelTitleId} />
              </div>
              <div className="Results_content">
                <FuelTank required={amount} />
              </div>
            </div>
            <div className="Results_cell -oxidizer">
              <div className="Results_tankHeader">
                <div id={oxidizerTitleId} className="Results_title">Oxidizer Tanks</div>
                <TankCountButtons tank="oxidizer" labelledBy={oxidizerTitleId} />
              </div>
              <div className="Results_content">
                <OxidizerTank required={amount} />
              </div>
            </div>
          </>}

          {thruster.length > 0 && <>
            <div className="Results_cell -thruster">
              <div className="Results_title">For Thruster</div>
              <div className="Results_content">
                <ForThruster />
              </div>
            </div>
          </>}

          <div className="Results_cell -amount">
            <div className="Results_title">Fuel Amount</div>
            <div className="Results_content -amount">
              <FuelAmount />
            </div>
          </div>

        </>}

      </div>
    </div>
  </>
}

export default Results
