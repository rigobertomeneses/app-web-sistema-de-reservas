/** The app header's decoration: an apricot ring and a soft circle over the green gradient. Purely visual. */
export function HeroRings() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <span className="absolute -top-64 -right-28 size-[420px] rounded-full border-[1.5px] border-accent/45 dark:border-accent/30" />
      <span className="absolute -bottom-44 -left-24 size-[260px] rounded-full bg-white/6" />
    </span>
  )
}
