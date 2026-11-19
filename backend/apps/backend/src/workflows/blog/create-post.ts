import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createPostStep, CreatePostInput } from "./steps/create-post"

export const createPostWorkflow = createWorkflow(
  "create-post",
  function (input: CreatePostInput) {
    const post = createPostStep(input)
    return new WorkflowResponse(post)
  }
)

export default createPostWorkflow

