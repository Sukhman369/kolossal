import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BANNER_MODULE } from "../../../../modules/banner"
import BannerModuleService from "../../../../modules/banner/service"
import { updateBannerWorkflow } from "../../../../workflows/banner/update-banner"
import { deleteBannerWorkflow } from "../../../../workflows/banner/delete-banner"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const bannerService: BannerModuleService = req.scope.resolve(BANNER_MODULE)
  const { id } = req.params
  const banner = await bannerService.retrieveBanner(id)
  if (!banner) {
    return res.status(404).json({ message: `Banner with id "${id}" not found` })
  }
  res.json({ banner })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const body = req.body as any
  const { result } = await updateBannerWorkflow(req.scope).run({
    input: {
      id,
      ...body,
    },
  })
  res.json({ banner: result })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const { result } = await deleteBannerWorkflow(req.scope).run({
    input: { id },
  })
  res.json({ id: result.id, deleted: true })
}
