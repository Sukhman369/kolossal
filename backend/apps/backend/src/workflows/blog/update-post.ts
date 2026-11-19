import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { updatePostStep, UpdatePostInput } from "./steps/update-post"

export const updatePostWorkflow = createWorkflow(
  "update-post",
  function (input: UpdatePostInput) {
    const post = updatePostStep(input)
    return new WorkflowResponse(post)
  }
)

export default updatePostWorkflow

