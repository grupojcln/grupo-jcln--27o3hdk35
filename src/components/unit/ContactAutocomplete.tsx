import { useState, useRef, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import useSettingsStore from '@/stores/useSettingsStore'
import { cn } from '@/lib/utils'

interface ContactAutocompleteProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}

export function ContactAutocomplete({
  value,
  onChange,
  placeholder,
  className,
}: ContactAutocompleteProps) {
  const { contacts } = useSettingsStore()
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const filtered = contacts.filter((c) => c.name.toLowerCase().includes(value.toLowerCase()))

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('relative w-full', className)} ref={wrapperRef}>
      <Input
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <div className="absolute top-[calc(100%+4px)] left-0 z-50 w-full rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none max-h-60 overflow-y-auto animate-in fade-in-0 zoom-in-95">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
              onClick={() => {
                onChange(c.name)
                setOpen(false)
              }}
            >
              {c.name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
