# Panduan Berkontribusi & Kolaborasi / Contributing & Collaboration Guide

Dokumen ini berisi panduan untuk berkolaborasi dalam proyek **Sistem Pendaftaran UPT Lab Komputer IWIMA**.  
*This document contains guidelines for collaborating on the **Sistem Pendaftaran UPT Lab Komputer IWIMA** project.*

---

## DAFTAR ISI / TABLE OF CONTENTS
1. [Bahasa Indonesia Version](#bahasa-indonesia)
2. [English Version](#english)

---

# BAHASA INDONESIA

## 1. Strategi Branching (Branching Strategy)
Repositori ini menggunakan dua branch utama untuk mengelola siklus pengembangan:
*   **`main`**: Berisi kode stabil yang siap dideploy ke produksi. **Jangan pernah melakukan commit langsung ke branch `main`.**
*   **`development`**: Branch integrasi aktif tempat semua fitur baru dan perbaikan bug digabungkan terlebih dahulu sebelum dirilis ke `main`.

### Alur Kerja Git (Git Workflow)
1.  **Sinkronkan Repositori Lokal**: Sebelum membuat fitur baru, pastikan branch lokal Anda sinkron dengan remote:
    ```bash
    git checkout development
    git pull origin development
    ```
2.  **Buat Branch Baru**: Buat branch baru dari `development` dengan nama deskriptif:
    *   Fitur Baru: `feat/nama-fitur` (contoh: `feat/export-excel`)
    *   Perbaikan Bug: `fix/nama-bug` (contoh: `fix/filter-bug`)
    *   Dokumentasi: `docs/nama-dokumen` (contoh: `docs/update-guide`)
    ```bash
    git checkout -b feat/export-excel
    ```
3.  **Lakukan Perubahan & Commit**: Kerjakan perubahan Anda secara terfokus. Usahakan satu commit mewakili satu unit logis perubahan.
4.  **Kirim Perubahan (Push)**: Push branch Anda ke remote:
    ```bash
    git push origin feat/export-excel
    ```
5.  **Buat Pull Request (PR)**:
    *   Buat PR dari branch fitur Anda (misal: `feat/export-excel`) **ke branch `development`**.
    *   **PENTING**: Jangan menargetkan PR langsung ke `main`.
    *   Mintalah rekan kolaborasi Anda untuk melakukan review kode sebelum menggabungkannya (*merge*).
6.  **Penggabungan ke `main`**: Setelah fitur di `development` teruji dan stabil, buat PR dari `development` ke `main` untuk merilis ke produksi.

---

## 2. Aturan Commit Message (Commit Message Guidelines)
Gunakan format commit konvensional agar riwayat Git rapi:
```
<tipe>: <deskripsi singkat dalam bahasa indonesia atau inggris>
```
**Tipe Commit:**
*   `feat`: Fitur baru (contoh: `feat: tambah ekspor excel pendaftar`)
*   `fix`: Perbaikan bug (contoh: `fix: perbaiki pagination admin`)
*   `docs`: Dokumentasi (contoh: `docs: update panduan kontribusi`)
*   `refactor`: Restrukturisasi kode tanpa mengubah fungsi (contoh: `refactor: optimasi fungsi fetch`)

---

## 3. Pengujian Lokal (Local Testing)
Sebelum melakukan PR ke `development`, pastikan Anda:
1.  **Validasi Build**: Pastikan kode terkompilasi dengan aman:
    ```bash
    npm run build
    ```
2.  **Uji Fitur**: Pastikan fitur baru berjalan baik dan tidak merusak fitur yang sudah ada.
3.  **Migrasi Database**: Jika ada perubahan skema database (Prisma):
    ```bash
    cd server
    npx prisma migrate dev
    npm run prisma:seed
    ```

---

## 4. Penanganan Konflik (Handling Conflicts)
Jika ada konflik karena rekan Anda melakukan merge lebih dulu ke `development`:
1.  Ambil perubahan terbaru di `development`:
    ```bash
    git checkout development
    git pull origin development
    ```
2.  Kembali ke branch Anda lalu merge `development`:
    ```bash
    git checkout feat/nama-fitur
    git merge development
    ```
3.  Selesaikan konflik di editor, simpan, lakukan commit, lalu push kembali.

---
---

# ENGLISH

## 1. Branching Strategy
This repository uses two main branches to manage the development lifecycle:
*   **`main`**: Contains stable code ready for production. **Never commit directly to the `main` branch.**
*   **`development`**: The active integration branch where all new features and bug fixes are merged before releasing to `main`.

### Git Workflow
1.  **Sync Local Repository**: Before creating a new feature, ensure your local branch is synchronized with the remote:
    ```bash
    git checkout development
    git pull origin development
    ```
2.  **Create a New Branch**: Create a new branch from `development` with a descriptive name:
    *   New Feature: `feat/feature-name` (e.g., `feat/export-excel`)
    *   Bug Fix: `fix/bug-name` (e.g., `fix/filter-bug`)
    *   Documentation: `docs/doc-name` (e.g., `docs/update-guide`)
    ```bash
    git checkout -b feat/export-excel
    ```
3.  **Make Changes & Commit**: Work on your changes in a focused manner. Aim to make each commit represent one logical unit of change.
4.  **Push Changes**: Push your branch to the remote repository:
    ```bash
    git push origin feat/export-excel
    ```
5.  **Create a Pull Request (PR)**:
    *   Create a PR from your feature branch (e.g., `feat/export-excel`) **to the `development` branch**.
    *   **IMPORTANT**: Do not target your PR directly to `main`.
    *   Ask your collaborator to review your code before merging.
6.  **Merging to `main`**: Once features in `development` are verified and stable, create a PR from `development` to `main` for production release.

---

## 2. Commit Message Guidelines
Use a conventional commit format to keep Git history clean:
```
<type>: <short description in Indonesian or English>
```
**Commit Types:**
*   `feat`: New features (e.g., `feat: add applicant excel export`)
*   `fix`: Bug fixes (e.g., `fix: fix admin pagination`)
*   `docs`: Documentation changes (e.g., `docs: update contributing guide`)
*   `refactor`: Code restructuring without changing function (e.g., `refactor: optimize fetch function`)

---

## 3. Local Testing
Before opening a PR to `development`, ensure you:
1.  **Validate Build**: Ensure the code compiles without issues:
    ```bash
    npm run build
    ```
2.  **Test Features**: Verify that the new features work properly and do not break existing ones.
3.  **Database Migrations**: If there are changes to the database schema (Prisma):
    ```bash
    cd server
    npx prisma migrate dev
    npm run prisma:seed
    ```

---

## 4. Handling Conflicts
If there are conflicts because your collaborator merged first to `development`:
1.  Pull the latest changes in `development`:
    ```bash
    git checkout development
    git pull origin development
    ```
2.  Return to your feature branch and merge `development`:
    ```bash
    git checkout feat/feature-name
    git merge development
    ```
3.  Resolve conflicts in the editor, save, commit, and push again.
