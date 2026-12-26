'use strict';
/*
 * Single source of truth for every page, the structured data, llms.txt and the sitemap.
 * Facts here come from the lab's own Instagram (@tdf.digital.lab) and the sister clinic's
 * website. Items still waiting for the lab to confirm are listed in CONTENT-TO-CONFIRM.md.
 */

const site = {
  name: 'TDF Digital Lab',
  legalName: 'The Dental Factory - Digital Lab',
  tagline: 'By dentists, for dentists.',
  description:
    'TDF Digital Lab is the digital dental laboratory of The Dental Factory in Degla, Maadi, Cairo. Monolithic and layered zirconia, e.max veneers, hybrid resin overlays, full-arch work and remote exocad design for dentists and other labs.',
  phoneDisplay: '0127 800 1236',
  phoneIntl: '+201278001236',
  whatsapp: '201278001236',
  area: 'Degla, Maadi',
  street: 'St. 221, Degla, Maadi',
  email: 'dentfactory.lab@gmail.com',
  city: 'Cairo',
  country: 'Egypt',
  countryCode: 'EG',
  geo: { lat: 29.9603, lng: 31.2569 },
  instagram: 'https://www.instagram.com/tdf.digital.lab/',
  clinicUrl: 'https://thedentalfactoryclinic.com',
  clinicInstagram: 'https://www.instagram.com/drtareksalehthedentalfactory/',
  updated: '2026-12-24',
};

const wa = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

const nav = [
  { href: '/services', label: 'Services' },
  { href: '/remote-design', label: 'Remote design' },
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
];

const services = [
  {
    slug: 'monolithic-zirconia',
    name: 'Monolithic zirconia',
    short: 'Full-contour crowns, bridges and full arches milled from KATANA STML multi-layered zirconia.',
    title: 'Monolithic zirconia crowns and bridges in Cairo',
    metaDescription:
      'Full-contour monolithic zirconia crowns, bridges and full arches, designed in exocad and milled from KATANA STML at TDF Digital Lab, Maadi, Cairo.',
    image: 'full-arch-katana-stml-on-model',
    imageAlt: 'Full-arch monolithic zirconia restoration in KATANA STML seated on a printed model',
    lead: 'One solid piece of zirconia, designed on screen and milled to that design. No veneering ceramic to chip, and a shade gradient that is already inside the disc.',
    sections: [
      {
        h: 'What we make',
        p: [
          'Single crowns, bridges and full-arch restorations milled in full contour from KATANA STML, a multi-layered zirconia from Kuraray Noritake. The disc moves from a more chromatic cervical layer to a more translucent incisal layer, so the restoration has depth before any stain touches it.',
          'After sintering, each unit is characterised with stain and glaze by hand, then checked on the model for contacts, margins and occlusion.',
        ],
      },
      {
        h: 'When dentists choose it',
        list: [
          'Posterior crowns and bridges where strength comes first',
          'Full-arch cases where chipping of layered ceramic is the main risk',
          'Patients with heavy function or limited restorative space',
          'Anterior work where the multi-layer gradient gives enough esthetics without layering',
        ],
      },
      {
        h: 'What we need from you',
        list: [
          'An intraoral scan of the preparation, the opposing arch and the bite (STL or PLY)',
          'The shade, and the stump shade if the preparation is discoloured',
          'Photos for anterior cases: retracted, smile, and a shade tab next to the teeth',
        ],
      },
    ],
    faqs: [
      {
        q: 'Which zirconia does TDF Digital Lab use for monolithic restorations?',
        a: 'KATANA STML, a multi-layered zirconia from Kuraray Noritake. It has a built-in gradient from cervical to incisal, which is why it works for full-contour restorations in the esthetic zone as well as posteriors.',
      },
    ],
  },
  {
    slug: 'layered-zirconia-emax',
    name: 'Layered zirconia and e.max',
    short: 'Zirconia or lithium disilicate frameworks finished with hand-layered ceramic where esthetics lead.',
    title: 'Layered zirconia and e.max restorations',
    metaDescription:
      'Hand-layered zirconia and e.max (lithium disilicate) restorations for high-esthetic anterior cases, made at TDF Digital Lab in Maadi, Cairo.',
    image: 'ceramic-layering-in-progress',
    imageAlt: 'A technician refining layered ceramic anterior crowns on a model with a fine bur',
    lead: 'For the cases that are judged from a conversational distance. A milled core gives the fit, and ceramic layered by hand gives the translucency, halo and surface texture.',
    sections: [
      {
        h: 'What we make',
        p: [
          'Anterior crowns and short-span bridges on zirconia or e.max (lithium disilicate) cores, cut back and layered with ceramic. The core is designed digitally so fit and support are controlled; the incisal third is built up by a technician, by hand.',
          'Surface texture and lustre are finished to match the neighbouring teeth in your photos, not a generic template.',
        ],
      },
      {
        h: 'When dentists choose it',
        list: [
          'A single central incisor that has to disappear next to a natural one',
          'Smile-zone cases with high translucency and visible incisal effects',
          'Patients who will compare the result closely and often',
        ],
      },
      {
        h: 'What we need from you',
        list: [
          'Intraoral scan with opposing arch and bite',
          'Shade and stump shade',
          'Good photos: cross-polarised if you have them, plus a shade tab in the frame',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the difference between monolithic and layered zirconia?',
        a: 'A monolithic restoration is milled in full contour from one piece of zirconia and then stained and glazed. A layered restoration uses a milled core that is cut back and built up with veneering ceramic by hand. Monolithic is stronger and resists chipping; layered gives more depth and translucency in the esthetic zone.',
      },
    ],
  },
  {
    slug: 'porcelain-laminate-veneers',
    name: 'Porcelain laminate veneers',
    short: 'Thin ceramic veneers designed from a digital wax-up so the final smile is agreed before milling.',
    title: 'Porcelain laminate veneers for dentists',
    metaDescription:
      'Porcelain laminate veneers designed digitally and finished by hand at TDF Digital Lab, the dental laboratory of The Dental Factory in Maadi, Cairo.',
    image: 'monolithic-zirconia-anterior-detail',
    imageAlt: 'Close view of anterior ceramic restorations on a model showing incisal embrasures and surface texture',
    lead: 'Veneers succeed or fail on proportion and thickness. We design the smile first, show it to you, and only then make ceramic.',
    sections: [
      {
        h: 'What we make',
        p: [
          'Porcelain laminate veneers for single teeth through to full smile cases. The design starts as a digital wax-up in exocad that you can review, and that the patient can try as a mock-up before any enamel is touched.',
          'The same design then drives the final restorations, so what the patient approved is what gets made.',
        ],
      },
      {
        h: 'When dentists choose it',
        list: [
          'Discolouration that whitening will not resolve',
          'Closing diastemas and correcting worn or uneven incisal edges',
          'Smile design cases where minimal preparation matters',
        ],
      },
      {
        h: 'What we need from you',
        list: [
          'Pre-operative scan and photos for the wax-up',
          'Preparation scan with opposing arch and bite',
          'Target shade and stump shade for every prepared tooth',
        ],
      },
    ],
    faqs: [],
  },
  {
    slug: 'hybrid-resin-overlays',
    name: 'Hybrid resin overlays and onlays',
    short: 'Milled inlays, onlays and overlays in COLTENE BRILLIANT Crios for conservative posterior restorations.',
    title: 'Milled hybrid resin overlays, inlays and onlays',
    metaDescription:
      'Inlays, onlays and overlays milled from COLTENE BRILLIANT Crios reinforced composite at TDF Digital Lab in Maadi, Cairo.',
    image: 'milling-nesting-hybrid-resin',
    imageAlt: 'CAM software screen showing hybrid resin overlays nested for milling',
    lead: 'When a tooth is too damaged for a direct filling but too healthy for a crown. Milled from a reinforced composite block that is kind to the opposing dentition and bonds predictably.',
    sections: [
      {
        h: 'What we make',
        p: [
          'Inlays, onlays and overlays milled from COLTENE BRILLIANT Crios, a reinforced composite CAD/CAM block. Whole quadrants can be restored in one production run, with every unit nested and milled together.',
          'Because the material is a composite, it needs no firing, it can be adjusted and polished chairside, and it can be repaired intraorally later.',
        ],
      },
      {
        h: 'When dentists choose it',
        list: [
          'Cusp coverage on vital or endodontically treated posteriors',
          'Replacing large failing direct composites or amalgams',
          'Quadrant rehabilitation and increasing vertical dimension conservatively',
        ],
      },
      {
        h: 'What we need from you',
        list: [
          'Scan of the preparations with clear margins, opposing arch and bite',
          'Shade',
          'A note on occlusal clearance if the case opens the bite',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is a hybrid resin overlay?',
        a: 'It is an indirect restoration milled from a reinforced composite block and bonded over the cusps of a posterior tooth. At TDF Digital Lab these are milled from COLTENE BRILLIANT Crios.',
      },
    ],
  },
  {
    slug: 'full-arch-all-on-x',
    name: 'Full-arch and All-on-X',
    short: 'Full-arch restorations planned digitally from the first design to the final zirconia.',
    title: 'Full-arch and All-on-X restorations',
    metaDescription:
      'Full-arch and All-on-X restorations designed in exocad and produced in zirconia at TDF Digital Lab, Degla, Maadi, Cairo.',
    image: 'exocad-full-arch-design-angle',
    imageAlt: 'exocad screen showing a full-arch restoration design over a scanned model',
    lead: 'The largest cases have the least room for surprises. The whole arch is designed on screen first, so tooth position, occlusion and hygiene access are settled before production.',
    sections: [
      {
        h: 'What we make',
        p: [
          'Full-arch restorations, tooth-supported and implant-supported, designed in exocad and produced in zirconia. The design is shared with you for approval before anything is milled.',
          'Our full-arch monolithic work is milled from KATANA STML and characterised by hand after sintering.',
        ],
      },
      {
        h: 'When dentists choose it',
        list: [
          'Full mouth rehabilitation on natural teeth',
          'All-on-X implant cases moving from provisional to definitive',
          'Replacing a failing or fractured full-arch prosthesis',
        ],
      },
      {
        h: 'What we need from you',
        list: [
          'Scans of both arches and the bite at the planned vertical dimension',
          'For implant cases: scan bodies in place and the implant system, platform and abutment details',
          'Facial and smile photos, and the approved provisional if there is one',
        ],
      },
    ],
    faqs: [],
  },
  {
    slug: 'remote-cad-design',
    href: '/remote-design',
    name: 'Remote CAD design',
    short: 'Design-only service for clinics and labs. Send a scan, get exocad design files back.',
  },
];

const steps = [
  { h: 'Send the case', p: 'Share your intraoral scan on WhatsApp with the shade, the restoration type and any photos.' },
  { h: 'We design', p: 'A dentist-led team designs the restoration in exocad, working to your margins and your occlusion.' },
  { h: 'You approve', p: 'We send previews of the design. You ask for changes or approve it.' },
  { h: 'Production', p: 'The design is milled, sintered where the material needs it, then stained, glazed or layered by hand.' },
  { h: 'Check and deliver', p: 'Every unit is checked on the model for fit, contacts and occlusion before it leaves the lab.' },
];

const remoteSteps = [
  { h: 'Send your scan', p: 'Export STL or PLY files from any intraoral or desktop scanner and send them on WhatsApp with your instructions.' },
  { h: 'We design in exocad', p: 'Crowns, bridges, veneers, overlays or a full arch, designed to your parameters.' },
  { h: 'Review the design', p: 'You receive previews, request changes, and approve.' },
  { h: 'Receive your files', p: 'You get production-ready files to mill or print in your own facility.' },
];

const materials = [
  { name: 'KATANA STML', maker: 'Kuraray Noritake', use: 'Multi-layered zirconia for monolithic crowns, bridges and full arches.' },
  { name: 'e.max', maker: 'Lithium disilicate', use: 'Veneers and high-esthetic anterior restorations, with layering where needed.' },
  { name: 'BRILLIANT Crios', maker: 'COLTENE', use: 'Reinforced composite blocks for inlays, onlays and overlays.' },
  { name: 'exocad', maker: 'CAD software', use: 'Every restoration is designed here before it is produced.' },
];

const work = [
  {
    image: 'full-arch-zirconia-finished',
    alt: 'Finished full-arch monolithic zirconia restoration on a model, frontal view',
    caption: 'Full monolithic zirconia in KATANA STML, from digital design to the finished arch.',
    post: 'https://www.instagram.com/p/Decehz6kfca/',
    w: 1080, h: 720,
  },
  {
    image: 'ceramic-layering-in-progress',
    alt: 'Layered ceramic anterior crowns being refined by hand',
    caption: 'Zirconia and e.max layering.',
    post: 'https://www.instagram.com/p/DfCAxzrxLwq/',
    w: 1080, h: 1080,
  },
  {
    image: 'milling-nesting-hybrid-resin',
    alt: 'Hybrid resin overlays nested in CAM software before milling',
    caption: 'Hybrid resins in production: COLTENE BRILLIANT Crios overlays restoring both quadrants.',
    post: 'https://www.instagram.com/p/DeWrTRys88j/',
    w: 640, h: 1136,
  },
  {
    image: 'full-arch-katana-stml-on-model',
    alt: 'Full-arch zirconia restoration seen from the side on a printed model',
    caption: 'The same full-arch case from the buccal side.',
    post: 'https://www.instagram.com/p/Decehz6kfca/',
    w: 1080, h: 720,
  },
  {
    image: 'stain-and-glaze-palette',
    alt: 'A stain and glaze palette on the bench with a fine brush picking up colour',
    caption: 'Characterisation is still done by hand, one unit at a time.',
    post: 'https://www.instagram.com/p/Db3THEoMPHe/',
    w: 720, h: 1280,
  },
  {
    image: 'technician-inspecting-arch',
    alt: 'Gloved hands inspecting a full-arch restoration at the bench',
    caption: 'Every arch is checked in the hand before it leaves.',
    post: 'https://www.instagram.com/p/DcRa9CqRHEE/',
    w: 720, h: 1280,
  },
];

const faqs = [
  {
    q: 'What is TDF Digital Lab?',
    a: 'TDF Digital Lab is the digital dental laboratory of The Dental Factory in Degla, Maadi, Cairo. It designs and produces restorations for dentists, and offers remote CAD design for clinics and other laboratories. Its line is "By dentists, for dentists."',
  },
  {
    q: 'Where is TDF Digital Lab located?',
    a: 'On Street 221 in Degla, Maadi, Cairo, Egypt. You can reach the lab by phone or WhatsApp on 0127 800 1236 (+20 127 800 1236).',
  },
  {
    q: 'What does "By dentists, for dentists" mean?',
    a: 'The lab grew out of a dental clinic. The Dental Factory was founded by Dr. Tarek Saleh, who has practised dentistry in Cairo for over 30 years, and the lab was built so that every crown, veneer and restoration placed in the clinic could be designed and made under a dentist\'s supervision. The same lab now works for other dentists.',
  },
  {
    q: 'Which restorations does the lab make?',
    a: 'Monolithic zirconia crowns, bridges and full arches; layered zirconia and e.max restorations; porcelain laminate veneers; milled hybrid resin inlays, onlays and overlays; and full-arch and All-on-X restorations.',
  },
  {
    q: 'Which materials and software does the lab use?',
    a: 'Restorations are designed in exocad. Monolithic zirconia is milled from KATANA STML by Kuraray Noritake, esthetic work uses e.max lithium disilicate and layered ceramic, and hybrid resin overlays are milled from COLTENE BRILLIANT Crios.',
  },
  {
    q: 'Can I order the design only, without production?',
    a: 'Yes. Remote design is a separate service for clinics and laboratories that have their own milling machine or printer. You send the scan, the lab designs the case in exocad, and you receive the design files once you approve them.',
  },
  {
    q: 'I am not in Cairo. Can I still work with the lab?',
    a: 'Remote design is delivered as files, so it works wherever you are. For physical restorations, message the lab to ask about delivery to your area.',
  },
  {
    q: 'How do I send a case?',
    a: 'Send your intraoral scan files on WhatsApp to 0127 800 1236 with the restoration type, material, shade and any photos. The case ticket on this site writes that message for you.',
  },
  {
    q: 'Which scan files can I send?',
    a: 'Open scan formats such as STL and PLY, which every major intraoral and desktop scanner can export.',
  },
  {
    q: 'How long does a case take and what does it cost?',
    a: 'It depends on the restoration, the material and the number of units. The lab confirms the turnaround and the price on WhatsApp before any work starts.',
  },
];

const pages = {
  home: {
    path: '/',
    title: 'TDF Digital Lab | Digital dental lab in Maadi, Cairo',
    description: site.description,
  },
  services: {
    path: '/services',
    title: 'Dental lab services | TDF Digital Lab, Maadi',
    description:
      'Monolithic zirconia, layered zirconia and e.max, porcelain laminate veneers, hybrid resin overlays, full-arch restorations and remote CAD design from TDF Digital Lab in Maadi, Cairo.',
    h1: 'What the lab makes',
    lead: 'Five kinds of restoration and one design service. Each is designed in exocad first, and finished by hand.',
  },
  remote: {
    path: '/remote-design',
    title: 'Remote dental CAD design service | TDF Digital Lab',
    description:
      'Outsource dental CAD design to a dentist-led team. Send STL or PLY scans from anywhere and receive exocad design files for crowns, bridges, veneers, overlays and full-arch cases.',
    h1: 'Remote design for clinics and labs',
    lead: 'You have the mill or the printer. We do the design. Send a scan from anywhere and get production-ready files back, designed by a team that works next to a dental chair.',
  },
  work: {
    path: '/work',
    title: 'Recent lab work | TDF Digital Lab',
    description: 'Recent cases from TDF Digital Lab in Maadi, Cairo: full-arch KATANA STML zirconia, layered ceramics and milled hybrid resin overlays.',
    h1: 'Recent work',
    lead: 'Straight from the bench. These are our own cases, as posted on our Instagram.',
  },
  about: {
    path: '/about',
    title: 'About TDF Digital Lab | By dentists, for dentists',
    description:
      'TDF Digital Lab is the laboratory of The Dental Factory, the Maadi clinic founded by Dr. Tarek Saleh. Built inside a clinic, it now designs and makes restorations for other dentists.',
    h1: 'A lab that grew out of a clinic',
    lead: 'Most labs never see the patient. Ours was built a few steps from the chair, by a dentist who wanted to see exactly what went into every mouth.',
  },
  faq: {
    path: '/faq',
    title: 'Questions dentists ask | TDF Digital Lab',
    description: 'Answers about TDF Digital Lab: location, materials, remote design, how to send a case, accepted scan files and turnaround.',
    h1: 'Questions dentists ask',
    lead: 'If yours is not here, ask us on WhatsApp.',
  },
  contact: {
    path: '/contact',
    title: 'Send a case | TDF Digital Lab, Degla, Maadi',
    description: 'Send a case to TDF Digital Lab on WhatsApp or call 0127 800 1236. Build a case ticket with teeth, material and shade in under a minute.',
    h1: 'Send a case',
    lead: 'Fill in the ticket and it becomes a WhatsApp message to the lab. Attach your scan files in the chat.',
  },
  ar: {
    path: '/ar',
    title: 'TDF Digital Lab | معمل أسنان رقمي في المعادي، القاهرة',
    description:
      'TDF Digital Lab هو المعمل الرقمي التابع لـ The Dental Factory في دجلة، المعادي. زيركون مونوليثيك وطبقات، فينير إيماكس، أوفرلاي هايبرد ريزن، حالات الفك الكامل، وخدمة تصميم exocad عن بُعد للعيادات والمعامل.',
  },
};

const ar = {
  heroTitle: 'من أطباء الأسنان، لأطباء الأسنان.',
  heroLead:
    'معمل أسنان رقمي في دجلة، المعادي. نصمّم كل حالة على exocad وننفّذها بخامات نثق بها، ونقدّم خدمة التصميم عن بُعد للعيادات والمعامل.',
  ctaCase: 'أرسل حالة على واتساب',
  ctaDesign: 'اطلب تصميم فقط',
  servicesTitle: 'ماذا نصنع',
  services: [
    ['زيركون مونوليثيك', 'تيجان وجسور وفك كامل من KATANA STML متعدد الطبقات.'],
    ['زيركون وإيماكس بالطبقات', 'هيكل مخروط بدقة وسيراميك يُبنى يدويًا للحالات التجميلية.'],
    ['فينير بورسلين', 'يبدأ بتصميم رقمي للابتسامة توافق عليه قبل التنفيذ.'],
    ['أوفرلاي وأونلاي هايبرد ريزن', 'مخروطة من COLTENE BRILLIANT Crios لترميمات خلفية محافظة.'],
    ['الفك الكامل و All-on-X', 'تصميم كامل على الشاشة قبل أي إنتاج.'],
    ['تصميم CAD عن بُعد', 'أرسل الاسكان واستلم ملفات التصميم جاهزة للخرط أو الطباعة.'],
  ],
  remoteTitle: 'تصميم عن بُعد للعيادات والمعامل',
  remoteLead: 'عندك ماكينة الخرط أو الطابعة ونحن نقوم بالتصميم. أرسل ملفات STL أو PLY من أي مكان واستلم ملفات جاهزة للإنتاج بعد موافقتك على التصميم.',
  remoteSteps: ['أرسل الاسكان على واتساب', 'نصمّم الحالة على exocad', 'تراجع التصميم وتطلب التعديلات', 'تستلم الملفات'],
  whyTitle: 'معمل خرج من داخل عيادة',
  whyText:
    'تأسست The Dental Factory على يد د. طارق صالح، بخبرة أكثر من 30 عامًا في طب الأسنان بالقاهرة. بُني المعمل داخل العيادة ليُصنع كل تاج وفينير تحت إشراف طبيب، واليوم يعمل المعمل نفسه مع أطباء آخرين.',
  contactTitle: 'تواصل معنا',
  contactText: 'شارع 221، دجلة، المعادي، القاهرة',
  fullSite: 'باقي الموقع باللغة الإنجليزية',
};

module.exports = { site, wa, nav, services, steps, remoteSteps, materials, work, faqs, pages, ar };
