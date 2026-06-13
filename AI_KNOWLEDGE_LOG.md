# AI Knowledge Log

File ini adalah sumber pengetahuan proyek yang wajib di-update oleh AI setiap kali melakukan pekerjaan (analisis, perubahan file, instalasi, fix, atau keputusan penting).

## Aturan Update

- Selalu tambahkan entry baru (append), jangan hapus histori lama.
- Gunakan waktu lokal dan jelaskan perubahan secara ringkas tapi jelas.
- Jika ada perubahan file, sebutkan path yang terdampak.
- Jika tidak ada perubahan file (mis. investigasi), tetap tulis insight/keputusan.

## Format Entry

```md
## YYYY-MM-DD HH:mm (UTC+7) - <agent/assistant>
- Task: <apa yang dikerjakan>
- Action: <aksi yang dilakukan>
- Files: `<path-1>`, `<path-2>` (atau `none`)
- Result: <hasil/keputusan>
- Next: <langkah lanjutan jika ada>
```

---

## 2026-05-09 15:59 (UTC+7) - codex
- Task: Inisialisasi knowledge base AI project.
- Action: Membuat file log terpusat dan menyiapkan aturan update untuk semua agent AI.
- Files: `AI_KNOWLEDGE_LOG.md`, `AGENTS.md`
- Result: Tersedia satu sumber kebenaran untuk histori kerja AI.
- Next: Setiap pekerjaan AI berikutnya wajib append entry baru.

## 2026-05-09 16:00 (UTC+7) - codex
- Task: Menegakkan kewajiban update knowledge oleh semua AI.
- Action: Menambahkan aturan mandatory di panduan agent project.
- Files: `AGENTS.md`
- Result: Instruksi global project kini mewajibkan update `AI_KNOWLEDGE_LOG.md` di setiap aktivitas penting AI.
- Next: Terapkan pattern entry yang sama di semua task berikutnya.

## 2026-05-09 17:08 (UTC+7) - codex
- Task: Analisis kebutuhan implementasi dashboard dari Figma.
- Action: Meninjau struktur project Next.js + shadcn, membaca panduan Next docs lokal, autentikasi MCP Figma, mengambil design context dan screenshot node dashboard.
- Files: `AGENTS.md`, `app/page.tsx`, `components/ui/button.tsx`, `components/ui/surface.tsx`, `components/ui/typography.tsx`, `app/layout.tsx`, `app/globals.css`, `package.json`, `AI_KNOWLEDGE_LOG.md`
- Result: Struktur UI target, style utama, dan komponen yang dibutuhkan sudah terpetakan untuk implementasi presisi.
- Next: Implement halaman dashboard baru dengan komponen shadcn serta validasi lint/functionality.

## 2026-05-09 17:18 (UTC+7) - codex
- Task: Implementasi dashboard presisi berbasis Figma dengan komponen shadcn.
- Action: Mengganti baseline page menjadi layout dashboard lengkap (sidebar, topbar, metric cards, tabs, top models), menambahkan komponen UI `card`, `input`, `progress`, `avatar`, `tabs`, dan menghubungkan state interaktif (menu aktif, tab aktif, pencarian model).
- Files: `app/page.tsx`, `components/ui/card.tsx`, `components/ui/input.tsx`, `components/ui/progress.tsx`, `components/ui/avatar.tsx`, `components/ui/tabs.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Tampilan halaman kini mendekati desain Figma dan fitur utama UI bisa dipakai (filter/search, perpindahan tab, highlight menu).
- Next: Jalankan lint dan cek tampilan akhir di dev server untuk memastikan tidak ada regresi.

## 2026-05-09 17:20 (UTC+7) - codex
- Task: Validasi kualitas implementasi dashboard.
- Action: Menjalankan `npm run lint`, memperbaiki warning (unused import, aksesibilitas tabs, dan struktur avatar), lalu menjalankan lint ulang dan cek diagnostics editor.
- Files: `app/page.tsx`, `components/ui/avatar.tsx`, `components/ui/tabs.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Lint bersih tanpa error/warning pada file yang diubah.
- Next: User dapat review visual langsung di `localhost:3000` untuk fine-tuning pixel-level jika diperlukan.

## 2026-05-09 17:24 (UTC+7) - codex
- Task: Menyesuaikan ulang sidebar agar fungsional dan ikon lebih relevan.
- Action: Menambah state `isSidebarOpen` untuk toggle buka/tutup sidebar dari navbar, membuat mode collapsed yang tetap interaktif, memperbaiki highlight item aktif di dua grup menu, serta mengganti ikon sidebar agar sesuai konteks fitur.
- Files: `app/page.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Sidebar sekarang bisa collapse/expand dengan tombol toggle, menu tetap berfungsi saat terbuka maupun tertutup, dan ikon menu lebih representatif.
- Next: Lanjutkan fine-tuning spacing/typography sidebar jika user ingin presisi visual yang lebih ketat terhadap Figma.

## 2026-05-10 10:20 (UTC+7) - assistant
- Task: Menyesuaikan menu sidebar (termasuk Dashboard), dan tipografi default 14px.
- Action: Menyusun ulang `mainNav` + `workspaceNav` dengan item Dashboard pertama dan Tasks memakai ikon terpisah; default aktif Dashboard; konten utama hanya penuh di Dashboard, menu lain placeholder; skala tipografi terpusat (`ui` constants) — judul `text-2xl`, subheading `text-base`, section `text-lg`, angka KPI `text-2xl`, sisanya 14px; memperbarui `input`, `tabs`, `card`, `avatar`, `button`, `typography` agar konsisten 14px pada teks UI.
- Files: `app/page.tsx`, `components/ui/input.tsx`, `components/ui/tabs.tsx`, `components/ui/card.tsx`, `components/ui/avatar.tsx`, `components/ui/button.tsx`, `components/ui/typography.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Sidebar punya Dashboard, hierarki font lebih seimbang, dan komponen UI dasar selaras dengan baseline 14px.
- Next: Isi placeholder per menu saat modul backend siap.

## 2026-05-10 11:05 (UTC+7) - assistant
- Task: Menggunakan logo NQ dari folder `public` di UI.
- Action: Mengganti placeholder teks "NQ" di header sidebar dengan `next/image` memuat `/nq-logo.png` (`public/nq-logo.png`), ukuran 32×32, `object-contain`, `priority`.
- Files: `app/page.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Branding sidebar memakai aset logo resmi dari `public`.
- Next: Jika perlu ukuran berbeda saat sidebar collapsed, sesuaikan `width`/`height` atau class container.

## 2026-05-17 14:30 (UTC+7) - assistant
- Task: Membangun halaman Tasks (AI Job Control Center) untuk demo LLM Ops.
- Action: Menambah types/mock data/hook `useTasks` dengan simulasi progress, filter/sort, CRUD actions (start/pause/stop/retry/clone/delete), sheet create task, drawer detail (overview, config, timeline, resources, logs, artifacts), summary cards, dan integrasi ke shell `app/page.tsx` saat menu Tasks aktif.
- Files: `types/tasks.ts`, `lib/tasks/mock-tasks.ts`, `lib/tasks/utils.ts`, `hooks/use-tasks.ts`, `components/tasks/*`, `app/page.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Build production sukses; demo flow lengkap dari overview, list, filter, create & queue, run dengan progress hidup, hingga detail task.
- Next: Hubungkan ke API backend / WebSocket untuk log dan resource usage real-time.

## 2026-05-17 15:10 (UTC+7) - assistant
- Task: Refactor struktur proyek ke `src/` dengan folder per modul dan satu file per komponen.
- Action: Memindahkan `app`, `components/ui`, `lib`, `hooks`, `types`, `styles` ke `src/`; mengelompokkan fitur Tasks ke `src/modules/tasks/` (`components/`, `hooks/`, `lib/`, `data/`, `constants/`, `types.ts`, `index.ts`); update `tsconfig` alias `@/*` → `./src/*`, `components.json`, import di seluruh modul, dan `README.md`.
- Files: `src/**`, `tsconfig.json`, `components.json`, `README.md`, `AI_KNOWLEDGE_LOG.md` (menghapus root `app/`, `components/`, dll. yang kosong)
- Result: Build sukses; modul Tasks self-contained; shell import `TasksPage` dari `@/modules/tasks`.
- Next: Modul baru (Evals, Documents, dll.) ikuti pola `src/modules/<nama>/components/<komponen>.tsx`.

## 2026-05-17 15:15 (UTC+7) - assistant
- Task: Fix Internal Server Error setelah migrasi ke `src/`.
- Action: Set `turbopack.root` di `next.config.ts` agar root proyek `nqllmops` (bukan parent `Nexus/`); hapus cache `.next`; error `ENOENT scandir .../app` karena dev server lama masih jalan dan memindai folder `app/` yang sudah dihapus.
- Files: `next.config.ts`, `AI_KNOWLEDGE_LOG.md`
- Result: Build OK; dev baru di port bersih mengembalikan HTTP 200.
- Next: User stop `npm run dev` lama lalu jalankan ulang sekali setelah pull config.

## 2026-05-17 16:00 (UTC+7) - assistant
- Task: Sesuaikan shadcn Button primary dengan Figma LLM-Ops (node 81:916).
- Action: Ambil token Figma (`#ff5001`, `#f8fafc`, radius 6px, px-16, text 14/20); update `design-tokens.css` dan variant `default` + size `default` di `button.tsx`.
- Files: `src/styles/design-tokens.css`, `src/components/ui/button.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: `<Button>` default memakai brand orange Figma; tetap shadcn + CVA.
- Next: Selaraskan variant outline/secondary jika ada frame Figma terpisah.

## 2026-05-17 16:20 (UTC+7) - assistant
- Task: Sesuaikan search bar & filter Tasks dengan design Figma Input (5:6096).
- Action: Token `--input` #e2e8f0, placeholder #551d00; update `Input` shadcn; refactor `task-filters` (toolbar tanpa gray box, search max 372px, ikon orange); komponen `filter-select` dengan chevron; selaraskan navbar search.
- Files: `src/modules/tasks/components/task-filters.tsx`, `filter-select.tsx`, `constants/task-ui.ts`, `src/components/ui/input.tsx`, `src/styles/design-tokens.css`, `src/app/page.tsx`
- Result: Filter/search konsisten dengan design system Figma.
- Next: —

## 2026-05-17 16:45 (UTC+7) - assistant
- Task: Refactor konsep Project → Experiment di modul Tasks (naming & UI saja).
- Action: Tambah type `Experiment`, field `experimentId`/`experimentName` pada `AITask`; mock experiments + update mock tasks; filter experiment; form create pakai select experiment; update list/detail/search/clone/create.
- Files: `src/modules/tasks/types.ts`, `data/mock-experiments.ts`, `data/mock-tasks.ts`, `hooks/use-tasks.ts`, `components/*`, `index.ts`
- Result: Build OK; tidak ada referensi Project tersisa di modul Tasks; flow task tidak berubah.
- Next: Modul Experiments terpisah jika perlu CRUD experiment di luar Tasks.

## 2026-05-17 18:30 (UTC+7) - assistant
- Task: Tambah modul Experiment (parent entity Task) — list, create, detail, overview dari task terkait, actions.
- Action: `LlmOpsProvider` state bersama tasks+experiments; `src/modules/experiments/` (types, mock, utils, summary/filters/card/form/detail/page); integrasi sidebar Experiments + wrap `LlmOpsProvider` di `page.tsx`; create task dari detail dengan experiment preset & field terkunci; filter status pakai `deriveExperimentStatus`.
- Files: `src/modules/experiments/**`, `src/modules/llm-ops/context/llm-ops-provider.tsx`, `src/app/page.tsx`, `src/modules/tasks/components/create-task-sheet.tsx`, `AI_KNOWLEDGE_LOG.md`
- Result: Build OK; flow list → create → detail → create task → overview otomatis dari task; modul Task tidak diubah perilakunya.
- Next: Navigasi lintas modul (buka task dari experiment ke drawer global) opsional; sinkron bestScore dari task completed.

## 2026-05-17 19:00 (UTC+7) - assistant
- Task: Polish tampilan experiment card agar lebih seamless.
- Action: Redesign `experiment-card.tsx` — padding tunggal, footer progress terintegrasi, metrik satu strip dengan divider, meta dengan ikon, tag pill, menu on-hover, hover border/shadow halus.
- Files: `src/modules/experiments/components/experiment-card.tsx`, `experiments-page.tsx` (grid gap)
- Result: Kartu lebih rapi dan konsisten dengan design system; build OK.
- Next: —

## 2026-05-17 20:00 (UTC+7) - assistant
- Task: Fix hydration error breadcrumb (`<li>` inside `<li>`).
- Action: `BreadcrumbNav` render separator sebagai sibling `<li>` di `<ol>`, bukan anak `BreadcrumbItem`.
- Files: `src/components/ui/breadcrumb.tsx`
- Result: Console hydration error hilang; build OK.
- Next: —

## 2026-05-17 19:45 (UTC+7) - assistant
- Task: Redesign halaman detail experiment — layout padat, activity log modal.
- Action: Satukan overview + performance + task distribution dalam satu panel; toolbar kompak (Activity modal, Create Task, menu ⋯); hapus kartu terpisah & blank space; tambah `experiment-activity-modal.tsx`, `experiment-detail-toolbar.tsx`.
- Files: `experiment-detail-view.tsx`, `experiment-activity-modal.tsx`, `experiment-detail-toolbar.tsx`
- Result: Detail lebih jelas dan ringkas; activity history via popup; build OK.
- Next: —

## 2026-05-17 19:15 (UTC+7) - assistant
- Task: Breadcrumb navigasi kembali di halaman detail experiment.
- Action: Tambah `src/components/ui/breadcrumb.tsx` + `BreadcrumbNav`; ganti tombol back di `experiment-detail-view` dengan `Experiments > {nama}`.
- Files: `src/components/ui/breadcrumb.tsx`, `src/modules/experiments/components/experiment-detail-view.tsx`
- Result: Klik "Experiments" kembali ke list; build OK.
- Next: —

## 2026-05-24 16:30 (UTC+7) - assistant
- Task: Sidebar tetap diam saat konten utama di-scroll.
- Action: Shell `h-dvh overflow-hidden`; aside `h-full shrink-0`; area konten `overflow-y-auto`; `body` `overflow-hidden`; hapus scroll ganda di halaman modul.
- Files: `src/app/layout.tsx`, `src/app/page.tsx`, `experiments-page.tsx`, `tasks-page.tsx`, `datasets-page.tsx`, `experiment-detail-view.tsx`, `dataset-detail-view.tsx`
- Result: Hanya main content yang scroll; sidemenu fixed.
- Next: —

## 2026-05-24 16:15 (UTC+7) - assistant
- Task: Hapus deskripsi dan meta owner/update dari header dataset detail.
- Action: Hapus blok description + baris `Owner · Updated` di `dataset-detail-view.tsx` (info tetap di tab Overview).
- Files: `src/modules/datasets/components/dataset-detail-view.tsx`
- Result: Header detail lebih ringkas seperti experiment detail.
- Next: —

## 2026-05-24 16:00 (UTC+7) - assistant
- Task: Polish Dataset Library UI agar selaras dengan Experiments/Tasks.
- Action: Filter pakai pola `ExperimentFiltersBar` + `FilterSelect`; wizard modal + `DatasetWizardStepper`; form `DatasetFormField`; detail header kompak + `DatasetDetailToolbar`; token UI dari `task-ui` (`searchFieldClassName`, `selectClassName`).
- Files: `src/modules/datasets/components/**`, `src/modules/datasets/constants/dataset-ui.ts`
- Result: Tampilan lebih clean dan konsisten; build OK.
- Next: —

## 2026-05-24 14:30 (UTC+7) - assistant
- Task: Modul Dataset Library untuk LLM Ops (list, create wizard 6 langkah, detail 8 tab).
- Action: Tambah `src/modules/datasets/` (types, mock data, `DatasetsProvider` + localStorage, komponen list/card/filters/wizard/detail); wire sidebar **Dataset** di `src/app/page.tsx` dengan `DatasetsProvider`.
- Files: `src/modules/datasets/**`, `src/app/page.tsx`
- Result: Dataset Library aktif di menu Workspace; interaksi mock (create, archive, validate again, versioning, split, schema mapping); build OK.
- Next: Hubungkan ke API backend; sinkron dataset picker di Experiments/Tasks.

## 2026-05-31 12:00 (UTC+7) - assistant
- Task: Buat halaman Model Registry lengkap untuk LLM Ops (list, import HF, detail 8 tab).
- Action: Tambah modul `src/modules/model-registry/` dengan types, mock data (6 model awal + katalog HF), `ModelRegistryProvider` (filter, import wizard mock, deploy/eval/archive, toast), komponen list/table/filters/summary, import sheet 5 langkah, register local sheet, detail view 8 tab; wire sidebar **Model Registry** di `src/app/page.tsx`.
- Files: `src/modules/model-registry/**`, `src/app/page.tsx`
- Result: Model Registry aktif di menu Workspace; interaksi front-end mock (search, filter, import HF, validate token, deploy, evaluation, archive, toast); build OK.
- Next: Hubungkan ke API Hugging Face/backend; integrasi Playground dan fine-tune flow.

## 2026-05-31 14:30 (UTC+7) - assistant
- Task: Tambah import dataset dari Hugging Face di halaman Dataset Library.
- Action: Tambah source `Hugging Face`, types (`HuggingFaceDatasetCatalogEntry`, `HuggingFaceImportConfig`, `HuggingFaceDatasetSource`), mock katalog 6 dataset HF, extend `DatasetsProvider` (search, validate token, import flow mock), komponen `ImportHuggingFaceDatasetSheet` 5 langkah dengan field `load_dataset` (path/repo_id, name/config, split, revision, token, streaming, trust_remote_code), auto schema mapping dari features; wire tombol Import di `datasets-page`, opsi HF di create wizard, tab Hugging Face Source di detail view.
- Files: `src/modules/datasets/types.ts`, `src/modules/datasets/data/mock-huggingface-datasets-catalog.ts`, `src/modules/datasets/context/datasets-provider.tsx`, `src/modules/datasets/components/import-huggingface-dataset-sheet.tsx`, `src/modules/datasets/components/datasets-page.tsx`, `src/modules/datasets/components/create-dataset-wizard.tsx`, `src/modules/datasets/components/dataset-detail-view.tsx`, `src/modules/datasets/lib/utils.ts`, `src/modules/datasets/constants/dataset-ui.ts`, `src/modules/datasets/data/initial-datasets.ts`
- Result: Import HF dataset mock berfungsi (search, preview configs/splits/features, configure, import progress); dataset tersimpan dengan metadata HF; build OK.
- Next: Hubungkan ke Hugging Face Hub API / backend `datasets.load_dataset` untuk import nyata.

## 2026-05-31 14:45 (UTC+7) - assistant
- Task: Hapus bahasa "demo" dari UI import Hugging Face dataset.
- Action: Hapus panel petunjuk demo token di `import-huggingface-dataset-sheet.tsx`; rename entri katalog gated tanpa label "Demo".
- Files: `src/modules/datasets/components/import-huggingface-dataset-sheet.tsx`, `src/modules/datasets/data/mock-huggingface-datasets-catalog.ts`
- Result: UI import HF tanpa teks demo; build tidak diubah.
- Next: —

## 2026-06-06 10:00 (UTC+7) - assistant
- Task: Analisis ketersediaan fitur RAG (upload dokumen, manage knowledge base, RAG evaluation) vs referensi TransformerLab.
- Action: Audit modul `datasets`, `tasks`, `experiments`, `model-registry`, navigasi `src/app/page.tsx`; bandingkan dengan alur RAG TransformerLab (Documents → Generate QA → Train embedding → Interact Query Docs → DeepEval).
- Files: `none` (investigasi saja)
- Result: RAG belum diimplementasi end-to-end; hanya scaffolding taxonomy (`RAG Knowledge Base` di Dataset, embedding model BGE di Model Registry, task Evaluation/Benchmark generik). Menu Documents, Interact, Evals masih placeholder.
- Next: Perluas modul existing — Dataset detail untuk KB/index, Tasks untuk indexing/QA gen/embedding eval, Interact untuk Query Docs, Experiments/Evals untuk metrik RAG (contextual precision, answer relevancy).

## 2026-06-06 11:30 (UTC+7) - assistant
- Task: Implementasi fitur RAG end-to-end (upload dokumen, manage KB, query, evaluasi) tanpa modul baru.
- Action: Extend types (`RagKnowledgeBase`, documents, chunks, index config, eval metrics); mock data WMS KB; provider actions (upload, remove, reindex, query); tab RAG di dataset detail; halaman Documents, Interact Query Docs, Evals RAG; task types RAG + mock tasks + engines; wire navigasi di `page.tsx`.
- Files: `src/modules/datasets/types.ts`, `src/modules/datasets/data/rag-mock-data.ts`, `src/modules/datasets/lib/rag-utils.ts`, `src/modules/datasets/context/datasets-provider.tsx`, `src/modules/datasets/components/rag/*`, `src/modules/datasets/components/documents-page.tsx`, `src/modules/datasets/components/interact-rag-page.tsx`, `src/modules/datasets/components/evals-rag-page.tsx`, `src/modules/datasets/components/dataset-detail-view.tsx`, `src/modules/datasets/components/datasets-page.tsx`, `src/modules/datasets/constants/dataset-ui.ts`, `src/modules/datasets/data/initial-datasets.ts`, `src/modules/datasets/index.ts`, `src/modules/tasks/types.ts`, `src/modules/tasks/data/mock-tasks.ts`, `src/modules/tasks/lib/utils.ts`, `src/modules/tasks/components/create-task-sheet.tsx`, `src/modules/llm-ops/context/llm-ops-provider.tsx`, `src/modules/experiments/types.ts`, `src/app/page.tsx`
- Result: RAG pipeline UI mock berfungsi (upload → index → query → eval); build OK; alur selaras TransformerLab (Documents → Generate QA → Train embedding → Query Docs → DeepEval).
- Next: Hubungkan ke backend RAG (vector store, embedding API, DeepEval runner).

## 2026-06-06 12:15 (UTC+7) - assistant
- Task: Perbaiki copy UI fitur RAG ke sudut pandang produk.
- Action: Rewrite teks user-facing di Documents, Interact, Evals, tab RAG dataset detail, mock tasks/eval runs; hapus referensi TransformerLab/mock/plugin; ganti istilah teknis (chunks → passages, DeepEval Runner → RAG Evaluator).
- Files: `src/modules/datasets/components/**`, `src/modules/datasets/data/rag-mock-data.ts`, `src/modules/datasets/data/initial-datasets.ts`, `src/modules/datasets/context/datasets-provider.tsx`, `src/modules/datasets/constants/dataset-ui.ts`, `src/modules/tasks/types.ts`, `src/modules/tasks/data/mock-tasks.ts`, `src/modules/tasks/components/create-task-sheet.tsx`, `src/modules/tasks/components/task-detail-drawer.tsx`
- Result: Copy konsisten berorientasi pengguna produk; build OK.
- Next: —

## 2026-06-06 13:45 (UTC+7) - assistant
- Task: Lengkapi halaman Documents menjadi modul app utuh (selaras Dataset/Model Registry).
- Action: Tambah summary cards, filters, tabs All documents/Knowledge bases, documents table, KB detail view in-page (Documents/Search settings/Passages), upload sheet, create KB wizard preset; navigasi ke Interact/Evals tanpa redirect ke Dataset.
- Files: `src/modules/datasets/components/documents-page.tsx`, `documents-summary-cards.tsx`, `documents-filters.tsx`, `documents-table.tsx`, `document-kb-detail-view.tsx`, `upload-document-sheet.tsx`, `constants/documents-ui.ts`, `lib/documents-utils.ts`, `create-dataset-wizard.tsx`, `src/app/page.tsx`, `src/modules/datasets/index.ts`
- Result: Documents berdiri sendiri sebagai hub manajemen dokumen & knowledge base; build OK.
- Next: Hubungkan global header search ke filter Documents; persist selected KB across navigation.

## 2026-06-13 16:55 (UTC+7) - assistant
- Task: Push project ke GitHub.
- Action: Commit seluruh perubahan (115 files, migrasi ke `src/`, modul LLM Ops UI); buat repo `NexusQuantum/nqllmops` via GitHub API; tambah remote `origin`; push branch `main`.
- Files: seluruh working tree; `.git/config` (remote origin)
- Result: Push sukses ke https://github.com/NexusQuantum/nqllmops — branch `main` tracking `origin/main`.
- Next: —
