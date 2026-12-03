"use client"

import './Rocket.sass'
import useModules from '@/hooks/useModules'
import AssetImage from '@/components/AssetImage'
import SelectedModules from '@/components/Rocket/SelectedModules'
import {useId, useLayoutEffect, useRef, useState} from 'react'

function Rocket() {
  const {head, engine, modules, fuelTanks, oxidizerTanks, thruster} = useModules()
  const [showModules, setShowModules] = useState(false)
  const overlayId = useId()
  const viewport = useRef<HTMLDivElement>(null)
  const preview = useRef<HTMLUListElement>(null)
  const stack = [head, ...modules, ...fuelTanks, ...oxidizerTanks, ...thruster, engine]

  useLayoutEffect(() => {
    const frame = viewport.current
    const image = preview.current
    if (!frame || !image) return

    // 変形前の高さを測り、プレビュー全体が枠に収まる場合だけ等倍で表示する。
    const fit = () => {
      if (!image.offsetHeight) return
      const scale = Math.min(1, frame.clientHeight / image.offsetHeight)
      image.style.setProperty('--rocket-scale', String(scale))
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    observer.observe(image)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="Rocket" aria-label="Rocket configuration">
      <button
        className="Rocket_toggle"
        type="button"
        aria-expanded={showModules}
        aria-controls={overlayId}
        onClick={() => setShowModules((shown) => !shown)}
      >
        Modules
      </button>
      <div className="Rocket_viewport" ref={viewport}>
        <ul className="Rocket_modules" ref={preview} aria-hidden={showModules}>
          {stack.map((module, index) => (
            <li className="Rocket_module" key={`${module.type}:${module.name}:${index}`}>
              <AssetImage imageName={module.image} alt={module.name} />
            </li>
          ))}
        </ul>
        <div id={overlayId} className="Rocket_listOverlay" hidden={!showModules}>
          {showModules && <SelectedModules modules={stack} />}
        </div>
      </div>
    </section>
  )
}

export default Rocket
