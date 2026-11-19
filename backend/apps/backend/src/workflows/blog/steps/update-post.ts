import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BLOG_MODULE } from "../../../modules/blog"
import BlogModuleService from "../../../modules/blog/service"
import { CreatePostInput } from "./create-post"

export type UpdatePostInput = Partial<CreatePostInput> & { id: string }

export const updatePostStep = createStep(
  "update-post",
  async (input: UpdatePostInput, { container }) => {
    const blogService: BlogModuleService = container.resolve(BLOG_MODULE)
    const previous = await blogService.retrievePost(input.id)
    const post = await blogService.updatePosts(input as any)
    return new StepResponse(post, previous)
  },
  async (previous: any, { container }) => {
    if (!previous?.id) return
    const blogService: BlogModuleService = container.resolve(BLOG_MODULE)
    await blogService.updatePosts(previous as any)
  }
)
