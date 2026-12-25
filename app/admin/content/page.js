
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const initialUnits = [
  {
    id: "media",
    number: "01",
    title: "Aksara Bawana Media",
    description:
      "Publikasi berita, jurnalistik, dokumentasi, dan ruang informasi untuk setiap gagasan.",
    detail: "",
    cover: "",
    gallery: [],
  },
  {
    id: "edu",
    number: "02",
    title: "Aksara Bawana Edu",
    description:
      "Mengembangkan pendidikan, literasi, kreativitas, dan ruang belajar yang inspiratif.",
    detail: "",
    cover: "",
    gallery: [],
  },
  {
    id: "kreatif",
    number: "03",
    title: "Aksara Bawana Kreatif",
    description:
      "Menghadirkan layanan kreatif dan kolaborasi untuk kebutuhan komunikasi.",
    detail: "",
    cover: "",
    gallery: [],
  },
];

const initialOrganization = [
  { role: "Wakil", name: "" },
  { role: "Sekretaris / Administrator", name: "" },
  { role: "Penanggung Jawab Media", name: "" },
  { role: "Penanggung Jawab Publikasi", name: "" },
  { role: "Penanggung Jawab Akademi", name: "" },
  { role: "Anggota", name: "" },
];

const initialContent = {
  slogan: "Setiap Gagasan Punya Ruang.",
  description: "",
  about: "",
  who_we_are_video: "",
  vision: "",
  mission: "",
  contact_email: "aksarabawana@gmail.com",
  contact_phone: "",
  instagram: "",
  tiktok: "",
  director_name: "",
  director_title: "Direktur Utama",
  director_photo: "",
  director_bio: "",
  organization_structure: initialOrganization,
  logo_url: "",
  hero_background: "",
  ecosystem_title: "Satu Ekosistem, Banyak Kemungkinan",
  ecosystem_description: "",
  business_units: initialUnits,
  partnership_title: "Jalin Kerja Sama Bersama Kami",
  partnership_description: "",
  partnership_file: "",
};

const BUCKET = "aksara-bawana-assets";

export default function ContentManagement() {
  const router = useRouter();

  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadContent() {
      const { data: authData } = await supabase.auth.getUser();

      if (!authData.user) {
        router.replace("/admin");
        return;
      }

      const { data, error } = await supabase
        .from("site_content")
        .select("id, content")
        .limit(1)
        .maybeSingle();

      if (error) {
        setError("Gagal memuat konten: " + error.message);
      } else if (data?.content) {
        setContent({
          ...initialContent,
          ...data.content,
          business_units:
            Array.isArray(data.content.business_units) &&
            data.content.business_units.length
              ? data.content.business_units
              : initialUnits,
          organization_structure:
            Array.isArray(data.content.organization_structure)
              ? data.content.organization_structure
              : initialOrganization,
        });
      }

      setLoading(false);
    }

    loadContent();
  }, [router]);

  function updateField(field, value) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateUnit(index, field, value) {
    setContent((previous) => {
      const units = [...(previous.business_units || initialUnits)];

      units[index] = {
        ...units[index],
        [field]: value,
      };

      return {
        ...previous,
        business_units: units,
      };
    });
  }

  function updateOrganization(index, value) {
    setContent((previous) => {
      const organization = [
        ...(previous.organization_structure || initialOrganization),
      ];

      organization[index] = {
        ...organization[index],
        name: value,
      };

      return {
        ...previous,
        organization_structure: organization,
      };
    });
  }

  async function uploadImage(file, folder) {
    if (!file) return null;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Gambar harus berformat JPG, PNG, atau WEBP.");
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Ukuran gambar maksimal 10 MB.");
    }

    const extension = file.name.split(".").pop().toLowerCase();
    const path = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(path);

    return data.publicUrl;
  }

  async function uploadFile(field, file) {
    if (!file) return;

    const isDocument = field === "partnership_file";
    const allowedTypes = isDocument
      ? ["application/pdf"]
      : ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError(
        isDocument
          ? "File surat harus berformat PDF."
          : "Gambar harus berformat JPG, PNG, atau WEBP."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file maksimal 10 MB.");
      return;
    }

    setUploading(field);
    setError("");
    setMessage("");

    try {
      if (isDocument) {
        const extension = file.name.split(".").pop().toLowerCase();
        const path = `${field}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw new Error(uploadError.message);

        const { data } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(path);

        updateField(field, data.publicUrl);
      } else {
        const url = await uploadImage(file, field);
        updateField(field, url);
      }

      setMessage(
        "File berhasil diunggah. Klik Simpan Perubahan untuk menyimpan."
      );
    } catch (err) {
      setError("Upload gagal: " + err.message);
    } finally {
      setUploading("");
    }
  }

  async function uploadUnitCover(index, file) {
    if (!file) return;

    const unit = content.business_units[index];

    setUploading(`cover-${unit.id}`);
    setError("");
    setMessage("");

    try {
      const url = await uploadImage(
        file,
        `business-units/${unit.id}/cover`
      );

      updateUnit(index, "cover", url);
      setMessage(
        `Foto utama ${unit.title} berhasil diunggah. Klik Simpan Perubahan.`
      );
    } catch (err) {
      setError("Upload foto gagal: " + err.message);
    } finally {
      setUploading("");
    }
  }

  async function uploadUnitGallery(index, files) {
    if (!files?.length) return;

    const unit = content.business_units[index];
    const selectedFiles = Array.from(files);

    setUploading(`gallery-${unit.id}`);
    setError("");
    setMessage("");

    try {
      const uploadedUrls = [];

      for (const file of selectedFiles) {
        const url = await uploadImage(
          file,
          `business-units/${unit.id}/gallery`
        );

        uploadedUrls.push({
          url,
          caption: "",
        });
      }

      setContent((previous) => {
        const units = [...previous.business_units];

        units[index] = {
          ...units[index],
          gallery: [
            ...(units[index].gallery || []),
            ...uploadedUrls,
          ],
        };

        return {
          ...previous,
          business_units: units,
        };
      });

      setMessage(
        `${uploadedUrls.length} foto galeri ${unit.title} berhasil diunggah. Klik Simpan Perubahan.`
      );
    } catch (err) {
      setError("Upload galeri gagal: " + err.message);
    } finally {
      setUploading("");
    }
  }

  function updateGalleryCaption(unitIndex, photoIndex, caption) {
    setContent((previous) => {
      const units = [...previous.business_units];
      const gallery = [...(units[unitIndex].gallery || [])];

      gallery[photoIndex] = {
        ...gallery[photoIndex],
        caption,
      };

      units[unitIndex] = {
        ...units[unitIndex],
        gallery,
      };

      return {
        ...previous,
        business_units: units,
      };
    });
  }

  function removeGalleryPhoto(unitIndex, photoIndex) {
    setContent((previous) => {
      const units = [...previous.business_units];

      units[unitIndex] = {
        ...units[unitIndex],
        gallery: units[unitIndex].gallery.filter(
          (_, index) => index !== photoIndex
        ),
      };

      return {
        ...previous,
        business_units: units,
      };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { data: existing, error: readError } = await supabase
      .from("site_content")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (readError) {
      setError("Gagal memeriksa data: " + readError.message);
      setSaving(false);
      return;
    }

    const result = existing
      ? await supabase
          .from("site_content")
          .update({
            content,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id)
      : await supabase.from("site_content").insert({
          id: 1,
          content,
          updated_at: new Date().toISOString(),
        });

    if (result.error) {
      setError("Konten gagal disimpan: " + result.error.message);
    } else {
      setMessage("Konten website berhasil disimpan.");
    }

    setSaving(false);
  }

  function UploadField({ field, label, accept, description }) {
    return (
      <div className="content-upload-field">
        <label>{label}</label>
        <p>{description}</p>
        <input
          type="file"
          accept={accept}
          onChange={(e) => uploadFile(field, e.target.files?.[0])}
        />
        {uploading === field && <small>Mengunggah file...</small>}
        {content[field] && (
          <div className="content-upload-preview">
            {field === "partnership_file" ? (
              <a href={content[field]} target="_blank" rel="noreferrer">
                Lihat dokumen yang diunggah ↗
              </a>
            ) : (
              <img src={content[field]} alt={label} />
            )}
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return <div className="admin-loading">Memuat konten website...</div>;
  }

  return (
    <main className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link href="/admin/dashboard" className="dashboard-brand">
          <span className="dashboard-brand-mark">A.</span>
          <span>
            <strong>AKSARA BAWANA</strong>
            <small>ADMINISTRATION</small>
          </span>
        </Link>

        <div className="dashboard-nav-label">MENU UTAMA</div>
        <nav className="dashboard-nav">
          <Link href="/admin/dashboard">◈ Dashboard</Link>
          <Link href="/admin/news">▤ Kelola Berita</Link>
          <Link href="/admin/content" className="active">
            ✳ Konten Website
          </Link>
          <Link href="/admin/messages">✉ Pesan Masuk</Link>
        </nav>

        <button
          className="dashboard-logout"
          onClick={async () => {
            await supabase.auth.signOut();
            router.push("/admin");
          }}
        >
          ↗ Keluar Admin
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-breadcrumb">ADMIN / CONTENT</span>
            <h1>Konten Website</h1>
          </div>
          <span className="dashboard-admin-label">Administrator</span>
        </header>

        <div className="news-intro">
          <div>
            <h2>Kelola Identitas Aksara Bawana</h2>
            <p>
              Atur tampilan, profil, informasi, dan dokumen resmi website
              melalui satu halaman.
            </p>
          </div>
        </div>

        {message && <div className="news-success">{message}</div>}
        {error && <div className="news-error">{error}</div>}

        <form className="news-form-panel" onSubmit={handleSave}>
          <div className="content-section-heading">
            <span>01</span>
            <div>
              <h2>Identitas Visual</h2>
              <p>Logo dan tampilan utama website.</p>
            </div>
          </div>

          <div className="news-form">
            <UploadField
              field="logo_url"
              label="Logo Aksara Bawana"
              accept="image/png,image/jpeg,image/webp"
              description="Unggah logo resmi. Format PNG, JPG, atau WEBP."
            />
            <UploadField
              field="hero_background"
              label="Background Halaman Utama"
              accept="image/png,image/jpeg,image/webp"
              description="Gambar latar untuk area utama halaman depan."
            />
            <label>
              Slogan Utama
              <input
                value={content.slogan}
                onChange={(e) => updateField("slogan", e.target.value)}
                placeholder="Setiap Gagasan Punya Ruang."
              />
            </label>
            <label>
              Deskripsi Singkat
              <textarea
                rows={3}
                value={content.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Deskripsi singkat Aksara Bawana..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>02</span>
            <div>
              <h2>Profil Direktur Utama</h2>
              <p>Informasi tokoh utama yang tampil di halaman depan.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Nama Direktur Utama
              <input
                value={content.director_name}
                onChange={(e) => updateField("director_name", e.target.value)}
                placeholder="Masukkan nama lengkap"
              />
            </label>

            <label>
              Jabatan
              <input
                value={content.director_title}
                onChange={(e) => updateField("director_title", e.target.value)}
                placeholder="Direktur Utama"
              />
            </label>

            <UploadField
              field="director_photo"
              label="Foto Direktur Utama"
              accept="image/png,image/jpeg,image/webp"
              description="Gunakan foto formal atau profesional."
            />

            <label>
              Biografi Direktur Utama
              <textarea
                rows={7}
                value={content.director_bio || ""}
                onChange={(e) => updateField("director_bio", e.target.value)}
                placeholder="Tuliskan profil, latar belakang, pengalaman, dan perjalanan Direktur Utama..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>03</span>
            <div>
              <h2>Struktur Organisasi</h2>
              <p>
                Masukkan nama setiap pengurus. Bagian ini akan ditampilkan
                sebagai bagan organisasi pada profil Direktur.
              </p>
            </div>
          </div>

          <div className="news-form organization-admin-form">
            {(content.organization_structure || initialOrganization).map(
              (person, index) => (
                <label key={person.role}>
                  {person.role}
                  {person.role === "Anggota" ? (
                    <textarea
                      rows={4}
                      value={person.name || ""}
                      onChange={(e) =>
                        updateOrganization(index, e.target.value)
                      }
                      placeholder="Masukkan nama anggota. Pisahkan setiap nama dengan baris baru."
                    />
                  ) : (
                    <input
                      value={person.name || ""}
                      onChange={(e) =>
                        updateOrganization(index, e.target.value)
                      }
                      placeholder={`Nama ${person.role}`}
                    />
                  )}
                </label>
              )
            )}
          </div>

          <div className="content-section-heading">
            <span>04</span>
            <div>
              <h2>Tentang Aksara Bawana</h2>
              <p>Profil organisasi, visi, dan misi.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Profil Aksara Bawana
              <textarea
                rows={5}
                value={content.about}
                onChange={(e) => updateField("about", e.target.value)}
              />
            </label>

            <label>
              URL Video YouTube — Who We Are
              <input
                type="url"
                value={content.who_we_are_video || ""}
                onChange={(e) =>
                  updateField("who_we_are_video", e.target.value)
                }
                placeholder="https://www.youtube.com/watch?v=..."
              />
              <small>
                Tempel tautan video YouTube yang ingin ditampilkan di
                sebelah kiri bagian Who We Are. Kosongkan jika tidak ingin
                menampilkan video.
              </small>
            </label>

            <label>
              Visi
              <textarea
                rows={3}
                value={content.vision}
                onChange={(e) => updateField("vision", e.target.value)}
              />
            </label>
            <label>
              Misi
              <textarea
                rows={5}
                value={content.mission}
                onChange={(e) => updateField("mission", e.target.value)}
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>05</span>
            <div>
              <h2>Satu Ekosistem, Banyak Kemungkinan</h2>
              <p>Atur judul dan pengantar bagian ekosistem layanan.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Judul Bagian
              <input
                value={content.ecosystem_title}
                onChange={(e) => updateField("ecosystem_title", e.target.value)}
              />
            </label>
            <label>
              Deskripsi Ekosistem
              <textarea
                rows={4}
                value={content.ecosystem_description}
                onChange={(e) =>
                  updateField("ecosystem_description", e.target.value)
                }
                placeholder="Jelaskan hubungan unit-unit Aksara Bawana..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>06</span>
            <div>
              <h2>What We Do — Unit Usaha</h2>
              <p>
                Atur nama, deskripsi, penjelasan, foto utama, dan galeri
                kegiatan setiap unit usaha.
              </p>
            </div>
          </div>

          <div className="business-unit-admin-list">
            {(content.business_units || initialUnits).map((unit, index) => (
              <div className="business-unit-admin-card" key={unit.id}>
                <div className="business-unit-admin-heading">
                  <span>{unit.number || `0${index + 1}`}</span>
                  <div>
                    <h3>{unit.title}</h3>
                    <p>Pengaturan unit usaha</p>
                  </div>
                </div>

                <div className="news-form">
                  <label>
                    Nama Unit Usaha
                    <input
                      value={unit.title || ""}
                      onChange={(e) =>
                        updateUnit(index, "title", e.target.value)
                      }
                      placeholder="Nama unit usaha"
                    />
                  </label>

                  <label>
                    Deskripsi Singkat
                    <textarea
                      rows={3}
                      value={unit.description || ""}
                      onChange={(e) =>
                        updateUnit(index, "description", e.target.value)
                      }
                      placeholder="Deskripsi yang tampil pada kartu What We Do..."
                    />
                  </label>

                  <label>
                    Penjelasan Lengkap
                    <textarea
                      rows={6}
                      value={unit.detail || ""}
                      onChange={(e) =>
                        updateUnit(index, "detail", e.target.value)
                      }
                      placeholder="Jelaskan profil unit, layanan, kegiatan, dan keunggulannya..."
                    />
                  </label>

                  <div className="content-upload-field">
                    <label>Foto Utama Unit</label>
                    <p>
                      Foto utama yang akan digunakan pada tampilan detail
                      unit usaha. Format JPG, PNG, atau WEBP. Maksimal 10 MB.
                    </p>

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        uploadUnitCover(index, e.target.files?.[0])
                      }
                    />

                    {uploading === `cover-${unit.id}` && (
                      <small>Mengunggah foto utama...</small>
                    )}

                    {unit.cover && (
                      <div className="business-unit-cover-preview">
                        <img src={unit.cover} alt={unit.title} />
                      </div>
                    )}
                  </div>

                  <div className="content-upload-field">
                    <label>Galeri Foto Kegiatan</label>
                    <p>
                      Unggah beberapa foto sekaligus. Foto-foto ini akan
                      menjadi dokumentasi kegiatan unit usaha.
                    </p>

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      onChange={(e) => {
                        uploadUnitGallery(index, e.target.files);
                        e.target.value = "";
                      }}
                    />

                    {uploading === `gallery-${unit.id}` && (
                      <small>Mengunggah foto galeri...</small>
                    )}

                    {unit.gallery?.length > 0 && (
                      <div className="business-unit-gallery-admin">
                        {unit.gallery.map((photo, photoIndex) => (
                          <div
                            className="business-gallery-admin-item"
                            key={`${photo.url}-${photoIndex}`}
                          >
                            <img
                              src={photo.url}
                              alt={`Galeri ${unit.title} ${photoIndex + 1}`}
                            />

                            <input
                              value={photo.caption || ""}
                              onChange={(e) =>
                                updateGalleryCaption(
                                  index,
                                  photoIndex,
                                  e.target.value
                                )
                              }
                              placeholder="Keterangan foto (opsional)"
                            />

                            <button
                              type="button"
                              className="business-gallery-remove"
                              onClick={() =>
                                removeGalleryPhoto(index, photoIndex)
                              }
                            >
                              Hapus dari galeri
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="content-section-heading">
            <span>07</span>
            <div>
              <h2>Surat Permohonan Kerja Sama</h2>
              <p>Unggah dokumen resmi agar dapat diakses pengunjung.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Judul Bagian
              <input
                value={content.partnership_title}
                onChange={(e) =>
                  updateField("partnership_title", e.target.value)
                }
              />
            </label>
            <label>
              Deskripsi
              <textarea
                rows={3}
                value={content.partnership_description}
                onChange={(e) =>
                  updateField("partnership_description", e.target.value)
                }
                placeholder="Informasi mengenai pengajuan kerja sama..."
              />
            </label>
            <UploadField
              field="partnership_file"
              label="File Surat Kerja Sama"
              accept="application/pdf"
              description="Unggah surat dalam format PDF. Maksimal 10 MB."
            />
          </div>

          <div className="content-section-heading">
            <span>08</span>
            <div>
              <h2>Informasi Kontak</h2>
              <p>Saluran komunikasi resmi Aksara Bawana.</p>
            </div>
          </div>

          <div className="news-form-grid">
            <label>
              Email
              <input
                type="email"
                value={content.contact_email}
                onChange={(e) =>
                  updateField("contact_email", e.target.value)
                }
              />
            </label>
            <label>
              Nomor WhatsApp
              <input
                value={content.contact_phone}
                onChange={(e) =>
                  updateField("contact_phone", e.target.value)
                }
              />
            </label>
            <label>
              Instagram
              <input
                value={content.instagram}
                onChange={(e) => updateField("instagram", e.target.value)}
              />
            </label>
            <label>
              TikTok
              <input
                value={content.tiktok}
                onChange={(e) => updateField("tiktok", e.target.value)}
              />
            </label>
          </div>

          <div className="news-form-actions">
            <button
              type="submit"
              className="news-save-button"
              disabled={saving || Boolean(uploading)}
            >
              {saving ? "Menyimpan..." : "Simpan Semua Perubahan ↗"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
