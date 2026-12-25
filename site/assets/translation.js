const strings={
  privateTest:['仅限指定账号试填，请使用测试数据。如无法加载，请在新窗口打开问卷。','Private test. Use sample data and sign in with the designated account. If the form is blocked, open it in a new window.','指定アカウント専用です。テストデータをお使いください。表示されない場合は別のウィンドウで開いてください。'],
  loading:['正在加载…','Loading…','読み込み中…'],
  empty:['还没有公开的参赛作品。','No entries have been published yet.','公開中の作品はまだありません。'],
  failed:['部分数据暂时无法加载，请刷新重试。','Some data is unavailable. Please refresh.','一部のデータを取得できません。再読み込みしてください。'],
  open:['在新窗口打开问卷 ↗','Open form in a new window ↗','別のウィンドウで開く ↗'],
  closed:['报名表暂未开放。','Registration is not open yet.','現在、応募受付前です。']
};
export const msg=key=>strings[key][['zh-CN','en','ja'].indexOf(document.documentElement.lang)];
const labels={
'比赛':['Competition','コンテスト'],'首页':['Home','ホーム'],'关于比赛':['About','概要'],'参赛流程':['Guide','応募方法'],
'全部作品':['Gallery','作品一覧'],'立即参赛':['Submit','応募する'],'报名参赛':['Submit a project','作品を応募'],
'应用项目':['Applications','アプリ'],'其他项目':['Other projects','その他の作品'],'全部':['All','すべて'],
'应用项目报名':['Submit an app','アプリの応募'],'其他项目报名':['Submit a project','その他の作品の応募'],
'应用上架与比赛报名需要分别完成。':['Publish your app and register for the event separately.','ストア公開とコンテスト応募はそれぞれ必要です。'],
'开发者中心 ↗':['Developer Portal ↗','開発者ポータル ↗'],'提交文档 ↗':['Submission guide ↗','提出ガイド ↗'],
'填写应用包名和联系方式。应用上架并完成报名后，将自动出现在作品展示页。':['Enter the package name and your contact details. Registered apps appear in the gallery once published.','パッケージ名と連絡先を入力してください。応募とストア公開の完了後、自動で掲載されます。'],
'提交系统、硬件改装或扩展项目，附上项目链接、封面与 Markdown 图文。审核通过后展示。':['Share a system project, hardware mod or extension with a link, cover image and Markdown description. Projects appear after review.','システム、ハードウェア改造や拡張作品のリンク、表紙画像、Markdownの説明を提出してください。審査後に掲載されます。'],
'可以直接粘贴 Markdown 源码。图片请使用公开、完整的 https:// 链接，仓库里的相对路径无法显示。':['Paste Markdown source. Use public https:// image links. Relative paths will not work.','Markdown の原文を貼り付け、画像には公開された https:// の絶対パスを使ってください。'],
'项目地址标识由 3–64 位小写字母、数字和单个连字符组成，例如 portable-radio。':['Use 3–64 lowercase letters, digits and single hyphens for the slug, e.g. portable-radio.','スラッグは英小文字、数字、単一のハイフンで3～64文字です。例 portable-radio'],
'返回赛事首页 ↑':['Back to event ↑','トップへ ↑'],'← 返回参赛作品':['← Back to gallery','← 作品一覧へ戻る'],
'查看项目 ↗':['View project ↗','作品を見る ↗'],'演示视频 ↗':['Watch demo ↗','デモ動画 ↗'],
'为 CardputerZero 做一件能装进口袋的作品。从一段应用程序到一次硬件改装，把你的想法做成可以在真机上体验的作品。':['Build something pocket-sized for CardputerZero. Turn an app idea or a hardware mod into something people can try on a real device.','CardputerZero のためにポケットサイズの作品を作りましょう。アプリからハードウェア改造まで、実機で体験できるアイデアを募集します。'],
'评选分组':['Categories','応募部門'],'Application · 应用项目':['Applications','アプリ部門'],'Others · 其他项目':['Other projects','その他の作品'],
'按下载量确定入围项目，再评出人气奖与评委奖项。':['Download counts determine the shortlist for popularity and jury awards.','ダウンロード数で候補を選び、人気賞と審査員賞を決定します。'],
'系统级项目与硬件改装扩展项目共同选出 3 位获奖者。':['Three winners across system projects and hardware modifications or extensions.','システムとハードウェアの改造・拡張作品から計3組を選出します。'],
'参赛时间':['Timeline','応募期間'],'参赛要求':['Requirements','応募条件'],'参赛对象':['Eligibility','応募資格'],
'个人与团队的报名条件待公布。':['Individual and team eligibility to be announced.','個人・チームの応募条件は後日発表します。'],
'作品范围':['Eligible projects','作品の範囲'],'CardputerZero 应用、系统级项目及硬件改装扩展项目。':['CardputerZero apps, system projects and hardware mods or extensions.','CardputerZero アプリ、システム、ハードウェアの改造・拡張。'],
'材料示例':['Materials','提出物の例'],'项目简介、应用文件、演示画面':['Description, package and demo images','作品概要、アプリファイル、デモ画像'],
'评分标准':['Judging','審査基準'],'按应用下载量排名，前 50 个项目入围，前 3 名直接获得最佳人气奖。':['The top 50 apps by downloads qualify. The top three win popularity awards.','ダウンロード数上位50作品が選考対象で、上位3作品は人気賞を受賞します。'],
'其余入围项目由评委评选上列奖项，第六项为预留奖项。':['Judges select the other awards from the remaining finalists. The sixth award is reserved.','その他の入選作品から審査員が各賞を選びます。第6賞は未定です。'],
'从系统级项目和硬件改装扩展项目中，共选出 3 位获奖者。':['Three winners across systems, hardware mods and extensions.','システムとハードウェア改造・拡張から計3組を選出します。'],
'比赛奖品':['Prizes','賞品'],'金色 CardputerZero':['Gold CardputerZero','ゴールド CardputerZero'],'数量待公布':['Quantity to be announced','数量未定'],'Zero 抱枕':['Zero cushion','Zero クッション'],'优惠券 Coupon':['Coupon','クーポン'],
'参与奖 · 活动积分':['Participation points','参加賞・ポイント'],'在应用上传常规积分基础上额外发放，额度与领取条件待公布。':['Bonus points in addition to standard upload points. Details to follow.','通常の投稿ポイントに加算されます。詳細は後日発表します。'],
'上传应用':['Publish your app','アプリを公開'],'命令行工具 czdev':['Command line · czdev','コマンドライン · czdev'],'使用 czdev 从命令行提交应用。':['Publish from the command line with czdev. ','czdev でアプリを提出できます。'],'查看 AppBuilder ↗':['View AppBuilder ↗','AppBuilder を見る ↗'],
'开发者中心':['Developer Portal','開発者ポータル'],'通过浏览器上传应用包，在开发者中心管理项目。':['Upload a package and manage projects in your browser.','ブラウザでパッケージの投稿と管理ができます。'],'提交前，请先阅读应用包格式与上传规范。':['Read the submission guide before publishing.','投稿前にガイドをご確認ください。'],'查看提交文档 ↗':['Read guide ↗','ガイド ↗'],'上传应用 ↗':['Publish app ↗','投稿する ↗'],
'应用上架后还需填写比赛报名表。其他项目可直接提交项目链接与图文介绍。':['Register your app separately from publishing it. For other projects, submit a link and an illustrated description.','ストアへの公開後、別途応募してください。その他の作品はリンクと画像付きの紹介文で応募できます。'],
'2026.12.31 → 2027.02.28 · 2027.03.14':['Opens Dec 31, 2026 · Closes Feb 28, 2027 · Results Mar 14, 2027','2026年12月31日受付開始 · 2027年2月28日締切 · 3月14日結果発表']
};
export function translate(locale){
  if(locale==='zh-CN')return;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode;
    if(node.parentElement.closest('svg, .markdown, .project h1, .project p, select'))continue;
    const value=labels[node.data.trim()];
    if(value)node.data=value[locale==='en'?0:1];
  }
}
