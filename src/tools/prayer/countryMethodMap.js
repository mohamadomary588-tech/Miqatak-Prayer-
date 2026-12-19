const COUNTRY_TO_METHOD = {
  SA: "UmmAlQura",
  OM: "UmmAlQura",
  YE: "UmmAlQura",
  BH: "UmmAlQura",
  AE: "Dubai",
  QA: "Qatar",
  KW: "Kuwait",
  EG: "Egyptian",
  SY: "Egyptian",
  SD: "Egyptian",
  LB: "Egyptian",
  JO: "Egyptian",
  LY: "Egyptian",
  IQ: "Egyptian",
  TR: "Turkey",
  PK: "Karachi",
  IN: "Karachi",
  BD: "Karachi",
  AF: "Karachi",
  SG: "Singapore",
  MY: "Singapore",
  BN: "Singapore",
  ID: "Singapore",
  US: "NorthAmerica",
  CA: "NorthAmerica",
  GB: "MoonsightingCommittee",
  IE: "MoonsightingCommittee",
};

export function getDefaultMethodForCountry(countryCode) {
  if (typeof countryCode !== "string") return "MuslimWorldLeague";
  const normalized = countryCode.trim().toUpperCase();
  return COUNTRY_TO_METHOD[normalized] ?? "MuslimWorldLeague";
}
