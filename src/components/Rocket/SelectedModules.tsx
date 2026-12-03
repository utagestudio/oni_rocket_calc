import './SelectedModules.sass'

function SelectedModules({modules}: {modules: tItem[]}) {
  const grouped = new Map<string, {name: string; count: number}>()
  for (const module of modules) {
    // プレビューと同じ搭載順で、同じ部品だけをまとめる。
    const key = `${module.type}:${module.name}`
    const existing = grouped.get(key)
    if (existing) existing.count++
    else grouped.set(key, {name: module.name, count: 1})
  }

  return (
    <ul className="SelectedModules" aria-label="Installed modules">
      {Array.from(grouped, ([key, {name, count}]) => (
        <li className="SelectedModules_item" key={key}>
          <span>{name}</span>
          <span className="SelectedModules_number">×{count}</span>
        </li>
      ))}
    </ul>
  )
}

export default SelectedModules
