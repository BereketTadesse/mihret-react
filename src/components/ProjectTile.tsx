import { Link } from 'react-router-dom';
import type { Project } from '../data/projects';
import MediaFrame from './MediaFrame';

/** Featured-work tile on the home page. */
export default function ProjectTile({
  project,
  categoryId,
  large = false,
  className = '',
}: {
  project: Project;
  categoryId: string;
  large?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={`/portfolio/${categoryId}/${project.slug}`}
      className={`group relative block overflow-hidden rounded-lg bg-black shadow-2xl transition-transform duration-200 active:scale-[0.98] ${className}`}
    >
      <MediaFrame
        src={project.images[0]}
        alt={project.title}
        imgClassName="transition-transform duration-1000 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
      <div className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 ${large ? 'p-5 md:p-10' : 'p-4 md:p-7'}`}>
        <div className="min-w-0 transition-transform duration-500 ease-out md:translate-y-2 md:group-hover:translate-y-0 touch:translate-y-0">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary-fixed md:text-xs">{project.type}</span>
          <h4
            className={`mt-1 font-headline font-black uppercase leading-tight tracking-tight text-white ${
              large ? 'text-xl md:text-4xl lg:text-5xl md:leading-none' : 'text-sm [overflow-wrap:anywhere] sm:text-base lg:text-xl'
            }`}
          >
            {project.title}
          </h4>
        </div>
        <span
          className={`hidden shrink-0 translate-x-4 items-center justify-center rounded-[50%] bg-primary text-on-primary opacity-0 transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-100 touch:translate-x-0 touch:opacity-100 lg:flex ${
            large ? 'h-14 w-14' : 'h-10 w-10'
          }`}
        >
          <span className="material-symbols-outlined">arrow_forward</span>
        </span>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-out group-hover:scale-x-100 group-active:scale-x-100" />
    </Link>
  );
}
