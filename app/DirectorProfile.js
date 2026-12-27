      <style jsx>{`
        .director-profile-wide {
          position: relative;
          top: -65px;
          width: min(1100px, calc(100vw - 48px));
          max-width: 1100px;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
          gap: 28px;
          box-sizing: border-box;
        }

        /* Foto tetap menggunakan ukuran asli dari CSS sebelumnya */
        .director-profile-wide .director-profile-trigger {
          flex: 0 0 auto;
        }

        /* SHAPE KARTU PROFIL DIPANJANGKAN */
        .director-profile-wide .director-caption {
          flex: 1 1 0%;
          width: 100%;
          min-width: 0;
          max-width: none;
          box-sizing: border-box;
          text-align: left;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding: 22px 34px;
          overflow: hidden;
        }

        /* NAMA TIDAK BOLEH KELUAR DARI KARTU */
        .director-profile-wide .director-caption h2 {
          display: block;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          margin: 8px 0;
          font-size: clamp(17px, 2vw, 27px);
          line-height: 1.25;
          white-space: normal;
          overflow-wrap: break-word;
          word-break: normal;
        }

        .director-profile-wide .director-caption p {
          margin: 0;
          line-height: 1.4;
        }

        @media (max-width: 700px) {
          .director-profile-wide {
            top: -38px;
            width: calc(100vw - 24px);
            max-width: none;
            gap: 12px;
          }

          .director-profile-wide .director-caption {
            padding: 16px 14px;
          }

          .director-profile-wide .director-caption h2 {
            font-size: clamp(14px, 3.8vw, 19px);
            line-height: 1.25;
            white-space: normal;
            overflow-wrap: anywhere;
          }

          .director-profile-wide .director-caption-label {
            font-size: 9px;
          }

          .director-profile-wide .director-profile-hint {
            font-size: 10px;
          }
        }
      `}</style>
