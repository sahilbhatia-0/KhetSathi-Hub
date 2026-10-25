import { Router, type IRouter } from "express";
import {
  GetCropAdviceBody,
  GetCropAdviceResponse,
  GetWeatherQueryParams,
  GetWeatherResponse,
  ListCropGuidesResponse,
  SearchMandiPricesQueryParams,
  SearchMandiPricesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const cropGuides = [
  {
    id: "rice",
    nameEnglish: "Rice",
    nameHindi: "धान",
    seasonEnglish: "Kharif; usually sown with the monsoon (timing varies by region).",
    seasonHindi: "खरीफ; आमतौर पर मानसून के साथ बोया जाता है (समय क्षेत्र के अनुसार बदलता है)।",
    soilEnglish: "Clay or clay-loam soils that hold water are common; local varieties and drainage matter.",
    soilHindi: "पानी रोकने वाली चिकनी या दोमट मिट्टी आम है; किस्म और जल निकास भी महत्वपूर्ण हैं।",
    irrigationEnglish: "Keep water availability steady during establishment; avoid unnecessary standing water where local practice allows.",
    irrigationHindi: "शुरुआती बढ़वार में पानी उपलब्ध रखें; जहाँ स्थानीय तरीके अनुमति दें, अनावश्यक जलभराव से बचें।",
    harvestEnglish: "Harvest when most grains have turned golden and firm; dry grain safely before storage.",
    harvestHindi: "जब अधिकतर बालियाँ सुनहरी और दाने कड़े हों तब कटाई करें; भंडारण से पहले अनाज अच्छी तरह सुखाएँ।",
  },
  {
    id: "wheat",
    nameEnglish: "Wheat",
    nameHindi: "गेहूँ",
    seasonEnglish: "Rabi; commonly sown after the monsoon, with timing depending on local temperatures.",
    seasonHindi: "रबी; आमतौर पर मानसून के बाद बोया जाता है, समय स्थानीय तापमान पर निर्भर करता है।",
    soilEnglish: "Well-drained loam to clay-loam soil is commonly suitable.",
    soilHindi: "अच्छे जल निकास वाली दोमट से चिकनी-दोमट मिट्टी आमतौर पर उपयुक्त होती है।",
    irrigationEnglish: "Plan irrigation around crop stage and soil moisture; avoid waterlogging.",
    irrigationHindi: "फसल की अवस्था और मिट्टी की नमी के अनुसार सिंचाई करें; जलभराव से बचें।",
    harvestEnglish: "Harvest when plants are dry and the grain is firm; check local grain moisture guidance.",
    harvestHindi: "पौधे सूखे और दाने कड़े होने पर कटाई करें; स्थानीय नमी संबंधी सलाह देखें।",
  },
  {
    id: "maize",
    nameEnglish: "Maize",
    nameHindi: "मक्का",
    seasonEnglish: "Grown in Kharif, Rabi, or spring in different regions; use the locally recommended sowing window.",
    seasonHindi: "अलग-अलग क्षेत्रों में खरीफ, रबी या वसंत में उगाया जाता है; स्थानीय सुझाया गया समय अपनाएँ।",
    soilEnglish: "Fertile, well-drained loam supports growth; avoid fields with standing water.",
    soilHindi: "उपजाऊ और अच्छे जल निकास वाली दोमट मिट्टी बढ़वार के लिए अच्छी है; जलभराव से बचें।",
    irrigationEnglish: "Pay attention to soil moisture around flowering and grain filling; adjust to rainfall.",
    irrigationHindi: "फूल आने और दाना भरने के समय मिट्टी की नमी पर ध्यान दें; वर्षा के अनुसार सिंचाई करें।",
    harvestEnglish: "Harvest when husks are dry and kernels are firm; dry cobs before storage.",
    harvestHindi: "भुट्टे के छिलके सूखने और दाने कड़े होने पर कटाई करें; भंडारण से पहले भुट्टे सुखाएँ।",
  },
  {
    id: "cotton",
    nameEnglish: "Cotton",
    nameHindi: "कपास",
    seasonEnglish: "Kharif; sowing and picking windows vary substantially by state and variety.",
    seasonHindi: "खरीफ; बुवाई और चुनाई का समय राज्य और किस्म के अनुसार काफी बदलता है।",
    soilEnglish: "Deep, well-drained black or loamy soils are used in many cotton-growing areas.",
    soilHindi: "कई कपास क्षेत्रों में गहरी, अच्छे जल निकास वाली काली या दोमट मिट्टी का उपयोग होता है।",
    irrigationEnglish: "Avoid waterlogging and follow local moisture guidance, especially during flowering and boll development.",
    irrigationHindi: "जलभराव से बचें और स्थानीय नमी सलाह अपनाएँ, खासकर फूल और टिंडे बनने के समय।",
    harvestEnglish: "Pick fully opened, dry bolls in stages; keep harvested cotton clean and dry.",
    harvestHindi: "पूरी तरह खुले और सूखे टिंडों को चरणों में चुनें; चुनी हुई कपास साफ़ और सूखी रखें।",
  },
  {
    id: "chickpea",
    nameEnglish: "Chickpea",
    nameHindi: "चना",
    seasonEnglish: "Rabi; generally sown after the monsoon when conditions suit the local variety.",
    seasonHindi: "रबी; आमतौर पर मानसून के बाद, स्थानीय किस्म के अनुकूल परिस्थितियों में बोया जाता है।",
    soilEnglish: "Well-drained loam to black soils are commonly used; prolonged waterlogging is harmful.",
    soilHindi: "अच्छे जल निकास वाली दोमट से काली मिट्टी आम है; लंबे समय का जलभराव नुकसानदेह है।",
    irrigationEnglish: "The crop often needs limited irrigation; check soil moisture and local recommendations before watering.",
    irrigationHindi: "इस फसल को अक्सर सीमित सिंचाई की ज़रूरत होती है; पानी देने से पहले नमी और स्थानीय सलाह जाँचें।",
    harvestEnglish: "Harvest when plants and pods are dry; dry seed before storage.",
    harvestHindi: "पौधे और फलियाँ सूखने पर कटाई करें; भंडारण से पहले बीज सुखाएँ।",
  },
  {
    id: "mustard",
    nameEnglish: "Mustard",
    nameHindi: "सरसों",
    seasonEnglish: "Rabi; sowing time depends on the local climate and variety.",
    seasonHindi: "रबी; बुवाई का समय स्थानीय जलवायु और किस्म पर निर्भर करता है।",
    soilEnglish: "Well-drained loam is commonly suitable; avoid poorly drained plots.",
    soilHindi: "अच्छे जल निकास वाली दोमट मिट्टी आमतौर पर उपयुक्त है; खराब निकास वाले खेतों से बचें।",
    irrigationEnglish: "Use rainfall and soil moisture to guide watering, particularly around flowering and pod formation.",
    irrigationHindi: "सिंचाई तय करने के लिए वर्षा और मिट्टी की नमी देखें, विशेषकर फूल और फली बनने के समय।",
    harvestEnglish: "Harvest when most pods turn yellow-brown but before they shatter; dry before threshing.",
    harvestHindi: "जब अधिकतर फलियाँ पीली-भूरी हों, पर बिखरने से पहले, तब कटाई करें; मड़ाई से पहले सुखाएँ।",
  },
  {
    id: "soybean",
    nameEnglish: "Soybean",
    nameHindi: "सोयाबीन",
    seasonEnglish: "Kharif; sow with dependable monsoon moisture within the local recommended window.",
    seasonHindi: "खरीफ; स्थानीय सुझाए गए समय में भरोसेमंद मानसूनी नमी के साथ बोएँ।",
    soilEnglish: "Well-drained loam soils are preferred; standing water can damage the crop.",
    soilHindi: "अच्छे जल निकास वाली दोमट मिट्टी बेहतर है; ठहरा हुआ पानी फसल को नुकसान पहुँचा सकता है।",
    irrigationEnglish: "Use rainfall and field moisture to guide irrigation; avoid waterlogging.",
    irrigationHindi: "सिंचाई के लिए वर्षा और खेत की नमी देखें; जलभराव से बचें।",
    harvestEnglish: "Harvest when most leaves have fallen and pods are brown; dry seed before storage.",
    harvestHindi: "जब अधिकतर पत्तियाँ गिर जाएँ और फलियाँ भूरी हों तब कटाई करें; भंडारण से पहले बीज सुखाएँ।",
  },
  {
    id: "tomato",
    nameEnglish: "Tomato",
    nameHindi: "टमाटर",
    seasonEnglish: "Can be grown in several seasons; choose a local variety and planting window for your area.",
    seasonHindi: "कई मौसमों में उगाया जा सकता है; अपने क्षेत्र के लिए स्थानीय किस्म और बुवाई समय चुनें।",
    soilEnglish: "Well-drained, fertile loam with organic matter is commonly suitable.",
    soilHindi: "जैविक पदार्थ वाली उपजाऊ और अच्छे जल निकास वाली दोमट मिट्टी आमतौर पर उपयुक्त है।",
    irrigationEnglish: "Water evenly near the soil and avoid long dry or waterlogged periods.",
    irrigationHindi: "मिट्टी के पास समान रूप से पानी दें और लंबे सूखे या जलभराव से बचें।",
    harvestEnglish: "Pick at the maturity stage needed for local transport or use; handle fruit gently.",
    harvestHindi: "स्थानीय परिवहन या उपयोग के अनुसार पकने पर फल तोड़ें; फलों को सावधानी से संभालें।",
  },
];

const cropById = new Map(cropGuides.map((crop) => [crop.id, crop]));

router.get("/crop-guides", (_req, res): void => {
  res.json(ListCropGuidesResponse.parse(cropGuides));
});

router.post("/crop-advice", (req, res): void => {
  const parsed = GetCropAdviceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a crop and describe the problem in a few words." });
    return;
  }

  const crop = cropById.get(parsed.data.cropId);
  if (!crop) {
    res.status(400).json({ error: "Please choose one of the listed crops." });
    return;
  }

  const description = parsed.data.description.toLowerCase();
  const severe = /rapid|quickly|severe|entire field|whole field|dying|dead|spreading|बहुत तेजी|तेजी से|पूरा खेत|सूख रहा|मर रहा/.test(description);
  const hasYellowing = /yellow|pale|wilting|wilt|droop|पीला|पीलापन|मुरझा|झुक/.test(description);
  const hasSpots = /spot|spots|blotch|patch|दाग|धब्बा|धब्बे/.test(description);
  const hasPests = /insect|pest|worm|caterpillar|aphid|bug|कीट|कीड़ा|इल्ली/.test(description);
  let guidance;
  if (hasYellowing) {
    guidance = {
      titleEnglish: "Check the plant and soil first",
      titleHindi: "पहले पौधे और मिट्टी की जाँच करें",
      messageEnglish: `Yellowing or wilting in ${crop.nameEnglish} can have several causes; a description alone cannot identify the cause.`,
      messageHindi: `${crop.nameHindi} में पीलापन या मुरझाना कई कारणों से हो सकता है; केवल विवरण से कारण की पहचान नहीं हो सकती।`,
      stepsEnglish: [
        "Check whether the soil is unusually dry or staying wet, and note which leaves are affected.",
        "Look for changes in a few plants or across the whole field; take clear photos.",
        "Avoid applying a pesticide or fertilizer until the cause has been checked.",
      ],
      stepsHindi: [
        "देखें कि मिट्टी बहुत सूखी है या लगातार गीली; प्रभावित पत्तियों पर ध्यान दें।",
        "कुछ पौधों या पूरे खेत में बदलाव देखें और साफ़ तस्वीरें लें।",
        "कारण की जाँच से पहले कीटनाशक या खाद न डालें।",
      ],
    };
  } else if (hasSpots) {
    guidance = {
      titleEnglish: "Record where the spots appear",
      titleHindi: "धब्बे कहाँ हैं, यह दर्ज करें",
      messageEnglish: `Leaf or fruit spots on ${crop.nameEnglish} can have different causes. Their spread and appearance help an expert assess them.`,
      messageHindi: `${crop.nameHindi} की पत्तियों या फलों के धब्बों के कई कारण हो सकते हैं। उनका फैलाव और रूप विशेषज्ञ को जाँच में मदद करता है।`,
      stepsEnglish: [
        "Photograph both sides of an affected leaf and a healthy leaf for comparison.",
        "Note when the spots began, recent rain, and whether new plants are affected.",
        "Avoid spraying until the cause has been identified.",
      ],
      stepsHindi: [
        "तुलना के लिए प्रभावित और स्वस्थ पत्ती के दोनों तरफ़ की तस्वीर लें।",
        "धब्बे कब शुरू हुए, हाल की बारिश और नए पौधों पर असर नोट करें।",
        "कारण की पहचान से पहले छिड़काव न करें।",
      ],
    };
  } else if (hasPests) {
    guidance = {
      titleEnglish: "Observe the pest before acting",
      titleHindi: "कार्रवाई से पहले कीट को ध्यान से देखें",
      messageEnglish: `Different insects affect ${crop.nameEnglish} in different ways. A clear photo and a count on several plants can help identify the issue.`,
      messageHindi: `अलग-अलग कीट ${crop.nameHindi} को अलग तरह से प्रभावित करते हैं। साफ़ तस्वीर और कई पौधों पर उनकी संख्या पहचान में मदद कर सकती है।`,
      stepsEnglish: [
        "Check the upper and lower sides of leaves on several plants.",
        "Take a close photo and note roughly how many plants are affected.",
        "Do not use a pesticide without confirming the pest and the locally approved advice.",
      ],
      stepsHindi: [
        "कई पौधों की पत्तियों के ऊपर और नीचे की तरफ़ देखें।",
        "पास से साफ़ तस्वीर लें और प्रभावित पौधों की अनुमानित संख्या लिखें।",
        "कीट की पुष्टि और स्थानीय स्वीकृत सलाह के बिना कीटनाशक न इस्तेमाल करें।",
      ],
    };
  } else {
    guidance = {
      titleEnglish: "Gather a few details for a reliable diagnosis",
      titleHindi: "सही पहचान के लिए कुछ जानकारी जुटाएँ",
      messageEnglish: `Several issues can look alike in ${crop.nameEnglish}; a local crop expert can assess the plants and field conditions.`,
      messageHindi: `${crop.nameHindi} में कई समस्याएँ एक जैसी दिख सकती हैं; स्थानीय कृषि विशेषज्ञ पौधों और खेत की स्थिति देखकर सलाह दे सकते हैं।`,
      stepsEnglish: [
        "Take clear photos of the whole plant and the affected part.",
        "Note when the issue started, how quickly it is changing, and how many plants are affected.",
        "Avoid applying a treatment until the cause has been identified.",
      ],
      stepsHindi: [
        "पूरे पौधे और प्रभावित हिस्से की साफ़ तस्वीरें लें।",
        "समस्या कब शुरू हुई, कितनी तेज़ी से बदल रही है और कितने पौधे प्रभावित हैं—लिखें।",
        "कारण की पहचान से पहले कोई उपचार न करें।",
      ],
    };
  }

  const result = {
    ...guidance,
    consultExpert: severe || (!hasYellowing && !hasSpots && !hasPests),
    expertMessageEnglish: severe
      ? "The problem sounds like it may be spreading quickly or affecting many plants. Contact your nearest Krishi Vigyan Kendra (KVK) or agricultural officer promptly."
      : "If the problem spreads, gets worse, or remains unclear, show the photos to your local Krishi Vigyan Kendra (KVK) or agricultural officer.",
    expertMessageHindi: severe
      ? "समस्या तेज़ी से फैलती या कई पौधों को प्रभावित करती लग रही है। जल्द ही नज़दीकी कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी से संपर्क करें।"
      : "यदि समस्या फैले, बढ़े या स्पष्ट न हो, तो तस्वीरें स्थानीय कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी को दिखाएँ।",
    disclaimerEnglish: "General observation tips only; this is not a diagnosis or a treatment recommendation.",
    disclaimerHindi: "यह केवल सामान्य निरीक्षण की सलाह है; यह निदान या उपचार की सिफ़ारिश नहीं है।",
  };
  res.json(GetCropAdviceResponse.parse(result));
});

function weatherCondition(code: number): { english: string; hindi: string } {
  if (code === 0) return { english: "Clear sky", hindi: "साफ़ आसमान" };
  if (code === 1) return { english: "Mainly clear", hindi: "अधिकतर साफ़" };
  if (code === 2) return { english: "Partly cloudy", hindi: "आंशिक बादल" };
  if (code === 3) return { english: "Overcast", hindi: "बादल छाए हुए" };
  if (code === 45 || code === 48) return { english: "Fog", hindi: "कोहरा" };
  if ([51, 53, 55, 56, 57].includes(code)) return { english: "Drizzle", hindi: "बूँदाबाँदी" };
  if ([61, 63, 65, 66, 67].includes(code)) return { english: "Rain", hindi: "बारिश" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { english: "Snow", hindi: "बर्फ़बारी" };
  if ([80, 81, 82].includes(code)) return { english: "Rain showers", hindi: "बारिश की बौछारें" };
  if ([95, 96, 99].includes(code)) return { english: "Thunderstorm", hindi: "आँधी-तूफ़ान" };
  return { english: "Conditions unavailable", hindi: "मौसम की स्थिति उपलब्ध नहीं" };
}

router.get("/weather", async (req, res): Promise<void> => {
  const parsed = GetWeatherQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a city name to look up its weather." });
    return;
  }

  try {
    const locationInput = parsed.data.location.trim();
    const coordinates = locationInput.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    let latitude: number;
    let longitude: number;
    let locationName = locationInput;

    if (coordinates) {
      latitude = Number(coordinates[1]);
      longitude = Number(coordinates[2]);
      if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        res.status(400).json({ error: "Those map coordinates are not valid." });
        return;
      }
    } else {
      const geocodingUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
      geocodingUrl.searchParams.set("name", locationInput);
      geocodingUrl.searchParams.set("count", "1");
      geocodingUrl.searchParams.set("language", "en");
      geocodingUrl.searchParams.set("format", "json");
      geocodingUrl.searchParams.set("countryCode", "IN");
      const geocodingResponse = await fetch(geocodingUrl, { signal: AbortSignal.timeout(10000) });
      if (!geocodingResponse.ok) throw new Error(`Geocoding returned ${geocodingResponse.status}`);
      const geocodingData = await geocodingResponse.json() as {
        results?: Array<{ name: string; admin1?: string; latitude: number; longitude: number }>;
      };
      const result = geocodingData.results?.[0];
      if (!result) {
        res.status(404).json({ error: "No matching Indian city was found. Try another spelling." });
        return;
      }
      latitude = result.latitude;
      longitude = result.longitude;
      locationName = result.admin1 ? `${result.name}, ${result.admin1}` : result.name;
    }

    const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    forecastUrl.searchParams.set("latitude", String(latitude));
    forecastUrl.searchParams.set("longitude", String(longitude));
    forecastUrl.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m");
    forecastUrl.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max");
    forecastUrl.searchParams.set("timezone", "auto");
    forecastUrl.searchParams.set("forecast_days", "5");
    const weatherResponse = await fetch(forecastUrl, { signal: AbortSignal.timeout(10000) });
    if (!weatherResponse.ok) throw new Error(`Forecast returned ${weatherResponse.status}`);
    const weather = await weatherResponse.json() as {
      current?: {
        time: string;
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: number[];
      };
    };
    if (!weather.current || !weather.daily) throw new Error("The forecast response was incomplete");
    const report = {
      location: locationName,
      conditionEnglish: weatherCondition(weather.current.weather_code).english,
      conditionHindi: weatherCondition(weather.current.weather_code).hindi,
      temperatureCelsius: weather.current.temperature_2m,
      feelsLikeCelsius: weather.current.apparent_temperature,
      humidityPercent: weather.current.relative_humidity_2m,
      windKph: weather.current.wind_speed_10m,
      observedAt: weather.current.time,
      forecast: weather.daily.time.map((date, index) => {
        const condition = weatherCondition(weather.daily!.weather_code[index]);
        return {
          date,
          conditionEnglish: condition.english,
          conditionHindi: condition.hindi,
          minCelsius: weather.daily!.temperature_2m_min[index],
          maxCelsius: weather.daily!.temperature_2m_max[index],
          rainChancePercent: weather.daily!.precipitation_probability_max[index],
        };
      }),
      source: "Open-Meteo",
    };
    res.json(GetWeatherResponse.parse(report));
  } catch (error) {
    req.log.warn({ err: error }, "Weather provider request failed");
    res.status(502).json({ error: "Live weather is temporarily unavailable. Please try again shortly." });
  }
});

const hindiCropNames: Record<string, string> = {
  "धान": "rice",
  "गेहूँ": "wheat",
  "मक्का": "maize",
  "कपास": "cotton",
  "चना": "chickpea",
  "सरसों": "mustard",
  "सोयाबीन": "soybean",
  "टमाटर": "tomato",
};

router.get("/mandi-prices", async (req, res): Promise<void> => {
  const parsed = SearchMandiPricesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a crop name to search mandi prices." });
    return;
  }

  const source = "Government of India data.gov.in — AGMARKNET";
  const unavailableMessage = "Live mandi prices are unavailable right now. No unverified prices are shown. Please check with your local mandi.";
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey) {
    res.json(SearchMandiPricesResponse.parse({
      status: "unavailable",
      message: unavailableMessage,
      source,
      records: [],
    }));
    return;
  }

  try {
    const priceUrl = new URL("https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070");
    priceUrl.searchParams.set("api-key", apiKey);
    priceUrl.searchParams.set("format", "json");
    priceUrl.searchParams.set("limit", "50");
    const queryCrop = parsed.data.crop.trim();
    priceUrl.searchParams.set("filters[commodity]", hindiCropNames[queryCrop] ?? queryCrop);
    if (parsed.data.market?.trim()) {
      priceUrl.searchParams.set("filters[market]", parsed.data.market.trim());
    }
    const priceResponse = await fetch(priceUrl, { signal: AbortSignal.timeout(10000) });
    if (!priceResponse.ok) throw new Error(`Government data service returned ${priceResponse.status}`);
    const result = await priceResponse.json() as {
      records?: Array<Record<string, string | undefined>>;
    };
    const records = (result.records ?? []).flatMap((record) => {
      const minimumPrice = Number(record.min_price);
      const maximumPrice = Number(record.max_price);
      const modalPrice = Number(record.modal_price);
      if (![minimumPrice, maximumPrice, modalPrice].every(Number.isFinite)) return [];
      return [{
        crop: record.commodity ?? parsed.data.crop.trim(),
        market: record.market ?? "—",
        district: record.district ?? "—",
        state: record.state ?? "—",
        variety: record.variety ?? "—",
        unit: "₹/quintal",
        minimumPrice,
        maximumPrice,
        modalPrice,
        updatedDate: record.arrival_date ?? "—",
      }];
    });
    res.json(SearchMandiPricesResponse.parse({
      status: records.length ? "live" : "unavailable",
      message: records.length
        ? `Showing ${records.length} official record${records.length === 1 ? "" : "s"} from the government mandi data feed.`
        : "No matching official records were returned. Try a different crop or market.",
      source,
      records,
    }));
  } catch (error) {
    req.log.warn({ err: error }, "Government mandi prices request failed");
    res.status(502).json({ error: "Official mandi prices could not be reached. Please try again later." });
  }
});

export default router;
