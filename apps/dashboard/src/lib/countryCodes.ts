/* eslint-disable max-lines */

export interface CountryCode {
  code: string
  name: string
  flag: string
  phoneCode: string
  disabled?: boolean
}

export const countryCodes: CountryCode[] = [
  {
    code: "PK",
    name: "Pakistan",
    flag: "🇵🇰",
    phoneCode: "+92",
    disabled: false, // Only Pakistan is enabled
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    phoneCode: "+1",
    disabled: true,
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    phoneCode: "+44",
    disabled: true,
  },
  {
    code: "CA",
    name: "Canada",
    flag: "🇨🇦",
    phoneCode: "+1",
    disabled: true,
  },
  {
    code: "AU",
    name: "Australia",
    flag: "🇦🇺",
    phoneCode: "+61",
    disabled: true,
  },
  {
    code: "DE",
    name: "Germany",
    flag: "🇩🇪",
    phoneCode: "+49",
    disabled: true,
  },
  {
    code: "FR",
    name: "France",
    flag: "🇫🇷",
    phoneCode: "+33",
    disabled: true,
  },
  {
    code: "IT",
    name: "Italy",
    flag: "🇮🇹",
    phoneCode: "+39",
    disabled: true,
  },
  {
    code: "ES",
    name: "Spain",
    flag: "🇪🇸",
    phoneCode: "+34",
    disabled: true,
  },
  {
    code: "NL",
    name: "Netherlands",
    flag: "🇳🇱",
    phoneCode: "+31",
    disabled: true,
  },
  {
    code: "BE",
    name: "Belgium",
    flag: "🇧🇪",
    phoneCode: "+32",
    disabled: true,
  },
  {
    code: "CH",
    name: "Switzerland",
    flag: "🇨🇭",
    phoneCode: "+41",
    disabled: true,
  },
  {
    code: "AT",
    name: "Austria",
    flag: "🇦🇹",
    phoneCode: "+43",
    disabled: true,
  },
  {
    code: "SE",
    name: "Sweden",
    flag: "🇸🇪",
    phoneCode: "+46",
    disabled: true,
  },
  {
    code: "NO",
    name: "Norway",
    flag: "🇳🇴",
    phoneCode: "+47",
    disabled: true,
  },
  {
    code: "DK",
    name: "Denmark",
    flag: "🇩🇰",
    phoneCode: "+45",
    disabled: true,
  },
  {
    code: "FI",
    name: "Finland",
    flag: "🇫🇮",
    phoneCode: "+358",
    disabled: true,
  },
  {
    code: "IE",
    name: "Ireland",
    flag: "🇮🇪",
    phoneCode: "+353",
    disabled: true,
  },
  {
    code: "PT",
    name: "Portugal",
    flag: "🇵🇹",
    phoneCode: "+351",
    disabled: true,
  },
  {
    code: "GR",
    name: "Greece",
    flag: "🇬🇷",
    phoneCode: "+30",
    disabled: true,
  },
  {
    code: "IN",
    name: "India",
    flag: "🇮🇳",
    phoneCode: "+91",
    disabled: true,
  },
  {
    code: "CN",
    name: "China",
    flag: "🇨🇳",
    phoneCode: "+86",
    disabled: true,
  },
  {
    code: "JP",
    name: "Japan",
    flag: "🇯🇵",
    phoneCode: "+81",
    disabled: true,
  },
  {
    code: "KR",
    name: "South Korea",
    flag: "🇰🇷",
    phoneCode: "+82",
    disabled: true,
  },
  {
    code: "SG",
    name: "Singapore",
    flag: "🇸🇬",
    phoneCode: "+65",
    disabled: true,
  },
  {
    code: "MY",
    name: "Malaysia",
    flag: "🇲🇾",
    phoneCode: "+60",
    disabled: true,
  },
  {
    code: "TH",
    name: "Thailand",
    flag: "🇹🇭",
    phoneCode: "+66",
    disabled: true,
  },
  {
    code: "ID",
    name: "Indonesia",
    flag: "🇮🇩",
    phoneCode: "+62",
    disabled: true,
  },
  {
    code: "PH",
    name: "Philippines",
    flag: "🇵🇭",
    phoneCode: "+63",
    disabled: true,
  },
  {
    code: "VN",
    name: "Vietnam",
    flag: "🇻🇳",
    phoneCode: "+84",
    disabled: true,
  },
  {
    code: "BD",
    name: "Bangladesh",
    flag: "🇧🇩",
    phoneCode: "+880",
    disabled: true,
  },
  {
    code: "LK",
    name: "Sri Lanka",
    flag: "🇱🇰",
    phoneCode: "+94",
    disabled: true,
  },
  {
    code: "NP",
    name: "Nepal",
    flag: "🇳🇵",
    phoneCode: "+977",
    disabled: true,
  },
  {
    code: "AF",
    name: "Afghanistan",
    flag: "🇦🇫",
    phoneCode: "+93",
    disabled: true,
  },
  {
    code: "IR",
    name: "Iran",
    flag: "🇮🇷",
    phoneCode: "+98",
    disabled: true,
  },
  {
    code: "IQ",
    name: "Iraq",
    flag: "🇮🇶",
    phoneCode: "+964",
    disabled: true,
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    flag: "🇸🇦",
    phoneCode: "+966",
    disabled: true,
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    flag: "🇦🇪",
    phoneCode: "+971",
    disabled: true,
  },
  {
    code: "KW",
    name: "Kuwait",
    flag: "🇰🇼",
    phoneCode: "+965",
    disabled: true,
  },
  {
    code: "QA",
    name: "Qatar",
    flag: "🇶🇦",
    phoneCode: "+974",
    disabled: true,
  },
  {
    code: "BH",
    name: "Bahrain",
    flag: "🇧🇭",
    phoneCode: "+973",
    disabled: true,
  },
  {
    code: "OM",
    name: "Oman",
    flag: "🇴🇲",
    phoneCode: "+968",
    disabled: true,
  },
  {
    code: "JO",
    name: "Jordan",
    flag: "🇯🇴",
    phoneCode: "+962",
    disabled: true,
  },
  {
    code: "LB",
    name: "Lebanon",
    flag: "🇱🇧",
    phoneCode: "+961",
    disabled: true,
  },
  {
    code: "SY",
    name: "Syria",
    flag: "🇸🇾",
    phoneCode: "+963",
    disabled: true,
  },
  {
    code: "TR",
    name: "Turkey",
    flag: "🇹🇷",
    phoneCode: "+90",
    disabled: true,
  },
  {
    code: "EG",
    name: "Egypt",
    flag: "🇪🇬",
    phoneCode: "+20",
    disabled: true,
  },
  {
    code: "MA",
    name: "Morocco",
    flag: "🇲🇦",
    phoneCode: "+212",
    disabled: true,
  },
  {
    code: "DZ",
    name: "Algeria",
    flag: "🇩🇿",
    phoneCode: "+213",
    disabled: true,
  },
  {
    code: "TN",
    name: "Tunisia",
    flag: "🇹🇳",
    phoneCode: "+216",
    disabled: true,
  },
  {
    code: "LY",
    name: "Libya",
    flag: "🇱🇾",
    phoneCode: "+218",
    disabled: true,
  },
  {
    code: "SD",
    name: "Sudan",
    flag: "🇸🇩",
    phoneCode: "+249",
    disabled: true,
  },
  {
    code: "ET",
    name: "Ethiopia",
    flag: "🇪🇹",
    phoneCode: "+251",
    disabled: true,
  },
  {
    code: "KE",
    name: "Kenya",
    flag: "🇰🇪",
    phoneCode: "+254",
    disabled: true,
  },
  {
    code: "NG",
    name: "Nigeria",
    flag: "🇳🇬",
    phoneCode: "+234",
    disabled: true,
  },
  {
    code: "ZA",
    name: "South Africa",
    flag: "🇿🇦",
    phoneCode: "+27",
    disabled: true,
  },
  {
    code: "BR",
    name: "Brazil",
    flag: "🇧🇷",
    phoneCode: "+55",
    disabled: true,
  },
  {
    code: "AR",
    name: "Argentina",
    flag: "🇦🇷",
    phoneCode: "+54",
    disabled: true,
  },
  {
    code: "CL",
    name: "Chile",
    flag: "🇨🇱",
    phoneCode: "+56",
    disabled: true,
  },
  {
    code: "CO",
    name: "Colombia",
    flag: "🇨🇴",
    phoneCode: "+57",
    disabled: true,
  },
  {
    code: "PE",
    name: "Peru",
    flag: "🇵🇪",
    phoneCode: "+51",
    disabled: true,
  },
  {
    code: "MX",
    name: "Mexico",
    flag: "🇲🇽",
    phoneCode: "+52",
    disabled: true,
  },
  {
    code: "RU",
    name: "Russia",
    flag: "🇷🇺",
    phoneCode: "+7",
    disabled: true,
  },
  {
    code: "UA",
    name: "Ukraine",
    flag: "🇺🇦",
    phoneCode: "+380",
    disabled: true,
  },
  {
    code: "PL",
    name: "Poland",
    flag: "🇵🇱",
    phoneCode: "+48",
    disabled: true,
  },
  {
    code: "CZ",
    name: "Czech Republic",
    flag: "🇨🇿",
    phoneCode: "+420",
    disabled: true,
  },
  {
    code: "HU",
    name: "Hungary",
    flag: "🇭🇺",
    phoneCode: "+36",
    disabled: true,
  },
  {
    code: "RO",
    name: "Romania",
    flag: "🇷🇴",
    phoneCode: "+40",
    disabled: true,
  },
  {
    code: "BG",
    name: "Bulgaria",
    flag: "🇧🇬",
    phoneCode: "+359",
    disabled: true,
  },
  {
    code: "HR",
    name: "Croatia",
    flag: "🇭🇷",
    phoneCode: "+385",
    disabled: true,
  },
  {
    code: "SI",
    name: "Slovenia",
    flag: "🇸🇮",
    phoneCode: "+386",
    disabled: true,
  },
  {
    code: "SK",
    name: "Slovakia",
    flag: "🇸🇰",
    phoneCode: "+421",
    disabled: true,
  },
  {
    code: "LT",
    name: "Lithuania",
    flag: "🇱🇹",
    phoneCode: "+370",
    disabled: true,
  },
  {
    code: "LV",
    name: "Latvia",
    flag: "🇱🇻",
    phoneCode: "+371",
    disabled: true,
  },
  {
    code: "EE",
    name: "Estonia",
    flag: "🇪🇪",
    phoneCode: "+372",
    disabled: true,
  },
]

// Get Pakistan as default
export const defaultCountryCode = countryCodes.find(
  (country) => country.code === "PK"
)!

// Helper function to format phone number with country code
export function formatPhoneNumber(
  countryCode: string,
  phoneNumber: string
): string {
  // Remove any existing country code from phone number
  const cleanNumber = phoneNumber.replace(/^\+\d+/, "")
  return `${countryCode}${cleanNumber}`
}

// Helper function to parse phone number and extract country code and number
export function parsePhoneNumber(fullPhoneNumber: string): {
  countryCode: string
  phoneNumber: string
} {
  const country = countryCodes.find((country) =>
    fullPhoneNumber.startsWith(country.phoneCode)
  )

  if (country) {
    return {
      countryCode: country.phoneCode,
      phoneNumber: fullPhoneNumber.replace(country.phoneCode, ""),
    }
  }

  // Default to Pakistan if no country code found
  return {
    countryCode: "+92",
    phoneNumber: fullPhoneNumber,
  }
}
