// template.tsx (unlike layout.tsx) re-mounts on every navigation.
// Reason: we want the fade-in animation to replay each time the user opens a new shop page.
export default function ShopTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-[fadein_0.3s_ease-in]">{children}<style>{`@keyframes fadein{from{opacity:0}to{opacity:1}}`}</style></div>;
}
