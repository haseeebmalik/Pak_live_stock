import { DashboardHeader } from "./DashboardHeader"
import { DashboardSideNav } from "./DashboardSideNav"

type DashboardLayoutProps = {
  children: React.ReactNode
  hideSideMenu?: boolean
}

export function DashboardLayout({
  children,
  hideSideMenu,
}: DashboardLayoutProps) {
  return (
    <div className="flex flex-col overflow-x-hidden min-h-dynamic-screen">
      <DashboardHeader />

      {/* <div className="container flex flex-1 flex-col gap-12 px-4 pb-8 lg:flex-row"> */}
      <div className=" flex flex-1 flex-col  lg:flex-row ">
        {!hideSideMenu && (
          <aside className="sticky top-[89px] hidden h-[calc(100dvh-150px)] w-[200px] flex-col self-start lg:flex">
            <DashboardSideNav />
          </aside>
        )}
        <main
          className={`flex w-full flex-1 flex-col overflow-hidden ${hideSideMenu ? "" : "lg:ml-auto"}`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
