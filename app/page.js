<section className="contact contact-highlight reveal" id="kolaborasi">
  <div className="contact-glow" />

  <div className="section-tag">06 / LET'S CONNECT</div>

  <div className="contact-heading">
    <span className="contact-eyebrow">WE ARE READY TO LISTEN</span>

    <h2>
      Punya ide?
      <br />
      <span>Mari wujudkan bersama.</span>
    </h2>

    <p>
      Jangan biarkan gagasan berhenti di kepala.
      Hubungi Aksara Bawana dan mulai percakapan bersama kami.
    </p>
  </div>

  <div className="contact-cards">
    <a
      href={`mailto:${email}`}
      className="contact-card email-card"
    >
      <div className="contact-icon email-icon">
        <ContactLogo type="email" />
      </div>
      <div>
        <span>EMAIL</span>
        <strong>{email}</strong>
        <small>Kirim pesan melalui email ↗</small>
      </div>
    </a>

    {content.contact_phone && (
      <a
        href={`https://wa.me/${String(content.contact_phone).replace(/\D/g, "")}`}
        target="_blank"
        rel="noreferrer"
        className="contact-card whatsapp-card"
      >
        <div className="contact-icon whatsapp-icon">
          <ContactLogo type="whatsapp" />
        </div>
        <div>
          <span>WHATSAPP</span>
          <strong>{content.contact_phone}</strong>
          <small>Hubungi kami langsung ↗</small>
        </div>
      </a>
    )}

    {content.instagram && (
      <a
        href={
          content.instagram.startsWith("http")
            ? content.instagram
            : `https://instagram.com/${content.instagram.replace(/^@/, "")}`
        }
        target="_blank"
        rel="noreferrer"
        className="contact-card instagram-card"
      >
        <div className="contact-icon instagram-icon">
          <ContactLogo type="instagram" />
        </div>
        <div>
          <span>INSTAGRAM</span>
          <strong>{content.instagram}</strong>
          <small>Ikuti aktivitas kami ↗</small>
        </div>
      </a>
    )}

    {content.tiktok && (
      <a
        href={
          content.tiktok.startsWith("http")
            ? content.tiktok
            : `https://tiktok.com/@${content.tiktok.replace(/^@/, "")}`
        }
        target="_blank"
        rel="noreferrer"
        className="contact-card tiktok-card"
      >
        <div className="contact-icon tiktok-icon">
          <ContactLogo type="tiktok" />
        </div>
        <div>
          <span>TIKTOK</span>
          <strong>{content.tiktok}</strong>
          <small>Lihat konten kami ↗</small>
        </div>
      </a>
    )}
  </div>

  <div className="contact-bottom-line">
    <span>AKSARA BAWANA</span>
    <span>IDEAS INTO IMPACT.</span>
  </div>
</section>
