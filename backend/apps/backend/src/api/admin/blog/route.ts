import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BLOG_MODULE } from "../../../modules/blog"
import BlogModuleService from "../../../modules/blog/service"
import { createPostWorkflow } from "../../../workflows/blog/create-post"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const blogService: BlogModuleService = req.scope.resolve(BLOG_MODULE)
  const { status, category, take = 50, skip = 0 } = req.query as {
    status?: string
    category?: string
    take?: string | number
    skip?: string | number
  }

  const filters: Record<string, any> = {}
  if (status) filters.status = status
  if (category) filters.category = category

  const [posts, count] = await blogService.listAndCountPosts(filters, {
    take: Number(take),
    skip: Number(skip),
    order: { created_at: "DESC" },
  })

  res.json({
    posts,
    count,
    limit: Number(take),
    offset: Number(skip),
  })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as any

  const { result } = await createPostWorkflow(req.scope).run({
    input: body,
  })

  res.status(201).json({ post: result })
}

