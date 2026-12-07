import { useState } from "react"
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Text, Button, Input, toast, Badge } from "@medusajs/ui"
import {
  TruckFast,
  DocumentText,
  ArrowUpRightOnBox,
  CheckCircle,
} from "@medusajs/icons"

/**
 * 4x6 Shipping Label Station Widget
 * Injected directly into the main Orders tab (/app/orders)
 * Position: "order.list.before" (top of orders list)
 */
const OrderListShippingLabelWidget = () => {
  const [orderQuery, setOrderQuery] = useState("")

  // 1-Click Sample Test Label Print for Helett H30C printer
  const handlePrintSample = () => {
    window.open("/admin/orders/sample/label", "_blank")
  }

  // Quick Print any order by entering order number
  const handlePrintByOrder = () => {
    const clean = orderQuery.trim().replace(/^#/, "")
    if (!clean) {
      toast.error("Enter Order Number", {
        description: "Please type an order number (e.g. 10492 or BH-ORD-...) to print its label.",
      })
      return
    }
    window.open(`/admin/orders/${encodeURIComponent(clean)}/label`, "_blank")
  }

  return (
    <Container className="p-4 mb-4 bg-ui-bg-base border border-ui-border-base rounded-xl shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Column: Station Info */}
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-ui-bg-subtle text-[#580D1A] border border-ui-border-base shrink-0">
            <TruckFast className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Text size="base" weight="plus" className="text-ui-fg-base font-semibold tracking-tight">
                4×6 Thermal Shipping Label Station
              </Text>
              <Badge size="xsmall" color="green">
                Helett H30C Ready
              </Badge>
            </div>
            <Text size="small" className="text-ui-fg-subtle text-xs mt-0.5">
              Shree Tirupati Courier · Direct Thermal 100×150mm Sticker Dispatch
            </Text>
          </div>
        </div>

        {/* Right Column: Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Order Label Print Input */}
          <div className="flex items-center gap-1.5">
            <Input
              size="small"
              placeholder="Order # (e.g. 1 or BH-ORD-...)"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handlePrintByOrder()
                }
              }}
              className="w-48 font-mono text-xs"
            />
            <Button
              size="small"
              variant="secondary"
              className="flex items-center gap-1 text-xs shrink-0"
              onClick={handlePrintByOrder}
              disabled={!orderQuery.trim()}
              title="Print 4x6 label for this specific order"
            >
              <DocumentText className="w-3.5 h-3.5" />
              <span>Print Label</span>
            </Button>
          </div>

          <div className="h-5 w-px bg-ui-border-base hidden sm:block" />

          {/* 1-Click Sample Test Print Button */}
          <Button
            size="small"
            variant="primary"
            className="flex items-center gap-1.5 bg-[#580D1A] hover:bg-[#430913] text-white shrink-0 shadow-xs"
            onClick={handlePrintSample}
            title="Print a generic sample test label to calibrate the Helett H30C"
          >
            <DocumentText className="w-4 h-4" />
            <span>Print Sample 4×6 Test Label</span>
          </Button>
        </div>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.list.before",
})

export default OrderListShippingLabelWidget

