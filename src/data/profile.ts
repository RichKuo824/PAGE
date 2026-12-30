import heroDeskDayImg from '../assets/images/hero_minecraft_desk_1798625596471.jpg';
import heroDeskNightImg from '../assets/images/hero_minecraft_desk_night_1798626461430.jpg';
import projectTimerDayImg from '../assets/images/project_minecraft_timer_1798625594706.jpg';
import projectTimerNightImg from '../assets/images/project_minecraft_timer_night_1798626463414.jpg';
import projectEventDayImg from '../assets/images/project_minecraft_event_1798625595709.jpg';
import projectEventNightImg from '../assets/images/project_minecraft_event_night_1798626463247.jpg';

export type SectionId =
  | 'home'
  | 'new-year'
  | 'about'
  | 'skills'
  | 'projects'
  | 'games'
  | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  focus: string;
  imageSrc: string;
  imageAlt: string;
  nightImageSrc: string;
  nightImageAlt: string;
  linkStatus: string;
}

export interface ContactItem {
  id: string;
  label: string;
  value: string;
}

export const NAV_ITEMS: NavItem[] = [
  {id: 'home', label: '首頁'},
  {id: 'new-year', label: '跨年活動'},
  {id: 'about', label: '關於我'},
  {id: 'skills', label: '技能與興趣'},
  {id: 'projects', label: '作品'},
  {id: 'games', label: '小遊戲'},
  {id: 'contact', label: '聯絡'},
];

export const PROFILE = {
  name: 'Rich Kuo',
  kicker: 'GDGoC 伺服器交流 · 玩家檔案',
  heroHeadline: '嗨，我是 Rich Kuo。',
  heroLead:
    '我正在探索學習AI的各種使用，希望和興趣相投的同學們交流。',
  heroImage: {
    src: heroDeskDayImg,
    alt: '陽光灑進橡木小屋的麥塊風格方塊書桌，窗外可見草方塊、白樺樹與方塊雲朵。',
    nightSrc: heroDeskNightImg,
    nightAlt: '夜晚星光與方塊月亮照進橡木小屋，火把與燈籠暖光照亮麥塊風格方塊書桌。',
  },
  aboutSubtitle: '玩家資訊與探索目標',
  aboutLead:
    '我正在探索學習AI的各種使用，希望和興趣相投的同學們交流。',
  aboutBody:
    '平常喜歡邊玩邊學新工具，最近想多了解 AI 在學習和生活上的各種應用。目前還剛起步，很希望能認識一起討論科技或動手做小專案的朋友，歡迎大家多多指教！',
  aboutHighlights: [
    {label: '目前身分', value: '剛加入 GDGoC 的新手夥伴'},
    {label: '學習方向', value: '探索學習AI的各種使用'},
    {label: '期待交流', value: '和興趣相投的同學們交流'},
  ],
  skillsSubtitle: '平常有在累積的小能力，還有喜歡花時間的事',
  skills: [
    {
      name: 'AI 輔助學習與整理',
      note: '平常會用 AI 幫自己釐清觀念、整理資料，讓學習更順手。',
    },
    {
      name: '拆解問題與動手試錯',
      note: '遇到不熟的東西願意慢慢拆開來看，也很樂意耐心摸索新工具。',
    },
    {
      name: '程式與網頁基礎（學習中）',
      note: '正在一步步建立基本觀念，希望能慢慢做出自己覺得有趣的小東西。',
    },
  ],
  interests: [
    {
      name: '玩遊戲',
      note: '喜歡 Minecraft 這類沙盒建造，也愛動作冒險、競技射擊，最享受跟朋友連線一起破關。',
    },
    {
      name: 'AI 工具試玩與提示詞探索',
      note: '平常會試試各種新出的 AI 工具，摸索怎麼下指令才能得到更好玩的結果。',
    },
    {
      name: '動漫、影片與音樂',
      note: '空閒的時候喜歡追動漫、看影片和聽音樂，幫自己放鬆充電。',
    },
  ],
  projectsSubtitle: '建造區紀錄，作品連結待補上',
  projects: [
    {
      id: 'study-timer',
      index: '01',
      title: '待補',
      summary: '待補',
      focus: '待補',
      imageSrc: projectTimerDayImg,
      imageAlt: '麥塊風格橡木工作桌上的方塊沙漏、發光燈籠與空白書本。',
      nightImageSrc: projectTimerNightImg,
      nightImageAlt: '夜晚窗外掛著星空與方塊月亮，暖黃燈籠照亮橡木工作桌上的沙漏與書本。',
      linkStatus: '待補',
    },
    {
      id: 'club-event-page',
      index: '02',
      title: '待補',
      summary: '待補',
      focus: '待補',
      imageSrc: projectEventDayImg,
      imageAlt: '麥塊風格草地聚會區，有木製告示牌、燈籠與野餐墊。',
      nightImageSrc: projectEventNightImg,
      nightImageAlt: '夜晚星空與方塊月亮下的麥塊村莊草地，燈籠與小屋窗光溫暖照亮告示牌與野餐墊。',
      linkStatus: '待補',
    },
  ] satisfies ProjectItem[],
  gamesSubtitle: '把麥塊經典玩法搬到網頁，免下載直接玩',
  contactIntro:
    '目前傳送座標尚未填入，歡迎先在 GDGoC 社群交流；Email 與 Instagram 會在整理好後補上。',
  contacts: [
    {id: 'email', label: 'Email', value: '待補'},
    {id: 'instagram', label: 'Instagram', value: '待補'},
  ] satisfies ContactItem[],
};
