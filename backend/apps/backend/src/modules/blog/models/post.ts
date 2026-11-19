import { model } from "@medusajs/framework/utils"

export const Post = model.define("post", {
  id: model.id().primaryKey(),
  title: model.text(),
  slug: model.text().unique(),
  subtitle: model.text().nullable(),
  excerpt: model.text().nullable(),
  category: model.text().default("Editorial"),
  status: model.enum(["draft", "published", "archived"]).default("draft"),
  published_at: model.dateTime().nullable(),
  reading_time: model.text().nullable(),
  featured: model.boolean().default(false),
  cover_image: model.json().nullable(),
  author: model.json().nullable(),
  tags: model.array().nullable(),
  related_products: model.array().nullable(),
  content: model.json().nullable(),
  seo: model.json().nullable(),
  metadata: model.json().nullable(),
})

export default Post

