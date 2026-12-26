export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action}
    </header>
  )
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="empty-state">
      <p className="eyebrow">NO RECORDS YET</p>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}
