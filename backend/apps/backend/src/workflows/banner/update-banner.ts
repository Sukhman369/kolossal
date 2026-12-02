import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { BANNER_MODULE } from "../../modules/banner"
import BannerModuleService from "../../modules/banner/service"

export interface UpdateBannerInput {
  id: string
  title?: string
  subtitle?: string | null
  image_url?: string
  mobile_image_url?: string | null
  link_url?: string | null
  sort_order?: number
  is_active?: boolean
}

const updateBannerStep = createStep(
  "update-banner-step",
  async (input: UpdateBannerInput, { container }) => {
    const bannerService: BannerModuleService = container.resolve(BANNER_MODULE)
    const prev = await bannerService.retrieveBanner(input.id)
    const { id, ...data } = input
    const updated = await bannerService.updateBanners({ id, ...data })
    return new StepResponse(updated, prev)
  },
  async (prev: any, { container }) => {
    if (!prev) return
    const bannerService: BannerModuleService = container.resolve(BANNER_MODULE)
    await bannerService.updateBanners({
      id: prev.id,
      title: prev.title,
      subtitle: prev.subtitle,
      image_url: prev.image_url,
      mobile_image_url: prev.mobile_image_url,
      link_url: prev.link_url,
      sort_order: prev.sort_order,
      is_active: prev.is_active,
    })
  }
)

export const updateBannerWorkflow = createWorkflow(
  "update-banner-workflow",
  (input: UpdateBannerInput) => {
    const banner = updateBannerStep(input)
    return new WorkflowResponse(banner)
  }
)
