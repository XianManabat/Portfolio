const skills = ["Arduino", "ESP32", "Raspberry Pi", "MikroTik", "Python", "C++", "React", "Next.js", "TypeScript", "Supabase"];

// rolls the skills sideways nonstop: two identical lists slide left together,
// and when the first is fully gone the second sits exactly where it started
export default function SkillsBar() {
  return (
    <div className="flex w-full overflow-hidden border-y border-black/5 dark:border-white/10 py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1} // screen readers only read the first list
          className="flex min-w-full shrink-0 animate-roll items-center justify-around motion-reduce:animate-none"
        >
          {skills.map((skill) => (
            <li key={skill} className="flex items-center gap-2 px-6 text-sm font-semibold whitespace-nowrap text-[#0F2F75] dark:text-[#A9C1F5]">
              {/* square = placeholder for the real icon */}
              <span className="size-4 rounded bg-[#D9E3F3]" />
              {skill}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
