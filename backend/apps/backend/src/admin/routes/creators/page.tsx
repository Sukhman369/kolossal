import { useState, useMemo } from "react"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Container,
  Heading,
  Text,
  Badge,
  Button,
  Table,
  StatusBadge,
  Input,
  DropdownMenu,
  IconButton,
  toast,
  Toaster,
} from "@medusajs/ui"
import {
  Sparkles,
  ArrowPath,
  EllipsisHorizontal,
  SquareTwoStack,
  ArrowUpRightOnBox,
  Trash,
  Check,
} from "@medusajs/icons"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../../lib/client"

export interface CreatorApplication {
  name: string
  email?: string
  phone?: string
  address: {
    street: string
    city: string
    state?: string
    postalCode: string
    country: string
  }
  customCode: string
  seedingSize?: string
  socials: {
    instagram: string
    youtube?: string
    facebook?: string
    linkedin?: string
  }
  portfolioUrl?: string
  note?: string
  applicationId: string
  status?: "pending" | "approved" | "seeded" | "rejected"
  createdAt?: string
  updatedAt?: string
  adminNote?: string
}

const CreatorsPage = () => {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")

  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ["admin-creators"],
    queryFn: async () => {
      return await sdk.client.fetch<{ creators: CreatorApplication[]; count: number }>(
        "/admin/creators"
      )
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: {
      applicationId: string
      status: "pending" | "approved" | "seeded" | "rejected"
    }) => {
      return await sdk.client.fetch("/admin/creators", {
        method: "POST",
        body: { applicationId, status },
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-creators"] })
      toast.success("Status Updated", {
        description: `Application marked as ${variables.status.toUpperCase()}.`,
      })
    },
    onError: () => {
      toast.error("Update Failed", {
        description: "Could not update application status.",
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (applicationId: string) => {
      return await sdk.client.fetch(`/admin/creators?applicationId=${applicationId}`, {
        method: "DELETE",
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-creators"] })
      toast.success("Application Removed", {
        description: "The creator application has been deleted.",
      })
    },
    onError: () => {
      toast.error("Delete Failed", {
        description: "Could not delete application.",
      })
    },
  })

  const creators = data?.creators || []

  // Metrics
  const metrics = useMemo(() => {
    const total = creators.length
    const pending = creators.filter((c) => !c.status || c.status === "pending").length
    const approved = creators.filter((c) => c.status === "approved").length
    const seeded = creators.filter((c) => c.status === "seeded").length
    return { total, pending, approved, seeded }
  }, [creators])

  // Filtered creators
  const filteredCreators = useMemo(() => {
    return creators.filter((c) => {
      const statusMatch =
        statusFilter === "ALL" || (c.status || "pending") === statusFilter.toLowerCase()

      const q = searchTerm.toLowerCase().trim()
      const searchMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.customCode && c.customCode.toLowerCase().includes(q)) ||
        (c.applicationId && c.applicationId.toLowerCase().includes(q)) ||
        (c.socials?.instagram && c.socials.instagram.toLowerCase().includes(q))

      return statusMatch && searchMatch
    })
  }, [creators, statusFilter, searchTerm])

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Copied to Clipboard", {
      description: `${label} copied.`,
    })
  }

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "approved":
        return <StatusBadge color="blue">Approved</StatusBadge>
      case "seeded":
        return <StatusBadge color="green">Seeded / Shipped</StatusBadge>
      case "rejected":
        return <StatusBadge color="red">Rejected</StatusBadge>
      case "pending":
      default:
        return <StatusBadge color="orange">Pending Review</StatusBadge>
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
                Creators & Affiliates
              </Heading>
              <Badge color="purple" size="small">
                {metrics.total} Applications
              </Badge>
            </div>
            <Text size="small" className="text-ui-fg-subtle mt-1">
              Review applications from the Creator & Affiliate Circle, approve custom promo codes, and manage garment seeding.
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
          </div>
        </div>

        {/* Quick KPI Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-ui-border-base">
          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <Text size="xsmall" weight="plus" className="text-ui-fg-muted uppercase">
              Total Applicants
            </Text>
            <Heading level="h2" className="text-2xl font-bold mt-1">
              {metrics.total}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <Text size="xsmall" weight="plus" className="text-ui-fg-muted uppercase">
              Pending Review
            </Text>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-fg-interactive">
              {metrics.pending}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <Text size="xsmall" weight="plus" className="text-ui-fg-muted uppercase">
              Approved Creators
            </Text>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-blue-text">
              {metrics.approved}
            </Heading>
          </div>

          <div className="p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base">
            <Text size="xsmall" weight="plus" className="text-ui-fg-muted uppercase">
              Garments Seeded
            </Text>
            <Heading level="h2" className="text-2xl font-bold mt-1 text-ui-tag-green-text">
              {metrics.seeded}
            </Heading>
          </div>
        </div>
      </Container>

      {/* Main Table Container */}
      <Container className="p-0 overflow-hidden">
        {/* Table Filters Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 gap-3 border-b border-ui-border-base bg-ui-bg-subtle">
          <div className="w-full sm:w-80">
            <Input
              size="small"
              placeholder="Search by name, email, code, instagram..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {["ALL", "PENDING", "APPROVED", "SEEDED", "REJECTED"].map((st) => (
              <Button
                key={st}
                size="small"
                variant={statusFilter === st ? "primary" : "secondary"}
                onClick={() => setStatusFilter(st)}
                className="text-xs"
              >
                {st}
              </Button>
            ))}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Creator</Table.HeaderCell>
                <Table.HeaderCell>Contact</Table.HeaderCell>
                <Table.HeaderCell>Social Channels</Table.HeaderCell>
                <Table.HeaderCell>Custom Code</Table.HeaderCell>
                <Table.HeaderCell>Seeding Size & Address</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell className="text-right">Actions</Table.HeaderCell>
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {isLoading ? (
                <Table.Row>
                  <Table.Cell colSpan={7} className="text-center py-12 text-ui-fg-muted">
                    Loading creator applications...
                  </Table.Cell>
                </Table.Row>
              ) : filteredCreators.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Sparkles className="size-8 text-ui-fg-muted" />
                      <Text weight="plus">No applications found</Text>
                      <Text size="small" className="text-ui-fg-subtle">
                        {creators.length === 0
                          ? "Applications from the storefront (/creators) will appear here automatically."
                          : "No applications match your search filter."}
                      </Text>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ) : (
                filteredCreators.map((creator) => {
                  const fullAddress = `${creator.address.street}, ${creator.address.city}, ${creator.address.state ? creator.address.state + ", " : ""}${creator.address.postalCode}, ${creator.address.country}`
                  const cleanInsta = creator.socials?.instagram?.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/@/g, "").trim()
                  const instaUrl = cleanInsta ? `https://instagram.com/${cleanInsta}` : null

                  return (
                    <Table.Row key={creator.applicationId} className="hover:bg-ui-bg-subtle-hover">
                      {/* Name & ID */}
                      <Table.Cell>
                        <div className="flex flex-col">
                          <Text weight="plus" size="small" className="text-ui-fg-base">
                            {creator.name}
                          </Text>
                          <span className="text-[11px] font-mono text-ui-fg-muted">
                            {creator.applicationId}
                          </span>
                          {creator.createdAt && (
                            <span className="text-[10px] text-ui-fg-subtle mt-0.5">
                              {new Date(creator.createdAt).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Contact */}
                      <Table.Cell>
                        <div className="flex flex-col gap-0.5 text-xs">
                          {creator.email && (
                            <a
                              href={`mailto:${creator.email}`}
                              className="text-ui-fg-interactive hover:underline truncate max-w-[180px]"
                            >
                              {creator.email}
                            </a>
                          )}
                          {creator.phone && (
                            <a
                              href={`https://wa.me/${creator.phone.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-ui-fg-subtle hover:text-ui-fg-base font-mono text-[11px]"
                            >
                              {creator.phone} ↗
                            </a>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Socials */}
                      <Table.Cell>
                        <div className="flex flex-col gap-1">
                          {instaUrl && (
                            <a
                              href={instaUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-ui-fg-base hover:text-ui-fg-interactive"
                            >
                              <span>@{cleanInsta}</span>
                              <ArrowUpRightOnBox className="size-3 text-ui-fg-muted" />
                            </a>
                          )}
                          {creator.portfolioUrl && (
                            <a
                              href={creator.portfolioUrl.startsWith("http") ? creator.portfolioUrl : `https://${creator.portfolioUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-ui-fg-subtle hover:underline"
                            >
                              <span>Portfolio</span>
                              <ArrowUpRightOnBox className="size-2.5 text-ui-fg-muted" />
                            </a>
                          )}
                          {creator.socials?.youtube && (
                            <span className="text-[10px] text-ui-fg-subtle truncate max-w-[140px]">
                              YT: {creator.socials.youtube}
                            </span>
                          )}
                        </div>
                      </Table.Cell>

                      {/* Code */}
                      <Table.Cell>
                        <Badge color="purple" size="small" className="font-mono font-bold">
                          {creator.customCode}
                        </Badge>
                      </Table.Cell>

                      {/* Size & Address */}
                      <Table.Cell>
                        <div className="flex flex-col gap-1 max-w-[220px]">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono uppercase bg-ui-bg-component px-1.5 py-0.5 rounded border border-ui-border-base font-bold">
                              Size: {creator.seedingSize || "L"}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(fullAddress, "Shipping Address")}
                              className="text-[11px] text-ui-fg-interactive hover:underline inline-flex items-center gap-0.5"
                              title="Copy full address"
                            >
                              <SquareTwoStack className="size-3" />
                              Copy
                            </button>
                          </div>
                          <Text size="xsmall" className="text-ui-fg-subtle leading-tight line-clamp-2" title={fullAddress}>
                            {fullAddress}
                          </Text>
                        </div>
                      </Table.Cell>

                      {/* Status */}
                      <Table.Cell>{getStatusBadge(creator.status)}</Table.Cell>

                      {/* Action Dropdown */}
                      <Table.Cell className="text-right">
                        <DropdownMenu>
                          <DropdownMenu.Trigger asChild>
                            <IconButton size="small" variant="transparent">
                              <EllipsisHorizontal />
                            </IconButton>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Content align="end">
                            <DropdownMenu.Item
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  applicationId: creator.applicationId,
                                  status: "approved",
                                })
                              }
                            >
                              <Check className="mr-2 size-4 text-ui-tag-blue-text" />
                              Approve Code
                            </DropdownMenu.Item>
                            <DropdownMenu.Item
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  applicationId: creator.applicationId,
                                  status: "seeded",
                                })
                              }
                            >
                              <Sparkles className="mr-2 size-4 text-ui-tag-green-text" />
                              Mark as Seeded
                            </DropdownMenu.Item>
                            <DropdownMenu.Item
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  applicationId: creator.applicationId,
                                  status: "pending",
                                })
                              }
                            >
                              <ArrowPath className="mr-2 size-4 text-ui-tag-orange-text" />
                              Mark as Pending
                            </DropdownMenu.Item>
                            <DropdownMenu.Item
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  applicationId: creator.applicationId,
                                  status: "rejected",
                                })
                              }
                            >
                              <span className="mr-2 size-4 text-ui-tag-red-text font-bold">✕</span>
                              Reject Application
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              className="text-ui-fg-error"
                              onClick={() => {
                                if (confirm(`Delete application for ${creator.name}?`)) {
                                  deleteMutation.mutate(creator.applicationId)
                                }
                              }}
                            >
                              <Trash className="mr-2 size-4" />
                              Delete Application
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
  label: "Creators & Affiliates",
  icon: Sparkles,
})

export default CreatorsPage

