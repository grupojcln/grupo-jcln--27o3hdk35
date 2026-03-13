import { Unit } from '@/types'

export const UNITS: Unit[] = [
  { id: 'acai', name: 'Açaí com Chocolate', shortName: 'Açaí', color: 'bg-purple-600' },
  { id: 'broiler', name: 'Broiler', shortName: 'Broiler', color: 'bg-orange-600' },
  { id: 'rits', name: 'Rits', shortName: 'Rits', color: 'bg-blue-600' },
  { id: 'tocantto', name: 'Tocantto', shortName: 'Tocantto', color: 'bg-teal-600' },
  { id: 'boteco', name: 'Boteco Broiler', shortName: 'Boteco', color: 'bg-yellow-600' },
  { id: 'office', name: 'Escritório JCLN', shortName: 'Escritório', color: 'bg-slate-800' },
]

export const getUnitById = (id: string) => UNITS.find((u) => u.id === id) || UNITS[0]
