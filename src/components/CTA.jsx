import { useNavigate } from 'react-router-dom'

export default function CTA() {
  const navigate = useNavigate()

  return (
    <section className="mx-12 mb-16 rounded-2xl bg-[#1a3a35] py-20 px-12">
      <div className="max-w-lg mx-auto text-center flex flex-col items-center gap-4">
        <h2 className="text-3xl font-extrabold text-white leading-snug">
          Ready to elevate your study sessions?
        </h2>
        <p className="text-sm text-[#a8c8c4] leading-relaxed max-w-sm">
          Join thousands of scholars who have already claimed their sanctuary for deep work and collaboration.
        </p>
        <button
          onClick={() => navigate('/register')}
          className="mt-2 bg-white text-[#1a3a35] font-bold text-sm px-8 py-3 rounded-lg hover:bg-[#f0faf9] hover:-translate-y-0.5 transition-all"
        >
          Create Your Account
        </button>
        <p className="text-xs text-[#7aada8]">No credit card required. Start studying in seconds.</p>
      </div>
    </section>
  )
}
