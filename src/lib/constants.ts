import { Unit } from '@/types'

export const UNITS: Unit[] = [
  {
    id: 'acai',
    name: 'Açaí com Chocolate',
    shortName: 'Açaí',
    color: 'bg-orange-500',
    logo: 'https://img.usecurling.com/i?q=chocolate&shape=fill&color=orange',
  },
  {
    id: 'broiler',
    name: 'Broiler',
    shortName: 'Broiler',
    color: 'bg-orange-600',
    logo: 'https://img.usecurling.com/i?q=fire&shape=fill&color=orange',
  },
  {
    id: 'rits',
    name: 'Rits',
    shortName: 'Rits',
    color: 'bg-orange-400',
    logo: 'https://img.usecurling.com/i?q=star&shape=fill&color=orange',
  },
  {
    id: 'tocantto',
    name: 'Tocantto',
    shortName: 'Tocantto',
    color: 'bg-orange-700',
    logo: 'https://img.usecurling.com/i?q=leaf&shape=fill&color=orange',
  },
  {
    id: 'boteco',
    name: 'Boteco Broiler',
    shortName: 'Boteco',
    color: 'bg-orange-300',
    logo: 'https://img.usecurling.com/i?q=beer&shape=fill&color=orange',
  },
  {
    id: 'office',
    name: 'Escritório JCLN',
    shortName: 'Escritório',
    color: 'bg-black',
    logo: 'https://img.usecurling.com/i?q=office&shape=fill&color=black',
  },
]

export const getUnitById = (id: string) => UNITS.find((u) => u.id === id) || UNITS[0]
