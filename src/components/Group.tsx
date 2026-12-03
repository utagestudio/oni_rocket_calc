import styles from './Group.module.sass'
import Cell from '@/components/Cell'
import useModules from '@/hooks/useModules'

function Group({group}: {group: tGroup}) {
  const {thruster, modules, addModule, removeModule, includes} = useModules()
  const title = group.title === 'HEAD' ? 'CAPSULES' : group.title === 'MODULES' ? 'ROCKET MODULES' : group.title

  return (
    <div className={styles.Group}>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.items}>
        {group.items.map((item) => {
          const mounted = item.type === 'thruster' ? thruster : modules
          const count = item.multiple ? mounted.filter((module) => module.name === item.name).length : 0

          return (
            <div className={styles.wrap} key={item.name}>
              {item.options && <div className={styles.option}>+</div>}
              <div className={styles.item}>
                <button
                  type="button"
                  className={styles.select}
                  aria-label={`${item.multiple ? 'Add' : 'Select'} ${item.name}`}
                  aria-pressed={item.multiple ? undefined : Boolean(includes(item))}
                  onClick={() => addModule(item)}
                  onContextMenu={(event) => {
                    if (!item.multiple) return
                    event.preventDefault()
                    removeModule(item)
                  }}
                >
                  <Cell item={item} compact={item.multiple} />
                </button>
                {item.multiple && (
                  <div className={styles.quantity} role="group" aria-label={item.name}>
                    <button type="button" aria-label={`Remove ${item.name}`} disabled={count === 0} onClick={() => removeModule(item)}>−</button>
                    <output aria-label={`${item.name} count`}>{count}</output>
                    <button type="button" aria-label={`Add another ${item.name}`} onClick={() => addModule(item)}>+</button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Group
