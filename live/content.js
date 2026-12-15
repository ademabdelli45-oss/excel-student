/* Pair Up: task bank. Each task: [English objective, Arabic, Chinese, optional sentence starter].
   Bands: st (Starters), be (Beginner), el (Elementary), pi (Pre-Intermediate), in (Intermediate and above).
   A pair always gets the band of its lower level. */
const LEVELS=[['st','Starters','🌱'],['be','Beginner','🌿'],['el','Elementary','🌳'],['pi','Pre-Intermediate','⭐'],['in','Intermediate','🚀'],['up','Upper-Intermediate +','👑']];
const BAND_OF={st:'st',be:'be',el:'el',pi:'pi',in:'in',up:'up'};

const GAMES={
 match:{n:'5-Round Match',i:'🏅',mode:'match',c:'#f472b6',d:'5 rounds with your partner: Interaction, Teamwork, Speed Quiz, Spelling Race, Sentence Race.',dar:'٥ جولات مع زميلك: محادثة، عمل جماعي، اختبار سريع، سباق تهجئة، سباق جمل.',dzh:'和同伴进行5轮：对话、团队合作、快速问答、拼写比赛、造句比赛。'},
 talk:{n:'Talk Time',i:'💬',mode:'rate',c:'#4cb7a5',d:'Ask and answer. Then rate your partner’s answer.',dar:'اسأل وأجب، ثم قيّم إجابة زميلك.',dzh:'互相提问和回答，然后给同伴的回答打分。'},
 team:{n:'Team Mission',i:'🤝',mode:'done',c:'#8b5cf6',d:'Work together. Each person has a role. Finish all 3 missions.',dar:'اعملوا معًا. لكل شخص دور. أنهوا المهام الثلاث.',dzh:'一起合作。每人有一个角色。完成全部3个任务。'},
 guess:{n:'Describe & Guess',i:'🕵️',mode:'win',c:'#f59e0b',d:'Describe without saying the word. Your partner guesses. Who guessed fastest?',dar:'صِف دون أن تقول الكلمة. زميلك يخمّن. من خمّن أسرع؟',dzh:'不说出这个词来描述它，同伴来猜。谁猜得最快？'},
 speed:{n:'Speed Five',i:'⚡',mode:'win',c:'#ef4444',d:'Race! Say 5 things first. The winner taps their name.',dar:'سباق! قل ٥ أشياء أولًا. الفائز يختار اسمه.',dzh:'比赛！先说出5个就赢。赢的人点自己的名字。'},
 debate:{n:'Mini Debate',i:'🎤',mode:'win',c:'#3b82f6',d:'Pick a side and give reasons. Vote for who convinced you more.',dar:'اختر رأيًا وقدّم أسبابك. صوّت لمن أقنعك أكثر.',dzh:'选择一方并说出理由。投票给更有说服力的人。'},
 taboo:{n:'Don’t Say It!',i:'🤐',mode:'win',c:'#ec4899',d:'Talk about the topic but never say the banned word. Say it and you lose!',dar:'تحدّث عن الموضوع دون قول الكلمة الممنوعة. إن قلتها تخسر!',dzh:'谈论这个话题，但绝不能说出禁用词。说了就输！'}
};

const BANK={
 talk:{
  st:[
   [["Say your name and your age. Ask your partner.","قل اسمك وعمرك. اسأل زميلك.","说出你的名字和年龄。问问你的同伴。","My name is ___. I am ___ years old."],
    ["Say your favourite colour. Ask your partner.","قل لونك المفضّل. اسأل زميلك.","说出你最喜欢的颜色。问问你的同伴。","My favourite colour is ___."],
    ["Point to 3 things in the room and say their names.","أشر إلى ٣ أشياء في الغرفة وقل أسماءها.","指出房间里的3样东西并说出名字。","This is a ___."]],
   [["Say your favourite food. Ask your partner.","قل طعامك المفضّل. اسأل زميلك.","说出你最喜欢的食物。问问你的同伴。","I like ___."],
    ["Count from 1 to 10 together.","عدّا معًا من ١ إلى ١٠.","一起从1数到10。","One, two, three…"],
    ["Say one animal you like and one you don’t like.","قل حيوانًا تحبه وحيوانًا لا تحبه.","说一种你喜欢的动物和一种不喜欢的动物。","I like cats. I don’t like ___."]],
   [["Say where you are from. Ask your partner.","قل من أين أنت. اسأل زميلك.","说出你来自哪里。问问你的同伴。","I am from ___."],
    ["Say 3 things in your bag.","قل ٣ أشياء في حقيبتك.","说出你包里的3样东西。","I have a pen, a ___ and a ___."],
    ["Say what you see outside the window.","قل ماذا ترى خارج النافذة.","说出你在窗外看到了什么。","I see a ___."]]
  ],
  be:[
   [["Tell your partner about your family.","حدّث زميلك عن عائلتك.","跟同伴讲讲你的家人。","I have ___ brothers. My mother is ___."],
    ["Ask: “What do you do in the morning?”","اسأل: «ماذا تفعل في الصباح؟»","问：“你早上做什么？”","In the morning I ___."],
    ["Say what you like to do at the weekend.","قل ماذا تحب أن تفعل في عطلة نهاية الأسبوع.","说说你周末喜欢做什么。","At the weekend I like ___."]],
   [["Describe your best friend: name, age, and what they look like.","صِف أفضل صديق لك: الاسم والعمر والشكل.","描述你最好的朋友：名字、年龄和长相。","My best friend is ___. He/She has ___ hair."],
    ["Ask your partner 3 questions about their home.","اسأل زميلك ٣ أسئلة عن بيته.","问同伴3个关于他家的问题。","Do you live in a house or a flat?"],
    ["Say what you ate today.","قل ماذا أكلت اليوم.","说说你今天吃了什么。","Today I ate ___."]],
   [["Talk about the weather in your country.","تحدّث عن الطقس في بلدك.","谈谈你国家的天气。","In my country it is ___."],
    ["Ask: “What is your favourite place in Kuala Lumpur?”","اسأل: «ما مكانك المفضّل في كوالالمبور؟»","问：“你在吉隆坡最喜欢的地方是哪里？”","My favourite place is ___ because ___."],
    ["Say 3 things you can do and 1 thing you can’t do.","قل ٣ أشياء تستطيع فعلها وشيئًا لا تستطيعه.","说3件你会做的事和1件你不会做的事。","I can swim. I can’t ___."]]
  ],
  el:[
   [["Tell your partner about your last weekend.","حدّث زميلك عن عطلتك الأخيرة.","跟同伴讲讲你上个周末。","Last weekend I went to ___."],
    ["Ask 3 questions about your partner’s hobbies.","اسأل ٣ أسئلة عن هوايات زميلك.","问3个关于同伴爱好的问题。","How often do you ___?"],
    ["Compare your country and Malaysia: one thing better, one thing worse.","قارن بين بلدك وماليزيا: شيء أفضل وشيء أسوأ.","比较你的国家和马来西亚：一个更好的地方，一个更差的地方。","Malaysia is hotter than ___."]],
   [["Describe your perfect day from morning to night.","صِف يومك المثالي من الصباح إلى الليل.","描述你从早到晚完美的一天。","First I would ___, then ___."],
    ["Ask: “What did you want to be when you were a child?”","اسأل: «ماذا كنت تريد أن تصبح عندما كنت صغيرًا؟»","问：“你小时候想成为什么？”","When I was a child I wanted to be ___."],
    ["Tell your partner about a good film or series you watched.","حدّث زميلك عن فيلم أو مسلسل جيد شاهدته.","跟同伴讲一部你看过的好电影或剧。","It’s about ___. I liked it because ___."]],
   [["Talk about your plans for next month.","تحدّث عن خططك للشهر القادم.","谈谈你下个月的计划。","Next month I’m going to ___."],
    ["Ask your partner about the best trip they ever took.","اسأل زميلك عن أفضل رحلة قام بها.","问同伴他去过的最好的一次旅行。","The best trip was to ___."],
    ["Agree on 3 rules for a perfect classroom.","اتفقا على ٣ قواعد لفصل مثالي.","一起定3条完美教室的规则。","Students should ___."]]
  ],
  pi:[
   [["Tell your partner about a time you were really surprised.","حدّث زميلك عن موقف فاجأك كثيرًا.","跟同伴讲一次让你非常惊讶的经历。","I was really surprised when ___."],
    ["Ask: “What would you change about your city?” Ask why.","اسأل: «ماذا تغيّر في مدينتك؟» واسأل لماذا.","问：“你会改变你城市的什么？”再问为什么。","If I could, I would change ___ because ___."],
    ["Give your partner advice about learning English faster.","انصح زميلك كيف يتعلم الإنجليزية أسرع.","给同伴提建议：怎样更快学好英语。","You should ___. Why don’t you ___?"]],
   [["Describe a person who has influenced your life.","صِف شخصًا أثّر في حياتك.","描述一个影响了你人生的人。","___ has influenced me because ___."],
    ["Ask your partner about their dream job and why.","اسأل زميلك عن وظيفة أحلامه ولماذا.","问同伴他梦想的工作以及原因。","I’d love to work as ___ because ___."],
    ["Talk about something you have never done but want to try.","تحدّث عن شيء لم تفعله أبدًا وتريد تجربته.","谈谈一件你从没做过但想尝试的事。","I have never ___, but I’d like to."]],
   [["Tell a funny or embarrassing story from school.","احكِ قصة مضحكة أو محرجة من المدرسة.","讲一个学校里有趣或尴尬的故事。","One day at school ___."],
    ["Ask: “Is social media good or bad for students?”","اسأل: «هل وسائل التواصل جيدة أم سيئة للطلاب؟»","问：“社交媒体对学生是好是坏？”","In my opinion ___."],
    ["Describe your home country to someone who has never been there.","صِف بلدك لشخص لم يزره أبدًا.","向从没去过的人介绍你的国家。","You should visit ___ because ___."]]
  ],
  in:[
   [["Talk about a decision that changed your life. What happened?","تحدّث عن قرار غيّر حياتك. ماذا حدث؟","谈谈一个改变你人生的决定。发生了什么？","If I hadn’t ___, I wouldn’t have ___."],
    ["Ask: “What makes a good leader?” Give an example.","اسأل: «ما الذي يصنع قائدًا جيدًا؟» أعطِ مثالًا.","问：“什么样的人是好领导？”举个例子。","A good leader is someone who ___."],
    ["Discuss: will AI make teachers unnecessary?","ناقشا: هل سيجعل الذكاء الاصطناعي المعلمين غير ضروريين؟","讨论：人工智能会让老师变得不需要吗？","I doubt that… / It’s likely that…"]],
   [["Describe the biggest challenge you’ve faced while living abroad.","صِف أكبر تحدٍّ واجهته أثناء العيش في الخارج.","描述你在国外生活时遇到的最大挑战。","The hardest thing has been ___."],
    ["Ask your partner where they see themselves in 5 years.","اسأل زميلك أين يرى نفسه بعد ٥ سنوات.","问同伴5年后他觉得自己会在哪里。","In five years I’ll probably be ___."],
    ["Explain a tradition from your culture and its meaning.","اشرح عادة من ثقافتك ومعناها.","解释你文化中的一个传统及其意义。","In my culture, people ___ because ___."]],
   [["Talk about a piece of news you heard recently and your opinion.","تحدّث عن خبر سمعته مؤخرًا ورأيك فيه.","谈谈你最近听到的一条新闻和你的看法。","I recently read that ___."],
    ["Ask: “What’s the best advice you’ve ever been given?”","اسأل: «ما أفضل نصيحة تلقيتها؟»","问：“你收到过的最好建议是什么？”","Someone once told me ___."],
    ["Persuade your partner to visit your favourite city.","أقنع زميلك بزيارة مدينتك المفضلة.","说服同伴去你最喜欢的城市旅行。","You really should go there because ___."]]
  ]
 },
 team:{
  st:[
   [["A says a colour. B finds something in the room with that colour. Then swap.","يقول A لونًا. يجد B شيئًا في الغرفة بهذا اللون. ثم تبادلا.","A说一个颜色，B找到房间里这个颜色的东西。然后交换。","Red! → This bag is red."],
    ["Together, spell your two names out loud, letter by letter.","معًا، تهجّيا اسميكما بصوت عالٍ حرفًا حرفًا.","一起把你们两个人的名字一个字母一个字母大声拼出来。","A – N – A"],
    ["Find 5 things in the room that start with the letter B.","جدا ٥ أشياء في الغرفة تبدأ بحرف B.","在房间里找到5个以字母B开头的东西。","Bag, book, ___"]],
   [["A says a number 1–20. B shows it with fingers. Do 5 numbers, then swap.","يقول A رقمًا من ١ إلى ٢٠. يُظهره B بأصابعه. ٥ أرقام ثم تبادلا.","A说一个1到20的数字，B用手指比出来。做5次后交换。","Twelve!"],
    ["A acts an animal. B says the animal in English. Do 3, then swap.","يمثّل A حيوانًا. يقول B اسمه بالإنجليزية. ٣ مرات ثم تبادلا.","A模仿一种动物，B用英语说出来。做3次后交换。","It’s a monkey!"],
    ["Together, name 6 foods in English.","معًا، سمّيا ٦ أطعمة بالإنجليزية.","一起用英语说出6种食物。","Rice, apple, ___"]]
  ],
  be:[
   [["A describes a classmate (hair, clothes). B guesses who it is. Then swap.","يصف A زميلًا (الشعر، الملابس). يخمّن B من هو. ثم تبادلا.","A描述一位同学（头发、衣服），B猜是谁。然后交换。","He has short hair and a blue shirt."],
    ["Plan a picnic: agree on 5 things to bring.","خطّطا لنزهة: اتفقا على ٥ أشياء تأخذانها.","计划一次野餐：商量好带5样东西。","Let’s bring ___."],
    ["Make a short dialogue at a café: A is the waiter, B orders. Then swap.","اصنعا حوارًا في مقهى: A النادل، B يطلب. ثم تبادلا.","在咖啡馆编一段对话：A是服务员，B点单。然后交换。","Can I have a ___, please?"]],
   [["A gives directions to a place in the building. B follows and says where they are.","يعطي A اتجاهات إلى مكان في المبنى. يتبعها B ويقول أين هو.","A告诉B去楼里某个地方的路线，B说出到了哪里。","Go straight, turn left, ___."],
    ["Find 3 things you both like and 1 thing you both hate.","جدا ٣ أشياء تحبانها معًا وشيئًا تكرهانه معًا.","找出3样你们都喜欢的和1样你们都讨厌的东西。","We both like ___."],
    ["Together, write a 4-line shopping list and read it aloud.","معًا، اكتبا قائمة تسوّق من ٤ أسطر واقرآها بصوت عالٍ.","一起写一个4行的购物清单并大声读出来。","We need some ___ and a ___."]]
  ],
  el:[
   [["You are opening a new café together. Agree on its name, 3 drinks and prices.","ستفتحان مقهى جديدًا. اتفقا على الاسم و٣ مشروبات وأسعارها.","你们要一起开一家新咖啡馆。商量好店名、3种饮料和价格。","Let’s call it ___. A latte costs ___."],
    ["A is a tourist, B is a local. A asks for 2 recommendations in KL. Then swap.","A سائح وB من أهل البلد. يسأل A عن توصيتين في كوالالمبور. ثم تبادلا.","A是游客，B是本地人。A请B推荐吉隆坡的2个地方。然后交换。","You should try ___. It’s near ___."],
    ["Together, tell a short story: each person adds one sentence, 8 sentences total.","معًا، احكيا قصة قصيرة: كل شخص يضيف جملة، ٨ جمل.","一起讲一个小故事：每人轮流加一句，一共8句。","Once upon a time ___."]],
   [["Plan a 2-day trip in Malaysia: where, transport, and one activity each day.","خطّطا لرحلة يومين في ماليزيا: المكان والمواصلات ونشاط لكل يوم.","计划一次马来西亚2日游：去哪里、怎么去、每天一个活动。","On day one we’ll ___."],
    ["A is a doctor, B is a patient. B explains the problem, A gives advice. Then swap.","A طبيب وB مريض. يشرح B المشكلة ويعطي A نصيحة. ثم تبادلا.","A是医生，B是病人。B说出问题，A给建议。然后交换。","I have a headache. → You should ___."],
    ["Find 5 differences between your two lives (home, food, routine).","جدا ٥ اختلافات بين حياتيكما (البيت، الطعام، الروتين).","找出你们两个人生活中的5个不同点（住所、饮食、日常）。","I wake up at 7, but she wakes up at ___."]]
  ],
  pi:[
   [["You are a team on a TV cooking show. Agree on a 3-course menu and explain it.","أنتما فريق في برنامج طبخ. اتفقا على قائمة من ٣ أطباق واشرحاها.","你们是电视烹饪节目的一个团队。商量好3道菜的菜单并介绍。","For the starter we’re making ___."],
    ["A is a job interviewer, B is the candidate. Ask 3 questions. Then swap.","A يجري مقابلة عمل وB المرشّح. ٣ أسئلة. ثم تبادلا.","A是面试官，B是求职者。问3个问题。然后交换。","Why do you want this job?"],
    ["Create an advert for Excel Language Center in 3 sentences and perform it.","اصنعا إعلانًا لمركز إكسل للغات في ٣ جمل وقدّماه.","用3句话为Excel语言中心做一个广告并表演出来。","Are you tired of ___? Come to Excel!"]],
   [["You are stuck on a desert island. Choose 5 items to survive and explain why.","أنتما عالقان على جزيرة. اختارا ٥ أشياء للنجاة واشرحا السبب.","你们被困在荒岛上。选5样东西求生并解释原因。","We’d take ___ because ___."],
    ["A complains about a hotel room. B is the receptionist and solves it. Then swap.","يشتكي A من غرفة الفندق. B موظف الاستقبال ويحل المشكلة. ثم تبادلا.","A投诉酒店房间，B是前台并解决问题。然后交换。","I’m afraid there’s a problem with ___."],
    ["Agree on the 3 most useful English phrases for new students and explain why.","اتفقا على أكثر ٣ عبارات إنجليزية فائدة للطلاب الجدد ولماذا.","商量出对新学生最有用的3句英语并解释原因。","The most useful phrase is ___ because ___."]]
  ],
  in:[
   [["You run a startup. Pitch your product in 1 minute: problem, solution, price.","تديران شركة ناشئة. اعرضا منتجكما في دقيقة: المشكلة والحل والسعر.","你们经营一家创业公司。用1分钟介绍产品：问题、方案、价格。","Have you ever struggled with ___?"],
    ["A is a journalist, B is a famous person. Do a 1-minute interview. Then swap.","A صحفي وB شخص مشهور. أجريا مقابلة لمدة دقيقة. ثم تبادلا.","A是记者，B是名人。做1分钟采访。然后交换。","What inspired you to ___?"],
    ["Design a new public holiday: its name, date, and how people celebrate.","صمّما عطلة رسمية جديدة: الاسم والتاريخ وكيف يحتفل الناس.","设计一个新的公共节日：名字、日期和庆祝方式。","On this day, everyone would ___."]],
   [["Solve it: your class has RM500 to improve the centre. Agree how to spend it.","حُلّا المسألة: لدى صفكما ٥٠٠ رنجت لتحسين المركز. اتفقا كيف تنفقانها.","解决问题：你们班有500令吉来改善中心。商量怎么花。","I’d rather spend it on ___ because ___."],
    ["A disagrees with everything B says politely. 1 minute, then swap.","يعارض A كل ما يقوله B بأدب. دقيقة ثم تبادلا.","A礼貌地反对B说的每一句话。1分钟后交换。","I see your point, but ___."],
    ["Explain a difficult word or idea from your language to your partner in English.","اشرح لزميلك بالإنجليزية كلمة أو فكرة صعبة من لغتك.","用英语向同伴解释你母语中一个难懂的词或概念。","There’s no exact word in English, but it means ___."]]
  ]
 },
 guess:{
  st:[[["Describe: CAT. Partner guesses.","صِف: قطة. زميلك يخمّن.","描述：猫。同伴来猜。","It is small. It says meow."],["Describe: BANANA.","صِف: موزة.","描述：香蕉。","It is yellow. You eat it."],["Describe: TEACHER.","صِف: معلّم.","描述：老师。","This person is in the classroom."]]],
  be:[[["Describe: AIRPORT. Don’t say “plane”.","صِف: مطار. لا تقل «طائرة».","描述：机场。不要说“飞机”。","You go here when you travel."],["Describe: BIRTHDAY.","صِف: عيد ميلاد.","描述：生日。","Once a year, you have a cake."],["Describe: UMBRELLA.","صِف: مظلّة.","描述：雨伞。","You use it when it rains."]]],
  el:[[["Describe: DENTIST.","صِف: طبيب أسنان.","描述：牙医。","You visit this person when…"],["Describe: SUPERMARKET.","صِف: سوبرماركت.","描述：超市。","It’s a place where you can…"],["Describe: HOLIDAY.","صِف: عطلة.","描述：假期。","It’s a time when…"]]],
  pi:[[["Describe: HOMESICK.","صِف: الحنين إلى الوطن.","描述：想家。","It’s a feeling you get when…"],["Describe: TRAFFIC JAM.","صِف: زحمة سير.","描述：堵车。","It happens in big cities when…"],["Describe: INTERVIEW.","صِف: مقابلة عمل.","描述：面试。","Before you get a job, you…"]]],
  in:[[["Describe: PROCRASTINATION.","صِف: التسويف.","描述：拖延。","It’s when you keep…"],["Describe: CULTURE SHOCK.","صِف: الصدمة الثقافية.","描述：文化冲击。","You might feel this when…"],["Describe: DEADLINE.","صِف: الموعد النهائي.","描述：截止日期。","It’s the latest time…"]]]
 },
 speed:{
  st:[[["Say 5 colours. Fastest wins!","قل ٥ ألوان. الأسرع يفوز!","说出5种颜色。最快的赢！"],["Say 5 animals.","قل ٥ حيوانات.","说出5种动物。"],["Say 5 things in a classroom.","قل ٥ أشياء في الفصل.","说出教室里的5样东西。"]]],
  be:[[["Say 5 jobs.","قل ٥ وظائف.","说出5种职业。"],["Say 5 things in a kitchen.","قل ٥ أشياء في المطبخ.","说出厨房里的5样东西。"],["Say 5 verbs (action words).","قل ٥ أفعال.","说出5个动词。"]]],
  el:[[["Say 5 past tense verbs (went, saw…).","قل ٥ أفعال في الماضي.","说出5个过去式动词（went, saw…）。"],["Say 5 adjectives to describe a person.","قل ٥ صفات لوصف شخص.","说出5个描述人的形容词。"],["Say 5 countries and their languages.","قل ٥ دول ولغاتها.","说出5个国家和它们的语言。"]]],
  pi:[[["Say 5 phrasal verbs (get up, look for…).","قل ٥ أفعال مركّبة.","说出5个短语动词（get up, look for…）。"],["Say 5 words about technology.","قل ٥ كلمات عن التكنولوجيا.","说出5个和科技有关的词。"],["Say 5 ways to say “very good”.","قل ٥ طرق لقول «جيد جدًا».","说出5种表达“非常好”的说法。"]]],
  in:[[["Say 5 idioms in English and what they mean.","قل ٥ تعابير اصطلاحية ومعناها.","说出5个英语习语及其意思。"],["Say 5 words about the environment.","قل ٥ كلمات عن البيئة.","说出5个和环境有关的词。"],["Say 5 linking words (however, although…).","قل ٥ كلمات ربط.","说出5个连接词（however, although…）。"]]]
 },
 debate:{
  st:[[["Cats or dogs? Say which and one reason.","قطط أم كلاب؟ قل أيهما وسببًا واحدًا.","猫还是狗？说出选择和一个理由。","I like ___ because ___."],["Pizza or rice?","بيتزا أم أرز؟","披萨还是米饭？","I like ___."],["Sun or rain?","شمس أم مطر؟","晴天还是雨天？","I like ___ because ___."]]],
  be:[[["City or village: where is it better to live?","المدينة أم القرية: أين العيش أفضل؟","城市还是乡村：住哪里更好？","I think ___ is better because ___."],["Summer or winter?","الصيف أم الشتاء؟","夏天还是冬天？","I prefer ___ because ___."],["Phone or book before sleep?","الهاتف أم الكتاب قبل النوم؟","睡前看手机还是看书？","It’s better to ___ because ___."]]],
  el:[[["Is it better to study in the morning or at night?","هل الدراسة أفضل صباحًا أم ليلًا؟","早上学习好还是晚上学习好？","In my opinion ___."],["Should students wear uniforms?","هل يجب أن يرتدي الطلاب زيًّا موحّدًا؟","学生应该穿校服吗？","I think they should/shouldn’t because ___."],["Online shopping or shops?","التسوق عبر الإنترنت أم المحلات؟","网购还是去商店？","___ is better because ___."]]],
  pi:[[["Should homework be banned?","هل يجب منع الواجبات المنزلية؟","应该取消家庭作业吗？","I strongly believe ___."],["Is it better to travel alone or with friends?","هل السفر وحدك أفضل أم مع الأصدقاء؟","独自旅行好还是和朋友一起好？","On the one hand ___, on the other hand ___."],["Should children have phones before 12?","هل يجب أن يملك الأطفال هواتف قبل سن ١٢؟","孩子12岁前应该有手机吗？","I’m against it because ___."]]],
  in:[[["Should university be free for everyone?","هل يجب أن تكون الجامعة مجانية للجميع؟","大学应该对所有人免费吗？","There’s a strong argument that ___."],["Is it better to be rich or happy?","هل الأفضل أن تكون غنيًا أم سعيدًا؟","富有更好还是快乐更好？","While some people argue ___, I ___."],["Should we work 4 days a week?","هل يجب أن نعمل ٤ أيام في الأسبوع؟","我们应该一周工作4天吗？","The main advantage would be ___."]]]
 },
 taboo:{
  st:[[["Talk about your house. Don’t say “room”!","تحدّث عن بيتك. لا تقل «room»!","谈谈你的家。不能说“room”！"],["Talk about breakfast. Don’t say “eat”!","تحدّث عن الفطور. لا تقل «eat»!","谈谈早餐。不能说“eat”！"],["Talk about your family. Don’t say “my”!","تحدّث عن عائلتك. لا تقل «my»!","谈谈你的家人。不能说“my”！"]]],
  be:[[["Talk about your weekend. Don’t say “go”!","تحدّث عن عطلتك. لا تقل «go»!","谈谈你的周末。不能说“go”！"],["Talk about your best friend. Don’t say “he” or “she”!","تحدّث عن صديقك. لا تقل «he» أو «she»!","谈谈你最好的朋友。不能说“he”或“she”！"],["Talk about food. Don’t say “like”!","تحدّث عن الطعام. لا تقل «like»!","谈谈食物。不能说“like”！"]]],
  el:[[["Talk about your last holiday. Don’t say “went”!","تحدّث عن عطلتك الأخيرة. لا تقل «went»!","谈谈你上次的假期。不能说“went”！"],["Talk about your job or school. Don’t say “work” or “study”!","تحدّث عن عملك أو دراستك. لا تقل «work» أو «study»!","谈谈你的工作或学习。不能说“work”或“study”！"],["Talk about Kuala Lumpur. Don’t say “big”!","تحدّث عن كوالالمبور. لا تقل «big»!","谈谈吉隆坡。不能说“big”！"]]],
  pi:[[["Talk about your goals. Don’t say “want”!","تحدّث عن أهدافك. لا تقل «want»!","谈谈你的目标。不能说“want”！"],["Talk about learning English. Don’t say “English”!","تحدّث عن تعلّم الإنجليزية. لا تقل «English»!","谈谈学英语。不能说“English”！"],["Talk about your phone. Don’t say “use”!","تحدّث عن هاتفك. لا تقل «use»!","谈谈你的手机。不能说“use”！"]]],
  in:[[["Argue that exercise matters. Don’t say “healthy”!","دافع عن أهمية الرياضة. لا تقل «healthy»!","论证运动的重要性。不能说“healthy”！"],["Describe your ideal job. Don’t say “money”!","صِف وظيفتك المثالية. لا تقل «money»!","描述你理想的工作。不能说“money”！"],["Talk about social media. Don’t say “people”!","تحدّث عن وسائل التواصل. لا تقل «people»!","谈谈社交媒体。不能说“people”！"]]]
 }
};
/* deterministic pick: same game type for everyone, a different set per group so pairs can't copy each other */
function pickSet(game,band,seed,grp){if(band==='up')band='in';const sets=(BANK[game]||{})[band]||(BANK[game]||{}).be||[];if(!sets.length)return[];return sets[(seed+grp*7)%sets.length]}
if(typeof module!=='undefined')module.exports={LEVELS,BAND_OF,GAMES,BANK,pickSet};
