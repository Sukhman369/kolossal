import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BLOG_MODULE } from "../../../../modules/blog"
import BlogModuleService from "../../../../modules/blog/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const blogService: BlogModuleService = req.scope.resolve(BLOG_MODULE)
  const { slug } = req.params

  const [post] = await blogService.listPosts({ slug })

  if (!post) {
    return res.status(404).json({ message: `Post with slug "${slug}" not found` })
  }

  res.json({ post })
}

