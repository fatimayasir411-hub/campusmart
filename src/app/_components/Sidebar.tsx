import NavLink from "./NavLink";

// Persistent glass sidebar for the account, vendor and admin areas
export default function Sidebar({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title} className="glass h-fit p-4 md:w-56">
      <h2 className="mb-3 font-display text-xl font-bold text-white">{title}</h2>
      <ul className="flex flex-wrap gap-1 md:flex-col">
        {links.map(([href, label]) => <li key={href}><NavLink href={href} exact>{label}</NavLink></li>)}
      </ul>
    </nav>
  );
}
