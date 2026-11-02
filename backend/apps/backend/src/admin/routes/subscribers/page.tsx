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
  QueueList,
  ArrowPath,
  ArrowDownTray,
  SquareTwoStack,
  Trash,
  Phone,
  Envelope,
  Users,
  EllipsisHorizontal,
} from "@medusajs/icons"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../../lib/client"

export interface EarlySubscriber {
  name?: string
  email: string
  phone?: string
  vipCode: string
  queueNumber: number
  timestamp: string
  note?: string
}

const SubscribersPage = () => {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState("")

  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ["admin-subscribers"],
    queryFn: async () => {
      return await sdk.client.fetch<{ subscribers: EarlySubscriber[]; count: number }>(
        "/admin/subscribers"
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (vipCode: string) => {
      return await sdk.client.fetch(`/admin/subscribers?vipCode=${encodeURIComponent(vipCode)}`, {
        method: "DELETE",
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-subscribers"] })
      toast.success("Lead Removed", {
        description: "The subscriber record has been removed.",
      })
    },
    onError: () => {
      toast.error("Delete Failed", {
        description: "Could not delete the subscriber lead.",
      })
    },
  })

  const subscribers = data?.subscribers || []

  // Metrics
  const metrics = useMemo(() => {
    const total = subscribers.length

    // Today count
    const today = new Date().toDateString()
    const todayCount = subscribers.filter((s) => {
      if (!s.timestamp) return false
      return new Date(s.timestamp).toDateString() === today
    }).length

    // Leads with phone numbers
    const withPhone = subscribers.filter((s) => Boolean(s.phone && s.phone.trim())).length

    // Latest subscriber
    const latest = subscribers[0] || null

    return { total, todayCount, withPhone, latest }
  }, [subscribers])

  // Filtered subscribers
  const filteredSubscribers = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    if (!q) return subscribers

    return subscribers.filter((s) => {
      return (
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.email && s.email.toLowerCase().includes(q)) ||
        (s.phone && s.phone.toLowerCase().includes(q)) ||
        (s.vipCode && s.vipCode.toLowerCase().includes(q)) ||
        String(s.queueNumber).includes(q)
      )
    })
  }, [subscribers, searchTerm])

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Copied to Clipboard", {
      description: `${label} copied.`,
    })
  }

  const exportToCsv = () => {
    if (!subscribers.length) {
      toast.error("No Data", { description: "No subscribers available to export." })
      return
    }

    const headers = [
      "Queue Number",
      "Name",
      "Email",
      "Phone",
      "VIP Code",
      "Registered Date (UTC)",
      "Notes",
    ]

    const rows = subscribers.map((s) => [
      s.queueNumber || "",
      `"${(s.name || "").replace(/"/g, '""')}"`,
      `"${(s.email || "").replace(/"/g, '""')}"`,
      `"${(s.phone || "").replace(/"/g, '""')}"`,
      `"${(s.vipCode || "").replace(/"/g, '""')}"`,
      `"${s.timestamp ? new Date(s.timestamp).toISOString() : ""}"`,
      `"${(s.note || "").replace(/"/g, '""')}"`,
    ])

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute(
      "download",
      `beyond-humans-waitlist-${new Date().toISOString().split("T")[0]}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success("CSV Exported", {
      description: `Downloaded ${subscribers.length} subscriber records.`,
    })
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
                Pre-Launch Waitlist & Leads
              </Heading>
              <Badge color="purple" size="small">
                {metrics.total} Captured Leads
              </Badge>
            </div>
            <Text size="small" className="text-ui-fg-subtle mt-1">
              Real-time early access registrations captured from the Coming Soon page and VIP queue.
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
              disabled={!subscribers.length}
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
              <Users className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Total Signups
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1">
              {metrics.total}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <QueueList className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Today&apos;s Signups
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-green-text">
              +{metrics.todayCount}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <Phone className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                With Phone / SMS
              </Text>
            </div>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-blue-text">
              {metrics.withPhone}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <div className="flex items-center gap-1.5 text-ui-fg-muted">
              <Envelope className="size-3.5" />
              <Text size="xsmall" weight="plus" className="uppercase">
                Latest VIP Pass
              </Text>
            </div>
            <Heading level="h2" className="text-base font-bold mt-1 truncate">
              {metrics.latest?.vipCode || "—"}
            </Heading>
            <Text size="xsmall" className="text-ui-fg-subtle truncate">
              {metrics.latest?.email || "No leads yet"}
            </Text>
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
              placeholder="Search by name, email, phone, VIP code, or #"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Text size="xsmall" className="text-ui-fg-subtle">
              Showing {filteredSubscribers.length} of {metrics.total} leads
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
                <Table.HeaderCell className="w-20">Queue #</Table.HeaderCell>
                <Table.HeaderCell>Subscriber</Table.HeaderCell>
                <Table.HeaderCell>Phone / WhatsApp</Table.HeaderCell>
                <Table.HeaderCell>VIP Passcode</Table.HeaderCell>
                <Table.HeaderCell>Registered At</Table.HeaderCell>
                <Table.HeaderCell className="text-right w-16">Actions</Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {isLoading ? (
                <Table.Row>
                  <Table.Cell colSpan={6} className="text-center py-12 text-ui-fg-muted">
                    <ArrowPath className="size-5 animate-spin mx-auto mb-2" />
                    Loading subscriber leads...
                  </Table.Cell>
                </Table.Row>
              ) : filteredSubscribers.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={6} className="text-center py-12 text-ui-fg-muted">
                    {searchTerm ? "No leads matching your search criteria." : "No leads captured yet."}
                  </Table.Cell>
                </Table.Row>
              ) : (
                filteredSubscribers.map((subscriber) => {
                  const formattedDate = subscriber.timestamp
                    ? new Date(subscriber.timestamp).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"

                  return (
                    <Table.Row key={subscriber.vipCode || subscriber.email} className="hover:bg-ui-bg-subtle-hover">
                      {/* Queue Number */}
                      <Table.Cell>
                        <Badge color="grey" size="small" className="font-mono font-semibold">
                          #{subscriber.queueNumber || "—"}
                        </Badge>
                      </Table.Cell>

                      {/* Name & Email */}
                      <Table.Cell>
                        <div className="flex flex-col">
                          <Text size="small" weight="plus">
                            {subscriber.name || "Anonymous VIP"}
                          </Text>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Text size="xsmall" className="text-ui-fg-subtle">
                              {subscriber.email}
                            </Text>
                            <IconButton
                              size="2xsmall"
                              variant="transparent"
                              onClick={() => copyToClipboard(subscriber.email, "Email")}
                              title="Copy email"
                            >
                              <SquareTwoStack className="size-3 text-ui-fg-muted hover:text-ui-fg-base" />
                            </IconButton>
                          </div>
                        </div>
                      </Table.Cell>

                      {/* Phone */}
                      <Table.Cell>
                        {subscriber.phone ? (
                          <div className="flex items-center gap-1.5">
                            <Text size="small" className="font-mono text-ui-fg-base">
                              {subscriber.phone}
                            </Text>
                            <IconButton
                              size="2xsmall"
                              variant="transparent"
                              onClick={() => copyToClipboard(subscriber.phone!, "Phone")}
                              title="Copy phone"
                            >
                              <SquareTwoStack className="size-3 text-ui-fg-muted hover:text-ui-fg-base" />
                            </IconButton>
                          </div>
                        ) : (
                          <Text size="small" className="text-ui-fg-muted">
                            —
                          </Text>
                        )}
                      </Table.Cell>

                      {/* VIP Code */}
                      <Table.Cell>
                        <div className="flex items-center gap-1.5">
                          <Badge color="purple" size="small" className="font-mono tracking-wider font-semibold">
                            {subscriber.vipCode}
                          </Badge>
                          <IconButton
                            size="2xsmall"
                            variant="transparent"
                            onClick={() => copyToClipboard(subscriber.vipCode, "VIP Code")}
                            title="Copy VIP code"
                          >
                            <SquareTwoStack className="size-3 text-ui-fg-muted hover:text-ui-fg-base" />
                          </IconButton>
                        </div>
                      </Table.Cell>

                      {/* Registered Date */}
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
                            <DropdownMenu.Item onClick={() => copyToClipboard(subscriber.email, "Email")}>
                              <Envelope className="mr-2 size-4" />
                              Copy Email
                            </DropdownMenu.Item>
                            {subscriber.phone && (
                              <DropdownMenu.Item onClick={() => copyToClipboard(subscriber.phone!, "Phone")}>
                                <Phone className="mr-2 size-4" />
                                Copy Phone
                              </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Item onClick={() => copyToClipboard(subscriber.vipCode, "VIP Code")}>
                              <SquareTwoStack className="mr-2 size-4" />
                              Copy VIP Code
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              className="text-ui-fg-error"
                              onClick={() => {
                                if (
                                  confirm(
                                    `Remove lead for ${subscriber.email} (${subscriber.vipCode})?`
                                  )
                                ) {
                                  deleteMutation.mutate(subscriber.vipCode)
                                }
                              }}
                            >
                              <Trash className="mr-2 size-4" />
                              Delete Lead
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
  label: "Waitlist Leads",
  icon: QueueList,
})

export default SubscribersPage

