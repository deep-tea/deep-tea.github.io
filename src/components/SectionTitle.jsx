export default function SectionTitle({ children, accent = false, as: Tag = 'h2' }) {
  return (
    <div className="section-title">
      <Tag className={`display ${accent ? 'accent' : ''}`}>{children}</Tag>
      <span className="section-title__rule" />
    </div>
  )
}
