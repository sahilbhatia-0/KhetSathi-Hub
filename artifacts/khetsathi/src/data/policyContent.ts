import type { Language } from '@/lib/i18n';

export const TERMS_VERSION = '2026-12';
export const PRIVACY_VERSION = '2026-12';

export interface PolicySection {
  title: string;
  body: string;
}

export function getPrivacySections(language: Language): PolicySection[] {
  if (language === 'hi') {
    return [
      {
        title: '1. हम कौन सी जानकारी एकत्र करते हैं',
        body: 'यदि आप खाता बनाते हैं, तो प्रमाणीकरण सेवा (Clerk) के माध्यम से आपका नाम और ईमेल जैसी मूल खाता जानकारी ली जाती है। खाता बनाते समय नियम और शर्तें तथा गोपनीयता नीति की आपकी स्वीकृति और उसका समय (timestamp) भी सहेजा जाता है। यदि आप "मेरा खेत" या संपर्क फ़ॉर्म का उपयोग करते हैं, तो आपके द्वारा दर्ज की गई फसल की तारीख़ें या संपर्क विवरण सहेजा जाता है।',
      },
      {
        title: '2. जानकारी क्यों एकत्र की जाती है',
        body: 'आपकी जानकारी केवल आपकी चुनी हुई भाषा याद रखने, खाते की सुरक्षा बनाए रखने, नियम स्वीकृति का रिकॉर्ड रखने, खेत के रिमाइंडर दिखाने, मौसम या मंडी खोजने और संपर्क संदेशों का उत्तर देने के लिए उपयोग होती है।',
      },
      {
        title: '3. खाता जानकारी का प्रबंधन',
        body: 'खाता पंजीकरण, लॉगिन, पासवर्ड रीसेट और प्रोफ़ाइल प्रबंधन Clerk प्रमाणीकरण प्रणाली के माध्यम से सुरक्षित रूप से किया जाता है।',
      },
      {
        title: '4. स्थान (Location) जानकारी का उपयोग',
        body: 'जब आप मौसम पेज पर किसी शहर का नाम खोजते हैं, तो वह नाम ताज़ा पूर्वानुमान लाने के लिए Open-Meteo सेवा को भेजा जाता है। यदि आप मंडी खोज में राज्य या ज़िला चुनते हैं, तो वह सरकारी data.gov.in सेवा को भेजा जाता है।',
      },
      {
        title: '5. डेटा संग्रहण, सुरक्षा और तृतीय-पक्ष सेवाएँ',
        body: 'खेतसाथी डेटा सहेजने के लिए सर्वर डेटाबेस (PostgreSQL, जब सक्रिय हो) या अस्थायी सर्वर मेमोरी और ब्राउज़र localStorage का उपयोग करता है। हम तृतीय-पक्ष सेवाओं जैसे Clerk (साइन-इन), Open-Meteo (मौसम) और data.gov.in (मंडी भाव) का उपयोग करते हैं।',
      },
      {
        title: '6. डेटा हटाने का अनुरोध और संपर्क',
        body: 'यदि आप अपना खाता या सहेजा गया डेटा हटाना चाहते हैं या गोपनीयता से जुड़ा कोई प्रश्न पूछना चाहते हैं, तो कृपया हमारे "संपर्क करें" पेज के माध्यम से अनुरोध भेजें।',
      },
    ];
  }

  return [
    {
      title: '1. Information We Collect',
      body: 'When you create an account, basic sign-in details (such as your name and email) are collected through Clerk authentication. During signup, we also record your acceptance of our Terms & Conditions and Privacy Policy along with the acceptance timestamp. If you use My Farm or the Contact Us form, we store the farm entries or contact details you submit.',
    },
    {
      title: '2. Why We Collect Information',
      body: 'We use this information solely to provide the features you use: authenticating your account, keeping a record of your terms acceptance, remembering your Hindi/English preference, saving your farm records, looking up weather and mandi records, and responding to contact messages.',
    },
    {
      title: '3. How Account Information Is Handled',
      body: 'User registration, login, password reset, and profile controls are handled securely through Clerk.',
    },
    {
      title: '4. How Location Information Is Used',
      body: 'City names or coordinates you enter on the Weather page are sent to Open-Meteo to retrieve forecasts. State, district, and crop filters on the Mandi Prices page are sent to Government of India data.gov.in APIs when configured.',
    },
    {
      title: '5. Storage, Protection & Third-Party Services',
      body: 'Application records are stored in the application database (PostgreSQL when configured, or temporary server memory during sessions) alongside browser preferences in localStorage. Third-party providers used by KhetSathi include Clerk (authentication), Open-Meteo (weather), and data.gov.in (official mandi data).',
    },
    {
      title: '6. Requesting Deletion & Privacy Questions',
      body: 'You can delete your own My Farm entries directly within that page, manage your Clerk account on your Account page, or submit a deletion or privacy inquiry anytime via our Contact Us page.',
    },
  ];
}

export function getTermsSections(language: Language): PolicySection[] {
  if (language === 'hi') {
    return [
      {
        title: '1. शर्तों की स्वीकृति',
        body: 'खेतसाथी खाता बनाकर या इस वेबसाइट का उपयोग करके आप इन नियमों और शर्तों तथा हमारी गोपनीयता नीति से सहमत होते हैं। यदि आप सहमत नहीं हैं, तो कृपया खाता न बनाएँ और वेबसाइट का उपयोग न करें।',
      },
      {
        title: '2. वेबसाइट उपयोग के नियम और निषिद्ध गतिविधियाँ',
        body: 'कृपया इस मंच का उपयोग केवल वैध कृषि जानकारी और व्यक्तिगत खेती योजना के लिए करें। स्पैम, गलत जानकारी फैलाना, सिस्टम को नुकसान पहुँचाने की कोशिश या स्वचालित दुरुपयोग सख़्त वर्जित है।',
      },
      {
        title: '3. उपयोगकर्ता खाते की जिम्मेदारी',
        body: 'अपने लॉगिन विवरण और पासवर्ड की सुरक्षा तथा अपनी दी गई जानकारी की सटीकता आपकी जिम्मेदारी है।',
      },
      {
        title: '4. कृषि सुझावों का अस्वीकरण (Disclaimer)',
        body: 'खेतसाथी पर दी गई सभी फसल जानकारी और फसल समस्या जाँच सुझाव केवल सामान्य जानकारी के उद्देश्य से हैं। ये पक्का निदान या रासायनिक छिड़काव का आदेश नहीं हैं। किसी भी गंभीर रोग, कीट या दवा के प्रयोग से पहले अपने नज़दीकी कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी से सलाह लें।',
      },
      {
        title: '5. मौसम और मंडी डेटा की सीमाएँ',
        body: 'मौसम पूर्वानुमान Open-Meteo पर और मंडी भाव सरकारी data.gov.in AGMARKNET फ़ीड पर निर्भर करते हैं। मौसम में अचानक बदलाव आ सकता है और हर मंडी का लाइव भाव हर समय उपलब्ध होना संभव नहीं है।',
      },
      {
        title: '6. सरकारी योजनाओं और बाहरी लिंक का अस्वीकरण',
        body: 'योजनाओं की जानकारी किसानों की सहायता के लिए सरल भाषा में दी गई है। अंतिम पात्रता, दस्तावेज़ और आवेदन नियम संबंधित सरकारी विभाग की आधिकारिक वेबसाइट पर ही मान्य होंगे।',
      },
      {
        title: '7. दायित्व की सीमा और बदलाव',
        body: 'खेतसाथी सूचनात्मक सहायता प्रदान करता है और फसल नुकसान, मौसम परिवर्तन या मंडी मूल्य अंतर से होने वाले किसी भी आर्थिक नुकसान के लिए उत्तरदायी नहीं होगा। हम समय-समय पर इन शर्तों को अपडेट कर सकते हैं।',
      },
    ];
  }

  return [
    {
      title: '1. Acceptance of Terms',
      body: 'By creating a KhetSathi account or accessing this website, you agree to follow these Terms & Conditions and our Privacy Policy. If you do not agree, please do not create an account or use the service.',
    },
    {
      title: '2. Website Usage Rules & Prohibited Activities',
      body: 'KhetSathi is provided for lawful agricultural information and personal farm planning. Submitting spam, attempting unauthorized server access, scraping, or misusing the service is prohibited.',
    },
    {
      title: '3. User Account Responsibilities',
      body: 'You are responsible for keeping your login credentials secure and providing accurate account details.',
    },
    {
      title: '4. Accuracy of Information & Agricultural Disclaimer',
      body: 'Crop guides and Crop Problem Help checklists are strictly informational. They are not guaranteed diagnoses and must never replace qualified advice from your local Krishi Vigyan Kendra (KVK) or agricultural officer before applying pesticides or treatments.',
    },
    {
      title: '5. Weather & Mandi Data Limitations',
      body: 'Weather forecasts come from Open-Meteo and mandi prices come from Government of India data.gov.in AGMARKNET feeds when available. Weather conditions can change rapidly, and official mandi records may not always cover every crop or local market.',
    },
    {
      title: '6. Government Schemes & External Links',
      body: 'Scheme summaries are provided for easy reading. Official eligibility, subsidy rates, and application rules are governed solely by the respective government department portals linked on the Schemes page.',
    },
    {
      title: '7. Limitation of Liability & Changes to Terms',
      body: 'KhetSathi is offered on an "as-available" informational basis without warranties of yield, price, or uninterrupted availability. KhetSathi is not liable for farming or financial losses. We may update these terms as features evolve, and questions can be sent through our Contact Us page.',
    },
  ];
}
