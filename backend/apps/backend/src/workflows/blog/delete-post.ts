import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deletePostStep, DeletePostInput } from "./steps/delete-post"

export const deletePostWorkflow = createWorkflow(
  "delete-post",
  function (input: DeletePostInput) {
    const result = deletePostStep(input)
    return new WorkflowResponse(result)
  }
)

export default deletePostWorkflow

