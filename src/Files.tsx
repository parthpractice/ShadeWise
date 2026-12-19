import { useEffect, useState } from 'react'
import { ArrowUpRight, Download, FileJson, FolderOpen, Save, Trash2 } from 'lucide-react'
import { serializeProject, parseProject, type Project } from './model/project.ts'

export function download(name: string, text: string, type: string) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([text], { type }))
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}
type Revision = { id: number; stamp: string; title: string; content: string }
async function library<T>(
  mode: IDBTransactionMode,
  action: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await new Promise<IDBDatabase>((ok, fail) => {
    const open = indexedDB.open('shadewise-studio', 1)
    open.onupgradeneeded = () =>
      open.result.createObjectStore('revisions', { keyPath: 'id', autoIncrement: true })
    open.onerror = () => fail(Error())
    open.onsuccess = () => ok(open.result)
  })
  try {
    return await new Promise<T>((ok, fail) => {
      const tx = db.transaction('revisions', mode),
        request = action(tx.objectStore('revisions'))
      tx.oncomplete = () => ok(request.result)
      tx.onabort = () => fail(Error())
      tx.onerror = () => fail(Error())
    })
  } finally {
    db.close()
  }
}
export function Files({
  project: p,
  load,
  afterSave,
}: {
  project: Project
  load: (p: Project) => void
  afterSave: () => void
}) {
  const [rows, set] = useState<Revision[]>([]),
    [error, fail] = useState(''),
    [notice, say] = useState('')
  const [deleting, remove] = useState<number>()
  async function refresh() {
    try {
      set((await library<Revision[]>('readonly', (s) => s.getAll())).reverse())
    } catch {
      fail('Browser storage is unavailable. Download a portable project file instead.')
    }
  }
  useEffect(() => {
    void refresh()
  }, [])
  async function save() {
    try {
      await library('readwrite', (s) =>
        s.add({ stamp: new Date().toISOString(), title: p.title, content: serializeProject(p) }),
      )
      await refresh()
      say('Saved on this device.')
      afterSave()
    } catch {
      fail('Could not save to browser storage. Download the project file instead.')
    }
  }
  async function open(text: string) {
    try {
      const p = parseProject(text)
      if (p.surface) {
        const img = new Image()
        img.src = p.surface.image
        await img.decode()
        if (img.naturalWidth > 3000 || img.naturalHeight > 3000) throw Error()
      }
      load(p)
    } catch {
      fail('Invalid project. Choose a ShadeWise v2 JSON file under 12 MB.')
    }
  }
  return (
    <div className="files">
      <p>
        Save a revision in this browser, or transfer a project file between devices. Files can
        include coordinates, street maps, building geometry and local photos. Satellite imagery is
        view-only. Reopen the address menu to reload imagery. Opening replaces the workspace.
      </p>
      <button className="primary wide" onClick={save}>
        <Save />
        Save local revision
      </button>
      <div className="duo">
        <button
          className="secondary"
          onClick={() => {
            download('ShadeWise-project.json', serializeProject(p), 'application/json')
            say('Project download requested.')
          }}
        >
          <Download />
          Download JSON
        </button>
        <label className="secondary upload">
          <FolderOpen />
          Open JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              if (file.size > 12000000) {
                fail('The maximum project size is 12 MB.')
                return
              }
              try {
                open(await file.text())
              } catch {
                fail('Could not read the file.')
              }
            }}
          />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <p role="status">{notice}</p>
      <h3>Saved revisions</h3>
      {!rows.length && <p>No revisions in this browser yet.</p>}
      {rows.map((row) => (
        <div key={row.id} className="revision">
          <button onClick={() => open(row.content)}>
            <FileJson />
            <span>
              {row.title}
              <small>{new Date(row.stamp).toLocaleString()}</small>
            </span>
            <ArrowUpRight />
          </button>
          {deleting === row.id ? (
            <>
              <button onClick={() => remove(undefined)}>Keep</button>
              <button
                className="danger"
                onClick={async () => {
                  try {
                    await library('readwrite', (s) => s.delete(row.id))
                    await refresh()
                    remove(undefined)
                  } catch {
                    fail('Could not remove this revision.')
                  }
                }}
              >
                Delete
              </button>
            </>
          ) : (
            <button aria-label={'Delete revision ' + row.id} onClick={() => remove(row.id)}>
              <Trash2 />
            </button>
          )}
        </div>
      ))}
      <small>
        Browser storage is local to this origin and may be cleared. Keep a JSON copy for handover.
        Shared computers are not private.
      </small>
    </div>
  )
}
