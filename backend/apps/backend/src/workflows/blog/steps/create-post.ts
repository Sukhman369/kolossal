import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BLOG_MODULE } from "../../../modules/blog"
import BlogModuleService from "../../../modules/blog/service"

export type CreatePostInput = {
  title: string
  slug: string
  subtitle?: string | null
  excerpt?: string | null
  category?: string
  status?: "draft" | "published" | "archived"
  published_at?: Date | null
  reading_time?: string | null
  featured?: boolean
  cover_image?: any
  author?: any
  tags?: string[] | null
  related_products?: string[] | null
  content?: any
  seo?: any
  metadata?: any
}

export const createPostStep = createStep(
  "create-post",
  async (input: CreatePostInput, { container }) => {
    const blogService: BlogModuleService = container.resolve(BLOG_MODULE)
    const post = await blogService.createPosts(input as any)
    return new StepResponse(post, post.id)
  },
  async (id: string, { container }) => {
    if (!id) return
    const blogService: BlogModuleService = container.resolve(BLOG_MODULE)
    await blogService.deletePosts(id)
  }
)
