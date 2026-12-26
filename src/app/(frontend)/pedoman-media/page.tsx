import type { Metadata } from 'next'
import Link from 'next/link'

import { StaticPage, StaticProse } from '@/components/shared/StaticPage'
import { createPageMetadata } from '@/lib/metadata'
import { siteContact } from '@/lib/site'

export const generateMetadata = (): Promise<Metadata> => createPageMetadata({
  description: 'Cara redaksi guskikin.id memverifikasi, mengoreksi, dan mengizinkan pemakaian ulang isi situs.',
  path: '/pedoman-media',
  title: 'Pedoman Media',
})

export default function MediaGuidelinesPage() {
  return (
    <StaticPage
      intro="Pedoman ini menjelaskan cara redaksi memeriksa informasi, menangani kekeliruan, dan mengizinkan pemakaian ulang isi situs."
      title="Pedoman Media"
      updatedAt={{ iso: '2026-12-26', label: '26 Desember 2026' }}
    >
      <StaticProse>
        <h2>Acuan</h2>
        <p>
          Redaksi mengacu pada Undang-Undang Nomor 40 Tahun 1999 tentang Pers, Kode Etik Jurnalistik, dan Pedoman
          Pemberitaan Media Siber dari Dewan Pers.
        </p>

        <h2>Verifikasi dan keberimbangan</h2>
        <p>
          Setiap berita diverifikasi sebelum terbit. Berita yang dapat merugikan pihak lain memerlukan keterangan dari
          pihak tersebut.
        </p>
        <p>
          Bila kepentingan publik mendesak dan pihak terkait belum dapat dihubungi, berita dapat terbit dari sumber
          yang jelas dan kredibel dengan keterangan bahwa verifikasi masih berjalan. Hasil verifikasi berikutnya
          dimuat sebagai pembaruan yang ditautkan ke berita awal.
        </p>

        <h2>Berita, opini, dan dawuh</h2>
        <p>
          Berita memuat fakta dan kegiatan. Artikel dan opini memuat pandangan penulisnya. Dawuh dan naskah khazanah
          dimuat bersama konteks atau sumber yang tersedia.
        </p>

        <h2 id="koreksi">Koreksi dan hak jawab</h2>
        <p>
          Siapa pun dapat meminta koreksi. Pihak yang dirugikan oleh pemberitaan berhak menyampaikan hak jawab. Kirim
          email ke <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a> dengan menyertakan:
        </p>
        <ul>
          <li>tautan halaman yang dimaksud;</li>
          <li>bagian yang keliru;</li>
          <li>informasi yang benar beserta sumbernya;</li>
          <li>nama dan kontak yang dapat dihubungi.</li>
        </ul>
        <p>
          Koreksi dan hak jawab yang dimuat ditautkan ke berita asal dan mencantumkan waktu pemuatannya.
        </p>

        <h2>Pencabutan berita</h2>
        <p>
          Berita yang sudah terbit tidak dicabut karena tekanan dari luar redaksi. Pencabutan hanya dilakukan untuk
          alasan yang diatur Dewan Pers, seperti masalah SARA, kesusilaan, masa depan anak, atau pengalaman traumatik
          korban. Alasan pencabutan diumumkan kepada pembaca.
        </p>

        <h2>Iklan dan konten berbayar</h2>
        <p>Iklan atau konten berbayar, bila ada, diberi label yang jelas dan dipisahkan dari berita.</p>

        <h2 id="pemanfaatan">Memakai ulang isi situs</h2>
        <p>
          Anda boleh mengutip sebagian tulisan dengan menyebut guskikin.id dan nama penulisnya, serta menautkan halaman
          asal. Untuk memuat ulang tulisan secara utuh, atau memakai foto, audio, dan video, mintalah izin redaksi
          terlebih dahulu. Kutipan tidak boleh mengubah makna atau melepaskan dawuh dari konteksnya.
        </p>

        <h2>Penanggung jawab</h2>
        <p>
          Penanggung jawab situs ini adalah {siteContact.responsiblePerson} Redaksi dapat dihubungi melalui halaman{' '}
          <Link href="/kontak">Kontak</Link>. Sengketa pemberitaan yang tidak selesai di tingkat redaksi dapat dibawa
          ke Dewan Pers.
        </p>
      </StaticProse>
    </StaticPage>
  )
}
