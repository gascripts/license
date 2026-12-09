-- Migration: เพิ่มการรองรับ Multi-Product (HRPAY) และโควตาพนักงาน/สาขาในระบบ License
ALTER TABLE IF EXISTS licenses
  ADD COLUMN IF NOT EXISTS product_code text NOT NULL DEFAULT 'POS',
  ADD COLUMN IF NOT EXISTS max_employees integer NOT NULL DEFAULT 20,
  ADD COLUMN IF NOT EXISTS max_branches integer NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_licenses_product_code ON licenses(product_code);
