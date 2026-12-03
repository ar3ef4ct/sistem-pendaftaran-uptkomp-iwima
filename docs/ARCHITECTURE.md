# Arsitektur Proyek / Project Architecture

Dokumen ini menjelaskan arsitektur singkat dari proyek **Sistem Pendaftaran UPT Lab Komputer IWIMA**.  
*This document outlines the high-level architecture of the **Sistem Pendaftaran UPT Lab Komputer IWIMA** project.*

---

## DAFTAR ISI / TABLE OF CONTENTS
1. [Bahasa Indonesia Version](#bahasa-indonesia)
2. [English Version](#english)

---

# BAHASA INDONESIA

## 1. Tata Letak Repositori (Repository Layout)
Proyek ini menggunakan struktur monorepo sederhana dengan dua paket utama:
*   **`client/`**: Frontend berbasis React (Vite) + TailwindCSS. Menyediakan halaman pendaftaran, login peserta, dashboard pendaftar, dan dashboard admin.
*   **`server/`**: Backend API berbasis Node.js (Express) + Prisma ORM + MySQL. Mengelola autentikasi JWT, upload berkas menggunakan multer, dan operasi database.

Skema database Prisma didefinisikan di berkas `server/prisma/schema.prisma` dan migrasi database disimpan di folder `server/prisma/migrations`.

## 2. Environment Variables
*   Berkas `server/.env` menyimpan konfigurasi penting seperti `DATABASE_URL` (koneksi MySQL), `JWT_SECRET` (keamanan token), `PORT` (port server, default 4000), serta credential seed admin default.

## 3. Alur Fungsionalitas Utama (Core Application Flow)
1.  **Registrasi**: User mengirimkan form pendaftaran beserta berkas persyaratan (foto, transkrip, formulir).
2.  **Pembuatan Akun**: Server memproses berkas, mengenkripsi password dengan bcryptjs, menyimpan data ke database, dan membuat akun otomatis untuk pendaftar menggunakan NIM mereka.
3.  **Pemeriksaan Status**: Pendaftar login ke dashboard pendaftar menggunakan akun yang dibuat otomatis untuk memeriksa status berkas dan status kelulusan mereka.
4.  **Verifikasi Admin**: Admin masuk ke dashboard admin untuk meninjau berkas pendaftar, memvalidasi surat izin orang tua, mengubah status berkas (pending, verified, accepted, rejected), serta mengunduh rekapitulasi data pendaftar ke file Excel.

---
---

# ENGLISH

## 1. Repository Layout
This project uses a simple monorepo structure with two main packages:
*   **`client/`**: React (Vite) + TailwindCSS frontend. Provides registration pages, applicant login, applicant dashboard, and admin dashboard.
*   **`server/`**: Node.js (Express) + Prisma ORM + MySQL backend API. Manages JWT authentication, file uploads via multer, and database operations.

The Prisma database schema is defined in `server/prisma/schema.prisma` and database migrations are saved under `server/prisma/migrations`.

## 2. Environment Variables
*   The `server/.env` file stores key configurations including `DATABASE_URL` (MySQL connection), `JWT_SECRET` (token signing security), `PORT` (server port, default 4000), and default admin seed credentials.

## 3. Core Application Flow
1.  **Registration**: Users submit the registration form along with required documents (photo, transcript, application form).
2.  **Account Creation**: The server processes the files, encrypts the password with bcryptjs, saves the data to the database, and automatically creates an applicant account using their NIM.
3.  **Status Check**: Applicants login to the applicant dashboard using their auto-created account to check their document status and selection status.
4.  **Admin Verification**: Admins log in to the admin dashboard to review applicant documents, validate parent permission letters, change application statuses (pending, verified, accepted, rejected), and export applicant data recap to an Excel file.
