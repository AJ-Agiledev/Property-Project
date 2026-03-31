'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface ProfileFormProps {
  userId: string
  initialName: string
  email: string
}

export function ProfileForm({ userId, initialName, email }: ProfileFormProps) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [nameError, setNameError] = useState('')
  const [nameSaving, setNameSaving] = useState(false)
  const [nameSuccess, setNameSuccess] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  async function handleNameSave(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setNameError('Name is required.'); return }
    setNameSaving(true)
    setNameError('')
    setNameSuccess(false)

    const supabase = createClient()
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: userId, full_name: name.trim() })

    if (error) {
      setNameError(error.message)
    } else {
      setNameSuccess(true)
      router.refresh()
      setTimeout(() => setNameSuccess(false), 3000)
    }
    setNameSaving(false)
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess(false)

    if (!newPassword) { setPasswordError('New password is required.'); return }
    if (newPassword.length < 8) { setPasswordError('Password must be at least 8 characters.'); return }
    if (newPassword !== confirmPassword) { setPasswordError('Passwords do not match.'); return }

    setPasswordSaving(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })

    if (error) {
      setPasswordError(error.message)
    } else {
      setPasswordSuccess(true)
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => setPasswordSuccess(false), 3000)
    }
    setPasswordSaving(false)
  }

  return (
    <>
      {/* Edit name */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Personal Information</h2>
        <form onSubmit={handleNameSave} className="space-y-4">
          <Input
            label="Full Name"
            value={name}
            onChange={e => { setName(e.target.value); setNameError('') }}
            placeholder="Your name"
            error={nameError}
          />
          <Input label="Email" value={email} disabled />
          {nameSuccess && (
            <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              Name updated successfully.
            </p>
          )}
          <Button type="submit" loading={nameSaving}>Save Changes</Button>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Change Password</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={e => { setNewPassword(e.target.value); setPasswordError('') }}
            placeholder="At least 8 characters"
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={e => { setConfirmPassword(e.target.value); setPasswordError('') }}
            placeholder="Repeat your new password"
          />
          {passwordError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {passwordError}
            </p>
          )}
          {passwordSuccess && (
            <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              Password updated successfully.
            </p>
          )}
          <Button type="submit" loading={passwordSaving}>Update Password</Button>
        </form>
      </div>
    </>
  )
}
