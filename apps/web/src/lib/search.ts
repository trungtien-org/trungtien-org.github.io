import type { CatalogItem } from "../types/catalog";

const aliases: Record<string, string> = {
  button: "nút bấm hành động",
  input: "ô nhập liệu",
  dialog: "modal hộp thoại",
  card: "thẻ nội dung",
  table: "bảng",
  "data-table": "bảng dữ liệu",
  switch: "công tắc",
  slider: "thanh trượt",
  "command-menu": "palette lệnh",
  checkbox: "ô chọn",
  "date-picker": "chọn ngày",
  avatar: "ảnh đại diện",
};
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .replace(/[-_\s]+/g, " ")
    .trim();

export function searchItems(items: CatalogItem[], query: string) {
  const q = normalize(query);
  if (!q) return items;
  function rank(item: CatalogItem) {
    const slug = normalize(item.slug);
    const title = normalize(item.title);
    if (slug === q || title === q || normalize(item.id) === q) return 0;
    if (slug.includes(q) || title.includes(q)) return 1;
    if (normalize(aliases[item.slug] ?? "").includes(q)) return 2;
    if (
      normalize(
        `${item.group} ${item.libName} ${item.group === "foundation" ? "nền tảng" : ""}`,
      ).includes(q)
    )
      return 3;
    return normalize(item.description).includes(q) ? 4 : -1;
  }
  return items
    .map((item) => ({ item, rank: rank(item) }))
    .filter((hit) => hit.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((hit) => hit.item);
}
