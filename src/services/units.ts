import { supabase } from '@/lib/supabase/client'
import { Unit } from '@/types'

export const getUnits = async (): Promise<Unit[]> => {
  const { data, error } = await supabase
    .from('units')
    .select('*')
    .order('weight', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })

  if (error) throw error
  return data.map((d: any) => ({
    id: d.id,
    name: d.name,
    shortName: d.short_name,
    color: d.color,
    logo_url: d.logo_url,
    logo_versao: d.logo_versao,
    weight: d.weight,
  }))
}

export const createUnitApi = async (unit: Omit<Unit, 'id'>): Promise<Unit> => {
  const id = `unit-${Date.now()}`
  const { data, error } = await supabase
    .from('units')
    .insert([
      {
        id,
        name: unit.name,
        short_name: unit.shortName,
        color: unit.color,
        logo_url: unit.logo_url,
        logo_versao: unit.logo_versao,
        weight: unit.weight || 0,
      },
    ])
    .select()
    .single()
  if (error) throw error
  return {
    id: data.id,
    name: data.name,
    shortName: data.short_name,
    color: data.color,
    logo_url: data.logo_url,
    logo_versao: data.logo_versao,
    weight: data.weight,
  }
}

export const updateUnitApi = async (id: string, unit: Partial<Unit>): Promise<void> => {
  const updates: any = {}
  if (unit.name !== undefined) updates.name = unit.name
  if (unit.shortName !== undefined) updates.short_name = unit.shortName
  if (unit.color !== undefined) updates.color = unit.color
  if (unit.logo_url !== undefined) updates.logo_url = unit.logo_url
  if (unit.logo_versao !== undefined) updates.logo_versao = unit.logo_versao
  if (unit.weight !== undefined) updates.weight = unit.weight

  const { error } = await supabase.from('units').update(updates).eq('id', id)
  if (error) throw error
}

export const updateUnitWeightsApi = async (
  updates: { id: string; weight: number }[],
): Promise<void> => {
  // Execute updates in parallel to save the new order for all modified units
  await Promise.all(
    updates.map((u) => supabase.from('units').update({ weight: u.weight }).eq('id', u.id)),
  )
}

export const deleteUnitApi = async (id: string): Promise<void> => {
  const { error } = await supabase.from('units').delete().eq('id', id)
  if (error) throw error
}
