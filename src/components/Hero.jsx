import { useNavigate } from 'react-router-dom'

export default function Hero() {
  const navigate = useNavigate()

  return (
    <section className="max-w-5xl mx-auto px-12 py-20 flex items-center justify-between gap-10">
      {/* Left */}
      <div className="flex-1 max-w-md">
        <h1 className="text-4xl font-extrabold leading-tight text-[#1a1a2e] mb-5">
          Master Your Craft<br />
          Through Focused<br />
          <span className="text-[#2a9d8f]">Collaboration</span>
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed mb-8 max-w-sm">
          The sanctuary for students and researchers. Study rooms,
          collaborative task boards, and group quizzes designed for deep work.
        </p>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => navigate('/login')}
            className="bg-[#1a1a2e] text-white text-sm font-semibold px-5 py-2.5 rounded-md hover:bg-[#2d2d4e] transition-colors"
          >
            Get Started for Free
          </button>
          <button
            onClick={() => navigate('/login')}
            className="bg-white text-[#1a1a2e] text-sm font-medium px-5 py-2.5 rounded-md border border-gray-300 hover:border-gray-500 transition-colors"
          >
            How It Works
          </button>
        </div>
      </div>

      {/* Right — monitor mockup */}
      <div className="flex-1 flex justify-center items-end">
        <div className="flex flex-col items-center">
          <div className="w-80 h-52 bg-gray-50 border-2 border-gray-200 rounded-xl overflow-hidden shadow-lg">
            <div className="h-6 bg-gray-200 border-b border-gray-300 flex items-center px-2.5 gap-1.5">
              <span className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="w-2 h-2 rounded-full bg-gray-400" />
            </div>
            <div className="p-3.5 flex flex-col gap-2">
              <div className="h-2.5 bg-gray-200 rounded w-full" />
              <div className="h-2.5 bg-gray-200 rounded w-3/4" />
              <div className="h-2.5 bg-gray-200 rounded w-5/6" />
              <div className="grid grid-cols-3 gap-2 mt-1.5">
                {[0, 1, 2].map(i => (
                  <div key={i} className="h-14 bg-[#e8f4f2] rounded-md border border-[#c8e6e2]" />
                ))}
              </div>
            </div>
          </div>
          <div
            className="w-10 h-5 bg-gray-300"
            style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)' }}
          />
          <div className="w-24 h-2 bg-gray-300 rounded" />
        </div>
      </div>
    </section>
  )
}
