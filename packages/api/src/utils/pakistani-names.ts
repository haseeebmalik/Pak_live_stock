/* eslint-disable @typescript-eslint/no-unnecessary-condition, sort-imports*/
/**
 * Utility functions for generating Pakistani names and locations for fake orders
 */

import {
  PROVINCE_LOCATIONS,
  getDistrictsForProvince,
  getTehsilsForDistrict,
} from "@package/utils"

const pakistaniFirstNames = [
  "Ahmed",
  "Ali",
  "Hassan",
  "Hussain",
  "Muhammad",
  "Usman",
  "Bilal",
  "Zain",
  "Hamza",
  "Omar",
  "Ibrahim",
  "Yusuf",
  "Ahmad",
  "Khalid",
  "Tariq",
  "Rashid",
  "Nadeem",
  "Shahid",
  "Faisal",
  "Imran",
  "Kamran",
  "Waseem",
  "Asif",
  "Javed",
  "Naveed",
  "Saeed",
  "Tahir",
  "Zahid",
  "Arif",
  "Farhan",
]

const pakistaniLastNames = [
  "Khan",
  "Ahmed",
  "Ali",
  "Hassan",
  "Hussain",
  "Malik",
  "Sheikh",
  "Butt",
  "Raza",
  "Abbas",
  "Iqbal",
  "Akram",
  "Rashid",
  "Nadeem",
  "Shah",
  "Baig",
  "Mirza",
  "Qureshi",
  "Hashmi",
  "Ansari",
  "Rizvi",
  "Zaidi",
  "Naqvi",
  "Jafri",
  "Kazmi",
  "Bukhari",
  "Farooqi",
  "Siddiqui",
  "Chaudhry",
  "Rana",
]

/**
 * Generates a random Pakistani name
 * @returns A random Pakistani name (First Name + Last Name)
 */
export function generatePakistaniName(): string {
  const firstName =
    pakistaniFirstNames[Math.floor(Math.random() * pakistaniFirstNames.length)]
  const lastName =
    pakistaniLastNames[Math.floor(Math.random() * pakistaniLastNames.length)]
  return `${firstName} ${lastName}`
}

/**
 * Generates a random district and tehsil for a given province
 * @param province - The province name (PUNJAB, SINDH, KP, KHYBER_PAKHTUNKHWA, BALOCHISTAN)
 * @returns An object with district and tehsil, or null if province not found
 */
export function generateRandomLocation(
  province: string
): { district: string; tehsil: string } | null {
  // Normalize province name - handle both "KP" and "KHYBER_PAKHTUNKHWA"
  const normalizedProvince = province.toUpperCase()
  const provinceKey =
    normalizedProvince === "KHYBER_PAKHTUNKHWA" ? "KP" : normalizedProvince

  const locations = PROVINCE_LOCATIONS[provinceKey]
  if (!locations || locations.length === 0) {
    return null
  }

  // Randomly select a district
  const randomDistrict = locations[Math.floor(Math.random() * locations.length)]

  // Randomly select a tehsil from that district
  const randomTehsil =
    randomDistrict.tehsils[
      Math.floor(Math.random() * randomDistrict.tehsils.length)
    ]

  return {
    district: randomDistrict.district,
    tehsil: randomTehsil,
  }
}

// Re-export location utilities from shared package for convenience
export { getDistrictsForProvince, getTehsilsForDistrict }
