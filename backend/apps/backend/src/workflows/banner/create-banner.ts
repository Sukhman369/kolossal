import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { BANNER_MODULE } from "../../modules/banner"
import BannerModuleService from "../../modules/banner/service"

export interface CreateBannerInput {
  title: string
  subtitle?: string | null
  image_url: string
  mobile_image_url?: string | null
  link_url?: string | null
  sort_order?: number
  is_active?: boolean
}

const createBannerStep = createStep(
  "create-banner-step",
  async (input: CreateBannerInput, { container }) => {
    const bannerService: BannerModuleService = container.resolve(BANNER_MODULE)
    const banner = await bannerService.createBanners(input)
    return new StepResponse(banner, banner.id)
  },
  async (id: string, { container }) => {
    if (!id) return
    const bannerService: BannerModuleService = container.resolve(BANNER_MODULE)
    await bannerService.deleteBanners(id)
  }
)

export const createBannerWorkflow = createWorkflow(
  "create-banner-workflow",
  (input: CreateBannerInput) => {
    const banner = createBannerStep(input)
    return new WorkflowResponse(banner)
  }
)
