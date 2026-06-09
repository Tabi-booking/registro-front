import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, FileText, Image, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getPresignedUrl, confirmUpload } from '../../../api/onboarding'
import type { DocumentType } from '../../../api/types'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { UI_STEP } from '../../../lib/stepFlow'
import { cn } from '../../../lib/utils'

interface UploadedFile {
  name: string
  size: number
  preview?: string
  storageKey?: string
  fileUrl?: string
  progress: number
  status: 'uploading' | 'done' | 'error'
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function DropZone({
  label,
  hint,
  accept,
  maxFiles,
  maxSizeMB,
  circle,
  files,
  onFiles,
  documentType,
}: {
  label: string
  hint: string
  accept: string
  maxFiles: number
  maxSizeMB: number
  circle?: boolean
  files: UploadedFile[]
  onFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>
  documentType: DocumentType
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  async function processFiles(rawFiles: FileList) {
    const remaining = maxFiles - files.length
    const selectedFiles = Array.from(rawFiles).slice(0, remaining)

    if (selectedFiles.length === 0) return

    const newEntries: UploadedFile[] = []
    for (const file of selectedFiles) {
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`"${file.name}" excede el tamaño máximo de ${maxSizeMB}MB`)
        continue
      }
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      newEntries.push({ name: file.name, size: file.size, preview, progress: 0, status: 'uploading' })
    }

    if (newEntries.length === 0) return

    const startIndex = files.length
    onFiles(prev => [...prev, ...newEntries])

    for (let i = 0; i < newEntries.length; i++) {
      const fileIndex = startIndex + i
      const rawFile = selectedFiles[i]
      try {
        const contentType = rawFile.type || 'application/octet-stream'
        const presignedRes = await getPresignedUrl({
          file_name: rawFile.name,
          content_type: contentType,
          document_type: documentType,
        })

        if (!presignedRes.success) {
          throw new Error('No se pudo obtener URL de subida')
        }

        const { upload_url, storage_key, fields } = presignedRes.data

        onFiles(prev => {
          const updated = [...prev]
          if (updated[fileIndex]) {
            updated[fileIndex] = { ...updated[fileIndex], progress: 30 }
          }
          return updated
        })

        await fetch(upload_url, {
          method: 'PUT',
          body: rawFile,
          headers: {
            'Content-Type': contentType,
            ...(fields ?? {}),
          },
        })

        const confirmRes = await confirmUpload({
          storage_key,
          file_name: rawFile.name,
          file_size: rawFile.size,
          mime_type: contentType,
          document_type: documentType,
        })

        if (!confirmRes.success) {
          throw new Error('No se pudo confirmar la subida')
        }

        onFiles(prev => {
          const updated = [...prev]
          if (updated[fileIndex]) {
            updated[fileIndex] = {
              ...updated[fileIndex],
              progress: 100,
              status: 'done',
              storageKey: storage_key,
              fileUrl: confirmRes.data.file_url,
            }
          }
          return updated
        })
      } catch {
        onFiles(prev => {
          const updated = [...prev]
          if (updated[fileIndex]) {
            updated[fileIndex] = { ...updated[fileIndex], status: 'error', progress: 0 }
          }
          return updated
        })
        toast.error(`Error al subir "${rawFile.name}"`)
      }
    }
  }

  function removeFile(index: number) {
    onFiles(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div>
      <label className="block text-sm font-medium text-[#1b2637] mb-2">{label}</label>
      <p className="text-xs text-[#6b7280] mb-3">{hint}</p>

      {files.length < maxFiles && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); processFiles(e.dataTransfer.files) }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'border-2 border-dashed rounded-xl p-4 sm:p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-150',
            dragging
              ? 'border-[#f55e57] bg-[#fff5f4]'
              : 'border-[#e8e6df] hover:border-[#f55e57]/50 hover:bg-[#fff5f4]/50'
          )}
        >
          <div className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center',
            dragging ? 'bg-[#f55e57]/15' : 'bg-[#f3f4f6]'
          )}>
            <Upload className={cn('w-5 h-5', dragging ? 'text-[#f55e57]' : 'text-[#6b7280]')} />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-[#374151]">
              Arrastra archivos aquí o <span className="text-[#f55e57]">haz clic</span>
            </p>
            <p className="text-xs text-[#6b7280] mt-0.5">Máximo {maxSizeMB}MB por archivo</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={maxFiles > 1}
            className="hidden"
            onChange={e => e.target.files && processFiles(e.target.files)}
          />
        </div>
      )}

      {files.length > 0 && (
        <div className={cn('mt-3', circle && files.length === 1 ? 'flex justify-center' : 'grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2')}>
          <AnimatePresence>
            {files.map((file, i) => (
              <motion.div
                key={`${file.name}-${i}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={cn(
                  'relative border border-[#e8e6df] bg-[#f9f9f9] overflow-hidden',
                  circle && files.length === 1 ? 'w-32 h-32 rounded-full' : 'rounded-xl'
                )}
              >
                {file.preview ? (
                  <img
                    src={file.preview}
                    alt={file.name}
                    className={cn('object-cover w-full', circle && files.length === 1 ? 'h-32' : 'h-24')}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5 p-3 h-24">
                    <FileText className="w-7 h-7 text-[#6b7280]" />
                    <span className="text-xs text-[#374151] text-center leading-tight truncate w-full px-1">{file.name}</span>
                    <span className="text-xs text-[#6b7280]">{formatBytes(file.size)}</span>
                  </div>
                )}

                {file.status === 'uploading' && (
                  <div className="absolute inset-x-0 bottom-0 bg-black/40 p-1">
                    <div className="bg-white/30 rounded-full h-1.5 overflow-hidden">
                      <motion.div
                        className="h-full bg-[#f55e57] rounded-full"
                        animate={{ width: `${file.progress}%` }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  </div>
                )}

                {file.status === 'done' && (
                  <div className="absolute top-1.5 left-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3.5 h-3.5 text-white" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-1.5 right-1.5 w-5 h-5 bg-[#1b2637]/70 rounded-full flex items-center justify-center hover:bg-[#f55e57] transition-colors"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

export function Step6Uploads() {
  const { submitStep, goToStep, completedSteps } = useOnboarding()
  const [logoFiles, setLogoFiles] = useState<UploadedFile[]>([])
  const [photoFiles, setPhotoFiles] = useState<UploadedFile[]>([])
  const [docFiles, setDocFiles] = useState<UploadedFile[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit() {
    setIsSubmitting(true)
    try {
      const data = {
        logo_key: logoFiles.find(f => f.storageKey)?.storageKey ?? null,
        cover_image_keys: photoFiles.map(f => f.storageKey).filter((key): key is string => Boolean(key)),
        document_keys: docFiles.map(f => f.storageKey).filter((key): key is string => Boolean(key)),
      }
      await submitStep(6, data)
      goToStep(UI_STEP.PLAN)
    } catch {
      // submitStep already shows toast
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <StepHeader
        step={6}
        title="Tu imagen de marca"
        subtitle="Sube tu logo, fotos y documentos (todos opcionales)"
      />

      <DropZone
        label="Logo del restaurante"
        hint="PNG, JPG o WEBP · Máximo 10MB · Se mostrará en tu perfil"
        accept="image/png,image/jpeg,image/webp"
        maxFiles={1}
        maxSizeMB={10}
        circle
        files={logoFiles}
        onFiles={setLogoFiles}
        documentType="logo"
      />

      <div className="border-t border-[#e8e6df]" />

      <DropZone
        label="Fotos del restaurante"
        hint={`JPG, PNG o WEBP · Hasta 5 imágenes · Máximo 10MB cada una · ${photoFiles.length}/5 subidas`}
        accept="image/png,image/jpeg,image/webp"
        maxFiles={5}
        maxSizeMB={10}
        files={photoFiles}
        onFiles={setPhotoFiles}
        documentType="cover"
      />

      <div className="border-t border-[#e8e6df]" />

      <DropZone
        label="Documentos"
        hint={`PDF o imagen · Hasta 3 documentos · Máximo 10MB cada uno · ${docFiles.length}/3 subidos`}
        accept="application/pdf,image/png,image/jpeg,image/webp"
        maxFiles={3}
        maxSizeMB={10}
        files={docFiles}
        onFiles={setDocFiles}
        documentType="business_doc"
      />

      <div className="bg-[#fff5f4] border border-[#f55e57]/15 rounded-xl p-4 flex items-start gap-3">
        <Image className="w-5 h-5 text-[#f55e57] shrink-0 mt-0.5" />
        <p className="text-sm text-[#374151]">
          Las imágenes y documentos son opcionales. Puedes agregarlos después desde tu panel de administración.
        </p>
      </div>

      <StepNavigation
        onBack={() => goToStep(UI_STEP.FEATURES)}
        isLoading={isSubmitting}
        onNext={handleSubmit}
        showSaveDraft={completedSteps.includes(6)}
      />
    </div>
  )
}
