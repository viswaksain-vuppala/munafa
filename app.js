// app.js
// Munafa UI: rendering, i18n (EN/HI/TE/TA), category-grouped grid with chips,
// summary filters, order + markdown actions with a persisted activity log,
// add/edit sheet, offline-safe ask flow, and GSAP load choreography. All
// decision math lives in engine.js and runs locally — nothing in this file
// blocks on the network.

(function () {
  "use strict";

  var engine = window.MunafaEngine;
  var DEFAULT_PRODUCTS = window.MUNAFA_PRODUCTS;
  var LS_PRODUCTS = "munafa-products-v2";
  var LS_ACTIVITY = "munafa-activity-v1";
  var LS_ORDERS_OLD = "munafa-orders-v1";
  var LS_LANG = "munafa-lang";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function G() { return (!reduced && window.gsap) ? window.gsap : null; }

  // ---------------------------------------------------------------- icons --
  // One hand-drawn duotone line-icon set (24x24, stroke 1.7), tinted via
  // currentColor. Product icons are decorative and follow the category.

  var ICON_PATHS = {
    milk:
      '<path d="M9.5 2.5h5"/>' +
      '<path d="M8 13c1.3-.9 2.7-.9 4 0 1.3.9 2.7.9 4 0v6a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-6z" fill="currentColor" opacity=".15" stroke="none"/>' +
      '<path d="M10 2.5v2.3L8 8.5V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V8.5l-2-3.7V2.5"/>' +
      '<path d="M8 13c1.3-.9 2.7-.9 4 0 1.3.9 2.7.9 4 0"/>',
    curd:
      '<path d="M4.5 12.5h15a7.5 7.5 0 0 1-15 0z" fill="currentColor" opacity=".15" stroke="none"/>' +
      '<path d="M4.5 12.5h15a7.5 7.5 0 0 1-15 0z"/>' +
      '<path d="M9 9.7c0-1.5 1.3-2.7 3-2.7s3 1.2 3 2.7"/>' +
      '<path d="M16.5 12.5 19 6.5"/>',
    cheese:
      '<rect x="10.5" y="4.5" width="9" height="9" rx="1.2" fill="currentColor" opacity=".15" stroke="none"/>' +
      '<rect x="10.5" y="4.5" width="9" height="9" rx="1.2"/>' +
      '<rect x="4.5" y="10.5" width="9" height="9" rx="1.2" fill="var(--paper-hi, #FCF8EC)"/>' +
      '<rect x="4.5" y="10.5" width="9" height="9" rx="1.2"/>',
    butter:
      '<rect x="5" y="8.5" width="14" height="7" rx="1.5" fill="currentColor" opacity=".15" stroke="none"/>' +
      '<rect x="5" y="8.5" width="14" height="7" rx="1.5"/>' +
      '<path d="M9.5 8.5v7"/>' +
      '<path d="M3.8 18.5h16.4"/>',
    egg:
      '<path d="M12 3.2c3.4 0 6.3 4.9 6.3 9.8a6.3 6.3 0 0 1-12.6 0c0-4.9 2.9-9.8 6.3-9.8z" fill="currentColor" opacity=".13" stroke="none"/>' +
      '<path d="M12 3.2c3.4 0 6.3 4.9 6.3 9.8a6.3 6.3 0 0 1-12.6 0c0-4.9 2.9-9.8 6.3-9.8z"/>',
    bread:
      '<path d="M4 9.5A3.5 3.5 0 0 1 7.5 6h9A3.5 3.5 0 0 1 20 9.5c0 1.1-.6 2.1-1.5 2.6V19a1.8 1.8 0 0 1-1.8 1.8H7.3A1.8 1.8 0 0 1 5.5 19v-6.9C4.6 11.6 4 10.6 4 9.5z" fill="currentColor" opacity=".13" stroke="none"/>' +
      '<path d="M4 9.5A3.5 3.5 0 0 1 7.5 6h9A3.5 3.5 0 0 1 20 9.5c0 1.1-.6 2.1-1.5 2.6V19a1.8 1.8 0 0 1-1.8 1.8H7.3A1.8 1.8 0 0 1 5.5 19v-6.9C4.6 11.6 4 10.6 4 9.5z"/>' +
      '<path d="M9 14.5 11 12M13 14.5 15 12"/>',
    tomato:
      '<circle cx="12" cy="13.5" r="6.5" fill="currentColor" opacity=".14" stroke="none"/>' +
      '<circle cx="12" cy="13.5" r="6.5"/>' +
      '<path d="M12 7c-.4-1.8-1.7-3-3.6-3.2 1.1 1 1.6 2 1.8 3.2M12 7c.4-1.8 1.7-3 3.6-3.2-1.1 1-1.6 2-1.8 3.2M12 7V4.6"/>',
    onion:
      '<path d="M12 8.2c4.1 0 7 2.6 7 6.3a7 7 0 0 1-14 0c0-3.7 2.9-6.3 7-6.3z" fill="currentColor" opacity=".14" stroke="none"/>' +
      '<path d="M12 8.2c4.1 0 7 2.6 7 6.3a7 7 0 0 1-14 0c0-3.7 2.9-6.3 7-6.3z"/>' +
      '<path d="M12 8.2c-1.9 1.9-2.4 4-2.4 6.3M12 8.2c1.9 1.9 2.4 4 2.4 6.3M12 8.2V5"/>' +
      '<path d="M9.8 3.4 12 5l2.2-1.6"/>',
    herb:
      '<path d="M11.8 12.6C7.6 12.7 5.4 10 5.3 6c4.2-.1 6.4 2.6 6.5 6.6z" fill="currentColor" opacity=".13" stroke="none"/>' +
      '<path d="M11.8 12.6C7.6 12.7 5.4 10 5.3 6c4.2-.1 6.4 2.6 6.5 6.6z"/>' +
      '<path d="M12.2 12.6c4.2.1 6.4-2.6 6.5-6.6-4.2.1-6.4 2.6-6.5 6.6z"/>' +
      '<path d="M12 21v-8.4"/>',
    leaf:
      '<path d="M12 3.5c4.6 2.6 6.6 7.2 4.9 11.7C15.6 18.6 12 20.5 12 20.5s-3.6-1.9-4.9-5.3C5.4 10.7 7.4 6.1 12 3.5z" fill="currentColor" opacity=".13" stroke="none"/>' +
      '<path d="M12 3.5c4.6 2.6 6.6 7.2 4.9 11.7C15.6 18.6 12 20.5 12 20.5s-3.6-1.9-4.9-5.3C5.4 10.7 7.4 6.1 12 3.5z"/>' +
      '<path d="M12 8v9.5M12 12.2 9.2 10.4M12 12.2l2.8-1.8"/>',
    banana:
      '<path d="M6.2 4.5c-1.2 7.4 3.3 13.1 11.3 13.8l2.6.2c-1 1.6-3 2.4-5.6 2.1C7.6 19.9 3.4 14.4 4.3 7.9c.2-1.3.7-2.5 1.4-3.4h.5z" fill="currentColor" opacity=".14" stroke="none"/>' +
      '<path d="M6.2 4.5c-1.2 7.4 3.3 13.1 11.3 13.8l2.6.2c-1 1.6-3 2.4-5.6 2.1C7.6 19.9 3.4 14.4 4.3 7.9c.2-1.3.7-2.5 1.4-3.4h.5z"/>' +
      '<path d="M6.2 4.5 6 3.2"/>',
    grain:
      '<path d="M8.5 6.5h7l1.8 2.8a11.7 11.7 0 0 1 1.9 6.3 4.2 4.2 0 0 1-4.2 4.2H9a4.2 4.2 0 0 1-4.2-4.2c0-2.2.7-4.4 1.9-6.3L8.5 6.5z" fill="currentColor" opacity=".13" stroke="none"/>' +
      '<path d="M8.5 6.5h7l1.8 2.8a11.7 11.7 0 0 1 1.9 6.3 4.2 4.2 0 0 1-4.2 4.2H9a4.2 4.2 0 0 1-4.2-4.2c0-2.2.7-4.4 1.9-6.3L8.5 6.5z"/>' +
      '<path d="M8.5 6.5c-.3-2 7.3-2 7 0"/>' +
      '<path d="M10.4 12.2v3M13.6 12.2v3M12 10.8v3"/>',
    basket:
      '<path d="M4.5 9.5h15l-1.4 8.6a2 2 0 0 1-2 1.7H7.9a2 2 0 0 1-2-1.7L4.5 9.5z" fill="currentColor" opacity=".12" stroke="none"/>' +
      '<path d="M4.5 9.5h15l-1.4 8.6a2 2 0 0 1-2 1.7H7.9a2 2 0 0 1-2-1.7L4.5 9.5z"/>' +
      '<path d="M8.5 9.5 12 4l3.5 5.5"/>' +
      '<path d="M9.3 13v3.4M12 13v3.4M14.7 13v3.4"/>',
    tag:
      '<path d="M4 11.6V5a1 1 0 0 1 1-1h6.6a1 1 0 0 1 .7.3l7.4 7.4a1 1 0 0 1 0 1.4l-6.6 6.6a1 1 0 0 1-1.4 0l-7.4-7.4a1 1 0 0 1-.3-.7z" fill="currentColor" opacity=".13" stroke="none"/>' +
      '<path d="M4 11.6V5a1 1 0 0 1 1-1h6.6a1 1 0 0 1 .7.3l7.4 7.4a1 1 0 0 1 0 1.4l-6.6 6.6a1 1 0 0 1-1.4 0l-7.4-7.4a1 1 0 0 1-.3-.7z"/>' +
      '<circle cx="8.6" cy="8.6" r="1.5"/>'
  };

  // Legacy keyword fallback — only used to resolve icons for products saved by
  // earlier builds; the add/edit form now derives icons from the category.
  var ICON_ORDER = ["cheese", "curd", "butter", "milk", "egg", "bread", "tomato", "onion", "herb", "leaf", "banana", "grain", "basket"];

  var ICON_KEYWORDS = {
    cheese: ["paneer", "पनीर", "పన్నీర్", "பன்னீர்", "cheese", "चीज़"],
    curd: ["curd", "dahi", "दही", "yogurt", "yoghurt", "పెరుగు", "தயிர்", "lassi", "लस्सी", "छाछ", "మజ్జిగ", "மோர்"],
    butter: ["butter", "makkhan", "मक्खन", "ghee", "घी", "వెన్న", "నెయ్యి", "வெண்ணெய்", "நெய்"],
    milk: ["milk", "doodh", "dudh", "दूध", "పాల", "பால்", "toned", "cream", "मलाई"],
    egg: ["egg", "anda", "ande", "अंडा", "अंडे", "గుడ్డు", "గుడ్లు", "முட்டை", "tray"],
    bread: ["bread", "ब्रेड", "pav", "पाव", "bun", "बन", "బ్రెడ్", "பிரெட்", "toast", "rusk", "रस्क", "cake", "केक"],
    tomato: ["tomato", "tamatar", "टमाटर", "టమాట", "தக்காளி"],
    onion: ["onion", "pyaz", "pyaaz", "प्याज", "ఉల్లి", "வெங்காயம்"],
    herb: ["coriander", "dhania", "धनिया", "कोथमीर", "కొత్తిమీర", "கொத்தமல்லி", "mint", "pudina", "पुदीना", "curry leaf", "कड़ी पत्ता", "కరివేపాకు", "கறிவேப்பிலை"],
    leaf: ["spinach", "palak", "पालक", "saag", "साग", "greens", "methi", "मेथी", "పాలకూర", "కీర", "கீரை", "keerai", "lettuce", "cabbage", "गोभी"],
    banana: ["banana", "kela", "केला", "అరటి", "வாழை"],
    grain: ["rice", "chawal", "चावल", "basmati", "बासमती", "బియ్యం", "అన్నం", "அரிசி", "atta", "आटा", "flour", "wheat", "गेहूं", "dal", "दाल", "పప్పు", "பருப்பு", "sugar", "चीनी", "పంచదార", "சர்க்கரை", "poha", "पोहा"]
  };

  var EMOJI_MAP = {
    "🥛": "milk", "🥣": "curd", "🧀": "cheese", "🧈": "butter", "🥚": "egg",
    "🍞": "bread", "🍅": "tomato", "🧅": "onion", "🌿": "herb", "🥬": "leaf",
    "🍌": "banana", "🌾": "grain", "🍚": "grain", "🛒": "basket"
  };

  var CAT_ICON = {
    "Dairy": "milk", "Dairy & Eggs": "egg", "Bakery": "bread",
    "Produce": "leaf", "Staples": "grain", "custom": "basket"
  };

  function iconSvg(id) {
    return '<svg class="pico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICON_PATHS[id] || ICON_PATHS.basket) + "</svg>";
  }

  function suggestIcon(name) {
    var n = String(name || "").toLowerCase();
    if (!n.trim()) return "basket";
    for (var i = 0; i < ICON_ORDER.length; i++) {
      var id = ICON_ORDER[i];
      var words = ICON_KEYWORDS[id] || [];
      for (var j = 0; j < words.length; j++) {
        if (n.indexOf(words[j]) >= 0) return id;
      }
    }
    return "basket";
  }

  function resolveIconId(p) {
    if (ICON_PATHS[p.icon]) return p.icon;
    if (EMOJI_MAP[p.icon]) return EMOJI_MAP[p.icon];
    var byName = suggestIcon(p.name);
    if (byName !== "basket") return byName;
    return CAT_ICON[p.category] || "basket";
  }

  // ---------------------------------------------------------------- i18n --

  var I18N = {
    en: {
      tagline: "Know what to reorder and what to mark down — before it spoils, not after.",
      addStock: "Add stock",
      activity: "Activity",
      actTitle: "Recent activity",
      actCaption: "Confirmed actions are saved on this phone only — sharing today's list is how they reach your supplier.",
      actEmpty: "Actions you confirm will appear here.",
      actClear: "Clear log",
      logOrder: "{name} — ordered {n} units",
      logMd: "{name} — {n}% markdown applied",
      sumMdTodayL: "in markdowns applied today",
      sumOrderTodayL: "units reordered today",
      shareBtn: "Share today's actions",
      shareCopied: "Copied — paste it to your supplier",
      shareTitle: "Munafa — stock actions for {date}",
      shareOrder: "order {n} units",
      shareMd: "apply {n}% markdown",
      dateToday: "Today",
      dateYesterday: "Yesterday",
      sumMarkdown: "items to mark down today",
      sumReorder: "items to reorder now",
      sumRisk: "of stock at risk of spoiling",
      all: "All",
      showAll: "Show all {n} items",
      emptyMsg: "Nothing here right now.",
      stock: "Stock",
      expiry: "Expiry",
      avgPerDay: "Sold/day",
      daysShort: "{n}d",
      lineMd: "Expires in {d} — {risk} at risk if not discounted today.",
      lineRo: "Stock covers ~{c} days at this pace — order before it runs out.",
      lineOk: "Sells through before expiry — nothing to do.",
      dayOne: "1 day", dayMany: "{n} days",
      stampMarkdown: "{n}% off today",
      stampReorder: "order +{n} more",
      stampOk: "stocked right ✓",
      orderBtn: "Order {n} units",
      ordered: "Ordered {n} ✓",
      markBtn: "Apply {n}% off",
      marked: "Marked down {n}% ✓",
      justNow: "just now",
      today: "today",
      qtyLess: "Fewer units",
      qtyMore: "More units",
      mdLess: "Less discount",
      mdMore: "More discount",
      askWhy: "Ask Munafa why",
      thinking: "Thinking…",
      askAgain: "Ask again",
      aiTag: "Munafa AI · via internet",
      offlineTag: "Offline tip · made on this device",
      editAria: "Edit {name}",
      closeAria: "Close",
      formAdd: "Add stock",
      formEdit: "Edit item",
      fName: "Product name",
      fCategory: "Category",
      fCost: "Buy price (₹)",
      fPrice: "Sell price (₹)",
      fStock: "Units in stock",
      fExpiry: "Days to expiry",
      fLead: "Delivery days",
      fSales: "Daily sales, recent days",
      fSalesHint: "Units sold each day, separated by commas — most recent last.",
      save: "Save & recalculate",
      cancel: "Cancel",
      remove: "Remove item",
      removeConfirm: "Remove this item?",
      invalid: "Fill every field with a valid number (sales like: 12, 15, 9).",
      footer: "TakeOver'26 · Intelligent Procurement — demo data from a kirana counter.",
      reset: "Reset demo data",
      tipMd: "Put {name} on {pct}% off today. At the current pace only about {proj} of your {stock} units will sell before expiry — roughly {risk} would spoil. A discount moves them while they're still fresh.",
      tipRo: "Order {qty} more units of {name}. You sell about {avg} a day and current stock covers only ~{cover} days — running out costs you {margin} of profit on every missed sale.",
      tipOk: "{name} is on track. At about {avg} sold a day, current stock sells through before expiry — no discount needed, no urgent reorder."
    },
    hi: {
      tagline: "क्या मंगाना है और किस पर छूट देनी है — माल ख़राब होने से पहले जानिए।",
      addStock: "स्टॉक जोड़ें",
      activity: "गतिविधि",
      actTitle: "हाल के काम",
      actCaption: "पक्के किए काम सिर्फ़ इसी फ़ोन पर सेव होते हैं — सप्लायर तक पहुँचाने के लिए आज की सूची शेयर करें।",
      actEmpty: "आप जो काम पक्का करेंगे, वो यहाँ दिखेंगे।",
      actClear: "लॉग साफ़ करें",
      logOrder: "{name} — {n} यूनिट ऑर्डर",
      logMd: "{name} — {n}% छूट लगाई",
      sumMdTodayL: "की छूट आज लगाई",
      sumOrderTodayL: "यूनिट आज ऑर्डर हुईं",
      shareBtn: "आज के काम शेयर करें",
      shareCopied: "कॉपी हो गया — सप्लायर को पेस्ट करें",
      shareTitle: "मुनाफ़ा — {date} के स्टॉक काम",
      shareOrder: "{n} यूनिट मंगाएँ",
      shareMd: "{n}% छूट लगाएँ",
      dateToday: "आज",
      dateYesterday: "कल",
      sumMarkdown: "चीज़ों पर आज छूट लगाएँ",
      sumReorder: "चीज़ें अभी मंगाएँ",
      sumRisk: "का माल ख़राब होने के जोखिम में",
      all: "सभी",
      showAll: "सभी {n} चीज़ें देखें",
      emptyMsg: "अभी यहाँ कुछ नहीं।",
      stock: "स्टॉक",
      expiry: "एक्सपायरी",
      avgPerDay: "बिक्री/दिन",
      daysShort: "{n} दिन",
      lineMd: "{d} में एक्सपायरी — आज छूट नहीं दी तो {risk} का माल डूबेगा।",
      lineRo: "इस रफ़्तार से स्टॉक ~{c} दिन चलेगा — ख़त्म होने से पहले ऑर्डर करें।",
      lineOk: "एक्सपायरी से पहले बिक जाएगा — कुछ करना नहीं है।",
      dayOne: "1 दिन", dayMany: "{n} दिन",
      stampMarkdown: "आज {n}% छूट",
      stampReorder: "+{n} और मंगाएँ",
      stampOk: "स्टॉक ठीक ✓",
      orderBtn: "{n} यूनिट ऑर्डर करें",
      ordered: "{n} यूनिट ऑर्डर हुईं ✓",
      markBtn: "{n}% छूट लगाएँ",
      marked: "{n}% छूट लगाई ✓",
      justNow: "अभी-अभी",
      today: "आज",
      qtyLess: "कम यूनिट",
      qtyMore: "ज़्यादा यूनिट",
      mdLess: "कम छूट",
      mdMore: "ज़्यादा छूट",
      askWhy: "मुनाफ़ा से पूछें — क्यों?",
      thinking: "सोच रहा है…",
      askAgain: "फिर पूछें",
      aiTag: "मुनाफ़ा AI · इंटरनेट से",
      offlineTag: "ऑफ़लाइन सलाह · इसी फ़ोन पर बनी",
      editAria: "{name} बदलें",
      closeAria: "बंद करें",
      formAdd: "स्टॉक जोड़ें",
      formEdit: "आइटम बदलें",
      fName: "प्रोडक्ट का नाम",
      fCategory: "श्रेणी",
      fCost: "ख़रीद दाम (₹)",
      fPrice: "बिक्री दाम (₹)",
      fStock: "स्टॉक में यूनिट",
      fExpiry: "एक्सपायरी में दिन",
      fLead: "डिलीवरी में दिन",
      fSales: "पिछले दिनों की बिक्री",
      fSalesHint: "हर दिन बिकी यूनिट, कॉमा से अलग — सबसे नई आख़िर में।",
      save: "सेव करें और हिसाब लगाएँ",
      cancel: "रद्द करें",
      remove: "आइटम हटाएँ",
      removeConfirm: "यह आइटम हटाएँ?",
      invalid: "हर खाने में सही संख्या भरें (बिक्री ऐसे: 12, 15, 9)।",
      footer: "TakeOver'26 · इंटेलिजेंट प्रोक्योरमेंट — किराना काउंटर का डेमो डेटा।",
      reset: "डेमो डेटा रीसेट करें",
      tipMd: "{name} पर आज {pct}% छूट लगाएँ। मौजूदा रफ़्तार से एक्सपायरी तक {stock} में से सिर्फ़ ~{proj} ही बिकेंगे — क़रीब {risk} का माल ख़राब होगा। छूट से माल ताज़ा रहते ही बिक जाएगा।",
      tipRo: "{name} की {qty} यूनिट और मंगाएँ। रोज़ ~{avg} बिकती हैं और स्टॉक सिर्फ़ ~{cover} दिन चलेगा — माल ख़त्म हुआ तो हर छूटी बिक्री पर {margin} का मुनाफ़ा जाएगा।",
      tipOk: "{name} ठीक चल रहा है। रोज़ ~{avg} की रफ़्तार से स्टॉक एक्सपायरी से पहले बिक जाएगा — न छूट चाहिए, न अभी ऑर्डर।"
    },
    te: {
      tagline: "ఏది మళ్లీ తెప్పించాలో, దేనిపై తగ్గింపు ఇవ్వాలో — సరుకు పాడవక ముందే తెలుసుకోండి.",
      addStock: "స్టాక్ జోడించండి",
      activity: "చర్యలు",
      actTitle: "ఇటీవలి చర్యలు",
      actCaption: "నిర్ధారించిన చర్యలు ఈ ఫోన్‌లోనే సేవ్ అవుతాయి — సప్లయర్‌కు పంపాలంటే ఈరోజు జాబితా షేర్ చేయండి.",
      actEmpty: "మీరు నిర్ధారించే చర్యలు ఇక్కడ కనిపిస్తాయి.",
      actClear: "లాగ్ క్లియర్",
      logOrder: "{name} — {n} యూనిట్లు ఆర్డర్",
      logMd: "{name} — {n}% తగ్గింపు",
      sumMdTodayL: "ఈరోజు వేసిన తగ్గింపులు",
      sumOrderTodayL: "ఈరోజు ఆర్డర్ చేసిన యూనిట్లు",
      shareBtn: "ఈరోజు చర్యలు షేర్ చేయండి",
      shareCopied: "కాపీ అయింది — సప్లయర్‌కు పేస్ట్ చేయండి",
      shareTitle: "మునాఫా — {date} స్టాక్ చర్యలు",
      shareOrder: "{n} యూనిట్లు తెప్పించాలి",
      shareMd: "{n}% తగ్గింపు వేయాలి",
      dateToday: "ఈరోజు",
      dateYesterday: "నిన్న",
      sumMarkdown: "వస్తువులపై ఈరోజు తగ్గింపు",
      sumReorder: "వస్తువులు ఇప్పుడే తెప్పించాలి",
      sumRisk: "సరుకు పాడయ్యే ప్రమాదంలో",
      all: "అన్నీ",
      showAll: "అన్నీ {n} చూపించు",
      emptyMsg: "ఇప్పుడు ఇక్కడ ఏమీ లేదు.",
      stock: "స్టాక్",
      expiry: "గడువు",
      avgPerDay: "అమ్మకం/రోజు",
      daysShort: "{n} రో.",
      lineMd: "{d}లో గడువు — ఈరోజు తగ్గింపు ఇవ్వకపోతే {risk} నష్టం.",
      lineRo: "ఈ వేగంతో స్టాక్ ~{c} రోజులే వస్తుంది — అయిపోయే ముందే ఆర్డర్ చేయండి.",
      lineOk: "గడువులోపు అమ్ముడైపోతుంది — ఏమీ చేయనక్కర్లేదు.",
      dayOne: "1 రోజు", dayMany: "{n} రోజుల",
      stampMarkdown: "ఈరోజు {n}% తగ్గింపు",
      stampReorder: "+{n} తెప్పించండి",
      stampOk: "స్టాక్ సరిపడా ✓",
      orderBtn: "{n} యూనిట్లు ఆర్డర్ చేయండి",
      ordered: "{n} ఆర్డర్ అయింది ✓",
      markBtn: "{n}% తగ్గింపు వేయండి",
      marked: "{n}% తగ్గింపు అయింది ✓",
      justNow: "ఇప్పుడే",
      today: "ఈరోజు",
      qtyLess: "తక్కువ",
      qtyMore: "ఎక్కువ",
      mdLess: "తక్కువ తగ్గింపు",
      mdMore: "ఎక్కువ తగ్గింపు",
      askWhy: "మునాఫాను అడగండి — ఎందుకు?",
      thinking: "ఆలోచిస్తోంది…",
      askAgain: "మళ్లీ అడగండి",
      aiTag: "మునాఫా AI · ఇంటర్నెట్ ద్వారా",
      offlineTag: "ఆఫ్‌లైన్ సలహా · ఈ ఫోన్‌లోనే",
      editAria: "{name} మార్చండి",
      closeAria: "మూసివేయి",
      formAdd: "స్టాక్ జోడించండి",
      formEdit: "వస్తువు మార్చండి",
      fName: "వస్తువు పేరు",
      fCategory: "వర్గం",
      fCost: "కొన్న ధర (₹)",
      fPrice: "అమ్మే ధర (₹)",
      fStock: "స్టాక్‌లో యూనిట్లు",
      fExpiry: "గడువుకు రోజులు",
      fLead: "డెలివరీ రోజులు",
      fSales: "గత రోజుల అమ్మకాలు",
      fSalesHint: "రోజుకు అమ్మిన యూనిట్లు, కామాతో వేరు చేసి — తాజాది చివర.",
      save: "సేవ్ చేసి లెక్కించండి",
      cancel: "రద్దు",
      remove: "వస్తువు తీసేయండి",
      removeConfirm: "ఈ వస్తువు తీసేయాలా?",
      invalid: "ప్రతి గడిలో సరైన సంఖ్య ఉండాలి (అమ్మకాలు: 12, 15, 9).",
      footer: "TakeOver'26 · ఇంటెలిజెంట్ ప్రొక్యూర్‌మెంట్ — కిరాణా కౌంటర్ డెమో డేటా.",
      reset: "డెమో డేటా రీసెట్",
      tipMd: "{name}పై ఈరోజే {pct}% తగ్గింపు పెట్టండి. ఇప్పటి వేగంతో గడువులోపు {stock}లో ~{proj} మాత్రమే అమ్ముడవుతాయి — సుమారు {risk} సరుకు పాడవుతుంది. తగ్గింపుతో తాజాగా ఉండగానే అమ్మేయవచ్చు.",
      tipRo: "{name} ఇంకో {qty} యూనిట్లు తెప్పించండి. రోజుకు ~{avg} అమ్ముడవుతున్నాయి, స్టాక్ ~{cover} రోజులకే సరిపోతుంది — సరుకు అయిపోతే ప్రతి అమ్మకంపై {margin} లాభం పోతుంది.",
      tipOk: "{name} బాగానే ఉంది. రోజుకు ~{avg} వేగంతో గడువులోపు స్టాక్ అమ్ముడైపోతుంది — తగ్గింపూ అక్కర్లేదు, ఇప్పుడే ఆర్డరూ అక్కర్లేదు."
    },
    ta: {
      tagline: "எதை மீண்டும் வரவழைக்க வேண்டும், எதற்குத் தள்ளுபடி தர வேண்டும் — சரக்கு கெட்டுப்போகும் முன்பே அறியுங்கள்.",
      addStock: "இருப்பு சேர்க்க",
      activity: "செயல்கள்",
      actTitle: "சமீபத்திய செயல்கள்",
      actCaption: "உறுதி செய்த செயல்கள் இந்த ஃபோனில் மட்டும் சேமிக்கப்படும் — சப்ளையருக்கு அனுப்ப இன்றைய பட்டியலைப் பகிருங்கள்.",
      actEmpty: "நீங்கள் உறுதி செய்யும் செயல்கள் இங்கே தெரியும்.",
      actClear: "பதிவை அழி",
      logOrder: "{name} — {n} அலகுகள் ஆர்டர்",
      logMd: "{name} — {n}% தள்ளுபடி",
      sumMdTodayL: "இன்று போட்ட தள்ளுபடி",
      sumOrderTodayL: "இன்று ஆர்டர் செய்த அலகுகள்",
      shareBtn: "இன்றைய செயல்களைப் பகிர்",
      shareCopied: "காப்பி ஆனது — சப்ளையருக்கு பேஸ்ட் செய்யுங்கள்",
      shareTitle: "முனாஃபா — {date} இருப்பு செயல்கள்",
      shareOrder: "{n} அலகுகள் வரவழைக்க",
      shareMd: "{n}% தள்ளுபடி போட",
      dateToday: "இன்று",
      dateYesterday: "நேற்று",
      sumMarkdown: "பொருட்களுக்கு இன்று தள்ளுபடி",
      sumReorder: "பொருட்கள் இப்போது ஆர்டர் செய்ய",
      sumRisk: "சரக்கு வீணாகும் அபாயத்தில்",
      all: "எல்லாம்",
      showAll: "எல்லா {n} பொருட்களும்",
      emptyMsg: "இப்போது இங்கு எதுவும் இல்லை.",
      stock: "இருப்பு",
      expiry: "காலாவதி",
      avgPerDay: "விற்பனை/நாள்",
      daysShort: "{n} நா.",
      lineMd: "{d}இல் காலாவதி — இன்று தள்ளுபடி இல்லையெனில் {risk} இழப்பு.",
      lineRo: "இந்த வேகத்தில் இருப்பு ~{c} நாட்களே — தீரும் முன் ஆர்டர் செய்யுங்கள்.",
      lineOk: "காலாவதிக்குள் விற்றுவிடும் — எதுவும் செய்ய வேண்டாம்.",
      dayOne: "1 நாள்", dayMany: "{n} நாட்கள்",
      stampMarkdown: "இன்று {n}% தள்ளுபடி",
      stampReorder: "+{n} வரவழைக்க",
      stampOk: "இருப்பு சரி ✓",
      orderBtn: "{n} அலகுகள் ஆர்டர்",
      ordered: "{n} ஆர்டர் ஆனது ✓",
      markBtn: "{n}% தள்ளுபடி போடு",
      marked: "{n}% தள்ளுபடி ஆனது ✓",
      justNow: "இப்போதுதான்",
      today: "இன்று",
      qtyLess: "குறைவு",
      qtyMore: "அதிகம்",
      mdLess: "குறைந்த தள்ளுபடி",
      mdMore: "அதிக தள்ளுபடி",
      askWhy: "முனாஃபாவிடம் கேளுங்கள் — ஏன்?",
      thinking: "யோசிக்கிறது…",
      askAgain: "மீண்டும் கேட்க",
      aiTag: "முனாஃபா AI · இணையம் வழி",
      offlineTag: "ஆஃப்லைன் குறிப்பு · இந்த ஃபோனிலேயே",
      editAria: "{name} மாற்ற",
      closeAria: "மூடு",
      formAdd: "இருப்பு சேர்க்க",
      formEdit: "பொருளை மாற்ற",
      fName: "பொருள் பெயர்",
      fCategory: "வகை",
      fCost: "வாங்கிய விலை (₹)",
      fPrice: "விற்கும் விலை (₹)",
      fStock: "இருப்பில் உள்ள அலகுகள்",
      fExpiry: "காலாவதிக்கு நாட்கள்",
      fLead: "டெலிவரி நாட்கள்",
      fSales: "சமீப நாட்களின் விற்பனை",
      fSalesHint: "ஒவ்வொரு நாளும் விற்ற அலகுகள், காற்புள்ளியால் பிரித்து — புதியது கடைசியில்.",
      save: "சேமித்து கணக்கிடு",
      cancel: "ரத்து",
      remove: "பொருளை நீக்கு",
      removeConfirm: "இந்தப் பொருளை நீக்கவா?",
      invalid: "எல்லா கட்டங்களிலும் சரியான எண் தேவை (விற்பனை: 12, 15, 9).",
      footer: "TakeOver'26 · இன்டெலிஜென்ட் ப்ரொக்யூர்மென்ட் — கிராணா கடை டெமோ டேட்டா.",
      reset: "டெமோ டேட்டாவை மீட்டமை",
      tipMd: "{name}க்கு இன்றே {pct}% தள்ளுபடி போடுங்கள். இந்த வேகத்தில் காலாவதிக்குள் {stock}இல் ~{proj} மட்டுமே விற்கும் — சுமார் {risk} சரக்கு வீணாகும். தள்ளுபடி போட்டால் புதிதாக இருக்கும்போதே விற்றுவிடும்.",
      tipRo: "{name} இன்னும் {qty} அலகுகள் வரவழைக்கவும். நாளுக்கு ~{avg} விற்கிறது, இருப்பு ~{cover} நாட்களுக்குத்தான் போதும் — தீர்ந்துவிட்டால் ஒவ்வொரு தவறிய விற்பனையிலும் {margin} லாபம் போகும்.",
      tipOk: "{name} சரியாகப் போகிறது. நாளுக்கு ~{avg} வேகத்தில் காலாவதிக்குள் இருப்பு விற்றுவிடும் — தள்ளுபடியும் வேண்டாம், அவசர ஆர்டரும் வேண்டாம்."
    }
  };

  var CATEGORIES = {
    "Dairy": { en: "Dairy", hi: "डेयरी", te: "పాల ఉత్పత్తులు", ta: "பால் பொருட்கள்" },
    "Dairy & Eggs": { en: "Dairy & Eggs", hi: "डेयरी-अंडे", te: "పాలు-గుడ్లు", ta: "பால்-முட்டை" },
    "Bakery": { en: "Bakery", hi: "बेकरी", te: "బేకరీ", ta: "பேக்கரி" },
    "Produce": { en: "Produce", hi: "सब्ज़ी-फल", te: "కూరగాయలు-పండ్లు", ta: "காய்கறி-பழம்" },
    "Staples": { en: "Staples", hi: "राशन", te: "నిత్యావసరాలు", ta: "மளிகை" },
    "custom": { en: "Other", hi: "अन्य", te: "ఇతరాలు", ta: "மற்றவை" }
  };

  var CAT_ORDER = ["Dairy", "Dairy & Eggs", "Bakery", "Produce", "Staples", "custom"];

  var LOCALES = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN" };

  // -------------------------------------------------------------- helpers --

  function $(sel) { return document.querySelector(sel); }

  function t() { return I18N[state.lang] || I18N.en; }

  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] != null ? vars[k] : "";
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function rupees(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }

  function catLabel(cat) {
    var m = CATEGORIES[cat];
    return m ? (m[state.lang] || m.en) : cat;
  }

  function daysWord(n) {
    return n === 1 ? t().dayOne : fmt(t().dayMany, { n: n });
  }

  // Short form for card stamps; clock-only form for log entries, whose date
  // lives on the group header above them.
  function timeShort(at) {
    var d = new Date(at), now = new Date();
    if (now - at < 120000) return t().justNow;
    if (d.toDateString() === now.toDateString()) return t().today;
    return d.toLocaleDateString(LOCALES[state.lang] || "en-IN", { day: "numeric", month: "short" });
  }

  function timeClock(at) {
    if (Date.now() - at < 120000) return t().justNow;
    return new Date(at).toLocaleTimeString(LOCALES[state.lang] || "en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  function sameDay(a, b) { return new Date(a).toDateString() === new Date(b).toDateString(); }

  function isToday(at) { return sameDay(at, Date.now()); }

  function dateHeading(at) {
    var now = Date.now();
    if (sameDay(at, now)) return t().dateToday;
    if (sameDay(at, now - 86400000)) return t().dateYesterday;
    var d = new Date(at);
    var opts = { day: "numeric", month: "short" };
    if (d.getFullYear() !== new Date(now).getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString(LOCALES[state.lang] || "en-IN", opts);
  }

  // ---------------------------------------------------------------- state --

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* fall through */ }
    return fallback;
  }

  function loadProducts() {
    var arr = loadJson(LS_PRODUCTS, null);
    if (Array.isArray(arr) && arr.length && arr.every(function (p) {
      return p && p.id && Array.isArray(p.salesHistory) && p.salesHistory.length;
    })) return arr;
    return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
  }

  function saveProducts() {
    try { localStorage.setItem(LS_PRODUCTS, JSON.stringify(state.products)); } catch (e) { /* private mode */ }
  }

  function saveActivity() {
    try { localStorage.setItem(LS_ACTIVITY, JSON.stringify(state.activity)); } catch (e) { /* private mode */ }
  }

  var state = {
    lang: localStorage.getItem(LS_LANG) || "en",
    products: loadProducts(),
    activity: loadJson(LS_ACTIVITY, []) || [],  // [{id, productId, name, type: "order"|"markdown", value, at}]
    rows: [],
    filter: null,                               // stat-tile filter: null | "md" | "ro" | "risk"
    catFilter: null,                            // category chip filter: null | category name
    aiNotes: {},                                // productId + ":" + lang -> { text, kind }
    editingId: null
  };
  if (!I18N[state.lang]) state.lang = "en";
  if (!Array.isArray(state.activity)) state.activity = [];

  // One-time migration: the previous build stored orders as a plain map.
  (function migrateOldOrders() {
    var old = loadJson(LS_ORDERS_OLD, null);
    if (!old || typeof old !== "object") return;
    Object.keys(old).forEach(function (pid) {
      var p = state.products.find(function (x) { return x.id === pid; });
      var rec = old[pid] || {};
      state.activity.push({
        id: "a" + (rec.at || Date.now()) + Math.random().toString(36).slice(2, 6),
        productId: pid, name: p ? p.name : pid, type: "order",
        value: rec.qty || 0, at: rec.at || Date.now()
      });
    });
    state.activity.sort(function (a, b) { return a.at - b.at; });
    saveActivity();
    try { localStorage.removeItem(LS_ORDERS_OLD); } catch (e) { /* ignore */ }
  })();

  // ------------------------------------------------------------- activity --

  function lastAction(pid, type) {
    for (var i = state.activity.length - 1; i >= 0; i--) {
      var e = state.activity[i];
      if (e.productId === pid && e.type === type) return e;
    }
    return null;
  }

  function addActivity(product, type, value) {
    state.activity.push({
      id: "a" + Date.now() + Math.random().toString(36).slice(2, 6),
      productId: product.id, name: product.name, type: type, value: value, at: Date.now()
    });
    saveActivity();
    updateActBadge(true);
    renderActivity(true);
  }

  function removeLastAction(pid, type) {
    for (var i = state.activity.length - 1; i >= 0; i--) {
      if (state.activity[i].productId === pid && state.activity[i].type === type) {
        state.activity.splice(i, 1);
        break;
      }
    }
    saveActivity();
    updateActBadge(false);
    renderActivity(true);
  }

  // Panel undo removes one precise entry; the caller re-renders so the
  // product's card falls back to its live recommendation.
  function removeActivityById(id) {
    for (var i = state.activity.length - 1; i >= 0; i--) {
      if (state.activity[i].id === id) {
        state.activity.splice(i, 1);
        break;
      }
    }
    saveActivity();
    updateActBadge(false);
  }

  function clearProductActivity(pid) {
    state.activity = state.activity.filter(function (e) { return e.productId !== pid; });
    saveActivity();
    updateActBadge(false);
    renderActivity();
  }

  function updateActBadge(pulse) {
    var badge = $("#actBadge");
    var n = state.activity.length;
    badge.hidden = n === 0;
    badge.textContent = n > 9 ? "9+" : String(n);
    var g = G();
    if (pulse && n && g) {
      g.fromTo(badge, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: "back.out(2.5)", clearProps: "all" });
    }
  }

  // Today's totals for the drawer summary tiles. Markdown rupees = the price
  // cut across the stock currently on the shelf (pct × sell price × units).
  function todayStats() {
    var md = 0, units = 0;
    state.activity.forEach(function (en) {
      if (!isToday(en.at)) return;
      if (en.type === "order") { units += Number(en.value) || 0; return; }
      var p = state.products.find(function (x) { return x.id === en.productId; });
      if (p) md += p.sellPrice * p.currentStock * (Number(en.value) || 0) / 100;
    });
    return { mdRupees: Math.round(md), orderUnits: units };
  }

  function entryLine(en) {
    return en.type === "order"
      ? fmt(t().logOrder, { name: en.name, n: en.value })
      : fmt(t().logMd, { name: en.name, n: en.value });
  }

  function renderActivity(animateNums) {
    var list = $("#actList");
    var items = state.activity.slice().reverse();

    var stats = todayStats();
    setStat("sumMdToday", stats.mdRupees, rupees, animateNums);
    setStat("sumOrderToday", stats.orderUnits, function (v) { return String(Math.round(v)); }, animateNums);

    $("#clearLog").hidden = !items.length;
    $("#shareBtn").hidden = !items.some(function (en) { return isToday(en.at); });

    if (!items.length) {
      list.innerHTML = '<li class="act-empty">' + esc(t().actEmpty) + "</li>";
      return;
    }

    var html = "", lastKey = null;
    items.forEach(function (en) {
      var key = new Date(en.at).toDateString();
      if (key !== lastKey) {
        html += '<li class="act-date">' + esc(dateHeading(en.at)) + "</li>";
        lastKey = key;
      }
      var line = entryLine(en);
      html += '<li class="act-item" data-entry="' + esc(en.id) + '">' +
        '<span class="act-ico ' + en.type + '">' + iconSvg(en.type === "order" ? "basket" : "tag") + "</span>" +
        '<div class="act-body"><div class="act-line">' + esc(line) + "</div>" +
        '<div class="act-time">' + esc(timeClock(en.at)) + "</div></div>" +
        '<button class="link act-undo" type="button" aria-label="' + esc(t().cancel + " — " + line) + '">' +
          esc(t().cancel) + "</button>" +
      "</li>";
    });
    list.innerHTML = html;
  }

  // -------------------------------------------------------------- analyze --

  function analyzeAll() {
    var rows = state.products.map(function (p) {
      var a = engine.analyzeProduct(p);
      var needsReorder = p.currentStock < a.orderUpToLevel;
      var sellOutDays = a.dailyMean > 0.05 ? p.currentStock / a.dailyMean : 999;
      return {
        p: p, a: a,
        needsReorder: needsReorder,
        reorderQty: Math.max(0, a.orderUpToLevel - p.currentStock),
        sellOutDays: sellOutDays,
        verdict: a.markdown.needed ? "md" : (needsReorder ? "ro" : "ok")
      };
    });
    var rank = { md: 0, ro: 1, ok: 2 };
    rows.sort(function (x, y) {
      if (rank[x.verdict] !== rank[y.verdict]) return rank[x.verdict] - rank[y.verdict];
      if (x.verdict === "md") return y.a.spoilageRiskRupees - x.a.spoilageRiskRupees;
      if (x.verdict === "ro") return y.reorderQty - x.reorderQty;
      return x.p.daysToExpiry - y.p.daysToExpiry;
    });
    return rows;
  }

  // ------------------------------------------------- the expiry race strip --

  function raceHtml(row) {
    var days = row.p.daysToExpiry;
    var sell = Math.min(row.sellOutDays, Math.max(days * 2.5, 4));
    var horizon = Math.max(days, sell, 1) * 1.12;
    var expPct = Math.min(days / horizon * 100, 100);
    var sellPct = Math.min(sell / horizon * 100, 100);
    var spoil = row.sellOutDays > days && row.a.markdown.shortfall > 0;
    var fillPct = spoil ? expPct : sellPct;

    var ticks = "";
    if (horizon <= 16) {
      for (var i = 1; i < Math.ceil(horizon); i++) {
        ticks += '<span class="race-tick" style="left:' + (i / horizon * 100).toFixed(2) + '%"></span>';
      }
    }

    return '<div class="race-track" aria-hidden="true">' + ticks +
      '<div class="race-fill" style="width:' + fillPct.toFixed(2) + '%"></div>' +
      (spoil ? '<div class="race-spoil" style="left:' + expPct.toFixed(2) + '%;width:' + Math.max(sellPct - expPct, 2).toFixed(2) + '%"></div>' : "") +
      '<div class="race-exp" style="left:' + Math.min(expPct, 98.5).toFixed(2) + '%"></div>' +
    '</div>';
  }

  // One plain sentence tying time left, stock, and rupees together.
  // Templates contain no user text, so trusted HTML (the bolded ₹) is safe.
  function verdictLine(row) {
    if (row.a.markdown.needed) {
      return fmt(t().lineMd, {
        d: daysWord(row.p.daysToExpiry),
        risk: '<strong class="risk">' + rupees(row.a.spoilageRiskRupees) + "</strong>"
      });
    }
    if (row.needsReorder) {
      var cover = row.sellOutDays < 10 ? (Math.round(row.sellOutDays * 10) / 10) : Math.round(row.sellOutDays);
      return fmt(t().lineRo, { c: cover });
    }
    return t().lineOk;
  }

  // ---------------------------------------------------------------- cards --

  function orderPanelHtml(row) {
    var q = Math.max(1, row.reorderQty);
    return '<div class="act-panel order-panel" data-qty="' + q + '">' +
      '<button class="qty-btn dec" type="button" aria-label="' + esc(t().qtyLess) + '">−</button>' +
      '<span class="qty-val">' + q + "</span>" +
      '<button class="qty-btn inc" type="button" aria-label="' + esc(t().qtyMore) + '">+</button>' +
      '<button class="go-btn order-btn" type="button">' + esc(fmt(t().orderBtn, { n: q })) + "</button>" +
    "</div>";
  }

  function markPanelHtml(row) {
    var p = row.a.markdown.markdownPct;
    return '<div class="act-panel mark-panel" data-pct="' + p + '">' +
      '<button class="qty-btn dec" type="button" aria-label="' + esc(t().mdLess) + '">−</button>' +
      '<span class="qty-val">' + p + "%</span>" +
      '<button class="qty-btn inc" type="button" aria-label="' + esc(t().mdMore) + '">+</button>' +
      '<button class="go-btn mark-btn" type="button">' + esc(fmt(t().markBtn, { n: p })) + "</button>" +
    "</div>";
  }

  function doneHtml(type, entry) {
    var label = type === "order"
      ? fmt(t().ordered, { n: entry.value })
      : fmt(t().marked, { n: entry.value });
    return '<div class="act-done" data-type="' + type + '">' +
      '<span class="stamp stamp-done">' + esc(label + " · " + timeShort(entry.at)) + "</span>" +
      '<button class="link act-undo" type="button" data-type="' + type + '">' + esc(t().cancel) + "</button>" +
    "</div>";
  }

  function cardHtml(row) {
    var p = row.p, a = row.a;

    var stamps = "";
    if (a.markdown.needed) {
      stamps += '<span class="stamp stamp-md">' + esc(fmt(t().stampMarkdown, { n: a.markdown.markdownPct })) + "</span>";
    }
    if (row.needsReorder) {
      stamps += '<span class="stamp stamp-ro">' + esc(fmt(t().stampReorder, { n: row.reorderQty })) + "</span>";
    }
    if (!a.markdown.needed && !row.needsReorder) {
      stamps += '<span class="stamp stamp-ok">' + esc(t().stampOk) + "</span>";
    }

    var meta = esc(t().stock) + " " + p.currentStock +
      ' <span class="dot">·</span> ' + esc(t().expiry) + " " + esc(fmt(t().daysShort, { n: p.daysToExpiry })) +
      ' <span class="dot">·</span> ' + esc(t().avgPerDay) + " " + a.dailyMean.toFixed(1);

    var actions = "";
    if (a.markdown.needed) {
      var mrec = lastAction(p.id, "markdown");
      actions += mrec ? doneHtml("markdown", mrec) : markPanelHtml(row);
    }
    if (row.needsReorder) {
      var orec = lastAction(p.id, "order");
      actions += orec ? doneHtml("order", orec) : orderPanelHtml(row);
    }

    return '<article class="card v-' + row.verdict + '" data-id="' + esc(p.id) + '">' +
      '<div class="card-top">' +
        '<span class="icon-chip">' + iconSvg(resolveIconId(p)) + "</span>" +
        '<div class="names"><h3>' + esc(p.name) + "</h3></div>" +
        '<button class="icon-btn edit-btn" type="button" aria-label="' + esc(fmt(t().editAria, { name: p.name })) + '">✎</button>' +
      "</div>" +
      '<div class="stamps">' + stamps + "</div>" +
      raceHtml(row) +
      '<p class="verdict-line">' + verdictLine(row) + "</p>" +
      '<div class="meta-line">' + meta + "</div>" +
      actions +
      '<button class="ask-btn" type="button">' + esc(t().askWhy) + "</button>" +
      '<div class="chit" aria-live="polite" hidden></div>' +
    "</article>";
  }

  // ------------------------------------------------------ chips & grid html --

  function chipsHtml(all) {
    var counts = {};
    all.forEach(function (r) { counts[r.p.category] = (counts[r.p.category] || 0) + 1; });
    var cats = CAT_ORDER.filter(function (c) { return counts[c]; })
      .concat(Object.keys(counts).filter(function (c) { return CAT_ORDER.indexOf(c) < 0; }));
    var html = '<button class="chip" type="button" data-cat="" aria-pressed="' + String(!state.catFilter) + '">' +
      esc(t().all) + ' <span class="chip-n">' + all.length + "</span></button>";
    cats.forEach(function (c) {
      html += '<button class="chip" type="button" data-cat="' + esc(c) + '" aria-pressed="' + String(state.catFilter === c) + '">' +
        esc(catLabel(c)) + ' <span class="chip-n">' + counts[c] + "</span></button>";
    });
    return html;
  }

  function gridHtml(rows, total) {
    var html = "";
    if (state.filter || state.catFilter) {
      html += '<div class="filterbar"><button class="showall" type="button">✕ ' +
        esc(fmt(t().showAll, { n: total })) + "</button></div>";
    }
    if (!rows.length) {
      return html + '<p class="empty">' + esc(t().emptyMsg) + "</p>";
    }
    // Stat-tile filters are task lists, not shelf walks — one flat grid, no
    // near-empty category sections around a single card each.
    if (state.filter) {
      return html + '<div class="cat-grid">' + rows.map(cardHtml).join("") + "</div>";
    }
    var groups = {};
    rows.forEach(function (r) {
      (groups[r.p.category] = groups[r.p.category] || []).push(r);
    });
    var order = CAT_ORDER.concat(Object.keys(groups).filter(function (c) {
      return CAT_ORDER.indexOf(c) < 0;
    }));
    order.forEach(function (cat) {
      var g = groups[cat];
      if (!g || !g.length) return;
      html += '<section class="cat-sec">' +
        '<h2 class="cat-head"><span>' + esc(catLabel(cat)) + '</span><span class="cat-count">' + g.length + "</span></h2>" +
        '<div class="cat-grid">' + g.map(cardHtml).join("") + "</div>" +
      "</section>";
    });
    return html;
  }

  // --------------------------------------------------------------- render --

  function setStat(id, value, format, animate) {
    var el = document.getElementById(id);
    var from = Number(el.dataset.v || 0);
    el.dataset.v = value;
    el.classList.toggle("zero", value === 0);
    var g = G();
    if (!animate || !g || from === value) { el.textContent = format(value); return; }
    var o = { v: from };
    g.to(o, {
      v: value, duration: 0.85, ease: "power2.out",
      onUpdate: function () { el.textContent = format(o.v); },
      onComplete: function () { el.textContent = format(value); }
    });
  }

  function render(opts) {
    opts = opts || {};
    document.documentElement.lang = state.lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t()[el.getAttribute("data-i18n")] || "";
    });
    $("#fabBtn").setAttribute("aria-label", t().addStock);
    $("#closeSheet").setAttribute("aria-label", t().closeAria);
    $("#closeDrawer").setAttribute("aria-label", t().closeAria);
    $("#drawerTitle").textContent = t().actTitle;
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang));
    });
    document.querySelectorAll(".stat").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.filter === state.filter));
    });

    state.rows = analyzeAll();
    var all = state.rows;

    // Markdown (overstocked-and-expiring) and reorder (running low) are
    // independent signals — the tiles and their filtered views must match.
    var mdRows = all.filter(function (r) { return r.a.markdown.needed; });
    var roRows = all.filter(function (r) { return r.needsReorder && !r.a.markdown.needed; });
    var risk = mdRows.reduce(function (s, r) { return s + r.a.spoilageRiskRupees; }, 0);

    var count = function (v) { return String(Math.round(v)); };
    setStat("sumMarkdown", mdRows.length, count, opts.animateNums);
    setStat("sumReorder", roRows.length, count, opts.animateNums);
    setStat("sumRisk", risk, rupees, opts.animateNums);

    var visible = all;
    if (state.filter === "md") {
      visible = mdRows;
    } else if (state.filter === "ro") {
      visible = roRows;
    } else if (state.filter === "risk") {
      // Strictly items with real spoilage rupees at stake, worst first.
      visible = mdRows
        .filter(function (r) { return r.a.spoilageRiskRupees > 0; })
        .slice()
        .sort(function (a, b) { return b.a.spoilageRiskRupees - a.a.spoilageRiskRupees; });
    }
    if (state.catFilter) {
      visible = visible.filter(function (r) { return r.p.category === state.catFilter; });
    }

    $("#chips").innerHTML = chipsHtml(all);
    $("#grid").innerHTML = gridHtml(visible, all.length);

    renderActivity(opts.animateNums);
    updateActBadge(false);

    // Re-attach any advice already fetched for this language.
    all.forEach(function (r) {
      var note = state.aiNotes[r.p.id + ":" + state.lang];
      if (!note) return;
      var card = $("#grid").querySelector('[data-id="' + CSS.escape(r.p.id) + '"]');
      if (!card) return;
      fillChit(card.querySelector(".chit"), note.text, note.kind);
      card.querySelector(".ask-btn").textContent = t().askAgain;
    });
  }

  function animateGridIn() {
    var g = G();
    if (!g) return;
    var heads = document.querySelectorAll("#grid .cat-head");
    var cards = document.querySelectorAll("#grid .card");
    if (heads.length) {
      g.fromTo(heads, { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.06, ease: "power2.out", overwrite: "auto", clearProps: "opacity,transform" });
    }
    if (cards.length) {
      g.fromTo(cards, { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.03, ease: "power2.out", overwrite: "auto", clearProps: "opacity,transform" });
    }
  }

  // ----------------------------------------------------------- the chit --

  function fillChit(chit, text, kind) {
    chit.hidden = false;
    chit.classList.toggle("local", kind === "local");
    var words = text.split(/\s+/).map(function (w) {
      return '<span class="w">' + esc(w) + "</span>";
    }).join(" ");
    chit.innerHTML = '<p class="chit-text">' + words + "</p>" +
      '<div class="chit-meta"><span aria-hidden="true">' + (kind === "ai" ? "✳" : "📱") + "</span>" +
      esc(kind === "ai" ? t().aiTag : t().offlineTag) + "</div>";
  }

  function revealChit(card, chit, text, kind) {
    fillChit(chit, text, kind);
    var g = G();
    if (!g) return;
    g.fromTo(chit,
      { height: 0, opacity: 0, rotate: -2.5, y: -6, overflow: "hidden" },
      { height: "auto", opacity: 1, rotate: -0.4, y: 0, duration: 0.5, ease: "back.out(1.3)", clearProps: "height,overflow" });
    g.fromTo(chit.querySelectorAll(".w"),
      { opacity: 0, y: 4 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.013, delay: 0.12, ease: "power2.out" });
    card.classList.remove("flash");
    void card.offsetWidth;
    card.classList.add("flash");
  }

  // ----------------------------------------------------- ask-Munafa flow --

  function localTip(row) {
    var p = row.p, a = row.a;
    if (a.markdown.needed) {
      return fmt(t().tipMd, {
        name: p.name, pct: a.markdown.markdownPct, proj: a.markdown.projectedSales,
        stock: p.currentStock, risk: rupees(a.spoilageRiskRupees)
      });
    }
    if (row.needsReorder) {
      return fmt(t().tipRo, {
        name: p.name, qty: row.reorderQty, avg: a.dailyMean.toFixed(1),
        cover: (p.currentStock / Math.max(a.dailyMean, 0.1)).toFixed(1),
        margin: rupees(p.sellPrice - p.unitCost)
      });
    }
    return fmt(t().tipOk, { name: p.name, avg: a.dailyMean.toFixed(1) });
  }

  function askWhy(card, row, btn) {
    var chit = card.querySelector(".chit");
    var key = row.p.id + ":" + state.lang;

    btn.disabled = true;
    btn.innerHTML = '<span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>' + esc(t().thinking);

    function finish(text, kind) {
      state.aiNotes[key] = { text: text, kind: kind };
      revealChit(card, chit, text, kind);
      btn.disabled = false;
      btn.textContent = t().askAgain;
    }

    function fallback() { finish(localTip(row), "local"); }

    if (!navigator.onLine) {
      // Deliberate short beat so the offline answer still feels considered.
      setTimeout(fallback, reduced ? 0 : 350);
      return;
    }

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;

    fetch("/api/recommend", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: row.p, analysis: row.a, language: state.lang }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) {
        return r.json().then(function (b) { return { ok: r.ok, b: b }; });
      })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok || !res.b || !res.b.recommendation) throw new Error("bad response");
        finish(res.b.recommendation, "ai");
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        fallback(); // never block the shopkeeper on the network
      });
  }

  // -------------------------------------------------------- add/edit sheet --

  var sheet = $("#sheet");
  var form = $("#stockForm");

  function buildCatOptions(selected) {
    var cats = CAT_ORDER.slice();
    state.products.forEach(function (p) {
      if (cats.indexOf(p.category) < 0) cats.push(p.category);
    });
    $("#catSelect").innerHTML = cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === selected ? " selected" : "") + ">" +
        esc(catLabel(c)) + "</option>";
    }).join("");
  }

  function openSheet(product) {
    state.editingId = product ? product.id : null;
    $("#sheetTitle").textContent = product ? t().formEdit : t().formAdd;
    $("#deleteBtn").hidden = !product;
    $("#deleteBtn").textContent = t().remove;
    $("#cancelBtn").textContent = t().cancel;
    $("#saveBtn").textContent = t().save;
    $("#formError").hidden = true;
    form.reset();
    buildCatOptions(product ? product.category : "custom");
    if (product) {
      form.elements.name.value = product.name;
      form.elements.unitCost.value = product.unitCost;
      form.elements.sellPrice.value = product.sellPrice;
      form.elements.currentStock.value = product.currentStock;
      form.elements.daysToExpiry.value = product.daysToExpiry;
      form.elements.leadTimeDays.value = product.leadTimeDays;
      form.elements.salesHistory.value = product.salesHistory.join(", ");
    }
    sheet.showModal(); // entrance animation is CSS-driven via .sheet[open]
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim();
    var category = f.category.value || "custom";
    var unitCost = parseFloat(f.unitCost.value);
    var sellPrice = parseFloat(f.sellPrice.value);
    var currentStock = parseInt(f.currentStock.value, 10);
    var daysToExpiry = parseInt(f.daysToExpiry.value, 10);
    var leadTimeDays = parseInt(f.leadTimeDays.value, 10);
    if (!isFinite(leadTimeDays) || leadTimeDays < 1) leadTimeDays = 1;
    var sales = f.salesHistory.value.split(/[,\s]+/).filter(Boolean).map(Number)
      .filter(function (n) { return isFinite(n) && n >= 0; });

    var valid = name && isFinite(unitCost) && unitCost > 0 && isFinite(sellPrice) && sellPrice > 0 &&
      isFinite(currentStock) && currentStock >= 0 && isFinite(daysToExpiry) && daysToExpiry >= 0 &&
      sales.length >= 1;

    if (!valid) {
      var err = $("#formError");
      err.textContent = t().invalid;
      err.hidden = false;
      return;
    }

    var id;
    if (state.editingId) {
      id = state.editingId;
      var existing = state.products.find(function (p) { return p.id === id; });
      var catChanged = existing.category !== category;
      existing.name = name;
      existing.category = category;
      // Icons are decorative and follow the category; keep a product's own
      // mark unless it moved category.
      if (catChanged || !ICON_PATHS[resolveIconId(existing)]) {
        existing.icon = CAT_ICON[category] || "basket";
      }
      existing.unitCost = unitCost;
      existing.sellPrice = sellPrice;
      existing.currentStock = currentStock;
      existing.daysToExpiry = daysToExpiry;
      existing.leadTimeDays = leadTimeDays;
      existing.salesHistory = sales;
      // Numbers changed — cached advice and pending actions are stale.
      Object.keys(state.aiNotes).forEach(function (k) {
        if (k.indexOf(id + ":") === 0) delete state.aiNotes[k];
      });
      clearProductActivity(id);
    } else {
      id = "user-" + Date.now();
      state.products.push({
        id: id, name: name, category: category, icon: CAT_ICON[category] || "basket",
        unitCost: unitCost, sellPrice: sellPrice, currentStock: currentStock,
        daysToExpiry: daysToExpiry, leadTimeDays: leadTimeDays, salesHistory: sales
      });
    }

    saveProducts();
    sheet.close();
    render({ animateNums: true });

    var el = $("#grid").querySelector('[data-id="' + CSS.escape(id) + '"]');
    if (el) {
      el.classList.add("flash");
      el.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    }
  });

  $("#deleteBtn").addEventListener("click", function () {
    if (!state.editingId) return;
    if (!window.confirm(t().removeConfirm)) return;
    state.products = state.products.filter(function (p) { return p.id !== state.editingId; });
    saveProducts();
    sheet.close();
    render({ animateNums: true });
  });

  $("#cancelBtn").addEventListener("click", function () { sheet.close(); });
  $("#closeSheet").addEventListener("click", function () { sheet.close(); });

  // ------------------------------------------------------------- drawer --

  $("#actBtn").addEventListener("click", function () {
    renderActivity(false);
    $("#drawer").showModal();
    var g = G();
    if (g) {
      var tw = g.fromTo("#actList > li", { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, stagger: 0.035, delay: 0.12, ease: "power2.out", overwrite: "auto", clearProps: "opacity,transform" });
      // Same safety as the load choreography: stalled frames (background tab,
      // throttled webview) must never leave the list invisible.
      setTimeout(function () { if (tw.progress() < 1) tw.progress(1); }, 1500);
    }
  });
  $("#closeDrawer").addEventListener("click", function () { $("#drawer").close(); });
  $("#clearLog").addEventListener("click", function () {
    state.activity = [];
    saveActivity();
    render({ animateNums: false });
  });

  // Per-entry undo from the panel. Removing the entry and re-rendering drops
  // the product's card back to its live recommendation.
  $("#actList").addEventListener("click", function (e) {
    var undo = e.target.closest(".act-undo");
    if (!undo) return;
    var li = undo.closest(".act-item");
    if (!li) return;
    var id = li.getAttribute("data-entry");
    var entry = state.activity.find(function (en) { return en.id === id; });
    if (!entry) return;

    function commit() {
      removeActivityById(id);
      render({ animateNums: true });
      var card = $("#grid").querySelector('[data-id="' + CSS.escape(entry.productId) + '"]');
      if (card) card.classList.add("flash");
    }

    var g = G();
    if (!g) { commit(); return; }
    undo.disabled = true;
    g.to(li, {
      opacity: 0, x: 26, height: 0, marginTop: -10, paddingTop: 0, paddingBottom: 0,
      overflow: "hidden", duration: 0.28, ease: "power2.in", onComplete: commit
    });
  });

  // -------------------------------------------- share today's actions --

  // The honest answer to "where does an order go": the day's confirmed
  // actions become one plain-text message the owner sends to their real
  // supplier — native share sheet where the browser has one, clipboard
  // everywhere else.
  function buildShareText() {
    var loc = LOCALES[state.lang] || "en-IN";
    var lines = [fmt(t().shareTitle, {
      date: new Date().toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" })
    })];
    state.activity.forEach(function (en) {
      if (!isToday(en.at)) return;
      var deed = en.type === "order"
        ? fmt(t().shareOrder, { n: en.value })
        : fmt(t().shareMd, { n: en.value });
      lines.push("• " + en.name + ": " + deed);
    });
    return lines.join("\n");
  }

  function copyText(text) {
    function legacy() {
      return new Promise(function (resolve, reject) {
        // The textarea must live inside the open modal dialog to take focus.
        var host = $("#drawer");
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
        host.appendChild(ta);
        ta.focus();
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { /* fall through */ }
        host.removeChild(ta);
        if (ok) resolve(); else reject(new Error("copy failed"));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(legacy);
    }
    return legacy();
  }

  var shareNoteTimer = null;

  function showShareNote(text) {
    var note = $("#shareNote");
    note.textContent = text;
    note.hidden = false;
    var g = G();
    if (g) {
      g.fromTo(note, { opacity: 0, y: -4 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform" });
    }
    if (shareNoteTimer) clearTimeout(shareNoteTimer);
    shareNoteTimer = setTimeout(function () {
      if (g) {
        g.to(note, { opacity: 0, duration: 0.3, onComplete: function () {
          note.hidden = true;
          g.set(note, { clearProps: "opacity" });
        } });
      } else {
        note.hidden = true;
      }
    }, 3200);
  }

  $("#shareBtn").addEventListener("click", function () {
    var text = buildShareText();
    function viaClipboard() {
      copyText(text).then(function () { showShareNote(t().shareCopied); });
    }
    if (navigator.share) {
      navigator.share({ text: text }).catch(function (err) {
        // Closing the native sheet is not a failure; anything else falls back.
        if (err && err.name === "AbortError") return;
        viaClipboard();
      });
      return;
    }
    viaClipboard();
  });

  // ---------------------------------------------------------- global wiring --

  $("#grid").addEventListener("click", function (e) {
    if (e.target.closest(".showall")) {
      state.filter = null;
      state.catFilter = null;
      render({ animateNums: false });
      animateGridIn();
      return;
    }

    var card = e.target.closest(".card");
    if (!card) return;
    var row = state.rows.find(function (r) { return r.p.id === card.dataset.id; });
    if (!row) return;

    var qtyBtn = e.target.closest(".qty-btn");
    if (qtyBtn) {
      var inc = qtyBtn.classList.contains("inc");
      var op = qtyBtn.closest(".order-panel");
      var mp = qtyBtn.closest(".mark-panel");
      if (op) {
        var qty = Math.max(1, Math.min(999, Number(op.dataset.qty) + (inc ? 1 : -1)));
        op.dataset.qty = qty;
        op.querySelector(".qty-val").textContent = qty;
        op.querySelector(".order-btn").textContent = fmt(t().orderBtn, { n: qty });
      } else if (mp) {
        var pct = Math.max(5, Math.min(70, Number(mp.dataset.pct) + (inc ? 5 : -5)));
        mp.dataset.pct = pct;
        mp.querySelector(".qty-val").textContent = pct + "%";
        mp.querySelector(".mark-btn").textContent = fmt(t().markBtn, { n: pct });
      }
      return;
    }

    var confirmed = null; // "order" | "markdown"
    var orderBtn = e.target.closest(".order-btn");
    var markBtn = e.target.closest(".mark-btn");
    if (orderBtn) {
      var op2 = orderBtn.closest(".order-panel");
      addActivity(row.p, "order", Number(op2.dataset.qty) || row.reorderQty);
      op2.outerHTML = doneHtml("order", lastAction(row.p.id, "order"));
      confirmed = "order";
    } else if (markBtn) {
      var mp2 = markBtn.closest(".mark-panel");
      addActivity(row.p, "markdown", Number(mp2.dataset.pct) || row.a.markdown.markdownPct);
      mp2.outerHTML = doneHtml("markdown", lastAction(row.p.id, "markdown"));
      confirmed = "markdown";
    }
    if (confirmed) {
      var g = G();
      var stampEl = card.querySelector('.act-done[data-type="' + confirmed + '"] .stamp-done');
      if (g && stampEl) {
        g.fromTo(stampEl, { scale: 1.5, rotate: -9, opacity: 0 },
          { scale: 1, rotate: -1, opacity: 1, duration: 0.45, ease: "back.out(2)", clearProps: "opacity" });
      }
      return;
    }

    var undoBtn = e.target.closest(".act-undo");
    if (undoBtn) {
      var type = undoBtn.dataset.type;
      removeLastAction(row.p.id, type);
      var doneEl = undoBtn.closest(".act-done");
      doneEl.outerHTML = type === "order" ? orderPanelHtml(row) : markPanelHtml(row);
      return;
    }

    var askBtn = e.target.closest(".ask-btn");
    if (askBtn && !askBtn.disabled) { askWhy(card, row, askBtn); return; }
    if (e.target.closest(".edit-btn")) openSheet(row.p);
  });

  $("#chips").addEventListener("click", function (e) {
    var chip = e.target.closest(".chip");
    if (!chip) return;
    var cat = chip.dataset.cat || null;
    state.catFilter = (state.catFilter === cat) ? null : cat;
    render({ animateNums: false });
    animateGridIn();
  });

  document.querySelectorAll(".stat").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.dataset.filter;
      state.filter = state.filter === f ? null : f;
      render({ animateNums: false });
      animateGridIn();
    });
  });

  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      if (state.lang === b.dataset.lang) return;
      state.lang = b.dataset.lang;
      try { localStorage.setItem(LS_LANG, state.lang); } catch (e) { /* ignore */ }
      render({ animateNums: false });
      var g = G();
      if (g) g.fromTo("#main", { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
    });
  });

  $("#addBtn").addEventListener("click", function () { openSheet(null); });
  $("#fabBtn").addEventListener("click", function () { openSheet(null); });

  $("#resetBtn").addEventListener("click", function () {
    try {
      localStorage.removeItem(LS_PRODUCTS);
      localStorage.removeItem(LS_ACTIVITY);
    } catch (e) { /* ignore */ }
    state.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
    state.activity = [];
    state.aiNotes = {};
    state.filter = null;
    state.catFilter = null;
    render({ animateNums: true });
  });

  // ------------------------------------------------------- load choreography --

  function intro() {
    var g = G();
    if (!g) return;
    var tl = g.timeline({ defaults: { ease: "power3.out" } });
    // Safety: if frames stall (background tab, throttled webview), never leave
    // the page half-hidden — jump the choreography to its end state.
    setTimeout(function () { if (tl.progress() < 1) tl.progress(1); }, 4000);
    tl.from(".board", { y: -30, opacity: 0, duration: 0.65, ease: "back.out(1.4)" })
      .from(".counter", { y: 16, opacity: 0, duration: 0.45 }, "-=0.3")
      .from(".stat", { y: 24, opacity: 0, stagger: 0.09, duration: 0.5, ease: "back.out(1.6)" }, "-=0.15")
      .from("#chips .chip", { y: 10, opacity: 0, stagger: 0.04, duration: 0.35 }, "-=0.25")
      .from(".cat-head", { x: -14, opacity: 0, stagger: 0.09, duration: 0.4 }, "-=0.15")
      .from(".card", { y: 28, opacity: 0, stagger: 0.05, duration: 0.5, ease: "back.out(1.2)" }, "-=0.3")
      .from(".race-fill", { scaleX: 0, transformOrigin: "0 50%", stagger: 0.045, duration: 0.7, ease: "power4.out" }, "-=0.55")
      .from(".race-exp", { y: -12, opacity: 0, stagger: 0.045, duration: 0.35, ease: "back.out(2.5)" }, "-=0.7")
      .from(".race-spoil", { opacity: 0, stagger: 0.045, duration: 0.4 }, "-=0.7")
      .from(".foot", { opacity: 0, duration: 0.4 }, "-=0.4");
  }

  // ----------------------------------------------------------------- boot --

  if (window.gsap) window.gsap.config({ nullTargetWarn: false });
  render({ animateNums: true });
  intro();
})();
