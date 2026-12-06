import { Shape } from './Shapes.jsx'

export default function SectionTitle({ children, accent = false, as: Tag = 'h2', shape, shapeColor = 'var(--terracotta)' }) {
  return (
    <div className="section-title">
      {shape && <Shape type={shape} color={shapeColor} className="section-title__shape" />}
      <Tag className={`display ${accent ? 'accent' : ''}`}>{children}</Tag>
      <span className="section-title__rule" />
    </div>
  )
}
