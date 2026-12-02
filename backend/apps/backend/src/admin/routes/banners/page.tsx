import { useState, useRef } from "react"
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
  Drawer,
  toast,
} from "@medusajs/ui"
import {
  Photo,
  ArrowPath,
  EllipsisHorizontal,
  Plus,
  Trash,
  PencilSquare,
  Check,
  CloudArrowUp,
} from "@medusajs/icons"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../../lib/client"

export interface AdminBanner {
  id: string
  title: string
  subtitle?: string | null
  image_url: string
  mobile_image_url?: string | null
  link_url?: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

const BannersAdminPage = () => {
  const queryClient = useQueryClient()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState<AdminBanner | null>(null)

  const [formTitle, setFormTitle] = useState("")
  const [formSubtitle, setFormSubtitle] = useState("")
  const [formImageUrl, setFormImageUrl] = useState("")
  const [formMobileImageUrl, setFormMobileImageUrl] = useState("")
  const [formLinkUrl, setFormLinkUrl] = useState("")
  const [formSortOrder, setFormSortOrder] = useState("0")
  const [formIsActive, setFormIsActive] = useState(true)
  const [isUploadingDesktop, setIsUploadingDesktop] = useState(false)
  const [isUploadingMobile, setIsUploadingMobile] = useState(false)

  const desktopInputRef = useRef<HTMLInputElement>(null)
  const mobileInputRef = useRef<HTMLInputElement>(null)

  const uploadBannerFile = async (
    file: File,
    onSuccessUrl: (url: string) => void,
    setUploading: (val: boolean) => void
  ) => {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("files", file)

      const response = await fetch("/admin/uploads", {
        method: "POST",
        body: formData,
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()
      if (data.files && data.files[0]?.url) {
        onSuccessUrl(data.files[0].url)
        toast.success("Banner Uploaded", {
          id: "banner-upload",
          position: "top-right",
          duration: 3000,
          description: "Image uploaded successfully.",
        })
      } else {
        throw new Error("No file URL returned")
      }
    } catch {
      toast.error("Upload Error", {
        id: "banner-upload",
        position: "top-right",
        duration: 4000,
        description: "Could not upload banner image. Please try again or paste a URL.",
      })
    } finally {
      setUploading(false)
    }
  }

  const openCreateDrawer = (nextOrder: number) => {
    setEditingBanner(null)
    setFormTitle("")
    setFormSubtitle("")
    setFormImageUrl("")
    setFormMobileImageUrl("")
    setFormLinkUrl("")
    setFormSortOrder(String(nextOrder))
    setFormIsActive(true)
    setIsDrawerOpen(true)
  }

  const openEditDrawer = (banner: AdminBanner) => {
    setEditingBanner(banner)
    setFormTitle(banner.title || "")
    setFormSubtitle(banner.subtitle || "")
    setFormImageUrl(banner.image_url || "")
    setFormMobileImageUrl(banner.mobile_image_url || "")
    setFormLinkUrl(banner.link_url || "")
    setFormSortOrder(String(banner.sort_order ?? 0))
    setFormIsActive(Boolean(banner.is_active))
    setIsDrawerOpen(true)
  }

  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: async () => {
      return await sdk.client.fetch<{ banners: AdminBanner[]; count: number }>("/admin/banners")
    },
  })

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      return await sdk.client.fetch("/admin/banners", {
        method: "POST",
        body: payload,
      })
    },
    onSuccess: () => {
      toast.success("Success", { description: "Banner created successfully" })
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] })
      setIsDrawerOpen(false)
    },
    onError: (err: any) => {
      toast.error("Error", { description: err.message || "Failed to create banner" })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return await sdk.client.fetch(`/admin/banners/${id}`, {
        method: "POST",
        body: payload,
      })
    },
    onSuccess: () => {
      toast.success("Success", { description: "Banner updated successfully" })
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] })
      setIsDrawerOpen(false)
    },
    onError: (err: any) => {
      toast.error("Error", { description: err.message || "Failed to update banner" })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await sdk.client.fetch(`/admin/banners/${id}`, {
        method: "DELETE",
      })
    },
    onSuccess: () => {
      toast.success("Success", { description: "Banner deleted" })
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] })
    },
    onError: (err: any) => {
      toast.error("Error", { description: err.message || "Failed to delete banner" })
    },
  })

  const handleSave = () => {
    if (!formTitle.trim()) {
      toast.error("Validation Error", { description: "Title is required" })
      return
    }
    if (!formImageUrl.trim()) {
      toast.error("Validation Error", { description: "Desktop banner image is required" })
      return
    }

    const payload = {
      title: formTitle.trim(),
      subtitle: formSubtitle.trim() || null,
      image_url: formImageUrl.trim(),
      mobile_image_url: formMobileImageUrl.trim() || null,
      link_url: formLinkUrl.trim() || null,
      sort_order: Number(formSortOrder) || 0,
      is_active: formIsActive,
    }

    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  const banners = data?.banners || []
  const activeCount = banners.filter((b) => b.is_active).length

  return (
    <div className="flex flex-col gap-y-4 p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Heading level="h1">Hero Banners</Heading>
            <Badge size="small" color={activeCount > 0 ? "green" : "grey"}>
              {activeCount} / 5 Active
            </Badge>
          </div>
          <Text className="text-ui-fg-subtle text-sm mt-1">
            Manage homepage horizontal carousel banners (2–5 recommended). When 0 are active, the default Beyond Humans graphic is shown.
          </Text>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="small"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
          >
            <ArrowPath className={`size-3.5 mr-1.5 ${isRefetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            variant="primary"
            size="small"
            onClick={() => openCreateDrawer(banners.length)}
          >
            <Plus className="size-3.5 mr-1.5" />
            New Banner
          </Button>
        </div>
      </div>

      {/* Banners Table */}
      <Container className="p-0 overflow-hidden">
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Preview</Table.HeaderCell>
              <Table.HeaderCell>Title & Link</Table.HeaderCell>
              <Table.HeaderCell>Order</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Actions</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {isLoading ? (
              <Table.Row>
                <td colSpan={5} className="text-center py-12 text-ui-fg-subtle text-sm">
                  Loading banners...
                </td>
              </Table.Row>
            ) : banners.length === 0 ? (
              <Table.Row>
                <td colSpan={5} className="text-center py-12 text-ui-fg-subtle text-sm">
                  No custom banners yet. The default Beyond Humans hero graphic is currently active on the storefront.
                </td>
              </Table.Row>
            ) : (
              banners.map((banner) => (
                <Table.Row key={banner.id}>
                  <Table.Cell>
                    <div className="w-32 h-14 rounded overflow-hidden border border-ui-border-base bg-ui-bg-subtle">
                      <img
                        src={banner.image_url}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Table.Cell>

                  <Table.Cell className="max-w-md">
                    <Text className="font-semibold text-ui-fg-base text-sm truncate">
                      {banner.title}
                    </Text>
                    <Text className="text-xs text-ui-fg-subtle font-mono truncate">
                      {banner.link_url || "No click-through link"}
                    </Text>
                  </Table.Cell>

                  <Table.Cell>
                    <Badge size="small" color="grey">
                      #{banner.sort_order}
                    </Badge>
                  </Table.Cell>

                  <Table.Cell>
                    <StatusBadge color={banner.is_active ? "green" : "grey"}>
                      {banner.is_active ? "Active" : "Hidden"}
                    </StatusBadge>
                  </Table.Cell>

                  <Table.Cell className="text-right">
                    <DropdownMenu>
                      <DropdownMenu.Trigger asChild>
                        <IconButton variant="transparent" size="small">
                          <EllipsisHorizontal className="size-4" />
                        </IconButton>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Content>
                        <DropdownMenu.Item onClick={() => openEditDrawer(banner)}>
                          <PencilSquare className="mr-2 size-4" />
                          Edit Banner
                        </DropdownMenu.Item>

                        <DropdownMenu.Item
                          onClick={() => {
                            updateMutation.mutate({
                              id: banner.id,
                              payload: { is_active: !banner.is_active },
                            })
                          }}
                        >
                          <Check className="mr-2 size-4" />
                          {banner.is_active ? "Hide Banner" : "Activate Banner"}
                        </DropdownMenu.Item>

                        <DropdownMenu.Separator />

                        <DropdownMenu.Item
                          className="text-ui-fg-error"
                          onClick={() => {
                            if (confirm(`Delete banner "${banner.title}"?`)) {
                              deleteMutation.mutate(banner.id)
                            }
                          }}
                        >
                          <Trash className="mr-2 size-4" />
                          Delete Banner
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </Container>

      {/* Create / Edit Drawer */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <Drawer.Content className="max-w-2xl overflow-y-auto">
          <Drawer.Header>
            <Drawer.Title>
              {editingBanner ? "Edit Hero Banner" : "Add Hero Banner"}
            </Drawer.Title>
            <Drawer.Description>
              Upload a horizontal banner image (recommended 1920 × 820 px or 1920 × 960 px, WebP/JPG).
            </Drawer.Description>
          </Drawer.Header>

          <Drawer.Body className="space-y-4 py-4">
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Banner Title *</Text>
              <Input
                placeholder="e.g. Drop 001 — Astral Architecture"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
            </div>

            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Subtitle / Alt Text (Optional)</Text>
              <Input
                placeholder="Optional short description or accessible alt text"
                value={formSubtitle}
                onChange={(e) => setFormSubtitle(e.target.value)}
              />
            </div>

            {/* Desktop Image Upload */}
            <div className="border border-ui-border-base rounded-lg p-4 bg-ui-bg-subtle/50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Text className="text-xs font-semibold text-ui-fg-base">
                    Desktop Horizontal Banner *
                  </Text>
                  <Text className="text-[11px] text-ui-fg-subtle">
                    Recommended: 1920 × 820 px (21:9) or 1920 × 960 px (2:1)
                  </Text>
                </div>
              </div>

              {formImageUrl ? (
                <div className="space-y-2">
                  <div className="relative aspect-[21/9] w-full rounded-md overflow-hidden border border-ui-border-base bg-ui-bg-base">
                    <img
                      src={formImageUrl}
                      alt="Desktop Banner Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Button
                        type="button"
                        variant="danger"
                        size="small"
                        onClick={() => setFormImageUrl("")}
                      >
                        <Trash className="size-3.5 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                  <Input
                    size="small"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    ref={desktopInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) uploadBannerFile(file, setFormImageUrl, setIsUploadingDesktop)
                    }}
                  />
                  <div
                    onClick={() => desktopInputRef.current?.click()}
                    className="border-2 border-dashed border-ui-border-strong hover:border-ui-fg-base rounded-md p-6 text-center cursor-pointer bg-ui-bg-base flex flex-col items-center gap-2"
                  >
                    <CloudArrowUp className="size-6 text-ui-fg-subtle" />
                    <Text className="text-xs font-semibold text-ui-fg-base">
                      {isUploadingDesktop ? "Uploading..." : "Click to Upload Horizontal Banner"}
                    </Text>
                  </div>
                  <Input
                    size="small"
                    placeholder="Or paste image URL..."
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Optional Mobile Image Upload */}
            <div className="border border-ui-border-base rounded-lg p-4 bg-ui-bg-subtle/30 space-y-2">
              <Text className="text-xs font-semibold text-ui-fg-base">
                Mobile Banner Image (Optional)
              </Text>
              <Text className="text-[11px] text-ui-fg-subtle">
                Optional 4:3 or 1:1 crop for mobile viewports. If blank, desktop banner is used.
              </Text>
              {formMobileImageUrl ? (
                <div className="flex items-center gap-2">
                  <Input
                    size="small"
                    value={formMobileImageUrl}
                    onChange={(e) => setFormMobileImageUrl(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="small"
                    onClick={() => setFormMobileImageUrl("")}
                  >
                    Clear
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    ref={mobileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) uploadBannerFile(file, setFormMobileImageUrl, setIsUploadingMobile)
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="small"
                    disabled={isUploadingMobile}
                    onClick={() => mobileInputRef.current?.click()}
                  >
                    {isUploadingMobile ? "Uploading..." : "Upload Mobile Crop"}
                  </Button>
                  <Input
                    size="small"
                    placeholder="Or paste mobile URL..."
                    value={formMobileImageUrl}
                    onChange={(e) => setFormMobileImageUrl(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Link, Sort Order, Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Display Order</Text>
                <Input
                  type="number"
                  value={formSortOrder}
                  onChange={(e) => setFormSortOrder(e.target.value)}
                />
              </div>
              <div className="sm:col-span-1">
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Status</Text>
                <select
                  value={formIsActive ? "active" : "hidden"}
                  onChange={(e) => setFormIsActive(e.target.value === "active")}
                  className="w-full bg-ui-bg-field border border-ui-border-base rounded-md px-3 py-1.5 text-xs text-ui-fg-base focus:outline-hidden"
                >
                  <option value="active">Active</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
              <div className="sm:col-span-1">
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Click Link (Optional)</Text>
                <Input
                  placeholder="/collections"
                  value={formLinkUrl}
                  onChange={(e) => setFormLinkUrl(e.target.value)}
                />
              </div>
            </div>
          </Drawer.Body>

          <Drawer.Footer>
            <Button
              variant="secondary"
              onClick={() => setIsDrawerOpen(false)}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingBanner ? "Save Changes" : "Create Banner"}
            </Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Banners",
  icon: Photo,
})

export default BannersAdminPage
