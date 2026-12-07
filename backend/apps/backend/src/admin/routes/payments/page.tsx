import { useState, useMemo } from "react"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Container,
  Heading,
  Text,
  Badge,
  Button,
  Table,
  Input,
  DropdownMenu,
  IconButton,
  toast,
  Toaster,
} from "@medusajs/ui"
import {
  CreditCard,
  ArrowPath,
  ArrowDownTray,
  SquareTwoStack,
  Trash,
  Phone,
  Envelope,
  ExclamationCircle,
  CheckCircle,
  ShoppingBag,
  EllipsisHorizontal,
} from "@medusajs/icons"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../../lib/client"

export interface PaymentAttemptRecord {
  txnid: string
  cartId?: string
  customer: {
    firstName: string
    lastName?: string
    email: string
    phone: string
    address?: string
    city?: string
    postalCode?: string
    country?: string
  }
  amount: number
  currency: string
  items: any
  status: "initiated" | "success" | "failed" | "cancelled"
  error?: string
  mihpayid?: string
  bankRefNum?: string
  gateway: "razorpay"
  createdAt: string
  updatedAt: string
}

interface ApiResponse {
  attempts: PaymentAttemptRecord[]
  stats: {
    total: number
    successful: number
    failed: number
    initiated: number
  }
}

const PaymentsPage = () => {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState("")

  const { data, isLoading, isRefetching, refetch } = useQuery<ApiResponse>({
    queryKey: ["admin-payment-attempts"],
    queryFn: async () => {
      return await sdk.client.fetch<ApiResponse>("/admin/payments")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (txnid: string) => {
      return await sdk.client.fetch(`/admin/payments?txnid=${encodeURIComponent(txnid)}`, {
        method: "DELETE",
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-payment-attempts"] })
      toast.success("Attempt Removed", {
        description: "Payment record deleted.",
      })
    },
    onError: () => {
      toast.error("Delete Failed", {
        description: "Could not remove the payment record.",
      })
    },
  })

  const attempts = data?.attempts || []
  const stats = data?.stats || {
    total: attempts.length,
    successful: attempts.filter((a) => a.status === "success").length,
    failed: attempts.filter((a) => a.status === "failed").length,
    initiated: attempts.filter((a) => a.status === "initiated").length,
  }

  // Filtered attempts
  const filteredAttempts = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    if (!q) return attempts

    return attempts.filter((a) => {
      const cust = a.customer || ({} as any)
      const fullName = `${cust.firstName || ""} ${cust.lastName || ""}`.toLowerCase()
      return (
        fullName.includes(q) ||
        (cust.email && cust.email.toLowerCase().includes(q)) ||
        (cust.phone && cust.phone.includes(q)) ||
        (a.txnid && a.txnid.toLowerCase().includes(q)) ||
        (a.mihpayid && a.mihpayid.toLowerCase().includes(q)) ||
        (a.error && a.error.toLowerCase().includes(q)) ||
        (a.status && a.status.toLowerCase().includes(q))
      )
    })
  }, [attempts, searchTerm])

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Copied to Clipboard", {
      description: `${label} copied.`,
    })
  }

  const exportToCsv = () => {
    if (!attempts.length) {
      toast.error("No Data", { description: "No payment attempts to export." })
      return
    }

    const headers = [
      "Txn ID",
      "Gateway Ref ID",
      "Status",
      "Amount (INR)",
      "Customer Name",
      "Email",
      "Phone",
      "City",
      "Error / Reason",
      "Date (UTC)",
    ]

    const rows = attempts.map((a) => [
      a.txnid || "",
      a.mihpayid || "",
      a.status || "",
      a.amount?.toFixed(2) || "",
      `"${((a.customer?.firstName || "") + " " + (a.customer?.lastName || "")).trim().replace(/"/g, '""')}"`,
      `"${(a.customer?.email || "").replace(/"/g, '""')}"`,
      `"${(a.customer?.phone || "").replace(/"/g, '""')}"`,
      `"${(a.customer?.city || "").replace(/"/g, '""')}"`,
      `"${(a.error || "").replace(/"/g, '""')}"`,
      `"${a.createdAt ? new Date(a.createdAt).toISOString() : ""}"`,
    ])

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute(
      "download",
      `beyond-humans-payments-${new Date().toISOString().split("T")[0]}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success("CSV Exported", {
      description: `Exported ${attempts.length} checkout records.`,
    })
  }

  const renderStatusBadge = (status: string, error?: string) => {
    switch (status) {
      case "success":
        return (
          <Badge color="green" size="small" className="font-semibold">
            Success
          </Badge>
        )
      case "failed":
        return (
          <Badge color="red" size="small" className="font-semibold" title={error}>
            Failed
          </Badge>
        )
      case "cancelled":
        return (
          <Badge color="orange" size="small" className="font-semibold">
            Cancelled
          </Badge>
        )
      case "initiated":
      default:
        return (
          <Badge color="orange" size="small" className="font-semibold">
            Abandoned / Pending
          </Badge>
        )
    }
  }

  return (
    <div className="flex flex-col gap-y-4 p-6">
      <Toaster />

      {/* Header Container */}
      <Container className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-x-2">
              <Heading level="h1" className="text-2xl font-bold">
                Payment Attempts & Abandoned Checkouts
              </Heading>
              <Badge color="purple" size="small">
                {stats.total} Total Attempts
              </Badge>
            </div>
            <Text size="small" className="text-ui-fg-subtle mt-1">
              Real-time checkout sessions, Razorpay transactions, and abandoned carts before completion.
            </Text>
          </div>

          <div className="flex items-center gap-x-2">
            <Button
              variant="secondary"
              size="small"
              onClick={() => refetch()}
              disabled={isLoading || isRefetching}
            >
              <ArrowPath className={`mr-1 size-4 ${isRefetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              variant="primary"
              size="small"
              onClick={exportToCsv}
              disabled={!attempts.length}
            >
              <ArrowDownTray className="mr-1 size-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Quick KPI Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-ui-border-base">
          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <ShoppingBag className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Total Checkouts
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1">
              {stats.total}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <CheckCircle className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Successful Payments
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-green-text">
              {stats.successful}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <ExclamationCircle className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Failed Attempts
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-red-text">
              {stats.failed}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <CreditCard className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Abandoned / Pending
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-orange-text">
              {stats.initiated}
            </Heading>
          </div>
        </div>
      </Container>

      {/* Main Table Container */}
      <Container className="p-0 overflow-hidden">
        {/* Table Filters Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 gap-3 border-b border-ui-border-base bg-ui-bg-subtle">
          <div className="w-full sm:w-96">
            <Input
              size="small"
              placeholder="Search by customer name, email, phone, or Txn ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Text size="xsmall" className="text-ui-fg-subtle">
              Showing {filteredAttempts.length} of {stats.total} sessions
            </Text>
            {searchTerm && (
              <Button
                variant="transparent"
                size="small"
                onClick={() => setSearchTerm("")}
                className="text-ui-fg-muted hover:text-ui-fg-base"
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell className="w-32">Status</Table.HeaderCell>
                <Table.HeaderCell>Customer Details</Table.HeaderCell>
                <Table.HeaderCell>Amount & Gateway</Table.HeaderCell>
                <Table.HeaderCell>Transaction / Cart</Table.HeaderCell>
                <Table.HeaderCell>Diagnostic / Error</Table.HeaderCell>
                <Table.HeaderCell>Initiated At</Table.HeaderCell>
                <Table.HeaderCell className="text-right w-16">Actions</Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {isLoading ? (
                <Table.Row>
                  <Table.Cell colSpan={7} className="text-center py-12 text-ui-fg-muted">
                    <ArrowPath className="size-5 animate-spin mx-auto mb-2" />
                    Loading checkout and payment attempts...
                  </Table.Cell>
                </Table.Row>
              ) : filteredAttempts.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={7} className="text-center py-12 text-ui-fg-muted">
                    {searchTerm ? "No records matching your search." : "No checkout attempts recorded yet."}
                  </Table.Cell>
                </Table.Row>
              ) : (
                filteredAttempts.map((item) => {
                  const formattedDate = item.createdAt
                    ? new Date(item.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"

                  const customerName = `${item.customer?.firstName || ""} ${item.customer?.lastName || ""}`.trim() || "Guest Patron"

                  return (
                    <Table.Row key={item.txnid} className="hover:bg-ui-bg-subtle-hover">
                      {/* Status */}
                      <Table.Cell>
                        <div className="flex flex-col gap-1">
                          {renderStatusBadge(item.status, item.error)}
                          {item.mihpayid && (
                            <Text size="xsmall" className="font-mono text-ui-fg-subtle truncate max-w-[120px]">
                              Ref: {item.mihpayid}
                            </Text>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Customer Info */}
                      <Table.Cell>
                        <div className="flex flex-col">
                          <Text size="small" weight="plus">
                            {customerName}
                          </Text>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Text size="xsmall" className="text-ui-fg-subtle truncate max-w-[160px]">
                              {item.customer?.email}
                            </Text>
                            {item.customer?.email && (
                              <IconButton
                                size="2xsmall"
                                variant="transparent"
                                onClick={() => copyToClipboard(item.customer.email, "Email")}
                                title="Copy email"
                              >
                                <SquareTwoStack className="size-3 text-ui-fg-muted hover:text-ui-fg-base" />
                              </IconButton>
                            )}
                          </div>
                          {item.customer?.phone && (
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <Phone className="size-3 text-ui-fg-muted" />
                              <Text size="xsmall" className="font-mono text-ui-fg-base">
                                {item.customer.phone}
                              </Text>
                              <IconButton
                                size="2xsmall"
                                variant="transparent"
                                onClick={() => copyToClipboard(item.customer.phone, "Phone")}
                                title="Copy phone"
                              >
                                <SquareTwoStack className="size-3 text-ui-fg-muted hover:text-ui-fg-base" />
                              </IconButton>
                            </div>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Amount & Gateway */}
                      <Table.Cell>
                        <div className="flex flex-col">
                          <Text size="small" weight="plus" className="font-mono text-ui-fg-base">
                            ₹{item.amount?.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </Text>
                          <Badge color="grey" size="small" className="mt-1 font-mono uppercase self-start">
                            {item.gateway.toUpperCase()} Hosted
                          </Badge>
                        </div>
                      </Table.Cell>

                      {/* Transaction ID & Cart ID */}
                      <Table.Cell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <Text size="xsmall" className="font-mono font-semibold text-ui-fg-base truncate max-w-[140px]">
                              {item.txnid}
                            </Text>
                            <IconButton
                              size="2xsmall"
                              variant="transparent"
                              onClick={() => copyToClipboard(item.txnid, "Transaction ID")}
                              title="Copy Txn ID"
                            >
                              <SquareTwoStack className="size-3 text-ui-fg-muted hover:text-ui-fg-base" />
                            </IconButton>
                          </div>
                          {item.cartId && (
                            <Text size="xsmall" className="font-mono text-ui-fg-subtle truncate max-w-[140px]">
                              Cart: {item.cartId}
                            </Text>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Diagnostic / Error Message */}
                      <Table.Cell>
                        <div className="max-w-[200px]">
                          {item.error ? (
                            <Text size="xsmall" className="text-ui-tag-red-text font-medium break-words">
                              {item.error}
                            </Text>
                          ) : item.status === "initiated" ? (
                            <Text size="xsmall" className="text-ui-fg-subtle italic">
                              Awaiting Razorpay response / Dropoff
                            </Text>
                          ) : (
                            <Text size="xsmall" className="text-ui-tag-green-text">
                              Authorization Verified
                            </Text>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Date */}
                      <Table.Cell>
                        <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">
                          {formattedDate}
                        </Text>
                      </Table.Cell>

                      {/* Actions */}
                      <Table.Cell className="text-right">
                        <DropdownMenu>
                          <DropdownMenu.Trigger asChild>
                            <IconButton size="small" variant="transparent">
                              <EllipsisHorizontal className="size-4" />
                            </IconButton>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Content align="end">
                            {item.customer?.email && (
                              <DropdownMenu.Item onClick={() => copyToClipboard(item.customer.email, "Email")}>
                                <Envelope className="mr-2 size-4" />
                                Copy Email
                              </DropdownMenu.Item>
                            )}
                            {item.customer?.phone && (
                              <DropdownMenu.Item onClick={() => copyToClipboard(item.customer.phone, "Phone")}>
                                <Phone className="mr-2 size-4" />
                                Copy Phone
                              </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Item onClick={() => copyToClipboard(item.txnid, "Txn ID")}>
                              <SquareTwoStack className="mr-2 size-4" />
                              Copy Txn ID
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              className="text-ui-fg-error"
                              onClick={() => {
                                if (confirm(`Remove record for transaction ${item.txnid}?`)) {
                                  deleteMutation.mutate(item.txnid)
                                }
                              }}
                            >
                              <Trash className="mr-2 size-4" />
                              Delete Attempt
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu>
                      </Table.Cell>
                    </Table.Row>
                  )
                })
              )}
            </Table.Body>
          </Table>
        </div>
      </Container>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Payment Attempts",
  icon: CreditCard,
})

export default PaymentsPage

