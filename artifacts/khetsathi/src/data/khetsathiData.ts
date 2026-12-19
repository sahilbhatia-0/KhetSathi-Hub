export interface GovernmentScheme {
  id: string;
  region: 'central' | 'himachal';
  nameEn: string;
  nameHi: string;
  whatEn: string;
  whatHi: string;
  whoEn: string;
  whoHi: string;
  benefitsEn: string;
  benefitsHi: string;
  documentsEn: string[];
  documentsHi: string[];
  howToApplyEn: string;
  howToApplyHi: string;
  officialUrl: string;
  officialLabel: string;
}

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'pm-kisan',
    region: 'central',
    nameEn: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameHi: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
    whatEn:
      'A Central Government income support scheme that transfers financial assistance directly into the bank accounts of eligible landholding farmer families.',
    whatHi:
      'केंद्र सरकार की आय सहायता योजना, जिसके तहत पात्र भूमिधारक किसान परिवारों के बैंक खाते में सीधे आर्थिक सहायता भेजी जाती है।',
    whoEn: 'Small, marginal, and eligible landholding farmer families across India with cultivable land records (subject to official exclusion criteria).',
    whoHi: 'भारत के पात्र भूमिधारक किसान परिवार जिनके नाम पर खेती योग्य भूमि का रिकॉर्ड है (सरकारी पात्रता नियमों के अनुसार)।',
    benefitsEn: '₹6,000 per year paid in three equal installments of ₹2,000 directly via DBT (Direct Benefit Transfer).',
    benefitsHi: 'प्रति वर्ष ₹6,000, जो ₹2,000 की तीन समान किस्तों में सीधे बैंक खाते (DBT) में भेजे जाते हैं।',
    documentsEn: [
      'Aadhaar Card (linked with mobile number)',
      'Land ownership / Jamabandi / Khatauni records',
      'Active bank account details (Aadhaar-seeded for DBT)',
      'e-KYC completion',
    ],
    documentsHi: [
      'आधार कार्ड (मोबाइल नंबर से जुड़ा हुआ)',
      'ज़मीन के कागज़ात / जमाबंदी / खतौनी',
      'सक्रिय बैंक खाता विवरण (DBT के लिए आधार से लिंक)',
      'ई-केवाईसी (e-KYC) पूरा होना',
    ],
    howToApplyEn:
      'Apply online through the official PM-KISAN portal (New Farmer Registration), complete e-KYC, or visit your nearest Common Service Centre (CSC) or local Patwari / Agriculture Office.',
    howToApplyHi:
      'आधिकारिक पीएम-किसान पोर्टल पर ऑनलाइन आवेदन करें, e-KYC पूरा करें, या नज़दीकी जन सेवा केंद्र (CSC) / पटवारी / कृषि कार्यालय में संपर्क करें।',
    officialUrl: 'https://pmkisan.gov.in/',
    officialLabel: 'pmkisan.gov.in',
  },
  {
    id: 'pmfby',
    region: 'central',
    nameEn: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    nameHi: 'प्रधानमंत्री फसल बीमा योजना (PMFBY)',
    whatEn:
      'A government-sponsored crop insurance scheme that protects farmers against financial loss due to unpreventable natural risks like hailstorms, drought, floods, or crop pests.',
    whatHi:
      'सरकारी फसल बीमा योजना जो ओलावृष्टि, सूखा, बाढ़ या प्राकृतिक आपदाओं से होने वाले फसल नुकसान से किसानों को सुरक्षा देती है।',
    whoEn: 'Both loanee (KCC holders) and non-loanee farmers growing notified crops in notified areas, including tenant and sharecropper farmers where notified.',
    whoHi: 'अधिसूचित क्षेत्रों में अधिसूचित फसल उगाने वाले ऋणी (KCC वाले) और गैर-ऋणी सभी किसान।',
    benefitsEn:
      'Affordable farmer premium share (up to 2% for Kharif, 1.5% for Rabi, and 5% for annual commercial/horticultural crops), with the rest subsidized by the government.',
    benefitsHi:
      'कम प्रीमियम दर (खरीफ के लिए अधिकतम 2%, रबी के लिए 1.5% और बाग़बानी/नकदी फसलों के लिए 5%), शेष प्रीमियम सरकार द्वारा वहन किया जाता है।',
    documentsEn: [
      'Aadhaar Card',
      'Bank passbook copy',
      'Land record (Jamabandi / Khasra) or sowing certificate',
      'Crop sowing declaration before the season cut-off date',
    ],
    documentsHi: [
      'आधार कार्ड',
      'बैंक पासबुक की प्रति',
      'भूमि रिकॉर्ड (जमाबंदी / खसरा) या बुवाई प्रमाणपत्र',
      'निर्धारित अंतिम तिथि से पहले फसल बुवाई घोषणा',
    ],
    howToApplyEn:
      'Apply on the official PMFBY portal, through the Crop Insurance app, at your bank branch, or via a nearby CSC before the seasonal cut-off date.',
    howToApplyHi:
      'सीज़न की अंतिम तिथि से पहले आधिकारिक PMFBY पोर्टल, फसल बीमा ऐप, अपने बैंक या नज़दीकी CSC के माध्यम से आवेदन करें।',
    officialUrl: 'https://pmfby.gov.in/',
    officialLabel: 'pmfby.gov.in',
  },
  {
    id: 'kcc',
    region: 'central',
    nameEn: 'Kisan Credit Card (KCC)',
    nameHi: 'किसान क्रेडिट कार्ड (KCC)',
    whatEn:
      'A banking credit facility providing farmers timely and affordable short-term loans for seeds, fertilizers, irrigation, crop maintenance, and allied activities like dairy or fisheries.',
    whatHi:
      'बैंकों के माध्यम से मिलने वाली आसान ऋण सुविधा, जिससे किसान बीज, खाद, सिंचाई और खेती से जुड़े खर्चों के लिए सस्ता लोन ले सकते हैं।',
    whoEn: 'Individual owner-cultivators, joint borrowers, tenant farmers, oral lessees, and self-help groups engaged in farming or allied activities.',
    whoHi: 'खेती करने वाले किसान, बटाईदार/किराएदार किसान, पशुपालन व मत्स्य पालन से जुड़े किसान या स्वयं सहायता समूह।',
    benefitsEn:
      'Flexible revolving credit limit, subsidized interest rates with prompt repayment interest subvention under government norms, and simple renewal.',
    benefitsHi:
      'जरूरत के अनुसार ऋण सीमा, समय पर भुगतान पर सरकारी ब्याज सब्सिडी से कम ब्याज दर और सरल नवीनीकरण।',
    documentsEn: [
      'Filled KCC application form',
      'Identity and address proof (Aadhaar / Voter ID)',
      'Land cultivation records (Jamabandi / Patta)',
      'Passport-size photographs',
    ],
    documentsHi: [
      'भरा हुआ KCC आवेदन पत्र',
      'पहचान व पता प्रमाण (आधार / मतदाता पहचान पत्र)',
      'ज़मीन या खेती का प्रमाण (जमाबंदी / पट्टा)',
      'पासपोर्ट साइज फ़ोटो',
    ],
    howToApplyEn:
      'Visit your nearest nationalized, cooperative, or regional rural bank branch, or apply through a CSC / official JanSamarth portal.',
    howToApplyHi:
      'अपनी नज़दीकी बैंक शाखा (सरकारी, सहकारी या ग्रामीण बैंक), CSC या आधिकारिक जनसमर्थ (JanSamarth) पोर्टल से आवेदन करें।',
    officialUrl: 'https://www.jansamarth.in/',
    officialLabel: 'jansamarth.in',
  },
  {
    id: 'soil-health-card',
    region: 'central',
    nameEn: 'Soil Health Card Scheme',
    nameHi: 'मृदा स्वास्थ्य कार्ड योजना',
    whatEn:
      'A scheme that tests your field soil in government laboratories and gives a crop-wise Soil Health Card showing exact nutrient levels and fertilizer recommendations.',
    whatHi:
      'इस योजना के तहत आपके खेत की मिट्टी की जाँच सरकारी प्रयोगशाला में की जाती है और फसल के अनुसार सही खाद की मात्रा का कार्ड दिया जाता है।',
    whoEn: 'All farmers across India can get soil samples from their farmland tested periodically.',
    whoHi: 'देश के सभी किसान अपने खेत की मिट्टी की जाँच कराकर मृदा स्वास्थ्य कार्ड प्राप्त कर सकते हैं।',
    benefitsEn:
      'Prevents overuse or shortage of urea and other fertilizers, lowers fertilizer costs, and improves long-term soil fertility.',
    benefitsHi:
      'यूरिया और अन्य खादों के अनावश्यक उपयोग से बचाव होता है, खेती की लागत घटती है और मिट्टी की उपजाऊ शक्ति बनी रहती है।',
    documentsEn: [
      'Farmer name and mobile number',
      'Aadhaar number (for farmer registration)',
      'Plot / Khasra details of the sampled field',
    ],
    documentsHi: [
      'किसान का नाम और मोबाइल नंबर',
      'आधार नंबर (पंजीकरण के लिए)',
      'खेत का खसरा / प्लॉट विवरण',
    ],
    howToApplyEn:
      'Contact your local Agriculture Department block office or Krishi Vigyan Kendra (KVK) to submit a soil sample, or view/download your card online.',
    howToApplyHi:
      'मिट्टी का नमूना देने के लिए अपने ब्लॉक कृषि कार्यालय या कृषि विज्ञान केंद्र (KVK) से संपर्क करें या ऑनलाइन कार्ड डाउनलोड करें।',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    officialLabel: 'soilhealth.dac.gov.in',
  },
  {
    id: 'hp-natural-farming',
    region: 'himachal',
    nameEn: 'Himachal Pradesh — Prakritik Kheti Khushhal Kisan Yojana',
    nameHi: 'हिमाचल प्रदेश — प्राकृतिक खेती खुशहाल किसान योजना',
    whatEn:
      'A flagship Himachal Pradesh Government initiative promoting chemical-free, low-cost natural farming practices (such as Jeevamrit and Beejamrit) across hill farms and orchards.',
    whatHi:
      'हिमाचल प्रदेश सरकार की योजना जो पहाड़ी खेतों और बाग़ानों में बिना रसायन वाली, कम लागत की प्राकृतिक खेती (जैसे जीवामृत और बीजामृत) को बढ़ावा देती है।',
    whoEn: 'Farmers and orchardists residing and cultivating in Himachal Pradesh.',
    whoHi: 'हिमाचल प्रदेश के निवासी और खेती-बाग़बानी करने वाले किसान।',
    benefitsEn:
      'Training, technical support through ATMA/block teams, assistance for farm inputs/infrastructure as per state guidelines, and healthier soil and produce.',
    benefitsHi:
      'प्रशिक्षण, कृषि विभाग (ATMA) द्वारा तकनीकी मार्गदर्शन, राज्य नियमों के अनुसार संसाधन सहायता और रसायन-मुक्त उपज।',
    documentsEn: [
      'Himachali Bonafide / Aadhaar Card',
      'Land records (Jamabandi / Tatima)',
      'Bank account copy',
    ],
    documentsHi: [
      'हिमाचली प्रमाण / आधार कार्ड',
      'ज़मीन के कागज़ात (जमाबंदी / ततीमा)',
      'बैंक खाता प्रति',
    ],
    howToApplyEn:
      'Contact your local Block Technology Manager (BTM) / ATMA office or District Agriculture Office in Himachal Pradesh, or check the state agriculture portal.',
    howToApplyHi:
      'हिमाचल प्रदेश में अपने ब्लॉक के ATMA कार्यालय, कृषि अधिकारी या राज्य कृषि विभाग पोर्टल से संपर्क करें।',
    officialUrl: 'https://agriculture.hp.gov.in/',
    officialLabel: 'agriculture.hp.gov.in',
  },
  {
    id: 'hp-khet-sanrakshan',
    region: 'himachal',
    nameEn: 'Himachal Pradesh — Mukhyamantri Khet Sanrakshan & Irrigation Schemes',
    nameHi: 'हिमाचल प्रदेश — मुख्यमंत्री खेत संरक्षण एवं सिंचाई योजनाएँ',
    whatEn:
      'State support programs in Himachal Pradesh providing subsidies for solar fencing to protect crops from wild animals, as well as micro-irrigation / solar pump schemes (Saur Sinchayee).',
    whatHi:
      'हिमाचल प्रदेश सरकार की योजनाएँ जो जंगली जानवरों से फसल बचाने के लिए सौर बाड़बंदी (फेंसिंग) और सौर/सूक्ष्म सिंचाई सुविधाओं पर सब्सिडी देती हैं।',
    whoEn: 'Bonafide farmers and farmer groups in Himachal Pradesh with valid cultivable land records.',
    whoHi: 'हिमाचल प्रदेश के पात्र किसान एवं किसान समूह जिनके पास वैध खेती की भूमि है।',
    benefitsEn:
      'Substantial state subsidy support on solar fencing installations and solar/drip irrigation equipment subject to annual district budget and departmental verification.',
    benefitsHi:
      'विभागीय जाँच और पात्रता के अनुसार सौर बाड़बंदी व सौर/ड्रिप सिंचाई उपकरणों पर सरकारी सब्सिडी सहायता।',
    documentsEn: [
      'Aadhaar Card and Himachali residence proof',
      'Latest Jamabandi and Tatima (field map)',
      'Bank passbook and passport photograph',
    ],
    documentsHi: [
      'आधार कार्ड और हिमाचल निवास प्रमाण',
      'नवीनतम जमाबंदी और ततीमा (खेत का नक्शा)',
      'बैंक पासबुक और पासपोर्ट फ़ोटो',
    ],
    howToApplyEn:
      'Apply through the HP Agriculture Department portal or submit an application at your nearest Block Agriculture / Subject Matter Specialist office.',
    howToApplyHi:
      'हिमाचल कृषि विभाग के पोर्टल या अपने नज़दीकी ब्लॉक कृषि कार्यालय में आवेदन जमा करें।',
    officialUrl: 'https://agriculture.hp.gov.in/',
    officialLabel: 'agriculture.hp.gov.in',
  },
];

export interface FarmingTip {
  id: string;
  category:
    | 'seasonal'
    | 'organic'
    | 'water'
    | 'soil'
    | 'pest'
    | 'protection'
    | 'sustainable';
  categoryEn: string;
  categoryHi: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export const FARMING_TIPS: FarmingTip[] = [
  {
    id: 'tip-seasonal-1',
    category: 'seasonal',
    categoryEn: 'Seasonal farming',
    categoryHi: 'मौसमी खेती',
    titleEn: 'Match sowing dates to local soil moisture and frost risk',
    titleHi: 'मिट्टी की नमी और पाले के अनुसार बुवाई का समय चुनें',
    bodyEn:
      'Sowing within the recommended 2-week local window helps seeds sprout evenly and protects crops from sudden late heat or early cold.',
    bodyHi:
      'स्थानीय सुझाए गए समय पर बुवाई करने से बीज एक साथ उगते हैं और फसल को देर की गर्मी या शुरुआती ठंड से सुरक्षा मिलती है।',
  },
  {
    id: 'tip-organic-1',
    category: 'organic',
    categoryEn: 'Organic farming',
    categoryHi: 'जैविक खेती',
    titleEn: 'Use well-rotted compost instead of fresh dung',
    titleHi: 'ताज़ा गोबर की जगह अच्छी तरह सड़ी गोबर खाद डालें',
    bodyEn:
      'Fresh raw dung can carry weed seeds and burn tender roots. Compost for 3–4 months until dark, crumbly, and earth-smelling before spreading.',
    bodyHi:
      'कच्चे गोबर में खरपतवार के बीज होते हैं और जड़ें झुलस सकती हैं। खाद को 3–4 महीने सड़ाकर भुरभुरी होने पर ही खेत में डालें।',
  },
  {
    id: 'tip-water-1',
    category: 'water',
    categoryEn: 'Water conservation',
    categoryHi: 'जल संरक्षण',
    titleEn: 'Irrigate early morning or evening and mulch open soil',
    titleHi: 'सुबह या शाम को सिंचाई करें और मिट्टी को ढँककर रखें',
    bodyEn:
      'Watering during hot afternoons loses moisture to evaporation. Covering soil around plants with dry grass or straw keeps roots cool and cuts water use.',
    bodyHi:
      'दोपहर की धूप में सिंचाई से पानी भाप बनकर उड़ जाता है। पौधों के चारों ओर सूखी घास या पुआल की मल्चिंग से नमी देर तक टिकती है।',
  },
  {
    id: 'tip-soil-1',
    category: 'soil',
    categoryEn: 'Soil health',
    categoryHi: 'मिट्टी की सेहत',
    titleEn: 'Test your soil every 2–3 years before buying fertilizers',
    titleHi: 'खाद खरीदने से पहले हर 2–3 साल में मिट्टी जाँच कराएँ',
    bodyEn:
      'A Soil Health Card tells you which nutrients are already present and which are short, saving money on extra urea or DAP.',
    bodyHi:
      'मृदा स्वास्थ्य कार्ड से पता चलता है कि खेत में कौन सा पोषक तत्व कम है, जिससे बेकार खाद का खर्च बचता है।',
  },
  {
    id: 'tip-pest-1',
    category: 'pest',
    categoryEn: 'Pest prevention',
    categoryHi: 'कीट रोकथाम',
    titleEn: 'Walk your field weekly and check the underside of leaves',
    titleHi: 'हर हफ्ते खेत घूमकर पत्तियों के नीचे की तरफ़ जाँचें',
    bodyEn:
      'Most aphids, whiteflies, and caterpillars lay eggs under leaves first. Early spotting lets you remove affected leaves or use yellow sticky traps before spread.',
    bodyHi:
      'अधिकतर माहू, सफ़ेद मक्खी और इल्लियाँ पहले पत्ते के नीचे अंडे देती हैं। समय पर दिखने से शुरुआती रोकथाम आसान होती है।',
  },
  {
    id: 'tip-protection-1',
    category: 'protection',
    categoryEn: 'Crop protection',
    categoryHi: 'फसल सुरक्षा',
    titleEn: 'Keep field drainage clear during monsoon and hill showers',
    titleHi: 'बारिश में खेत से पानी निकलने की नालियाँ खुली रखें',
    bodyEn:
      'Standing water around roots for even 24–48 hours invites root rot and fungal blight in vegetables, ginger, pulses, and orchards.',
    bodyHi:
      'जड़ों के पास 1–2 दिन पानी ठहरने से सब्जियों, अदरक, दालों और बाग़ानों में जड़ सड़न व झुलसा रोग तेजी से फैलता है।',
  },
  {
    id: 'tip-sustainable-1',
    category: 'sustainable',
    categoryEn: 'Sustainable practices',
    categoryHi: 'टिकाऊ खेती',
    titleEn: 'Rotate cereal crops with pulses or legumes',
    titleHi: 'अनाज वाली फसलों के बाद दाल या फली वाली फसल उगाएँ',
    bodyEn:
      'Growing peas, chickpea, or beans after wheat or maize naturally restores nitrogen in the soil and breaks pest and disease cycles.',
    bodyHi:
      'गेहूँ या मक्का के बाद मटर, चना या राजमा उगाने से मिट्टी में प्राकृतिक नाइट्रोजन बढ़ती है और रोग चक्र टूटता है।',
  },
  {
    id: 'tip-organic-2',
    category: 'organic',
    categoryEn: 'Organic farming',
    categoryHi: 'जैविक खेती',
    titleEn: 'Do not burn crop residue in the field',
    titleHi: 'खेत में फसल अवशेष या पराली न जलाएँ',
    bodyEn:
      'Burning kills helpful soil microbes and earthworms. Mixing chopped residue back into the soil with compost builds organic carbon.',
    bodyHi:
      'पराली जलाने से मिट्टी के लाभकारी सूक्ष्मजीव और केंचुए मर जाते हैं। अवशेष को मिट्टी में मिलाने से खाद और नमी बढ़ती है।',
  },
];

export const INDIAN_STATES = [
  'Himachal Pradesh',
  'Punjab',
  'Haryana',
  'Uttarakhand',
  'Uttar Pradesh',
  'Rajasthan',
  'Madhya Pradesh',
  'Maharashtra',
  'Bihar',
  'Gujarat',
  'West Bengal',
  'Karnataka',
  'Tamil Nadu',
  'Andhra Pradesh',
  'Telangana',
  'Jammu and Kashmir',
];

export const HIMACHAL_DISTRICTS = [
  'Shimla',
  'Kangra',
  'Mandi',
  'Kullu',
  'Solan',
  'Sirmaur',
  'Una',
  'Hamirpur',
  'Bilaspur',
  'Chamba',
  'Kinnaur',
  'Lahaul and Spiti',
];

export const QUICK_WEATHER_CITIES = [
  'Shimla',
  'Kangra',
  'Mandi',
  'Solan',
  'Kullu',
  'Ludhiana',
  'Patna',
  'Nashik',
];
