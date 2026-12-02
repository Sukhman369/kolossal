import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BANNER_MODULE } from "../../../modules/banner"
import BannerModuleService from "../../../modules/banner/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const bannerService: BannerModuleService = req.scope.resolve(BANNER_MODULE)
  const [banners, count] = await bannerService.listAndCountBanners(
    { is_active: true },
    {
      take: 5,
      order: { sort_order: "ASC", created_at: "DESC" },
    }
  )

  res.json({ banners, count })
}
