/* Home page content and site-wide settings (seed content; managed from
   /admin/home and /admin/contact). */
import type { HomeContent, SiteSettings } from '../content/types';

const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC1MV9_BDpmlUDBBUrqh-nrIhSLvn4F_FejVP0cwj7KIe0bqKr24vB9w0wmGnGvtjcXt1_saY7FRsWLLgOuRuWa_lyNR_SuzfRRcPzxmm5l_G6QyPfZDf-pV09ll3BbAXq2QxDiaEqOHU2AlhrGwAdg8KYXxC7ixnv0pMbw3gKK7LJ8euMRgLlF1XVuy4euuPkxmJlQn2ps-WzL9iL6Ck8kXpqhxvPQNuFpN2Delo77OAs4vOkLeaB8k2_4UuozIEF1hF39C1sxvQe9';

export const HOME_CONTENT: HomeContent = {
  heroImage: HERO_IMAGE,
  heroText:
    'A premier multimedia and film production company established to deliver comprehensive services. Founded by visionary women and dedicated to excellence.',
  aboutParagraphs: [
    'A premier multimedia and film production company, licensed in Ethiopia, Addis Ababa, established to deliver comprehensive media, film, event, communication, and digital marketing services.',
    'Founded by visionary women, our company prides itself on diversity and innovation, with a team of talented professionals dedicated to excellence in every project we undertake.',
  ],
  established: 'Est. 2015',
  location: 'Addis Ababa, Ethiopia',
  showreelYoutubeId: 'Kca5W0qLxxU',
  showreelImage: HERO_IMAGE,
  highlights: [
    { icon: 'theaters', title: 'Post-Production', body: 'High-end color grading, visual effects, and sound design tailored for cinematic delivery.' },
    { icon: 'camera_roll', title: 'Cinematography', body: 'World-class lighting and camera work using industry-leading equipment.' },
    { icon: 'groups', title: 'Direction', body: 'Visionary leadership that transforms scripts into visceral on-screen experiences.' },
  ],
  btsImages: [
    '/BEHIND%20THE%20SCENE/BTS%203.png',
    '/BEHIND%20THE%20SCENE/BTS%204.png',
    '/BEHIND%20THE%20SCENE/BTS%205.png',
  ],
};

export const SITE_SETTINGS: SiteSettings = {
  phone: '+251902312888',
  email: 'mihretmultimedia@gmail.com',
  address: '4 Kilo Ikhlas Bldg,\nAddis Ababa',
  formRecipientEmail: 'Mihretmultimedia005@gmail.com',
  footerTagline: 'Engineering emotion through precision and light. Based in Addis Ababa, operating worldwide.',
  social: {
    youtube: 'https://youtube.com/@mihretmultimedia?si=3CHYdAinB6BTiIG1',
    tiktok:
      'https://www.tiktok.com/@mihret.multimedia?_r=1&_d=e8e7k73lmed6k1&sec_uid=MS4wLjABAAAA2jzujn9BCHmNnqe4F3e5CAsgotrVSohJuB4zg9_CGvJBG_i9td2YKDiLoPvE9kBe&share_author_id=7665593799293256712&sharer_language=en&source=h5_m&u_code=f4i5hjgfi7a0e2&timestamp=1786018510&user_id=7665593799293256712&sec_user_id=MS4wLjABAAAA2jzujn9BCHmNnqe4F3e5CAsgotrVSohJuB4zg9_CGvJBG_i9td2YKDiLoPvE9kBe&item_author_type=1&utm_source=copy&utm_campaign=client_share&utm_medium=android&share_iid=7667912349957916424&share_link_id=6fda1d0d-b61d-4630-829c-cf610b534481&share_app_id=1233&ugbiz_name=ACCOUNT&ug_btm=b8727%2Cb7360&social_share_type=5&enable_checksum=1',
    facebook: 'https://www.facebook.com/profile.php?id=61575309076593',
    instagram: 'https://www.instagram.com/mihret_multimedia005?igsh=OTRmbnpraHNydWg3',
    telegram: 'https://t.me/Mihret_Multimedia',
  },
};
