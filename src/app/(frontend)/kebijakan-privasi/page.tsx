import type { Metadata } from 'next'
import Link from 'next/link'

import { StaticPage, StaticProse } from '@/components/shared/StaticPage'
import { createPageMetadata } from '@/lib/metadata'
import { googleAnalyticsID, siteContact } from '@/lib/site'

export const generateMetadata = (): Promise<Metadata> => createPageMetadata({
  description: 'Data yang dicatat guskikin.id saat Anda berkunjung, kegunaannya, dan hak Anda atas data itu.',
  path: '/kebijakan-privasi',
  title: 'Kebijakan Privasi',
})

// Keep in step with src/lib/analytics.ts, which defines the cookies and stored fields.
export default function PrivacyPolicyPage() {
  return (
    <StaticPage
      intro="Halaman ini menjelaskan data yang kami catat saat Anda membaca guskikin.id, kegunaannya, dan hak Anda atas data itu."
      title="Kebijakan Privasi"
      updatedAt={{ iso: '2026-12-26', label: '26 Desember 2026' }}
    >
      <StaticProse>
        <h2>Data yang kami catat</h2>
        <p>
          Anda dapat membaca seluruh isi situs tanpa mendaftar. Untuk menghitung jumlah pembaca, sistem kami
          mencatat:
        </p>
        <ul>
          <li>kode acak yang mewakili peramban Anda, tanpa nama atau alamat email;</li>
          <li>halaman yang dibuka dan waktu kunjungan;</li>
          <li>perkiraan negara, wilayah, dan kota.</li>
        </ul>
        <p>
          Perkiraan lokasi diturunkan dari alamat IP oleh penyedia hosting kami, Vercel. Alamat IP itu tidak kami
          simpan dalam catatan statistik pembaca, tetapi penyedia hosting tetap memprosesnya untuk menyajikan dan
          mengamankan situs.
        </p>
        <p>
          Bila Anda menghubungi redaksi melalui email atau WhatsApp, kami menerima alamat atau nomor Anda beserta isi
          pesan, dan memakainya untuk menanggapi pesan tersebut.
        </p>

        <h2 id="buletin">Buletin</h2>
        <p>
          Bila Anda mendaftar buletin, kami menyimpan alamat email, waktu pendaftaran, dan halaman tempat Anda
          mendaftar. Data ini hanya dipakai untuk mengirim buletin. Anda dapat berhenti kapan saja dengan menulis
          ke <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>, lalu alamat Anda kami hapus.
        </p>

        <h2>Cookie</h2>
        <p>Kami memasang dua cookie untuk statistik pembaca:</p>
        <ul>
          <li><strong>gk_vid</strong> mengenali kunjungan berulang dari peramban yang sama dan bertahan satu tahun.</li>
          <li><strong>gk_sid</strong> menandai satu sesi kunjungan dan berakhir saat peramban ditutup.</li>
        </ul>
        <p>
          Anda dapat menghapus atau memblokir keduanya melalui pengaturan peramban. Situs tetap dapat dibaca seperti
          biasa. Pengelola situs yang masuk ke panel redaksi juga menerima cookie untuk menjaga sesi masuknya.
        </p>

        <h2>Penggunaan data</h2>
        <p>
          Data kunjungan kami pakai untuk mengetahui jumlah pembaca, halaman yang banyak dibaca, dan daerah asal
          pembaca. Kami tidak menjualnya dan tidak memakainya untuk iklan.
        </p>

        <h2>Layanan pihak ketiga</h2>
        <ul>
          <li>
            <strong>Vercel</strong> menjalankan situs ini dan menyediakan statistik kunjungan tambahan melalui Vercel
            Analytics.
          </li>
          {googleAnalyticsID ? (
            <li>
              <strong>Google Analytics</strong> memasang cookie sendiri dan mencatat halaman yang dibuka, jenis
              perangkat, serta perkiraan lokasi untuk statistik pembaca.
            </li>
          ) : null}
          <li>
            <strong>YouTube</strong> menerima data dari peramban Anda saat halaman yang memuat videonya dibuka. Kami
            memakai mode privasi yang disediakan YouTube.
          </li>
          <li>
            <strong>WhatsApp, Instagram, X, Telegram, dan Facebook</strong> menerima data hanya bila Anda menekan
            tombol berbagi atau tautan ke layanan tersebut.
          </li>
        </ul>
        <p>
          Server penyedia layanan ini dapat berada di luar Indonesia. Pemrosesan data oleh mereka mengikuti kebijakan
          privasi masing-masing.
        </p>

        <h2>Penyimpanan</h2>
        <p>
          Catatan kunjungan disimpan selama masih dibutuhkan untuk statistik pembaca. Saat ini belum ada penghapusan
          otomatis, tetapi Anda dapat meminta data Anda dihapus.
        </p>

        <h2 id="hak-anda">Hak Anda</h2>
        <p>
          Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi memberi Anda hak, antara lain, untuk
          memperoleh salinan data tentang diri Anda, memperbaikinya, meminta penghapusan, dan menarik persetujuan.
          Kami menanggapi permintaan sesuai tenggat dalam undang-undang tersebut.
        </p>
        <p>
          Kirim permintaan ke <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>. Untuk data kunjungan,
          sertakan nilai cookie gk_vid dari peramban Anda, karena tanpa kode itu kami tidak dapat mengenali catatan
          yang dimaksud.
        </p>

        <h2>Penanggung jawab dan perubahan</h2>
        <p>
          Penanggung jawab situs ini adalah {siteContact.responsiblePerson} Pertanyaan tentang kebijakan ini dapat
          disampaikan melalui halaman <Link href="/kontak">Kontak</Link>. Bila kebijakan berubah, kami memperbarui
          halaman ini beserta tanggalnya.
        </p>
      </StaticProse>
    </StaticPage>
  )
}
