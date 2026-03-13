const DB_NAME = 'jcln_cloud_storage'
const STORE_NAME = 'files'

const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

/**
 * Simulates a cloud storage upload by storing the file in IndexedDB
 * and returning a persistent stable URL reference.
 */
export const uploadFileToCloud = async (
  file: File | Blob,
  customName?: string,
): Promise<string> => {
  const db = await getDB()
  const safeName = customName ? customName.replace(/\s+/g, '_').toLowerCase() : 'upload'
  const fileId = `file_${Date.now()}_${safeName}`
  const url = `cloud-storage://${fileId}`

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(file, fileId)
    tx.oncomplete = () => resolve(url)
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * Retrieves a file from the simulated cloud storage.
 */
export const getFileFromCloud = async (url: string): Promise<Blob | null> => {
  if (!url.startsWith('cloud-storage://')) return null

  // Clean URL from any query params or hashes used for cache busting
  const cleanUrl = url.split('?')[0].split('#')[0]
  const id = cleanUrl.replace('cloud-storage://', '')

  const db = await getDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(id)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(tx.error)
  })
}
