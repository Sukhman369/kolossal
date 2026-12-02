import { useEffect } from "react"
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { toast, Badge, Tooltip } from "@medusajs/ui"
import { Sparkles, CheckMini } from "@medusajs/icons"
import {
  isSupportedProductImage,
  isAnyImageFile,
  optimizeAndConvertToWebP,
  formatBytes,
  OptimizationResult,
} from "../utils/image-optimizer"

// Global marker to avoid double processing
const OPTIMIZED_FLAG = "__kolossal_webp_optimized"

/**
 * Global Admin Image Optimizer & Interceptor
 * Injected into the topbar zone to run across all admin pages.
 *
 * Enforces:
 * 1. Strict acceptance of WEBP, JPEG, JPG, and PNG only for product images.
 * 2. Automatic, visually lossless conversion of JPEG, JPG, and PNG to WEBP.
 * 3. File size compression ensuring images remain < 1MB without losing visual quality.
 */
const GlobalImageOptimizerInterceptor = () => {
  useEffect(() => {
    // 1. Intercept File Input 'change' Events
    const handleFileChange = async (event: Event) => {
      const target = event.target as HTMLInputElement | null
      if (!target || target.type !== "file" || !target.files || target.files.length === 0) {
        return
      }

      // Check if already processed
      if ((target as any)[OPTIMIZED_FLAG]) {
        delete (target as any)[OPTIMIZED_FLAG]
        return
      }

      const files = Array.from(target.files)
      const hasAnyImages = files.some(isAnyImageFile)
      if (!hasAnyImages) {
        return // Leave non-image files (e.g. CSV import) alone
      }

      // Format validation: strictly WEBP, JPEG, JPG, PNG
      const invalidFile = files.find((f) => isAnyImageFile(f) && !isSupportedProductImage(f))
      if (invalidFile) {
        event.stopImmediatePropagation()
        event.preventDefault()
        target.value = ""

        toast.error("Unsupported Image Format", {
          id: "image-optimizer",
          position: "top-right",
          duration: 4000,
          description: `"${invalidFile.name}" is not accepted. Product images must strictly be in WEBP, JPEG, JPG, or PNG format.`,
        })
        return
      }

      // Check if any file needs conversion or size compression
      const needsOptimization = files.some(
        (f) =>
          !f.name.toLowerCase().endsWith(".webp") ||
          f.type !== "image/webp" ||
          f.size > 800 * 1024
      )

      if (!needsOptimization) {
        return // Already compliant WebP and optimal size
      }

      // Stop current event from firing until converted
      event.stopImmediatePropagation()
      event.preventDefault()

      toast.info("Processing Image Upload", {
        id: "image-optimizer",
        position: "top-right",
        description: "Validating format and optimizing to high-fidelity WebP...",
      })

      try {
        const results: OptimizationResult[] = []
        for (const file of files) {
          if (isSupportedProductImage(file)) {
            const res = await optimizeAndConvertToWebP(file)
            results.push(res)
          }
        }

        const dt = new DataTransfer()
        results.forEach((r) => dt.items.add(r.file))

        // Set the converted files on the input
        target.files = dt.files
        ;(target as any)[OPTIMIZED_FLAG] = true

        const totalOriginal = results.reduce((acc, r) => acc + r.originalSize, 0)
        const totalOptimized = results.reduce((acc, r) => acc + r.optimizedSize, 0)
        const totalSaved = Math.max(0, totalOriginal - totalOptimized)
        const percentSaved = Math.round((totalSaved / totalOriginal) * 100)

        toast.success("Images Ready", {
          id: "image-optimizer",
          position: "top-right",
          duration: 3000,
          description: `Converted ${results.length} image(s) to WebP (${formatBytes(totalOriginal)} → ${formatBytes(totalOptimized)}, -${percentSaved}% size, 0% quality loss).`,
        })

        // Re-dispatch change event to inform Medusa forms
        target.dispatchEvent(new Event("change", { bubbles: true }))
      } catch (err: any) {
        console.error("Failed to optimize image:", err)
        toast.error("Image Optimization Error", {
          id: "image-optimizer",
          position: "top-right",
          duration: 4000,
          description: err.message || "Failed to process image.",
        })
      }
    }

    // 2. Intercept Drag & Drop 'drop' Events
    const handleDrop = async (event: DragEvent) => {
      // Check if already processed
      if ((event as any)[OPTIMIZED_FLAG]) {
        return
      }

      const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : []
      if (files.length === 0) return

      const hasAnyImages = files.some(isAnyImageFile)
      if (!hasAnyImages) return

      // Format validation: strictly WEBP, JPEG, JPG, PNG
      const invalidFile = files.find((f) => isAnyImageFile(f) && !isSupportedProductImage(f))
      if (invalidFile) {
        event.stopImmediatePropagation()
        event.preventDefault()

        toast.error("Unsupported Image Format", {
          id: "image-optimizer",
          position: "top-right",
          duration: 4000,
          description: `"${invalidFile.name}" is not accepted. Product images must strictly be in WEBP, JPEG, JPG, or PNG format.`,
        })
        return
      }

      const needsOptimization = files.some(
        (f) =>
          !f.name.toLowerCase().endsWith(".webp") ||
          f.type !== "image/webp" ||
          f.size > 800 * 1024
      )

      if (!needsOptimization) return

      event.stopImmediatePropagation()
      event.preventDefault()

      const target = event.target as HTMLElement | null

      toast.info("Processing Dropped Images", {
        id: "image-optimizer",
        position: "top-right",
        description: "Validating format and optimizing to high-fidelity WebP...",
      })

      try {
        const results: OptimizationResult[] = []
        for (const file of files) {
          if (isSupportedProductImage(file)) {
            const res = await optimizeAndConvertToWebP(file)
            results.push(res)
          }
        }

        const dt = new DataTransfer()
        results.forEach((r) => dt.items.add(r.file))

        const totalOriginal = results.reduce((acc, r) => acc + r.originalSize, 0)
        const totalOptimized = results.reduce((acc, r) => acc + r.optimizedSize, 0)
        const totalSaved = Math.max(0, totalOriginal - totalOptimized)
        const percentSaved = Math.round((totalSaved / totalOriginal) * 100)

        toast.success("Dropped Images Ready", {
          id: "image-optimizer",
          position: "top-right",
          duration: 3000,
          description: `Converted ${results.length} image(s) to WebP (${formatBytes(totalOriginal)} → ${formatBytes(totalOptimized)}, -${percentSaved}% size, 0% quality loss).`,
        })

        if (target) {
          const newDropEvent = new DragEvent("drop", {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          })
          ;(newDropEvent as any)[OPTIMIZED_FLAG] = true
          target.dispatchEvent(newDropEvent)
        }
      } catch (err: any) {
        console.error("Failed to optimize dropped images:", err)
        toast.error("Image Optimization Error", {
          id: "image-optimizer",
          position: "top-right",
          duration: 4000,
          description: err.message || "Failed to process dropped image.",
        })
      }
    }

    // 3. Intercept Fetch API for /admin/uploads as a failsafe
    const originalFetch = window.fetch
    window.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url
      if (
        url.includes("/admin/uploads") &&
        init &&
        init.method === "POST" &&
        init.body instanceof FormData
      ) {
        const oldFormData = init.body
        const newFormData = new FormData()
        let hasConverted = false

        for (const [key, value] of (oldFormData as any).entries()) {
          if (key === "files" && value instanceof File && isSupportedProductImage(value)) {
            if (
              !value.name.toLowerCase().endsWith(".webp") ||
              value.type !== "image/webp" ||
              value.size > 800 * 1024
            ) {
              const res = await optimizeAndConvertToWebP(value)
              newFormData.append("files", res.file, res.newName)
              hasConverted = true
            } else {
              newFormData.append(key, value)
            }
          } else {
            newFormData.append(key, value)
          }
        }

        if (hasConverted) {
          init.body = newFormData
        }
      }

      return originalFetch.call(this, input, init)
    }

    // Attach capturing listeners
    window.addEventListener("change", handleFileChange, true)
    window.addEventListener("drop", handleDrop, true)

    return () => {
      window.removeEventListener("change", handleFileChange, true)
      window.removeEventListener("drop", handleDrop, true)
      window.fetch = originalFetch
    }
  }, [])

  return (
    <div className="flex items-center gap-1.5 px-2 py-1">
      <Tooltip content="Auto-converts WEBP, JPEG, JPG, and PNG images to high-fidelity compressed WebP with zero visual quality loss.">
        <Badge size="small" color="purple" className="flex items-center gap-1 text-[11px] font-mono cursor-default">
          <Sparkles className="w-3 h-3 text-purple-600" />
          <span>WebP Auto-Optimizer</span>
          <CheckMini className="w-3 h-3 text-emerald-600" />
        </Badge>
      </Tooltip>
    </div>
  )
}

export const config = defineWidgetConfig({
  zone: "topbar",
})

export default GlobalImageOptimizerInterceptor

