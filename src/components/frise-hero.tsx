/**
 * The museum's signature: a 40-year corridor. 2006 to 2026 is a solid line (verified archives),
 * 2026 to 2046 a dotted one (memories of the future). Purely decorative; the same facts are
 * stated in text right below for assistive technologies.
 */
export function FriseHero() {
  return (
    <div aria-hidden="true" className="select-none">
      <div className="relative chiffres-frise text-[clamp(2.1rem,8.6vw,6.75rem)]">
        <div className="flex items-end justify-between">
          <span className="text-encre">2006</span>
          <span className="chiffres-contour">2046</span>
        </div>
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-klein">2026</span>
      </div>

      <div className="relative mt-5 h-8 sm:mt-7 sm:h-10">
        <div className="trace-passe absolute top-1/2 left-0 h-1.5 w-1/2 -translate-y-1/2 bg-encre sm:h-2" />
        <div className="trace-futur absolute top-1/2 right-0 left-1/2 -translate-y-1/2 border-t-[6px] border-dotted border-brume sm:border-t-8" />
        <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-klein" />
      </div>

      <div className="mt-2 grid grid-cols-3 text-[0.8125rem] text-brume sm:text-[0.9375rem]">
        <span>archives vérifiées</span>
        <span className="text-center font-semibold text-klein">aujourd'hui</span>
        <span className="text-right">souvenirs du futur</span>
      </div>
    </div>
  )
}
