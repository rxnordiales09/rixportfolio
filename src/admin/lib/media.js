import { MAX_UPLOAD_MB, MEDIA_BUCKET, SUPABASE_KEY, SUPABASE_URL } from '../../lib/config'
import { run, supabase } from './supabase'

// Allowed formats, keyed by extension (more reliable than File.type on Windows).
const FORMATS = {
  png: ['image', 'image/png'],
  jpg: ['image', 'image/jpeg'],
  jpeg: ['image', 'image/jpeg'],
  webp: ['image', 'image/webp'],
  mp4: ['video', 'video/mp4'],
  webm: ['video', 'video/webm'],
  mov: ['video', 'video/quicktime'],
}

export const ACCEPT = {
  image: '.png,.jpg,.jpeg,.webp',
  video: '.mp4,.webm,.mov',
  any: '.png,.jpg,.jpeg,.webp,.mp4,.webm,.mov',
}

export const FORMAT_HINT = {
  image: 'PNG, JPG or WEBP',
  video: `MP4, WEBM or MOV · up to ${MAX_UPLOAD_MB} MB`,
  any: `Images: PNG, JPG, WEBP · Videos: MP4, WEBM, MOV (up to ${MAX_UPLOAD_MB} MB)`,
}

// Places that can point at a media file. Kept in sync on replace/delete.
const REFERENCES = [
  ['projects', 'thumbnail_path', 'thumbnail_url', 'project thumbnail'],
  ['projects', 'video_path', 'video_url', 'project video'],
  ['testimonials', 'avatar_path', 'avatar_url', 'testimonial photo'],
  ['profiles', 'photo_path', 'photo_url', 'profile photo'],
]

export function describeFile(file) {
  const ext = file.name.split('.').pop().toLowerCase()
  const [kind, mime] = FORMATS[ext] ?? []
  return { kind, mime }
}

// Returns an error message, or null when the file is OK.
export function validateFile(file, expectedKind = 'any') {
  const { kind } = describeFile(file)
  if (!kind) return `"${file.name}" isn't a supported format. Use ${FORMAT_HINT.any}.`
  if (expectedKind !== 'any' && kind !== expectedKind) return `Please choose ${expectedKind === 'image' ? 'an image' : 'a video'} file (${FORMAT_HINT[expectedKind]}).`
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `"${file.name}" is larger than ${MAX_UPLOAD_MB} MB. Compress it or upload the video to YouTube/Vimeo and paste the link.`
  return null
}

function storagePath(file, kind) {
  const base = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'file'
  const ext = file.name.split('.').pop().toLowerCase()
  const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
  return `${kind}s/${stamp}-${base}.${ext}`
}

// Uploads straight to Supabase Storage with XHR so we get real progress events.
// The request carries the signed-in admin's token; storage policies on the
// server reject it for anyone who isn't in public.admins.
async function putObject(file, path, mime, onProgress) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Your session expired. Please sign in again.')

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${MEDIA_BUCKET}/${path}`)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('apikey', SUPABASE_KEY)
    xhr.setRequestHeader('Content-Type', mime)
    xhr.setRequestHeader('cache-control', 'max-age=31536000')
    xhr.setRequestHeader('x-upsert', 'false')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      let msg = ''
      try {
        msg = JSON.parse(xhr.responseText).message || ''
      } catch {
        /* not JSON */
      }
      if (xhr.status === 413 || /too large|exceeded the maximum/i.test(msg)) {
        reject(new Error('This file is larger than your Supabase storage upload limit.'))
      } else if (xhr.status === 401 || xhr.status === 403 || /row-level security|unauthorized/i.test(msg)) {
        reject(new Error("Upload refused — you're not signed in as the admin."))
      } else {
        reject(new Error(msg || `Upload failed (${xhr.status}).`))
      }
    }
    xhr.onerror = () => reject(new Error('Network error during upload — check your connection and try again.'))
    xhr.send(file)
  })
}

const publicUrl = (path) => supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl

// Upload a file and record it in the media library. Returns the media row.
export async function uploadMedia(file, { kind = 'any', onProgress } = {}) {
  const problem = validateFile(file, kind)
  if (problem) throw new Error(problem)
  const { kind: fileKind, mime } = describeFile(file)
  const path = storagePath(file, fileKind)

  await putObject(file, path, mime, onProgress)
  try {
    return await run(
      supabase
        .from('media')
        .insert({ url: publicUrl(path), name: file.name, file_type: fileKind, mime_type: mime, size: file.size, storage_path: path })
        .select()
        .single(),
    )
  } catch (err) {
    await supabase.storage.from(MEDIA_BUCKET).remove([path])
    throw err
  }
}

async function updateReferences(oldPath, newPath, newUrl) {
  for (const [table, pathCol, urlCol] of REFERENCES) {
    await run(supabase.from(table).update({ [pathCol]: newPath, [urlCol]: newUrl }).eq(pathCol, oldPath))
  }
}

// Where a file is used, e.g. ['project thumbnail', 'profile photo'].
export async function findUsage(path) {
  const found = []
  for (const [table, pathCol, , label] of REFERENCES) {
    const { count } = await supabase.from(table).select('*', { count: 'exact', head: true }).eq(pathCol, path)
    for (let i = 0; i < (count ?? 0); i++) found.push(label)
  }
  return found
}

// Swap a library file for a new one. Everything that used the old file
// (projects, testimonials, profile photo) switches to the new one.
export async function replaceMedia(item, file, { onProgress } = {}) {
  const problem = validateFile(file, item.file_type)
  if (problem) throw new Error(problem)
  const { mime } = describeFile(file)
  const path = storagePath(file, item.file_type)
  const url = publicUrl(path)

  await putObject(file, path, mime, onProgress)
  const updated = await run(
    supabase
      .from('media')
      .update({ url, name: file.name, mime_type: mime, size: file.size, storage_path: path })
      .eq('id', item.id)
      .select()
      .single(),
  )
  await updateReferences(item.storage_path, path, url)
  await supabase.storage.from(MEDIA_BUCKET).remove([item.storage_path])
  return updated
}

// Delete a file from storage and the library, and unlink it wherever it was used.
export async function deleteMedia(item) {
  await updateReferences(item.storage_path, null, '')
  await run(supabase.from('media').delete().eq('id', item.id).select(), { expectRows: true })
  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([item.storage_path])
  if (error) throw new Error(error.message)
}
