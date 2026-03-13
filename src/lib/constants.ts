import { Unit } from '@/types'

// Pre-existing fictional units removed. The system is ready for real data.
export const UNITS: Unit[] = []

export const getUnitById = (id: string): Unit | null => {
  try {
    const saved = localStorage.getItem('jcln_units')
    if (saved) {
      const units: Unit[] = JSON.parse(saved)
      return units.find((u) => u.id === id) || units[0] || null
    }
  } catch (e) {
    // fail silently
  }
  return null
}
