import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BLOG_MODULE } from "../../../modules/blog"
import BlogModuleService from "../../../modules/blog/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const blogService: BlogModuleService = req.scope.resolve(BLOG_MODULE)

  const { category, tag, take = 50, skip = 0 } = req.query as {
    category?: string
    tag?: string
    take?: string | number
    skip?: string | number
  }

  const filters: Record<string, any> = {
    status: "published",
  }

  if (category && category !== "All") {
    filters.category = category
  }

  const [posts, count] = await blogService.listAndCountPosts(filters, {
    take: Number(take),
    skip: Number(skip),
    order: { published_at: "DESC" },
  })

  let finalPosts = posts
  if (tag) {
    finalPosts = posts.filter((p: any) =>
      Array.isArray(p.tags) && p.tags.some((t: string) => t.toLowerCase() === tag.toLowerCase())
    )
  }

  res.json({
    posts: finalPosts,
    count: finalPosts.length,
    total: count,
    limit: Number(take),
    offset: Number(skip),
  })
}

