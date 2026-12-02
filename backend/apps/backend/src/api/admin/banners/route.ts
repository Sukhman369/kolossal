import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BANNER_MODULE } from "../../../modules/banner"
import BannerModuleService from "../../../modules/banner/service"
import { createBannerWorkflow } from "../../../workflows/banner/create-banner"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const bannerService: BannerModuleService = req.scope.resolve(BANNER_MODULE)
  const [banners, count] = await bannerService.listAndCountBanners(
    {},
    {
      take: 50,
      order: { sort_order: "ASC", created_at: "DESC" },
    }
  )

  res.json({ banners, count })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as any
  const { result } = await createBannerWorkflow(req.scope).run({
    input: {
      title: body.title,
      subtitle: body.subtitle ?? null,
      image_url: body.image_url,
      mobile_image_url: body.mobile_image_url ?? null,
      link_url: body.link_url ?? null,
      sort_order: Number(body.sort_order ?? 0),
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
    },
  })

  res.status(201).json({ banner: result })
}
