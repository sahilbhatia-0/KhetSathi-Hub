export interface MandiReferenceRecord {
  id: string;
  crop: string;
  cropHindi: string;
  aliases?: string[];
  unit: string;
  minimumPrice?: number;
  maximumPrice?: number;
  modalPrice: number;
  reportingDate: string;
  reportingDateHindi: string;
  region: "himachal-pradesh" | "all-india";
  state: string;
  sourceName: string;
  sourceUrl: string;
}

export const MANDI_REFERENCE_NOTICE = {
  en: "Actual mandi rates may vary by location and date.",
  hi: "वास्तविक मंडी भाव स्थान और तारीख़ के अनुसार बदल सकते हैं।",
};

export const HIMACHAL_REFERENCE_META = {
  titleEn: "Himachal Pradesh Reference Prices",
  titleHi: "हिमाचल प्रदेश संदर्भ भाव",
  reportingDate: "24 December 2026",
  reportingDateHindi: "24 दिसंबर 2026",
  unit: "₹/quintal",
  sourceName: "farmer.in — Himachal Pradesh Mandi Bhav",
  sourceUrl: "https://farmer.in/mandi-bhav/state/himachal-pradesh/",
};

export const ALL_INDIA_REFERENCE_META = {
  titleEn: "All-India Reference Prices",
  titleHi: "अखिल भारतीय संदर्भ भाव",
  reportingDate: "26 December 2026",
  reportingDateHindi: "26 दिसंबर 2026",
  unit: "₹/quintal",
  sourceName: "farmer.in — Mandi Bhav",
  sourceUrl: "https://farmer.in/mandi-bhav/",
};

export const HIMACHAL_MANDI_REFERENCE_PRICES: MandiReferenceRecord[] = [
  {
    id: "hp-cauliflower",
    crop: "Cauliflower",
    cropHindi: "फूलगोभी",
    aliases: ["gobhi", "phool gobhi"],
    unit: "₹/quintal",
    minimumPrice: 1000,
    maximumPrice: 3000,
    modalPrice: 2050,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
  {
    id: "hp-onion",
    crop: "Onion",
    cropHindi: "प्याज़",
    aliases: ["pyaz", "pyaaz"],
    unit: "₹/quintal",
    minimumPrice: 1700,
    maximumPrice: 3500,
    modalPrice: 2900,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
  {
    id: "hp-capsicum",
    crop: "Capsicum",
    cropHindi: "शिमला मिर्च",
    aliases: ["shimla mirch", "bell pepper"],
    unit: "₹/quintal",
    minimumPrice: 1600,
    maximumPrice: 5000,
    modalPrice: 2900,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
  {
    id: "hp-potato",
    crop: "Potato",
    cropHindi: "आलू",
    aliases: ["aloo", "alu"],
    unit: "₹/quintal",
    minimumPrice: 300,
    maximumPrice: 1700,
    modalPrice: 1050,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
  {
    id: "hp-cabbage",
    crop: "Cabbage",
    cropHindi: "पत्तागोभी",
    aliases: ["patta gobhi", "band gobhi"],
    unit: "₹/quintal",
    minimumPrice: 500,
    maximumPrice: 1800,
    modalPrice: 1100,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
  {
    id: "hp-ginger",
    crop: "Ginger",
    cropHindi: "अदरक",
    aliases: ["adrak"],
    unit: "₹/quintal",
    minimumPrice: 7000,
    maximumPrice: 9500,
    modalPrice: 7800,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
  {
    id: "hp-carrot",
    crop: "Carrot",
    cropHindi: "गाजर",
    aliases: ["gajar"],
    unit: "₹/quintal",
    minimumPrice: 1800,
    maximumPrice: 2600,
    modalPrice: 2250,
    reportingDate: HIMACHAL_REFERENCE_META.reportingDate,
    reportingDateHindi: HIMACHAL_REFERENCE_META.reportingDateHindi,
    region: "himachal-pradesh",
    state: "Himachal Pradesh",
    sourceName: HIMACHAL_REFERENCE_META.sourceName,
    sourceUrl: HIMACHAL_REFERENCE_META.sourceUrl,
  },
];

export const ALL_INDIA_MANDI_REFERENCE_PRICES: MandiReferenceRecord[] = [
  {
    id: "in-wheat",
    crop: "Wheat",
    cropHindi: "गेहूँ",
    aliases: ["gehu", "gehun"],
    unit: "₹/quintal",
    modalPrice: 2735,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-paddy",
    crop: "Paddy",
    cropHindi: "धान",
    aliases: ["rice", "dhan", "chawal"],
    unit: "₹/quintal",
    modalPrice: 3960,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-maize",
    crop: "Maize",
    cropHindi: "मक्का",
    aliases: ["corn", "makka"],
    unit: "₹/quintal",
    modalPrice: 2626,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-mustard",
    crop: "Mustard",
    cropHindi: "सरसों",
    aliases: ["sarson"],
    unit: "₹/quintal",
    modalPrice: 8054,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-soybean",
    crop: "Soybean",
    cropHindi: "सोयाबीन",
    aliases: ["soyabean", "soya"],
    unit: "₹/quintal",
    modalPrice: 7153,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-potato",
    crop: "Potato",
    cropHindi: "आलू",
    aliases: ["aloo", "alu"],
    unit: "₹/quintal",
    modalPrice: 1140,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-onion",
    crop: "Onion",
    cropHindi: "प्याज़",
    aliases: ["pyaz", "pyaaz"],
    unit: "₹/quintal",
    modalPrice: 3600,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-tomato",
    crop: "Tomato",
    cropHindi: "टमाटर",
    aliases: ["tamatar"],
    unit: "₹/quintal",
    modalPrice: 2100,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-cotton",
    crop: "Cotton",
    cropHindi: "कपास",
    aliases: ["kapas"],
    unit: "₹/quintal",
    modalPrice: 8300,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
  {
    id: "in-sugarcane",
    crop: "Sugarcane",
    cropHindi: "गन्ना",
    aliases: ["ganna"],
    unit: "₹/quintal",
    modalPrice: 350,
    reportingDate: ALL_INDIA_REFERENCE_META.reportingDate,
    reportingDateHindi: ALL_INDIA_REFERENCE_META.reportingDateHindi,
    region: "all-india",
    state: "All India",
    sourceName: ALL_INDIA_REFERENCE_META.sourceName,
    sourceUrl: ALL_INDIA_REFERENCE_META.sourceUrl,
  },
];

function matchesCropQuery(record: MandiReferenceRecord, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q || q === "all") return true;
  if (record.crop.toLowerCase().includes(q)) return true;
  if (record.cropHindi.toLowerCase().includes(q)) return true;
  if (record.aliases?.some((alias) => alias.toLowerCase().includes(q))) return true;
  return false;
}

export function getFilteredMandiReferenceData(params: {
  crop?: string;
  state?: string;
}) {
  const cropQuery = params.crop?.trim() ?? "";
  const stateQuery = params.state?.trim().toLowerCase() ?? "";

  const isAllStates = !stateQuery || stateQuery === "all" || stateQuery === "all india";
  const isHimachalSelected = stateQuery.includes("himachal");

  const himachalPradesh =
    isAllStates || isHimachalSelected
      ? HIMACHAL_MANDI_REFERENCE_PRICES.filter((item) => matchesCropQuery(item, cropQuery))
      : [];

  const allIndia = ALL_INDIA_MANDI_REFERENCE_PRICES.filter((item) =>
    matchesCropQuery(item, cropQuery),
  );

  return {
    isReference: true as const,
    notice: MANDI_REFERENCE_NOTICE.en,
    noticeHindi: MANDI_REFERENCE_NOTICE.hi,
    himachalMeta: HIMACHAL_REFERENCE_META,
    allIndiaMeta: ALL_INDIA_REFERENCE_META,
    stateFilterNote:
      !isAllStates && !isHimachalSelected
        ? `State-specific reference prices are currently stored for Himachal Pradesh only. Showing All-India reference prices below for ${params.state?.trim()}.`
        : null,
    stateFilterNoteHindi:
      !isAllStates && !isHimachalSelected
        ? `अभी राज्य-वार संदर्भ भाव केवल हिमाचल प्रदेश के लिए उपलब्ध हैं। ${params.state?.trim()} के लिए नीचे अखिल भारतीय संदर्भ भाव दिखाए जा रहे हैं।`
        : null,
    himachalPradesh,
    allIndia,
  };
}
