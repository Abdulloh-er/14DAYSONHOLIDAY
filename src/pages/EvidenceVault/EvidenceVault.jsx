import { useEffect, useRef, useState } from 'react'
import { db } from '../../database/db'
import { repositories } from '../../database/repositories'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, EmptyState, Field } from '../../components/ui/Common'
import { z } from 'zod'

export default function EvidenceVault() {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Build')
  const [externalUrl, setExternalUrl] = useState('')
  const [description, setDescription] = useState('')
  const fileRef = useRef()

  async function load() { setItems(await repositories.evidence.list()) }
  useEffect(() => { load() }, [])

  async function save(event) {
    event.preventDefault()
    const parsed = z.object({
      title: z.string().trim().min(1),
      externalUrl: z.union([z.string().url(), z.literal('')]),
      description: z.string().max(5000),
    }).safeParse({
      title,
      externalUrl: externalUrl.trim(),
      description: description.trim(),
    })
    if (!parsed.success) return
    const file = fileRef.current?.files?.[0]
    let fileId = null
    if (file) {
      fileId = crypto.randomUUID()
      await db.evidenceFiles.put({ id: fileId, name: file.name, type: file.type, blob: file, createdAt: new Date().toISOString() })
    }
    await repositories.evidence.put({
      id: crypto.randomUUID(), challengeId: CHALLENGE.id, title: parsed.data.title, type: file ? 'File' : 'Link',
      category, date: new Date().toISOString().slice(0, 10), description: parsed.data.description,
      fileId, externalUrl: parsed.data.externalUrl, createdAt: new Date().toISOString(),
    })
    setTitle(''); setExternalUrl(''); setDescription('')
    if (fileRef.current) fileRef.current.value = ''
    await load()
  }

  async function deleteEvidence(item) {
    await repositories.evidence.delete(item.id)
    if (item.fileId) await db.evidenceFiles.delete(item.fileId)
    await load()
  }

  async function openFile(item) {
    if (!item.fileId) return
    const file = await db.evidenceFiles.get(item.fileId)
    if (!file) return
    const url = URL.createObjectURL(file.blob)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Evidence Vault" title="Keep the proof." description="Attach real files or reference external work. Never fabricate evidence." />
      <div className="content-grid">
        <section className="surface-panel">
          <p className="eyebrow">NEW EVIDENCE</p>
          <form className="form-stack" onSubmit={save}>
            <Field label="Evidence title"><input value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
            <Field label="Category"><select value={category} onChange={(event) => setCategory(event.target.value)}>{['Build','Speaking','Discipline','Move'].map((item) => <option key={item}>{item}</option>)}</select></Field>
            <Field label="External URL"><input type="url" value={externalUrl} onChange={(event) => setExternalUrl(event.target.value)} placeholder="https://github.com/..." /></Field>
            <Field label="File"><input ref={fileRef} type="file" /></Field>
            <Field label="Description"><textarea rows="4" value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
            <button className="primary-button" type="submit">Add evidence</button>
          </form>
        </section>
        <section className="history-panel">
          <div className="section-heading"><div><p className="eyebrow">ARCHIVE</p><h2>{items.length} item{items.length === 1 ? '' : 's'}</h2></div></div>
          {items.length ? items.map((item) => (
            <div className="evidence-row" key={item.id}>
              <div><strong>{item.title}</strong><small>{item.category} · {item.date}{item.description ? ` · ${item.description}` : ''}</small></div>
              <div className="row-actions">
                {item.fileId && <button onClick={() => openFile(item)}>Preview</button>}
                {item.externalUrl && <a href={item.externalUrl} target="_blank" rel="noreferrer">Open</a>}
                <button className="danger-text" onClick={() => deleteEvidence(item)}>Delete</button>
              </div>
            </div>
          )) : <EmptyState title="No evidence" text="Record work only after it exists." />}
        </section>
      </div>
    </div>
  )
}
