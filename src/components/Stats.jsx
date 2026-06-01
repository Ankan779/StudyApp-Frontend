const stats = [
  { value: '12,000+', label: 'ACTIVE SCHOLARS' },
  { value: '450+',    label: 'STUDY ROOMS' },
  { value: '98%',     label: 'FOCUS RETENTION' },
]

export default function Stats() {
  return (
    <section className="bg-gray-50 border-y border-gray-100 py-10 px-12">
      <div className="max-w-5xl mx-auto flex items-center">
        {stats.map((s, i) => (
          <div
            key={i}
            className={`flex-1 flex flex-col items-center gap-1 ${
              i !== stats.length - 1 ? 'border-r border-gray-200' : ''
            }`}
          >
            <span className="text-3xl font-extrabold text-[#2a9d8f] tracking-tight">{s.value}</span>
            <span className="text-[0.68rem] font-semibold text-gray-400 tracking-widest uppercase">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
