import { useEffect, useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'

export function ProfilePage() {
  const { user, loadMe, updateProfile, changePassword, uploadAvatar } = useAuth()
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwdLoading, setPwdLoading] = useState(false)
  const [pwdErr, setPwdErr] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const me = await loadMe()
        if (!alive) return
        setName(me.name || '')
        setEmail(me.email || '')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [loadMe])

  async function onSaveProfile(e) {
    e.preventDefault()
    setErr('')
    setSaving(true)
    try {
      await updateProfile({ name, email })
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  async function onChangePassword(e) {
    e.preventDefault()
    setPwdErr('')
    setPwdLoading(true)
    try {
      await changePassword({ currentPassword, newPassword, confirmPassword })
    } catch (e2) {
      setPwdErr(e2.response?.data?.message || 'Password change failed')
    } finally {
      setPwdLoading(false)
    }
  }

  async function onAvatar(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadAvatar(file)
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Avatar upload failed')
    }
  }

  if (loading) return <main className="page"><div className="card">Loading…</div></main>

  return (
    <main className="page">
      <div className="grid-2">
        <section className="card">
          <h2 className="h2">Profile</h2>
          <div className="profile-row">
            <div className="avatar">
              {user?.avatar ? (
                <img src={(import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000') + user.avatar} alt="avatar" />
              ) : (
                <span>{(user?.name || 'U')[0]?.toUpperCase()}</span>
              )}
            </div>
            <div>
              <div className="muted">{user?.role?.toUpperCase()}</div>
              <div className="muted">{user?.isVerified ? 'Email verified' : 'Email not verified'}</div>
              <label className="btn btn-ghost" style={{ display: 'inline-block', marginTop: 10 }}>
                Upload avatar
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onAvatar} hidden />
              </label>
            </div>
          </div>

          <form className="form" onSubmit={onSaveProfile}>
            <label className="field">
              <span>Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="field">
              <span>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
              <small className="help">Changing email will require re-verification.</small>
            </label>
            {err && <div className="alert alert-error">{err}</div>}
            <button className="btn full" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 className="h2">Change password</h2>
          <form className="form" onSubmit={onChangePassword}>
            <label className="field">
              <span>Current password</span>
              <input value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} type="password" />
            </label>
            <label className="field">
              <span>New password</span>
              <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" />
            </label>
            <label className="field">
              <span>Confirm</span>
              <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" />
            </label>
            {pwdErr && <div className="alert alert-error">{pwdErr}</div>}
            <button className="btn full" type="submit" disabled={pwdLoading}>
              {pwdLoading ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}

