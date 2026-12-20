import { useEffect, useRef, useState } from 'react'
import './App.css'

const THEME_STORAGE_KEY = 'profile-theme'
const PHOTO_STORAGE_KEY = 'profile-photo'

const SKILLS = ['React', 'TypeScript', 'Node.js']

function App() {
  const [theme, setTheme] = useState('light')
  const [photo, setPhoto] = useState('')
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const nextTheme = savedTheme || (prefersDark ? 'dark' : 'light')
    setTheme(nextTheme)

    const savedPhoto = localStorage.getItem(PHOTO_STORAGE_KEY)
    if (savedPhoto) {
      setPhoto(savedPhoto)
    }
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  const handleThemeToggle = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }

  const handlePhotoSelection = (event) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const photoDataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!photoDataUrl) {
        return
      }

      setPhoto(photoDataUrl)
      localStorage.setItem(PHOTO_STORAGE_KEY, photoDataUrl)
    }
    reader.readAsDataURL(selectedFile)
  }

  const handlePhotoDelete = () => {
    setPhoto('')
    localStorage.removeItem(PHOTO_STORAGE_KEY)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setIsCameraOpen(false)
  }

  const handleOpenCamera = async () => {
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera is not supported on this browser.')
      return
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })

      streamRef.current = mediaStream
      setIsCameraOpen(true)

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
          void videoRef.current.play()
        }
      })
    } catch (error) {
      setCameraError('Could not access camera. Please allow permission and try again.')
    }
  }

  const handleTakePhoto = () => {
    if (!videoRef.current) {
      return
    }

    const video = videoRef.current
    const width = video.videoWidth
    const height = video.videoHeight
    if (!width || !height) {
      setCameraError('Camera is still initializing. Try again in a moment.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) {
      setCameraError('Unable to capture the photo right now.')
      return
    }

    context.drawImage(video, 0, 0, width, height)
    const capturedPhoto = canvas.toDataURL('image/jpeg', 0.9)
    setPhoto(capturedPhoto)
    localStorage.setItem(PHOTO_STORAGE_KEY, capturedPhoto)
    closeCamera()
  }

  return (
    <main className="app-shell">
      <article className="profile-card" aria-label="Personal profile card">
        <header className="card-top">
          <p className="brand-text">Personal Profile</p>
          <button type="button" className="theme-toggle" onClick={handleThemeToggle}>
            {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
          </button>
        </header>

        <section className="profile-hero">
          <div className="avatar-wrap">
            {photo ? (
              <img src={photo} alt="Ritik Kumar profile" className="profile-photo" />
            ) : (
              <div className="profile-placeholder" aria-label="No profile image selected yet">
                Add Photo
              </div>
            )}
          </div>

          <div className="identity">
            <h1>Ritik Kumar</h1>
            <p className="role">Full-Stack Software Engineer</p>
          </div>
        </section>

        <section className="details-grid">
          <div>
            <h2>Technical Skills</h2>
            <ul className="skill-list">
              {SKILLS.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Profile Photo</h2>
            <p className="feature-text">
              Upload from your device or camera. The image is saved in local storage and restored automatically.
            </p>
            <div className="action-row">
              <input
                ref={fileInputRef}
                id="profile-photo-input"
                type="file"
                accept="image/*"
                onChange={handlePhotoSelection}
              />
              <label htmlFor="profile-photo-input" className="action-btn primary-btn">
                {photo ? 'Replace Photo' : 'Upload Photo'}
              </label>
              <button type="button" className="action-btn secondary-btn" onClick={handleOpenCamera}>
                Capture Photo
              </button>
              <button
                type="button"
                className="action-btn ghost-btn"
                onClick={handlePhotoDelete}
                disabled={!photo}
              >
                Delete Photo
              </button>
            </div>
            {cameraError ? <p className="camera-error">{cameraError}</p> : null}
            {isCameraOpen ? (
              <div className="camera-capture-wrap">
                <video ref={videoRef} className="camera-feed" autoPlay playsInline muted />
                <div className="camera-actions">
                  <button type="button" className="action-btn secondary-btn" onClick={handleTakePhoto}>
                    Take Snapshot
                  </button>
                  <button type="button" className="action-btn ghost-btn" onClick={closeCamera}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </article>
    </main>
  )
}

export default App
