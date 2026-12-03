import {useContext} from 'react'
import {ModuleContext} from '@/provider/ModulesProvider'
import data from '@/contents/data.json'

const moduleGroups = data as tGroup[]

function useModules() {
  const modules = useContext(ModuleContext)
  if (!modules) {
    throw new Error('useModules must be used within ModulesProvider')
  }

  /**
   * Find the module from the data.json file
   * @param itemName
   */
  const findItem = (itemName:string) => {
    let foundItem:tItem | undefined = undefined
    for(let i = 0; i < moduleGroups.length; i++) {
      const group = moduleGroups[i]
      foundItem = group.items.find((i) => i.name === itemName)
      if(foundItem) break
    }
    return foundItem
  }

  // 必須データが data.json から消えている場合は、空オブジェクトではなく明示的なエラーにする。
  const findRequiredItem = (itemName:string) => {
    const item = findItem(itemName)
    if (!item) throw new Error(`module item is not found: ${itemName}`)
    return item
  }

  /**
   * Add the module to the state
   * @param item
   */
  const addModule = (item:tItem) => {
    const foundItem = findItem(item.name)
    switch(foundItem?.type){
      case 'head':
        modules.methods.setHead(foundItem)
        break
      case 'engine':
        modules.methods.setEngine(foundItem)
        setupTanks(foundItem.name)
        break
      case 'thruster':
        modules.methods.setThruster(preValue => preValue.concat(foundItem))
        break
      case 'modules':
        const new_modules = modules.modules.concat(foundItem)
        new_modules.sort((a, b) => (a.order || 0) - (b.order || 0))
        modules.methods.setModules(new_modules)
        break
      case 'fuel':
        modules.methods.setFuelTanks(preValue => preValue.concat(foundItem))
        break
      case 'oxidizer':
        modules.methods.setOxidizerTanks(preValue => preValue.concat(foundItem))
        break
    }
  }

  /**
   * Set the number of fuel tanks to the specified number(num)
   * @param num
   */
  const setNumberOfFuelTanks = (num:number) => {
    if(modules.engine.name === "Steam Engine") return
    const tanks: tItem[] = []
    for(let i = 0; i < num; i++) {
      tanks.push(findRequiredItem("Fuel Tank"))
    }
    modules.methods.setFuelTanks(tanks)
  }

  /**
   * Set the number of oxidizer tanks to the specified number(num)
   * @param num
   */
  const setNumberOfOxidizerTanks = (num:number) => {
    if(modules.engine.name === "Steam Engine") return
    const tanks: tItem[] = []
    for(let i = 0; i < num; i++) {
      const tankName = modules.oxidizerType === 'solid' ? "Solid Oxidizer Tank" : "Liquid Oxidizer Tank"
      tanks.push(findRequiredItem(tankName))
    }
    modules.methods.setOxidizerTanks(tanks)
  }

  /**
   * Add the oxidizer tank to the state
   */
  const addOxidizerTank = () => {
    if( modules.oxidizerType === 'solid') {
      addModule(findRequiredItem("Solid Oxidizer Tank"))
    } else {
      addModule(findRequiredItem("Liquid Oxidizer Tank"))
    }
  }

  /**
   * Change the oxidizer tank type to the specified type
   */
  const changeOxidizerTankByType = () => {
    const length = modules.oxidizerTanks.length
    modules.methods.setOxidizerTanks([])
    for(let i = 0; i < length; i++) {
      addOxidizerTank()
    }
  }

  /**
   * Remove the module from the state
   * @param item
   */
  const removeModule = (item:tItem) => {
    if (item.type === 'thruster') {
      modules.methods.setThruster(preValue => preValue.slice(0, modules.thruster.length - 1))
    } else if (item.type === 'fuel') {
      modules.methods.setFuelTanks(preValue => preValue.slice(0, modules.fuelTanks.length - 1))
    } else if (item.type === 'oxidizer') {
      modules.methods.setOxidizerTanks(preValue => preValue.slice(0, modules.oxidizerTanks.length - 1))
    } else if (item.type === 'modules') {
      modules.methods.setModules(preValue => {
        const index = preValue.findIndex(m => m.name === item.name)
        if(index === -1) return preValue
        const copiedModules = [...preValue]
        copiedModules.splice(index, 1)
        return copiedModules
      })
    }
  }

  /**
   * Clear mounted modules while keeping the selected engine
   */
  const reset = () => {
    // エンジン選定は維持し、搭載モジュールと計算結果由来のタンクだけを外す。
    modules.methods.reset()
  }

  /**
   * Set the initial state of fuel tanks and oxidizer tanks
   * @param engineName {string} "Steam Engine" or others
   */
  const setupTanks = (engineName:string) => {
    if(engineName === "Steam Engine"){
      modules.methods.setFuelTanks([])
      modules.methods.setOxidizerTanks([])
    } else {
      if( modules.fuelTanks.length === 0 ){
        addModule(findRequiredItem("Fuel Tank"))
      }
      if( modules.oxidizerTanks.length === 0 ){
        addOxidizerTank()
      }
    }
    
  }

  /**
   * Check if the module is included in the state
   * @param item
   */
  const includes = (item:tItem) => {
    if(item.type === 'head') return modules.head.name === item.name
    else if (item.type === 'engine') return modules.engine.name === item.name
    else if (item.type === 'thruster') return modules.thruster.length > 0
    else if (item.type === 'modules') return modules.modules.some( m => m.name === item.name)
  }

  return {
    head: modules.head,
    engine: modules.engine,
    thruster: modules.thruster,
    modules: modules.modules,
    fixedFuelTankCount: modules.fixedFuelTankCount,
    fixedOxidizerTankCount: modules.fixedOxidizerTankCount,
    setFixedTankCount: modules.methods.setFixedTankCount,
    fuelTanks: modules.fuelTanks,
    oxidizerTanks: modules.oxidizerTanks,
    oxidizerType: modules.oxidizerType,
    findItem,
    addModule,
    removeModule,
    addOxidizerTank,
    changeOxidizerTankByType,
    setNumberOfFuelTanks,
    setNumberOfOxidizerTanks,
    reset,
    includes,
    setOxidizerType: modules.methods.setOxidizerType,
    restorePersistedState: modules.methods.restorePersistedState,
  }

}

export default useModules
