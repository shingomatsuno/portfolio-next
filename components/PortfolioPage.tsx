import {
  ArrowRight,
  ArrowUpRight,
  Cake,
  Code2,
  FileText,
  Github,
  Mail,
  Sparkles,
} from 'lucide-react';
import Header from '@/components/Header';
import { MarqueeSkills } from '@/components/MarqueeSkills';
import { notFound } from 'next/navigation';
import {
  getProfile,
  getUserFreeText,
  getUserPr,
  getUserProjects,
  getUserSkills,
} from '@/lib/api/user';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { dateFormat } from '@/lib/utils';
import Link from 'next/link';
import { SafeHTML } from './SafeHTML';
import { Reveal } from './portfolio/Reveal';
import { SpotlightCard } from './portfolio/SpotlightCard';
import { SectionHeading } from './portfolio/SectionHeading';

/** 背景：ドットグリッド + オーロラ + ノイズ */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[#05060b]" />
      <div className="absolute -left-[10%] -top-[20%] h-[60vmax] w-[60vmax] animate-aurora rounded-full bg-sky-500/20 blur-[120px]" />
      <div className="absolute -right-[15%] top-[10%] h-[55vmax] w-[55vmax] animate-aurora rounded-full bg-violet-600/20 blur-[140px] [animation-delay:-6s]" />
      <div className="absolute -bottom-[25%] left-[20%] h-[50vmax] w-[50vmax] animate-aurora rounded-full bg-cyan-400/10 blur-[140px] [animation-delay:-12s]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black_40%,transparent_100%)]" />
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

export const PortfolioPage = async ({ username }: { username: string }) => {
  const { data: profile } = await getProfile({ username });

  if (!profile) {
    notFound();
  }

  const [
    { data: skills },
    { data: projects },
    { data: pr },
    { data: freeText },
  ] = await Promise.all([
    getUserSkills(profile.id),
    getUserProjects(profile.id),
    getUserPr(profile.id),
    getUserFreeText(profile.id),
  ]);

  const firstProjectYear =
    projects && projects.length > 0
      ? Math.min(...projects.map((p) => new Date(p.period_from).getFullYear()))
      : null;

  const stats = [
    { label: 'Skills', value: skills.length, note: '扱える技術' },
    {
      label: 'Projects',
      value: projects?.length ?? 0,
      note: '参画プロジェクト',
    },
    ...(firstProjectYear
      ? [
          {
            label: 'Since',
            value: firstProjectYear,
            note: '最初のプロジェクト',
          },
        ]
      : []),
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip text-slate-300 antialiased [color-scheme:dark] selection:bg-sky-400/30 selection:text-white">
      <Backdrop />
      <Header profile={profile} />

      {/* ───────────── Hero ───────────── */}
      <section
        id="hero"
        className="relative flex min-h-[100svh] flex-col justify-center px-6 pb-16 pt-32"
      >
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 font-code text-xs text-slate-300 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Web Engineer — Portfolio
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="font-display text-[clamp(2.75rem,9vw,7.5rem)] font-bold leading-[0.95] tracking-tighter">
              <span className="animate-shimmer bg-[linear-gradient(110deg,#f8fafc_20%,#7dd3fc_40%,#a78bfa_55%,#f8fafc_75%)] bg-[length:200%_100%] bg-clip-text text-transparent">
                {profile.name}
              </span>
            </h1>
            <p className="mt-4 font-code text-sm text-slate-500 md:text-base">
              <span className="text-sky-400">{'//'}</span> のポートフォリオ
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <p className="mt-8 max-w-2xl text-sm leading-loose text-slate-400 md:text-base">
              {profile.name}のポートフォリオへようこそ!!
              <br />
              このサイトは
              <span className="text-slate-200">
                Next.js、supabase、tailwindcss、vercel
              </span>
              といったモダンなキラキラ技術をふんだんに活用してます。
              <br />
              さらには最近流行りのAIによる実装も取り入れてます。
              <br />
              このポートフォリオを見てもらうとちょっとだけ{profile.name}
              (私)のことが分かるかもしれません。
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#projects"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_40px_-8px_rgba(56,189,248,0.6)] transition-transform hover:scale-[1.03]"
              >
                プロジェクトを見る
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              {profile.email && (
                <a
                  href="#contact"
                  className="border-white/15 inline-flex items-center gap-2 rounded-full border bg-white/[0.03] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/10"
                >
                  お問い合わせ
                </a>
              )}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.45} className="mx-auto mt-16 w-full max-w-6xl">
          <MarqueeSkills skills={skills} />
        </Reveal>

        <a
          href="#about"
          aria-label="下へスクロール"
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block"
        >
          <span className="flex h-10 w-6 justify-center rounded-full border border-white/20 pt-2">
            <span className="h-2 w-1 animate-scroll-dot rounded-full bg-white/70" />
          </span>
        </a>
      </section>

      {/* ───────────── About ───────────── */}
      <section id="about" className="scroll-mt-24 px-6 py-24 md:py-32">
        <div className="mx-auto w-full max-w-6xl">
          <SectionHeading
            index="01"
            title="About"
            description="かんたんに自己紹介"
          />

          <div className="grid gap-4 md:grid-cols-6">
            {/* プロフィール */}
            <Reveal className="md:col-span-2">
              <SpotlightCard className="h-full p-6">
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="relative">
                    <div className="absolute -inset-1 rounded-[1.75rem] bg-gradient-to-br from-sky-400 via-violet-500 to-fuchsia-500 opacity-70 blur-md" />
                    <Avatar className="relative h-36 w-36 rounded-3xl border border-white/20">
                      <AvatarImage
                        src={profile.avatar_url || undefined}
                        alt="Avatar"
                        className="object-cover"
                      />
                      <AvatarFallback className="rounded-3xl bg-slate-900 font-display text-4xl text-white">
                        {profile?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <p className="mt-6 font-display text-2xl font-bold text-white">
                    {profile.name}
                  </p>
                  {profile.birthday && (
                    <p className="mt-2 inline-flex items-center gap-1.5 font-code text-xs text-slate-500">
                      <Cake className="h-3.5 w-3.5" />
                      {dateFormat(profile.birthday)}
                    </p>
                  )}
                </div>
              </SpotlightCard>
            </Reveal>

            {/* Bio */}
            <Reveal className="md:col-span-4" delay={0.1}>
              <SpotlightCard className="h-full p-8">
                <p className="mb-4 font-code text-xs uppercase tracking-[0.25em] text-sky-300/80">
                  Bio
                </p>
                <p className="whitespace-pre-line text-base leading-loose text-slate-300">
                  {profile.bio}
                </p>
              </SpotlightCard>
            </Reveal>

            {/* 数字 */}
            {stats.map((stat, i) => (
              <Reveal
                key={stat.label}
                className={
                  stats.length === 3 ? 'md:col-span-2' : 'md:col-span-3'
                }
                delay={0.1 * i}
              >
                <SpotlightCard className="h-full p-6">
                  <p className="font-code text-xs uppercase tracking-[0.25em] text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-3 bg-gradient-to-br from-white to-slate-400 bg-clip-text font-display text-5xl font-bold tracking-tight text-transparent">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
                </SpotlightCard>
              </Reveal>
            ))}

            {/* 自己PR */}
            {pr && (
              <Reveal className="md:col-span-6">
                <SpotlightCard className="p-8" glow="rgba(167, 139, 250, 0.14)">
                  <p className="mb-4 flex items-center gap-2 font-code text-xs uppercase tracking-[0.25em] text-violet-300/80">
                    <Sparkles className="h-3.5 w-3.5" />
                    自己PR
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-loose text-slate-300 md:text-base">
                    {pr.pr_text}
                  </p>
                </SpotlightCard>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ───────────── Skills ───────────── */}
      <section id="skills" className="scroll-mt-24 px-6 py-24 md:py-32">
        <div className="mx-auto w-full max-w-6xl">
          <SectionHeading
            index="02"
            title="Skills"
            description="仕事やプライベートでそこそこ触ったことがある技術たちです。"
          />
          {skills && skills.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {skills.map((skill, i) => (
                <Reveal key={skill.id} delay={Math.min(i * 0.03, 0.4)} y={16}>
                  <SpotlightCard className="rounded-2xl p-5">
                    <div className="flex flex-col items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-[0_8px_24px_-8px_rgba(56,189,248,0.5)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110">
                        {skill.icon_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={skill.icon_url}
                            alt={skill.name}
                            className="h-8 w-8 object-contain"
                          />
                        ) : (
                          <Code2 className="h-7 w-7 text-slate-800" />
                        )}
                      </div>
                      <p className="text-center text-sm font-medium text-slate-200">
                        {skill.name}
                      </p>
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">スキル情報がありません</p>
          )}
        </div>
      </section>

      {/* ───────────── Projects ───────────── */}
      <section id="projects" className="scroll-mt-24 px-6 py-24 md:py-32">
        <div className="mx-auto w-full max-w-6xl">
          <SectionHeading
            index="03"
            title="Projects"
            description={
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span>今まで携わってきたプロジェクトです。</span>
                <Link
                  href={`/user/${profile?.username}/skillsheet`}
                  target="_blank"
                  className="group inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white"
                >
                  <FileText className="h-3.5 w-3.5" />
                  スキルシートで詳細を確認
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            }
          />
          {projects && projects.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, i) => (
                <Reveal key={project.id} delay={(i % 3) * 0.08}>
                  <SpotlightCard className="h-full p-7">
                    <div className="flex h-full flex-col">
                      <div className="mb-6 flex items-center justify-between">
                        <span className="font-display text-4xl font-bold text-white/10 transition-colors duration-500 group-hover:text-sky-400/40">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {project.period_to ? (
                          <span className="font-code text-[11px] text-slate-500">
                            {dateFormat(project.period_from, 'yyyy/MM')} —{' '}
                            {dateFormat(project.period_to, 'yyyy/MM')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-code text-[11px] text-emerald-300">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                            {dateFormat(project.period_from, 'yyyy/MM')} — 現在
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-xl font-semibold leading-snug text-white">
                        {project.project_name}
                      </h3>
                      <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-slate-400">
                        {project.details}
                      </p>
                      <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
                        {project.skills && project.skills.length > 0 ? (
                          project.skills.map((skill) => (
                            <span
                              key={skill.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300"
                            >
                              {skill.icon_url && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={skill.icon_url}
                                  alt=""
                                  className="h-3.5 w-3.5 rounded-sm bg-white object-contain p-[1px]"
                                />
                              )}
                              {skill.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-600">
                            スキル未設定
                          </span>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">プロジェクト情報がありません</p>
          )}
        </div>
      </section>

      {/* ───────────── Free text ───────────── */}
      {freeText && (
        <section className="px-6 py-24 md:py-32">
          <Reveal className="mx-auto w-full max-w-5xl">
            <SpotlightCard className="p-8 md:p-12">
              <div className="tiptap tiptap-dark text-center">
                <SafeHTML html={freeText.free_text} />
              </div>
            </SpotlightCard>
          </Reveal>
        </section>
      )}

      {/* ───────────── Contact ───────────── */}
      {profile.email && (
        <section id="contact" className="scroll-mt-24 px-6 py-24 md:py-32">
          <Reveal className="mx-auto w-full max-w-5xl">
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 p-[1px]">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-400/40 via-transparent to-violet-500/40" />
              <div className="relative overflow-hidden rounded-[calc(2.5rem-1px)] bg-slate-950/80 px-6 py-20 text-center backdrop-blur-xl md:px-16 md:py-28">
                <div className="absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/30 blur-[100px]" />
                <p className="relative mb-6 font-code text-xs uppercase tracking-[0.3em] text-sky-300/80">
                  04 — Contact
                </p>
                <h2 className="relative font-display text-5xl font-bold tracking-tighter text-white md:text-7xl">
                  Get In{' '}
                  <span className="bg-gradient-to-r from-sky-300 to-violet-400 bg-clip-text text-transparent">
                    Touch
                  </span>
                </h2>
                <p className="relative mx-auto mt-6 max-w-xl text-sm leading-relaxed text-slate-400 md:text-base">
                  プロジェクトのご相談や質問がありましたら、お気軽にご連絡ください
                </p>
                <div className="relative mt-10 flex flex-wrap justify-center gap-4">
                  <a
                    href={`mailto:${profile.email}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-slate-950 shadow-[0_0_48px_-8px_rgba(56,189,248,0.7)] transition-transform hover:scale-[1.03]"
                  >
                    <Mail className="h-4 w-4" />
                    メールを送る
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                  {profile.github_url && (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-white/15 group inline-flex items-center gap-2 rounded-full border bg-white/[0.04] px-8 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      <Github className="h-4 w-4" />
                      GitHub
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <footer className="border-t border-white/5 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
          <p className="font-code">
            &copy; {new Date().getFullYear()} Shingo. All rights reserved.
          </p>
          <a
            href="#hero"
            className="font-code transition-colors hover:text-white"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  );
};
