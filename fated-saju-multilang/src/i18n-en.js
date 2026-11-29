  /* ===== English ===== */
  I18N.en={
    htmlLang:'en',
    back:'Back',search:'Search',glossTitle:'Korean Saju Glossary',searchPh:'What are you looking for?',close:'Close',langAria:'Change language',
    noResults:'No results found',
    invFriend:'Guest',
    cardAria:'Open Joseon Fortunes',badge:'Korean Saju',charAlt:'Korean shaman (mudang) character',
    cardTitle:'Joseon Fortunes',cardK:'K-Saju',cardSub:'Discover your destiny through Korean saju',
    navHome:'Home',navFortune:'Today’s Fortune',navMap:'Map',
    loveTitle:'Love Saju',loveSub:'“You and that person — fate, or just coincidence?”',s0cta:'Let’s find out',
    s1quote:'“Before I look into your bond,<br>let me ask you a few things.”',s1cta:'Sure, what do you want to know?',
    next:'Next',
    fName:'Name',fNamePh:'Enter your name',fDate:'Date of birth',solar:'Solar',lunar:'Lunar',leap:'Leap month',
    lunarHint:'This is the Korean (Chinese) lunar calendar, not the Myanmar calendar. If you’re not sure, choose Solar (your regular birthday).',
    errDate:'Please enter a valid date',fTime:'Time of birth',noTime:'I don’t know',fTimePh:'Enter your birth time (e.g. 13:20)',
    tzHint:'Enter it in Myanmar Standard Time (UTC+6:30).',errTime:'Please enter a valid time (00:00 – 23:59)',
    fGender:'Gender',male:'Male',female:'Female',
    whoMe:'About you',whoYou:'About them',submit:'See my saju',
    glossAll:'See all terms',
    toastNet:'Connection problem. Check your internet and try again in a moment',
    toastCalc:'Something went wrong with the calculation. Please check the date again',
    homeBtn:'Back to home',
    quote:t=>'“'+t+'”',
    /* Result pages */
    el:['Wood','Fire','Earth','Metal','Water'],
    elF:i=>I18N.en.el[i]+' ('+ELH[i]+')',
    elRow:i=>I18N.en.el[i]+' '+ELH[i],
    lvDesc:['very weak','quite weak','slightly weak','well-balanced','slightly strong','quite strong','very strong'],
    pctLab:['lacking','low','balanced','high','excessive'],
    guide:[
      "Here’s your love luck for today. I compared today’s day pillar (日辰, the day’s heavenly stem and earthly branch) with your saju to suggest what to wear and how to treat the people around you. It changes every day.",
      "This is your saju chart. The year (年), month (月), day (日) and hour (時) you were born are called the ‘four pillars’. The top row is the heavenly stems, the bottom row is the earthly branches. The top character of the 日 pillar (your day stem, 日干) is you.",
      "Every character in your saju belongs to one of the five elements: Wood, Fire, Earth, Metal and Water. Blue arrows show one element feeding the next (生), red arrows show one keeping another in check (克). The numbers show how many characters of each element your chart has.",
      "This shows actual strength, not just character count. Your birth month (月) carries the most weight, and the elements hidden inside the branches are added in — so it can differ from the count. ‘My element’ is the element of your day stem.",
      "Your useful element (用神) helps you the most, your favorable element (喜神) supports it, and your unfavorable element (忌神) is the one to be careful with. In Korea, people often consult it when choosing colors, directions or even careers.",
      "This shows the strength of your day stem (you) on a seven-step scale. Strong types tend to forge their own path; gentler types blend well with others. No step is better or worse than another.",
      "Major luck cycles (大運) are the big tides of life that change every ten years. The traditional Korean way counts you as one year old at birth, so ages here may look a year older.",
      "These are the months in the next two years when you’re most likely to meet someone. I picked months with peach blossom (桃花), your love star, or a harmony with your day branch.",
      "Finally, here’s the vibe of your saju and the kind of person who suits you. Use ‘Copy link’ at the bottom to share it with friends."
    ],
    sajuOf:n=>`${n}’s Saju`,
    lunarLine:(d,lp)=>`Lunar ${d}${lp?' (leap month)':''}`,
    rowG:{ten:'Ten Gods',gan:'Stem',zhi:'Branch',stage:'Life stage',sinsal:'Spirit star',gwiin:'Noble helper'},
    none:'(none)',
    wheelAria:'Five-element distribution',
    elOf:n=>`${n}’s Five Elements`,
    distT:'Distribution: the visible balance of elements',gen:'Generates (生)',kek:'Controls (克)',
    myEl:'My element',ratioT:'Ratio: the real strength inside your saju',
    yongOf:n=>`${n}’s Useful Element`,
    yongCells:[['用神','helps you most'],['喜神','supports it'],['忌神','handle with care']],
    yongNote:'* Calculated from the strength of your day stem *',
    strOf:n=>`${n}’s Strength`,
    verdict:(ds,dk,h,k,d)=>`Day stem <em>‘${ds} (${dk})’</em>, <em>‘${h} (${k})’</em><br>A ${d} chart.`,
    daeOf:n=>`${n}’s Major Luck Cycles`,
    daeSub:(n,num)=>`${n}’s major luck changes <b>every 10 years, starting at age ${num}</b>.`,
    age:a=>`age ${a}`,
    noonNote:'* Birth time unknown, so it was calculated for 12 noon *',
    animal:['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'],
    matchOf:n=>`Who suits ${n}`,
    m1q:(a,b)=>`Someone whose day-stem element is ${a} or ${b}`,
    m1why:'These are your useful and favorable elements — someone who fills in what you’re missing.',
    m2q:'Someone whose day stem combines with yours (合)',
    m2why:s=>`A natural pull toward your day stem ${s}.`,
    m3q:'Someone whose day branch matches yours',
    m3why:z=>`The day branch is your partner’s seat. These branches form a six or three harmony with ${z}.`,
    m4q:'Compatible zodiac animals',m4bad:'Zodiac animal to take care with',
    m4why:(an,z)=>`You were born in the year of the ${an} (${z}).`,
    matchNote:'* Based on traditional Korean compatibility (궁합) beliefs — just for fun *',
    /* Narrative */
    pillar:{year:'year pillar (年柱)',month:'month pillar (月柱)',hour:'hour pillar (時柱)'},unknown:'(unknown)',
    stemLove:[
      "You’re upright and dependable, like a tall tree. In love you like to take the lead and protect the one you care about.",
      "You’re gentle and flexible, like a flowering vine. You may look calm on the outside, but deep down you want to feel loved, and loved fiercely.",
      "You’re bright and open, like the sun. When you love someone you say it out loud, and you make everyone around you smile.",
      "You’re warm and attentive, like candlelight. Your love is the quiet kind that’s always there.",
      "You’re steady and patient, like a mountain. Love may start slowly for you, but once it does, it lasts.",
      "You’re nurturing, like a fertile field. You sense what your partner needs without being told.",
      "You’re decisive and loyal, like steel. When you’re in love, a promise means everything to you.",
      "You’re refined and have an eye for beauty, like a jewel. You feel things deeply and want to be cherished.",
      "You’re deep and free-spirited, like the ocean. You’re magnetic, and you show your partner a whole new world.",
      "You’re soft and sensitive, like raindrops. You read the other person’s heart before a single word is said."],
    elMany:["growth-minded and kind-hearted","passionate and open about your feelings","calm and reliable","decisive and principled","deep-feeling and sharp"],
    elLack:["hesitate to make the first move","find it hard to express your feelings","need time to settle your emotions","struggle to make decisions","forget to rest"],
    sinTxt:{'年殺':"also called peach blossom (桃花), it draws people to you easily",'驛馬殺':"you often meet love while traveling or on the move",'華蓋殺':"you have your own world and an artistic charm",'將星殺':"you’re a natural leader who stands out in a crowd",'天殺':"fated, sudden encounters tend to happen to you",'月殺':"you’re strong inside and want deep connections",'攀鞍殺':"you prefer stability",'亡身殺':"you tend to keep your inner charm hidden",'地殺':"you’re always on the go, with lots of chances to meet new people"},
    elColor:["green","red or pink","yellow or beige","white or gold","black or navy"],
    elDir:["east","south","center","west","north"],
    elPlace:["a park or café with trees and flowers","a festival or somewhere with bright lights","a cozy, homey restaurant","a gallery or shopping mall","a riverside or beach"],
    godLove:{'比肩':"a time for friend-like relationships, when rivals can also appear",'劫財':"a time when your social circle grows and you should watch out for rivals",'食神':"a time when you can be yourself and your charm rises",'傷官':"a time when your unique charm shows and exciting connections abound",'偏財':"a time with many chances to meet new people and go on casual dates",'正財':"a time when you meet a steady partner and settle on someone",'偏官':"a time when an intense attraction can bring love out of nowhere",'正官':"a time when you meet someone trustworthy and even think about marriage",'偏印':"a time to look inward and get yourself in order",'正印':"a time when you’re cared for and someone comes along to help"},
    stTable:c=>`<section class="story"><h4>Reading your birth chart</h4><p class="sub">Your nature, and the first impression you give</p>
      <p>${c.name}, your ${kw('day pillar (日柱)')} is <b>${c.ilju} (${c.iljuK})</b>. Your ${kw('day stem (日干)')}, ${c.ds} (${E(c.me)}), is you. ${L.stemLove[c.dsi]}</p>
      <p>Looking at your ${c.pil('year')}, ${c.pil('month')} and ${c.pil('hour')} too, ${kw(EF(c.many))} is your strongest element, so you come across as ${L.elMany[c.many]}.${c.lack.length?` You have no ${c.lack.map(i=>kw(EF(i))).join(' or ')}, so you may ${c.lack.map(i=>L.elLack[i]).join(' and ')}.`:''}</p>
      <p>Your ${kw('spirit stars (神殺)')} include ${c.sins.map(x=>kw(x)).join(', ')}. ${c.sins.filter(x=>L.sinTxt[x]).slice(0,2).map(x=>`${x}: ${L.sinTxt[x]}.`).join(' ')}</p></section>`,
    stDist:c=>`<section class="story"><h4>Your elemental balance</h4><p class="sub">Which elements make you who you are</p>
      <p>Your chart has ${c.order.filter(i=>c.count[i]).map(i=>`${c.count[i]} ${kw(EF(i))}`).join(', ')}. In the ${kw('generating cycle (生)')}, ${E(c.o0)} feeds ${E(c.o1)} — so with someone strong in ${E(c.o1)}, you’re likely to be the one who gives.</p></section>`,
    stRatio:c=>`<section class="story"><h4>Where your real strength lies</h4><p class="sub">Includes your birth month (月令) and hidden elements (支藏干)</p>
      <p>Your strongest element is ${kw(EF(c.hi))} at <b>${c.pHi}%</b>, so in love your ${L.elMany[c.hi]} side shows first. Your weakest, ${kw(EF(c.lo))}, is only <b>${c.pLo}%</b>, so you may ${L.elLack[c.lo]}. Someone strong in ${E(c.lo)} can balance you out.</p></section>`,
    yongWhy:{hot:"You were born in summer (巳午未 months) with strong Fire, so cooling Water was chosen as your seasonal useful element (調候用神).",
      cold:"You were born in winter (亥子丑 months) with strong Water, so warming Fire was chosen as your seasonal useful element (調候用神).",
      weak_gwan:"Your day stem is weak and pressure stars (官星) are strong, so the resource stars (印星) that turn that pressure into support were chosen (殺印相生).",
      weak_jae:"Your day stem is weak and wealth stars (財星) are strong (財多身弱), so the companion stars (比劫) on your side were chosen.",
      weak_sik:"Your day stem is weak and output stars (食傷) drain you, so the resource stars (印星) that refill you were chosen.",
      strong_bi_gwan:"Your day stem is strong with many companion stars (比劫), so the authority stars (官星) that keep you balanced were chosen.",
      strong_bi_sik:"Your day stem is strong with few authority stars (官星), so the output stars (食傷) that let your energy flow out were chosen.",
      strong_in:"Your day stem is strong with many resource stars (印星), so the wealth stars (財星) that rein them in were chosen."},
    stYong:c=>`<section class="story"><h4>The element that brings you luck</h4><p class="sub">Chosen by ${c.method==='johu'?'seasonal balance (調候)':'strength balance (抑扶)'}</p>
      <p>${L.yongWhy[c.reason]} That makes your ${kw('useful element (用神)')} ${kw(EF(c.y))}.</p>
      <p>For an important date, wear ${kw(L.elColor[c.y])}, face ${L.elDir[c.y]}, and meet at ${L.elPlace[c.y]}. Your ${kw('favorable element (喜神)')}, ${E(c.hee)}, also helps — but on big days, try to avoid your ${kw('unfavorable element (忌神)')}, ${E(c.gi)} (${L.elColor[c.gi]}).</p></section>`,
    yes:'✓',no:'✗',
    stStrength:c=>{const t=c.lv<=2?"You lean gentle, so you click best with someone who understands and supports you. Practice saying clearly what you want in a relationship."
        :c.lv===3?"Your chart is balanced, so give and take come naturally and you get along with all kinds of people."
        :"You lean strong, so you like to steer your own course. Listening to your partner’s side will make your relationship even better.";
      return `<section class="story"><h4>Your strength and love style</h4><p class="sub">Judged by three tests: 得令 · 得地 · 得勢</p>
      <p>${kw('得令')} (does your birth month support you?): ${ok(c.dr)} · ${kw('得地')} (is your day branch rooted?): ${ok(c.dj)} · ${kw('得勢')} (do the other characters support you?): ${ok(c.dse)}</p>
      <p>Your supporting elements (比劫·印星) make up <b>${c.help}%</b>, so your ${kw('day stem')} ${c.ds} sits at ${kw(LVH[c.lv]+' ('+LVKO[c.lv]+')')}. ${t}</p></section>`},
    stDae:c=>{let t=c.cur?`Right now (${c.nowY}) you’re in the ${kw(c.cur.gj+' ('+c.cur.gjk+')')} major luck cycle. It’s a ${kw(c.cur.g+' ('+SAJU.KO[c.cur.g]+')')} cycle — ${L.godLove[c.cur.g]}.`:`Your first major luck cycle starts in ${c.first}.`;
      if(c.nxt)t+=` From ${c.nxt.year}, the ${kw(c.nxt.gj)} cycle begins: ${L.godLove[c.nxt.g]}.`;
      return `<section class="story"><h4>Your current luck cycle and love</h4><p class="sub">The flow of luck in ten-year chapters</p><p>${t}</p></section>`},
    yr:y=>`${y}`,mo:(m,g)=>`${['January','February','March','April','May','June','July','August','September','October','November','December'][m-1]} (${g})`,
    charm:'Charm: ',meet:'Chance of meeting someone: ',point:'Why: ',tip:'Tip: ',
    whenH:'When will I meet someone?',whenSub:`Your next love windows, read from ${kw('yearly (歲運)')} and ${kw('monthly (月運)')} luck`,whenEmpty:'No standout months in the next two years.',
    whenOf:n=>`${n}’s Love Windows`,whenNote:'Chance of meeting someone (out of 5)',
    whyTxt:{peach:["Peach blossom (桃花) arrives this month, so your charm is at its peak. All eyes will be on you.","Try a new look, and don’t be shy about going to busy get-togethers."],
      hong:["Red romance (紅艶) arrives this month, giving you a heart-fluttering charm.","Be honest about your feelings. Evening dates are lucky."],
      star:["Your love star (配偶者星) arrives this month — the best chance for a new relationship to begin.","Say yes to introductions, and be brave about sharing how you feel."],
      ystar:["Your love star (配偶者星) appears in this year’s luck, so love stays open all year.","Reach out to friends you’ve lost touch with."],
      hap:["This month harmonizes (六合) with your partner’s seat (day branch), so you may meet someone you really click with.","Talk a lot — over coffee or on an evening walk."],
      samhap:["This month forms a three harmony (三合) with your day branch, so someone with the same goals may appear.","Join a class, a club or a sports group."],
      yong:["It’s a month of your useful element (用神), so you’ll feel good and confident.","Wear your lucky color on dates."]},
    palaceGod:{'比肩':"You want an equal partnership, like best friends. You know your own mind, so keep the give and take balanced.",'劫財':"You can get possessive, and a rival showing up can shake you.",'食神':"You take good care of your partner and make everyday life fun.",'傷官':"You’re witty and charming, but watch out for criticizing your partner.",'偏財':"You have a wide circle and tend to be a generous partner.",'正財':"You value a stable, responsible marriage.",'偏官':"You’re drawn to intense, magnetic people, so your relationships can have ups and downs.",'正官':"You like a trustworthy, principled partner and hope for a traditional marriage.",'偏印':"Your own world matters a lot, and you don’t show your feelings easily.",'正印':"You tend to meet warm, caring partners."},
    palaceStage:{'長生':"a relationship where you grow together.",'沐浴':"the type who feels lots of butterflies, with love that changes often.",'冠帶':"the type who wants to impress the one they love.",'建祿':"the type who takes charge of married life.",'帝旺':"the type with strong opinions who can clash with a partner.",'衰':"a calm, steady kind of love.",'病':"the type who worries about a partner and can over-care.",'死':"the type who focuses on one person and feels deeply.",'墓':"the type who keeps feelings inside and takes time to open up.",'絶':"the type who falls in love suddenly — and can end things just as fast.",'胎':"the type who starts new love with big hopes.",'養':"the type who wants to be looked after by a partner."},
    loveSin:{dohwa:['桃花殺','a natural magnetism that makes you popular'],hongyeom:['紅艶殺','a heart-fluttering charm and plenty of love stories'],yeokma:['驛馬殺','a tendency to meet love while traveling, abroad or moving'],hwagae:['華蓋殺','your own world and an artistic charm'],goegang:['魁罡殺','a strong-willed leader who goes their own way'],baekho:['白虎殺','intense energy and quick decisions'],yangin:['羊刃殺','persistence, with a possessive streak'],wonjin:['怨嗔殺','a loving bond that can still sulk and misunderstand']},
    zhiPos:{year:'year branch (年支)',month:'month branch (月支)',hour:'hour branch (時支)'},
    relt:{clash:['沖','your relationships may change easily, so give each other time to understand'],liuhe:['六合','once you love, you get deeply attached and it lasts'],wonjin:['怨嗔','you love each other but can sulk over small things'],hyung:['刑','you can put pressure on a partner, so try to loosen your grip a little']},
    stLove:c=>{const starName=c.g==='f'?'authority stars (正官·偏官)':'wealth stars (正財·偏財)';
      const starTxt=c.n===0?`Your ${kw('love star (配偶者星)')} — the ${starName} — isn’t in your chart. That doesn’t mean no love for you; it means love tends to bloom when ${EF(c.starEl)} arrives in your yearly or ten-year luck.`
        :c.n===1?`You have exactly one ${kw('love star (配偶者星)')}, ${kw(c.starGods[0])}, so you know what you want in love and stay focused on one person.`
        :`You have ${c.n} ${kw('love stars (配偶者星)')} (${c.starGods.map(kw).join(', ')}), so you get plenty of chances at love and are quite popular.`;
      const hon=c.honjap?` Your chart is ${kw(c.g==='f'?'官殺混雜':'正偏財混雜')}, so you may feel torn between two very different types. Making a clear choice matters.`:'';
      const relTxt=c.rel.map(x=>`Your ${kw('day branch')} ${c.dz} and ${L.zhiPos[x.k]} ${x.z} form a ${kw(L.relt[x.t][0])}, so ${L.relt[x.t][1]}.`).join(' ');
      const sinTxt=c.sin.length?`<p>Love-related ${kw('spirit stars (神殺)')}: ${c.sin.map(k=>`${kw(L.loveSin[k][0])} (${L.loveSin[k][1]})`).join(', ')}.</p>`:'<p>You don’t have any special love stars like peach blossom (桃花) or red romance (紅艶), so your charm tends to grow slowly through trust rather than strike all at once.</p>';
      return `<section class="story"><h4>Your love saju at a glance</h4><p class="sub">Your partner luck, read from the partner’s seat (配偶者宮) and love star (配偶者星)</p>
      <p>Your ${kw('partner’s seat (配偶者宮)')}, the ${kw('day branch')} ${c.dz}, holds ${kw(c.palaceGod)}. ${L.palaceGod[c.palaceGod]} Its ${kw('life stage (十二運星)')} is ${kw(c.palaceStage)}: ${L.palaceStage[c.palaceStage]}</p>
      <p>${starTxt}${hon}</p>${relTxt?`<p>${relTxt}</p>`:''}${sinTxt}</section>`},
    /* Glossary */
    termsT:'Saju terms on this page (tap to read)',
    gloss:{
      saju:['四柱 · 八字','Saju palja',"It means ‘four pillars’. Korea’s traditional way of reading destiny, it writes the year, month, day and hour of your birth as eight characters (八字) of heavenly stems and earthly branches. It comes from the Chinese calendar, but in Korea people still often consult it when choosing a career or a spouse."],
      mudang:['巫堂','Mudang',"A shaman in Korea’s traditional folk religion (巫俗). A mudang performs a ritual called a ‘gut’ and is said to call the spirits with a cluster of bells held in the hand. fated’s character is inspired by this culture."],
      ganji:['天干 · 地支','Cheongan · Jiji',"The 10 heavenly stems (甲乙丙丁戊己庚辛壬癸) and 12 earthly branches (子丑寅卯辰巳午未申酉戌亥) pair up to count years, months, days and hours in a 60-step cycle. The small letters above each character in the chart (임, 자 …) are the Korean readings."],
      ilgan:['日干','Ilgan',"The top character of your day (日) pillar. Korean saju treats it as ‘you’, and every other character is read by its relationship to it. The day pillar (日柱) means both characters of the day pillar together."],
      sipseong:['十星 · 十神','Sipseong (Ten Gods)',"The ten relationships between your day stem and the other characters. 比肩·劫財 = friends and rivals. 食神·傷官 = self-expression and talent. 偏財·正財 = money, and a partner for men. 偏官·正官 = rules, and a partner for women. 偏印·正印 = learning and support."],
      unseong:['十二運星','Sibi unseong (12 life stages)',"Compares your day stem’s strength to 12 stages of a life: 長生 birth, 沐浴 first bath, 冠帶 coming of age, 建祿 first job, 帝旺 prime, 衰 decline, 病 illness, 死 death, 墓 tomb, 絶 severance, 胎 conception, 養 nurturing."],
      sinsal:['神殺','Sinsal (spirit stars)',"Special markers in a saju. Here the 12 spirit stars common in Korea are shown based on your day branch (some schools use the year branch instead). Despite the ‘殺 (sal)’ in the name, they aren’t bad — think of them as personality traits."],
      gwiin:['貴人 · 天乙貴人','Gwiin · Cheoneul gwiin',"Luck with helpful people. Cheoneul gwiin (天乙貴人) is the most powerful of the lucky stars; having it is believed to bring help when times are hard. ‘(none)’ just means it isn’t in this chart — it’s not bad luck."],
      ohaeng:['五行 · 生克','Ohaeng (five elements)',"The five energies: Wood (木), Fire (火), Earth (土), Metal (金) and Water (水). Generating (生): Wood → Fire → Earth → Metal → Water → Wood. Controlling (克): Wood → Earth → Water → Fire → Metal → Wood. Saju looks at the balance between them."],
      wolryeong:['月令 · 支藏干','Wollyeong · Jijanggan',"Your birth month (月令) sets the ‘season’ of your chart, so it carries the most weight. Hidden stems (支藏干) are the 2–3 heavenly stems tucked inside each earthly branch. That’s why the character count and the actual strength can differ."],
      yongsin:['用神 · 喜神 · 忌神','Yongsin · Huisin · Gisin',"用神 = the element your chart needs most for balance. 喜神 = the element that feeds and supports it. 忌神 = the element that suppresses it, best avoided. In Korea it’s often used when choosing names, colors or directions."],
      singang:['身强 · 身弱','Singang · Sinyak',"Describes how strong your day stem is: 身强 (strong) or 身弱 (weak). Here it’s split into 7 steps from 極弱 (very weak) to 極旺 (very strong), with 中和 meaning balanced. No step is better or worse."],
      daeun:['大運','Daeun (major luck cycles)',"The flow of luck that changes every ten years. It’s calculated by moving forward (順行) or backward (逆行) one step at a time from your month pillar. The direction depends on your gender and the yin-yang (陰陽) of your birth year."],
      koreanAge:['세는나이','Seneun nai (Korean age)',"Korea’s traditional age count: you’re one at birth and gain a year every New Year, so you’re 1–2 years older than your international age. Since 2023 the Korean government officially uses international age, but major luck cycles still use the traditional count."],
      seun:['歲運 · 月運','Seun · Wolun',"歲運 = yearly luck, 月運 = monthly luck. The stem and branch of each year or month are compared with your saju. Here a ‘month’ doesn’t start on the 1st — it starts at the solar term (節氣), around the 4th–8th of each month."],
      dohwa:['桃花','Dohwa (peach blossom)',"Means ‘peach blossom’ — a magnetic, attractive luck linked to the 子·午·卯·酉 branches. In Korea, saying someone ‘has dohwasal’ means they’re popular and lucky in love."],
      gunghap:['宮合','Gunghap',"Comparing two people’s saju to see how well they match. In Korea it’s a custom for parents to check gunghap before a wedding. fated’s scores are based on traditional beliefs — just for fun."],
      tti:['띠 (十二支 動物)','Tti (zodiac animal)',"The twelve animals of the birth-year branch: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig. In saju the year changes at the start of spring (立春, around February 4), so people born in January may belong to the previous year’s animal."],
      hapchung:['合 · 沖','Hap · Chung',"合 (hap) = a pull that binds two things together (六合 = a pair of branches, 三合 = a group of three). 沖 (chung) = a clash between opposites (facing each other on the circle). Stem combination (天干合) is when two heavenly stems combine (甲己·乙庚·丙辛·丁壬·戊癸)."],
      inman:['인만추 · 자만추','Inmanchu · Jamanchu',"Korean slang among young people. Inmanchu = ‘seeking an arranged meeting’ (wanting to meet through introductions, like a 소개팅 blind date). Jamanchu = ‘seeking a natural meeting’ (wanting to meet someone naturally)."],
      cheonsaeng:['天生緣分','Cheonsaeng yeonbun',"‘A bond made in heaven’ — Korean for a couple who are perfect for each other. 좋은 인연 = a good match, 노력하는 인연 = a match that takes effort."],
      deuk:['得令 · 得地 · 得勢','Deungnyeong · Deukji · Deukse',"Three Korean tests for day-stem strength. 得令 = does the birth month (month branch) support the day stem? 得地 = is it rooted in the day branch? 得勢 = do the other characters support it? fated scores the month branch at 30 points, the day branch at 15 and every other character at 10."],
      johu:['調候 · 抑扶','Johu · Eokbu',"Two ways to choose the useful element. 抑扶 (eokbu) = trim a strong day stem, boost a weak one. 調候 (johu) = balance the season (summer births → Water, winter births → Fire). fated uses johu first when the season is extreme, and eokbu otherwise."],
      spouse:['配偶者宮 · 配偶者星','Partner’s seat · Love star',"配偶者宮 = your day branch, the seat of your partner and marriage. 配偶者星 = for men, the wealth stars (正財 = wife, 偏財 = girlfriend); for women, the authority stars (正官 = husband, 偏官 = boyfriend). It’s the foundation of Korean love saju."],
      honjap:['官殺混雜','Gwansal honjap',"When a woman’s chart has both 正官 and 偏官. It’s read as being torn between two very different types. A man’s chart with both 正財 and 偏財 is read the same way."],
      lovesin:['桃花 · 紅艶 · 怨嗔 等','Dohwa · Hongyeom · Wonjin, etc.',"Spirit stars often used in love saju. 桃花 = popularity; 紅艶 = heart-fluttering charm (by day stem: 甲午·乙申·丙寅·丁未·戊辰·己辰·庚戌·辛酉·壬子·癸申); 驛馬 = movement; 華蓋 = your own world; 魁罡·白虎·羊刃 = strong energy; 怨嗔 = a sulky bond (子未·丑午·寅酉·卯申·辰亥·巳戌). Tables can vary slightly between schools."],
      eumryeok:['陰曆 · 閏月','Eumnyeok · Yundal',"The lunar calendar, which follows the phases of the moon. In Korea, Seollal (Lunar New Year), Chuseok and elders’ birthdays are often celebrated by it. A leap month (윤달) is an extra month added every few years. Its dates differ from the Myanmar calendar, so if you’re not sure, choose Solar (your regular birthday)."]
    },
    /* Share */
    shareT:'Share with friends',
    /* Shared link, today's fortune, partner, map */
    sharedT:n=>`${n} shared their result with you`,
    sharedS:'Done looking at your friend’s result? Check your own fortune too.',
    sharedAgain:'See the result again',
    sharedBanner:n=>`You’re viewing ${n}’s result`,
    tryMine:'Try it myself',
    toastNet2:'Connection problem. Please try again in a moment',
    badLink:'This link isn’t valid',
    shareP:'Copy the link and send it on Messenger, WhatsApp or anywhere you chat. When friends tap it, they’ll see this result right away — and can try it themselves.',
    copyLink:'Copy link',
    shareText:n=>`${n}’s Korean love saju result (fated)`,
    toastLinkCopied:'Link copied',
    toastCopiedNoLink:'Copied (on the fated website the full link is copied)',
    toastCopyFail:'Couldn’t copy',
    todayOf:n=>`${n}’s Love Luck Today`,
    todayPillar:'Today’s pillar',
    loveScore:'Love luck score',
    tgToday:{
      '比肩':["an easygoing day to hang out like friends","Keep it light — casual or sporty with sneakers","Treat them as an equal, like a friend. Skip arguments about who’s right."],
      '劫財':["a day when your circle grows, but rivals may show up too","A confident jacket and a sharp, put-together look","Say clearly how you feel. Show trust instead of jealousy."],
      '食神':["a day when being yourself makes you shine","Soft pastel pink and a warm, natural style","Share something delicious and really listen to what they have to say."],
      '傷官':["a day when you’re witty and your unique charm comes through","Add one trendy statement piece (earrings or a watch)","Humor works, but avoid criticism or sharp remarks."],
      '偏財':["a day full of chances to meet new people, lucky for casual dates","Bright colors, like you’re heading to a party","Plan a little surprise — a coffee or a small gift."],
      '正財':["a good day to build steady trust","A neat classic look — a shirt, simple design","Be on time and keep your word."],
      '偏官':["a day of strong attraction, when love may arrive out of nowhere","Chic dark tones, a bold style","Take the lead with confidence, but don’t sound bossy."],
      '正官':["a classy day when you might meet someone truly trustworthy","Clean, formal style in white or light blue","Be polite and show you respect their point of view."],
      '偏印':["a day to listen to your gut — your intuition is sharp","A unique vintage or artsy look","Respect their alone time and give them space instead of hovering."],
      '正印':["a calm, cozy day of being looked after","A warm knit and comfy clothes","Say something kind and ask, ‘Is there anything I can help with?’"]},
    todayNote:{
      star:()=>'Your love star (配偶者星) appears in today’s stem, so love luck is wide open.',
      hap:c=>`Today’s branch ${c.tz} forms a six harmony (六合) with your day branch ${c.dz}, so it’s a day you’ll really click with someone.`,
      samhap:c=>`Today’s ${c.tz} forms a three harmony (三合) with your day branch, so group get-togethers are lucky.`,
      clash:c=>`Today’s ${c.tz} clashes (沖) with your day branch ${c.dz}, so watch out for arguments and misunderstandings.`,
      wonjin:()=>'There’s a sulky energy (怨嗔) today, so small things may get under your skin.',
      peach:()=>'Peach blossom (桃花) arrives today — expect people’s eyes on you.',
      hong:()=>'Red romance (紅艶) arrives today, giving you a heart-fluttering charm.',
      yong:()=>'Today’s element matches your useful element (用神), so you’ll feel confident.',
      gi:()=>'Today’s element is your unfavorable element (忌神), so put off big decisions for another day.'},
    stToday:c=>`<section class="story"><h4>Your fortune today</h4><p class="sub">Today’s day pillar (日辰) ${c.gj} (${c.gjk}), compared with your saju</p>
      <p>For you, today is a ${kw(c.god+' ('+SAJU.KO[c.god]+')')} day — <b>${c.G[0]}</b>. ${c.notes.join(' ')}</p></section>
      <section class="story"><h4>What to wear today</h4><p class="sub">Your lucky color plus today’s energy</p>
      <p>${c.G[1]}. Make ${kw(L.elColor[c.y])} your main color (your useful element, ${E(c.y)}).${c.elIsGi?` Keep ${L.elColor[c.gi]} to a minimum today.`:''}</p>
      <ul><li>Lucky place: ${L.elPlace[c.y]}</li><li>Lucky direction: ${L.elDir[c.y]}</li>${c.luckyH.length?`<li>Lucky hours (Myanmar time): ${c.luckyH.join(', ')}</li>`:''}</ul></section>
      <section class="story"><h4>How to treat them today</h4><p class="sub">For a partner, a crush, or someone you just met</p>
      <p>${c.G[2]}${c.clash?' There’s a clash today, so save big conversations — confessions or serious talks — for another day.':c.high?' Your love luck is high today, so go ahead and say what’s on your mind.':''}</p></section>`,
    elPerson:["a warm, upright person who’s always growing","an open, passionate person who’s always fun to be around","a calm, dependable and patient person","a decisive, principled and loyal person","a composed, clever and understanding person"],
    stPartner:c=>`<section class="story"><h4>The vibe of your saju</h4><p class="sub">What kind of person are you?</p><p>With a ${kw(c.ds+' '+E(c.me))} day stem: ${L.stemLove[c.dsi]}</p></section>
      <section class="story"><h4>The person who suits you</h4><p class="sub">Read from your useful element, stem combination and six harmony</p>
      <p>You go best with <b>${L.elPerson[c.yong]}</b>, strong in ${kw(EF(c.yong))} — the energy that fills you in. By ${kw('stem combination (天干合)')}, you’re naturally drawn to someone with a ${c.gh} (${c.ghK}) day stem, and daily life flows easily with someone whose day branch is ${c.goodZ.join(', ')}.</p>
      <p>You match well with the ${[c.hapZ,...c.samZ].map(z=>L.animal[z]).join(', ')}, and it takes a little more understanding with the ${L.animal[c.clashZ]}.</p></section>`,
    mapTitle:'Fortune Travel Map',
    mapHint:'Tap the map to zoom in',
    mapHintZoomed:'Tap again to zoom out (drag with your finger to look around)',
    mapZoomAria:'Zoom map',
    mapAlt:'Asia fortune map: stamps for Korea, China, Japan and Myanmar, plus countries coming soon',
    mapNote:'Tap a stamp to see that country’s fortune. Map data: Natural Earth',
    stampCap:{KOR:'Korean Saju',CHN:'Chinese Bazi',JPN:'Japanese Nine Star Ki',MMR:'Myanmar Mahabote',THA:'Thailand',VNM:'Vietnam',TWN:'Taiwan',BGD:'Bangladesh',IND:'India',PHL:'Philippines'},
    soon:'Coming soon',
    preparing:cap=>`${cap} is still being prepared`,
    menuAria:'Menu',menuCountry:'Choose a country',
    progLabel:(n,t)=>`Fortune stamps collected: <b>${n}</b> / ${t}`,
    progHint:'Goes up each time you try a different country’s fortune. Doing the same one again doesn’t count.',
    progToast:(n,t)=>`New stamp! ${n} / ${t} fortunes collected`
  };
