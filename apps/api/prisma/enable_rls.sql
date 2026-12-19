-- Aktifkan Row Level Security (default deny untuk anon & authenticated)
-- Backend Prisma terhubung sebagai owner/postgres sehingga tetap dapat mengakses seluruh tabel.

ALTER TABLE "public"."Balance" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Cupon" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."KategoriDestinasi" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."KategoriFasilitas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."KategoriKamar" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."KategoriPenginapan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Penginapan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."TransaksiPenginapan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."TransaksiTopup" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."_SavedPenginapan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."_prisma_migrations" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA "public" FROM anon, authenticated;
