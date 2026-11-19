import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BLOG_MODULE } from "../../../../modules/blog"
import BlogModuleService from "../../../../modules/blog/service"
import { updatePostWorkflow } from "../../../../workflows/blog/update-post"
import { deletePostWorkflow } from "../../../../workflows/blog/delete-post"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const blogService: BlogModuleService = req.scope.resolve(BLOG_MODULE)
  const { id } = req.params

  const post = await blogService.retrievePost(id)
  if (!post) {
    return res.status(404).json({ message: `Post with id "${id}" not found` })
  }

  res.json({ post })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const body = req.body as any

  const { result } = await updatePostWorkflow(req.scope).run({
    input: {
      id,
      ...body,
    },
  })

  res.json({ post: result })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params

  const { result } = await deletePostWorkflow(req.scope).run({
    input: { id },
  })

  res.json({ id: result.id, deleted: true })
}

