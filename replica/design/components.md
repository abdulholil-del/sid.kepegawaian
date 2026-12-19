# Component Specs: sid.kepegawaian

## Button
- variants: primary (`bg-accent text-white`), secondary (`bg-secondary text-white`), accent (`bg-gold text-on-gold`), outline (`border-accent text-accent`), danger (`bg-danger text-white`)
- sizes: sm (34px), md (42px), lg (46px)
- states: default, hover, active (`scale-[0.98]`), focus-visible (`ring-2 ring-accent`), disabled

## MetricCard
- surface: white `#FFFFFF`, border `1px solid #E2E8F0`, radius `12px`, shadow `--shadow-card`
- layout: label + `36x36` tinted icon badge on top, `stat-display` 30px Poppins bold + trend pill below

## StatusBadge
- variants: success (`#E8F8F0`/`#167A45`), warning (`#FEF8E7`/`#9A6700`), danger (`#FDECEC`/`#C53030`), info (`#EEF5FC`/`#0B4F9E`), neutral (`#F1F5F9`/`#475569`)
- shape: `rounded-full`, `text-[11px] font-semibold px-2.5 py-0.5`

## SidebarShell
- desktop: fixed `260px` dark navy `#0B1528` with subtle geometric SVG pattern, active item `rgba(255,255,255,0.08)` + `3px` gold left indicator
- mobile: slide-over drawer + 5-item fixed bottom bar (`Beranda`, `Presensi`, `Layanan`, `Pesan`, `Profil`)

## DigitalIdCard & PrintPreviewSheet
- DigitalIdCard: CR-80 ratio card with navy header, school emblem, photo, NIP, barcode/QR verification
- PrintPreviewSheet: F4/A4 white paper preview with official kop, signature block, and `@media print` isolation
