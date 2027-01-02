// How to use the app: the box at the top of the home page (#howBox) and the same list on its own page (#how).
// Each tool: [hash, icon, name, what it is for, [steps]]. When a tool is added to the app, add its line here too.
(function(){
  var CMD=['কাজ বেছে নিন, বা ওপরের ঘরে লিখে খুঁজুন।','<b>📋 কপি করুন</b> চাপুন। [ ] চিহ্ন থাকলে আগে <b>✏️ ঘর পূরণ করুন</b> চেপে নিজের কথা লিখুন।'];
  function cmd(last,first){ return [first||CMD[0],CMD[1],last] }
  var LIST=['কী দরকার লিখে খুঁজুন, বা বিভাগ বেছে নিন।','কার্ডে চেপে দেখুন কী কাজে লাগে আর ফ্রি কি না।'];
  function dir(last){ return LIST.concat([last]) }
  var G=[
    ['🚀','একদম নতুন? এখান থেকে শুরু',[
      ['#profile','👤','আমার পেজ প্রোফাইল','একবার লিখলে সব কমান্ডে আপনার পেজের নাম নিজে বসে।',['পেজের নাম, বিষয় আর কারা দেখে লিখুন।','<b>✓ সেভ করুন</b> চাপুন। আর কিছু করতে হবে না।']],
      ['#road','🗺️','৩০ দিনের রোডম্যাপ','কোন দিন কী করবেন, অ্যাপ বলে দেবে।',['৫টা প্রশ্নের উত্তর দিন।','<b>🗺️ আমার রোডম্যাপ বানান</b> চাপুন।','রোজ সেদিনের কাজ করুন, শেষে <b>✓ আজকের কাজ শেষ</b> চাপুন।']],
      ['#magic','⭐','৭টা ম্যাজিক কমান্ড','Muse দিয়ে অটো পোস্ট চালু করার কমান্ড।',['১ নম্বর কমান্ড কপি করুন।','Muse-এ পেস্ট করে পাঠান, কাজ শেষ হতে দিন।','তারপর ২, ৩, এভাবে ৭ পর্যন্ত একটা একটা করে।']]
    ]],
    ['📋','কমান্ড কপি করে এআই দিয়ে কাজ করানো',[
      ['#course','📚','কোর্সের কমান্ড','প্রতিটা পাঠের কমান্ড, পাঠ ধরে সাজানো।',cmd('Muse বা Claude খুলে পেস্ট করুন, পাঠান।','যে পাঠ দেখছেন সেটা বেছে নিন।')],
      ['#lib','✨','কমান্ড লাইব্রেরি','হুক, স্ক্রিপ্ট, ক্যাপশন, SEO লেখানোর কমান্ড।',cmd('Muse, Claude বা ChatGPT-এ পেস্ট করে পাঠান।')],
      ['#img','🖼️','ছবির প্রম্পট','থাম্বনেইল, লোগো, প্রোডাক্টের ছবি বানানো।',cmd('ছবি বানায় এমন এআইতে পেস্ট করুন। নিজের ছবি বদলাতে চাইলে ছবিটাও সাথে দিন।')],
      ['#vid','🎬','ভিডিও প্রম্পট','এআই দিয়ে ছোট ভিডিও ক্লিপ বানানো।',cmd('ভিডিও বানায় এমন এআইতে পেস্ট করুন।')],
      ['#char','🎭','একই কার্টুন চরিত্র','গল্পের সব দৃশ্যে একই চরিত্র রাখা।',cmd('আগে চরিত্র শিট বানান, পরে প্রতিটা দৃশ্যে সেই ছবিটা সাথে দিন।')],
      ['#skill','🧩','Claude স্কিল','Claude-কে একটা কাজ পাকা করে শেখানো।',['<b>⬇️ ZIP ডাউনলোড</b> চাপুন, ফাইলটা খুলবেন না।','ব্রাউজারে claude.ai খুলে কার্ডের নিচে লেখা জায়গায় ZIP আপলোড করুন।']],
      ['#kits','🎞️','ভিডিও কিট','এক ধরনের ভিডিও বারবার বানানোর রেডি সেটআপ।',['একটা কিট বেছে নিন।','পেজের ওপরের ৪ ধাপ দেখে একবার বসিয়ে নিন।','এরপর প্রতিবার শুধু টপিক দিন।']]
    ]],
    ['🎬','ফোনেই ভিডিও, ছবি, ভয়েস বানানো',[
      ['#ai','✨','নিজের এআই চ্যাট','অ্যাপের ভেতরেই এআই-কে প্রশ্ন করা, ফ্রি।',['<b>🔑 ফ্রি key নিতে Google খুলুন</b> চাপুন, Gmail দিয়ে ঢুকে <b>Create API key</b> চাপুন।','key কপি করে অ্যাপে পেস্ট করুন, <b>✓ চ্যাট চালু করুন</b> চাপুন। একবারই লাগে।','এবার লিখুন বা 📷 দিয়ে ছবি দিন। NID, পাসওয়ার্ড বা ব্যক্তিগত ছবি দেবেন না।']],
      ['#make','🚀','এক কমান্ডে পুরো ভিডিও','স্ক্রিপ্ট থেকে শিডিউল, পুরো কাজ এআই করে।',['টপিক, তারিখ, সময় আর কোথায় যাবে দিন। <b>✨ এক কমান্ড বানান</b> চাপুন।','<b>🚀 চালান</b> বাটন চেপে এআই খুলুন, <b>পাঠান</b> চাপুন।','ভিডিও দেখে <b>ok</b> লিখুন, এআই শিডিউল করবে। মাঝপথে থামলে শেষ ধাপগুলোয় টিক দিয়ে আবার চালান।']],
      ['#toon','🎬','বাংলা কার্টুন মেকার','গল্প লিখলে কার্টুন ভিডিও।',['গল্প লিখুন, বা একটা রেডি গল্প বেছে নিন।','<b>✨ গল্প থেকে কার্টুন বানান</b> চাপুন, <b>▶ পুরোটা দেখুন</b> দিয়ে দেখে নিন।','নিচে <b>🎬 ভিডিও বানান</b>, শেষ হলে <b>⬇️ ভিডিও সেভ করুন</b>।']],
      ['#voice','🎙️','ভয়েস রেকর্ডার','স্ক্রিপ্ট দেখে লাইন ধরে ভয়েস রেকর্ড।',['স্ক্রিপ্ট পেস্ট করে <b>লাইনে ভাগ করে শুরু করুন</b> চাপুন।','<b>🎙️ রেকর্ড শুরু</b>, বলা শেষে <b>⏹ থামুন</b>। ভুল হলে <b>🔁 আবার নিন</b>।','সব লাইন হলে <b>সব জোড়া দিয়ে এক ফাইল</b>।']],
      ['#thumb','🅱️','থাম্বনেইলে বাংলা লেখা','ছবির ওপর সুন্দর বাংলা লেখা বসানো।',['মাপ বেছে <b>📷 ছবি দিন</b>।','<b>＋ লেখা</b> চেপে লিখুন, আঙুলে টেনে জায়গামতো রাখুন।','<b>⬇️ থাম্বনেইল সেভ করুন</b>।']],
      ['#resize','🗂️','একসাথে অনেক ছবির মাপ','৪০টা পর্যন্ত ছবি এক চাপে সঠিক মাপে।',['মাপ বেছে নিন, যেমন ইউটিউব বা রিল।','<b>📷 ছবি বাছুন</b> চেপে সব ছবি একসাথে দিন।','তৈরি হলে সেভ করুন।']],
      ['#srt','📝','অডিও থেকে সাবটাইটেল','অডিও বা ভিডিও থেকে সময়সহ SRT বানানো আর ঠিক করা, ফ্রি।',['প্রথমবার <b>🔑 ফ্রি key নিতে Google খুলুন</b> চেপে key এনে বসান। এআই চ্যাটে key বসানো থাকলে লাগবে না।','<b>🎙️ অডিও বা ভিডিও দিন</b> চেপে ফাইল দিন, তারপর <b>✨ SRT বানান</b> চাপুন।','ভুল বানানের লাইনে চেপে ঠিক করুন।','<b>⬇️ SRT সেভ করুন</b>, তারপর এডিটিং অ্যাপে বসান।']],
      ['#yt','▶️','ইউটিউব টাইটেল ও চ্যাপ্টার','ভিডিও দিলে টাইটেল, বিবরণ, সময়সহ চ্যাপ্টার আর ট্যাগ, ফ্রি।',['<b>🎬 ভিডিও বা অডিও দিন</b> চেপে ফাইল দিন। SRT থাকলে সেটা দিলে তাড়াতাড়ি হয়। প্রথমবার ফ্রি key চাইলে বসিয়ে নিন।','<b>✨ টাইটেল ও চ্যাপ্টার বানান</b> চাপুন, শেষ হওয়া পর্যন্ত অ্যাপ খোলা রাখুন।','একটা টাইটেল কপি করে ইউটিউবের Title ঘরে বসান।','<b>📋 বিবরণ, চ্যাপ্টার, হ্যাশট্যাগ কপি</b> চেপে Description ঘরে পেস্ট করে সেভ করুন।']],
      ['#plan','📅','পোস্ট প্ল্যানার','৩০ দিনের পোস্টের তালিকা।',['পেজের বিষয় আর সপ্তাহে কয়টা পোস্ট লিখুন।','<b>📅 প্ল্যান বানান</b> চাপুন, তালিকা নিচে আসবে।']],
      ['#retain','🚪','দর্শক পালানোর ল্যাব','ভিডিওর কোন জায়গায় মানুষ চলে যায়, দেখা।',['<b>🎬 ভিডিও বাছুন</b>। প্রথমবার হলে <b>👀 আগে একটা উদাহরণ দেখি</b> চেপে দেখুন।','সেই ভিডিওর রিটেনশন গ্রাফের স্ক্রিনশট দিন।','<b>✓ মিলেছে, ফল দেখাও</b> চাপুন।']]
    ]],
    ['⚙️','কাজ অটো করা',[
      ['#aiauto','⚡','এআই অটোমেশন A থেকে Z','সব ধরনের এআই অটোমেশন শূন্য থেকে শেখা।',['ওপরে লিখুন আপনি কী করেন আর কোন কাজটা এআই করবে। না জানলে খালি রাখুন।','A থেকে শুরু করুন। ধাপ পড়ে <b>🚀 চালান</b> বা <b>📋 কপি করুন</b> চাপুন।','কাজ হলে <b>✓ এই ধাপ শেষ</b> চাপুন, পরের ধাপ খুলে যাবে।']],
      ['#pilot','🛫','অটো পাইলট পেজ','রোজ একটা পোস্ট, এআই বানিয়ে পোস্ট করবে।',['পেজের বিষয়, সময় আর কোথায় যাবে দিন। একবার দিলেই মনে থাকবে।','রোজ <b>🚀 চালান</b> চাপুন, পোস্ট দেখে <b>ok</b> লিখুন, তারপর <b>✓ আজকেরটা হয়েছে</b> চাপুন।','এআই-তে রোজের কাজ সেট করার সুবিধা থাকলে <b>নিজে নিজে চলবে</b> বেছে একবার চালান।']],
      ['#auto','⚙️','অটোমেশন রেসিপি','একবার সেট করলে কাজ নিজে চলে।',dir('ধাপগুলো দেখে একবার সেট করুন। নতুন হলে আগে <b>সহজগুলো</b> বাছুন।')],
      ['#n8n','🔗','রেডি n8n ফাইল','n8n-এ বসানোর রেডি ফাইল।',['আগে ওপরের <b>প্রথমবার? n8n-এ ফাইল বসানোর নিয়ম</b> পড়ুন।','একটা কাজ বেছে নিজের তথ্য লিখুন, <b>⬇️ ফাইল নামান</b>।','n8n-এ Import from File দিয়ে বসিয়ে চালু করুন।']],
      ['#tgwa','💬','টেলিগ্রাম ও হোয়াটসঅ্যাপ টুল','বট, অটো উত্তর, চ্যানেলে পোস্ট।',dir('লিংকে চেপে টুলটা খুলুন।')],
      ['#api','🔌','ফ্রি API','অটোমেশন যারা একটু জানেন তাদের জন্য।',dir('নতুন হলে এটা পরে দেখুন, আগে অটোমেশন রেসিপি।')]
    ]],
    ['💰','আয় আর পেজ বড় করা',[
      ['#usa','🌎','USA চ্যানেল A থেকে Z','বাংলাদেশ থেকে USA দর্শকের YouTube আর Facebook চালানো।',['ওপরের ঘরে চ্যানেলের বিষয় ইংরেজিতে লিখুন। ঠিক না হলে A আর B আগে করুন।','একটা ধাপ খুলে পড়ুন, তারপর <b>🚀 চালান</b> বা <b>📋 কপি করুন</b> চাপুন।','কাজ হলে <b>✓ এই ধাপ শেষ</b> চাপুন, পরের ধাপ খুলে যাবে।']],
      ['#income','🧭','অনলাইন ইনকামের ১০০০ উপায়','শূন্য থেকে আয়ের ২৬ ধাপ আর ১০০০ উপায়।',['<b>A–Z রোডম্যাপ</b>-এর A থেকে শুরু করুন।','<b>💡 ১০০০ উপায়</b>-এ নিজের পছন্দের কাজ লিখে খুঁজুন।','কাজ নেওয়ার আগে <b>🛡️ টাকা ও প্রতারণা</b> পড়ে নিন।']],
      ['#earn','💰','আয়ের সব পথ','ইউটিউব, ফেসবুক, স্পনসর থেকে আয়ের শর্ত।',['<b>📋 এক নজরে</b> দেখুন বাংলাদেশ থেকে কোনটা চালু।','নিজের পথটা বেছে শর্ত আর ধাপ পড়ুন।']],
      ['#guide','📘','পেজ ও চ্যানেল গাইড','ফেসবুক পেজ আর ইউটিউব চ্যানেল খোলা।',['ফেসবুক না ইউটিউব, বেছে নিন।','ওপর থেকে একটা একটা ধাপ খুলে করুন।']],
      ['#trend','📈','ট্রেন্ড খোঁজার টুল','এখন মানুষ কী দেখছে, খুঁজে বের করা।',dir('লিংকে চেপে সাইট খুলে বাংলাদেশ বেছে দেখুন।')],
      ['#pages','⭐','যাদের দেখে শিখবেন','সফল বাংলা চ্যানেল আর পেজ।',dir('চ্যানেল খুলে ভিডিওর ধরন দেখুন, নকল করবেন না।')],
      ['#stock','📸','ছবি-ভিডিও বিক্রির সাইট','নিজের তোলা ছবি বা ভিডিও বিক্রি।',['আগে A to Z গাইড পড়ুন।','তালিকা থেকে একটা সাইট বেছে অ্যাকাউন্ট খুলুন।']]
    ]],
    ['🧰','টুল, অ্যাপ আর শেখার জায়গা',[
      ['#tools','🤖','এআই টুল','কোন কাজে কোন এআই, খুঁজে নিন।',dir('<b>🌐 সাইট খুলুন</b> চেপে টুলটা চালান।')],
      ['#apps','📱','মোবাইল অ্যাপ','এডিটিং, থাম্বনেইল, ভয়েসের অ্যাপ।',dir('Android না iPhone দেখে স্টোর থেকে নামান।')],
      ['#free','🎵','ফ্রি মিউজিক ও ভিডিও','কপিরাইট ঝামেলা ছাড়া গান, ভিডিও, ছবি।',['মিউজিক, SFX, ভিডিও বা ছবি বেছে নিন।','নাম দিতে হবে কি না দেখে সাইট খুলে নামান।']],
      ['#play','🧪','ফ্রি এআই প্লেগ্রাউন্ড','ব্রাউজারেই এআই চালিয়ে দেখা।',dir('লিংকে চেপে ব্রাউজারে চালান।')],
      ['#learn','🎓','ফ্রি শেখার জায়গা','বিনা টাকার কোর্স আর চ্যানেল।',dir('বাংলায় চাইলে <b>🇧🇩 বাংলা</b> চাপুন, তারপর খুলে শিখুন।')]
    ]],
    ['🆘','সমস্যা হলে',[
      ['#fix','🛠️','সমস্যার সমাধান','কপি হয় না, লগইন হয় না, এসবের উত্তর।',['সমস্যাটা এক-দুই শব্দে লিখুন, যেমন "লগইন"।','সমাধান পড়ে সেভাবে করুন।']],
      ['#bot','💬','সাপোর্ট চ্যাট','২৪ ঘণ্টা প্রশ্নের উত্তর।',['কোথায় আটকেছেন আর স্ক্রিনে কী লেখা, সহজ ভাষায় লিখুন।','<b>পাঠান</b> চাপুন। পাসওয়ার্ড বা কোড লিখবেন না।']],
      ['#acct','🛡️','আইডি-পেজ উদ্ধার','আইডি হ্যাক, লক বা ডিজেবল হলে।',['কোন অ্যাপের আইডি, বেছে নিন।','নিজের সমস্যাটা খুলে ধাপ ধরে করুন।']],
      ['#phone','📲','ফোনের লুকানো সেটিংস','ভালো রেকর্ড আর ফোন ঝটপট রাখা।',['অ্যান্ড্রয়েড না আইফোন, বেছে নিন।','যে সেটিং দরকার সেটা খুলে ধাপ ধরে করুন।']]
    ]]
  ];
  // same 5 groups as the home page
  var ORDER=[["g1", "বানান", ["ai", "make", "toon", "voice", "thumb", "resize", "srt", "yt", "retain", "kits", "plan"]], ["g2", "কমান্ড", ["magic", "course", "lib", "img", "vid", "char", "skill", "profile", "cmd"]], ["g3", "অটোমেশন", ["aiauto", "pilot", "auto", "n8n", "tgwa", "api"]], ["g4", "আয় ও পেজ বড় করা", ["usa", "income", "earn", "guide", "stock", "trend", "pages"]], ["g5", "শেখা, টুল ও সাহায্য", ["how", "road", "learn", "tools", "apps", "free", "play", "fix", "bot", "acct", "phone"]]], BY={};
  G.forEach(function(g){ g[2].forEach(function(t){ BY[t[0]]=t }) });
  G=ORDER.map(function(o){ return [o[0],o[1],o[2].map(function(k){ var t=BY['#'+k]; delete BY['#'+k]; return t }).filter(Boolean)] });
  Object.keys(BY).forEach(function(k){ G[G.length-1][2].push(BY[k]) });
  function ic(k){ return '<svg class="ic" aria-hidden="true"><use href="#i-'+k+'"/></svg>' }
  var BASIC=[
    ['সব টুল ৫টা ভাগে','হোমে একটা ভাগে চাপলে তার টুলগুলো খুলবে। যেকোনো পেজ থেকে নিচের <b>সব</b> চাপলেও সব পাবেন।'],
    ['কোনটা লাগবে জানেন না?','একদম ওপরের খোঁজার ঘরে কাজটা লিখুন, যেমন <b>থাম্বনেইল</b>।'],
    ['কমান্ড চালানো','<b>📋 কপি করুন</b> চাপুন, Muse, Claude বা ChatGPT খুলে পেস্ট করুন, পাঠান। কাজটা ওই এআই করে দেবে।'],
    ['আরও সহজ: এক চাপে চালানো','কমান্ডের নিচে <b>🚀 Muse-এ চালান</b> চাপুন। এআই খুলে কমান্ড লেখা থাকলে শুধু পাঠান চাপুন। iPhone-এর Muse অ্যাপে লেখা আসে না, সেখানে চেপে ধরে <b>Paste</b> দিন, কমান্ড কপি করাই থাকে। পাশের <b>▾</b> চেপে Claude বা ChatGPT বাছা যায়।'],
    ['[ ] চিহ্ন দেখলে','ওখানে নিজের কথা বসাতে হয়। <b>✏️ ঘর পূরণ করুন</b> চাপলে সহজে বসবে।'],
    ['আটকে গেলে','নিচের <b>সাপোর্ট</b> চেপে লিখুন, বা <b>সমস্যার সমাধান</b> দেখুন। 🔒 থাকলে সেই ঘরেই লেখা আছে কীভাবে খুলবেন।']
  ];
  var BN='০১২৩৪৫৬৭৮৯'; function bn(n){return String(n).replace(/\d/g,function(d){return BN[d]})}
  function basic(){ return '<ol class="hwb">'+BASIC.map(function(b){return '<li><b>'+b[0]+'</b><span>'+b[1]+'</span></li>'}).join('')+'</ol>' }
  function groups(){ return G.map(function(g){
    return '<details class="hwg"><summary><i>'+ic(g[0])+'</i><span>'+g[1]+'</span><em>'+bn(g[2].length)+'টা ▾</em></summary>'+g[2].map(function(t){
      return '<div class="hwt"><h4>'+ic(t[0].slice(1))+t[2]+'</h4><p>'+t[3]+'</p><ol>'+t[4].map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol><a class="hwo" href="'+t[0]+'">এই ঘরটা খুলুন →</a></div>' }).join('')+'</details>' }).join('') }
  var H='<h3 class="hwh">কোন ঘর কীভাবে চালাবেন</h3><p class="hwp">যা করতে চান সেটায় চাপুন, ধাপ খুলে যাবে।</p>';
  var st=document.createElement('style');
  st.textContent='.how{background:var(--panel);border:2px solid var(--yellow);border-radius:18px;padding:14px 14px 12px;margin:10px 0 14px}'+
    '.hwtop{display:flex;align-items:center;gap:10px}.hwtop h2{flex:1;margin:0;font-size:20px;line-height:1.3}.hwtog{flex:none;font:inherit;font-size:16px;font-weight:700;color:var(--cyan);background:rgba(24,119,242,.08);border:0;border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer}'+
    '.hwb{list-style:none;counter-reset:h;margin:12px 0 0;padding:0}.hwb li{counter-increment:h;position:relative;padding:0 0 12px 42px}.hwb li:before{content:counter(h,bengali);position:absolute;left:0;top:1px;width:30px;height:30px;border-radius:50%;background:var(--btn);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:17px}.hwb li>b{display:block;font-size:17px;line-height:1.35}.hwb li>span{display:block;font-size:16px;line-height:1.5}'+
    '.hwh{margin:8px 0 0;font-size:17px}.hwp{margin:2px 0 8px;color:var(--muted);font-size:16px}'+
    '.hwg{border-top:1px solid var(--line)}.hwg summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 0;font-size:17px;font-weight:700;line-height:1.35}.hwg summary::-webkit-details-marker{display:none}.hwg summary i{font-style:normal;font-size:20px;flex:none}.hwg summary span{flex:1}.hwg summary em{flex:none;font-style:normal;font-weight:400;font-size:14px;color:var(--muted)}.hwg[open] summary{color:var(--cyan)}'+
    '.hwt{background:var(--bg1);border-radius:14px;padding:12px 12px 12px;margin:0 0 10px}.hwt h4{margin:0;font-size:17px;line-height:1.35}.hwt p{margin:2px 0 6px;color:var(--muted);font-size:16px;line-height:1.45}.hwt ol{margin:0;padding-left:24px;font-size:16px;line-height:1.5}.hwt ol{list-style:bengali}.hwt li{margin:3px 0}.hwt li b,.hwb li span b{color:var(--cyan)}.hwt li::marker{font-weight:700;color:var(--cyan)}.hwo{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:10px;border-radius:12px;background:var(--btn);color:#fff;text-decoration:none;font-weight:700;font-size:16px}';
  document.head.appendChild(st);

  var box=document.getElementById('howBox'), page=document.getElementById('howPage'), K='pm_how_min';
  var FIRST=true; try{FIRST=!localStorage.getItem('pm_tok')}catch(e){} // open only right after the first login, one line after that
  function min(){try{var v=localStorage.getItem(K); return v===null?!FIRST:v==='1'}catch(e){return false}}
  if(box){
    box.innerHTML='<div class="hwtop"><i>'+ic('how')+'</i><h2>অ্যাপটা কীভাবে চালাবেন</h2><button class="hwtog" type="button" aria-controls="howIn"></button></div><div id="howIn">'+basic()+'<details class="hwall"><summary>কোন টুল কীভাবে চালাবেন</summary>'+groups()+'</details></div>';
    if(!min()){ var hero=document.querySelector('#vHome .hhero'); hero.parentNode.insertBefore(box,hero) }
    var tog=box.querySelector('.hwtog'), inn=box.querySelector('#howIn');
    var paint=function(){ var m=min(); inn.hidden=m; tog.textContent=m?'দেখুন ▾':'ছোট করুন ▴'; tog.setAttribute('aria-expanded',String(!m)) };
    tog.addEventListener('click',function(){ try{localStorage.setItem(K,min()?'0':'1')}catch(e){} paint() }); paint();
  }
  if(page) page.innerHTML='<div class="how">'+basic()+H+groups()+'</div>';
  window.__HOW=G;
})();
