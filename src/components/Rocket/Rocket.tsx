"use client"

import './Rocket.sass'
import useModules from '@/hooks/useModules'
import AssetImage from '@/components/AssetImage'
import SelectedModules from '@/components/Rocket/SelectedModules'
import {useLayoutEffect, useRef, useState} from 'react'

function Rocket() {
  const {head, engine, modules, fuelTanks, oxidizerTanks, thruster} = useModules()
  const [view, setView] = useState<'Rocket' | 'Modules'>('Rocket')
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
      <div className="Rocket_views" role="group" aria-label="Rocket view">
        {(['Rocket', 'Modules'] as const).map((mode) => (
          <button key={mode} type="button" aria-pressed={view === mode} onClick={() => setView(mode)}>
            {mode}
          </button>
        ))}
      </div>
      <div className="Rocket_viewport" ref={viewport}>
        <ul className="Rocket_modules" ref={preview} aria-hidden={view === 'Modules'}>
          {stack.map((module, index) => (
            <li className="Rocket_module" key={`${module.type}:${module.name}:${index}`}>
              <AssetImage imageName={module.image} alt={module.name} />
            </li>
          ))}
        </ul>
        {view === 'Modules' && (
          <div className="Rocket_listOverlay">
            <SelectedModules modules={stack} />
          </div>
        )}
      </div>
    </section>
  )
}

export default Rocket
