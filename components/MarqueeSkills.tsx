import { Marquee } from '@/components/ui/marquee';
import { Skill } from '@/types/master';

export const MarqueeSkills = ({ skills }: { skills: Skill[] }) => {
  if (!skills.length) return null;

  return (
    <div className="mx-auto flex w-full flex-col overflow-hidden">
      <Marquee
        speed={30}
        gap={12}
        direction="horizontal"
        fadeEdges={true}
        fadeWidth={120}
        className="py-2"
      >
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] py-2 pl-2 pr-5 backdrop-blur-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
              {skill.icon_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={skill.icon_url}
                  alt=""
                  className="h-5 w-5 object-contain"
                  draggable={false}
                />
              )}
            </span>
            <span className="whitespace-nowrap text-sm font-medium text-slate-300">
              {skill.name}
            </span>
          </div>
        ))}
      </Marquee>
    </div>
  );
};
