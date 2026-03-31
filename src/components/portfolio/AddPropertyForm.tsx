'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function AddPropertyForm({ userId }: { userId: string }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    address: '',
    property_type: 'house' as const,
    bedrooms: '',
    bathrooms: '',
    car_spaces: '',
    land_size: '',
    floor_area: '',
    purchase_price: '',
    purchase_date: '',
    notes: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<typeof form>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  function set(field: keyof typeof form, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: undefined }))
  }

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  function validate() {
    const errs: Partial<typeof form> = {}
    if (!form.address.trim()) errs.address = 'Address is required.'
    if (!form.property_type) errs.property_type = 'Property type is required.' as never
    return errs
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSubmitting(true)
    setServerError('')
    const supabase = createClient()

    let image_url: string | null = null

    if (imageFile) {
      const ext = imageFile.name.split('.').pop()
      const path = `${userId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('property-images')
        .upload(path, imageFile, { upsert: true })

      if (uploadError) {
        setServerError(`Image upload failed: ${uploadError.message}`)
        setSubmitting(false)
        return
      }
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(path)
      image_url = urlData.publicUrl
    }

    const { error } = await supabase.from('properties').insert([{
      user_id: userId,
      address: form.address.trim(),
      property_type: form.property_type,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
      car_spaces: form.car_spaces ? Number(form.car_spaces) : null,
      land_size: form.land_size ? Number(form.land_size) : null,
      floor_area: form.floor_area ? Number(form.floor_area) : null,
      purchase_price: form.purchase_price ? Number(form.purchase_price) : null,
      purchase_date: form.purchase_date || null,
      notes: form.notes.trim() || null,
      image_url,
    }])

    if (error) {
      setServerError(error.message)
      setSubmitting(false)
      return
    }

    router.push('/dashboard/portfolio')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Address *"
        value={form.address}
        onChange={e => set('address', e.target.value)}
        placeholder="123 Collins St, Melbourne VIC 3000"
        error={errors.address}
      />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Property Type *</label>
        <select
          value={form.property_type}
          onChange={e => set('property_type', e.target.value)}
          className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        >
          <option value="house">House</option>
          <option value="apartment">Apartment</option>
          <option value="townhouse">Townhouse</option>
          <option value="land">Land</option>
          <option value="commercial">Commercial</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input label="Bedrooms" type="number" min={0} value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} placeholder="0" />
        <Input label="Bathrooms" type="number" min={0} value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} placeholder="0" />
        <Input label="Car Spaces" type="number" min={0} value={form.car_spaces} onChange={e => set('car_spaces', e.target.value)} placeholder="0" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Land Size (m²)" type="number" min={0} value={form.land_size} onChange={e => set('land_size', e.target.value)} placeholder="0" />
        <Input label="Floor Area (m²)" type="number" min={0} value={form.floor_area} onChange={e => set('floor_area', e.target.value)} placeholder="0" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Purchase Price ($)" type="number" min={0} value={form.purchase_price} onChange={e => set('purchase_price', e.target.value)} placeholder="0" />
        <Input label="Purchase Date" type="date" value={form.purchase_date} onChange={e => set('purchase_date', e.target.value)} />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Notes</label>
        <textarea
          value={form.notes}
          onChange={e => set('notes', e.target.value)}
          rows={3}
          placeholder="Any additional notes..."
          className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Property Image</label>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
        {preview ? (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-gray-200">
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => { setPreview(null); setImageFile(null); if (fileRef.current) fileRef.current.value = '' }}
              className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white hover:bg-black/70"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex flex-col items-center justify-center w-full aspect-video rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-brand hover:text-brand transition-colors"
          >
            <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm">Click to upload image</span>
          </button>
        )}
      </div>

      {serverError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{serverError}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={submitting} size="lg">Add Property</Button>
        <Button type="button" variant="secondary" size="lg" onClick={() => router.push('/dashboard/portfolio')}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
