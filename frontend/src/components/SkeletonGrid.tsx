/** Placeholder cards shown while products load. */
export default function SkeletonGrid({ count }: { count: number }) {
  return (
    <ul className="grid">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="skeleton" />
      ))}
    </ul>
  )
}
