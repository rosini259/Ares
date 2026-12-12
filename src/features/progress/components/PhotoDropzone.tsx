import type { ReactElement } from 'react'
import { useRef, useState } from 'react'
import { ImageIcon, Upload } from 'lucide-react'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result === 'string') {
        resolve(result)
        return
      }
      reject(new Error('Failed to read file'))
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

interface PhotoDropzoneProps {
  previewUrl: string | null
  onFile: (dataUrl: string) => void
  onError: (message: string | null) => void
}

export function PhotoDropzone({ previewUrl, onFile, onError }: PhotoDropzoneProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)

  async function handleFile(file: File): Promise<void> {
    onError(null)
    if (!file.type.startsWith('image/')) {
      onError('Please select an image file.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      onError('Image must be smaller than 8MB.')
      return
    }
    try {
      const dataUrl = await readFileAsDataUrl(file)
      onFile(dataUrl)
    } catch {
      onError('Failed to read image.')
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>): void {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files[0]
    if (file) void handleFile(file)
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(event) => {
        event.preventDefault()
        setDragActive(true)
      }}
      onDragLeave={(event) => {
        event.preventDefault()
        setDragActive(false)
      }}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          inputRef.current?.click()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Upload progress photo, drag and drop or click to browse"
      className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-6 text-center transition-colors ${dragActive ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50 hover:bg-muted/50'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          if (file) await handleFile(file)
          if (inputRef.current) inputRef.current.value = ''
        }}
        tabIndex={-1}
        aria-hidden="true"
      />
      {previewUrl ? (
        <img src={previewUrl} alt="Preview" className="max-h-48 w-auto rounded-md object-contain" />
      ) : (
        <>
          <div className="bg-muted mb-2 grid h-10 w-10 place-items-center rounded-full">
            {dragActive ? (
              <Upload className="text-accent-text h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
            ) : (
              <ImageIcon
                className="text-muted-foreground h-5 w-5"
                aria-hidden="true"
                strokeWidth={1.5}
              />
            )}
          </div>
          <p className="text-sm font-medium">Drag and drop a photo here, or click to browse</p>
          <p className="text-muted-foreground text-xs">PNG, JPG up to 8MB</p>
        </>
      )}
      {previewUrl && <p className="text-muted-foreground mt-2 text-xs">Click or drop to replace</p>}
    </div>
  )
}
