const features = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    title: 'Smart Study Rooms',
    description: 'Real-time presence and persistent chat for seamless group work. See who is in the flow and jump in for quick sync-ups without the noise of social media.',
    tags: ['Live Presence', 'Voice Sync', 'History Tracking'],
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
      </svg>
    ),
    title: 'Collaborative Kanban',
    description: 'Delegate tasks, track progress, and conquer complex topics together. Integrated directly into your study session.',
    tags: [],
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      </svg>
    ),
    title: 'Resource Hub',
    description: 'Centralized storage for PDF notes, shared links, and collaborative markdown summaries. Your knowledge library, organized.',
    tags: [],
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2a9d8f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
    title: 'Active Recall Quizzes',
    description: 'Gamified group quizzes to test knowledge and boost retention. Battle-tested techniques turned into an engaging social experience.',
    tags: [],
    preview: true,
  },
]

function QuizPreview() {
  return (
    <div className="flex-shrink-0 w-28">
      <div className="bg-gray-100 rounded-lg p-2.5 flex flex-col gap-1.5">
        <div className="h-2 bg-gray-300 rounded w-full" />
        <div className="h-2 bg-gray-300 rounded w-3/4" />
        <div className="flex flex-col gap-1 mt-1">
          <div className="h-5 bg-[#e8f4f2] rounded border border-[#c8e6e2]" />
          <div className="h-5 bg-[#e8f4f2] rounded border border-[#c8e6e2]" />
        </div>
      </div>
    </div>
  )
}

export default function Features() {
  return (
    <section className="max-w-5xl mx-auto px-12 py-20">
      <div className="text-center mb-12">
        <h2 className="text-2xl font-bold text-[#1a1a2e] mb-3">The Pillars of Academic Excellence</h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
          Everything you need to transform a group chat into a high-performance research collective.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {features.map((f, i) => (
          <div
            key={i}
            className="border border-gray-200 rounded-xl p-7 bg-white hover:shadow-md transition-shadow flex gap-4 items-start"
          >
            <div className="flex-1">
              <div className="w-10 h-10 bg-[#f0faf9] rounded-lg flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-base font-bold text-[#1a1a2e] mb-2">{f.title}</h3>
              <p className="text-[0.82rem] text-gray-500 leading-relaxed mb-3">{f.description}</p>
              {f.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {f.tags.map(t => (
                    <span
                      key={t}
                      className="text-[0.7rem] font-medium text-[#2a9d8f] bg-[#f0faf9] border border-[#c8e6e2] px-2.5 py-0.5 rounded-full"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {f.preview && <QuizPreview />}
          </div>
        ))}
      </div>
    </section>
  )
}
