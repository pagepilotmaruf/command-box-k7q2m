// #sell: selling and client pack. 12 ready commands (fill the boxes, then copy or run) and 5 small tools that run on the phone only.
// Add a command to C or a tool to T and it shows on the page and in the home search (window.__SELL) by itself.
// Safe zones, caption limits and posting hours were checked on the pages in SRC; recheck them when editing.
(function(){
  var box=document.getElementById('sellBox'), M=window.__MK; if(!box||!M) return;
  var K='pm_sell', bn=M.bn, esc=M.esc, CHECKED='২ জানুয়ারি ২০২৭';
  var SRC={zone:[['Reels (AdKit)','https://adkit.so/tools/safe-zones/meta'],['TikTok ও Shorts','https://adaptlypost.com/blog/social-media-safe-zones-2027-complete-guide']],
    cap:[['ক্যাপশনের সীমা','https://www.zebracat.ai/calculator/caption-character-counter'],['YouTube হ্যাশট্যাগ','https://support.google.com/youtube/answer/6390658?hl=en']],
    time:[['Buffer: ১.৪ কোটি পোস্ট','https://buffer.com/resources/best-time-to-post-on-facebook/'],['বাংলাদেশের সময়ের তালিকা','https://sabujkundu.com/best-times-to-post-on-social-media-in-bangladesh-bst']]};

  // id, t title, k extra search words, f boxes [key, label, example, long text?], at file to attach, p command, s tips, out result, job task, to links
  // boxes that share a key (product, price) fill each other. Long text is never saved: it can hold a customer's message.
  var C=[
    {id:'c1',t:'পণ্যের ছবি থেকে বিক্রির ভিডিও প্যাক',k:'product video sales reel hook পণ্য বিজ্ঞাপন ভিডিও স্ক্রিপ্ট',at:'পণ্যের ছবি',f:[['prod','পণ্যের নাম','যেমন: সুতির থ্রি-পিস'],['price','দাম (টাকা)','যেমন: ১২৫০'],['who','কারা কিনবে','যেমন: ২০-৩৫ বছরের মেয়েরা']],
      p:'আমার পণ্যের ছবি ও দাম দিলাম। ১৫ সেকেন্ডের বিক্রির ভিডিওর জন্য দাও: ১) প্রথম ২ সেকেন্ডের হুক ২) দৃশ্য অনুযায়ী স্ক্রিপ্ট, প্রতি দৃশ্যের সেকেন্ডসহ ৩) থাম্বনেইলের বড় বাংলা লেখা ৪) ক্যাপশন ৫) কমেন্টে লেখার একটা কীওয়ার্ড। ছবিতে যা নেই সেই গুণ বানিয়ে লিখবে না। সহজ বাংলায়, বাড়তি কথা না।',
      s:['ছবি দিনের আলোয় তুলুন, পেছনে ফাঁকা রাখুন।','পণ্য হাতে ধরা বা ব্যবহার করার একটা ছবিও দিন।'],out:'হুক, দৃশ্য ধরে স্ক্রিপ্ট, থাম্বনেইলের লেখা, ক্যাপশন আর কীওয়ার্ড।',job:'আজ একটা পণ্যের প্যাক বানিয়ে ফোনেই ১৫ সেকেন্ডের ভিডিও তুলুন।',to:[['#make','এক কমান্ডে পুরো ভিডিও'],['#thumb','থাম্বনেইলে লেখা বসান']]},
    {id:'c2',t:'অ্যাডে লাভ হচ্ছে কি না, হিসাব',k:'ads profit loss boost অ্যাড বুস্ট লাভ লোকসান হিসাব',f:[['spend','অ্যাডে মোট খরচ (টাকা)','যেমন: ৩০০০'],['sold','কয়টা বিক্রি হয়েছে','যেমন: ১৫'],['price','একটার দাম (টাকা)','যেমন: ১২৫০'],['cost','একটায় আপনার খরচ (টাকা)','কেনা, প্যাকেট, ডেলিভারি মিলিয়ে']],
      p:'আমার অ্যাডের খরচ, বিক্রির সংখ্যা আর পণ্যের দাম দিলাম। হিসাব করে বলো: মোট আয়, মোট খরচ, লাভ বা লোকসান, প্রতি বিক্রিতে অ্যাড খরচ, আর একটা বিক্রিতে সর্বোচ্চ কত অ্যাড খরচ করা যায়। লোকসান হলে কোন ৩টা জিনিস আগে বদলাবো, সিরিয়ালে বলো। হিসাবের ধাপ দেখাও।',
      s:['ডলারে খরচ হলে টাকায় বদলে লিখুন।','ফেরত আসা অর্ডার বাদ দিয়ে বিক্রি গুনুন।'],out:'লাভ না লোকসান, আর আগে কোন ৩টা জিনিস বদলাবেন।',job:'শেষ ৭ দিনের অ্যাডের হিসাব বের করুন।',to:[['t1','নিজে হিসাব করুন']]},
    {id:'c3',t:'ফলোয়ার অ্যাড নাকি সেলস অ্যাড',k:'follower ad sales ad budget boost ফলোয়ার বাজেট অ্যাড কোনটা',f:[['fol','পেজে কত ফলোয়ার','যেমন: ২৩০০'],['views','শেষ ৭ দিনের ভিউ','যেমন: ১৮০০০'],['goal','লক্ষ্য কী','যেমন: মাসে ৩০টা অর্ডার'],['budget','কত টাকা খরচ করতে পারবেন','যেমন: ২০০০']],
      p:'আমার পেজের ফলোয়ার, শেষ ৭ দিনের ভিউ আর লক্ষ্য দিলাম। বলো এখন ফলোয়ার অ্যাড, সেলস অ্যাড, নাকি কোনোটাই না। কেন, কত টাকা বাজেটে, কয়দিন টেস্ট করবো। কোন সংখ্যা দেখলে অ্যাড বন্ধ করবো আর কোনটা দেখলে বাজেট বাড়াবো, সেটাও বলো। নিশ্চিত ফলের কথা দেবে না।',
      s:['ভিউ পাবেন পেজের Insights বা Professional dashboard-এ।','টেস্টের টাকা এমন রাখুন, যা চলে গেলে সমস্যা হবে না।'],out:'কোন অ্যাড, কত বাজেট, কয়দিন আর কখন থামবেন।',job:'উত্তরটা সেভ করে ছোট বাজেটে একটা টেস্ট চালান।',to:[['t1','অ্যাডের লাভ হিসাব']]},
    {id:'c4',t:'কমেন্ট কীওয়ার্ড অটোমেশন সেটআপ',k:'comment keyword auto reply inbox manychat কমেন্ট অটো রিপ্লাই ইনবক্স',f:[['topic','পোস্টের বিষয়','যেমন: ফ্রি রেসিপি PDF'],['link','যে লিংক পাঠাবেন','যেমন: আপনার PDF বা পেজের লিংক']],
      p:'আমার পোস্টের বিষয় দিলাম। একটা ছোট কীওয়ার্ড বেছে দাও, ৩ রকম পাবলিক রিপ্লাই লিখে দাও, আর ইনবক্সে পাঠানোর মেসেজটা সাজিয়ে দাও: প্রথমে উপকার, তারপর লিংক, শেষে একটা প্রশ্ন। কীওয়ার্ডের বানান ভুল হলে মানুষ আর কী কী লিখতে পারে, সেগুলোও দাও। শেষে Meta Business Suite-এ কোথায় বসাবো, ধাপে ধাপে বলো।',
      s:['কীওয়ার্ড এক শব্দের রাখুন।','চালু করার পর অন্য একটা আইডি থেকে কমেন্ট করে দেখুন।'],out:'কীওয়ার্ড, ৩টা রিপ্লাই, ইনবক্সের মেসেজ আর বসানোর ধাপ।',job:'একটা পোস্টে বসিয়ে নিজে কমেন্ট করে পরীক্ষা করুন।',to:[['#auto','অটোমেশন রেসিপি'],['#tgwa','টেলিগ্রাম ও হোয়াটসঅ্যাপ টুল']]},
    {id:'c5',t:'লিডকে সিরিয়ালে উত্তর',k:'lead customer message reply inbox কাস্টমার মেসেজ উত্তর বিক্রি',f:[['lead','লিডের মেসেজ','তার লেখাটা এখানে পেস্ট করুন',1],['offer','আপনি কী বিক্রি করেন','যেমন: থাম্বনেইল বানানোর সার্ভিস'],['price','দাম (টাকা)','যেমন: ১২৫০'],['pay','পেমেন্টের নিয়ম','যেমন: অর্ধেক আগে, বাকি কাজ শেষে']],
      p:'একজন নতুন লিড মেসেজ দিয়েছে, তার লেখাটা দিলাম। উত্তরটা সিরিয়ালে সাজিয়ে দাও: ১) ছোট পরিচিতি ২) কী কী পাবে ৩) দাম ৪) পেমেন্টের নিয়ম ৫) শেষে একটা সহজ প্রশ্ন। ছোট, সহজ বাংলা। সে যা জানতে চেয়েছে সেটার উত্তর আগে দাও। সাথে ২ দিন পরে পাঠানোর একটা ভদ্র মনে করানো মেসেজও দাও।',
      s:['লিডের নাম, ফোন নম্বর আর ঠিকানা মুছে পেস্ট করুন।'],out:'পাঠানোর মতো উত্তর আর ২ দিন পরের একটা মেসেজ।',job:'উত্তরটা নিজে একবার পড়ে তারপর পাঠান।'},
    {id:'c6',t:'ক্লায়েন্টের দামের প্যাকেজ',k:'client package price service freelancing ক্লায়েন্ট প্যাকেজ সার্ভিস দাম',f:[['offer','কী সার্ভিস দেবেন','যেমন: ফেসবুক পেজ চালানো'],['count','মাসে কয়টা পোস্ট বা ভিডিও','যেমন: ১২টা পোস্ট, ৪টা ভিডিও'],['hours','একটা বানাতে কত সময় লাগে','যেমন: ২ ঘণ্টা']],
      p:'আমি যে সার্ভিস দেবো আর মাসে কয়টা পোস্ট বা ভিডিও করবো দিলাম। ৩টা প্যাকেজ বানাও: ছোট, মাঝারি, বড়। প্রতিটায় কী কী থাকবে, কী থাকবে না, কয়বার বদলানো যাবে, দাম কত রাখবো আর কোনটা আগে বলবো। আমার সময় ধরে দাম কীভাবে এলো দেখাও। শেষে ক্লায়েন্টকে পাঠানোর ছোট মেসেজ লিখে দাও।',
      s:['এআইয়ের দাম একটা আন্দাজ। আপনার এলাকার ২-৩ জনের দামের সাথে মিলিয়ে নিন।'],out:'৩টা প্যাকেজ, দামের হিসাব আর পাঠানোর মেসেজ।',job:'মাঝারি প্যাকেজটা একজন ক্লায়েন্টকে পাঠান।',to:[['#income','আয়ের ১০০০ উপায়']]},
    {id:'c7',t:'ক্লায়েন্টের মাসিক রিপোর্ট',k:'client monthly report রিপোর্ট ক্লায়েন্ট মাস শেষে',f:[['posts','এই মাসে কয়টা পোস্ট','যেমন: ১৬'],['mviews','মোট ভিউ, আগের মাসসহ','যেমন: ৪৫০০০, আগের মাসে ৩২০০০'],['mfol','নতুন ফলোয়ার','যেমন: ৩২০'],['sold','বিক্রি বা মেসেজ কয়টা','যেমন: ১৫'],['best','সবচেয়ে ভালো পোস্ট কোনটা','যেমন: ঈদ অফারের ভিডিও']],
      p:'এই মাসের পোস্ট, ভিউ, ফলোয়ার আর বিক্রির সংখ্যা দিলাম। ক্লায়েন্টকে পাঠানোর মতো এক পেজের রিপোর্ট বানাও: কী ভালো হয়েছে, কী হয়নি, আগামী মাসে কী করবো। শুরুতে ২ লাইনে মূল কথা, তারপর সংখ্যার ছোট টেবিল। আগের মাসের সংখ্যা থাকলে কত শতাংশ বদলেছে দেখাও। খারাপ ফল লুকাবে না, কারণ না জানলে আন্দাজ লিখে দাও।',
      s:['সংখ্যাগুলো Insights থেকে হুবহু নিন।'],out:'এক পেজের রিপোর্ট, সরাসরি পাঠানো যায়।',job:'মাসের শেষ দিনে রিপোর্টটা পাঠিয়ে আগামী মাসের কাজ ঠিক করুন।'},
    {id:'c8',t:'থাম্বনেইলের লেখা যাচাই',k:'thumbnail text spelling check থাম্বনেইল বানান যাচাই',at:'থাম্বনেইলের ছবি',f:[['vtopic','ভিডিওর বিষয়','যেমন: ১০ মিনিটে বিরিয়ানি']],
      p:'থাম্বনেইলের ছবি দিলাম। ছবির বাংলা লেখাটা আগে হুবহু লিখে দাও, তারপর বানান ঠিক আছে কি না দেখো। লেখা মোবাইলে ছোট করে দেখলে পড়া যায় কি না বলো: মাপ, রং, পেছনের ছবি। একই কথার আরো ২টা ছোট ও জোরালো লেখা দাও, প্রতিটা ৪ শব্দের মধ্যে। ভিডিওতে যা নেই এমন কথা লিখবে না।',
      s:['এআই বাংলা বানানে মাঝে মাঝে ভুল করে। সন্দেহ হলে অভিধানে দেখে নিন।'],out:'বানান ঠিক কি না, পড়া যায় কি না, আর ২টা নতুন লেখা।',job:'নতুন লেখার একটা বসিয়ে দুটো পাশাপাশি দেখুন।',to:[['t2','সেফ-জোনে দেখুন'],['#thumb','থাম্বনেইলে লেখা বসান']]},
    {id:'c9',t:'ভয়েস আর দৃশ্য মিলেছে কি না যাচাই',k:'srt voice scene match sync ভয়েস দৃশ্য মেলানো সাবটাইটেল',at:'SRT ফাইল',f:[['scenes','দৃশ্যের তালিকা','১. ছেলেটা দোকানে ঢোকে\n২. দাম শুনে অবাক',1]],
      p:'আমার SRT ফাইল আর দৃশ্যের তালিকা দিলাম। কোন দৃশ্য কোন লাইনের সাথে যাবে সিরিয়ালে সাজাও। টেবিলে দাও: দৃশ্য, শুরু, শেষ, ভয়েসের লাইন, মিলেছে কি না। যেখানে মিলছে না সেখানে ঠিক করে দাও। SRT-র সময় বদলাবে না। কোনো লাইনে দৃশ্য না থাকলে নতুন দৃশ্যের কথা বলো।',
      s:['SRT না থাকলে আগে অ্যাপ থেকেই বানিয়ে নিন।'],out:'সময়সহ টেবিল: কোন দৃশ্য কোন লাইনে।',job:'টেবিল দেখে এডিটে দৃশ্যগুলো বসান।',to:[['#srt','অডিও থেকে সাবটাইটেল']]},
    {id:'c10',t:'বড় ভিডিও থেকে ৫টা শর্টস',k:'long video shorts reels clip বড় ভিডিও শর্টস রিল কাটা',at:'সময়সহ লেখা বা SRT ফাইল',f:[['vtopic','ভিডিওর বিষয়','যেমন: ১০ মিনিটে বিরিয়ানি'],['who','কারা দেখে','যেমন: নতুন রাঁধুনি']],
      p:'আমার বড় ভিডিওর লেখা আর সময় দিলাম। সবচেয়ে ভালো ৫টা অংশ বেছে দাও। প্রতিটায়: শুরু ও শেষের সময়, হুক লাইন, টাইটেল, ক্যাপশন, আর কেন এই অংশ। প্রতিটা ২০ থেকে ৫০ সেকেন্ডের, আর আগের অংশ না দেখলেও যেন বোঝা যায়। সময় শুধু আমার দেওয়া লেখা থেকে নেবে। কোনটা আগে পোস্ট করবো সেটাও বলো।',
      s:['সময় মিলিয়ে দেখে তারপর কাটুন।'],out:'৫টা অংশের সময়, হুক, টাইটেল আর ক্যাপশন।',job:'প্রথমটা আজই কেটে ৯:১৬ মাপে পোস্ট করুন।',to:[['#srt','অডিও থেকে সাবটাইটেল'],['#yt','ইউটিউব টাইটেল ও চ্যাপ্টার']]},
    {id:'c11',t:'রিভিউ চাওয়ার মেসেজ',k:'review testimonial feedback রিভিউ কাস্টমার ছাত্র মতামত',f:[['offer','সে কী নিয়েছে','যেমন: থাম্বনেইল বানানোর সার্ভিস'],['happy','কী নিয়ে খুশি','যেমন: সময়মতো কাজ পেয়েছে']],
      p:'একজন ছাত্র বা কাস্টমার খুশি হয়েছে। তাকে পাঠানোর মতো ছোট মেসেজ লিখে দাও, যাতে সে নিজের ভাষায় রিভিউ দেয়। টাকার কথা থাকবে না, জোর করা যাবে না। রিভিউতে কী লিখতে হবে তা বলে দেবে না, শুধু ২টা সহজ প্রশ্ন দাও। রিভিউটা পেজে দেখানোর অনুমতিও ভদ্রভাবে চাও। ২ রকম মেসেজ দাও।',
      s:['রিভিউ নিজে বানাবেন না, পেলে হুবহু দেখান।','নাম বা ছবি দেখানোর আগে অনুমতি নিন।'],out:'২টা ছোট মেসেজ, অনুমতি চাওয়াসহ।',job:'আজ একজন খুশি কাস্টমারকে পাঠান।'},
    {id:'c12',t:'কপিরাইট ক্লেইম এলে কী করবো',k:'copyright claim dispute strike appeal কপিরাইট ক্লেইম স্ট্রাইক আপিল',f:[['claim','ক্লেইমের লেখা','নোটিশের লেখাটা এখানে পেস্ট করুন',1],['plat','কোথায় এসেছে','যেমন: ইউটিউব'],['used','ভিডিওতে কার জিনিস আছে','যেমন: একটা গান, লাইসেন্স নেই']],
      p:'আমার ভিডিওতে ক্লেইম এসেছে, লেখাটা দিলাম। সহজ বাংলায় বলো: এটা ক্লেইম না স্ট্রাইক, কেন এসেছে, ভিডিও থাকবে কি না, আয় কে পাবে, আপিল করবো কি না, করলে কী লিখবো। আমার অধিকার বা লাইসেন্স না থাকলে আপিল করতে মানা করো আর গান বদলানো বা অংশ কাটার উপায় বলো। মিথ্যা কথা লিখে দেবে না।',
      s:['ক্লেইম আর স্ট্রাইক এক নয়। ক্লেইমে সাধারণত ভিডিও থাকে, স্ট্রাইকে ভিডিও সরে যায়।','ইউটিউবে আপত্তি জানালে দাবিদার ৩০ দিন সময় পায়।','অধিকার না থাকলে আপত্তি দেবেন না, স্ট্রাইক আসতে পারে। ক্রেডিট দিলেই অধিকার হয় না।'],out:'কী হয়েছে, কী করবেন, আর আপিলের লেখা।',job:'নোটিশের স্ক্রিনশট রেখে তারপর সিদ্ধান্ত নিন।',
      to:[['https://support.google.com/youtube/answer/2797454?hl=en','ইউটিউবের নিয়ম'],['#free','কপিরাইট ছাড়া গান']]}
  ];
  var T=[
    {id:'t1',i:'📊',t:'অ্যাডের লাভ ক্যালকুলেটর',k:'ads profit calculator roas অ্যাড লাভ লোকসান হিসাব ক্যালকুলেটর',d:'খরচ, বিক্রি আর দাম বসালেই লাভ না লোকসান।'},
    {id:'t2',i:'📱',t:'থাম্বনেইল সেফ-জোন প্রিভিউ',k:'safe zone thumbnail reels shorts tiktok 9:16 সেফ জোন থাম্বনেইল ঢাকা পড়ে',d:'৯:১৬ ছবির কোন লেখা ঢাকা পড়বে, দেখুন।'},
    {id:'t3',i:'✍️',t:'ক্যাপশন যাচাই',k:'caption check character hashtag count link ক্যাপশন অক্ষর হ্যাশট্যাগ গোনা',d:'অক্ষর, হ্যাশট্যাগ আর লিংক এক নজরে।'},
    {id:'t4',i:'🧮',t:'পণ্যের লাভ ক্যালকুলেটর',k:'product profit calculator cod delivery পণ্য লাভ ডেলিভারি ফেরত হিসাব',d:'সব খরচ বাদে আসলে কত থাকে।'},
    {id:'t5',i:'🕗',t:'বাংলাদেশে পোস্টের সময়',k:'best time to post bangladesh পোস্টের সময় কখন পোস্ট সকাল দুপুর রাত',d:'সকাল, দুপুর, রাত: কখন কী দেবেন।'}
  ];

  // ---- saved boxes ----
  var S={v:{},n:{}};
  try{ var j=JSON.parse(localStorage.getItem(K)||'null'); if(j&&typeof j==='object'){ ['v','n'].forEach(function(g){ if(j[g]&&typeof j[g]==='object') Object.keys(j[g]).forEach(function(k){ S[g][k]=String(j[g][k]) }) }) } }catch(e){}
  function store(){ try{localStorage.setItem(K,JSON.stringify(S))}catch(e){} }
  var LONG={}; // long boxes, kept in memory only
  function $(i){ return document.getElementById(i) }
  function val(f){ return ((f[3]?LONG[f[0]]:S.v[f[0]])||'').trim() }

  function cmd(c){ var have=c.f.filter(val), miss=c.f.filter(function(f){return !val(f)});
    return c.p+(have.length?'\n\nআমার তথ্য:\n'+have.map(function(f){return '- '+f[1]+': '+val(f)}).join('\n'):'')+
      (c.at||miss.length?'\n\n'+(c.at?c.at+' না পেলে আগে চাও। ':'')+(miss.length?'আগে জেনে নাও: '+miss.map(function(f){return f[1]}).join('; ')+'।':''):'') }

  // ---- numbers ----
  // reads Bangla or English digits, commas and ৳; '' when empty, NaN when it is not a number
  function num(s){ s=String(s||'').replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/[,\s৳%]|টাকা|টা/g,''); return s===''?'':/^\d*\.?\d+$|^\d+\.$/.test(s)?parseFloat(s):NaN }
  function fmt(n){ return bn((Math.round(n*100)/100).toLocaleString('en-IN')) }
  function tk(n){ return (n<0?'−':'')+'৳'+fmt(Math.abs(Math.round(n))) }
  function rows(a){ return '<table class="srt">'+a.map(function(r){return '<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td></tr>'}).join('')+'</table>' }
  function verdict(n,good,bad){ return '<p class="sv '+(n>0?'good':n<0?'badv':'')+'">'+(n>0?'✓ '+good+' ':n<0?'⚠️ '+bad+' ':'সমান সমান ')+'<b>'+tk(Math.abs(n))+'</b></p>' }

  function ads(v){ var inc=v.n*v.p, pc=v.n*(v.c||0), net=inc-v.s-pc, room=v.p-(v.c||0);
    return {inc:inc,pc:pc,net:net,per:v.n?v.s/v.n:null,room:room,x:v.s?inc/v.s:null,need:room>0?Math.ceil(v.s/room):null} }
  function prod(v){ var fee=v.p*(v.f||0)/100, one=v.p-v.b-(v.d||0)-(v.k||0)-fee, r=v.r||0;
    return {fee:fee,one:one,pct:v.p?one/v.p*100:0,min:(v.f||0)<100?Math.ceil(((v.b+(v.d||0)+(v.k||0))/(1-(v.f||0)/100))-1e-9):null,hun:(100-r)*one-r*(v.l||0)} }
  var CALC={
    t1:{f:[['s','অ্যাডে মোট খরচ','৩০০০',1],['n','কয়টা বিক্রি','১৫',1],['p','একটার দাম','১২৫০',1],['c','একটায় আপনার খরচ (কেনা, প্যাকেট, ডেলিভারি)','৮০০']],
      go:function(v){ var r=ads(v), tip;
        if(r.room<=0) tip='একটা বিক্রিতেই লোকসান। আগে দাম বা পণ্যের খরচ ঠিক করুন, তারপর অ্যাড দিন।';
        else if(!v.n) tip='এখনো বিক্রি হয়নি। খরচ উঠতে অন্তত '+fmt(r.need)+'টা বিক্রি লাগবে।';
        else if(r.net<0) tip='খরচ উঠতে মোট '+fmt(r.need)+'টা বিক্রি লাগত। আগে ভিডিওর হুক, তারপর অফার, শেষে দর্শক বাছাই বদলে দেখুন।';
        else tip='প্রতি বিক্রিতে অ্যাড খরচ '+tk(r.room)+'-এর নিচে রাখতে পারলে লাভ থাকবে।';
        return verdict(r.net,'লাভ','লোকসান')+rows([['মোট বিক্রি',tk(r.inc)],['অ্যাড খরচ',tk(v.s)],['পণ্যের খরচ',v.c===''?'দেননি':tk(r.pc)],['প্রতি বিক্রিতে অ্যাড খরচ',r.per===null?'বিক্রি নেই':tk(r.per)],['একটায় সর্বোচ্চ অ্যাড খরচ',r.room>0?tk(r.room):'নেই'],['১ টাকা অ্যাডে বিক্রি',r.x===null?'অ্যাড খরচ নেই':fmt(r.x)+' টাকা']])+
          '<p>'+tip+'</p>'+(v.c===''?'<p><b>পণ্যের খরচ দেননি</b>, তাই আসল লাভ এর চেয়ে কম।</p>':'')+'<button class="ghost wide" type="button" data-sl="toai">🤖 এই হিসাব এআই-কে দেখান</button>' }},
    t4:{f:[['b','কেনা দাম','৭০০',1],['p','বিক্রির দাম','১২৫০',1],['d','ডেলিভারি খরচ (আপনি দিলে)','৮০'],['k','প্যাকেট ও অন্য খরচ','২০'],['f','টাকা তোলার ফি (%)','১'],['r','১০০ অর্ডারে কয়টা ফেরত আসে','১০'],['l','একটা ফেরতে কত লোকসান','১৩০']],
      go:function(v){ var r=prod(v); if(v.r>100||v.f>=100) return '<p class="sv badv">⚠️ ফেরত ১০০-এর বেশি বা ফি ১০০% হতে পারে না।</p>';
        var show=[['একটায় মোট খরচ',tk(v.p-r.one)],['দামের কত ভাগ থাকে',(r.pct<0?'−':'')+fmt(Math.abs(Math.round(r.pct*10)/10))+'%'],['এর নিচে বেচলে লোকসান',tk(r.min)]];
        if(v.r!=='') show.push(['১০০ অর্ডারে শেষে থাকে',tk(r.hun)]);
        return verdict(r.one,'একটায় আসল লাভ','একটায় লোকসান')+rows(show)+(v.r&&v.l===''?'<p>একটা ফেরতে কত লোকসান হয় লিখলে হিসাব আরও ঠিক হবে।</p>':'')+'<p>অ্যাডের খরচ এখানে নেই। একটা বিক্রিতে অ্যাড খরচ '+(r.one>0?tk(r.one)+'-এর কম':'করার জায়গা নেই, আগে দাম ঠিক')+' রাখুন।</p>' }}
  };
  function calc(id){ var c=CALC[id], v={}, bad='', miss=0;
    c.f.forEach(function(f){ v[f[0]]=num(S.n[id+f[0]]); if(v[f[0]]!==v[f[0]]) bad=bad||f[1]; if(f[3]&&v[f[0]]==='') miss++ });
    var o=$('so_'+id); if(bad) o.innerHTML='<p class="sv badv">⚠️ "'+bad+'" ঘরে শুধু সংখ্যা লিখুন।</p>';
    else if(miss) o.innerHTML='<p class="note">ওপরের * দেওয়া ঘরগুলো লিখলে হিসাব এখানে আসবে।</p>';
    else o.innerHTML=c.go(v) }

  // ---- safe zone ---- [name, covered areas in % of the picture: left, top, width, height]
  var Z={reel:['Reels',[[0,0,100,14],[0,65,100,35],[0,14,6,51],[94,14,6,51],[79,60,15,5]],'ওপরে ১৪%, নিচে ৩৫% আর ডান পাশের নিচে বোতাম ও লেখা থাকে।'],
    tt:['TikTok',[[0,0,100,5.6],[0,80.7,100,19.3],[0,5.6,5.6,75.1],[88.9,5.6,11.1,75.1]],'ডান পাশে লাইক-কমেন্টের বোতাম, নিচে ক্যাপশন।'],
    yt:['Shorts',[[0,0,100,6.3],[0,81.3,100,18.7],[91.1,6.3,8.9,75]],'নিচে টাইটেল আর চ্যানেলের নাম, ডানে বোতাম।'],
    grid:['প্রোফাইল গ্রিড',[[0,0,100,12.5],[0,87.5,100,12.5]],'প্রোফাইলে ৩:৪ করে দেখালে ওপর-নিচের এটুকু কাটা পড়ে।']}, zone='reel', pic=null;
  function paintZone(){ var z=Z[zone];
    $('szO').innerHTML=(pic?'<img src="'+pic.u+'" alt="আপনার ছবি">':'<p>এখানে আপনার<br>৯:১৬ ছবি বসবে</p>')+z[1].map(function(a){return '<i style="left:'+a[0]+'%;top:'+a[1]+'%;width:'+(a[0]+a[2]>=100?a[2]+1:a[2])+'%;height:'+a[3]+'%"></i>'}).join('');
    $('szT').innerHTML='<b>লাল জায়গায় জরুরি লেখা রাখবেন না।</b> '+z[2]+(pic&&Math.abs(pic.r-9/16)>.02?' <br><b>ছবিটা ৯:১৬ নয়</b>, তাই চারপাশ কেটে দেখানো হচ্ছে। <a href="#resize">মাপ ঠিক করুন →</a>':'');
    [].forEach.call(box.querySelectorAll('[data-z]'),function(b){ var on=b.getAttribute('data-z')===zone; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on) }) }

  // ---- caption ---- max letters, max hashtags, name
  var P={fb:[63206,0,'Facebook'],ig:[2200,5,'Instagram'],tt:[4000,0,'TikTok'],yt:[5000,60,'YouTube বিবরণ']}, plat='fb', FOLD=125;
  var LINK=/(?:https?:\/\/|www\.)\S+|(?:^|[\s(])(?:[a-z0-9-]+\.)+(?:com|net|org|io|me|co|bd|app|shop|ly|ai|info|xyz|store|link|page|be|gl)(?![a-z0-9-])(?:\/\S*)?/gi;
  function look(t){ var noMail=t.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g,' '), links=noMail.match(LINK)||[], rest=noMail.replace(LINK,' '),
      tags=rest.match(/#[\p{L}\p{M}\p{N}_]+/gu)||[], seen={}, dup=[], d=t.replace(/[০-৯]/g,function(x){return '০১২৩৪৫৬৭৮৯'.indexOf(x)});
    tags.forEach(function(x){ var k=x.toLowerCase(); if(seen[k]===1) dup.push(x); seen[k]=(seen[k]||0)+1 });
    return {n:t.length,tags:tags,dup:dup,links:links.map(function(x){return x.trim().replace(/^\(/,'')}),loose:/#(?=\s|$)/.test(rest),phone:/(?:\+?88[\s-]?)?(?<!\d)01[3-9](?:[\s-]?\d){8}(?!\d)/.test(d)} }
  function caption(){ var t=$('scT').value, o=$('scO'), L=P[plat]; if(!t.trim()){ o.innerHTML='<p class="note">ক্যাপশন লিখলেই ফল এখানে আসবে।</p>'; return }
    var r=look(t), m=[], first=t.trim();
    function add(ok,x){ m.push('<li class="'+(ok?'ok':'no')+'">'+(ok?'✓ ':'⚠️ ')+x+'</li>') }
    if(r.n>L[0]) add(0,fmt(r.n-L[0])+' অক্ষর বেশি। '+L[2]+'-এ সর্বোচ্চ '+fmt(L[0])+'।'); else add(1,'অক্ষর সীমার মধ্যে ('+L[2]+': '+fmt(L[0])+')');
    if(L[1]&&r.tags.length>L[1]) add(0,plat==='yt'?'হ্যাশট্যাগ ৬০-এর বেশি হলে ইউটিউব একটাও ধরে না।':'হ্যাশট্যাগ '+fmt(L[1])+'টার বেশি দেওয়া যায় না।');
    else if(r.tags.length>5) add(0,'হ্যাশট্যাগ অনেক। বিষয়ের সাথে মেলে এমন ৩-৫টা রাখলেই চলে।'); else add(1,r.tags.length?'হ্যাশট্যাগের সংখ্যা ঠিক আছে':'হ্যাশট্যাগ নেই, না দিলেও চলে');
    if(r.dup.length) add(0,'একই হ্যাশট্যাগ দুবার: '+esc(r.dup.join(' '))); if(r.loose) add(0,'একটা # একা পড়ে আছে। # আর শব্দের মাঝে ফাঁকা রাখবেন না।');
    if(r.links.length) add(plat!=='ig'&&plat!=='tt',plat==='ig'||plat==='tt'?'লিংক আছে, কিন্তু এখানে ক্যাপশনের লিংকে চাপা যায় না। প্রোফাইলে বা ইনবক্সে দিন।':'লিংক আছে। খুলে দেখে নিন ঠিক জায়গায় যায় কি না।');
    if(r.phone) add(1,'ফোন নম্বর আছে। ঠিক আছে কি না মিলিয়ে নিন।');
    o.innerHTML='<div class="scn"><span><b>'+fmt(r.n)+'</b>অক্ষর</span><span><b>'+fmt(r.tags.length)+'</b>হ্যাশট্যাগ</span><span><b>'+fmt(r.links.length)+'</b>লিংক</span></div><ul class="scm">'+m.join('')+'</ul>'+
      '<p><b>"আরও দেখুন" চাপার আগে মোটামুটি এটুকু দেখা যায়:</b></p><p class="scf">'+esc(first.slice(0,FOLD))+(first.length>FOLD?'…':'')+'</p><button class="ghost wide" type="button" data-sl="cap">📋 ক্যাপশন কপি করুন</button>' }

  // ---- posting hours, always Bangladesh time ---- [from, to, name, strength, what to post]
  var H=[[7,9,'সকাল','ভালো','ছোট টিপস, খবর, দিনের শুরুর কথা। অফিস বা ক্লাসে যাওয়ার পথে মানুষ দেখে।'],
    [13,14,'দুপুর','মাঝারি','হালকা মজার পোস্ট বা প্রশ্ন। সব পেজে চলে না, আগে টেস্ট করুন।'],
    [18,20,'সন্ধ্যা','ভালো','শেখানোর ভিডিও, রান্না, পণ্যের ভিডিও।'],
    [20,22,'রাত','সবচেয়ে ভালো','গল্প, বড় ভিডিও, অফারের পোস্ট। কমেন্টের উত্তর দিতে হাতে সময় রাখুন।']];
  function hr(h){ return bn(h>12?h-12:h)+'টা' }
  function now(d){ var x=new Date((d||new Date()).getTime()+6*36e5); return x.getUTCHours()*60+x.getUTCMinutes() } // Bangladesh is UTC+6 all year
  function nextSlot(m){ for(var i=0;i<H.length;i++) if(m<H[i][1]*60) return {i:i,on:m>=H[i][0]*60}; return {i:0,on:false,tom:true} }
  function times(){ var m=now(), n=nextSlot(m), h=Math.floor(m/60), s=H[n.i];
    $('stO').innerHTML='<p class="sv good">বাংলাদেশে এখন <b>'+bn(h%12||12)+':'+bn(M.p2(m%60))+'</b> '+(h<5?'রাত':h<12?'সকাল':h<16?'দুপুর':h<18?'বিকাল':h<20?'সন্ধ্যা':'রাত')+'</p><p>'+(n.on?'<b>এখনই পোস্ট দেওয়ার ভালো সময়।</b>':'পরের সময়: <b>'+(n.tom?'কাল ':'আজ ')+s[2]+' '+hr(s[0])+'।</b>')+'</p>'+
      H.map(function(x,i){ return '<div class="sth'+(i===n.i?' on':'')+'"><b>'+x[2]+' '+hr(x[0])+' থেকে '+hr(x[1])+'</b><em>'+x[3]+'</em><p>'+x[4]+'</p></div>' }).join('');
    own() }
  function own(){ var a=[['m','সকালে'],['d','দুপুরে'],['n','রাতে']].map(function(x){return [x[1],num(S.n['t5'+x[0]])]}), o=$('stB');
    if(a.some(function(x){return x[1]!==x[1]})){ o.innerHTML='<p class="sv badv">⚠️ ঘরে শুধু সংখ্যা লিখুন।</p>'; return }
    a=a.filter(function(x){return x[1]!==''}).sort(function(x,y){return y[1]-x[1]});
    o.innerHTML=a.length<2?'<p class="note">অন্তত ২টা ঘর লিখলে আপনার পেজের ভালো সময় বলে দেব।</p>':a[0][1]===a[1][1]?'<p class="sv">দুই বেলা সমান। আরও এক সপ্তাহ দেখুন।</p>':'<p class="sv good">✓ আপনার পেজে <b>'+a[0][0]+'</b> বেশি মানুষ দেখে। বেশির ভাগ পোস্ট তখন দিন।</p>' }

  // ---- page ----
  function inp(f,v,attr,num){ return '<label class="sf">'+f[1]+(num&&f[3]?' *':'')+(f[3]&&!num?'<textarea rows="4" '+attr+' placeholder="'+esc(f[2])+'">'+esc(v)+'</textarea>':'<input type="text" '+(num?'inputmode="decimal" maxlength="14" ':'maxlength="120" ')+'autocomplete="off" '+attr+' placeholder="'+esc((num?'যেমন: ':'')+f[2])+'" value="'+esc(v)+'">')+'</label>' }
  function links(a){ return (a||[]).map(function(l){ return l[0].charAt(0)==='t'?'<button class="ghost" type="button" data-sl="open" data-to="'+l[0]+'">'+l[1]+' →</button>':'<a class="ghost" href="'+l[0]+'"'+(/^https/.test(l[0])?' target="_blank" rel="noopener noreferrer"':'')+'>'+l[1]+' →</a>' }).join('') }
  function src(a){ return '<p class="tm">'+CHECKED+' তারিখে মেলানো, বদলাতে পারে। সূত্র: '+a.map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener noreferrer">'+s[0]+'</a>'}).join(' · ')+'</p>' }
  function item(id,mark,t,body){ return '<details data-d="'+id+'"><summary><span class="iaz">'+mark+'</span>'+t+'</summary><div class="ibody">'+body+'</div></details>' }
  function cBody(c){ var a='data-c="'+c.id+'"';
    return (c.at?'<p class="sat">📎 এআই খুললে <b>'+c.at+'</b> সাথে দিন, তারপর পাঠান।</p>':'')+c.f.map(function(f){return inp(f,val(f),'data-k="'+f[0]+'"'+(f[3]?' data-long="1"':''))}).join('')+
      '<div class="row">'+__runBtn('data-sl="run" '+a)+'<button class="ghost" type="button" data-sl="copy" '+a+'>📋 কপি করুন</button></div>'+
      '<details class="mkd"><summary>কমান্ডটা দেখুন</summary><div class="ipr">'+esc(cmd(c))+'</div></details><ul>'+c.s.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'+
      '<p>✅ <b>কী ফল আসবে:</b> '+c.out+'</p><p>✍️ <b>কাজ:</b> '+c.job+'</p>'+(c.to?'<div class="row">'+links(c.to)+'</div>':'') }
  function form(id){ return CALC[id].f.map(function(f){return inp(f,S.n[id+f[0]]||'','data-n="'+id+f[0]+'"',1)}).join('')+'<div id="so_'+id+'" aria-live="polite"></div>' }
  var TB={
    t1:form('t1')+'<p class="note">সব হিসাব টাকায়। ডলারে খরচ হলে আগে টাকায় বদলে লিখুন।</p>',
    t2:'<label class="copy wide lbfile">🖼️ ছবি বাছুন<input type="file" id="szF" accept="image/*"></label><div class="lbch">'+Object.keys(Z).map(function(k){return '<button class="chip" type="button" data-z="'+k+'">'+Z[k][0]+'</button>'}).join('')+'</div><div id="szO" role="img" aria-label="ছবির ওপর ঢাকা পড়া জায়গা লাল রঙে"></div><p id="szT"></p><p class="note">ছবি আপনার ফোনেই থাকে। ফোন ভেদে মাপ একটু কমবেশি হয়।</p>'+src(SRC.zone),
    t3:'<div class="lbch">'+Object.keys(P).map(function(k){return '<button class="chip" type="button" data-p="'+k+'">'+P[k][2]+'</button>'}).join('')+'</div><label class="sf">ক্যাপশন<textarea id="scT" rows="6" placeholder="ক্যাপশনটা এখানে লিখুন বা পেস্ট করুন"></textarea></label><div id="scO" aria-live="polite"></div>'+src(SRC.cap),
    t4:form('t4'),
    t5:'<div id="stO"></div><h5>আপনার পেজের আসল সময় বের করুন</h5><p>এক সপ্তাহ তিন বেলাতেই পোস্ট দিন। তারপর প্রতি বেলার গড় ভিউ লিখুন।</p>'+[['m','সকালের গড় ভিউ','৮০০'],['d','দুপুরের গড় ভিউ','৪৫০'],['n','রাতের গড় ভিউ','১২০০']].map(function(f){return inp(f,S.n['t5'+f[0]]||'','data-n="t5'+f[0]+'"',1)}).join('')+'<div id="stB" aria-live="polite"></div><div class="row"><a class="ghost" href="#plan">পোস্ট প্ল্যানারে বসান →</a></div><p class="note">ওপরের সময়গুলো শুরু করার আন্দাজ। নিজের পেজের সংখ্যা আলাদা হলে সেটাই মানুন।</p>'+src(SRC.time)
  };
  box.innerHTML='<div class="seg" id="slSeg"><button type="button" data-tab="c">📋 ১২টা কমান্ড</button><button type="button" data-tab="t">🧮 ৫টা টুল</button></div>'+
    '<div class="sguide" id="slC"><p class="note">ঘরগুলো লিখে <b>চালান</b> চাপুন। ঘর খালি থাকলে এআই নিজে জিজ্ঞেস করবে।</p>'+C.map(function(c,i){return item(c.id,bn(i+1),c.t,cBody(c))}).join('')+'</div>'+
    '<div class="sguide" id="slT"><p class="note">সব ফোনেই চলে, কোনো খরচ নেই।</p>'+T.map(function(t){return item(t.id,t.i,'<span>'+t.t+'<small>'+t.d+'</small></span>',TB[t.id])}).join('')+'</div>';
  function tab(k){ $('slC').hidden=k!=='c'; $('slT').hidden=k!=='t'; [].forEach.call($('slSeg').children,function(b){ var on=b.getAttribute('data-tab')===k; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on) }) }
  function open(id){ var d=box.querySelector('[data-d="'+id+'"]'); if(!d) return; tab(id.charAt(0)); d.open=true; d.scrollIntoView({block:'start'}); d.querySelector('summary').focus({preventScroll:true}) }
  function setPlat(k){ plat=k; [].forEach.call(box.querySelectorAll('[data-p]'),function(b){ var on=b.getAttribute('data-p')===k; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on) }); caption() }
  function by(id){ return C.filter(function(c){return c.id===id})[0] }
  function refresh(){ C.forEach(function(c){ box.querySelector('[data-d="'+c.id+'"] .ipr').textContent=cmd(c) }) }
  function fill(k,v,skip){ [].forEach.call(box.querySelectorAll('[data-k="'+k+'"]'),function(x){ if(x!==skip) x.value=v }) }
  tab('c'); calc('t1'); calc('t4'); paintZone(); setPlat('fb'); times();

  box.addEventListener('input',function(e){ var t=e.target, k=t.getAttribute('data-k'), n=t.getAttribute('data-n');
    if(k){ if(t.hasAttribute('data-long')) LONG[k]=t.value; else { S.v[k]=t.value; store() } fill(k,t.value,t); refresh() }
    else if(n){ S.n[n]=t.value; store(); var id=n.slice(0,2); if(id==='t5') own(); else calc(id) }
    else if(t.id==='scT') caption() });
  box.addEventListener('change',function(e){ var f=e.target.id==='szF'&&e.target.files[0]; if(!f) return;
    var u=URL.createObjectURL(f), im=new Image(); e.target.value='';
    im.onload=function(){ if(pic) URL.revokeObjectURL(pic.u); pic={u:u,r:im.naturalWidth/im.naturalHeight}; paintZone() };
    im.onerror=function(){ URL.revokeObjectURL(u); M.toast('ছবিটা খোলা গেল না। JPG বা PNG দিন।') }; im.src=u });
  box.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var k=b.getAttribute('data-sl'), c;
    if(b.hasAttribute('data-tab')){ tab(b.getAttribute('data-tab')); return }
    if(b.hasAttribute('data-z')){ zone=b.getAttribute('data-z'); paintZone(); return }
    if(b.hasAttribute('data-p')){ setPlat(b.getAttribute('data-p')); return }
    if(k==='open'){ open(b.getAttribute('data-to')); return }
    if(k==='cap'){ M.copyT($('scT').value).then(function(){M.toast('ক্যাপশন কপি হয়েছে ✓')},function(){M.toast('কপি হয়নি, আবার চেষ্টা করুন')}); return }
    if(k==='toai'){ [['s','spend'],['n','sold'],['p','price'],['c','cost']].forEach(function(x){ S.v[x[1]]=S.n['t1'+x[0]]||''; fill(x[1],S.v[x[1]]) }); store(); refresh(); open('c2'); return }
    if(k!=='run'&&k!=='copy') return; c=by(b.getAttribute('data-c'));
    try{ TR.copy('sell:'+c.id,'বিক্রি প্যাক: '+c.t) }catch(x){}
    if(k==='run') __run(cmd(c)); else M.copy(cmd(c)) });
  // home search: a result opens its own command or tool
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('[data-sell]'); if(!a) return; var id=a.getAttribute('data-sell'); setTimeout(function(){ if(location.hash==='#sell') open(id) },120) });
  window.addEventListener('hashchange',function(){ if(location.hash==='#sell') times() });
  document.addEventListener('visibilitychange',function(){ if(!document.hidden&&location.hash==='#sell') times() });

  var st=document.createElement('style');
  st.textContent='#sellBox [hidden]{display:none}#sellBox summary{display:flex;align-items:center;min-height:52px;line-height:1.35}#sellBox summary:after{margin-left:auto;padding-left:8px}#sellBox summary small{display:block;font-size:14px;font-weight:400;color:var(--muted)}#sellBox .sguide>details{scroll-margin-top:12px}#slT .iaz{background:var(--soft2)}'+
    '#sellBox .row .ghost{flex:1;text-align:center}#sellBox .runs{flex:1 1 100%}#sellBox .runb{flex:1}#sellBox .runb,#sellBox .runx{background:var(--btn);color:#fff}#sellBox a.ghost{display:flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box}#sellBox .ibody p{font-size:16px;line-height:1.5;margin:10px 0}#sellBox .ibody .note,#sellBox .ibody .tm{font-size:14px}#sellBox .ibody p a{color:var(--yellow)}#sellBox h5{font-size:17px;margin:18px 0 4px}'+
    '#sellBox .ibody{padding-bottom:12px}#sellBox .mkd{background:none;border:0;padding:0;margin:8px 0}#sellBox .mkd:not([open])>summary:after{content:"▾"}#sellBox .sat{background:var(--bg1);border-radius:12px;padding:10px 12px}'+
    '.sf{display:block;font-size:16px;color:var(--muted);margin:0 0 12px}.sf input,.sf textarea{display:block;width:100%;box-sizing:border-box;margin-top:5px;font:inherit;font-size:17px;color:var(--text);background:var(--panel2);border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;outline:none;resize:vertical}.sf input:focus,.sf textarea:focus{border-color:var(--yellow);box-shadow:0 0 0 3px rgba(20,100,214,.18)}'+
    '#sellBox .sv{font-size:18px;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--bg1)}#sellBox .sv.good{color:var(--okt)}#sellBox .sv.badv{color:var(--err)}.srt{width:100%;border-collapse:collapse;font-size:16px}.srt th{text-align:left;font-weight:400;color:var(--muted);padding:9px 8px 9px 0}.srt td{text-align:right;font-weight:700;white-space:nowrap}.srt tr+tr{border-top:1px solid var(--line)}'+
    '#szO{position:relative;width:min(100%,270px);aspect-ratio:9/16;margin:12px auto;border-radius:16px;overflow:hidden;background:var(--soft2);border:1px solid var(--line)}#szO img{width:100%;height:100%;object-fit:cover;display:block}#szO i{position:absolute;background:rgba(209,26,56,.5)}#sellBox #szO p{position:absolute;inset:22% 8% auto;text-align:center;margin:0}'+
    '.scn{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.scn span{background:var(--bg1);border-radius:12px;padding:10px 4px;text-align:center;font-size:14px;color:var(--muted)}.scn b{display:block;font-size:20px;color:var(--text)}#sellBox .scm{list-style:none;padding:0;margin:10px 0}.scm .ok{color:var(--okt)}.scm .no{color:var(--err)}#sellBox .scf{background:var(--bg1);border-radius:12px;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere}'+
    '.sth{display:grid;grid-template-columns:1fr auto;gap:0 8px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:17px}.sth.on{border:2px solid var(--yellow)}.sth em{font-style:normal;font-size:14px;color:var(--muted)}#sellBox .sth p{grid-column:1/3;margin:4px 0 0}';
  document.head.appendChild(st);
  window.__SELL=C.concat(T).map(function(x){return ['#sell','',x.t,x.k,x.id]}); // read by the home search
  window.__sell={cmd:cmd,C:C,ads:ads,prod:prod,num:num,look:look,nextSlot:nextSlot,now:now,open:open}; // used by tests
})();
