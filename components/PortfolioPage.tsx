import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  FileText,
  Github,
  MessageSquare,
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
import { ScrollEngine } from './portfolio/ScrollEngine';
import { FitText } from './portfolio/FitText';
import { CountUp } from './portfolio/CountUp';
import { ProjectsReel, type ReelProject } from './portfolio/ProjectsReel';

const GROUND = '#05070c';

/** お問い合わせは Google フォームで受け付ける */
const CONTACT_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScK51LgoNddk26IK543mMAShFs0fW29VBz82Zx1M851mKyuUA/viewform';

/** 背景：インクの地 + 上部だけの細いグリッド + アクセント色の淡い光 1 つ + 粒子 */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0" style={{ background: GROUND }} />
      <div className="absolute right-[-10%] top-[-30%] h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.10),transparent)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black_30%,transparent_100%)]" />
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

  // リールは古い順に流し、「現在」で終わらせる
  const reelProjects: ReelProject[] = [...(projects ?? [])]
    .reverse()
    .map((p) => ({
      id: p.id,
      name: p.project_name,
      details: p.details,
      from: dateFormat(p.period_from, 'yyyy/MM'),
      to: p.period_to ? dateFormat(p.period_to, 'yyyy/MM') : null,
      year: new Date(p.period_from).getFullYear(),
      skills: p.skills ?? [],
    }));

  const firstProjectYear = reelProjects[0]?.year ?? null;
  const projectCount = reelProjects.length;
  const nameChars = Array.from(profile.name ?? '');

  return (
    <div className="pf-root relative min-h-screen overflow-x-clip text-slate-300 antialiased [color-scheme:dark] selection:bg-sky-400/30 selection:text-white">
      {/* 最初の描画から地の色を出す（白いフラッシュ・オーバースクロール対策） */}
      <style>{`html,body{background:${GROUND}}`}</style>
      <ScrollEngine />
      <Backdrop />
      <Header profile={profile} />

      {/* ───────────── Hero ───────────── */}
      <section
        id="hero"
        className="relative flex min-h-[100svh] flex-col px-6 pb-8 pt-28 md:pt-32"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
          <div
            className="pf-enter flex items-center justify-between gap-4 font-code text-[11px] uppercase tracking-[0.16em] text-slate-500"
            style={{ ['--i' as string]: 0 }}
          >
            <span className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              Web Engineer — Portfolio
            </span>
            <span className="hidden tabular-nums sm:inline">
              Skills {skills.length} · Projects {projectCount}
              {firstProjectYear && ` · Since ${firstProjectYear}`}
            </span>
          </div>

          <h1
            aria-label={profile.name}
            className="mt-6 font-display text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white md:mt-8"
          >
            <span className="inline-block whitespace-nowrap">
              {nameChars.map((c, i) => (
                <span key={i} className="pf-rise" aria-hidden>
                  <span style={{ ['--i' as string]: i }}>
                    {c === ' ' ? ' ' : c}
                  </span>
                </span>
              ))}
            </span>
          </h1>

          <div className="mt-8 grid gap-8 border-t border-white/10 pt-8 md:mt-10 md:grid-cols-12 md:gap-6">
            <p
              className="pf-enter font-code text-xs uppercase tracking-[0.16em] text-slate-500 md:col-span-4"
              style={{ ['--i' as string]: 1 }}
            >
              <span className="text-sky-400">{'//'}</span> のポートフォリオ
            </p>
            <div
              className="pf-enter md:col-span-7 md:col-start-6"
              style={{ ['--i' as string]: 2 }}
            >
              <p className="text-sm leading-[1.9] text-slate-400 md:text-[15px]">
                {profile.name}のポートフォリオへようこそ!!
                <br />
                このサイトは
                <span className="text-slate-100">
                  Next.js、supabase、tailwindcss、vercel
                </span>
                といったモダンなキラキラ技術をふんだんに活用してます。
                <br />
                さらには最近流行りのAIによる実装も取り入れてます。
                <br />
                このポートフォリオを見てもらうとちょっとだけ{profile.name}
                (私)のことが分かるかもしれません。
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#projects"
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  プロジェクトを見る
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.15] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/[0.06]"
                >
                  お問い合わせ
                </a>
              </div>
            </div>
          </div>
        </div>

        <div
          className="pf-enter mx-auto mt-12 w-full max-w-6xl"
          style={{ ['--i' as string]: 4 }}
        >
          <MarqueeSkills skills={skills} />
        </div>
      </section>

      {/* ───────────── About ───────────── */}
      <section id="about" className="px-6 py-24 md:py-36">
        <div className="mx-auto w-full max-w-6xl">
          <SectionHeading
            index="01"
            label="About"
            title="About"
            serif="me"
            description="かんたんに自己紹介"
          />

          <div className="grid grid-cols-6 gap-3 md:gap-4">
            <Reveal className="col-span-6 md:col-span-2">
              <SpotlightCard className="h-full p-7">
                <div className="flex h-full flex-col justify-between gap-8">
                  <Avatar className="h-28 w-28 rounded-[20px] border border-white/10">
                    <AvatarImage
                      src={profile.avatar_url || undefined}
                      alt={`${profile.name}のアバター`}
                      className="object-cover"
                    />
                    <AvatarFallback className="rounded-[20px] bg-slate-900 font-display text-3xl text-white">
                      {profile?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-display text-2xl font-bold tracking-[-0.02em] text-white">
                      {profile.name}
                    </p>
                    {profile.birthday && (
                      <p className="mt-2 font-code text-[11px] uppercase tabular-nums tracking-[0.14em] text-slate-500">
                        Born {dateFormat(profile.birthday)}
                      </p>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>

            <Reveal className="col-span-6 md:col-span-4" index={1}>
              <SpotlightCard className="h-full p-7 md:p-9">
                <p className="mb-5 font-code text-[11px] uppercase tracking-[0.2em] text-slate-500">
                  Bio
                </p>
                <p className="whitespace-pre-line text-[15px] leading-[1.9] text-slate-300 md:text-base">
                  {profile.bio}
                </p>
              </SpotlightCard>
            </Reveal>

            {[
              {
                label: 'Skills',
                value: skills.length,
                note: '扱える技術',
                count: true,
              },
              {
                label: 'Projects',
                value: projectCount,
                note: '参画プロジェクト',
                count: true,
              },
              ...(firstProjectYear
                ? [
                    {
                      label: 'Since',
                      value: firstProjectYear,
                      note: '最初のプロジェクト',
                      count: false,
                    },
                  ]
                : []),
            ].map((stat, i, arr) => (
              <Reveal
                key={stat.label}
                className={arr.length === 3 ? 'col-span-2' : 'col-span-3'}
                index={i}
              >
                <SpotlightCard className="h-full rounded-[20px] p-4 md:rounded-[28px] md:p-7">
                  <p className="font-code text-[10px] uppercase tracking-[0.2em] text-slate-500 md:text-[11px]">
                    {stat.label}
                  </p>
                  <p className="mt-3 font-display text-3xl font-bold leading-none tracking-[-0.04em] text-white md:mt-4 md:text-6xl">
                    {stat.count ? (
                      <CountUp value={stat.value} />
                    ) : (
                      <span className="tabular-nums">{stat.value}</span>
                    )}
                  </p>
                  <p className="mt-2 text-[10px] text-slate-500 md:mt-3 md:text-xs">
                    {stat.note}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}

            {pr && (
              <Reveal className="col-span-6">
                <SpotlightCard className="p-7 md:p-9">
                  <p className="mb-5 font-code text-[11px] uppercase tracking-[0.2em] text-sky-400">
                    自己PR
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-[1.9] text-slate-300 md:text-[15px]">
                    {pr.pr_text}
                  </p>
                </SpotlightCard>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ───────────── Skills ───────────── */}
      <section id="skills" className="px-6 py-24 md:py-36">
        <div className="mx-auto w-full max-w-6xl">
          <SectionHeading
            index="02"
            label="Skills"
            title="Skill"
            serif="set"
            description="仕事やプライベートでそこそこ触ったことがある技術たちです。"
          />
          {skills && skills.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {skills.map((skill, i) => (
                <Reveal as="li" key={skill.id} index={i % 6}>
                  <SpotlightCard className="rounded-[20px] px-4 py-6">
                    <div className="flex flex-col items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1">
                        {skill.icon_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={skill.icon_url}
                            alt=""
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
            </ul>
          ) : (
            <p className="text-slate-500">スキル情報がありません</p>
          )}
        </div>
      </section>

      {/* ───────────── Projects（このページのスクロールの見せ場） ───────────── */}
      <ProjectsReel
        projects={reelProjects}
        intro={
          <SectionHeading
            bare
            id="projects-title"
            index="03"
            label="Projects"
            title="Project"
            serif="log"
            description={
              <div className="flex flex-col gap-4">
                <span>今まで携わってきたプロジェクトです。</span>
                <Link
                  href={`/user/${profile?.username}/skillsheet`}
                  target="_blank"
                  className="group inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 px-4 py-1.5 text-xs text-slate-300 transition-colors duration-200 hover:border-sky-400/50 hover:text-white"
                >
                  <FileText className="h-3.5 w-3.5" />
                  スキルシートで詳細を確認
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            }
          />
        }
      />

      {/* ───────────── Free text ───────────── */}
      {freeText && (
        <section className="px-6 py-24 md:py-36">
          <Reveal className="mx-auto w-full max-w-4xl">
            <SpotlightCard className="p-8 md:p-12">
              <div className="tiptap tiptap-dark text-center">
                <SafeHTML html={freeText.free_text} />
              </div>
            </SpotlightCard>
          </Reveal>
        </section>
      )}

      {/* ───────────── Contact ───────────── */}
      <section id="contact" className="px-6 pb-16 pt-24 md:pt-36">
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <p className="mb-5 flex items-center gap-3 font-code text-[11px] uppercase tracking-[0.2em] text-slate-500">
              <span className="text-sky-400">04</span>
              <span className="h-px w-10 bg-white/[0.15]" />
              <span>Contact</span>
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400 md:text-[15px]">
              プロジェクトのご相談や質問がありましたら、お気軽にご連絡ください
            </p>
          </Reveal>

          <Reveal index={1}>
            <a
              href={CONTACT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="お問い合わせフォームを開く（新しいタブ）"
              className="group mt-8 block font-display font-bold leading-[0.9] tracking-[-0.045em] text-white"
            >
              <FitText>
                <span className="transition-colors duration-200 group-hover:text-slate-400">
                  Get in{' '}
                </span>
                <em className="pf-serif pr-[0.06em] text-sky-300">touch</em>
                <span className="text-sky-400">.</span>
              </FitText>
            </a>
          </Reveal>

          <Reveal index={2}>
            <div className="mt-10 flex flex-col gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center md:justify-between">
              <p className="font-code text-xs tracking-[0.08em] text-slate-400">
                Google フォームが新しいタブで開きます
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={CONTACT_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <MessageSquare className="h-4 w-4" />
                  フォームで問い合わせる
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                {profile.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full border border-white/[0.15] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/[0.06]"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 font-code text-[11px] uppercase tracking-[0.14em] text-slate-600 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Shingo. All rights reserved.</p>
          <a
            href="#hero"
            className="transition-colors duration-200 hover:text-white"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  );
};
