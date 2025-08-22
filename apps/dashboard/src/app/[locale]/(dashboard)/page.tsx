import type { Metadata } from "next"

import { CategorySelector } from "@/app/[locale]/(dashboard)/_components/CategorySelector/CategorySelector"
import { HeroSection } from "@/app/[locale]/(dashboard)/_components/HeroSection/HeroSection"
import { PaymentSuccessDialog } from "@/app/[locale]/(dashboard)/_components/PaymentSuccessDialog/PaymentSuccessDialog"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard",
}

// type DashboardPageProps = {
//   params: {
//     locale: string
//   }
//   searchParams?: {
//     billing: string
//   }
// }

function NewStreakAvatar({ label }: { label: string }) {
  return (
    <div className="shrink-0 text-center">
      <div className="flex size-20 items-center justify-center rounded-full border-2 border-purple-500 bg-purple-200 p-1">
        <div className="flex size-full items-center justify-center rounded-full bg-gray-300">
          <span className="text-xs text-gray-600">{label}</span>
        </div>
      </div>
      <p className="mt-1 text-xs">Animal {label}</p>
    </div>
  )
}

function StreakCard({ title, owner }: { title: string; owner: string }) {
  return (
    <div className="overflow-hidden rounded-lg border shadow-lg">
      <div className="flex h-40 w-full items-center justify-center bg-gray-200">
        <span className="text-sm text-gray-500">Streak Image</span>
      </div>
      <div className="p-3">
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-gray-600">Owner: {owner}</p>
        <div className="mt-2 flex items-center justify-between">
          <button className="text-red-500">❤️ Like</button>
          <button className="text-blue-500">👁️ View Details</button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams?: { billing?: string }
}) {
  return (
    <div>
      <HeroSection />
      <div className="container mx-auto p-4">
        {/* Main content starts here */}
        {/* Top Section: Post an Ad & Help Me Sell My Animal */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-green-100 p-6 shadow-md">
            <h2 className="mb-2 text-xl font-bold">Post an Ad</h2>
            <p>Easily sell your animal by posting an ad with us!</p>
            <ul className="mt-2 list-inside list-disc">
              <li>Reach a wide audience</li>
              <li>Simple and quick posting process</li>
              <li>Get the best value for your animal</li>
              <li>Dedicated support</li>
            </ul>
            <button className="mt-4 rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600">
              Post Your Ad Now
            </button>
          </div>
          <div className="rounded-lg bg-blue-100 p-6 shadow-md">
            <h2 className="mb-2 text-xl font-bold">Help Me Sell My Animal</h2>
            <p>Need assistance in selling? We&apos;re here to help!</p>
            <ul className="mt-2 list-inside list-disc">
              <li>Expert guidance through the selling process</li>
              <li>Marketing support to attract buyers</li>
              <li>Secure transaction handling</li>
              <li>Personalized advice</li>
            </ul>
            <button className="mt-4 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
              Learn How We Help
            </button>
          </div>
        </div>

        {/* Categories and Subcategories Filters */}
        <CategorySelector />

        {/* Featured Listings */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">Featured Listings</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Dummy Featured Animal Card */}
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-48 w-full items-center justify-center bg-gray-200">
                <span className="text-gray-500">Animal Image</span>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">Animal Name 1</h3>
                <p className="text-gray-600">Category - Subcategory</p>
                <p className="mt-2 font-semibold text-green-600">PKR 150,000</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-48 w-full items-center justify-center bg-gray-200">
                <span className="text-gray-500">Animal Image</span>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">Animal Name 2</h3>
                <p className="text-gray-600">Category - Subcategory</p>
                <p className="mt-2 font-semibold text-green-600">PKR 120,000</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-48 w-full items-center justify-center bg-gray-200">
                <span className="text-gray-500">Animal Image</span>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">Animal Name 3</h3>
                <p className="text-gray-600">Category - Subcategory</p>
                <p className="mt-2 font-semibold text-green-600">PKR 200,000</p>
              </div>
            </div>
          </div>
        </div>

        {/* General Listings */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">All Listings</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Dummy Animal Card */}
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-32 w-full items-center justify-center bg-gray-200">
                <span className="text-sm text-gray-500">Animal</span>
              </div>
              <div className="p-3">
                <h3 className="font-bold">Animal Name A</h3>
                <p className="text-sm text-gray-600">Category - Subcategory</p>
                <p className="mt-1 text-sm font-semibold text-green-600">
                  PKR 80,000
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-32 w-full items-center justify-center bg-gray-200">
                <span className="text-sm text-gray-500">Animal</span>
              </div>
              <div className="p-3">
                <h3 className="font-bold">Animal Name B</h3>
                <p className="text-sm text-gray-600">Category - Subcategory</p>
                <p className="mt-1 text-sm font-semibold text-green-600">
                  PKR 95,000
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-32 w-full items-center justify-center bg-gray-200">
                <span className="text-sm text-gray-500">Animal</span>
              </div>
              <div className="p-3">
                <h3 className="font-bold">Animal Name C</h3>
                <p className="text-sm text-gray-600">Category - Subcategory</p>
                <p className="mt-1 text-sm font-semibold text-green-600">
                  PKR 70,000
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border shadow-lg">
              <div className="flex h-32 w-full items-center justify-center bg-gray-200">
                <span className="text-sm text-gray-500">Animal</span>
              </div>
              <div className="p-3">
                <h3 className="font-bold">Animal Name D</h3>
                <p className="text-sm text-gray-600">Category - Subcategory</p>
                <p className="mt-1 text-sm font-semibold text-green-600">
                  PKR 110,000
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Top Vets */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">Our Top Vets</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Dummy Vet Card */}
            <div className="flex items-center rounded-lg border p-4 shadow-lg">
              <div className="mr-4 flex size-20 items-center justify-center rounded-full bg-gray-200">
                <span className="text-xs text-gray-500">Vet</span>
              </div>
              <div>
                <h3 className="text-lg font-bold">Dr. Vet One</h3>
                <p className="text-gray-600">
                  Specialization: Livestock Health
                </p>
                <p className="text-yellow-500">★★★★★</p>
              </div>
            </div>
            <div className="flex items-center rounded-lg border p-4 shadow-lg">
              <div className="mr-4 flex size-20 items-center justify-center rounded-full bg-gray-200">
                <span className="text-xs text-gray-500">Vet</span>
              </div>
              <div>
                <h3 className="text-lg font-bold">Dr. Vet Two</h3>
                <p className="text-gray-600">Specialization: Pet Care</p>
                <p className="text-yellow-500">★★★★☆</p>
              </div>
            </div>
          </div>
        </div>

        {/* Animal Streaks */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            Animal Streaks (Daily Updates)
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StreakCard owner="John Doe" title="Happy Cow Daily" />
            <StreakCard owner="Jane Smith" title="Playful Goat Updates" />
          </div>
        </div>

        {/* New Streaks to View (WhatsApp Status like) */}
        <div>
          <h2 className="mb-4 text-2xl font-bold">
            New Streaks from Followed Animals
          </h2>
          <div className="flex space-x-4 overflow-x-auto rounded-lg border p-2">
            {/* Dummy New Streak Circle */}
            <NewStreakAvatar label="A" />
            <NewStreakAvatar label="B" />
            <NewStreakAvatar label="C" />
          </div>
        </div>
        {/* Keep existing Typography and PaymentSuccessDialog */}
        <section>
          {/* <h1 className="text-4xl font-bold mb-4">Dashboard</h1> */}
          <PaymentSuccessDialog billing={searchParams?.billing} />
        </section>
      </div>
    </div>
  )
}
