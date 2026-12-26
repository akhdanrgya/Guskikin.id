import type { CollectionConfig } from 'payload'

import { contentAccess } from '@/access/roles'

const dateTimePicker = {
  displayFormat: 'd MMM yyyy, HH:mm',
  pickerAppearance: 'dayAndTime',
  timeFormat: 'HH:mm',
  timeIntervals: 15,
} as const

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    defaultColumns: ['title', 'startDate', 'endDate', 'status'],
    useAsTitle: 'title',
  },
  access: contentAccess,
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'eventType',
      type: 'select',
      options: [
        { label: 'Halaqah & Akademik', value: 'halaqah' },
        { label: 'Pengajian Rutin', value: 'pengajian-rutin' },
        { label: 'Tabligh Akbar', value: 'tabligh-akbar' },
        { label: 'Silaturahmi Pesantren', value: 'silaturahmi' },
        { label: 'Agenda Lainnya', value: 'lainnya' },
      ],
      defaultValue: 'lainnya',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'startDate',
      type: 'date',
      required: true,
      admin: {
        date: dateTimePicker,
        description: 'Tanggal dan jam mulai. Untuk jadwal berulang, isi pertemuan pertamanya.',
      },
    },
    {
      name: 'endDate',
      type: 'date',
      admin: {
        date: dateTimePicker,
        description:
          'Agenda otomatis “Selesai” setelah waktu ini. Jika kosong, agenda selesai pada akhir hari pelaksanaan.',
      },
      validate: (value, { siblingData }) => {
        const { startDate } = siblingData as { startDate?: Date | string | null }
        if (value && startDate && new Date(value) < new Date(startDate)) {
          return 'Waktu selesai tidak boleh sebelum waktu mulai.'
        }
        return true
      },
    },
    {
      name: 'scheduleLabel',
      type: 'text',
      admin: {
        description:
          'Khusus jadwal berulang, misalnya “Setiap Ahad Pagi”. Agenda berlabel ini tetap tampil sampai waktu selesai yang diisi atau status diubah ke “Selesai”.',
      },
    },
    {
      name: 'venue',
      type: 'text',
    },
    {
      name: 'address',
      type: 'textarea',
    },
    {
      name: 'city',
      type: 'text',
    },
    {
      name: 'organizer',
      type: 'text',
    },
    {
      name: 'audience',
      type: 'text',
      admin: {
        description: 'Contoh: Terbuka untuk umum, santri dan alumni, atau undangan.',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Otomatis (ikut tanggal)', value: 'upcoming' },
        { label: 'Hari Ini', value: 'today' },
        { label: 'Live', value: 'live' },
        { label: 'Selesai', value: 'completed' },
      ],
      defaultValue: 'upcoming',
      // "today" is derived from the dates; the value only stays in the database enum.
      filterOptions: ({ options }) =>
        options.filter((option) => (typeof option === 'string' ? option : option.value) !== 'today'),
      admin: {
        description:
          'Biarkan “Otomatis”. Pilih “Live” saat siaran berlangsung, atau “Selesai” untuk menutup agenda lebih awal.',
        position: 'sidebar',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'livestreamUrl',
      type: 'text',
    },
    {
      name: 'youtubeVideoId',
      type: 'text',
    },
    {
      name: 'mapUrl',
      type: 'text',
    },
    {
      name: 'registrationUrl',
      type: 'text',
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'name', type: 'text' },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
      ],
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
