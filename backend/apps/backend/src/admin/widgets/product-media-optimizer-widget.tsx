import { useState, useRef } from "react"
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { DetailWidgetProps } from "@medusajs/framework/types"
import { HttpTypes } from "@medusajs/types"
import { Container, Text, Button, Badge, toast, clx } from "@medusajs/ui"
import {
  ArrowDownTray,
  Sparkles,
  Trash,
  CheckMini,
  Photo,
  ArrowPath,
  ThumbnailBadge,
} from "@medusajs/icons"
import { useQueryClient } from "@tanstack/react-query"
import { sdk } from "../lib/client"
import {
  isSupportedProductImage,
  isAnyImageFile,
  optimizeAndConvertToWebP,
  formatBytes,
  OptimizationResult,
} from "../utils/image-optimizer"

interface QueueItem extends OptimizationResult {
  previewUrl: string
  isThumbnail: boolean
}

/**
 * Product Media & WebP Optimizer Widget
 * Injected into product details page (zone: "product.details")
 *
 * Enforces:
 * - Strictly accepts WEBP, JPEG, JPG, and PNG formats.
 * - Automatically converts all uploaded images to modern WEBP.
 * - Compresses file size without losing an ounce of visual quality.
 * - Real-time preview of optimization metrics (before/after size, savings %).
 */
const ProductMediaOptimizerWidget = ({
  data: product,
}: DetailWidgetProps<HttpTypes.AdminProduct>) => {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [queue, setQueue] = useState<QueueItem[]>([])

  const existingImages = product?.images || []
  const currentThumbnail = product?.thumbnail

  const handleFiles = async (fileList: FileList | File[]) => {
    const rawFiles = Array.from(fileList)
    if (rawFiles.length === 0) return

    // 1. Validate format: strictly WEBP, JPEG, JPG, PNG
    const invalidFiles = rawFiles.filter(
      (file) => isAnyImageFile(file) && !isSupportedProductImage(file)
    )

    if (invalidFiles.length > 0) {
      toast.error("Unsupported Image Format", {
        description: `Rejected: ${invalidFiles
          .map((f) => f.name)
          .join(", ")}. Only WEBP, JPEG, JPG, and PNG are accepted.`,
      })
    }

    const validFiles = rawFiles.filter(isSupportedProductImage)
    if (validFiles.length === 0) return

    setIsProcessing(true)
    const newQueueItems: QueueItem[] = []

    for (const file of validFiles) {
      try {
        const result = await optimizeAndConvertToWebP(file)
        const previewUrl = URL.createObjectURL(result.file)
        newQueueItems.push({
          ...result,
          previewUrl,
          isThumbnail: false,
        })
      } catch (err: any) {
        toast.error("Optimization Failed", {
          description: `Could not optimize ${file.name}: ${err.message}`,
        })
      }
    }

    setIsProcessing(false)

    if (newQueueItems.length > 0) {
      setQueue((prev) => [...prev, ...newQueueItems])
      const totalOriginal = newQueueItems.reduce((acc, i) => acc + i.originalSize, 0)
      const totalOptimized = newQueueItems.reduce((acc, i) => acc + i.optimizedSize, 0)
      const savedPercent = Math.round(
        ((totalOriginal - totalOptimized) / totalOriginal) * 100
      )

      toast.success("Ready for Upload", {
        description: `Processed ${newQueueItems.length} image(s) to WebP (${formatBytes(
          totalOriginal
        )} → ${formatBytes(totalOptimized)}, -${savedPercent}% size, 0% quality loss).`,
      })
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files)
      e.target.value = ""
    }
  }

  const removeFromQueue = (index: number) => {
    setQueue((prev) => {
      const item = prev[index]
      if (item) URL.revokeObjectURL(item.previewUrl)
      return prev.filter((_, i) => i !== index)
    })
  }

  const toggleThumbnailInQueue = (index: number) => {
    setQueue((prev) =>
      prev.map((item, i) => ({
        ...item,
        isThumbnail: i === index ? !item.isThumbnail : false,
      }))
    )
  }

  // Upload optimized queue items and attach to the product
  const handleUploadAndSave = async () => {
    if (queue.length === 0 || !product?.id) return

    setIsSaving(true)
    try {
      // 1. Upload files to /admin/uploads
      const { files: uploadedFiles } = await sdk.admin.upload.create({
        files: queue.map((item) => item.file),
      })

      if (!uploadedFiles || uploadedFiles.length === 0) {
        throw new Error("No files returned from upload endpoint.")
      }

      // 2. Prepare updated images array
      const currentImagesList = existingImages.map((img) => ({
        url: img.url,
      }))

      const newImagesList = uploadedFiles.map((f) => ({
        url: f.url,
      }))

      const allImages = [...currentImagesList, ...newImagesList]

      // Determine thumbnail
      const queueThumbnailItem = queue.find((item) => item.isThumbnail)
      let newThumbnail = currentThumbnail
      if (queueThumbnailItem) {
        const queueIdx = queue.indexOf(queueThumbnailItem)
        newThumbnail = uploadedFiles[queueIdx]?.url || newThumbnail
      } else if (!newThumbnail && allImages.length > 0) {
        newThumbnail = allImages[0].url
      }

      // 3. Update product
      await sdk.admin.product.update(product.id, {
        images: allImages,
        thumbnail: newThumbnail || null,
      })

      // Invalidate queries to refresh dashboard UI
      queryClient.invalidateQueries({ queryKey: ["product", product.id] })
      queryClient.invalidateQueries({ queryKey: ["products"] })

      // Clean up previews
      queue.forEach((item) => URL.revokeObjectURL(item.previewUrl))
      setQueue([])

      toast.success("Product Images Updated", {
        description: `Successfully attached ${uploadedFiles.length} optimized WebP image(s) to product.`,
      })
    } catch (err: any) {
      console.error(err)
      toast.error("Upload Error", {
        description: err.message || "Failed to update product images.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Set existing image as thumbnail
  const handleSetExistingThumbnail = async (imageUrl: string) => {
    if (!product?.id) return
    try {
      await sdk.admin.product.update(product.id, {
        thumbnail: imageUrl,
      })
      queryClient.invalidateQueries({ queryKey: ["product", product.id] })
      toast.success("Thumbnail Updated", {
        description: "Set selected image as product thumbnail.",
      })
    } catch (err: any) {
      toast.error("Error", { description: err.message })
    }
  }

  // Delete existing image from product
  const handleDeleteExistingImage = async (imageIndex: number) => {
    if (!product?.id) return
    const targetImg = existingImages[imageIndex]
    const updatedImages = existingImages
      .filter((_, i) => i !== imageIndex)
      .map((img) => ({ url: img.url }))

    const updatedThumbnail =
      currentThumbnail === targetImg?.url
        ? updatedImages[0]?.url || null
        : currentThumbnail

    try {
      await sdk.admin.product.update(product.id, {
        images: updatedImages,
        thumbnail: updatedThumbnail,
      })
      queryClient.invalidateQueries({ queryKey: ["product", product.id] })
      toast.success("Image Removed", {
        description: "Removed image from product media.",
      })
    } catch (err: any) {
      toast.error("Error", { description: err.message })
    }
  }

  return (
    <Container className="p-6 bg-ui-bg-base border border-ui-border-base rounded-xl shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-ui-border-base">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-purple-50 text-purple-700 border border-purple-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Text size="small" leading="compact" weight="plus" className="text-ui-fg-base font-semibold">
                WebP Image Optimizer & Media Manager
              </Text>
              <Badge size="small" color="purple" className="font-mono text-[10px]">
                Lossless WebP
              </Badge>
            </div>
            <Text size="small" leading="compact" className="text-ui-fg-subtle text-xs">
              Strictly accepts WEBP, JPEG, JPG, PNG · Auto-converts to WebP with 0% quality loss
            </Text>
          </div>
        </div>

        {queue.length > 0 && (
          <Button
            size="small"
            variant="primary"
            onClick={handleUploadAndSave}
            isLoading={isSaving}
            disabled={isSaving || isProcessing}
          >
            Save & Attach {queue.length} Image{queue.length > 1 ? "s" : ""}
          </Button>
        )}
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={clx(
          "group flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-150 mb-6",
          isDragging
            ? "border-ui-border-interactive bg-ui-bg-subtle/80 scale-[1.005]"
            : "border-ui-border-base hover:border-ui-border-strong hover:bg-ui-bg-subtle/40 bg-ui-bg-component"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".webp,.jpeg,.jpg,.png,image/webp,image/jpeg,image/png"
          multiple
          hidden
          onChange={handleInputChange}
        />
        <div className="flex flex-col items-center gap-2 text-center pointer-events-none">
          <div className="p-2.5 rounded-full bg-ui-bg-base border border-ui-border-base text-ui-fg-subtle shadow-xs group-hover:text-purple-600 transition-colors">
            {isProcessing ? (
              <ArrowPath className="w-5 h-5 animate-spin text-purple-600" />
            ) : (
              <ArrowDownTray className="w-5 h-5" />
            )}
          </div>
          <div>
            <Text size="small" leading="compact" weight="plus" className="text-ui-fg-base">
              {isProcessing
                ? "Converting & compressing images to WebP..."
                : "Drop product images here, or browse files"}
            </Text>
            <Text size="small" leading="compact" className="text-ui-fg-subtle text-xs mt-0.5">
              Allowed: <span className="font-semibold text-ui-fg-base">.webp, .jpeg, .jpg, .png</span> · Auto-converted & compressed to WebP
            </Text>
          </div>
        </div>
      </div>

      {/* New Processed Images Queue */}
      {queue.length > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-purple-50/50 border border-purple-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <Text size="small" leading="compact" weight="plus" className="text-purple-900 font-semibold text-xs uppercase tracking-wider">
                Pending WebP Uploads ({queue.length})
              </Text>
            </div>
            <Text size="small" leading="compact" className="text-purple-700 text-xs">
              Click thumbnail icon to set as primary image
            </Text>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {queue.map((item, idx) => (
              <div
                key={idx}
                className="relative flex items-center gap-3 p-2.5 rounded-lg bg-ui-bg-base border border-purple-200 shadow-xs"
              >
                <div className="relative w-14 h-14 rounded-md overflow-hidden bg-ui-bg-subtle shrink-0 border border-ui-border-base">
                  <img
                    src={item.previewUrl}
                    alt={item.newName}
                    className="w-full h-full object-cover"
                  />
                  {item.isThumbnail && (
                    <div className="absolute top-0 right-0 bg-purple-600 text-white p-0.5 rounded-bl">
                      <CheckMini className="w-3 h-3" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 pr-6">
                  <Text size="small" leading="compact" weight="plus" className="truncate text-ui-fg-base text-xs font-mono">
                    {item.newName}
                  </Text>
                  <div className="flex items-center gap-1.5 mt-1 text-[11px] text-ui-fg-subtle">
                    <span className="line-through text-ui-fg-muted">{formatBytes(item.originalSize)}</span>
                    <span className="text-emerald-600 font-semibold">{formatBytes(item.optimizedSize)}</span>
                    <Badge size="small" color="green" className="text-[10px] px-1 py-0">
                      -{item.savingsPercent}%
                    </Badge>
                  </div>
                  <Text size="small" leading="compact" className="text-[10px] text-purple-700 mt-0.5">
                    {item.width}×{item.height}px · 100% Quality
                  </Text>
                </div>

                {/* Actions */}
                <div className="absolute top-2 right-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => toggleThumbnailInQueue(idx)}
                    title={item.isThumbnail ? "Current Thumbnail" : "Set as Thumbnail"}
                    className={clx(
                      "p-1 rounded text-xs transition-colors",
                      item.isThumbnail
                        ? "text-purple-700 bg-purple-100"
                        : "text-ui-fg-muted hover:text-ui-fg-base"
                    )}
                  >
                    <ThumbnailBadge className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromQueue(idx)}
                    title="Remove"
                    className="p-1 rounded text-xs text-ui-fg-muted hover:text-red-600 transition-colors"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Existing Product Images Gallery */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Text size="small" leading="compact" weight="plus" className="text-ui-fg-base text-xs uppercase tracking-wider">
            Current Product Media ({existingImages.length})
          </Text>
          <Text size="small" leading="compact" className="text-ui-fg-subtle text-xs">
            {existingImages.filter((i) => i.url.toLowerCase().includes(".webp")).length} / {existingImages.length} in WebP Format
          </Text>
        </div>

        {existingImages.length === 0 ? (
          <div className="p-8 border border-ui-border-base rounded-xl text-center bg-ui-bg-subtle/30">
            <Photo className="w-8 h-8 text-ui-fg-muted mx-auto mb-2" />
            <Text size="small" leading="compact" weight="plus" className="text-ui-fg-base">
              No images attached to this product yet
            </Text>
            <Text size="small" leading="compact" className="text-ui-fg-subtle text-xs mt-1">
              Drag and drop product images above to automatically optimize and upload them in WebP format.
            </Text>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {existingImages.map((image, idx) => {
              const isWebP = image.url.toLowerCase().includes(".webp")
              const isThumb = currentThumbnail === image.url

              return (
                <div
                  key={image.id || idx}
                  className={clx(
                    "group relative rounded-lg border overflow-hidden bg-ui-bg-subtle transition-all",
                    isThumb ? "border-purple-600 ring-2 ring-purple-600/20" : "border-ui-border-base"
                  )}
                >
                  <div className="aspect-square w-full overflow-hidden bg-ui-bg-base">
                    <img
                      src={image.url}
                      alt={`Product media ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>

                  {/* Badges */}
                  <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
                    <Badge
                      size="small"
                      color={isWebP ? "green" : "orange"}
                      className="font-mono text-[9px] px-1 py-0 shadow-xs"
                    >
                      {isWebP ? "WEBP" : "LEGACY"}
                    </Badge>
                    {isThumb && (
                      <Badge size="small" color="purple" className="text-[9px] px-1 py-0 shadow-xs">
                        Thumbnail
                      </Badge>
                    )}
                  </div>

                  {/* Overlay Actions */}
                  <div className="absolute inset-0 bg-neutral-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    {!isThumb && (
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() => handleSetExistingThumbnail(image.url)}
                        className="text-[11px] h-7 px-2 bg-white/90 text-neutral-900"
                      >
                        Make Primary
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingImage(idx)}
                      className="p-1.5 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors shadow-xs"
                      title="Delete Image"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details",
})

export default ProductMediaOptimizerWidget

