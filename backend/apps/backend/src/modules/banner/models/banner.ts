import { model } from "@medusajs/framework/utils"

export const Banner = model.define("banner", {
  id: model.id().primaryKey(),
  title: model.text(),
  subtitle: model.text().nullable(),
  image_url: model.text(),
  mobile_image_url: model.text().nullable(),
  link_url: model.text().nullable(),
  sort_order: model.number().default(0),
  is_active: model.boolean().default(true),
})

export default Banner
