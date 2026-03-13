import { useState, useEffect } from 'react'
import { getFileFromCloud } from '@/lib/cloudStorage'
import { cn } from '@/lib/utils'

interface CloudImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string
  version?: string
  fallbackText?: string
}

export function CloudImage({
  src,
  version,
  fallbackText,
  className,
  alt,
  ...props
}: CloudImageProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
    if (!src) {
      setObjectUrl(null)
      setIsLoading(false)
      return
    }

    let active = true
    let urlToRevoke: string | null = null
    setIsLoading(true)

    const load = async () => {
      if (src.startsWith('cloud-storage://')) {
        const blob = await getFileFromCloud(src)
        if (blob && active) {
          urlToRevoke = URL.createObjectURL(blob)
          // Append cache bust parameter
          setObjectUrl(`${urlToRevoke}#v=${version || ''}`)
        } else if (active) {
          setObjectUrl(null)
        }
      } else {
        if (active) {
          // Standard http url or base64
          if (src.startsWith('data:')) {
            setObjectUrl(src)
          } else {
            const separator = src.includes('?') ? '&' : '?'
            setObjectUrl(`${src}${version ? `${separator}v=${version}` : ''}`)
          }
        }
      }
      if (active) setIsLoading(false)
    }

    load()

    return () => {
      active = false
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke)
    }
  }, [src, version])

  if (isLoading) {
    return (
      <div
        className={cn(
          'animate-pulse bg-slate-100 dark:bg-zinc-800 flex items-center justify-center',
          className,
        )}
      >
        <span className="opacity-0">{fallbackText}</span>
      </div>
    )
  }

  if (!objectUrl || hasError) {
    return (
      <div
        className={cn(
          'bg-slate-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-slate-400',
          className,
        )}
      >
        {fallbackText?.charAt(0).toUpperCase() || '?'}
      </div>
    )
  }

  return (
    <img
      src={objectUrl}
      alt={alt || fallbackText}
      className={className}
      onError={() => setHasError(true)}
      {...props}
    />
  )
}
