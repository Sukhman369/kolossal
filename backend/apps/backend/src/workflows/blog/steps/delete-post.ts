import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BLOG_MODULE } from "../../../modules/blog"
import BlogModuleService from "../../../modules/blog/service"

export type DeletePostInput = { id: string }

export const deletePostStep = createStep(
  "delete-post",
  async (input: DeletePostInput, { container }) => {
    const blogService: BlogModuleService = container.resolve(BLOG_MODULE)
    const previous = await blogService.retrievePost(input.id)
    await blogService.deletePosts(input.id)
    return new StepResponse({ id: input.id }, previous)
  },
  async (previous: any, { container }) => {
    if (!previous?.id) return
    const blogService: BlogModuleService = container.resolve(BLOG_MODULE)
    await blogService.createPosts(previous)
  }
)

