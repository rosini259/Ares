import { useRef, useState } from 'react'
import { ImageIcon, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MAX_IMAGE_FILE_BYTES, readFileAsDataUrl } from '@/lib/imageFile'

interface PhotoDropzoneProps {
  previewUrl: string | null
  onFile: (dataUrl: string) => void
  onError: (message: string | null) => void
}

export function PhotoDropzone({ previewUrl, onFile, onError }: PhotoDropzoneProps) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)

  async function handleFile(file: File): Promise<void> {
    onError(null)
    if (!file.type.startsWith('image/')) {
      onError(t('progress:dropzone.notImage'))
      return
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      onError(t('progress:dropzone.tooLarge'))
      return
    }
    try {
      const dataUrl = await readFileAsDataUrl(file)
      onFile(dataUrl)
    } catch {
      onError(t('progress:dropzone.readFailed'))
    }
  }

  function openPicker(): void {
    inputRef.current?.click()
  }

  function handleDrop(event: React.DragEvent<HTMLButtonElement>): void {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files[0]
    if (file) void handleFile(file)
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={t('progress:dropzone.fileAria')}
        onChange={async (event) => {
          const file = event.target.files?.[0]
          if (file) await handleFile(file)
          if (inputRef.current) inputRef.current.value = ''
        }}
      />
      <button
        type="button"
        onClick={openPicker}
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setDragActive(false)
        }}
        className={`focus-ring flex w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-6 text-center transition-colors ${
          dragActive
            ? 'border-accent bg-accent/10'
            : 'border-border hover:border-accent/50 hover:bg-muted/50'
        }`}
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={t('progress:dropzone.previewAlt')}
            className="max-h-48 w-auto rounded-md object-contain"
          />
        ) : (
          <>
            <span className="bg-muted mb-2 grid h-10 w-10 place-items-center rounded-full">
              {dragActive ? (
                <Upload className="text-accent-text h-5 w-5" aria-hidden="true" strokeWidth={1.5} />
              ) : (
                <ImageIcon
                  className="text-muted-foreground h-5 w-5"
                  aria-hidden="true"
                  strokeWidth={1.5}
                />
              )}
            </span>
            <span className="text-sm font-medium">{t('progress:dropzone.prompt')}</span>
            <span className="text-muted-foreground text-xs">{t('progress:dropzone.hint')}</span>
          </>
        )}
        {previewUrl && (
          <span className="text-muted-foreground mt-2 text-xs">
            {t('progress:dropzone.replace')}
          </span>
        )}
      </button>
    </div>
  )
}
