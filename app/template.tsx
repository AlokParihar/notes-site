// A "template" is re-created on every navigation (a layout is not), which makes
// it the simple place to give every page the same soft fade-in.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter flex flex-1 flex-col">{children}</div>;
}
