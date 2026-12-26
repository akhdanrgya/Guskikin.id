'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

export type SubscribeState = { email?: string; message: string; status: 'error' | 'idle' | 'success' }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_EMAIL_LENGTH = 254
const SOURCES = ['artikel', 'beranda']

// Same answer for new and known addresses, so the form does not reveal who has subscribed.
const success: SubscribeState = {
  message: 'Terima kasih, alamat Anda sudah kami catat. Buletin akan dikirim ke sana saat mulai terbit.',
  status: 'success',
}

export async function subscribe(_: SubscribeState, formData: FormData): Promise<SubscribeState> {
  // People never see this field. Scripts that fill in every input get the same answer and no record.
  if (formData.get('website')) return success

  const value = formData.get('email')
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return { email: email.slice(0, MAX_EMAIL_LENGTH), message: 'Alamat email belum benar. Contoh: nama@email.com', status: 'error' }
  }

  const source = formData.get('source')
  try {
    const payload = await getPayload({ config })
    const isKnown = async () =>
      (await payload.count({ collection: 'subscribers', where: { email: { equals: email } } })).totalDocs > 0
    if (await isKnown()) return success

    try {
      await payload.create({
        collection: 'subscribers',
        data: {
          consentedAt: new Date().toISOString(),
          email,
          source: SOURCES.find((name) => name === source),
        },
      })
    } catch (error) {
      // A double click can register the same address twice at once; the second attempt is not an error.
      if (!(await isKnown())) throw error
    }
    return success
  } catch (error) {
    console.error('Unable to save newsletter subscriber', error)
    return { email, message: 'Pendaftaran belum dapat disimpan. Silakan coba lagi beberapa saat lagi.', status: 'error' }
  }
}
