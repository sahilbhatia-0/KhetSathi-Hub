import { Router, type IRouter } from "express";
import {
  GetCropAdviceBody,
  GetCropAdviceResponse,
  GetWeatherResponse,
  ListCropGuidesResponse,
  SearchMandiPricesResponse,
} from "@workspace/api-zod";
import { z } from "zod";
import { createRateLimiter } from "../middlewares/rateLimit";
import { getFilteredMandiReferenceData } from "../data/mandiReferenceData";

const router: IRouter = Router();

const adviceLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 60,
  keyPrefix: "crop-advice",
});

const weatherLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 60,
  keyPrefix: "weather",
});

const mandiLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 45,
  keyPrefix: "mandi",
});

function sanitizeError(err: unknown): { name?: string; message: string } {
  const name = err instanceof Error ? err.name : undefined;
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  const redacted = raw
    .replace(/(api-key=)[^&\s]+/gi, "$1[REDACTED]")
    .replace(/(https?:\/\/[^\s?]+)\?[^\s]+/gi, "$1?[REDACTED]");
  return { name, message: redacted.slice(0, 240) };
}

function safeFinite(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

async function fetchWithRetry(url: URL, timeoutMs = 6_500): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (response.status >= 502 && response.status <= 504 && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }
      return response;
    } catch (err) {
      lastErr = err;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }
      throw lastErr;
    }
  }
  throw lastErr;
}

const cropGuides = [
  {
    id: "wheat",
    category: "cereals",
    nameEnglish: "Wheat",
    nameHindi: "गेहूँ",
    seasonEnglish: "Rabi; commonly sown October to December depending on local temperatures.",
    seasonHindi: "रबी; आमतौर पर अक्टूबर से दिसंबर के बीच स्थानीय तापमान के अनुसार बोया जाता है।",
    soilEnglish: "Well-drained loam to clay-loam soil is commonly suitable.",
    soilHindi: "अच्छे जल निकास वाली दोमट से चिकनी-दोमट मिट्टी आमतौर पर उपयुक्त होती है।",
    irrigationEnglish: "Plan 4–6 irrigations around crown root initiation, tillering, flowering, and grain filling; avoid waterlogging.",
    irrigationHindi: "जड़ बनते समय, कल्ले निकलते समय, फूल और दाने भरते समय 4–6 सिंचाई की योजना बनाएँ; जलभराव से बचें।",
    sowingEnglish: "Sow certified treated seeds in rows 20–22 cm apart at 4–5 cm depth after preparing a fine seedbed.",
    sowingHindi: "खेत अच्छे से तैयार कर 20–22 सेमी कतार की दूरी और 4–5 सेमी गहराई पर प्रमाणित उपचारित बीज बोएँ।",
    fertilizerEnglish: "Apply balanced nitrogen, phosphorus, and potash based on a Soil Health Card test; split nitrogen across basal and top-dressing stages.",
    fertilizerHindi: "मृदा स्वास्थ्य कार्ड जाँच के अनुसार संतुलित नाइट्रोजन, फॉस्फोरस और पोटाश दें; नाइट्रोजन को बुवाई और सिंचाई के बाद बाँटकर दें।",
    harvestEnglish: "Harvest when plants turn golden-dry and grain is firm; dry grain safely before storage.",
    harvestHindi: "पौधे सुनहरे सूखे और दाने कड़े होने पर कटाई करें; भंडारण से पहले अनाज अच्छी तरह सुखाएँ।",
    diseasesEnglish: "Yellow rust (stripe rust), loose smut, and aphids. Inspect leaves early and consult KVK if orange/yellow stripes appear.",
    diseasesHindi: "पीला रतुआ, कंडुआ रोग और माहू (चेपा)। पत्तियों की शुरुआती जाँच करें और पीली धारियाँ दिखने पर KVK से सलाह लें।",
  },
  {
    id: "rice",
    category: "cereals",
    nameEnglish: "Rice (Paddy)",
    nameHindi: "धान",
    seasonEnglish: "Kharif; nursery sown May–June and transplanted with the monsoon.",
    seasonHindi: "खरीफ; मई–जून में नर्सरी तैयार कर मानसून के साथ रोपाई की जाती है।",
    soilEnglish: "Clay or clay-loam soils that hold water are common; local varieties and drainage matter.",
    soilHindi: "पानी रोकने वाली चिकनी या दोमट मिट्टी आम है; स्थानीय किस्म और जल निकास भी महत्वपूर्ण हैं।",
    irrigationEnglish: "Keep shallow water during early establishment and flowering; drain before harvest.",
    irrigationHindi: "शुरुआती बढ़वार और फूल आते समय खेत में हल्का पानी बनाए रखें; कटाई से पहले पानी निकाल दें।",
    sowingEnglish: "Raise healthy seedlings in a nursery for 21–25 days, then transplant 2–3 seedlings per hill at 20×15 cm spacing.",
    sowingHindi: "21–25 दिन की स्वस्थ पौध तैयार कर 20×15 सेमी दूरी पर प्रति स्थान 2–3 पौधे रोपें।",
    fertilizerEnglish: "Incorporate farmyard manure before puddling and apply nitrogen in 3 split doses (basal, active tillering, panicle initiation).",
    fertilizerHindi: "खेत तैयारी में सड़ी गोबर खाद मिलाएँ और नाइट्रोजन को तीन हिस्सों (रोपाई, कल्ले और बाली बनते समय) में दें।",
    harvestEnglish: "Harvest when 80–85% of grains have turned golden and firm; dry grain safely to ~12% moisture.",
    harvestHindi: "जब 80–85% बालियाँ सुनहरी और दाने कड़े हों तब कटाई करें; भंडारण से पहले अच्छी तरह सुखाएँ।",
    diseasesEnglish: "Blast, bacterial leaf blight, and stem borer. Avoid excess urea and keep bunds weed-free.",
    diseasesHindi: "झोंका रोग (ब्लास्ट), जीवाणु झुलसा और तना छेदक। अधिक यूरिया से बचें और मेड़ें साफ़ रखें।",
  },
  {
    id: "maize",
    category: "cereals",
    nameEnglish: "Maize",
    nameHindi: "मक्का",
    seasonEnglish: "Widely grown in Kharif (May–July sowing in hills and plains) and spring/Rabi in some areas.",
    seasonHindi: "खरीफ में (पहाड़ों और मैदानों में मई–जुलाई बुवाई) और कुछ क्षेत्रों में रबी/वसंत में उगाया जाता है।",
    soilEnglish: "Fertile, well-drained loam supports strong growth; avoid fields with standing water.",
    soilHindi: "उपजाऊ और अच्छे जल निकास वाली दोमट मिट्टी बढ़वार के लिए अच्छी है; जलभराव से बचें।",
    irrigationEnglish: "Ensure moisture around knee-high, tasseling, and silking stages; drain excess rainwater promptly.",
    irrigationHindi: "घुटने तक ऊँचाई, मंजर और रेशे निकलते समय नमी बनाए रखें; बारिश का अतिरिक्त पानी तुरंत निकालें।",
    sowingEnglish: "Sow on ridges or flat beds at 60×20 cm spacing using locally suited hybrid or composite seed.",
    sowingHindi: "मेड़ों या समतल क्यारियों में स्थानीय उपयुक्त किस्म के बीज 60×20 सेमी की दूरी पर बोएँ।",
    fertilizerEnglish: "Mix well-rotted compost during land prep and apply basal phosphorus/potash with split nitrogen doses.",
    fertilizerHindi: "खेत तैयारी में गोबर खाद मिलाएँ और बुवाई पर फॉस्फोरस/पोटाश के साथ नाइट्रोजन की खुराक बाँटकर दें।",
    harvestEnglish: "Harvest when husks turn dry and kernels are hard; dry cobs well before shelling and storage.",
    harvestHindi: "भुट्टे के छिलके सूखने और दाने कड़े होने पर कटाई करें; मड़ाई और भंडारण से पहले भुट्टे सुखाएँ।",
    diseasesEnglish: "Turcicum leaf blight, banded leaf sheath blight, and fall armyworm. Check whorls early.",
    diseasesHindi: "पत्ती झुलसा और फॉल आर्मीवर्म (सुंडी)। पौधे की गोभ की शुरुआती जाँच करें।",
  },
  {
    id: "apple",
    category: "fruits_cash",
    nameEnglish: "Apple",
    nameHindi: "सेब",
    seasonEnglish: "Temperate hill orchards (Himachal Pradesh, Uttarakhand, J&K); planted in winter dormancy (Dec–Feb).",
    seasonHindi: "पहाड़ी बाग़बानी (हिमाचल प्रदेश, उत्तराखंड, जम्मू-कश्मीर); सर्दियों के सुप्त काल (दिसंबर–फरवरी) में रोपण।",
    soilEnglish: "Deep, well-drained loamy soil rich in organic matter (pH 5.8–6.8) on gentle hill slopes.",
    soilHindi: "हल्की ढलान वाली गहरी, उपजाऊ और अच्छे जल निकास वाली दोमट मिट्टी (pH 5.8–6.8) उपयुक्त है।",
    irrigationEnglish: "Provide steady moisture during flowering, fruit set, and fruit sizing; drip irrigation conserves hill water.",
    irrigationHindi: "फूल आने, फल लगने और फल बढ़ने के समय नियमित नमी दें; पहाड़ों में ड्रिप सिंचाई पानी बचाती है।",
    sowingEnglish: "Plant grafted saplings with proper pollinizer varieties (25–33% pollinizers) and train/prune annually in winter.",
    sowingHindi: "कलमी पौधों के साथ सही परागणकारी किस्में (25–33%) लगाएँ और हर सर्दी में कटाई-छँटाई करें।",
    fertilizerEnglish: "Apply well-rotted FYM and balanced NPK plus micronutrients (boron, zinc, calcium) based on soil/leaf test.",
    fertilizerHindi: "मिट्टी/पत्ती जाँच के आधार पर सड़ी गोबर खाद, संतुलित NPK और सूक्ष्म पोषक तत्व (बोरॉन, जिंक, कैल्शियम) दें।",
    harvestEnglish: "Pick fruits carefully with stems intact at proper colour and firmness; grade and cool promptly.",
    harvestHindi: "सही रंग और कठोरता आने पर डंठल सहित फल सावधानी से तोड़ें; ग्रेडिंग कर ठंडी जगह रखें।",
    diseasesEnglish: "Apple scab, premature leaf fall (Marssonina), powdery mildew, and woolly aphid. Follow state horticulture spray schedule.",
    diseasesHindi: "स्कैब, समय से पहले पत्ते झड़ना (मार्सोनिना), चूर्णिल आसिता और वूली एफिड। राज्य बाग़वानी विभाग की समय-सारणी अपनाएँ।",
  },
  {
    id: "potato",
    category: "vegetables",
    nameEnglish: "Potato",
    nameHindi: "आलू",
    seasonEnglish: "Plains: Oct–Nov (Rabi); Hills (Himachal): Mar–May (summer crop).",
    seasonHindi: "मैदानों में अक्टूबर–नवंबर (रबी); पहाड़ों (हिमाचल) में मार्च–मई (गर्मियों की फसल)।",
    soilEnglish: "Loose, well-drained sandy-loam or loam soil rich in organic matter; avoid heavy wet clay.",
    soilHindi: "जैविक खाद युक्त भुरभुरी, अच्छे जल निकास वाली बलुई-दोमट या दोमट मिट्टी; भारी गीली मिट्टी से बचें।",
    irrigationEnglish: "Give light, regular irrigations keeping ridges moist without flooding; stop watering 10–12 days before harvest.",
    irrigationHindi: "मेड़ों में हल्की नमी बनाए रखने के लिए नियमित सिंचाई करें; खुदाई से 10–12 दिन पहले पानी बंद कर दें।",
    sowingEnglish: "Plant healthy disease-free seed tubers on ridges 50–60 cm apart; earth up ridges at 25–30 days.",
    sowingHindi: "रोग-मुक्त स्वस्थ बीज कंद 50–60 सेमी दूरी की मेड़ों पर लगाएँ और 25–30 दिन पर मिट्टी चढ़ाएँ।",
    fertilizerEnglish: "Apply organic manure plus recommended phosphorus, potash (for tuber quality), and split nitrogen.",
    fertilizerHindi: "गोबर खाद के साथ अनुशंसित फॉस्फोरस, पोटाश (कंद की गुणवत्ता के लिए) और नाइट्रोजन दें।",
    harvestEnglish: "Harvest when haulms dry and tuber skin sets firmly; cure tubers in shade before grading.",
    harvestHindi: "पौधे सूखने और आलू का छिलका सख़्त होने पर खुदाई करें; ग्रेडिंग से पहले छाया में सुखाएँ।",
    diseasesEnglish: "Late blight, early blight, and viral mosaic. Monitor closely during cool, misty, or rainy weather.",
    diseasesHindi: "पछेती झुलसा, अगेती झुलसा और मोज़ेक रोग। ठंडे, कोहरे या बारिश वाले मौसम में रोज़ निरीक्षण करें।",
  },
  {
    id: "tomato",
    category: "vegetables",
    nameEnglish: "Tomato",
    nameHindi: "टमाटर",
    seasonEnglish: "Plains: autumn/spring; Himachal mid-hills: March–July (off-season cash crop).",
    seasonHindi: "मैदानों में शरद/वसंत; हिमाचल के मध्य पहाड़ी क्षेत्रों में मार्च–जुलाई (बेमौसमी नकदी फसल)।",
    soilEnglish: "Well-drained, fertile loam with organic matter is commonly suitable.",
    soilHindi: "जैविक पदार्थ वाली उपजाऊ और अच्छे जल निकास वाली दोमट मिट्टी आमतौर पर उपयुक्त है।",
    irrigationEnglish: "Water evenly near the soil/root zone and avoid sudden dry-to-wet swings that crack fruit.",
    irrigationHindi: "जड़ों के पास समान रूप से पानी दें; अचानक सूखे के बाद अधिक पानी से फल फट सकते हैं।",
    sowingEnglish: "Transplant 25–30 day healthy seedlings on raised beds; stake indeterminate hill varieties with bamboo/trellis.",
    sowingHindi: "25–30 दिन की स्वस्थ पौध उठी हुई क्यारियों में लगाएँ; बेल वाली पहाड़ी किस्मों को बांस/तार का सहारा दें।",
    fertilizerEnglish: "Mix compost before planting and apply balanced NPK with calcium and boron during flowering/fruiting.",
    fertilizerHindi: "रोपाई से पहले गोबर खाद मिलाएँ और फूल-फल बनते समय संतुलित NPK के साथ कैल्शियम-बोरॉन दें।",
    harvestEnglish: "Pick at breaker to ripe stage depending on local market distance; handle fruit gently in crates.",
    harvestHindi: "मंडी की दूरी के अनुसार अधपका या पका फल तोड़ें; क्रेट में सावधानी से पैक करें।",
    diseasesEnglish: "Early blight, late blight, buckeye rot, and fruit borer. Remove lower infected leaves and ensure airflow.",
    diseasesHindi: "अगेती/पछेती झुलसा, बकआई रॉट और फल छेदक सुंडी। नीचे की संक्रमित पत्तियाँ हटाएँ और हवा का संचार रखें।",
  },
  {
    id: "peas",
    category: "vegetables",
    nameEnglish: "Green Peas",
    nameHindi: "मटर",
    seasonEnglish: "Plains: Oct–Nov (Rabi); High hills (Kinnaur, Lahaul, Shimla): Apr–Jun & Sep–Oct.",
    seasonHindi: "मैदानों में अक्टूबर–नवंबर; ऊँचे पहाड़ों (किन्नौर, लाहौल, शिमला) में अप्रैल–जून व सितंबर–अक्टूबर।",
    soilEnglish: "Well-drained loamy soil; peas do not tolerate standing water or heavy acidic soils.",
    soilHindi: "अच्छे जल निकास वाली दोमट मिट्टी; मटर जलभराव या अधिक अम्लीय मिट्टी सहन नहीं करती।",
    irrigationEnglish: "Provide light irrigation at flowering and pod-filling stages if winter/spring rains are short.",
    irrigationHindi: "यदि बारिश कम हो तो फूल आने और फली भरते समय हल्की सिंचाई दें।",
    sowingEnglish: "Treat seed with Rhizobium culture before sowing in rows 30 cm apart.",
    sowingHindi: "बुवाई से पहले बीज को राइजोबियम कल्चर से उपचारित कर 30 सेमी की कतारों में बोएँ।",
    fertilizerEnglish: "Requires modest starter nitrogen, full phosphorus, and organic compost for strong root nodulation.",
    fertilizerHindi: "शुरुआती कम नाइट्रोजन, पूरा फॉस्फोरस और गोबर खाद जड़ों में गाँठें बनने में मदद करती है।",
    harvestEnglish: "Pick tender green pods regularly in 2–3 harvests before seeds turn starchy.",
    harvestHindi: "दाने सख़्त होने से पहले 2–3 बार में कोमल हरी फलियों की तुड़ाई करें।",
    diseasesEnglish: "Powdery mildew, Ascochyta blight, and pod borer. Sow timely and rotate crops.",
    diseasesHindi: "चूर्णिल आसिता (सफ़ेद पाउडर), झुलसा और फली छेदक। समय पर बुवाई और फसल चक्र अपनाएँ।",
  },
  {
    id: "ginger",
    category: "vegetables",
    nameEnglish: "Ginger",
    nameHindi: "अदरक",
    seasonEnglish: "Sown April–May in Himachal mid/low hills (Sirmaur, Solan, Bilaspur) before monsoon.",
    seasonHindi: "हिमाचल के निचले व मध्य पहाड़ों (सिरमौर, सोलन, बिलासपुर) में मानसून से पहले अप्रैल–मई में बुवाई।",
    soilEnglish: "Deep, loose, humus-rich sandy-loam with excellent drainage; raised beds prevent rhizome rot.",
    soilHindi: "गहरी, भुरभुरी, ह्यूमस युक्त बलुई-दोमट मिट्टी व उत्तम जल निकास; उठी हुई क्यारियाँ सड़न से बचाती हैं।",
    irrigationEnglish: "Keep soil moist until monsoon arrives; mulch beds with dry leaves to retain moisture and stop weeds.",
    irrigationHindi: "मानसून आने तक हल्की नमी रखें; सूखी पत्तियों की मल्चिंग से नमी बनी रहती है और खरपतवार रुकते हैं।",
    sowingEnglish: "Select plump, disease-free seed rhizomes (25–30 g each with 1–2 buds), treat safely, and plant on raised beds.",
    sowingHindi: "25–30 ग्राम के स्वस्थ, रोग-मुक्त बीज प्रकंद (1–2 आँखों वाले) उपचारित कर उठी क्यारियों में लगाएँ।",
    fertilizerEnglish: "Apply generous well-rotted FYM/compost and balanced potash/phosphorus for healthy rhizome weight.",
    fertilizerHindi: "अच्छे प्रकंद वजन के लिए भरपूर सड़ी गोबर खाद व संतुलित पोटाश और फॉस्फोरस दें।",
    harvestEnglish: "Harvest 7–9 months after planting when leaves turn yellow and dry.",
    harvestHindi: "7–9 महीने बाद जब पत्तियाँ पीली होकर सूखने लगें तब खुदाई करें।",
    diseasesEnglish: "Soft rot (rhizome rot) and bacterial wilt. Strict seed selection and drainage are the best protection.",
    diseasesHindi: "सॉफ्ट रॉट (प्रकंद सड़न) और जीवाणु मुरझान। स्वस्थ बीज चयन और अच्छा जल निकास सबसे बड़ा बचाव है।",
  },
  {
    id: "chickpea",
    category: "pulses_oilseeds",
    nameEnglish: "Chickpea (Chana)",
    nameHindi: "चना",
    seasonEnglish: "Rabi; generally sown Oct–Nov after the monsoon when conditions suit the local variety.",
    seasonHindi: "रबी; आमतौर पर मानसून के बाद अक्टूबर–नवंबर में स्थानीय किस्म के अनुकूल परिस्थितियों में बोया जाता है।",
    soilEnglish: "Well-drained loam to black soils are commonly used; prolonged waterlogging is harmful.",
    soilHindi: "अच्छे जल निकास वाली दोमट से काली मिट्टी आम है; लंबे समय का जलभराव नुकसानदेह है।",
    irrigationEnglish: "Needs limited irrigation; one light watering before flowering and one at pod development if soil is dry.",
    irrigationHindi: "सीमित सिंचाई चाहिए; मिट्टी सूखी हो तो फूल आने से पहले और फली बनते समय हल्की सिंचाई दें।",
    sowingEnglish: "Treat seed with Rhizobium and Trichoderma before sowing in rows 30 cm apart.",
    sowingHindi: "बुवाई से पहले बीज को राइजोबियम और ट्राइकोडर्मा से उपचारित कर 30 सेमी कतार में बोएँ।",
    fertilizerEnglish: "Apply basal phosphorus and sulphur with starter nitrogen; excess nitrogen causes leafy growth and fewer pods.",
    fertilizerHindi: "बुवाई पर फॉस्फोरस, सल्फर और हल्की नाइट्रोजन दें; अधिक नाइट्रोजन से पत्तियाँ बढ़ती हैं और फलियाँ कम लगती हैं।",
    harvestEnglish: "Harvest when plants and pods turn straw-brown and dry; dry seed safely before storage.",
    harvestHindi: "पौधे और फलियाँ सूखकर भूरी होने पर कटाई करें; भंडारण से पहले बीज सुखाएँ।",
    diseasesEnglish: "Wilt, Ascochyta blight, and gram pod borer (Helicoverpa). Nipping young shoots and pheromone traps help.",
    diseasesHindi: "उकठा रोग, झुलसा और फली छेदक सुंडी। समय पर निगरानी और फेरोमोन ट्रैप मददगार हैं।",
  },
  {
    id: "mustard",
    category: "pulses_oilseeds",
    nameEnglish: "Mustard",
    nameHindi: "सरसों",
    seasonEnglish: "Rabi; commonly sown late September to October depending on local climate.",
    seasonHindi: "रबी; स्थानीय जलवायु के अनुसार आमतौर पर सितंबर अंत से अक्टूबर में बोया जाता है।",
    soilEnglish: "Well-drained loam is commonly suitable; avoid poorly drained or waterlogged plots.",
    soilHindi: "अच्छे जल निकास वाली दोमट मिट्टी आमतौर पर उपयुक्त है; खराब निकास वाले खेतों से बचें।",
    irrigationEnglish: "Use rainfall and soil moisture to guide 1–2 light irrigations around branching and siliqua (pod) formation.",
    irrigationHindi: "शाखाएँ निकलते और फलियां बनते समय वर्षा व नमी देखकर 1–2 हल्की सिंचाई दें।",
    sowingEnglish: "Sow shallow (2–3 cm) in 30–45 cm rows and thin dense seedlings at 15–20 days.",
    sowingHindi: "30–45 सेमी की कतारों में 2–3 सेमी गहरा बोएँ और 15–20 दिन पर घने पौधों की छँटाई करें।",
    fertilizerEnglish: "Sulphur along with nitrogen and phosphorus helps boost oil content in mustard seed.",
    fertilizerHindi: "नाइट्रोजन और फॉस्फोरस के साथ सल्फर देने से दाने में तेल की मात्रा बढ़ती है।",
    harvestEnglish: "Harvest when 75–80% of pods turn yellow-brown before shattering; dry thoroughly before threshing.",
    harvestHindi: "जब 75–80% फलियाँ पीली-भूरी हों, पर चटकने से पहले कटाई करें; मड़ाई से पहले सुखाएँ।",
    diseasesEnglish: "Alternaria blight, white rust, and mustard aphid. Early sowing helps avoid severe late aphid attack.",
    diseasesHindi: "अल्टरनेरिया झुलसा, सफ़ेद रतुआ और माहू (चेपा)। समय पर बुवाई से देर के माहू से बचाव होता है।",
  },
  {
    id: "soybean",
    category: "pulses_oilseeds",
    nameEnglish: "Soybean",
    nameHindi: "सोयाबीन",
    seasonEnglish: "Kharif; sow with dependable monsoon moisture (June–July) within the local recommended window.",
    seasonHindi: "खरीफ; स्थानीय सुझाए गए समय (जून–जुलाई) में भरोसेमंद मानसूनी नमी के साथ बोएँ।",
    soilEnglish: "Well-drained loam soils are preferred; standing water can damage the crop.",
    soilHindi: "अच्छे जल निकास वाली दोमट मिट्टी बेहतर है; ठहरा हुआ पानी फसल को नुकसान पहुँचा सकता है।",
    irrigationEnglish: "Mostly rainfed; give protective irrigation during dry spells at flowering and pod filling.",
    irrigationHindi: "अधिकतर वर्षा आधारित; फूल और फली भरने के समय सूखा पड़ने पर बचाव सिंचाई दें।",
    sowingEnglish: "Inoculate seed with Bradyrhizobium culture and sow at 3–4 cm depth in 45 cm rows.",
    sowingHindi: "बीज को राइजोबियम कल्चर से उपचारित कर 45 सेमी कतार में 3–4 सेमी गहराई पर बोएँ।",
    fertilizerEnglish: "Needs basal phosphorus, potash, sulphur, and a small starter nitrogen dose.",
    fertilizerHindi: "बुवाई पर फॉस्फोरस, पोटाश, सल्फर और हल्की शुरुआती नाइट्रोजन की आवश्यकता होती है।",
    harvestEnglish: "Harvest when most leaves drop and pods turn brown; dry seed safely before storage.",
    harvestHindi: "जब अधिकतर पत्तियाँ गिर जाएँ और फलियाँ भूरी हों तब कटाई करें; भंडारण से पहले बीज सुखाएँ।",
    diseasesEnglish: "Yellow mosaic virus, rust, and girdle beetle. Remove infected plants early and manage whitefly vectors.",
    diseasesHindi: "पीला मोज़ेक, रतुआ और गर्डल बीटल। रोगग्रस्त पौधे समय पर निकालें।",
  },
  {
    id: "cotton",
    category: "fruits_cash",
    nameEnglish: "Cotton",
    nameHindi: "कपास",
    seasonEnglish: "Kharif; sowing and picking windows vary substantially by state and variety.",
    seasonHindi: "खरीफ; बुवाई और चुनाई का समय राज्य और किस्म के अनुसार काफी बदलता है।",
    soilEnglish: "Deep, well-drained black or loamy soils are used in many cotton-growing areas.",
    soilHindi: "कई कपास क्षेत्रों में गहरी, अच्छे जल निकास वाली काली या दोमट मिट्टी का उपयोग होता है।",
    irrigationEnglish: "Avoid waterlogging and follow local moisture guidance, especially during flowering and boll development.",
    irrigationHindi: "जलभराव से बचें और स्थानीय नमी सलाह अपनाएँ, खासकर फूल और टिंडे बनने के समय।",
    sowingEnglish: "Sow certified seed at proper spacing after pre-sowing moisture preparation.",
    sowingHindi: "पलेवा या पर्याप्त नमी के बाद उचित दूरी पर प्रमाणित बीज बोएँ।",
    fertilizerEnglish: "Use compost plus split nitrogen and recommended phosphorus/potash; avoid excessive nitrogen that attracts sucking pests.",
    fertilizerHindi: "गोबर खाद के साथ संतुलित NPK दें; अधिक नाइट्रोजन रस चूसने वाले कीटों को बढ़ाती है।",
    harvestEnglish: "Pick fully opened, dry bolls in clean stages; store dry cotton away from moisture.",
    harvestHindi: "पूरी तरह खुले और सूखे टिंडों को चरणों में चुनें; चुनी हुई कपास साफ़ और सूखी रखें।",
    diseasesEnglish: "Bollworms, whitefly, leaf curl virus, and root rot. Use pheromone traps and inspect fields weekly.",
    diseasesHindi: "गुलाबी सुंडी, सफ़ेद मक्खी, पत्ता मरोड़ और जड़ गलन। फेरोमोन ट्रैप लगाएँ और साप्ताहिक जाँच करें।",
  },
];

const cropById = new Map(cropGuides.map((crop) => [crop.id, crop]));

router.get("/crop-guides", (_req, res): void => {
  ListCropGuidesResponse.parse(cropGuides);
  res.setHeader("Cache-Control", "public, max-age=300");
  res.json(cropGuides);
});

router.post("/crop-advice", adviceLimiter, (req, res): void => {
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

function buildWeatherFarmingTip(params: {
  temp: number;
  rainChance: number;
  wind: number;
  humidity: number;
}): { english: string; hindi: string } {
  if (params.rainChance >= 60) {
    return {
      english:
        "High chance of rain today. Avoid spraying fertilizers or crop protection sprays, clear field drainage channels, and keep harvested produce covered.",
      hindi:
        "आज बारिश की अच्छी संभावना है। खाद या दवा का छिड़काव टालें, खेत में पानी निकासी की नालियाँ साफ़ रखें और कटी फसल को ढँककर रखें।",
    };
  }
  if (params.wind >= 22) {
    return {
      english:
        "Wind speeds are elevated. Avoid spraying to prevent drift, and check support stakes on tall vegetables or young orchard trees.",
      hindi:
        "तेज़ हवा चल रही है। छिड़काव न करें ताकि दवा उड़कर बर्बाद न हो, और सब्जियों या छोटे पौधों के सहारे की जाँच करें।",
    };
  }
  if (params.temp >= 34) {
    return {
      english:
        "Warm weather expected. Schedule light irrigation in the early morning or evening, and use dry leaf or straw mulch to save soil moisture.",
      hindi:
        "गर्म मौसम रहेगा। सिंचाई सुबह या शाम के समय करें और मिट्टी की नमी बचाने के लिए सूखी पत्तियों या पुआल की मल्चिंग करें।",
    };
  }
  if (params.temp <= 6) {
    return {
      english:
        "Cold conditions expected. Protect sensitive seedlings or nursery beds with light covers or light evening irrigation against frost.",
      hindi:
        "ठंड का मौसम है। पाले से बचाने के लिए नर्सरी या नाज़ुक पौधों को हल्के आवरण से ढँकें या शाम को हल्की सिंचाई करें।",
    };
  }
  if (params.humidity >= 80) {
    return {
      english:
        "Humidity is high, which can encourage leaf spots or blight. Check the undersides of leaves regularly and maintain clean spacing between plants.",
      hindi:
        "हवा में नमी अधिक है, जिससे पत्ती धब्बा या झुलसा रोग बढ़ सकता है। पत्तियों की नियमित जाँच करें और खेत में हवा का संचार बनाए रखें।",
    };
  }
  return {
    english:
      "Weather looks steady for normal field work such as weeding, soil preparation, harvesting, or scheduled morning irrigation.",
    hindi:
      "निराई-गुड़ाई, खेत तैयारी, कटाई या सुबह की नियमित सिंचाई जैसे सामान्य खेत कार्यों के लिए मौसम अनुकूल है।",
  };
}

const WeatherLocationQueryParams = z.object({
  location: z.string().trim().max(100).optional(),
});

router.get("/weather", weatherLimiter, async (req, res): Promise<void> => {
  const parsed = WeatherLocationQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a city name to look up its weather." });
    return;
  }

  const rawLocation = parsed.data.location ?? "";
  if (rawLocation.length === 1) {
    res.status(400).json({ error: "Enter at least 2 characters for the city name." });
    return;
  }

  try {
    const locationInput = rawLocation || "Shimla";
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
      const geocodingResponse = await fetchWithRetry(geocodingUrl, 6_500);
      if (!geocodingResponse.ok) throw new Error(`Geocoding returned ${geocodingResponse.status}`);
      const geocodingData = (await geocodingResponse.json()) as {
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
    forecastUrl.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    );
    forecastUrl.searchParams.set(
      "daily",
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    );
    forecastUrl.searchParams.set("timezone", "auto");
    forecastUrl.searchParams.set("forecast_days", "7");
    const weatherResponse = await fetchWithRetry(forecastUrl, 6_500);
    if (!weatherResponse.ok) throw new Error(`Forecast returned ${weatherResponse.status}`);
    const weather = (await weatherResponse.json()) as {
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

    const temperatureCelsius = safeFinite(weather.current.temperature_2m);
    const feelsLikeCelsius = safeFinite(weather.current.apparent_temperature, temperatureCelsius);
    const humidityPercent = Math.round(safeFinite(weather.current.relative_humidity_2m));
    const windKph = safeFinite(weather.current.wind_speed_10m);
    const currentWeatherCode = Math.round(safeFinite(weather.current.weather_code, -1));
    const currentRainChancePercent = Math.round(safeFinite(weather.daily.precipitation_probability_max?.[0], 0));
    const tip = buildWeatherFarmingTip({
      temp: temperatureCelsius,
      rainChance: currentRainChancePercent,
      wind: windKph,
      humidity: humidityPercent,
    });

    const report = {
      location: locationName,
      conditionEnglish: weatherCondition(currentWeatherCode).english,
      conditionHindi: weatherCondition(currentWeatherCode).hindi,
      temperatureCelsius,
      feelsLikeCelsius,
      humidityPercent,
      windKph,
      currentRainChancePercent,
      farmingTipEnglish: tip.english,
      farmingTipHindi: tip.hindi,
      observedAt: weather.current.time,
      forecast: weather.daily.time.map((date, index) => {
        const condition = weatherCondition(Math.round(safeFinite(weather.daily!.weather_code?.[index], -1)));
        return {
          date,
          conditionEnglish: condition.english,
          conditionHindi: condition.hindi,
          minCelsius: safeFinite(weather.daily!.temperature_2m_min?.[index]),
          maxCelsius: safeFinite(weather.daily!.temperature_2m_max?.[index]),
          rainChancePercent: Math.round(safeFinite(weather.daily!.precipitation_probability_max?.[index], 0)),
        };
      }),
      source: "Open-Meteo",
    };
    GetWeatherResponse.parse(report);
    res.setHeader("Cache-Control", "public, max-age=180");
    res.json(report);
  } catch (error) {
    req.log.warn({ err: sanitizeError(error) }, "Weather provider request failed");
    res.status(502).json({ error: "Live weather is temporarily unavailable. Please try again shortly." });
  }
});

const hindiCropNames: Record<string, string> = {
  "धान": "Rice",
  "गेहूँ": "Wheat",
  "मक्का": "Maize",
  "कपास": "Cotton",
  "चना": "Bengal Gram",
  "सरसों": "Mustard",
  "सोयाबीन": "Soyabean",
  "टमाटर": "Tomato",
  "सेब": "Apple",
  "आलू": "Potato",
  "मटर": "Peas",
  "अदरक": "Ginger",
  "प्याज़": "Onion",
  "फूलगोभी": "Cauliflower",
  "शिमला मिर्च": "Capsicum",
  "पत्तागोभी": "Cabbage",
  "गाजर": "Carrot",
  "गन्ना": "Sugarcane",
};

const ExtendedMandiQueryParams = z.object({
  crop: z.coerce.string().max(100).optional().default(""),
  market: z.coerce.string().max(100).optional(),
  state: z.coerce.string().max(100).optional(),
  district: z.coerce.string().max(100).optional(),
});

router.get("/mandi-prices", mandiLimiter, async (req, res): Promise<void> => {
  const parsed = ExtendedMandiQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid crop name to search mandi prices." });
    return;
  }

  const queryCrop = parsed.data.crop.trim();
  const queryState = parsed.data.state?.trim() ?? "";
  const referenceData = getFilteredMandiReferenceData({
    crop: queryCrop,
    state: queryState,
  });

  const source = "Government of India data.gov.in — AGMARKNET";
  const referenceMessage =
    "Live AGMARKNET mandi feed is not configured on this server. Showing researched Reference Prices instead (not live/real-time rates).";
  const referenceMessageHindi =
    "इस सर्वर पर लाइव AGMARKNET मंडी फ़ीड अभी कॉन्फ़िगर नहीं है। इसके बजाय शोध किए गए संदर्भ भाव दिखाए जा रहे हैं (ये लाइव/रीयल-टाइम भाव नहीं हैं)।";

  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey || queryCrop.length < 2) {
    res.json({
      ...SearchMandiPricesResponse.parse({
        status: "unavailable",
        message: apiKey
          ? "Showing researched Reference Prices. Search a crop to query live AGMARKNET rates."
          : referenceMessage,
        source: apiKey ? source : "farmer.in (Reference Prices)",
        records: [],
      }),
      messageHindi: apiKey
        ? "शोध किए गए संदर्भ भाव दिखाए जा रहे हैं। लाइव AGMARKNET भाव देखने के लिए किसी फसल की खोज करें।"
        : referenceMessageHindi,
      referenceData,
    });
    return;
  }

  try {
    const priceUrl = new URL("https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070");
    priceUrl.searchParams.set("api-key", apiKey);
    priceUrl.searchParams.set("format", "json");
    priceUrl.searchParams.set("limit", "60");
    priceUrl.searchParams.set("filters[commodity]", hindiCropNames[queryCrop] ?? queryCrop);
    if (queryState) {
      priceUrl.searchParams.set("filters[state]", queryState);
    }
    if (parsed.data.district?.trim()) {
      priceUrl.searchParams.set("filters[district]", parsed.data.district.trim());
    }
    if (parsed.data.market?.trim()) {
      priceUrl.searchParams.set("filters[market]", parsed.data.market.trim());
    }
    const priceResponse = await fetchWithRetry(priceUrl, 6_500);
    if (!priceResponse.ok) throw new Error(`Government data service returned ${priceResponse.status}`);
    const result = (await priceResponse.json()) as {
      records?: Array<Record<string, string | undefined>>;
    };
    const records = (result.records ?? []).flatMap((record) => {
      const minimumPrice = Number(record.min_price);
      const maximumPrice = Number(record.max_price);
      const modalPrice = Number(record.modal_price);
      if (![minimumPrice, maximumPrice, modalPrice].every(Number.isFinite)) return [];
      return [
        {
          crop: record.commodity ?? queryCrop,
          market: record.market ?? "—",
          district: record.district ?? "—",
          state: record.state ?? "—",
          variety: record.variety ?? "—",
          unit: "₹/quintal",
          minimumPrice,
          maximumPrice,
          modalPrice,
          updatedDate: record.arrival_date ?? "—",
        },
      ];
    });

    // Prioritize Himachal Pradesh mandis first
    records.sort((a, b) => {
      const aHp = a.state.toLowerCase().includes("himachal") ? 0 : 1;
      const bHp = b.state.toLowerCase().includes("himachal") ? 0 : 1;
      return aHp - bHp;
    });

    const responsePayload = SearchMandiPricesResponse.parse({
      status: records.length ? "live" : "unavailable",
      message: records.length
        ? `Showing ${records.length} official record${records.length === 1 ? "" : "s"} from the government mandi data feed.`
        : "No matching official AGMARKNET records were returned. Showing researched Reference Prices where available.",
      source,
      records,
    });

    res.json({
      ...responsePayload,
      messageHindi: records.length
        ? `सरकारी मंडी फ़ीड से ${records.length} आधिकारिक रिकॉर्ड दिखाए जा रहे हैं।`
        : "इस खोज के लिए कोई आधिकारिक AGMARKNET रिकॉर्ड नहीं मिला। उपलब्ध होने पर नीचे संदर्भ भाव दिखाए जा रहे हैं।",
      ...(records.length ? {} : { referenceData }),
    });
  } catch (error) {
    req.log.warn({ err: sanitizeError(error) }, "Government mandi prices request failed");
    res.json({
      ...SearchMandiPricesResponse.parse({
        status: "unavailable",
        message: "Official AGMARKNET mandi feed could not be reached right now. Showing researched Reference Prices instead (not live/real-time rates).",
        source: "farmer.in (Reference Prices)",
        records: [],
      }),
      messageHindi: "अभी सरकारी AGMARKNET मंडी फ़ीड से संपर्क नहीं हो सका। इसके बजाय शोध किए गए संदर्भ भाव दिखाए जा रहे हैं (ये लाइव भाव नहीं हैं)।",
      referenceData,
    });
  }
});

export default router;
