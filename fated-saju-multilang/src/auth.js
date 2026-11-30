  /* ===== Account: login, consent, profile setup, logout, privacy policy & terms =====
     There is no account server yet. AUTH.mode 'demo' keeps the account on this device only (localStorage 'fn-account')
     and says so on screen. To go live, set AUTH_CFG (e.g. Supabase project in the Seoul region) and replace signIn()/signOut()
     with the provider SDK calls; the screens, consent records and profile page stay the same. */
  (()=>{
  const AUTH_CFG={mode:'demo'};
  const LEGAL={ver:'2026-12-01',org:'Fortunaut',operator:'[운영자 상호·성명 / Operator name]',addr:'[사업장 주소 / Address]',email:'[문의 이메일 / Contact email]',cpo:'[개인정보 보호책임자 / Privacy officer]'};
  const AKEY='fn-account';
  let ACC=null;try{ACC=JSON.parse(localStorage.getItem(AKEY)||'null')}catch(e){}
  const saveAcc=a=>{ACC=a;try{a?localStorage.setItem(AKEY,JSON.stringify(a)):localStorage.removeItem(AKEY)}catch(e){}};
  const AT={login:NM('로그인','Log in','ログイン','登录','လော့ဂ်အင်'),logout:NM('로그아웃','Log out','ログアウト','退出登录','ထွက်မယ်'),myinfo:NM('내 정보','My info','マイ情報','我的信息','ကိုယ့်အချက်အလက်'),
    title:NM('Fortunaut 시작하기','Get started with Fortunaut','Fortunautをはじめる','开始使用 Fortunaut','Fortunaut စတင်မယ်'),
    sub:NM('로그인하면 운세 기록과 여권 도장을 계정에 모아 둘 수 있어요.','Log in to keep your readings and passport stamps in your account.','ログインすると占いの記録とパスポートのスタンプをアカウントに保存できます。','登录后，可以把占卜记录和护照印章保存在账号里。','လော့ဂ်အင်ဝင်ရင် ဗေဒင်မှတ်တမ်းနဲ့ တံဆိပ်တွေကို အကောင့်ထဲ သိမ်းထားနိုင်ပါတယ်။'),
    cont:p=>NM(`${p}로 계속하기`,`Continue with ${p}`,`${p}で続ける`,`使用 ${p} 继续`,`${p} ဖြင့် ဆက်မယ်`),
    email:NM('이메일로 계속하기','Continue with email','メールで続ける','使用邮箱继续','အီးမေးလ်ဖြင့် ဆက်မယ်'),emailPh:NM('이메일 주소','Email address','メールアドレス','邮箱地址','အီးမေးလ် လိပ်စာ'),
    sendCode:NM('인증번호 받기','Send code','認証コードを送る','获取验证码','ကုဒ် ပို့မယ်'),codePh:NM('인증번호 6자리','6-digit code','6桁の認証コード','6位验证码','ဂဏန်း ၆ လုံး ကုဒ်'),verify:NM('확인','Verify','確認','确认','အတည်ပြုမယ်'),
    badEmail:NM('이메일 주소를 확인해 주세요.','Please check the email address.','メールアドレスを確認してください。','请检查邮箱地址。','အီးမေးလ်ကို စစ်ပါ။'),badCode:NM('인증번호가 맞지 않아요.','That code doesn’t match.','認証コードが違います。','验证码不正确。','ကုဒ် မမှန်ပါ။'),
    or:NM('또는','or','または','或','သို့မဟုတ်'),guest:NM('로그인 없이 둘러보기','Browse without logging in','ログインせずに見る','不登录，先逛逛','လော့ဂ်အင်မဝင်ဘဲ ကြည့်မယ်'),
    agreeAll:NM('전체 동의','Agree to all','すべて同意','全部同意','အားလုံး သဘောတူတယ်'),req:NM('필수','Required','必須','必选','မဖြစ်မနေ'),opt:NM('선택','Optional','任意','可选','ရွေးချယ်'),view:NM('보기','View','見る','查看','ကြည့်'),
    c_age:NM('만 14세 이상이에요 (거주국 법이 더 높은 나이를 정하면 그 나이 이상)','I am 14 or older (or the higher age set by my country’s law)','14歳以上です（居住国の法律がより高い年齢を定める場合はその年齢以上）','我已年满14周岁（如所在国家法律规定更高年龄，则以该年龄为准）','အသက် ၁၄ နှစ်နှင့်အထက် ဖြစ်ပါတယ်'),
    c_terms:NM('이용약관 동의','Terms of Service','利用規約に同意','同意服务条款','ဝန်ဆောင်မှု စည်းကမ်း'),c_priv:NM('개인정보 수집·이용 안내 확인','I have read how my personal information is used','個人情報の収集・利用に関する案内を確認しました','我已阅读个人信息收集与使用说明','ကိုယ်ရေးအချက်အလက် အသုံးပြုပုံ ဖတ်ပြီးပါပြီ'),
    c_fortune:NM('운세 정보(생년월일·출생 시각·출생지·성별) 계정 저장 동의','Save fortune details (birth date, time, place, gender) to my account','占い情報（生年月日・出生時刻・出生地・性別）をアカウントに保存','将占卜信息（出生日期、时间、地点、性别）保存到账号','ဗေဒင်အချက်အလက်ကို အကောင့်တွင် သိမ်းမယ်'),
    c_mkt:NM('이벤트·새 운세 소식(광고성 정보) 이메일 수신','Receive event and new-fortune news (marketing) by email','イベント・新しい占いのお知らせ（広告）をメールで受け取る','通过邮件接收活动与新占卜消息（营销信息）','သတင်း (ကြော်ငြာ) အီးမေးလ် လက်ခံမယ်'),
    needReq:NM('필수 항목에 동의해야 로그인할 수 있어요.','Please agree to the required items to log in.','必須項目に同意するとログインできます。','同意必选项目后才能登录。','မဖြစ်မနေ အချက်များကို သဘောတူမှ ဝင်နိုင်ပါတယ်။'),
    foot:NM('로그인하면 이용약관과 개인정보 처리방침에 동의하게 돼요.','By logging in you agree to the Terms of Service and Privacy Policy.','ログインすると利用規約と個人情報処理方針に同意したことになります。','登录即表示你同意服务条款与隐私政策。','လော့ဂ်အင်ဝင်ခြင်းဖြင့် စည်းကမ်းနဲ့ ကိုယ်ရေးမူဝါဒကို သဘောတူပါတယ်။'),
    terms:NM('이용약관','Terms of Service','利用規約','服务条款','ဝန်ဆောင်မှု စည်းကမ်း'),policy:NM('개인정보 처리방침','Privacy Policy','個人情報処理方針','隐私政策','ကိုယ်ရေး မူဝါဒ'),
    demo:NM('체험판: 아직 계정 서버가 연결되지 않아, 로그인 정보와 운세 기록은 이 기기에만 저장돼요. 실제 메일이나 외부 로그인 창은 열리지 않아요.','Preview: no account server is connected yet, so your login and readings stay on this device only. No real email is sent and no provider window opens.','体験版：まだアカウントサーバーに接続していないため、ログイン情報と占いの記録はこの端末にのみ保存されます。実際のメールや外部ログイン画面は開きません。','体验版：尚未连接账号服务器，登录信息和占卜记录只保存在本设备上，不会真的发送邮件或打开第三方登录窗口。','စမ်းသပ်ဗားရှင်း: အကောင့်ဆာဗာ မချိတ်ရသေးလို့ ဒီစက်ထဲမှာပဲ သိမ်းပါတယ်။'),
    demoCode:c=>NM(`체험판 인증번호: ${c}`,`Preview code: ${c}`,`体験版の認証コード：${c}`,`体验版验证码：${c}`,`စမ်းသပ်ကုဒ်: ${c}`),
    profT:NM('기본 정보를 알려 주세요','Tell us a little about you','基本情報を教えてください','请填写基本信息','အခြေခံ အချက်အလက် ပြောပြပါ'),
    profS:NM('운세를 볼 때마다 다시 입력하지 않도록 저장해 둘게요. 언제든 내 정보에서 바꾸거나 지울 수 있어요.','Saved so you don’t have to type it for every reading. Change or delete it any time in My info.','占うたびに入力しなくて済むよう保存します。マイ情報でいつでも変更・削除できます。','保存后每次占卜无需重复填写，可随时在“我的信息”中修改或删除。','ဗေဒင်ကြည့်တိုင်း မထည့်ရအောင် သိမ်းထားမယ်။'),
    nick:NM('닉네임','Nickname','ニックネーム','昵称','အမည်ပြောင်'),nickPh:NM('운세에서 불릴 이름','Name used in your readings','占いで呼ばれる名前','占卜中对你的称呼','ဗေဒင်တွင် ခေါ်မည့်နာမည်'),
    save:NM('저장하고 시작하기','Save and start','保存してはじめる','保存并开始','သိမ်းပြီး စမယ်'),later:NM('나중에 입력할게요','I’ll do this later','あとで入力する','稍后再填','နောက်မှ ထည့်မယ်'),
    noFortuneConsent:NM('운세 정보 저장에 동의하지 않아, 정보는 이 기기에만 남고 계정에는 저장하지 않아요.','You didn’t agree to save fortune details, so they stay on this device and are not saved to your account.','占い情報の保存に同意していないため、情報はこの端末にのみ残りアカウントには保存しません。','你未同意保存占卜信息，信息仅留在本设备，不会存入账号。','ဒီစက်ထဲမှာပဲ ကျန်ပါမယ်။'),
    welcome:n=>NM(`${n||'Fortunaut'}님, 환영해요!`,`Welcome, ${n||'traveller'}!`,`${n||'ゲスト'}さん、ようこそ！`,`${n||'你'}，欢迎！`,`${n||''} ကြိုဆိုပါတယ်!`),
    bye:NM('로그아웃했어요. 이 기기의 운세 기록은 그대로 남아 있어요.','Logged out. Readings on this device are kept.','ログアウトしました。この端末の占い記録はそのまま残ります。','已退出。本设备上的占卜记录仍保留。','ထွက်ပြီးပါပြီ။'),
    logoutQ:NM('로그아웃할까요?','Log out?','ログアウトしますか？','要退出登录吗？','ထွက်မလား?'),wipe:NM('이 기기에 저장된 운세 기록과 생년월일도 함께 지우기','Also delete readings and birth details saved on this device','この端末に保存された占い記録と生年月日も削除する','同时删除本设备保存的占卜记录与生日信息','ဒီစက်ထဲက မှတ်တမ်းတွေကိုလည်း ဖျက်မယ်'),
    cancel:NM('취소','Cancel','キャンセル','取消','မလုပ်တော့'),delAcc:NM('계정 삭제(탈퇴)','Delete account','アカウント削除（退会）','注销账号','အကောင့် ဖျက်မယ်'),
    delQ:NM('계정을 삭제하면 계정에 저장된 정보와 동의 기록이 지체 없이 파기돼요. 계속할까요?','Deleting your account destroys the information and consent records stored with it without delay. Continue?','アカウントを削除すると、保存された情報と同意記録は遅滞なく破棄されます。続けますか？','注销后，账号中的信息与同意记录将立即销毁。是否继续？','အကောင့်ဖျက်ရင် အချက်အလက်တွေ ချက်ချင်း ပျက်ပါမယ်။'),
    deleted:NM('계정을 삭제했어요.','Your account has been deleted.','アカウントを削除しました。','账号已注销。','အကောင့် ဖျက်ပြီးပါပြီ။'),
    acct:NM('계정','Account','アカウント','账号','အကောင့်'),consents:NM('동의 내역','Consents','同意内容','同意记录','သဘောတူမှုများ'),since:NM('가입일','Joined','登録日','注册日期','စတင်ရက်'),
    setAcct:NM('계정','Account','アカウント','账号','အကောင့်'),setView:NM('화면','Display','表示','显示','မျက်နှာပြင်'),fontSize:NM('글자 크기','Text size','文字サイズ','文字大小','စာလုံးအရွယ်'),fs:[NM('보통','Normal','標準','标准','ပုံမှန်'),NM('크게','Large','大','大','ကြီး'),NM('아주 크게','Extra large','特大','特大','အရမ်းကြီး')],
    skipck:NM('운세 볼 때 내 정보 확인 건너뛰기','Skip the details check before a fortune','占う前の情報確認を省く','看运势前不再确认信息','ဗေဒင်မကြည့်ခင် အချက်အလက် မစစ်တော့ဘူး'),
    motion:NM('움직임 줄이기','Reduce motion','動きを減らす','减少动态效果','လှုပ်ရှားမှု လျှော့မယ်'),setNews:NM('소식 받기','News','お知らせ','消息通知','သတင်း'),mktOn:d=>NM(`광고성 정보 수신 동의 · ${d}`,`Marketing emails on · since ${d}`,`広告メール受信中 · ${d}から`,`已同意接收营销邮件 · ${d}`,`ကြော်ငြာ လက်ခံ · ${d}`),
    mktOff:NM('광고성 정보 수신 안 함','Marketing emails off','広告メールは受け取らない','不接收营销邮件','ကြော်ငြာ မလက်ခံ'),mktNeedLogin:NM('로그인하면 소식 받기를 설정할 수 있어요.','Log in to choose whether to receive news.','ログインするとお知らせを設定できます。','登录后可设置是否接收消息。','လော့ဂ်အင်ဝင်မှ သတ်မှတ်နိုင်ပါတယ်။'),mktRe:d=>NM(`다음 수신 의사 확인: ${d}`,`Next reconfirmation: ${d}`,`次回の受信意思確認：${d}`,`下次确认日期：${d}`,`နောက်တစ်ကြိမ် အတည်ပြု: ${d}`),
    mktDone:NM('설정을 바꿨어요. 처리 결과: 즉시 반영','Updated: applied immediately','変更しました（即時反映）','已更新，立即生效','ပြောင်းပြီးပါပြီ'),
    setMyData:NM('내 데이터','My data','マイデータ','我的数据','ကိုယ့်ဒေတာ'),exp:NM('내 기록 내려받기(JSON)','Download my data (JSON)','データをダウンロード（JSON）','下载我的数据（JSON）','ဒေတာ ဒေါင်းလုဒ်'),expDone:NM('내 기록 파일을 내려받았어요.','Your data file was downloaded.','データをダウンロードしました。','已下载数据文件。','ဒေါင်းလုဒ် ပြီးပါပြီ။'),
    setAbout:NM('정보','About','情報','关于','အကြောင်း'),oss:NM('오픈소스 라이선스','Open-source licences','オープンソースライセンス','开源许可','Open-source လိုင်စင်'),contact:NM('문의하기','Contact us','お問い合わせ','联系我们','ဆက်သွယ်ရန်'),ver:NM('버전','Version','バージョン','版本','ဗားရှင်း'),
    setApp:NM('앱','App','アプリ','应用','အက်ပ်'),install:NM('홈 화면에 추가하기','Add to home screen','ホーム画面に追加','添加到主屏幕','ပင်မ မျက်နှာပြင်သို့ ထည့်မယ်'),
    iosHow:NM('Safari의 공유 버튼 → ‘홈 화면에 추가’를 누르면 앱처럼 쓸 수 있어요.','In Safari, tap Share → “Add to Home Screen” to use it like an app.','Safariの共有ボタン→「ホーム画面に追加」でアプリのように使えます。','在 Safari 点击分享 →“添加到主屏幕”，即可像应用一样使用。','Safari ၏ Share → “Add to Home Screen” ကို နှိပ်ပါ။'),
    installed:NM('홈 화면 앱으로 쓰고 있어요.','You’re using the home-screen app.','ホーム画面アプリとして使っています。','正在以主屏幕应用方式使用。','ပင်မ မျက်နှာပြင် အက်ပ်အဖြစ် သုံးနေပါတယ်။'),
    noInstall:NM('이 브라우저에서는 메뉴의 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 눌러 주세요.','In this browser, use the menu’s “Add to Home screen” or “Install app”.','このブラウザではメニューの「ホーム画面に追加」または「アプリをインストール」を使ってください。','请在此浏览器菜单中选择“添加到主屏幕”或“安装应用”。','ဘရောက်ဇာ မီနူးမှ ထည့်ပါ။'),
    legalLang:NM('','','この文書は韓国語版が正本で、以下は英語版です。日本語版は準備中です。','本文件以韩文版为准，以下为英文版，中文版正在准备中。','ဤစာတမ်းကို ကိုရီးယား ဗားရှင်းက အဓိကဖြစ်ပြီး အောက်တွင် အင်္ဂလိပ်ဗားရှင်း ဖြစ်ပါတယ်။')};
  const t=o=>T(o);
  /* labels for the extra languages (i18n-extra.js) */
  if(typeof XUI!=='undefined')Object.entries(XUI).forEach(([lg,m])=>Object.entries(m).forEach(([k,v])=>{if(AT[k]&&typeof AT[k]==='object'&&!Array.isArray(AT[k]))AT[k][lg]=v}));
  const PROV=[['google','Google','#fff','#1f1f1f','<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>'],
    ['apple','Apple','#000','#fff','<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9s-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6s1.8-.8 3.3-.8 2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5a10 10 0 0 0 1.4-2.9 4.4 4.4 0 0 1-2.6-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>'],
    ['kakao','Kakao','#FEE500','#191919','<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#191919" d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.2 4.7 6.6l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3z"/></svg>'],
    ['line','LINE','#06C755','#fff','<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s6-3.5 8.2-6.1A7 7 0 0 0 22 11c0-4.4-4.5-8-10-8z"/></svg>'],
    ['facebook','Facebook','#1877F2','#fff','<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M13.5 22v-8h2.7l.4-3.2h-3.1v-2c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5V14h2.7v8z"/></svg>']];
  const provOrder=()=>({ko:['kakao','google','apple'],ja:['line','google','apple'],zh:['google','apple','line'],my:['facebook','google','apple'],en:['google','apple','facebook']}[LANG]||['google','apple','facebook']);
  /* --- the legal documents (Korean text governs; English provided; other languages show English with a note) --- */
  const POL_KO=`<p class="lg-meta">시행일: ${LEGAL.ver} · 운영자: ${LEGAL.operator}</p>
<p>${LEGAL.org}(이하 “서비스”)는 「개인정보 보호법」 등 관련 법령을 지키며, 이용자의 개인정보를 아래와 같이 처리합니다. 이 방침은 개인정보보호위원회 「개인정보 처리방침 작성지침」의 필수 기재사항을 따릅니다.</p>
<h3>1. 처리 목적</h3><ul><li>회원 가입·로그인과 본인 식별, 부정 이용 방지</li><li>운세 계산과 결과·여권 도장 저장, 여러 기기에서 이어 보기</li><li>문의 응대와 공지 전달</li><li>서비스 개선을 위한 익명 이용 통계</li><li>(선택 동의 시) 이벤트·새 운세 소식 안내</li></ul>
<h3>2. 처리하는 개인정보 항목</h3><table class="lg-t"><tr><th>구분</th><th>항목</th><th>근거</th></tr>
<tr><td>회원 정보(필수)</td><td>로그인 수단의 고유 식별자, 이메일 주소, 닉네임, 가입일, 동의 기록</td><td>동의, 계약 이행</td></tr>
<tr><td>운세 정보(선택)</td><td>이름 또는 닉네임, 생년월일(양력·음력), 출생 시각, 출생지(도시·위도·경도), 성별, 운세 결과</td><td>별도 동의</td></tr>
<tr><td>자동 수집</td><td>접속 IP, 브라우저·기기 정보, 접속 일시, 익명 이용 이벤트(버튼 클릭 등)</td><td>정당한 이익·계약 이행</td></tr></table>
<p>회원 정보는 회원 서비스 이행에 필요한 정보로 「개인정보 보호법」 제15조 제1항 제4호(계약 이행)에 따라 처리하고, 운세 정보 저장과 광고성 정보 수신은 별도의 선택 동의로만 처리합니다. 출생지는 이용자가 직접 입력한 도시·좌표이며, 휴대전화 등 기기의 위치정보는 수집하지 않습니다.</p><p>생년월일·출생 시각·성별은 법령상 민감정보가 아니며, 서비스는 사상·신념, 건강, 성생활 등 민감정보와 주민등록번호를 수집하지 않습니다. 결제 기능이 없어 결제 정보도 받지 않습니다.</p>
<h3>3. 보유·이용 기간과 파기</h3><ul><li>회원 정보·운세 정보: 회원 탈퇴 또는 동의 철회 시 지체 없이 파기</li><li>접속 기록: 「통신비밀보호법」에 따라 3개월</li><li>전자적 파일은 복구할 수 없는 방법으로 삭제하고, 출력물은 분쇄합니다.</li></ul>
<h3>4. 제3자 제공과 추가 이용</h3><p>이용자의 동의나 법령에 근거가 있는 경우를 빼고 개인정보를 제3자에게 제공하지 않습니다. 당초 목적과 합리적으로 관련된 범위에서 추가로 이용·제공할 때는 관련성, 예측 가능성, 이용자 이익 침해 여부, 가명처리 등 안전조치 여부를 고려합니다(같은 법 시행령 제14조의2). 서비스는 가명정보를 처리하지 않으며, 맞춤형 광고를 위한 행태정보 수집이나 광고 식별자 이용을 하지 않습니다.</p>
<h3>5. 처리 위탁과 국외 이전</h3><table class="lg-t"><tr><th>받는 자(국가)</th><th>업무</th><th>이전 항목·시기·방법</th></tr>
<tr><td>Vercel Inc.(미국)</td><td>웹사이트 호스팅, 익명 방문 통계(쿠키 미사용)</td><td>접속 IP·기기 정보·이용 이벤트 / 접속할 때마다 / 네트워크 전송</td></tr>
<tr><td>Google LLC(미국)</td><td>웹 글꼴 제공(Google Fonts)</td><td>접속 IP·브라우저 정보 / 페이지 열 때 / 네트워크 전송</td></tr>
<tr><td>jsDelivr·unpkg CDN(국외)</td><td>음력 계산 라이브러리 전송</td><td>접속 IP / 페이지 열 때 / 네트워크 전송</td></tr>
<tr><td>계정 데이터베이스(도입 예정, 서울 리전 우선 검토)</td><td>회원·운세 정보 보관</td><td>도입 시 이 표에 업체·국가를 추가하고 공지</td></tr></table>
<p>위 이전은 서비스 제공(계약 이행)에 필요한 보관·처리로, 「개인정보 보호법」 제28조의8 제1항에 따라 이 방침에 공개합니다. 이전을 원하지 않으면 서비스 이용을 중단할 수 있으나, 이 경우 서비스를 이용할 수 없습니다. 이용자가 고른 외부 로그인(Google·Apple·Kakao·LINE·Facebook)은 해당 회사가 자체 방침에 따라 로그인 정보를 처리합니다.</p>
<h3>5-1. 광고성 정보 전송</h3><p>이벤트·새 운세 소식은 사전 동의한 이용자에게만 이메일로 보냅니다. 밤 9시~아침 8시에는 별도 동의 없이 보내지 않고, 메일마다 (광고) 표시와 수신 거부 방법을 넣으며, 동의일로부터 2년마다 수신 의사를 확인합니다. 설정에서 언제든 동의를 철회할 수 있고, 처리 결과는 14일 안에 알립니다(「정보통신망법」 제50조).</p>
<h3>6. 만 14세 미만 아동</h3><p>서비스는 만 14세 미만 아동의 가입을 받지 않습니다. 거주국 법이 더 높은 나이를 정하면(예: 유럽연합 일부 국가 16세, 인도 18세) 그 나이 미만은 가입할 수 없습니다. 이를 알게 되면 지체 없이 정보를 파기합니다.</p>
<h3>7. 이용자의 권리와 행사 방법</h3><p>이용자는 언제든 개인정보 열람·정정·삭제·처리정지, 동의 철회, 전송 요구를 할 수 있습니다. 앱의 ‘내 정보’에서 직접 바꾸거나 지울 수 있고, 계정 삭제(탈퇴) 메뉴로 즉시 탈퇴할 수 있습니다. ${LEGAL.email}로 요청하면 10일 안에 조치합니다. 대리인을 통해서도 요청할 수 있습니다. 운세 결과는 법적 효력이 있는 자동화된 결정이 아니므로 자동화된 결정에 대한 거부·설명 요구의 대상이 아닙니다.</p>
<h3>8. 자동 수집 장치(로컬 저장소)</h3><p>서비스는 광고·추적 쿠키를 쓰지 않습니다. 운세 기록·언어 설정·생년월일 등은 이용자 기기의 브라우저 저장소(localStorage)에 저장되며, 브라우저 설정의 ‘사이트 데이터 삭제’ 또는 설정 메뉴의 ‘초기화’로 지울 수 있습니다.</p>
<h3>9. 안전성 확보 조치</h3><ul><li>전 구간 암호화 통신(HTTPS)</li><li>비밀번호를 받지 않는 로그인(외부 로그인·이메일 인증번호)</li><li>최소한의 정보만 수집, 접근 권한 최소화</li><li>이용자 입력 정보를 인공지능 학습에 쓰지 않음</li></ul>
<h3>10. 개인정보 보호책임자와 고충 처리</h3><p>개인정보 보호책임자: ${LEGAL.cpo} · 연락처: ${LEGAL.email}</p>
<h3>11. 권익 침해 구제</h3><ul><li>개인정보분쟁조정위원회 1833-6972 (kopico.go.kr)</li><li>개인정보침해신고센터 118 (privacy.kisa.or.kr)</li><li>대검찰청 1301 · 경찰청 182</li></ul>
<h3>12. 해외 이용자</h3><p>유럽연합·영국(GDPR), 일본(개인정보보호법), 중국(개인정보보호법), 태국(PDPA), 필리핀(Data Privacy Act), 베트남(개인정보보호법), 인도(DPDP Act) 등 거주국 법이 정한 권리(열람·정정·삭제·이동·이의 제기 등)도 보장하며, ${LEGAL.email}로 요청할 수 있습니다. 거주국 감독기관에 민원을 낼 수도 있습니다.</p><ul><li><b>EU·영국</b>: 처리 근거는 계약 이행(제6조 제1항 b), 동의(a), 정당한 이익(f)입니다. EU에 사업장이 없으며, 필요해지면 EU 대리인을 지정해 알립니다.</li><li><b>일본</b>: 정보가 보관되는 나라(미국 등)와 그 나라의 개인정보 보호 제도, 서비스가 취한 안전관리 조치를 이 방침에 공개합니다. 미국에는 연방 차원의 포괄적 개인정보보호법이 없습니다.</li><li><b>중국·베트남</b>: 국외 이전에 관한 별도 동의·영향평가 등 현지 요건은 해당 국가 이용자 대상 정식 출시 전에 갖춥니다.</li></ul>
<h3>13. 방침의 변경</h3><p>내용이 바뀌면 시행 7일 전(이용자 권리에 중요한 변경은 30일 전)부터 서비스 안에서 알립니다.</p><p class="lg-meta">변경 이력: ${LEGAL.ver} 제정</p>`;
  const POL_EN=`<p class="lg-meta">Effective: ${LEGAL.ver} · Operator: ${LEGAL.operator}</p>
<p>${LEGAL.org} (“the Service”) processes personal information as below, in line with Korea’s Personal Information Protection Act and other applicable laws. The Korean version governs.</p>
<h3>1. Purposes</h3><ul><li>Sign-up, login, identification and abuse prevention</li><li>Calculating fortunes and saving readings and passport stamps across devices</li><li>Answering enquiries and sending notices</li><li>Anonymous usage statistics to improve the Service</li><li>(If you opt in) news about events and new fortunes</li></ul>
<h3>2. Information we process</h3><table class="lg-t"><tr><th>Type</th><th>Items</th><th>Basis</th></tr><tr><td>Account (required)</td><td>Login provider ID, email, nickname, join date, consent records</td><td>Consent, contract</td></tr><tr><td>Fortune details (optional)</td><td>Name or nickname, birth date (solar/lunar), birth time, birthplace (city, latitude, longitude), gender, readings</td><td>Separate consent</td></tr><tr><td>Automatic</td><td>IP address, browser and device info, access time, anonymous usage events</td><td>Legitimate interest, contract</td></tr></table>
<p>Account data is processed to perform our contract with you; saving fortune details and receiving marketing are separate optional consents. Birthplace is a city or coordinates you type in; we never collect device location. We do not collect sensitive data (beliefs, health, sex life, etc.), national ID numbers or payment details.</p>
<h3>3. Retention and deletion</h3><ul><li>Account and fortune details: deleted without delay when you delete your account or withdraw consent</li><li>Access logs: 3 months under Korea’s Protection of Communications Secrets Act</li></ul>
<h3>4. Third parties</h3><p>We do not share personal information with third parties except with your consent or where the law requires. We do not process pseudonymised data, collect behavioural data for targeted ads or use advertising IDs.</p><h3>4-1. Marketing</h3><p>Sent by email only with prior consent; never 21:00–08:00 without separate consent; marked as advertising with an unsubscribe link; reconfirmed every two years.</p>
<h3>5. Processors and international transfers</h3><table class="lg-t"><tr><th>Recipient (country)</th><th>Task</th><th>Data · when · how</th></tr><tr><td>Vercel Inc. (USA)</td><td>Hosting, cookieless visit statistics</td><td>IP, device info, usage events · each visit · network</td></tr><tr><td>Google LLC (USA)</td><td>Web fonts</td><td>IP, browser info · page load · network</td></tr><tr><td>jsDelivr / unpkg CDN</td><td>Lunar-calendar library</td><td>IP · page load · network</td></tr><tr><td>Account database (planned; Seoul region preferred)</td><td>Storing account and fortune details</td><td>Will be added here and announced before use</td></tr></table>
<p>These transfers are needed to provide the Service and are disclosed under Article 28-8(1) of the PIPA. Login providers you choose (Google, Apple, Kakao, LINE, Facebook) process login data under their own policies.</p>
<h3>6. Children</h3><p>The Service is not for children under 14, or under the higher age set by your country’s law (e.g. 16 in some EU states, 18 in India). We delete such data without delay once we learn of it.</p>
<h3>7. Your rights</h3><p>You may access, correct, delete, restrict processing, withdraw consent and request portability at any time—directly in My info, by deleting your account, or by writing to ${LEGAL.email} (we act within 10 days). Readings are entertainment, not automated decisions with legal effect.</p>
<h3>8. Local storage</h3><p>No advertising or tracking cookies. Readings, language and birth details are kept in your browser’s localStorage; clear them via your browser’s site-data settings or Reset in Settings.</p>
<h3>9. Security</h3><ul><li>HTTPS everywhere</li><li>Passwordless login (providers or email codes)</li><li>Data minimisation and least-privilege access</li><li>Your inputs are not used to train AI models</li></ul>
<h3>10. Contact</h3><p>Privacy officer: ${LEGAL.cpo} · ${LEGAL.email}</p>
<h3>11. Users outside Korea</h3><p>We honour rights under the GDPR/UK GDPR, Japan’s APPI, China’s PIPL, Thailand’s PDPA, the Philippines’ Data Privacy Act, Vietnam’s PDP Law and India’s DPDP Act. You may also complain to your local supervisory authority.</p><ul><li><b>EU/UK</b>: legal bases are contract (Art. 6(1)(b)), consent (a) and legitimate interests (f). We have no EU establishment and will appoint an EU representative if required.</li><li><b>Japan</b>: we disclose the countries where data is stored (e.g. the USA), their privacy regimes and our safeguards. The USA has no comprehensive federal privacy law.</li><li><b>China, Vietnam</b>: local requirements such as separate consent or transfer impact assessments will be met before a formal launch there.</li></ul>
<h3>12. Changes</h3><p>We announce changes in the Service 7 days before they take effect (30 days for important changes to your rights).</p><p class="lg-meta">History: ${LEGAL.ver} first version</p>`;
  const TERMS_KO=`<p class="lg-meta">시행일: ${LEGAL.ver}</p><h3>1. 목적</h3><p>이 약관은 ${LEGAL.org}가 제공하는 세계 운세 서비스의 이용 조건을 정합니다.</p>
<h3>2. 서비스의 성격</h3><p>서비스의 모든 운세·점괘·궁합 결과는 각 나라의 전통을 소개하는 <b>오락·문화 콘텐츠</b>이며 과학적으로 검증된 예측이 아닙니다. 건강·법률·투자·결혼 등 중요한 결정은 결과에만 의존하지 말고 전문가와 상의해 주세요.</p>
<h3>3. 계정</h3><p>만 14세 이상(거주국 법이 더 높은 나이를 정하면 그 나이 이상)만 가입할 수 있습니다. 계정은 본인만 쓰며, 언제든 ‘계정 삭제’로 탈퇴할 수 있습니다.</p>
<h3>4. 금지 행위</h3><ul><li>타인의 정보로 가입하거나 타인의 생년월일을 동의 없이 입력해 공유하는 행위</li><li>서비스를 방해하거나 자동화된 방법으로 대량 접근하는 행위</li><li>결과를 이용해 타인을 비방·차별하는 행위</li></ul>
<h3>5. 서비스 변경·중단</h3><p>서비스 내용은 개선을 위해 바뀔 수 있으며, 중요한 변경은 미리 알립니다.</p>
<h3>6. 책임의 한계</h3><p>운세 결과에 따른 이용자의 판단과 행동에 대해 서비스는 고의 또는 중대한 과실이 없는 한 책임을 지지 않습니다.</p>
<h3>7. 준거법과 분쟁</h3><p>이 약관은 대한민국 법을 따르며, 분쟁은 민사소송법에 따른 관할 법원에서 해결합니다. 다만 거주국 소비자 보호 법령이 이용자에게 더 유리하면 그 법을 따릅니다.</p>
<h3>8. 문의</h3><p>${LEGAL.email}</p>`;
  const TERMS_EN=`<p class="lg-meta">Effective: ${LEGAL.ver}</p><h3>1. Purpose</h3><p>These terms govern use of ${LEGAL.org}, a world-fortune service.</p><h3>2. Nature of the Service</h3><p>All readings introduce cultural traditions as <b>entertainment</b>; they are not scientifically validated predictions. Do not rely on them alone for health, legal, financial or marriage decisions.</p><h3>3. Accounts</h3><p>You must be 14 or older (or the higher age set by your country’s law). You may delete your account at any time.</p><h3>4. Prohibited use</h3><ul><li>Signing up with someone else’s details or sharing another person’s birth data without consent</li><li>Disrupting the Service or bulk automated access</li><li>Using readings to defame or discriminate against others</li></ul><h3>5. Changes</h3><p>Features may change; important changes are announced in advance.</p><h3>6. Liability</h3><p>Absent intent or gross negligence, the Service is not liable for decisions you make based on readings.</p><h3>7. Law</h3><p>Korean law governs, without limiting consumer protections of your country of residence that are more favourable to you.</p><h3>8. Contact</h3><p>${LEGAL.email}</p>`;
  const CONSENT_KO=`<p class="lg-note">아래 정보는 회원 서비스(계약)를 이행하는 데 꼭 필요해 「개인정보 보호법」 제15조 제1항 제4호에 따라 동의 없이 처리하며, 그 내용을 안내드려요.</p><table class="lg-t"><tr><th>목적</th><td>회원 식별·로그인, 운세 결과 저장과 기기 간 이어 보기, 문의 응대</td></tr><tr><th>항목</th><td>로그인 수단의 고유 식별자, 이메일, 닉네임, 동의 기록</td></tr><tr><th>보유 기간</th><td>회원 탈퇴 시까지(탈퇴 시 지체 없이 파기)</td></tr><tr><th>처리 근거</th><td>계약 이행(제15조 제1항 제4호)</td></tr><tr><th>원하지 않을 때</th><td>로그인하지 않고도 운세는 모두 볼 수 있어요. 가입 후에는 언제든 탈퇴하면 지체 없이 파기돼요.</td></tr></table>`;
  const CONSENT_EN=`<p class="lg-note">This information is needed to provide the member service (our contract with you), so it is processed without consent under Article 15(1)(4) of Korea’s PIPA; we tell you about it here.</p><table class="lg-t"><tr><th>Purpose</th><td>Identification and login, saving readings across devices, answering enquiries</td></tr><tr><th>Items</th><td>Login provider ID, email, nickname, consent records</td></tr><tr><th>Retention</th><td>Until you delete your account (then deleted without delay)</td></tr><tr><th>Legal basis</th><td>Performance of contract (PIPA Art. 15(1)(4); GDPR Art. 6(1)(b))</td></tr><tr><th>If you don’t want this</th><td>All fortunes work without an account; after joining you can delete your account at any time.</td></tr></table>`;
  const FCONSENT_KO=`<table class="lg-t"><tr><th>목적</th><td>운세 계산에 쓰는 정보를 계정에 저장해 다시 입력하지 않게 함</td></tr><tr><th>항목</th><td>이름 또는 닉네임, 생년월일(양력·음력), 출생 시각, 출생지(도시·위도·경도), 성별</td></tr><tr><th>보유 기간</th><td>동의 철회 또는 탈퇴 시까지</td></tr><tr><th>거부 권리</th><td>거부해도 로그인과 운세 이용에 지장이 없으며, 정보는 이 기기에만 남아요.</td></tr></table>`;
  const FCONSENT_EN=`<table class="lg-t"><tr><th>Purpose</th><td>Keep the details used for fortunes in your account so you don’t retype them</td></tr><tr><th>Items</th><td>Name or nickname, birth date (solar/lunar), birth time, birthplace (city, latitude, longitude), gender</td></tr><tr><th>Retention</th><td>Until you withdraw consent or delete your account</td></tr><tr><th>Your right to refuse</th><td>Refusing does not affect login or the fortunes; details then stay on this device only.</td></tr></table>`;
  const MCONSENT_KO=`<table class="lg-t"><tr><th>목적</th><td>이벤트·새 운세 소식 등 광고성 정보 이메일 발송</td></tr><tr><th>항목</th><td>이메일 주소, 동의 일시</td></tr><tr><th>보유 기간</th><td>동의 철회 또는 탈퇴 시까지</td></tr><tr><th>거부 권리</th><td>거부해도 서비스 이용에 불이익이 없어요. 설정에서 언제든 끌 수 있어요.</td></tr><tr><th>지키는 원칙</th><td>밤 9시~아침 8시에는 보내지 않아요(별도 동의 없이). 메일마다 (광고) 표시와 수신 거부 방법을 넣고, 동의일로부터 2년마다 수신 의사를 다시 확인해요(「정보통신망법」 제50조).</td></tr></table>`;
  const MCONSENT_EN=`<table class="lg-t"><tr><th>Purpose</th><td>Emailing news about events and new fortunes (marketing)</td></tr><tr><th>Items</th><td>Email address, time of consent</td></tr><tr><th>Retention</th><td>Until you withdraw or delete your account</td></tr><tr><th>Your right to refuse</th><td>Refusing has no effect on the Service; switch it off any time in Settings.</td></tr><tr><th>Our rules</th><td>No sending between 21:00 and 08:00 without separate consent; every email is marked as advertising with an unsubscribe link; we reconfirm your consent every two years (Korea’s Network Act, Art. 50).</td></tr></table>`;
  const OSS_HTML=`<article class="lg"><h3>lunar-javascript</h3><p>Copyright (c) 6tail · MIT License. 음력·절기·황력 계산 / lunar calendar, solar terms and almanac.</p><p class="lg-meta">Permission is hereby granted, free of charge, to any person obtaining a copy of this software… THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND. (github.com/6tail/lunar-javascript)</p><h3>Noto Sans / Noto Serif</h3><p>Google · SIL Open Font License 1.1 (Google Fonts)</p><h3>Natural Earth</h3><p>지도 데이터 / map data · public domain (naturalearthdata.com)</p><h3>천문 계산 / Astronomy</h3><p>Jean Meeus, <i>Astronomical Algorithms</i>(약식 공식) / short series.</p></article>`;
  const legalHTML=(ko,en)=>LANG==='ko'?ko:(t(AT.legalLang)?`<p class="lg-note">${t(AT.legalLang)}</p>`:'')+en;
  /* --- screens --- */
  const authBox=$('#auth'),authBody=$('#auth-body'),authT=$('#auth-t');
  let ST={step:'login',cons:{age:false,terms:false,priv:false,fortune:false,mkt:false},email:'',code:''};
  const show=(title,html)=>{authT.textContent=title;authBody.innerHTML=html;authBox.hidden=false;authBody.scrollTop=0};
  const close=()=>{authBox.hidden=true;if(typeof sv!=='undefined'&&!sv.hidden)renderSet()};
  const reqOK=()=>ST.cons.age&&ST.cons.terms&&ST.cons.priv;
  function consentHTML(){const c=ST.cons,row=(k,lab,req,doc)=>`<label class="au-c"><input type="checkbox" data-cons="${k}"${c[k]?' checked':''}><span><em class="${req?'rq':'op'}">[${t(req?AT.req:AT.opt)}]</em> ${esc(t(lab))}</span>${doc?`<button type="button" class="au-v" data-doc="${doc}">${t(AT.view)}</button>`:''}</label>`;
    const all=Object.values(c).every(Boolean);
    return `<div class="au-cons"><label class="au-c all"><input type="checkbox" data-cons="all"${all?' checked':''}><span><b>${t(AT.agreeAll)}</b></span></label>
      ${row('age',AT.c_age,1)}${row('terms',AT.c_terms,1,'terms')}${row('priv',AT.c_priv,1,'consent')}${row('fortune',AT.c_fortune,0,'fconsent')}${row('mkt',AT.c_mkt,0,'mconsent')}</div>`}
  function loginScreen(){ST.step='login';const ps=provOrder().map(id=>PROV.find(p=>p[0]===id));
    show(t(AT.login),`<div class="au-hero"><img src="logo-mark.webp" alt="" width="56" height="56" onerror="this.remove()"><h2>${t(AT.title)}</h2><p>${t(AT.sub)}</p></div>
      ${consentHTML()}<p class="au-err" id="au-req"${reqOK()?' hidden':''}>${t(AT.needReq)}</p>
      <div class="au-btns">${ps.map(p=>`<button type="button" class="au-p" data-prov="${p[0]}" style="background:${p[2]};color:${p[3]}"${reqOK()?'':' disabled'}>${p[4]}<span>${esc(t(AT.cont(p[1])))}</span></button>`).join('')}
        <div class="au-or"><span>${t(AT.or)}</span></div>
        <div class="au-mail"><input type="email" id="au-email" placeholder="${esc(t(AT.emailPh))}" autocomplete="email" value="${esc(ST.email)}"><button type="button" class="au-p ghost" id="au-send"${reqOK()?'':' disabled'}>${t(AT.sendCode)}</button></div>
        <p class="au-err" id="au-eerr" hidden>${t(AT.badEmail)}</p>
        <div class="au-code" id="au-codebox"${ST.code?'':' hidden'}><p class="au-demo">${ST.code?esc(t(AT.demoCode(ST.code))):''}</p><input type="text" inputmode="numeric" maxlength="6" id="au-code" placeholder="${esc(t(AT.codePh))}" autocomplete="one-time-code"><button type="button" class="au-p dark" id="au-verify">${t(AT.verify)}</button><p class="au-err" id="au-cerr" hidden>${t(AT.badCode)}</p></div>
      </div>
      <button type="button" class="au-guest" id="au-guest">${t(AT.guest)}</button>
      ${AUTH_CFG.mode==='demo'?`<p class="au-demo">${t(AT.demo)}</p>`:''}
      <footer class="au-foot"><p>${t(AT.foot)}</p><p><button type="button" data-doc="terms">${t(AT.terms)}</button> · <button type="button" data-doc="policy"><b>${t(AT.policy)}</b></button></p><p class="au-copy">© ${LEGAL.org}</p></footer>`)}
  function docScreen(k){if(!String(ST.step).startsWith('doc'))ST.back=ST.step;const back=ST.back;ST.step='doc:'+k;const ttl={terms:AT.terms,policy:AT.policy,consent:AT.c_priv,fconsent:AT.c_fortune,mconsent:AT.c_mkt,oss:AT.oss}[k];
    const body=k==='terms'?legalHTML(TERMS_KO,TERMS_EN):k==='policy'?legalHTML(POL_KO,POL_EN):k==='consent'?legalHTML(CONSENT_KO,CONSENT_EN):k==='mconsent'?legalHTML(MCONSENT_KO,MCONSENT_EN):k==='oss'?OSS_HTML:legalHTML(FCONSENT_KO,FCONSENT_EN);
    show(t(ttl),`<article class="lg">${body}</article><button type="button" class="cta" data-back="${back}">${t(NM('돌아가기','Back','戻る','返回','နောက်သို့'))}</button>`)}
  function profileScreen(){ST.step='profile';const b=BIRTH||{},so=b.y?birthSolar(b):null,g=birthGeo(b),pl=b.place||defaultPlace();
    show(t(AT.myinfo),`<div class="au-hero sm"><h2>${t(AT.profT)}</h2><p>${t(AT.profS)}</p></div>
      ${ACC&&!ACC.cons.fortune?`<p class="au-demo">${t(AT.noFortuneConsent)}</p>`:''}
      <div class="kform au-prof"><label class="klab" for="au-nick">${t(AT.nick)}</label><input id="au-nick" type="text" maxlength="20" placeholder="${esc(t(AT.nickPh))}" value="${esc(b.name||ACC&&ACC.nick||'')}">
      <label class="klab" for="au-date">${L.kf.fDate}</label><input id="au-date" type="text" inputmode="numeric" maxlength="10" placeholder="0000.00.00" value="${so?`${so.y}.${pad(so.m)}.${pad(so.d)}`:''}"><p class="kerr" id="au-derr" hidden>${L.errDate}</p>
      <div class="krow"><label class="klab" for="au-time">${L.kf.fTime}</label><label class="kopt"><input type="checkbox" id="au-notime"${b.y&&!b.time?' checked':''}><span>${L.noTime}</span></label></div>
      <input id="au-time" type="text" inputmode="numeric" maxlength="5" placeholder="${esc(L.fTimePh)}" value="${esc(b.time||'')}"${b.y&&!b.time?' disabled':''}><p class="kerr" id="au-terr" hidden>${L.errTime}</p>
      <label class="klab" for="au-place">${L.fPlace}</label><select id="au-place" class="kselect">${placeOptions(pl)}</select>
      <div class="geo-row"><span class="klab">${L.geoT}</span><div class="geo-in"><input id="au-lat" type="text" inputmode="decimal" maxlength="9" placeholder="${esc(L.geoLat)}" value="${g?g.lat:''}"><input id="au-lon" type="text" inputmode="decimal" maxlength="10" placeholder="${esc(L.geoLon)}" value="${g?g.lon:''}"></div></div>
      <span class="klab">${L.fGender||''}</span><div class="genders au-g"><button type="button" class="gbtn" data-ag="m" aria-pressed="${b.gender==='m'}">${L.male||'M'}</button><button type="button" class="gbtn" data-ag="f" aria-pressed="${b.gender==='f'}">${L.female||'F'}</button></div>
      <button type="button" class="cta" id="au-save">${t(AT.save)}</button><button type="button" class="au-guest" id="au-later">${t(AT.later)}</button>
      ${ACC?`<div class="au-acc"><p class="sec-t">${t(AT.acct)}</p><p>${esc(ACC.prov)} · ${esc(ACC.email||ACC.nick||'')} · ${t(AT.since)} ${esc(ACC.since)}</p><p class="sec-t">${t(AT.consents)}</p><ul>${Object.entries(ACC.cons).map(([k,v])=>`<li>${esc(t({age:AT.c_age,terms:AT.c_terms,priv:AT.c_priv,fortune:AT.c_fortune,mkt:AT.c_mkt}[k]))}: ${v?'✓':'—'}</li>`).join('')}</ul><p class="r-note">${esc(ACC.consAt)} · v${esc(ACC.consVer)}</p><button type="button" class="au-del" id="au-del">${t(AT.delAcc)}</button></div>`:''}</div>`);
    const pl2=$('#au-place');pl2.addEventListener('change',e=>{const gg=placeGeo(e.target.value);$('#au-lat').value=gg?gg.lat:'';$('#au-lon').value=gg?gg.lon:''});
    $('#au-notime').addEventListener('change',e=>{$('#au-time').disabled=e.target.checked;if(e.target.checked)$('#au-time').value=''})}
  function signIn(prov,email){/* demo: create a device-local account. Live: call the provider SDK here and store only the returned session. */
    const d=new Date(),nick=email?email.split('@')[0]:'';saveAcc({prov,email:email||'',nick,since:`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,cons:{...ST.cons},consAt:d.toISOString(),mktAt:ST.cons.mkt?d.toISOString():null,consVer:LEGAL.ver,mode:AUTH_CFG.mode});
    ev('login',{prov,mode:AUTH_CFG.mode});ST.code='';profileScreen()}
  function signOut(wipe){saveAcc(null);if(wipe){try{['fn-results','fn-birth','fated-stamps','fated-kr','fated-yut','fn-draw','fn-unlocked-KOR'].forEach(k=>localStorage.removeItem(k))}catch(e){}}ev('logout',{wipe:!!wipe});toast(t(AT.bye));if(wipe)setTimeout(()=>location.reload(),600)}
  function openAuth(){ST.cons={age:false,terms:false,priv:false,fortune:false,mkt:false};ST.code='';ST.email='';ACC?profileScreen():loginScreen()}
  function confirmLogout(){show(t(AT.logout),`<div class="au-hero sm"><h2>${t(AT.logoutQ)}</h2></div><label class="au-c"><input type="checkbox" id="au-wipe"><span>${t(AT.wipe)}</span></label><button type="button" class="cta" id="au-out">${t(AT.logout)}</button><button type="button" class="au-guest" data-close>${t(AT.cancel)}</button>`)}
  authBox.addEventListener('click',e=>{const x=e.target;
    if(x.closest('#auth-back')||x.closest('[data-close]')){if(ST.step.startsWith('doc:')){const prev=ST.back;if(x.closest('[data-close]')||prev==='set'){close();return}ACC&&prev==='profile'?profileScreen():loginScreen()}else close();return}
    const doc=x.closest('[data-doc]');if(doc){e.preventDefault();docScreen(doc.dataset.doc);return}
    const bk=x.closest('[data-back]');if(bk){if(bk.dataset.back==='set'){close();return}ACC&&bk.dataset.back==='profile'?profileScreen():loginScreen();return}
    const p=x.closest('[data-prov]');if(p&&!p.disabled){signIn(p.dataset.prov);return}
    if(x.closest('#au-send')){const v=$('#au-email').value.trim();ST.email=v;if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){$('#au-eerr').hidden=false;return}$('#au-eerr').hidden=true;ST.code=String(crypto.getRandomValues(new Uint32Array(1))[0]%900000+100000);loginScreen();setTimeout(()=>$('#au-code')&&$('#au-code').focus(),50);return}
    if(x.closest('#au-verify')){if($('#au-code').value.trim()===ST.code)signIn('email',ST.email);else $('#au-cerr').hidden=false;return}
    if(x.closest('#au-guest')){close();return}
    const g=x.closest('[data-ag]');if(g){authBody.querySelectorAll('[data-ag]').forEach(b=>b.setAttribute('aria-pressed',String(b===g)));return}
    if(x.closest('#au-later')){close();toast(t(AT.welcome((ACC&&ACC.nick)||'')));return}
    if(x.closest('#au-save')){const dm=$('#au-date').value.match(/^(\d{4})\.(\d{2})\.(\d{2})$/),tm=$('#au-time').value,nt=$('#au-notime').checked;
      const okD=dm&&+dm[1]>=1901&&+dm[1]<=2099&&new Date(Date.UTC(+dm[1],+dm[2]-1,+dm[3])).getUTCDate()===+dm[3],okT=nt||/^([01]\d|2[0-3]):[0-5]\d$/.test(tm);
      $('#au-derr').hidden=!!okD;$('#au-terr').hidden=okT;if(!okD||!okT)return;
      const la=$('#au-lat').value,lo=$('#au-lon').value,gs=authBody.querySelector('[data-ag][aria-pressed="true"]'),nick=$('#au-nick').value.trim();
      saveBirth({name:nick,y:+dm[1],m:+dm[2],d:+dm[3],lunar:false,leap:false,time:nt?null:tm,place:$('#au-place').value,...(geoOK(la,lo)?{lat:+la,lon:+lo,geoSrc:'manual'}:{lat:null,lon:null,geoSrc:null}),...(gs?{gender:gs.dataset.ag}:{})});
      if(ACC){ACC.nick=nick||ACC.nick;saveAcc(ACC)}ev('profile_saved',{acct:!!ACC});close();toast(t(AT.welcome(nick)));return}
    if(x.closest('#au-del')){askConfirm(t(AT.delQ),true).then(ok=>{if(!ok)return;saveAcc(null);ev('account_deleted');close();toast(t(AT.deleted))});return}
    if(x.closest('#au-out')){const w=$('#au-wipe').checked;close();signOut(w);return}});
  authBox.addEventListener('change',e=>{const c=e.target.closest('[data-cons]');if(!c)return;const k=c.dataset.cons;
    if(k==='all')Object.keys(ST.cons).forEach(q=>ST.cons[q]=c.checked);else ST.cons[k]=c.checked;
    const em=$('#au-email');if(em)ST.email=em.value;loginScreen()});
  /* --- settings: account, display, news, my data, about --- */
  const PKEY='fn-prefs';let PREF={fs:0,motion:false};try{PREF={...PREF,...JSON.parse(localStorage.getItem(PKEY)||'{}')}}catch(e){}
  /* ===== Share my fortunes: (c) each country's fortunes I've done, (r) each country's overall report.
     Tap an item to show Instagram / Facebook / KakaoTalk / LINE / Copy.
     Facebook and LINE have public share URLs; KakaoTalk needs a Kakao JS key (not set yet) and Instagram has no web share URL,
     so those two use the phone's share sheet when there is one, otherwise copy the text with a hint. */
  let SH_=null;const SH=new Proxy({},{get:(_,k)=>(SH_||(SH_={
    btnC:NM('나라 운세 공유하기','Share country fortunes','国別の占いをシェア','分享各国运势','နိုင်ငံ ဗေဒင် မျှဝေမယ်'),
    btnR:NM('종합리포트 공유하기','Share overall reports','総合レポートをシェア','分享综合报告','စုစုပေါင်း အစီရင်ခံစာ မျှဝေမယ်'),
    subC:NM('내가 본 운세를 나라별로 모았어요. 공유할 운세를 눌러 주세요.','Your fortunes, grouped by country. Tap one to share it.','これまでの占いを国別にまとめました。シェアしたい占いをタップしてください。','按国家整理了你看过的运势，点一下即可分享。','ကြည့်ခဲ့တဲ့ ဗေဒင်တွေကို နိုင်ငံအလိုက် စုထားပါတယ်။ မျှဝေချင်တာကို နှိပ်ပါ။'),
    subR:NM('나라마다 운세 3개를 모으면 종합 리포트가 열려요. 공유할 리포트를 눌러 주세요.','Each country’s report opens after 3 of its fortunes. Tap one to share it.','国ごとに占いを3つ集めると総合レポートが開きます。シェアしたいレポートをタップしてください。','每个国家集齐3种占卜即可开启综合报告，点一下即可分享。','နိုင်ငံတစ်ခုစီမှာ ဗေဒင် ၃ ခု စုရင် အစီရင်ခံစာ ပွင့်ပါတယ်။'),
    empty:NM('아직 본 운세가 없어요. 세계 지도에서 운세를 먼저 봐 주세요.','No fortunes yet. Try one from the world map first.','まだ占いがありません。まず世界地図から占ってみましょう。','还没有看过运势，先从世界地图开始吧。','ဗေဒင် မကြည့်ရသေးပါ။ ကမ္ဘာ့မြေပုံကနေ စကြည့်ပါ။'),
    cnt:NM(n=>`${n}개`,n=>`${n}`,n=>`${n}件`,n=>`${n}种`,n=>`${n} ခု`),
    lock:NM((n,r)=>`운세 ${r-n}개를 더 보면 열려요`,(n,r)=>`Opens after ${r-n} more`,(n,r)=>`あと${r-n}つで開きます`,(n,r)=>`再看${r-n}种即可开启`,(n,r)=>`နောက်ထပ် ${r-n} ခု ကြည့်ရင် ပွင့်မယ်`),
    ins:NM('인스타그램','Instagram','Instagram','Instagram','Instagram'),fb:NM('페이스북','Facebook','Facebook','Facebook','Facebook'),
    kakao:NM('카카오톡','KakaoTalk','カカオトーク','KakaoTalk','KakaoTalk'),line:NM('라인','LINE','LINE','LINE','LINE'),copy:NM('복사하기','Copy','コピー','复制','ကူးမယ်'),
    copied:NM('복사했어요. 원하는 곳에 붙여 넣어 주세요.','Copied. Paste it anywhere.','コピーしました。好きな場所に貼り付けてください。','已复制，可以粘贴到任何地方。','ကူးပြီးပါပြီ။'),
    pasteK:NM('복사했어요. 카카오톡 대화창에 붙여 넣어 주세요.','Copied. Paste it into a KakaoTalk chat.','コピーしました。カカオトークのトークに貼り付けてください。','已复制，请粘贴到KakaoTalk聊天中。','ကူးပြီးပါပြီ။ KakaoTalk မှာ ကပ်ပါ။'),
    pasteI:NM('복사했어요. 인스타그램 DM이나 스토리에 붙여 넣어 주세요.','Copied. Paste it into an Instagram DM or story.','コピーしました。InstagramのDMやストーリーズに貼り付けてください。','已复制，请粘贴到Instagram私信或快拍中。','ကူးပြီးပါပြီ။ Instagram DM ထဲ ကပ်ပါ။'),
    fbNo:NM('페이스북은 링크가 있어야 공유돼요. 대신 내용을 복사했어요.','Facebook needs a link to share, so the text was copied instead.','Facebookはリンクがないとシェアできないため、内容をコピーしました。','Facebook需要链接才能分享，已改为复制内容。','Facebook အတွက် လင့်ခ် လိုပါတယ်။ စာသားကို ကူးထားပါတယ်။'),
    mText:NM((c,m,l,k)=>`내가 본 ${c} 운세 · ${m}\n“${l}”\n${k}`,(c,m,l,k)=>`My ${c} fortune · ${m}\n“${l}”\n${k}`,(c,m,l,k)=>`私の${c}の占い・${m}\n「${l}」\n${k}`,(c,m,l,k)=>`我的${c}运势 · ${m}\n“${l}”\n${k}`,(c,m,l,k)=>`ကျွန်ုပ်ရဲ့ ${c} ဗေဒင် · ${m}\n“${l}”\n${k}`)
  }))[k]});
  const plain=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const mName=id=>id==='saju'?natName('saju',L.kf.sajuN):kTitle(id),cName=c=>(L.kf.cty[c]||{}).n||c;
  const kwTags=o=>(o&&o.kw||[]).map(k=>'#'+(L.kf.kw[k]||k).replace(/\s+/g,'')).join(' ');
  const shUrl=(kind,tg)=>HOSTED?`${location.origin}/?utm_source=share_${kind}&utm_medium=${tg}`:'';
  const SHI={ins:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    fb:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z"/></svg>',
    kakao:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9l-.9 3.3c-.1.3.3.6.6.4l3.9-2.6c.4 0 .8.1 1.2.1 5 0 9-3.1 9-7S17 4 12 4z"/></svg>',
    line:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 3.5c-5 0-9 3.3-9 7.3 0 3.6 3.2 6.6 7.5 7.2.3.1.7.2.8.5.1.2.1.6 0 .8l-.1.8c0 .2-.2.9.8.5s5.4-3.2 7.4-5.5C20.8 13.6 21 12.2 21 10.8c0-4-4-7.3-9-7.3z"/></svg>',
    copy:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'};
  const shRow=()=>`<div class="shs-row">${['ins','fb','kakao','line','copy'].map(k=>`<button type="button" class="shs-t shs-${k}" data-sht="${k}"><i>${SHI[k]}</i><span>${t(SH[k])}</span></button>`).join('')}</div>`;
  function shItemsC(){return STAMPS.map(st=>{const c=st.id,ids=cDone(c);if(!ids.length)return '';
    return `<section class="shs-c"><h4>${esc(cName(c))} <small>${t(SH.cnt)(ids.length)}</small></h4><ul>${ids.map(id=>{const o=RES[c]&&RES[c][id],ln=o?plain(lineOf(o)):'';
      return `<li><button type="button" class="shs-i" data-shi="${c}|${id}" aria-expanded="false"><b>${esc(mName(id))}</b>${ln?`<span>${esc(ln)}</span>`:''}</button></li>`}).join('')}</ul></section>`}).join('')}
  function shItemsR(){return STAMPS.map(st=>{const c=st.id;if(!cDone(c).length)return '';const r=rpReq(c),n=Math.min(rpDone(c).length,r),u=isUnlocked(c);
    if(!u)return `<section class="shs-c"><h4>${esc(cName(c))}</h4><ul><li><div class="shs-i off"><b>${esc(cf(L.kf.rpCardT,c))}</b><span>🔒 ${t(SH.lock)(n,r)}</span></div></li></ul></section>`;
    const R2=buildReport(c);return `<section class="shs-c"><h4>${esc(cName(c))}</h4><ul><li><button type="button" class="shs-i" data-shr="${c}" aria-expanded="false"><b>${esc(cf(L.kf.rpCardT,c))}</b><span>${esc(plain(cf(L.kf.rpLine[R2.top],c)))}</span></button></li></ul></section>`}).join('')}
  function shText(it){if(it.dataset.shr){const c=it.dataset.shr,R2=buildReport(c);return plain(cf(L.kf.rpShareText(cf(L.kf.rpLine[R2.top],c),kwTags(R2.o)),c))}
    const [c,id]=it.dataset.shi.split('|'),o=RES[c]&&RES[c][id];return t(SH.mText)(cName(c),mName(id),o?plain(lineOf(o)):'',kwTags(o))+'\nFortunaut'}
  async function clip(s){try{await navigator.clipboard.writeText(s);return true}catch(e){try{const a=document.createElement('textarea');a.value=s;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(_){return false}}}
  async function sheetShare(text,url){if(await nativeShare(text,url))return true;
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Fortunaut',text,url:url||undefined});return true}catch(e){if(e&&e.name==='AbortError')return true}}return false}
  async function shareTo(tg,text,kind){const url=shUrl(kind,tg),full=url?text+'\n'+url:text;ev('share',{method:kind==='r'?'report_all':'country_method',target:tg});
    if(tg==='fb'){if(url){openExternal('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url));return}toast(await clip(full)?t(SH.fbNo):L.toastCopyFail);return}
    if(tg==='line'){openExternal('https://line.me/R/share?text='+encodeURIComponent(full));return}
    if(tg==='kakao'||tg==='ins'){if(await sheetShare(text,url))return;toast(await clip(full)?t(tg==='kakao'?SH.pasteK:SH.pasteI):L.toastCopyFail);return}
    toast(await clip(full)?t(SH.copied):L.toastCopyFail)}
  function openShare(kind){const body=kind==='r'?shItemsR():shItemsC(),w=document.createElement('div');w.className='fn-cf shs-w';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.innerHTML=`<div class="fn-cf-box shs"><div class="shs-h"><h3>${t(kind==='r'?SH.btnR:SH.btnC)}</h3><button type="button" class="shs-x" data-shx aria-label="${esc(L.close||'Close')}">×</button></div>
      <p class="ck-s">${t(kind==='r'?SH.subR:SH.subC)}</p><div class="shs-list">${body||`<p class="shs-empty">${t(SH.empty)}</p>`}</div></div>`;
    document.body.appendChild(w);ev('share_sheet',{kind});
    const close=()=>{w.remove();document.removeEventListener('keydown',esc_)},esc_=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',esc_);
    w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-shx]')){close();return}
      const tb=e.target.closest('[data-sht]');if(tb){const it=tb.closest('li').querySelector('.shs-i');shareTo(tb.dataset.sht,shText(it),kind);return}
      const it=e.target.closest('button.shs-i');if(!it)return;const li=it.closest('li'),open=li.querySelector('.shs-row');
      w.querySelectorAll('.shs-row').forEach(r=>{r.remove()});w.querySelectorAll('.shs-i[aria-expanded="true"]').forEach(b=>b.setAttribute('aria-expanded','false'));
      if(!open){li.insertAdjacentHTML('beforeend',shRow());it.setAttribute('aria-expanded','true')}})}
  const applyPrefs=()=>{document.body.style.zoom=['',1.1,1.22][PREF.fs]||'';document.documentElement.classList.toggle('reduce-motion',!!PREF.motion)};applyPrefs();
  const savePref=()=>{try{localStorage.setItem(PKEY,JSON.stringify(PREF))}catch(e){}applyPrefs()};
  const addYears=(iso,n)=>{const d=new Date(iso);d.setFullYear(d.getFullYear()+n);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  /* inside the claude.ai artifact viewer a plain download link does nothing; use its downloads capability when offered */
  let DLNS=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(d=>{DLNS=d}).catch(()=>{})}catch(e){}
  const _renderSet=renderSet;
  renderSet=function(){_renderSet();
    const acc=ACC?`<div class="kcatline"><p><b>${esc(ACC.nick||ACC.email||'')}</b> · ${esc(ACC.prov)}${ACC.mode==='demo'?' · demo':''}</p><button type="button" class="kghost" data-sau="info">${t(AT.myinfo)}</button><button type="button" class="kghost" data-sau="out">${t(AT.logout)}</button></div>`:`<div class="kcatline"><p>${t(AT.sub)}</p><button type="button" class="kghost" data-sau="login">${t(AT.login)}</button></div>`;
    svBody.insertAdjacentHTML('afterbegin',`<p class="cv-sec">${t(AT.setAcct)}</p>${acc}`);
    const mk=ACC&&ACC.cons.mkt,mkAt=ACC&&(ACC.mktAt||ACC.consAt);
    svBody.insertAdjacentHTML('beforeend',`<p class="cv-sec">${t(AT.setView)}</p><div class="kcatline"><p>${t(AT.fontSize)}</p><div class="slang">${AT.fs.map((f,i)=>`<button type="button" data-sfs="${i}"${PREF.fs===i?' aria-pressed="true"':''}>${t(f)}</button>`).join('')}</div>
        <label class="au-c"><input type="checkbox" data-smotion${PREF.motion?' checked':''}><span>${t(AT.motion)}</span></label>
        <label class="au-c"><input type="checkbox" data-sskip${(()=>{try{return localStorage.getItem('fn-skipcheck')==='1'}catch(e){return false}})()?' checked':''}><span>${t(AT.skipck)}</span></label></div>
      <p class="cv-sec">${t(AT.setNews)}</p><div class="kcatline">${ACC?`<label class="au-c"><input type="checkbox" data-smkt${mk?' checked':''}><span>${mk?t(AT.mktOn(String(mkAt).slice(0,10))):t(AT.mktOff)}</span><button type="button" class="au-v" data-sdoc="mconsent">${t(AT.view)}</button></label>${mk?`<p class="r-note">${t(AT.mktRe(addYears(mkAt,2)))}</p>`:''}`:`<p class="r-note">${t(AT.mktNeedLogin)}</p>`}</div>
      <p class="cv-sec">${t(AT.setMyData)}</p><div class="kcatline"><button type="button" class="kghost" data-shopen="c">${t(SH.btnC)}</button><button type="button" class="kghost" data-shopen="r">${t(SH.btnR)}</button><button type="button" class="kghost" data-sexp>${t(AT.exp)}</button>${ACC?`<button type="button" class="kghost sdanger" data-sau="del">${t(AT.delAcc)}</button>`:''}</div>
      ${IS_APP?'':`<p class="cv-sec">${t(AT.setApp)}</p><div class="kcatline">${IS_STANDALONE?`<p>${t(AT.installed)}</p>`:IS_IOS?`<p>${t(AT.iosHow)}</p>`:`<button type="button" class="kghost" data-sinstall>${t(AT.install)}</button>`}</div>`}
      <p class="cv-sec">${t(AT.setAbout)}</p><div class="kcatline slinks"><button type="button" class="kghost" data-sdoc="policy"><b>${t(AT.policy)}</b></button><button type="button" class="kghost" data-sdoc="terms">${t(AT.terms)}</button><button type="button" class="kghost" data-sdoc="oss">${t(AT.oss)}</button><p class="r-note">${t(AT.contact)}: ${esc(LEGAL.email)} · ${t(AT.ver)} ${LEGAL.ver}</p></div>`)};
  svBody.addEventListener('click',e=>{const x=e.target;
    const so=x.closest('[data-shopen]');if(so){openShare(so.dataset.shopen);return}
    const a=x.closest('[data-sau]');if(a){const k=a.dataset.sau;if(k==='login'||k==='info')openAuth();else if(k==='out')confirmLogout();else if(k==='del'){askConfirm(t(AT.delQ),true).then(ok=>{if(!ok)return;saveAcc(null);ev('account_deleted');toast(t(AT.deleted));renderSet()})}return}
    if(x.closest('[data-sinstall]')){if(INSTALL_EVT){INSTALL_EVT.prompt();INSTALL_EVT.userChoice.then(c=>{ev('pwa_install',{outcome:c&&c.outcome});INSTALL_EVT=null;renderSet()}).catch(()=>{})}else toast(t(AT.noInstall));return}
    const f=x.closest('[data-sfs]');if(f){PREF.fs=+f.dataset.sfs;savePref();renderSet();return}
    const d=x.closest('[data-sdoc]');if(d){e.preventDefault();ST.step='set';docScreen(d.dataset.sdoc);return}
    if(x.closest('[data-sexp]')){const out={exported:new Date().toISOString(),service:LEGAL.org};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(fn-|fated-)/.test(k)){try{out[k]=JSON.parse(localStorage.getItem(k))}catch(_){out[k]=localStorage.getItem(k)}}}}catch(_){}
      const json=JSON.stringify(out,null,2);
      if(DLNS){DLNS.save({filename:'fortunaut-my-data.json',data:new Blob([json],{type:'application/json'})}).then(()=>{ev('data_export');toast(t(AT.expDone))}).catch(()=>{});return}
      const url=URL.createObjectURL(new Blob([json],{type:'application/json'})),el=document.createElement('a');el.href=url;el.download='fortunaut-my-data.json';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);ev('data_export');toast(t(AT.expDone));return}});
  svBody.addEventListener('change',e=>{if(e.target.matches('[data-smotion]')){PREF.motion=e.target.checked;savePref();return}
    if(e.target.matches('[data-sskip]')){try{localStorage.setItem('fn-skipcheck',e.target.checked?'1':'0')}catch(_){}return}
    if(e.target.matches('[data-smkt]')&&ACC){ACC.cons.mkt=e.target.checked;ACC.mktAt=new Date().toISOString();saveAcc(ACC);ev('marketing_consent',{on:ACC.cons.mkt});toast(t(AT.mktDone));renderSet()}});
  /* menu: Login (logged out) or My info + Log out (logged in), right below Home */
  function refreshAuthMenu(){const li=mainMenu.querySelector('[data-mm="login"] span'),lo=mainMenu.querySelector('[data-mm="logout"]');if(!li)return;li.textContent=t(ACC?AT.myinfo:AT.login);if(lo){lo.hidden=!ACC;lo.querySelector('span').textContent=t(AT.logout)}}
  menuBtn.addEventListener('click',refreshAuthMenu);
  mainMenu.addEventListener('click',e=>{const b=e.target.closest('[data-mm="login"],[data-mm="logout"]');if(!b)return;e.stopImmediatePropagation();closeMenus();b.dataset.mm==='login'?(ev('menu_login',{acct:!!ACC}),openAuth()):confirmLogout()},true);
  })();
