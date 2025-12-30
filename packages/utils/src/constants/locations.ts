/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
/**
 * Client-safe location utilities for Pakistani provinces, districts, and tehsils
 * Used for generating Google Maps URLs and location selection in forms
 */

// Province to Districts and Tehsils mapping
export const PROVINCE_LOCATIONS: Record<
  string,
  Array<{ district: string; tehsils: string[] }>
> = {
  PUNJAB: [
    { district: "Lahore", tehsils: ["Lahore", "Raiwind"] },
    {
      district: "Faisalabad",
      tehsils: ["Faisalabad", "Jaranwala", "Samundri", "Tandlianwala"],
    },
    {
      district: "Rawalpindi",
      tehsils: [
        "Rawalpindi",
        "Gujar Khan",
        "Kahuta",
        "Kallar Syedan",
        "Taxila",
      ],
    },
    { district: "Multan", tehsils: ["Multan", "Shujabad", "Jalalpur Pirwala"] },
    {
      district: "Gujranwala",
      tehsils: ["Gujranwala", "Kamoke", "Nowshera Virkan", "Wazirabad"],
    },
    {
      district: "Sialkot",
      tehsils: ["Sialkot", "Daska", "Pasrur", "Sambrial"],
    },
    {
      district: "Sargodha",
      tehsils: ["Sargodha", "Bhalwal", "Sahiwal", "Shahpur"],
    },
    {
      district: "Bahawalpur",
      tehsils: ["Bahawalpur", "Ahmadpur East", "Hasilpur", "Khairpur Tamewali"],
    },
    { district: "Sahiwal", tehsils: ["Sahiwal", "Chichawatni", "Pakpattan"] },
    {
      district: "Jhang",
      tehsils: ["Jhang", "Ahmadpur Sial", "Shorkot", "18-Hazari"],
    },
    { district: "Attock", tehsils: ["Attock", "Hazro", "Jand", "Pindi Gheb"] },
    {
      district: "Kasur",
      tehsils: ["Kasur", "Chunian", "Kot Radha Kishan", "Pattoki"],
    },
    { district: "Okara", tehsils: ["Okara", "Depalpur", "Renala Khurd"] },
    {
      district: "Sheikhupura",
      tehsils: ["Sheikhupura", "Ferozewala", "Muridke", "Safdarabad"],
    },
  ],
  SINDH: [
    {
      district: "Karachi East",
      tehsils: ["Gulshan-e-Iqbal", "Jamshed", "Ferozabad"],
    },
    {
      district: "Karachi West",
      tehsils: ["Orangi", "SITE", "Baldia", "Harbour"],
    },
    { district: "Karachi South", tehsils: ["Lyari", "Saddar", "Aram Bagh"] },
    {
      district: "Karachi Central",
      tehsils: ["Gulberg", "Liaquatabad", "New Karachi"],
    },
    { district: "Malir", tehsils: ["Malir", "Bin Qasim", "Murad Memon"] },
    { district: "Korangi", tehsils: ["Korangi", "Landhi", "Shah Faisal"] },
    { district: "Hyderabad", tehsils: ["Hyderabad", "Latifabad", "Qasimabad"] },
    {
      district: "Sukkur",
      tehsils: ["Sukkur", "Rohri", "Pano Aqil", "Salehpat"],
    },
    {
      district: "Larkana",
      tehsils: ["Larkana", "Ratodero", "Dokri", "Bakrani"],
    },
    {
      district: "Shaheed Benazirabad",
      tehsils: ["Nawabshah", "Sakrand", "Qazi Ahmad", "Daur"],
    },
    {
      district: "Mirpur Khas",
      tehsils: ["Mirpur Khas", "Digri", "Kot Ghulam Muhammad", "Jhuddo"],
    },
    {
      district: "Thatta",
      tehsils: ["Thatta", "Mirpur Sakro", "Keti Bunder", "Ghorabari"],
    },
    { district: "Badin", tehsils: ["Badin", "Matli", "Tando Bago", "Talhar"] },
    {
      district: "Khairpur",
      tehsils: ["Khairpur", "Kot Diji", "Nara", "Kingri"],
    },
    { district: "Jacobabad", tehsils: ["Jacobabad", "Garhi Khairo", "Thul"] },
  ],
  KP: [
    { district: "Peshawar", tehsils: ["Peshawar", "Shah Alam"] },
    {
      district: "Mardan",
      tehsils: ["Mardan", "Takht Bhai", "Katlang", "Rustam"],
    },
    { district: "Abbottabad", tehsils: ["Abbottabad", "Havelian", "Lora"] },
    {
      district: "Swat",
      tehsils: ["Mingora", "Kabal", "Barikot", "Khwazakhela", "Charbagh"],
    },
    { district: "Kohat", tehsils: ["Kohat", "Lachi", "Dara Adam Khel"] },
    { district: "Bannu", tehsils: ["Bannu", "Domel"] },
    {
      district: "Dera Ismail Khan",
      tehsils: ["Dera Ismail Khan", "Kulachi", "Paharpur", "Paroa"],
    },
    { district: "Mansehra", tehsils: ["Mansehra", "Balakot", "Oghi"] },
    { district: "Swabi", tehsils: ["Swabi", "Topi", "Lahor", "Razzar"] },
    { district: "Charsadda", tehsils: ["Charsadda", "Tangi", "Shabqadar"] },
    { district: "Nowshera", tehsils: ["Nowshera", "Pabbi", "Jehangira"] },
    { district: "Lakki Marwat", tehsils: ["Lakki Marwat", "Sarai Naurang"] },
    { district: "Tank", tehsils: ["Tank"] },
  ],
  BALOCHISTAN: [
    { district: "Quetta", tehsils: ["Quetta", "Chiltan"] },
    { district: "Turbat", tehsils: ["Turbat", "Tump", "Dasht", "Buleda"] },
    { district: "Khuzdar", tehsils: ["Khuzdar", "Wadh", "Zehrri", "Nal"] },
    { district: "Chaman", tehsils: ["Chaman"] },
    { district: "Gwadar", tehsils: ["Gwadar", "Pasni", "Ormara", "Jiwani"] },
    { district: "Dera Bugti", tehsils: ["Dera Bugti", "Sui", "Pir Koh"] },
    { district: "Zhob", tehsils: ["Zhob"] },
    { district: "Sibi", tehsils: ["Sibi", "Lehri"] },
    { district: "Loralai", tehsils: ["Loralai"] },
    { district: "Mastung", tehsils: ["Mastung"] },
    { district: "Pishin", tehsils: ["Pishin", "Kuchlak"] },
    { district: "Qilla Abdullah", tehsils: ["Qilla Abdullah", "Gulistan"] },
    { district: "Killa Saifullah", tehsils: ["Killa Saifullah"] },
    { district: "Kalat", tehsils: ["Kalat"] },
    { district: "Kharan", tehsils: ["Kharan"] },
    { district: "Nushki", tehsils: ["Nushki"] },
    { district: "Barkhan", tehsils: ["Barkhan"] },
    { district: "Musakhel", tehsils: ["Musakhel"] },
    { district: "Duki", tehsils: ["Duki"] },
    { district: "Kohlu", tehsils: ["Kohlu"] },
    { district: "Sherani", tehsils: ["Sherani"] },
  ],
}

/**
 * Gets all districts for a given province
 * @param province - The province name (PUNJAB, SINDH, KP, KHYBER_PAKHTUNKHWA, BALOCHISTAN)
 * @returns Array of district names, or empty array if province not found
 */
export function getDistrictsForProvince(province: string): string[] {
  // Normalize province name - handle both "KP" and "KHYBER_PAKHTUNKHWA"
  const normalizedProvince = province.toUpperCase()
  const provinceKey =
    normalizedProvince === "KHYBER_PAKHTUNKHWA" ? "KP" : normalizedProvince

  const locations = PROVINCE_LOCATIONS[provinceKey]
  if (!locations || locations.length === 0) {
    return []
  }

  return locations.map((loc) => loc.district)
}

/**
 * Gets all tehsils for a given district in a province
 * @param province - The province name (PUNJAB, SINDH, KP, KHYBER_PAKHTUNKHWA, BALOCHISTAN)
 * @param district - The district name
 * @returns Array of tehsil names, or empty array if not found
 */
export function getTehsilsForDistrict(
  province: string,
  district: string
): string[] {
  // Normalize province name - handle both "KP" and "KHYBER_PAKHTUNKHWA"
  const normalizedProvince = province.toUpperCase()
  const provinceKey =
    normalizedProvince === "KHYBER_PAKHTUNKHWA" ? "KP" : normalizedProvince

  const locations = PROVINCE_LOCATIONS[provinceKey]
  if (!locations || locations.length === 0) {
    return []
  }

  const districtData = locations.find(
    (loc) => loc.district.toLowerCase() === district.toLowerCase()
  )

  return districtData?.tehsils ?? []
}
