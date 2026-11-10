import { useState, useEffect } from "react"
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Text, Button, Input, Select, toast, Badge } from "@medusajs/ui"
import {
  TruckFast,
  ArrowUpRightOnBox,
  CheckCircle,
  PencilSquare,
  ArrowPath,
  SquareTwoStack,
  DocumentText,
} from "@medusajs/icons"
import {
  INDIAN_COURIERS,
  SUPPLIER_ORIGIN,
  isValidPinCode,
} from "../utils/india-standards"

interface OrderAddress {
  province?: string
  city?: string
  postal_code?: string
  address_1?: string
}

interface OrderData {
  id: string
  display_id?: number | string
  shipping_address?: OrderAddress
  metadata?: Record<string, any>
}

/**
 * Indian Domestic Logistics & Courier Dispatch Widget (Medusa Admin)
 * Primary Partner: Shree Tirupati Courier Services
 * Injected into order details sidebar (zone: "order.details.side.after")
 */
const IndianCourierDispatchWidget = ({ data }: { data: OrderData }) => {
  const pinCode = data?.shipping_address?.postal_code || ""
  const isPinValid = isValidPinCode(pinCode)
  const destinationCity =
    data?.shipping_address?.city || data?.shipping_address?.province || "India"

  // State management
  const [selectedCourierId, setSelectedCourierId] = useState<string>(
    (data?.metadata?.courier_id as string) || "tirupati"
  )
  const [awbNumber, setAwbNumber] = useState<string>(
    (data?.metadata?.awb_number as string) || ""
  )
  const [dispatchedAt, setDispatchedAt] = useState<string | null>(
    (data?.metadata?.dispatched_at as string) || null
  )
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [isEditing, setIsEditing] = useState<boolean>(!data?.metadata?.awb_number)

  const activeCourier =
    INDIAN_COURIERS.find((c) => c.id === selectedCourierId) || INDIAN_COURIERS[0]

  // Sync state if order metadata updates
  useEffect(() => {
    if (data?.metadata?.awb_number) {
      setAwbNumber(data.metadata.awb_number)
      setDispatchedAt(data.metadata.dispatched_at || null)
      setSelectedCourierId(data.metadata.courier_id || "tirupati")
      setIsEditing(false)
    }
  }, [data?.metadata])

  // Save AWB to Medusa Database
  const handleSaveDispatch = async () => {
    const cleanAwb = awbNumber.trim()
    if (!cleanAwb) {
      toast.error("Enter AWB Number", {
        description: "Please enter the consignment or docket number from the Tirupati slip.",
      })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch(`/admin/orders/${data.id}/dispatch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          awb_number: cleanAwb,
          courier_id: selectedCourierId,
          courier_name: activeCourier.name,
        }),
      })

      const resData = await response.json()

      if (!response.ok) {
        throw new Error(resData.message || "Failed to update consignment dispatch.")
      }

      setDispatchedAt(resData.data?.dispatchedAt || new Date().toISOString())
      setIsEditing(false)

      toast.success("Consignment Dispatched", {
        description: `AWB #${cleanAwb} linked via ${activeCourier.name}.`,
      })
    } catch (err: any) {
      toast.error("Save Failed", {
        description: err.message || "Could not persist AWB to order.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Open live storefront tracking page
  const handleOpenStorefrontTracker = () => {
    if (!awbNumber.trim()) return
    const url = `https://beyondhumansshop.com/track-order?awb=${encodeURIComponent(awbNumber.trim())}`
    window.open(url, "_blank")
  }

  // Copy tracking link for customer messaging
  const handleCopyCustomerLink = () => {
    if (!awbNumber.trim()) return
    const url = `https://beyondhumansshop.com/track-order?awb=${encodeURIComponent(awbNumber.trim())}`
    navigator.clipboard.writeText(url)
    toast.success("Tracking Link Copied", {
      description: "Direct customer tracking link copied to clipboard.",
    })
  }

  // Print 4x6 Thermal Shipping Label
  const handlePrintShippingLabel = () => {
    window.open(`/admin/orders/${data.id}/label`, "_blank")
  }

  // Print Sample Test Label (for Helett H30C printer calibration)
  const handlePrintSampleLabel = () => {
    window.open(`/admin/orders/sample/label`, "_blank")
  }

  return (
    <Container className="p-4 bg-ui-bg-base border border-ui-border-base rounded-xl shadow-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3 pb-3 border-b border-ui-border-base">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-ui-bg-subtle text-[#580D1A] border border-ui-border-base">
            <TruckFast className="w-5 h-5" />
          </div>
          <div>
            <Text
              size="small"
              leading="compact"
              weight="plus"
              className="text-ui-fg-base font-semibold tracking-tight"
            >
              Indian Domestic Dispatch
            </Text>
            <Text size="small" leading="compact" className="text-ui-fg-subtle text-xs">
              Primary: Shree Tirupati Courier
            </Text>
          </div>
        </div>
        <Badge size="small" color={isPinValid ? "green" : "orange"}>
          {isPinValid ? `PIN: ${pinCode}` : "Verify PIN"}
        </Badge>
      </div>

      {/* Destination & Origin Routing Pill */}
      <div className="p-2.5 mb-3 bg-ui-bg-subtle/70 rounded-lg border border-ui-border-base/60 text-xs space-y-1 font-mono">
        <div className="flex justify-between items-center text-ui-fg-subtle">
          <span>Origin Hub:</span>
          <span className="text-ui-fg-base font-medium">Chandigarh (160017)</span>
        </div>
        <div className="flex justify-between items-center text-ui-fg-subtle">
          <span>Destination:</span>
          <span className="text-ui-fg-base font-medium truncate max-w-[170px]">
            {destinationCity} {pinCode ? `· ${pinCode}` : ""}
          </span>
        </div>
        <div className="flex justify-between items-center text-ui-fg-subtle">
          <span>Avg. Transit:</span>
          <span className="text-[#580D1A] font-semibold">{activeCourier.avgTransitDays}</span>
        </div>
      </div>

      {/* Dispatched View or Input View */}
      {!isEditing && awbNumber ? (
        <div className="space-y-3 pt-1">
          {/* Confirmed Dispatch Badge */}
          <div className="p-3 bg-emerald-50/80 border border-emerald-200/90 rounded-xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-800 font-semibold text-[11px]">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Dispatched</span>
              </span>
              <Badge size="xsmall" color="green">
                {activeCourier.name.split(" ")[0]}
              </Badge>
            </div>

            <div className="flex items-baseline justify-between pt-1 font-mono">
              <span className="text-[10px] text-emerald-700 uppercase tracking-wider">AWB Docket:</span>
              <span className="text-xs font-bold text-emerald-950 tracking-wider">
                {awbNumber}
              </span>
            </div>

            {dispatchedAt && (
              <div className="text-[10px] text-emerald-700/80 pt-0.5">
                Shipped: {new Date(dispatchedAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            )}
          </div>

          {/* Print 4x6 Label Primary Button */}
          <Button
            size="small"
            variant="primary"
            className="w-full flex items-center justify-center gap-1.5 bg-[#580D1A] hover:bg-[#430913] text-white"
            onClick={handlePrintShippingLabel}
            title="Print 4x6 Thermal Shipping Label on Helett H30C"
          >
            <DocumentText className="w-4 h-4" />
            <span>Print 4×6 Shipping Label</span>
          </Button>

          {/* Action Row */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="small"
              variant="secondary"
              className="w-full flex items-center justify-center gap-1.5 text-xs"
              onClick={handleOpenStorefrontTracker}
              title="Open Live Tracking Radar"
            >
              <span>Live Radar</span>
              <ArrowUpRightOnBox className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="small"
              variant="secondary"
              className="w-full flex items-center justify-center gap-1.5 text-xs"
              onClick={handleCopyCustomerLink}
              title="Copy Customer Tracking URL"
            >
              <span>Copy Link</span>
              <SquareTwoStack className="w-3.5 h-3.5" />
            </Button>
          </div>

          {/* Edit AWB button */}
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="w-full text-center text-[11px] text-ui-fg-muted hover:text-[#580D1A] transition-colors py-1 flex items-center justify-center gap-1"
          >
            <PencilSquare className="w-3 h-3" />
            <span>Edit / Reassign AWB</span>
          </button>
        </div>
      ) : (
        /* Edit / Enter AWB Form */
        <div className="space-y-3">
          {/* Courier Partner Selection */}
          <div>
            <label className="text-[11px] font-semibold text-ui-fg-subtle uppercase tracking-wider block mb-1">
              Shipping Partner
            </label>
            <Select
              value={selectedCourierId}
              onValueChange={setSelectedCourierId}
              size="small"
            >
              <Select.Trigger>
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                {INDIAN_COURIERS.map((c) => (
                  <Select.Item key={c.id} value={c.id}>
                    {c.name}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
          </div>

          {/* AWB Number Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-ui-fg-subtle uppercase tracking-wider">
                Enter AWB / Docket Number
              </label>
              {awbNumber && (
                <span className="text-[10px] text-ui-fg-muted font-mono">
                  {awbNumber.length} digits
                </span>
              )}
            </div>
            <Input
              size="small"
              placeholder="e.g. 5200384910"
              value={awbNumber}
              onChange={(e) => setAwbNumber(e.target.value.trim().toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleSaveDispatch()
                }
              }}
              className="font-mono text-xs tracking-wider"
              autoFocus={isEditing}
            />
            <p className="text-[10px] text-ui-fg-subtle mt-1">
              Type the 10–12 digit barcode number from the parcel slip and click Save.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <Button
              size="small"
              variant="primary"
              disabled={isSaving || !awbNumber.trim()}
              className="w-full flex items-center justify-center gap-1.5 bg-[#580D1A] hover:bg-[#430913] text-white disabled:opacity-50"
              onClick={handleSaveDispatch}
            >
              {isSaving ? (
                <>
                  <ArrowPath className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to Order...</span>
                </>
              ) : (
                <span>Save & Assign AWB</span>
              )}
            </Button>
            {dispatchedAt && (
              <Button
                size="small"
                variant="secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            )}
          </div>

          {/* Print Label Option Before Dispatch */}
          <Button
            size="small"
            variant="secondary"
            className="w-full flex items-center justify-center gap-1.5 text-xs text-ui-fg-subtle hover:text-ui-fg-base"
            onClick={handlePrintShippingLabel}
            title="Print 4x6 Label with customer address before dispatching"
          >
            <DocumentText className="w-3.5 h-3.5" />
            <span>Print 4×6 Shipping Label</span>
          </Button>
        </div>
      )}

      {/* Sample Print Trigger for Helett H30C Calibration */}
      <div className="pt-2.5 mt-3 border-t border-ui-border-base/70 flex items-center justify-between text-[10px] text-ui-fg-muted font-mono">
        <span>Thermal 4×6 H30C</span>
        <button
          type="button"
          onClick={handlePrintSampleLabel}
          className="text-[#580D1A] hover:underline font-semibold"
          title="Print a generic sample test label to calibrate the Helett H30C printer"
        >
          Print Sample Test Label →
        </button>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.details.side.after",
})

export default IndianCourierDispatchWidget
