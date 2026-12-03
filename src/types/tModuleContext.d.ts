type tModuleState = {
  head: tItem
  engine: tEngine
  thruster: tThruster[]
  modules: tItem[]
  fixedFuelTankCount?: number
  fixedOxidizerTankCount?: number
  oxidizerType: tOxidizerType
}

type tPersistedModuleState = {
  headName: string
  engineName: string
  thrusterNames: string[]
  moduleNames: string[]
  fixedFuelTankCount?: number
  fixedOxidizerTankCount?: number
  oxidizerType: tOxidizerType
}

type tModuleContext = tModuleState & {
  fuelTanks: tItem[]
  oxidizerTanks: tItem[]
  methods: {
    setHead:  React.Dispatch<React.SetStateAction<tItem>>
    setEngine:   React.Dispatch<React.SetStateAction<tEngine>>
    setThruster:  React.Dispatch<React.SetStateAction<tThruster[]>>
    setModules:  React.Dispatch<React.SetStateAction<tItem[]>>
    setFuelTanks:  React.Dispatch<React.SetStateAction<tItem[]>>
    setOxidizerTanks:  React.Dispatch<React.SetStateAction<tItem[]>>
    setOxidizerType: React.Dispatch<React.SetStateAction<tOxidizerType>>
    setFixedTankCount: (tank: 'fuel' | 'oxidizer', value: number | undefined) => void
    restorePersistedState: (value: tPersistedModuleState | undefined) => void
    reset: () => void
  }
}
