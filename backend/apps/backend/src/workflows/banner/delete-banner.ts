import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { BANNER_MODULE } from "../../modules/banner"
import BannerModuleService from "../../modules/banner/service"

const deleteBannerStep = createStep(
  "delete-banner-step",
  async (input: { id: string }, { container }) => {
    const bannerService: BannerModuleService = container.resolve(BANNER_MODULE)
    await bannerService.softDeleteBanners(input.id)
    return new StepResponse({ id: input.id }, input.id)
  },
  async (id: string, { container }) => {
    if (!id) return
    const bannerService: BannerModuleService = container.resolve(BANNER_MODULE)
    await bannerService.restoreBanners(id)
  }
)

export const deleteBannerWorkflow = createWorkflow(
  "delete-banner-workflow",
  (input: { id: string }) => {
    const res = deleteBannerStep(input)
    return new WorkflowResponse(res)
  }
)
