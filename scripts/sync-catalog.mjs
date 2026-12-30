#!/usr/bin/env node
/**
 * scripts/sync-catalog.mjs
 * Single-source-of-truth aggregator for all 7 trungtien-org UI libraries.
 *
 * Strictly READ-ONLY on sibling repos under /home/quantri/projects/trungtien-org/<lib>.
 * Supports --remote to fetch from https://trungtien-org.github.io/<lib>/ when local siblings are absent.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SIBLING_ROOT = process.env.HUB_LIBRARY_ROOT || path.resolve(ROOT, "..");
const PUBLIC_DIR = path.join(ROOT, "apps/web/public");
const PREVIEWS_DIR = path.join(PUBLIC_DIR, "previews");
const REGISTRY_DIR = path.join(PUBLIC_DIR, "r");

const USE_REMOTE = process.argv.includes("--remote");
const SITE_ORIGIN = "https://trungtien-org.github.io";
const HUB_VERSION = "1.2.0";

const LIBRARY_SPECS = [
  {
    slug: "nibble-ui",
    name: "Nibble UI",
    providerSlug: "nibble-provider",
    styleSlug: "nibble-styles",
    docsPrefix: "docs/components",
    themeUrlMode: "path-themes",
    heroSource: "docs/images/hero-showcase.png",
    category: "retro",
    iconCount: 113,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AA",
    badge: "125 Pixel Items · 5 Eras",
    badgeVi: "125 Mục Pixel · 5 Kỷ nguyên",
    tagline:
      "Multi-era pixel component library across 8-Bit, Game Boy, RPG, Win98 & Neo with Bayer dithering, CRT scanlines & 8-bit Web Audio.",
    taglineVi:
      "Thư viện giao diện pixel đa kỷ nguyên (8-Bit, Game Boy, RPG, Win98, Neo) với dither Bayer, CRT scanline và âm thanh Web Audio 8-bit.",
    highlights: [
      "5 eras × Light/Dark + 4 pixel densities",
      "113 16×16 pixel SVG icons & PixelWorld",
      "Zero-asset 8-bit Web Audio SFX engine",
    ],
    highlightsVi: [
      "5 kỷ nguyên × Sáng/Tối + 4 mật độ pixel",
      "113 biểu tượng SVG pixel 16×16 & PixelWorld",
      "Âm thanh 8-bit Web Audio không cần tệp ngoài",
    ],
    bestFor: ["Indie Games", "Retro Tools", "Playful DevTools", "Arcade Dashboards"],
    bestForVi: ["Game Indie", "Công cụ Retro", "DevTools cá tính", "Bảng điều khiển Arcade"],
    themes: [
      {
        theme: "8bit",
        name: "8-Bit NES",
        era: "1985 Console",
        category: "retro",
        traits: "Hard 2px stepped bevels, high-contrast primary cartridge palette, crisp arcade snap.",
        traitsVi: "Viền bậc thang 2px cứng cáp, bảng màu băng game tương phản cao, nhịp arcade sắc gọn.",
      },
      {
        theme: "gameboy",
        name: "Game Boy DMG",
        era: "1989 Handheld",
        category: "retro",
        traits: "Authentic 4-shade olive LCD matrix with dot-grid texture and nostalgic handheld clarity.",
        traitsVi: "Ma trận LCD 4 sắc ô-liu nguyên bản với lưới chấm hoài niệm, cực rõ nét.",
      },
      {
        theme: "rpg",
        name: "16-Bit RPG",
        era: "1994 JRPG",
        category: "retro",
        traits: "Ornate double-framed parchment & indigo dialog boxes with typewriter quest rhythm.",
        traitsVi: "Khung đôi cổ điển màu giấy da & chàm sâu, nhịp thoại đánh máy chuẩn nhập vai.",
      },
      {
        theme: "win98",
        name: "Win98 Classic",
        era: "1998 Desktop",
        category: "retro",
        traits: "Chiseled 3D beveled chrome, system grey surfaces, classic title bars and status wells.",
        traitsVi: "Khung nổi 3D vát cạnh cổ điển, bề mặt xám hệ thống, thanh tiêu đề máy tính thập niên 90.",
      },
      {
        theme: "neo",
        name: "Neo Pixel",
        era: "2026 Modern Pixel",
        category: "retro",
        traits: "High-DPI micro-pixel craft balancing crisp retro geometry with modern SaaS readability.",
        traitsVi: "Micro-pixel độ phân giải cao cân bằng hình khối retro sắc sảo với độ dễ đọc SaaS hiện đại.",
      },
    ],
  },
  {
    slug: "dial-ui",
    name: "Dial UI",
    providerSlug: "dial-provider",
    styleSlug: "dial-styles",
    docsPrefix: "docs",
    themeUrlMode: "query-theme",
    heroSource: "docs/screenshots/rams-light.png",
    category: "hardware",
    iconCount: 71,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AA/AAA",
    badge: "Tactile Hardware & Synth",
    badgeVi: "Phần cứng & Synth Xúc giác",
    tagline:
      "Tactile hardware, industrial design & analog synth UI with rotary/catenary physics, zero-asset mechanical acoustics & 71 vector icons.",
    taglineVi:
      "Giao diện phần cứng xúc giác, thiết kế công nghiệp & synth analog với vật lý núm xoay, âm học cơ khí và 71 biểu tượng kỹ thuật.",
    highlights: [
      "Rotary knobs, VU meters, step sequencers & patch cables",
      "5 industrial eras from Dieter Rams to Avionics MFD",
      "Procedural Web Audio mechanical clicks & relays",
    ],
    highlightsVi: [
      "Núm xoay rotary, đồng hồ VU, sequencer & dây nối patch",
      "5 kỷ nguyên công nghiệp từ Dieter Rams tới Avionics MFD",
      "Âm thanh cơ khí Web Audio sinh trực tiếp không cần asset",
    ],
    bestFor: ["Audio / DAW Apps", "IoT & Robotics", "AI Agent Consoles", "Telemetry & DevTools"],
    bestForVi: ["Ứng dụng Âm thanh / DAW", "IoT & Robotics", "Bảng điều khiển AI Agent", "Đo đạc & DevTools"],
    themes: [
      {
        theme: "rams",
        name: "Dieter Rams",
        era: "1960s Braun",
        category: "hardware",
        traits: "Warm matte off-white aluminum, restrained vermilion accent dot, honest functional grids.",
        traitsVi: "Nhôm mờ trắng ngà ấm, điểm nhấn đỏ son tiết chế, bố cục công năng trung thực.",
      },
      {
        theme: "field",
        name: "Field Recorder",
        era: "Portable Synth",
        category: "hardware",
        traits: "Anodized dark slate chassis, high-contrast OLED readouts, tactile orange & cyan encoders.",
        traitsVi: "Vỏ xám đá anod hóa, màn hình OLED tương phản cao, nút xoay cam & lam xúc giác.",
      },
      {
        theme: "eurorack",
        name: "Eurorack Modular",
        era: "Analog Patchbay",
        category: "hardware",
        traits: "Brushed faceplate rails, patch jack rings, calibrated voltage markings and catenary cables.",
        traitsVi: "Mặt máy nhôm xước có thanh ray, ổ cắm jack patch và đường dây catenary mô phỏng.",
      },
      {
        theme: "avionics",
        name: "Avionics MFD",
        era: "Cockpit Instrument",
        category: "hardware",
        traits: "Night-cockpit charcoal, guarded toggle covers, crisp amber/green instrument telemetry.",
        traitsVi: "Buồng lái ban đêm than đậm, công tắc có nắp bảo vệ, thông số vàng hổ phách & xanh lục.",
      },
      {
        theme: "oscilloscope",
        name: "Oscilloscope CRT",
        era: "Lab Bench",
        category: "hardware",
        traits: "Calibrated graticule divisions, phosphor trace clarity, precision laboratory readouts.",
        traitsVi: "Lưới chia độ phòng thí nghiệm chuẩn xác, nét sóng rõ ràng cho đo đạc thời gian thực.",
      },
    ],
  },
  {
    slug: "folio-ui",
    name: "Folio UI",
    providerSlug: "folio-provider",
    styleSlug: "folio-styles",
    docsPrefix: "docs",
    themeUrlMode: "query-theme",
    heroSource: "docs/screenshots/risograph-light.png",
    category: "editorial",
    iconCount: 52,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AAA (10/10)",
    badge: "WCAG AAA 10/10 · Print Craft",
    badgeVi: "WCAG AAA 10/10 · In Ấn & Biên Tập",
    tagline:
      "Tactile print, paper craft & editorial publishing UI across Risograph, Broadsheet, Notebook, Blueprint & Zine with Vietnamese typography.",
    taglineVi:
      "Thư viện in ấn, giấy mỹ thuật & xuất bản biên tập qua 5 chất liệu Risograph, Broadsheet, Notebook, Blueprint, Zine tối ưu tiếng Việt.",
    highlights: [
      "10/10 WCAG AAA measured contrast across 5 materials",
      "GPU-safe paper grain, soy-ink halftone & wax/rubber stamps",
      "5/5 knu-* strict checkers = 0 issues",
    ],
    highlightsVi: [
      "10/10 bảng màu đạt tương phản WCAG AAA thực đo",
      "Hạt giấy an toàn GPU, halftone mực đậu nành & dấu mộc",
      "5/5 bộ kiểm chứng knu-* strict = 0 lỗi",
    ],
    bestFor: ["Blogs & Magazines", "Publishing Platforms", "Knowledge Bases", "Research Journals"],
    bestForVi: ["Blog & Tạp chí", "Nền tảng Xuất bản", "Kho tri thức", "Tập san Nghiên cứu"],
    themes: [
      {
        theme: "risograph",
        name: "Risograph Soy Ink",
        era: "Independent Print",
        category: "editorial",
        traits: "Warm uncoated Munken stock with fluorescent overprint soy inks and crisp registration marks.",
        traitsVi: "Giấy Munken mộc ấm áp với mực đậu nành in chồng lớp và dấu căn bản in sắc nét.",
      },
      {
        theme: "broadsheet",
        name: "Broadsheet News",
        era: "Classic Newspaper",
        category: "editorial",
        traits: "Multi-column hairline rules, Newsreader editorial serif hierarchy, authoritative ink contrast.",
        traitsVi: "Lưới cột báo chí kẻ hairline, phân cấp serif Newsreader sang trọng, tương phản mực sâu.",
      },
      {
        theme: "notebook",
        name: "Field Notebook",
        era: "Stationery",
        category: "editorial",
        traits: "24px dot-grid sheets, ruled red margin guides, tactile index tabs and annotation blocks.",
        traitsVi: "Trang chấm bi 24px, lề đỏ kẻ dọc, thẻ mục lục giấy và khối ghi chú trực quan.",
      },
      {
        theme: "blueprint",
        name: "Architectural Blueprint",
        era: "Cyanotype CAD",
        category: "editorial",
        traits: "100% IBM Plex Mono drafting specs, Prussian cyanotype paper, technical drawing title blocks.",
        traitsVi: "100% IBM Plex Mono kỹ thuật, nền lam cyanotype, khung tên bản vẽ chuẩn kiến trúc.",
      },
      {
        theme: "zine",
        name: "Cut-Paste Zine",
        era: "Indie Collage",
        category: "editorial",
        traits: "Kraft paper warmth, bold uppercase stamp badges, asymmetrical editorial collage energy.",
        traitsVi: "Giấy kraft ấm, nhãn đóng dấu in đậm, năng lượng cắt dán xuất bản độc lập.",
      },
    ],
  },
  {
    slug: "inkwell-ui",
    name: "Inkwell UI",
    providerSlug: "inkwell-provider",
    styleSlug: "inkwell-styles",
    docsPrefix: "docs",
    themeUrlMode: "query-theme",
    heroSource: "docs/screenshots/woodblock-light-vi.png",
    category: "creative",
    iconCount: 65,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AA/AAA",
    badge: "Đông Hồ Woodblock & Ink",
    badgeVi: "Tranh Đông Hồ & Mực Tay",
    tagline:
      "Hand-drawn ink, architectural draft, watercolor, Vietnamese Đông Hồ woodblock & chalkboard UI built on deterministic SVG paths.",
    taglineVi:
      "Giao diện vẽ tay mực nho, phác thảo kiến trúc, màu nước, tranh khắc gỗ Đông Hồ Việt Nam và bảng phấn trên đường nét SVG tất định.",
    highlights: [
      "Deterministic sketchy SVG outlines & seal stamps",
      "Vietnamese Đông Hồ woodblock & sumi ink mediums",
      "65 hand-drawn organic SVG icons + foley Web Audio",
    ],
    highlightsVi: [
      "Đường viền vẽ tay SVG tất định & triện khắc gỗ",
      "Chất liệu tranh Đông Hồ Việt Nam & mực thủy mặc",
      "65 biểu tượng vẽ tay hữu cơ + âm thanh bút giấy",
    ],
    bestFor: ["EdTech & Learning", "Vietnamese Culture & Art", "Storytelling & Portfolios", "Creative Notes"],
    bestForVi: ["EdTech & Học tập", "Văn hóa & Nghệ thuật Việt", "Kể chuyện & Portfolio", "Ghi chú Sáng tạo"],
    themes: [
      {
        theme: "ink",
        name: "Sumi Ink",
        era: "Calligraphy",
        category: "creative",
        traits: "Expressive fountain-pen strokes on rice paper with vermilion hanko accent seals.",
        traitsVi: "Nét bút mực đậm nhạt trên nền giấy dó cùng dấu triện đỏ son điểm xuyết.",
      },
      {
        theme: "draft",
        name: "Architect Draft",
        era: "Studio Sketch",
        category: "creative",
        traits: "Graphite pencil precision, isometric tick marks, clean architectural margin callouts.",
        traitsVi: "Nét chì than kiến trúc sắc sảo, vạch chia tỷ lệ và ghi chú bản phác thảo gọn gàng.",
      },
      {
        theme: "watercolor",
        name: "Watercolor Wash",
        era: "Fine Art Paper",
        category: "creative",
        traits: "Soft cold-press cotton surface, gentle pigment washes and calm gallery spacing.",
        traitsVi: "Giấy cotton ép lạnh dịu mắt, mảng loang màu nước tinh tế và nhịp khoảng trắng phòng tranh.",
      },
      {
        theme: "woodblock",
        name: "Đông Hồ Woodblock",
        era: "Vietnamese Heritage",
        category: "creative",
        traits: "Warm giấy điệp shell paper, bold carved woodcut frames, traditional lacquer red & indigo.",
        traitsVi: "Giấy điệp ấm truyền thống, khung khắc gỗ sắc nét, sắc đỏ son và chàm dân gian Việt.",
      },
      {
        theme: "chalk",
        name: "Classroom Chalk",
        era: "Blackboard",
        category: "creative",
        traits: "Deep slate chalkboard texture with crisp white & pastel chalk strokes built for teaching.",
        traitsVi: "Nền bảng đá đen sâu cùng nét phấn trắng và pastel rõ nét dành cho giảng dạy.",
      },
    ],
  },
  {
    slug: "prism-ui",
    name: "Prism UI",
    providerSlug: "prism-provider",
    styleSlug: "prism-styles",
    docsPrefix: "docs",
    themeUrlMode: "query-theme",
    heroSource: "docs/screenshots/hero-liquid-glass-dark.png",
    category: "commercial",
    iconCount: 76,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AA/AAA",
    badge: "Optical Glass & Materials",
    badgeVi: "Kính Quang Học & Vật Liệu",
    tagline:
      "Optical glass, pointer-reactive light rig & tactile architectural materials across Liquid Glass, Acrylic, Ceramic, Anodized & Obsidian.",
    taglineVi:
      "Kính quang học, hệ ánh sáng phản hồi con trỏ và 5 vật liệu kiến trúc (Liquid Glass, Acrylic, Ceramic, Anodized, Obsidian).",
    highlights: [
      "rAF-throttled Pointer Light Rig + SVG optical refraction",
      "5 calibrated physical materials × Light/Dark",
      "76 crisp geometric icons + subtle glass/ceramic acoustics",
    ],
    highlightsVi: [
      "Hệ chiếu sáng theo con trỏ rAF + khúc xạ quang học SVG",
      "5 vật liệu vật lý chuẩn xác × Sáng/Tối",
      "76 biểu tượng hình học sắc nét + âm thanh gốm/kính nhẹ",
    ],
    bestFor: ["Flagship SaaS & Consumer", "Spatial & Vision Apps", "Fintech & Consumer AI", "Design Systems"],
    bestForVi: ["SaaS & Sản phẩm Cao cấp", "Ứng dụng Không gian", "Fintech & AI Người dùng", "Hệ thống Thiết kế"],
    themes: [
      {
        theme: "liquid-glass",
        name: "Liquid Glass",
        era: "Spatial Optics",
        category: "commercial",
        traits: "Specular rim refraction, layered translucent lenses and fluid depth calibrated for contrast.",
        traitsVi: "Khúc xạ viền sáng tinh tế, lớp thấu kính mờ sâu có kiểm chuẩn tương phản chữ.",
      },
      {
        theme: "acrylic",
        name: "Frosted Acrylic",
        era: "Studio Diffusion",
        category: "commercial",
        traits: "Balanced matte backdrop diffusion with crisp 1px edge highlights for calm productivity.",
        traitsVi: "Khuếch tán mờ cân bằng với viền sáng 1px gọn gàng cho không gian làm việc tĩnh lặng.",
      },
      {
        theme: "ceramic",
        name: "Glazed Ceramic",
        era: "Porcelain Craft",
        category: "commercial",
        traits: "Warm porcelain surfaces, soft tactile elevation and quiet mineral neutrality.",
        traitsVi: "Bề mặt gốm sứ ấm áp, độ nổi xúc giác nhẹ và sắc khoáng trung tính tinh khiết.",
      },
      {
        theme: "anodized",
        name: "Anodized CNC",
        era: "Precision Metal",
        category: "commercial",
        traits: "Bead-blasted aluminum sheen, chamfered hairline edges and milled industrial clarity.",
        traitsVi: "Bề mặt nhôm phay CNC mịn, viền vát hairline chuẩn xác và độ rõ công nghiệp.",
      },
      {
        theme: "obsidian",
        name: "Obsidian Monolith",
        era: "Dark Luxury",
        category: "commercial",
        traits: "Deep volcanic slate surfaces with razor-thin mineral reflections and zero muddy grey.",
        traitsVi: "Bề mặt đá núi lửa sâu thẳm với phản xạ viền mảnh sắc nét, không đục xám.",
      },
    ],
  },
  {
    slug: "forma-ui",
    name: "Forma UI",
    providerSlug: "forma-provider",
    styleSlug: "forma-styles",
    docsPrefix: "docs",
    themeUrlMode: "query-theme",
    heroSource: "docs/screenshots/hero-swiss-light.png",
    category: "commercial",
    iconCount: 48,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AA/AAA",
    badge: "Swiss Grid · Bauhaus · TUI",
    badgeVi: "Lưới Thụy Sĩ · Bauhaus · TUI",
    tagline:
      "Swiss Graphic, Bauhaus, Neo-Brutal, High-Density TUI & Kinetic Poster UI with Solari SplitFlapBoard, SBB RailwayClock & 12-col grid.",
    taglineVi:
      "Đồ họa Thụy Sĩ, Bauhaus, Neo-Brutal, TUI mật độ cao & Poster động với bảng lật SplitFlapBoard, đồng hồ SBB và lưới 12 cột.",
    highlights: [
      "SplitFlapBoard, SwissRailwayClock & exposed 12-col grid",
      "5 graphic movements × Light/Dark + bilingual grotesque type",
      "5/5 knu-* strict checkers = 0 issues",
    ],
    highlightsVi: [
      "Bảng lật SplitFlapBoard, đồng hồ SBB & lưới 12 cột hiện rõ",
      "5 trường phái đồ họa × Sáng/Tối + chữ grotesque Việt/Anh",
      "5/5 bộ kiểm chứng knu-* strict = 0 lỗi",
    ],
    bestFor: ["Agencies & Studios", "Ops & Terminal TUIs", "Editorial Dashboards", "Event & Transit Displays"],
    bestForVi: ["Agency & Studio", "Vận hành & TUI Terminal", "Bảng điều khiển Biên tập", "Màn hình Sự kiện & Giao thông"],
    themes: [
      {
        theme: "swiss",
        name: "Swiss International",
        era: "1960s Zurich",
        category: "commercial",
        traits: "Strict 12-column mathematical grid, asymmetrical typography and pure red/black/white clarity.",
        traitsVi: "Lưới toán học 12 cột nghiêm ngặt, chữ bất đối xứng và độ rõ thuần khiết đỏ/đen/trắng.",
      },
      {
        theme: "bauhaus",
        name: "Bauhaus Construct",
        era: "1920s Dessau",
        category: "commercial",
        traits: "Primary geometric discipline (circle, square, triangle) with calibrated cobalt, ochre & crimson.",
        traitsVi: "Kỷ luật hình học cơ bản (tròn, vuông, tam giác) với xanh cô-ban, vàng thổ và đỏ son.",
      },
      {
        theme: "brutal",
        name: "Neo-Brutalism",
        era: "Bold Graphic",
        category: "commercial",
        traits: "Unapologetic 2px ink borders, offset hard shadows and high-energy utilitarian blocks.",
        traitsVi: "Viền mực 2px dứt khoát, bóng đổ cứng sắc nét và khối công năng giàu năng lượng.",
      },
      {
        theme: "tui",
        name: "High-Density TUI",
        era: "Terminal Ops",
        category: "hardware",
        traits: "Box-drawing monospace precision, zero wasted padding and keyboard-first operations clarity.",
        traitsVi: "Độ chuẩn xác monospace khung kẻ terminal, mật độ cao, tối ưu thao tác bàn phím.",
      },
      {
        theme: "poster",
        name: "Kinetic Poster",
        era: "Exhibition Print",
        category: "editorial",
        traits: "Expressive display scale, exhibition index numbering and crisp structural hairline bands.",
        traitsVi: "Tỷ lệ chữ trưng bày mạnh mẽ, đánh số danh mục triển lãm và dải phân tách hairline sắc.",
      },
    ],
  },
  {
    slug: "gov-ui",
    name: "Gov UI",
    providerSlug: "gov-provider",
    styleSlug: "gov-styles",
    docsPrefix: "docs",
    themeUrlMode: "query-theme",
    heroSource: "docs/screenshots/hero-showcase.png",
    category: "public",
    iconCount: 68,
    studiosCount: 4,
    templatesCount: 4,
    wcag: "WCAG 2.2 AAA (Civic)",
    badge: "WCAG AAA · Nghị định 30",
    badgeVi: "WCAG AAA · Nghị định 30",
    tagline:
      "Authoritative WCAG 2.2 AA/AAA UI for Universities, Research Institutes, Public Services & Government with Decree 30/2020/ND-CP A4 print.",
    taglineVi:
      "Thư viện chuẩn mực WCAG 2.2 AA/AAA cho Đại học, Viện nghiên cứu, Dịch vụ công & Cơ quan Nhà nước kèm chuẩn văn bản A4 Nghị định 30.",
    highlights: [
      "Decree 30/2020/ND-CP A4 print & VNeID SSO auth flow",
      "GOV.UK #FFDD00 focus states, ErrorSummary & A-/A/A+ scale",
      "68 civic & academic SVG icons, 100% Vietnamese diacritic safe",
    ],
    highlightsVi: [
      "In văn bản A4 chuẩn Nghị định 30/2020/NĐ-CP & luồng VNeID SSO",
      "Viền focus #FFDD00 chuẩn GOV.UK, ErrorSummary & cỡ chữ A-/A/A+",
      "68 biểu tượng hành chính & học thuật, dấu tiếng Việt hoàn hảo",
    ],
    bestFor: ["Public Service Portals", "Universities & LMS", "Government & Legal", "Enterprise Admin Ops"],
    bestForVi: ["Cổng Dịch vụ công", "Đại học & LMS", "Cơ quan Nhà nước & Pháp lý", "Quản trị Vận hành Nội bộ"],
    themes: [
      {
        theme: "gov-portal",
        name: "Gov Portal",
        era: "National Digital Service",
        category: "public",
        traits: "National crimson header bar, bronze hairline accent and trusted citizen-first hierarchy.",
        traitsVi: "Thanh tiêu đề đỏ quốc huy, chỉ đồng mảnh và phân cấp thông tin chuẩn dịch vụ công.",
      },
      {
        theme: "university",
        name: "University Academic",
        era: "Higher Education",
        category: "public",
        traits: "Academic navy vertical stripe, amber scholarly highlights and clear curriculum navigation.",
        traitsVi: "Sọc dọc xanh hải quân học thuật, điểm nhấn hổ phách và điều hướng đào tạo mạch lạc.",
      },
      {
        theme: "admin-ops",
        name: "Admin Ops",
        era: "Backoffice Registry",
        category: "public",
        traits: "Compact 1px borders, shaded slate headers, 0 decorative shadow for high-throughput casework.",
        traitsVi: "Viền 1px gọn, tiêu đề xám đá nhạt, không bóng trang trí cho xử lý hồ sơ tốc độ cao.",
      },
      {
        theme: "civic-aaa",
        name: "Civic AAA (GOV.UK)",
        era: "Maximum Accessibility",
        category: "public",
        traits: "WCAG 2.2 AAA 2px ink borders, unmistakable #FFDD00 focus band and #00703C primary action.",
        traitsVi: "WCAG 2.2 AAA viền mực 2px, dải focus vàng #FFDD00 rõ tuyệt đối và nút hành động #00703C.",
      },
      {
        theme: "decree-doc",
        name: "Decree 30 Document",
        era: "Archival A4 Print",
        category: "public",
        traits: "Source Serif 4 archival paper on warm desk surface with double rules and CA digital seal.",
        traitsVi: "Giấy văn bản Source Serif 4 trên nền bàn ấm, kẻ đôi quy chuẩn và con dấu chữ ký số CA.",
      },
    ],
  },
];

const COMPARISON_SPECS = [
  {
    key: "button",
    label: "Button",
    labelVi: "Nút bấm (Button)",
    summary: "Core interactive action control across 7 distinct material, mechanical, pixel and civic grammars.",
    summaryVi: "Nút hành động cốt lõi qua 7 ngôn ngữ vật liệu, cơ khí, pixel và chuẩn hành chính công.",
    slugs: {
      "nibble-ui": "button",
      "dial-ui": "button",
      "folio-ui": "button",
      "inkwell-ui": "button",
      "prism-ui": "button",
      "forma-ui": "button",
      "gov-ui": "button",
    },
  },
  {
    key: "card",
    label: "Card",
    labelVi: "Thẻ nội dung (Card)",
    summary: "Primary surface container revealing each world's border geometry, elevation and surface texture.",
    summaryVi: "Khung bề mặt nền tảng thể hiện rõ nhất đường viền, độ nổi và chất liệu từng thế giới.",
    slugs: {
      "nibble-ui": "card",
      "dial-ui": "card",
      "folio-ui": "card",
      "inkwell-ui": "card",
      "prism-ui": "card",
      "forma-ui": "card",
      "gov-ui": "card",
    },
  },
  {
    key: "data-table",
    label: "DataTable",
    labelVi: "Bảng dữ liệu (DataTable)",
    summary: "Sortable, filterable structured data table with tabular-nums alignment across all 7 libraries.",
    summaryVi: "Bảng dữ liệu có sắp xếp, lọc và căn số tabular-nums đồng bộ trên cả 7 thư viện.",
    slugs: {
      "nibble-ui": "data-table",
      "dial-ui": "data-table",
      "folio-ui": "data-table",
      "inkwell-ui": "data-table",
      "prism-ui": "data-table",
      "forma-ui": "data-table",
      "gov-ui": "data-table",
    },
  },
  {
    key: "kanban-board",
    label: "KanbanBoard",
    labelVi: "Bảng Kanban (KanbanBoard)",
    summary: "Multi-column workflow board adapted from retro quests and hardware racks to editorial desks & dossiers.",
    summaryVi: "Bảng luồng công việc đa cột biến hóa từ bảng nhiệm vụ retro, tủ phần cứng tới bàn biên tập & hồ sơ công.",
    slugs: {
      "nibble-ui": "kanban-board",
      "dial-ui": "kanban-board",
      "folio-ui": "kanban-board",
      "inkwell-ui": "kanban-board",
      "prism-ui": "kanban-board",
      "forma-ui": "kanban-board",
      "gov-ui": "kanban-board",
    },
  },
  {
    key: "ai-agent",
    label: "AI Agent",
    labelVi: "Tác tử AI (AI Agent)",
    summary: "Live AI agent status, reasoning state and tool orchestration block across all 7 ecosystems.",
    summaryVi: "Khối trạng thái AI agent, tiến trình suy luận và điều phối công cụ trên cả 7 hệ sinh thái.",
    slugs: {
      "nibble-ui": "ai-agent",
      "dial-ui": "ai-agent-card",
      "folio-ui": "ai-agent-card",
      "inkwell-ui": "ai-agent-card",
      "prism-ui": "ai-agent-card",
      "forma-ui": "ai-agent-card",
      "gov-ui": "ai-agent-card",
    },
  },
  {
    key: "execution-trace",
    label: "ExecutionTrace",
    labelVi: "Dấu vết thực thi (ExecutionTrace)",
    summary: "Step-by-step latency timeline and tool-call inspector for AI workflows and pipelines.",
    summaryVi: "Dòng thời gian độ trễ và trình kiểm tra lời gọi công cụ từng bước cho quy trình AI.",
    slugs: {
      "nibble-ui": "pixel-execution-trace",
      "dial-ui": "execution-trace",
      "folio-ui": "execution-trace",
      "inkwell-ui": "execution-trace",
      "prism-ui": "execution-trace",
      "forma-ui": "execution-trace",
      "gov-ui": "execution-trace",
    },
  },
  {
    key: "uptime-heatmap",
    label: "UptimeHeatmap",
    labelVi: "Bản đồ nhiệt Uptime",
    summary: "Availability & incident heatmap visualizing operational reliability in 7 visual languages.",
    summaryVi: "Bản đồ nhiệt theo dõi thời gian hoạt động và sự cố qua 7 ngôn ngữ thị giác.",
    slugs: {
      "nibble-ui": "uptime-heatmap",
      "dial-ui": "uptime-heatmap",
      "folio-ui": "uptime-heatmap",
      "inkwell-ui": "uptime-heatmap",
      "prism-ui": "uptime-heatmap",
      "forma-ui": "uptime-heatmap",
      "gov-ui": "uptime-heatmap",
    },
  },
  {
    key: "focus-timer",
    label: "FocusTimer",
    labelVi: "Đồng hồ tập trung (FocusTimer)",
    summary: "Interactive Pomodoro & session timer from arcade LEDs and analog dials to ceramic glass.",
    summaryVi: "Đồng hồ đếm phiên tập trung từ đèn LED arcade, mặt đồng hồ analog tới kính gốm sứ.",
    slugs: {
      "nibble-ui": "pixel-focus-timer",
      "dial-ui": "focus-timer",
      "folio-ui": "focus-timer",
      "inkwell-ui": "focus-timer",
      "prism-ui": "focus-timer",
      "forma-ui": "focus-timer",
      "gov-ui": "focus-timer",
    },
  },
  {
    key: "auth",
    label: "Auth / SSO",
    labelVi: "Xác thực & Đăng nhập (Auth)",
    summary: "Sign-in & identity cards spanning arcade login, tactile auth, glass sign-in and VNeID SSO.",
    summaryVi: "Thẻ đăng nhập và định danh từ pixel arcade, kính quang học tới xác thực VNeID SSO.",
    slugs: {
      "nibble-ui": "pixel-auth-card",
      "dial-ui": "auth-card",
      "folio-ui": "auth-card",
      "inkwell-ui": "auth-card",
      "prism-ui": "auth-card",
      "forma-ui": "auth-card",
      "gov-ui": "vneid-sso-auth-card",
    },
  },
  {
    key: "pricing",
    label: "Pricing / Fee Schedule",
    labelVi: "Bảng giá & Biểu phí",
    summary: "Plan comparison tables & public administrative fee schedules tailored to each domain.",
    summaryVi: "Bảng so sánh gói dịch vụ thương mại và biểu mức thu phí dịch vụ công theo từng miền ứng dụng.",
    slugs: {
      "nibble-ui": "pixel-pricing-table",
      "dial-ui": "pricing-table",
      "folio-ui": "pricing-table",
      "inkwell-ui": "pricing-table",
      "prism-ui": "pricing-glass-matrix",
      "forma-ui": "pricing-table",
      "gov-ui": "fee-schedule-table",
    },
  },
  {
    key: "404",
    label: "404 Not Found",
    labelVi: "Trang lỗi 404",
    summary: "Expressive error & recovery pages from pixel arcade game-over to official portal notices.",
    summaryVi: "Trang báo lỗi 404 và khôi phục điều hướng từ phong cách game arcade tới thông báo cổng dịch vụ công.",
    slugs: {
      "nibble-ui": "pixel-arcade-404",
      "dial-ui": "hardware-404",
      "folio-ui": "editorial-404",
      "inkwell-ui": "sketch-404",
      "prism-ui": "optical-404",
      "forma-ui": "kinetic-404",
      "gov-ui": "portal-404",
    },
  },
  {
    key: "segmented-control",
    label: "SegmentedControl",
    labelVi: "Thanh phân đoạn (Segmented)",
    summary: "Tactile multi-option switcher with animated sliding thumb calibrated to each library's physical grammar.",
    summaryVi: "Bộ chuyển chế độ nhiều lựa chọn có con trượt mượt mà chuẩn hóa theo ngôn ngữ vật liệu từng thư viện.",
    slugs: {
      "nibble-ui": "segmented-control",
      "dial-ui": "segmented-control",
      "folio-ui": "segmented-control",
      "inkwell-ui": "segmented-control",
      "prism-ui": "segmented-control",
      "forma-ui": "segmented-control",
      "gov-ui": "segmented-control",
    },
  },
  {
    key: "number-stepper",
    label: "NumberStepper",
    labelVi: "Bộ tăng giảm số (Stepper)",
    summary: "Precision numeric +/- control with tabular-nums readouts, bounds and keyboard arrow stepping.",
    summaryVi: "Điều khiển tăng giảm số chuẩn xác với hiển thị tabular-nums, giới hạn min/max và hỗ trợ phím mũi tên.",
    slugs: {
      "nibble-ui": "number-stepper",
      "dial-ui": "number-stepper",
      "folio-ui": "number-stepper",
      "inkwell-ui": "number-stepper",
      "prism-ui": "number-stepper",
      "forma-ui": "number-stepper",
      "gov-ui": "number-stepper",
    },
  },
  {
    key: "status-dot",
    label: "StatusDot",
    labelVi: "Chấm trạng thái (StatusDot)",
    summary: "Semantic live status indicator with restrained pulse/telemetry states across all 7 visual worlds.",
    summaryVi: "Chỉ báo trạng thái ngữ nghĩa trực quan với hiệu ứng nhịp tiết chế trên cả 7 thế giới thẩm mỹ.",
    slugs: {
      "nibble-ui": "status-dot",
      "dial-ui": "status-dot",
      "folio-ui": "status-dot",
      "inkwell-ui": "status-dot",
      "prism-ui": "status-dot",
      "forma-ui": "status-dot",
      "gov-ui": "status-dot",
    },
  },
  {
    key: "copy-field",
    label: "CopyField",
    labelVi: "Ô sao chép (CopyField)",
    summary: "One-click clipboard copy field for CLI snippets, API tokens, and canonical registry URLs.",
    summaryVi: "Ô hiển thị và sao chép nhanh 1 chạm dành cho lệnh CLI, mã xác thực và đường dẫn chia sẻ.",
    slugs: {
      "nibble-ui": "copy-field",
      "dial-ui": "copy-field",
      "folio-ui": "copy-field",
      "inkwell-ui": "copy-field",
      "prism-ui": "copy-field",
      "forma-ui": "copy-field",
      "gov-ui": "copy-field",
    },
  },
  {
    key: "inline-edit",
    label: "InlineEdit",
    labelVi: "Sửa trực tiếp (InlineEdit)",
    summary: "Click-to-edit inline text field with Enter/Escape commit semantics and zero layout shift.",
    summaryVi: "Ô chỉnh sửa chữ trực tiếp tại chỗ hỗ trợ Enter/Esc lưu hủy mà không làm xê dịch bố cục.",
    slugs: {
      "nibble-ui": "inline-edit",
      "dial-ui": "inline-edit",
      "folio-ui": "inline-edit",
      "inkwell-ui": "inline-edit",
      "prism-ui": "inline-edit",
      "forma-ui": "inline-edit",
      "gov-ui": "inline-edit",
    },
  },
  {
    key: "avatar-group",
    label: "AvatarGroup",
    labelVi: "Nhóm đại diện (AvatarGroup)",
    summary: "Overlapping member avatar stack with ring cutout separation and overflow count badge.",
    summaryVi: "Nhóm ảnh đại diện xếp chồng có viền tách sắc nét và nhãn hiển thị số thành viên dư.",
    slugs: {
      "nibble-ui": "avatar-group",
      "dial-ui": "avatar-group",
      "folio-ui": "avatar-group",
      "inkwell-ui": "avatar-group",
      "prism-ui": "avatar-group",
      "forma-ui": "avatar-group",
      "gov-ui": "avatar-group",
    },
  },
  {
    key: "rating",
    label: "Rating",
    labelVi: "Đánh giá sao (Rating)",
    summary: "Keyboard-accessible star/score rating control adapted from pixel hearts to precision dials and civic scales.",
    summaryVi: "Thành phần đánh giá thang điểm thân thiện bàn phím biến hóa từ trái tim pixel tới thang đo chuẩn mực.",
    slugs: {
      "nibble-ui": "rating",
      "dial-ui": "rating",
      "folio-ui": "rating",
      "inkwell-ui": "rating",
      "prism-ui": "rating",
      "forma-ui": "rating",
      "gov-ui": "rating",
    },
  },
  {
    key: "sparkline",
    label: "Sparkline",
    labelVi: "Biểu đồ mini (Sparkline)",
    summary: "Inline SVG micro-chart visualizing real-time trends, latency and KPIs without heavy chart overhead.",
    summaryVi: "Biểu đồ đường SVG siêu gọn hiển thị xu hướng, độ trễ và chỉ số KPI ngay trong bảng dữ liệu.",
    slugs: {
      "nibble-ui": "sparkline",
      "dial-ui": "sparkline",
      "folio-ui": "sparkline",
      "inkwell-ui": "sparkline",
      "prism-ui": "sparkline",
      "forma-ui": "sparkline",
      "gov-ui": "sparkline",
    },
  },
  {
    key: "empty-state",
    label: "EmptyState",
    labelVi: "Trạng thái trống (EmptyState)",
    summary: "Structured zero-data placeholder with clear guidance and primary recovery action.",
    summaryVi: "Khối trạng thái trống có cấu trúc rõ ràng, lời hướng dẫn ngắn gọn và nút hành động khôi phục.",
    slugs: {
      "nibble-ui": "empty-state",
      "dial-ui": "empty-state",
      "folio-ui": "empty-state",
      "inkwell-ui": "empty-state",
      "prism-ui": "empty-state",
      "forma-ui": "empty-state",
      "gov-ui": "empty-state",
    },
  },
];

function classifyGroup(type) {
  if (type === "registry:style") return "foundation";
  if (type === "registry:ui") return "ui";
  return "block";
}

function buildDocsUrl(spec, slug, type) {
  if (spec.slug === "nibble-ui") {
    if (type === "registry:style") return `${SITE_ORIGIN}/${spec.slug}/docs`;
    return `${SITE_ORIGIN}/${spec.slug}/docs/components/${encodeURIComponent(slug)}`;
  }
  return `${SITE_ORIGIN}/${spec.slug}/docs/${encodeURIComponent(slug)}`;
}

function buildThemeDeepLink(spec, themeId) {
  if (spec.themeUrlMode === "path-themes") {
    return `${SITE_ORIGIN}/${spec.slug}/themes`;
  }
  return `${SITE_ORIGIN}/${spec.slug}/?theme=${encodeURIComponent(themeId)}`;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.json();
}

async function loadLibraryData(spec) {
  const override = process.env[`HUB_${spec.slug.replaceAll('-', '_').toUpperCase()}`];
  const localDir = override || path.join(SIBLING_ROOT, spec.slug);
  if ((override || process.env.HUB_LIBRARY_ROOT) && !fs.existsSync(path.join(localDir, 'apps/web/public/r/registry.json'))) {
    throw new Error(`Missing registry for ${spec.slug} in ${localDir}`);
  }
  const hasLocal = !USE_REMOTE && fs.existsSync(path.join(localDir, "apps/web/public/r/registry.json"));

  if (hasLocal) {
    const pkg = JSON.parse(fs.readFileSync(path.join(localDir, "package.json"), "utf8"));
    const registry = JSON.parse(
      fs.readFileSync(path.join(localDir, "apps/web/public/r/registry.json"), "utf8"),
    );
    const skillsRaw = JSON.parse(fs.readFileSync(path.join(localDir, "skills/catalog.json"), "utf8"));
    const heroPath = path.join(localDir, spec.heroSource);
    const destDir = path.join(PREVIEWS_DIR, spec.slug);
    fs.mkdirSync(destDir, { recursive: true });
    if (fs.existsSync(heroPath)) {
      fs.copyFileSync(heroPath, path.join(destDir, "hero.png"));
    }
    return {
      source: "local",
      version: pkg.version || registry.version || "1.0.0",
      registry,
      skillsRaw,
    };
  }

  // Remote fallback (for CI or standalone environments)
  const registryUrl = `${SITE_ORIGIN}/${spec.slug}/r/registry.json`;
  const registry = await fetchJson(registryUrl);
  let skillsRaw = { skills: [] };
  const rawSkillsUrl = `https://raw.githubusercontent.com/trungtien-org/${spec.slug}/main/skills/catalog.json`;
  try {
    skillsRaw = await fetchJson(rawSkillsUrl);
  } catch {
    // Keep empty if raw GitHub is unreachable
  }
  let version = registry.version || "1.0.0";
  try {
    const pkg = await fetchJson(`https://raw.githubusercontent.com/trungtien-org/${spec.slug}/main/package.json`);
    if (pkg.version) version = pkg.version;
  } catch {
    // fallback to registry.version
  }
  return {
    source: "remote",
    version,
    registry,
    skillsRaw,
  };
}

function normalizeSkills(spec, skillsRaw) {
  const arr = Array.isArray(skillsRaw) ? skillsRaw : skillsRaw.skills || [];
  return arr.map((s) => {
    const name = s.name || s.id || s.slug;
    const title = s.title || name;
    const titleVi = s.titleVi || title;
    const summary = s.summary || s.description || "";
    const summaryVi = s.summaryVi || summary;
    const category = s.category || (Array.isArray(s.tags) && s.tags[0]) || "core";
    const tags = Array.isArray(s.tags) ? s.tags : [category];
    const relPath = s.path || `${name}/SKILL.md`;
    return {
      id: `${spec.slug}/${name}`,
      lib: spec.slug,
      libName: spec.name,
      name,
      title,
      titleVi,
      summary,
      summaryVi,
      category,
      tags,
      installCmd: `npx @trungtien-org/${spec.slug}-cli skill add ${name}`,
      repoUrl: `https://github.com/trungtien-org/${spec.slug}/blob/main/skills/${relPath}`,
    };
  });
}

function generateLlmsTxt(catalog) {
  const lines = [
    `# trungtien-org UI Ecosystem (v${catalog.version})`,
    "",
    `> Unified discovery portal, registry meta-index, CLI and single stdio MCP server for all ${catalog.stats.libraryCount} independent React 19 + Tailwind CSS v4 UI libraries by trungtien-org (${catalog.stats.itemCount} shadcn registry items, ${catalog.stats.themeCount} themes × Light/Dark = ${catalog.stats.modeCount} modes, ${catalog.stats.skillCount} modular AI skills).`,
    "",
    "## Machine-Readable Endpoints",
    `- Portal: ${SITE_ORIGIN}/`,
    `- Full Catalog JSON: ${SITE_ORIGIN}/catalog.json`,
    `- Unified shadcn Meta-Registry: ${SITE_ORIGIN}/r/registry.json`,
    `- Full AI Index: ${SITE_ORIGIN}/llms-full.txt`,
    "",
    "## Single Unified CLI & MCP Server (@trungtien-org/ui-cli)",
    "```bash",
    `# List all ${catalog.stats.libraryCount} libraries`,
    "trungtien-ui libs",
    `# Search across all ${catalog.stats.itemCount} registry items`,
    "trungtien-ui search kanban",
    "# Install any component via canonical shadcn registry URL",
    "trungtien-ui add prism-ui/optical-card",
    `# Start single stdio MCP server covering all ${catalog.stats.itemCount} items, ${catalog.stats.comparisonCount} cross-world comparisons & ${catalog.stats.skillCount} skills`,
    "trungtien-ui mcp",
    "```",
    "",
    "## 7 Independent UI Libraries",
    "",
  ];

  for (const lib of catalog.libraries) {
    lines.push(`### ${lib.name} (\`${lib.slug}\` v${lib.version}) — ${lib.itemCount} items · 5 themes · ${lib.skillCount} skills`);
    lines.push(`- Summary: ${lib.tagline}`);
    lines.push(`- Themes: ${lib.themes.map((t) => `\`${t.theme}\``).join(", ")}`);
    lines.push(`- Live Showcase: ${lib.liveUrl}`);
    lines.push(`- Registry JSON: ${lib.registryUrl}`);
    lines.push(`- Library llms.txt: ${lib.llmsUrl}`);
    lines.push(`- Repository: ${lib.repoUrl}`);
    lines.push("");
  }

  return lines.join("\n");
}

function generateLlmsFullTxt(catalog) {
  const lines = [
    generateLlmsTxt(catalog),
    "---",
    "",
    `## All ${catalog.stats.themeCount} Themes (× Light/Dark = ${catalog.stats.modeCount} Modes)`,
    "",
  ];
  for (const t of catalog.themes) {
    lines.push(`- \`${t.id}\` (${t.libName} · ${t.name} · ${t.era}): ${t.traits} — ${t.deepLinkUrl}`);
  }
  lines.push("", `## Cross-World Comparisons (${catalog.stats.comparisonCount} Concepts × ${catalog.stats.libraryCount} Libraries)`, "");
  for (const c of catalog.comparisons) {
    lines.push(
      `- \`${c.key}\` (${c.label}): ${c.entries.map((e) => `\`${e.id}\``).join(", ")}`,
    );
  }
  lines.push("", `## All ${catalog.stats.skillCount} Modular AI Skills`, "");
  for (const s of catalog.skills) {
    lines.push(`- \`${s.id}\` (${s.title}): ${s.summary}`);
  }
  lines.push("", `## Complete Registry Index (${catalog.stats.itemCount} Items)`, "");
  for (const lib of catalog.libraries) {
    const libItems = catalog.items.filter((i) => i.lib === lib.slug);
    lines.push(`### ${lib.name} (${libItems.length} items)`);
    for (const item of libItems) {
      lines.push(`- \`${item.id}\` [${item.type}] — ${item.title}: ${item.description} | \`${item.installCmd}\``);
    }
    lines.push("");
  }
  return lines.join("\n");
}

function generateSitemapXml() {
  const routes = ["/", "/explore", "/themes", "/compare", "/mcp"];
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${SITE_ORIGIN}${r}</loc>
    <changefreq>weekly</changefreq>
    <priority>${r === "/" ? "1.0" : "0.8"}</priority>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function generateRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
}

async function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.mkdirSync(PREVIEWS_DIR, { recursive: true });
  fs.mkdirSync(REGISTRY_DIR, { recursive: true });

  const libraries = [];
  const items = [];
  const themes = [];
  const skills = [];
  const unifiedRegistryItems = [];
  const itemLookup = new Map();

  for (const spec of LIBRARY_SPECS) {
    const loaded = await loadLibraryData(spec);
    const rawItems = loaded.registry.items || [];
    const libSkills = normalizeSkills(spec, loaded.skillsRaw);

    let uiCount = 0;
    let blockCount = 0;
    let foundationCount = 0;

    for (const raw of rawItems) {
      const slug = raw.name;
      const type = raw.type || "registry:ui";
      const group = classifyGroup(type);
      if (group === "ui") uiCount++;
      else if (group === "block") blockCount++;
      else foundationCount++;

      const jsonUrl = `${SITE_ORIGIN}/${spec.slug}/r/${slug}.json`;
      const docsUrl = buildDocsUrl(spec, slug, type);
      const installCmd = `npx shadcn@latest add ${jsonUrl}`;
      const cliCmd = `trungtien-ui add ${spec.slug}/${slug}`;

      const item = {
        id: `${spec.slug}/${slug}`,
        lib: spec.slug,
        libName: spec.name,
        slug,
        type,
        group,
        title: raw.title || slug,
        description: raw.description || "",
        dependencies: Array.isArray(raw.dependencies) ? raw.dependencies : [],
        registryDependencies: Array.isArray(raw.registryDependencies) ? raw.registryDependencies : [],
        installCmd,
        cliCmd,
        docsUrl,
        jsonUrl,
      };
      items.push(item);
      itemLookup.set(item.id, item);

      unifiedRegistryItems.push({
        name: `${spec.slug}--${slug}`,
        type,
        title: `[${spec.name}] ${item.title}`,
        description: item.description,
        registryDependencies: [jsonUrl],
        docs: docsUrl,
        meta: {
          library: spec.slug,
          slug,
          canonicalUrl: jsonUrl,
        },
      });
    }

    const libThemes = spec.themes.map((t) => {
      const themeEntry = {
        id: `${spec.slug}/${t.theme}`,
        lib: spec.slug,
        libName: spec.name,
        theme: t.theme,
        name: t.name,
        era: t.era,
        category: t.category,
        traits: t.traits,
        traitsVi: t.traitsVi,
        deepLinkUrl: buildThemeDeepLink(spec, t.theme),
      };
      themes.push(themeEntry);
      return themeEntry;
    });

    skills.push(...libSkills);

    libraries.push({
      slug: spec.slug,
      name: spec.name,
      version: loaded.version,
      category: spec.category,
      badge: spec.badge,
      badgeVi: spec.badgeVi,
      tagline: spec.tagline,
      taglineVi: spec.taglineVi,
      highlights: spec.highlights,
      highlightsVi: spec.highlightsVi,
      bestFor: spec.bestFor,
      bestForVi: spec.bestForVi,
      wcag: spec.wcag,
      license: "MIT",
      providerSlug: spec.providerSlug,
      styleSlug: spec.styleSlug,
      itemCount: rawItems.length,
      foundationCount,
      uiCount,
      blockCount,
      iconCount: spec.iconCount,
      studiosCount: spec.studiosCount,
      templatesCount: spec.templatesCount,
      skillCount: libSkills.length,
      themeCount: libThemes.length,
      themes: libThemes,
      liveUrl: `${SITE_ORIGIN}/${spec.slug}/`,
      repoUrl: `https://github.com/trungtien-org/${spec.slug}`,
      registryUrl: `${SITE_ORIGIN}/${spec.slug}/r/registry.json`,
      llmsUrl: `${SITE_ORIGIN}/${spec.slug}/llms.txt`,
      quickAddCmd: `npx shadcn@latest add ${SITE_ORIGIN}/${spec.slug}/r/${spec.providerSlug}.json`,
      heroImage: `/previews/${spec.slug}/hero.png`,
      previewImages: [`/previews/${spec.slug}/hero.png`],
      source: loaded.source,
    });
  }

  const comparisons = COMPARISON_SPECS.map((comp) => {
    const entries = LIBRARY_SPECS.map((spec) => {
      const slug = comp.slugs[spec.slug];
      const full = itemLookup.get(`${spec.slug}/${slug}`);
      if (!full) {
        throw new Error(`Comparison '${comp.key}' missing item ${spec.slug}/${slug}`);
      }
      return {
        lib: spec.slug,
        libName: spec.name,
        slug: full.slug,
        id: full.id,
        title: full.title,
        description: full.description,
        installCmd: full.installCmd,
        cliCmd: full.cliCmd,
        docsUrl: full.docsUrl,
        jsonUrl: full.jsonUrl,
      };
    });
    return {
      key: comp.key,
      label: comp.label,
      labelVi: comp.labelVi,
      summary: comp.summary,
      summaryVi: comp.summaryVi,
      entries,
    };
  });

  const totalIcons = libraries.reduce((sum, l) => sum + l.iconCount, 0);

  const catalog = {
    name: "trungtien-ui-hub",
    version: HUB_VERSION,
    homepage: `${SITE_ORIGIN}/`,
    repository: "https://github.com/trungtien-org/trungtien-org.github.io",
    stats: {
      libraryCount: libraries.length,
      itemCount: items.length,
      themeCount: themes.length,
      modeCount: themes.length * 2,
      skillCount: skills.length,
      iconCount: totalIcons,
      comparisonCount: comparisons.length,
    },
    libraries,
    themes,
    skills,
    comparisons,
    items,
  };

  const unifiedRegistry = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "trungtien-org",
    version: HUB_VERSION,
    homepage: `${SITE_ORIGIN}/`,
    items: unifiedRegistryItems,
  };

  fs.writeFileSync(path.join(PUBLIC_DIR, "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
  fs.writeFileSync(
    path.join(REGISTRY_DIR, "registry.json"),
    `${JSON.stringify(unifiedRegistry, null, 2)}\n`,
  );
  fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), `${generateLlmsTxt(catalog)}\n`);
  fs.writeFileSync(path.join(PUBLIC_DIR, "llms-full.txt"), `${generateLlmsFullTxt(catalog)}\n`);
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), generateSitemapXml());
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), generateRobotsTxt());

  console.log(
    `[sync-catalog] Synced ${catalog.stats.libraryCount} libraries, ${catalog.stats.itemCount} items, ${catalog.stats.themeCount} themes, ${catalog.stats.skillCount} skills, ${catalog.stats.iconCount} icons, ${catalog.stats.comparisonCount} comparisons.`,
  );

  // Guard invariants
  if (catalog.stats.libraryCount !== 7) {
    throw new Error(`Expected 7 libraries, got ${catalog.stats.libraryCount}`);
  }
  if (catalog.stats.itemCount < 824) {
    throw new Error(`Expected at least 824 items, got ${catalog.stats.itemCount}`);
  }
  if (catalog.stats.themeCount !== 35) {
    throw new Error(`Expected 35 themes, got ${catalog.stats.themeCount}`);
  }
  if (catalog.stats.skillCount !== 62) {
    throw new Error(`Expected 62 skills, got ${catalog.stats.skillCount}`);
  }
  if (catalog.stats.comparisonCount < 20) {
    throw new Error(`Expected at least 20 comparisons, got ${catalog.stats.comparisonCount}`);
  }
}

main().catch((err) => {
  console.error("[sync-catalog] FAILED:", err);
  process.exit(1);
});
