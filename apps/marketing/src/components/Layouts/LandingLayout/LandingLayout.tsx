import { Footer, Navbar } from "@/components/Misc"
import { docs } from "@/lib/fuma"

type LandingLayoutProps = {
  children: React.ReactNode
}

export function LandingLayout({ children }: LandingLayoutProps) {
  const docsPageTree = docs.pageTree.children.filter(
    (node) => node.type === "folder" || node.type === "page"
  )

  return (
    <section>
      <Navbar docsPageTree={docsPageTree} />
      <main>{children}</main>
      <Footer />
    </section>
  )
}
