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
  Textarea,
  Select,
  DropdownMenu,
  IconButton,
  Drawer,
  toast,
  Toaster,
} from "@medusajs/ui"
import {
  Newspaper,
  ArrowPath,
  EllipsisHorizontal,
  Plus,
  Trash,
  PencilSquare,
  ArrowUpRightOnBox,
  Check,
  Eye,
} from "@medusajs/icons"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../../lib/client"

export interface AdminBlogPost {
  id: string
  title: string
  slug: string
  subtitle?: string | null
  excerpt?: string | null
  category: string
  status: "draft" | "published" | "archived"
  published_at?: string | null
  reading_time?: string | null
  featured: boolean
  cover_image?: {
    url: string
    altText?: string
    caption?: string
  } | null
  author?: {
    name: string
    role: string
    avatar?: string
  } | null
  tags?: string[] | null
  related_products?: string[] | null
  content?: {
    leadParagraph?: string
    sections?: {
      heading?: string
      body: string[]
    }[]
    conclusion?: string
  } | null
  created_at: string
  updated_at: string
}

const CATEGORIES = [
  "Craft & Materials",
  "Culture & Manifesto",
  "Design & Silhouettes",
  "Sustainability",
]

const BlogAdminPage = () => {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<AdminBlogPost | null>(null)

  // Form State
  const [formTitle, setFormTitle] = useState("")
  const [formSlug, setFormSlug] = useState("")
  const [formSubtitle, setFormSubtitle] = useState("")
  const [formExcerpt, setFormExcerpt] = useState("")
  const [formCategory, setFormCategory] = useState(CATEGORIES[0])
  const [formStatus, setFormStatus] = useState<"draft" | "published">("published")
  const [formReadingTime, setFormReadingTime] = useState("5 min read")
  const [formAuthorName, setFormAuthorName] = useState("Atelier Beyond Humans")
  const [formAuthorRole, setFormAuthorRole] = useState("Textile Engineering & Design")
  const [formCoverImage, setFormCoverImage] = useState("")
  const [formLeadParagraph, setFormLeadParagraph] = useState("")
  const [formBodyText, setFormBodyText] = useState("")
  const [formTags, setFormTags] = useState("")

  const openCreateDrawer = () => {
    setEditingPost(null)
    setFormTitle("")
    setFormSlug("")
    setFormSubtitle("")
    setFormExcerpt("")
    setFormCategory(CATEGORIES[0])
    setFormStatus("published")
    setFormReadingTime("5 min read")
    setFormAuthorName("Atelier Beyond Humans")
    setFormAuthorRole("Textile Engineering & Design")
    setFormCoverImage("")
    setFormLeadParagraph("")
    setFormBodyText("")
    setFormTags("")
    setIsDrawerOpen(true)
  }

  const openEditDrawer = (post: AdminBlogPost) => {
    setEditingPost(post)
    setFormTitle(post.title || "")
    setFormSlug(post.slug || "")
    setFormSubtitle(post.subtitle || "")
    setFormExcerpt(post.excerpt || "")
    setFormCategory(post.category || CATEGORIES[0])
    setFormStatus(post.status === "published" ? "published" : "draft")
    setFormReadingTime(post.reading_time || "5 min read")
    setFormAuthorName(post.author?.name || "Atelier Beyond Humans")
    setFormAuthorRole(post.author?.role || "Textile Engineering & Design")
    setFormCoverImage(post.cover_image?.url || "")
    setFormLeadParagraph(post.content?.leadParagraph || "")
    const bodyStr = post.content?.sections
      ?.map((s) => (s.heading ? `## ${s.heading}\n\n` : "") + s.body.join("\n\n"))
      .join("\n\n") || ""
    setFormBodyText(bodyStr)
    setFormTags(Array.isArray(post.tags) ? post.tags.join(", ") : "")
    setIsDrawerOpen(true)
  }

  const handleTitleChange = (val: string) => {
    setFormTitle(val)
    if (!editingPost) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
      setFormSlug(generated)
    }
  }

  // Data Fetching
  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      return await sdk.client.fetch<{ posts: AdminBlogPost[]; count: number }>("/admin/blog")
    },
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      return await sdk.client.fetch("/admin/blog", {
        method: "POST",
        body: payload,
      })
    },
    onSuccess: () => {
      toast.success("Success", { description: "Blog post created successfully" })
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] })
      setIsDrawerOpen(false)
    },
    onError: (err: any) => {
      toast.error("Error", { description: err.message || "Failed to create post" })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return await sdk.client.fetch(`/admin/blog/${id}`, {
        method: "POST",
        body: payload,
      })
    },
    onSuccess: () => {
      toast.success("Success", { description: "Blog post updated successfully" })
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] })
      setIsDrawerOpen(false)
    },
    onError: (err: any) => {
      toast.error("Error", { description: err.message || "Failed to update post" })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await sdk.client.fetch(`/admin/blog/${id}`, {
        method: "DELETE",
      })
    },
    onSuccess: () => {
      toast.success("Success", { description: "Blog post deleted" })
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] })
    },
    onError: (err: any) => {
      toast.error("Error", { description: err.message || "Failed to delete post" })
    },
  })

  const handleSave = () => {
    if (!formTitle.trim()) {
      toast.error("Validation Error", { description: "Title is required" })
      return
    }
    if (!formSlug.trim()) {
      toast.error("Validation Error", { description: "Slug is required" })
      return
    }

    const sections = formBodyText
      .split(/\n\n+/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => {
        if (block.startsWith("## ")) {
          const lines = block.split("\n")
          const heading = lines[0].replace(/^##\s*/, "")
          const body = lines.slice(1).join("\n").trim()
          return { heading, body: body ? [body] : [] }
        }
        return { body: [block] }
      })

    const payload: any = {
      title: formTitle.trim(),
      slug: formSlug.trim(),
      subtitle: formSubtitle.trim() || null,
      excerpt: formExcerpt.trim() || null,
      category: formCategory,
      status: formStatus,
      published_at: formStatus === "published" ? new Date().toISOString() : null,
      reading_time: formReadingTime.trim() || "5 min read",
      author: {
        name: formAuthorName.trim() || "Atelier Beyond Humans",
        role: formAuthorRole.trim() || "Textile Engineering",
      },
      tags: formTags
        ? formTags.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
      content: {
        leadParagraph: formLeadParagraph.trim() || formExcerpt.trim(),
        sections,
      },
    }

    if (formCoverImage.trim()) {
      payload.cover_image = {
        url: formCoverImage.trim(),
        altText: formTitle.trim(),
      }
    }

    if (editingPost) {
      updateMutation.mutate({ id: editingPost.id, payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  // Filtered List
  const filteredPosts = useMemo(() => {
    const list = data?.posts || []
    return list.filter((post) => {
      const matchesStatus = statusFilter === "all" || post.status === statusFilter
      const matchesSearch =
        !searchTerm ||
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.category.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }, [data, searchTerm, statusFilter])

  return (
    <div className="flex flex-col gap-y-4 p-8 max-w-7xl mx-auto">
      <Toaster />
      
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Heading level="h1">Blogs & Editorial</Heading>
            <Badge size="small" color="blue">
              {data?.posts?.length || 0} Posts
            </Badge>
          </div>
          <Text className="text-ui-fg-subtle text-sm mt-1">
            Publish and manage architectural essays, drop announcements, and material studies.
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

          <Button variant="primary" size="small" onClick={openCreateDrawer}>
            <Plus className="size-3.5 mr-1.5" />
            New Post
          </Button>
        </div>
      </div>

      {/* ── Filters & Search ── */}
      <Container className="p-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="w-full sm:w-80">
            <Input
              size="small"
              placeholder="Search posts by title, slug, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Text className="text-ui-fg-subtle text-xs font-medium">Status:</Text>
            <div className="flex items-center gap-1">
              {["all", "published", "draft"].map((st) => (
                <Button
                  key={st}
                  variant={statusFilter === st ? "primary" : "secondary"}
                  size="small"
                  onClick={() => setStatusFilter(st)}
                  className="capitalize text-xs"
                >
                  {st}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Container>

      {/* ── Posts Table ── */}
      <Container className="p-0 overflow-hidden">
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Article Title</Table.HeaderCell>
              <Table.HeaderCell>Category</Table.HeaderCell>
              <Table.HeaderCell>Author</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell>Published</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Actions</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {isLoading ? (
              <Table.Row>
                <Table.Cell colSpan={6} className="text-center py-12 text-ui-fg-subtle">
                  Loading blog posts...
                </Table.Cell>
              </Table.Row>
            ) : filteredPosts.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={6} className="text-center py-12 text-ui-fg-subtle">
                  No articles found matching your criteria.
                </Table.Cell>
              </Table.Row>
            ) : (
              filteredPosts.map((post) => (
                <Table.Row key={post.id}>
                  {/* Title & Slug */}
                  <Table.Cell className="max-w-md">
                    <Text className="font-semibold text-ui-fg-base text-sm truncate">
                      {post.title}
                    </Text>
                    <Text className="text-xs text-ui-fg-subtle font-mono truncate">
                      /{post.slug}
                    </Text>
                  </Table.Cell>

                  {/* Category */}
                  <Table.Cell>
                    <Badge size="small" color="grey">
                      {post.category}
                    </Badge>
                  </Table.Cell>

                  {/* Author */}
                  <Table.Cell>
                    <Text className="text-xs text-ui-fg-base font-medium">
                      {post.author?.name || "—"}
                    </Text>
                    <Text className="text-[11px] text-ui-fg-subtle truncate max-w-[140px]">
                      {post.author?.role || ""}
                    </Text>
                  </Table.Cell>

                  {/* Status */}
                  <Table.Cell>
                    <StatusBadge
                      color={
                        post.status === "published"
                          ? "green"
                          : post.status === "draft"
                          ? "grey"
                          : "red"
                      }
                    >
                      <span className="capitalize">{post.status}</span>
                    </StatusBadge>
                  </Table.Cell>

                  {/* Published Date */}
                  <Table.Cell>
                    <Text className="text-xs text-ui-fg-subtle">
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "Not published"}
                    </Text>
                  </Table.Cell>

                  {/* Actions Dropdown */}
                  <Table.Cell className="text-right">
                    <DropdownMenu>
                      <DropdownMenu.Trigger asChild>
                        <IconButton variant="transparent" size="small">
                          <EllipsisHorizontal className="size-4" />
                        </IconButton>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Content>
                        <DropdownMenu.Item onClick={() => openEditDrawer(post)}>
                          <PencilSquare className="mr-2 size-4" />
                          Edit Article
                        </DropdownMenu.Item>

                        <DropdownMenu.Item
                          onClick={() => {
                            const newStatus = post.status === "published" ? "draft" : "published"
                            updateMutation.mutate({
                              id: post.id,
                              payload: {
                                status: newStatus,
                                published_at: newStatus === "published" ? new Date().toISOString() : null,
                              },
                            })
                          }}
                        >
                          <Check className="mr-2 size-4" />
                          {post.status === "published" ? "Switch to Draft" : "Publish Article"}
                        </DropdownMenu.Item>

                        <DropdownMenu.Item
                          onClick={() => {
                            window.open(`http://localhost:3000/blog/${post.slug}`, "_blank")
                          }}
                        >
                          <ArrowUpRightOnBox className="mr-2 size-4" />
                          Preview on Storefront
                        </DropdownMenu.Item>

                        <DropdownMenu.Separator />

                        <DropdownMenu.Item
                          className="text-ui-fg-error"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${post.title}"?`)) {
                              deleteMutation.mutate(post.id)
                            }
                          }}
                        >
                          <Trash className="mr-2 size-4" />
                          Delete Article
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

      {/* ── Create / Edit Post Drawer ── */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <Drawer.Content className="max-w-2xl overflow-y-auto">
          <Drawer.Header>
            <Drawer.Title>
              {editingPost ? "Edit Blog Article" : "Create New Blog Article"}
            </Drawer.Title>
            <Drawer.Description>
              {editingPost
                ? "Update copy, categories, or publication status for this essay."
                : "Draft a new long-form essay, material study, or atelier dispatch."}
            </Drawer.Description>
          </Drawer.Header>

          <Drawer.Body className="space-y-4 py-4">
            {/* Title */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Article Title *</Text>
              <Input
                placeholder="e.g. The Architecture of 500 GSM Double-Faced Terry"
                value={formTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>

            {/* Slug */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">URL Slug *</Text>
              <Input
                placeholder="e.g. the-architecture-of-500-gsm"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
              />
            </div>

            {/* Subtitle */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Subtitle</Text>
              <Input
                placeholder="Brief one-line editorial deck"
                value={formSubtitle}
                onChange={(e) => setFormSubtitle(e.target.value)}
              />
            </div>

            {/* Category & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Category</Text>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-ui-bg-field border border-ui-border-base rounded-md px-3 py-1.5 text-xs text-ui-fg-base focus:outline-hidden"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Status</Text>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full bg-ui-bg-field border border-ui-border-base rounded-md px-3 py-1.5 text-xs text-ui-fg-base focus:outline-hidden"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* Author Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Author Name</Text>
                <Input
                  value={formAuthorName}
                  onChange={(e) => setFormAuthorName(e.target.value)}
                />
              </div>
              <div>
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Author Role</Text>
                <Input
                  value={formAuthorRole}
                  onChange={(e) => setFormAuthorRole(e.target.value)}
                />
              </div>
            </div>

            {/* Cover Image URL & Reading Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Cover Image URL</Text>
                <Input
                  placeholder="https://images.unsplash.com/..."
                  value={formCoverImage}
                  onChange={(e) => setFormCoverImage(e.target.value)}
                />
              </div>
              <div>
                <Text className="text-xs font-medium text-ui-fg-base mb-1">Reading Time</Text>
                <Input
                  placeholder="e.g. 5 min read"
                  value={formReadingTime}
                  onChange={(e) => setFormReadingTime(e.target.value)}
                />
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Short Excerpt</Text>
              <Textarea
                rows={2}
                placeholder="Summary for search results and social cards..."
                value={formExcerpt}
                onChange={(e) => setFormExcerpt(e.target.value)}
              />
            </div>

            {/* Lead Paragraph */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Lead Opening Paragraph</Text>
              <Textarea
                rows={3}
                placeholder="The bold, impactful introductory paragraph..."
                value={formLeadParagraph}
                onChange={(e) => setFormLeadParagraph(e.target.value)}
              />
            </div>

            {/* Body Text */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">
                Body Content (Markdown format supported: use ## for section headings)
              </Text>
              <Textarea
                rows={8}
                placeholder="## 01 / First Chapter Heading&#10;&#10;Body paragraphs go here...&#10;&#10;## 02 / Second Chapter Heading&#10;&#10;More text..."
                value={formBodyText}
                onChange={(e) => setFormBodyText(e.target.value)}
              />
            </div>

            {/* Tags */}
            <div>
              <Text className="text-xs font-medium text-ui-fg-base mb-1">Tags (Comma-separated)</Text>
              <Input
                placeholder="e.g. 500 GSM, Organic Cotton, Drop 01"
                value={formTags}
                onChange={(e) => setFormTags(e.target.value)}
              />
            </div>
          </Drawer.Body>

          <Drawer.Footer className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={() => setIsDrawerOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="small"
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editingPost
                ? "Update Article"
                : "Create Article"}
            </Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Blogs",
  icon: Newspaper,
})

export default BlogAdminPage

