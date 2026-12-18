/**
 * Bilingual Translation Dictionary (FA <-> EN) & Page Metadata
 * Zero em-dash copy; concise editorial English matching the Persian portfolio voice.
 */

export type Language = 'fa' | 'en';

export interface PageMetaItem {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  canonical: string;
}

export type PageMetaMap = Record<string, Record<Language, PageMetaItem>>;

export const PAGE_META: PageMetaMap = {
  home: {
    fa: {
      title: 'امین اسماعیل زاده | توسعه دهنده وب و هوش مصنوعی',
      description: 'امین اسماعیل زاده | توسعه دهنده وب و هوش مصنوعی',
      ogTitle: 'امین اسماعیل زاده | توسعه دهنده وب و هوش مصنوعی',
      ogDescription: 'پورتفولیو امین اسماعیل زاده | توسعه دهنده وب و هوش مصنوعی',
      canonical: 'https://aminez.ir/'
    },
    en: {
      title: 'Amin Esmaeilzadeh | Web & AI Developer',
      description: 'Portfolio of Amin Esmaeilzadeh, Web and AI Developer specializing in custom websites, Django backends, and machine learning systems.',
      ogTitle: 'Amin Esmaeilzadeh | Web & AI Developer',
      ogDescription: 'Portfolio of Amin Esmaeilzadeh, Web and AI Developer.',
      canonical: 'https://aminez.ir/en'
    }
  },
  all: {
    fa: {
      title: 'همه پروژه‌ها — آرشیو جامع پروژه‌های منتخب | امین اسماعیل زاده',
      description: 'آرشیو کامل پروژه‌های فول‌استک و هوش مصنوعی امین اسماعیل زاده شامل Lumina، ModStyle، FitPredict، Northwind و Trip OS به همراه جزئیات معماری، سورس‌کد و دموی آنلاین.',
      canonical: 'https://aminez.ir/projects/all.html'
    },
    en: {
      title: 'All Projects | Selected Works Archive - Amin Esmaeilzadeh',
      description: 'Full archive of web and AI projects by Amin Esmaeilzadeh, including Lumina, ModStyle, FitPredict, Northwind, and Trip OS with architecture notes, source code, and live demos.',
      canonical: 'https://aminez.ir/en/projects/all.html'
    }
  },
  lumina: {
    fa: {
      title: 'Lumina | پلتفرم کتابخانه آنلاین — امین اسماعیل زاده',
      description: 'کیس‌استادی و نمایش کامل پروژه Lumina — پلتفرم آنلاین کشف، مدیریت و مطالعه کتاب‌ها با معماری فول‌استک Django REST Framework و فرانت‌اند مدرن و ریسپانسیو.',
      canonical: 'https://aminez.ir/projects/lumina.html'
    },
    en: {
      title: 'Lumina | Online Library Platform - Amin Esmaeilzadeh',
      description: 'Case study and showcase for Lumina, a full-stack online library platform for book discovery, reading tracking, and author archives built with Django REST Framework and responsive frontend architecture.',
      canonical: 'https://aminez.ir/en/projects/lumina.html'
    }
  },
  'mod-style': {
    fa: {
      title: 'MODSTYLE | فروشگاه آنلاین مد و لباس — امین اسماعیل زاده',
      description: 'کیس‌استادی و نمایش کامل پروژه MODSTYLE — فروشگاه آنلاین مد و لباس با تجربه کشف هوشمند محصول، فیلترهای پیشرفته، سبد خرید و معماری فول‌استک Django و فرانت‌اند مدرن.',
      canonical: 'https://aminez.ir/projects/mod-style.html'
    },
    en: {
      title: 'MODSTYLE | Online Fashion Store - Amin Esmaeilzadeh',
      description: 'Case study and showcase for MODSTYLE, a full-stack fashion e-commerce platform with editorial discovery, multi-attribute filtering, shopping cart, and Django REST backend.',
      canonical: 'https://aminez.ir/en/projects/mod-style.html'
    }
  },
  'fit-predict': {
    fa: {
      title: 'FitPredict | پلتفرم هوش مصنوعی پیش‌بینی بیومتریک و تناسب اندام — امین اسماعیل زاده',
      description: 'کیس‌استادی و نمایش کامل پروژه FitPredict — پلتفرم پیش‌بینی و تجویز هوشمند تغذیه و تمرین با شبکه‌های عصبی عمیق، استنتاج زیر ۱۲ میلی‌ثانیه ONNX و مدل چندوظیفه‌ای.',
      canonical: 'https://aminez.ir/projects/fit-predict.html'
    },
    en: {
      title: 'FitPredict | AI Biometric & Fitness Platform - Amin Esmaeilzadeh',
      description: 'Case study and showcase for FitPredict, an AI fitness and nutrition prediction platform powered by multi-task deep neural networks and sub-12ms in-browser ONNX Runtime inference.',
      canonical: 'https://aminez.ir/en/projects/fit-predict.html'
    }
  },
  'project-management': {
    fa: {
      title: 'NORTHWIND | پلتفرم مدیریت پروژه — امین اسماعیل زاده',
      description: 'کیس‌استادی و نمایش کامل پروژه NORTHWIND — ورک‌اسپیس مدرن مدیریت پروژه و همکاری تیمی با معماری فول‌استک Django REST Framework و فرانت‌اند واکنش‌گرا.',
      canonical: 'https://aminez.ir/projects/project-management.html'
    },
    en: {
      title: 'NORTHWIND | Project Management Platform - Amin Esmaeilzadeh',
      description: 'Case study and showcase for NORTHWIND, a collaborative team and project management workspace built with Django REST Framework and a responsive frontend.',
      canonical: 'https://aminez.ir/en/projects/project-management.html'
    }
  },
  'trip-os': {
    fa: {
      title: 'TRIP OS | پلتفرم برنامه‌ریزی سفر — امین اسماعیل زاده',
      description: 'کیس‌استادی و نمایش کامل پروژه TRIP OS — سیستم یکپارچه مدیریت و برنامه‌ریزی سفر با معماری فول‌استک Django REST Framework و فرانت‌اند مدرن.',
      canonical: 'https://aminez.ir/projects/trip-os.html'
    },
    en: {
      title: 'TRIP OS | Travel Planning Platform - Amin Esmaeilzadeh',
      description: 'Case study and showcase for TRIP OS, a unified travel planning and itinerary workspace built with Django REST Framework and a responsive frontend.',
      canonical: 'https://aminez.ir/en/projects/trip-os.html'
    }
  }
};

export const FA_RUNTIME: Record<string, string> = {
  'nav.openMenu': 'منوی ناوبری سایت',
  'nav.closeMenu': 'بستن منوی ناوبری',
  'nav.switchLangLabel': 'تغییر زبان به انگلیسی',
  'nav.switchLangText': 'EN',
  'contact.submit': 'ارسال پیام',
  'contact.sending': 'در حال ارسال پیام...',
  'contact.errName': 'لطفاً نام و نام‌خانوادگی خود را به درستی وارد کنید.',
  'contact.errPhone': 'لطفاً شماره تماس معتبری وارد کنید.',
  'contact.errEmail': 'لطفاً یک آدرس ایمیل معتبر وارد کنید.',
  'contact.errMessage': 'متن پیام شما باید حداقل شامل ۵ نویسه باشد.',
  'contact.errRateLimit': 'تعداد درخواست‌های شما در یک دقیقه بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.',
  'contact.errGeneric': 'متأسفانه در ارسال پیام خطایی رخ داد. لطفاً مجدداً تلاش فرمایید یا مستقیماً ایمیل بزنید.',
  'contact.success': 'پیام شما با موفقیت ثبت شد. به‌زودی با شما تماس خواهم گرفت.',
  'project.backToAll': 'بازگشت به همه پروژه‌ها',
  'project.backToHome': 'بازگشت به صفحه اصلی',
  'project.backToSelectedAria': 'بازگشت به پروژه‌های منتخب',
  'project.breadcrumbsAll': 'همه پروژه‌ها',
  'project.breadcrumbsProjects': 'پروژه‌ها',
  'project.defaultTitle': 'پروژه',
  'project.goToSlide': 'رفتن به اسلاید {n}'
};

export const EN_TRANSLATIONS: Record<string, string> = {
  // Shared Navigation & Chrome
  'nav.logoAria': 'AMIN EZ Logo',
  'nav.mainAria': 'Main navigation',
  'nav.mobileAria': 'Mobile menu',
  'nav.home': 'Home',
  'nav.projects': 'Projects',
  'nav.services': 'Services',
  'nav.about': 'About',
  'nav.contact': 'Contact',
  'nav.mobileContact': 'Get in Touch',
  'nav.cta': "Let's Talk",
  'nav.mobileCta': 'Start a Project',
  'nav.openMenu': 'Open navigation menu',
  'nav.closeMenu': 'Close navigation menu',
  'nav.switchLangLabel': 'Switch language to Persian',
  'nav.switchLangText': 'FA',
  'nav.num01': '01',
  'nav.num02': '02',
  'nav.num03': '03',
  'nav.num04': '04',
  'nav.num05': '05',
  'nav.arrow': '→',
  'social.telegram': 'Telegram',
  'social.github': 'GitHub',
  'social.linkedin': 'LinkedIn',
  'social.email': 'Direct Email',
  'backToTop.aria': 'Back to top',

  // Shared Portfolio Footer (Homepage & All Projects)
  'footer.aria': 'Site footer',
  'footer.bio': 'Amin Esmaeilzadeh, Web & AI Developer',
  'footer.quickLinksAria': 'Quick links',
  'footer.quickLinksTitle': 'Quick Links',
  'footer.linkProjects': 'Selected Projects',
  'footer.linkServices': 'Services & Collaboration',
  'footer.linkSkills': 'Technical Skills',
  'footer.linkExperience': 'Professional Experience',
  'footer.linkAbout': 'About Me',
  'footer.linkContact': 'Contact Me',
  'footer.contactTitle': 'Contact Info',
  'footer.emailLabel': 'Email:',
  'footer.phoneLabel': 'Phone:',
  'footer.locationLabel': 'Location:',
  'footer.locationVal': 'Gorgan, Iran (Remote & On-site)',

  // Master Project Detail Footer
  'mfooter.homeAria': 'Amin Esmaeilzadeh Homepage',
  'mfooter.brandName': 'Amin Esmaeilzadeh',
  'mfooter.bio': 'Web programmer and developer helping businesses and brands stand out through custom web design and engineering.',
  'mfooter.quickLinksTitle': 'Quick Links',
  'mfooter.home': 'Home',
  'mfooter.allProjects': 'All Projects',
  'mfooter.services': 'Services & Collaboration',
  'mfooter.skills': 'Technical Skills',
  'mfooter.about': 'About Me',
  'mfooter.contact': 'Contact Me',
  'mfooter.contactTitle': 'Contact Channels',
  'mfooter.sendBtn': 'Send Message',
  'mfooter.copyright': '© 2026 Amin Esmaeilzadeh. All rights reserved.',

  // Hero Section
  'hero.eyebrow': "Hi, I'm",
  'hero.firstName': 'Amin',
  'hero.lastName': 'Esmaeilzadeh',
  'hero.role': 'Web & AI Developer',
  'hero.bio': 'I help you stand out from the crowd and get noticed by designing and developing a distinctive website tailored to your brand.',
  'hero.ctaStart': 'Start a Project',
  'hero.ctaProjects': 'View Projects',
  'hero.portraitAlt': 'Amin Esmaeilzadeh',

  // Brands Section
  'brands.aria': 'Brands I have collaborated with',
  'brands.titleHtml': 'Proud to collaborate with <span class="brands-title-muted">various brands</span>',
  'brands.marqueeAria': 'Continuous showcase of partner brands and clients',
  'brands.modstyleAlt': 'ModStyle brand logo',
  'brands.armanAlt': 'Arman Group brand logo',
  'brands.parsianAlt': 'Parsian Tech brand logo',
  'brands.mehrAlt': 'Mehr Studio brand logo',
  'brands.valenceAlt': 'Valence Academy brand logo',
  'brands.roastoryAlt': 'Roastory brand logo',

  // Editorial Bridge 1 (Brands -> Projects)
  'bridge1.aria': 'Transition to projects',
  'bridge1.headlineHtml': 'How does <span class="bridge-headline-muted" dir="ltr">AMIN</span> help you grow?',
  'bridge1.copyHtml': 'Across my recent projects, I have built complete web, backend, and AI solutions for <span class="bridge-copy-highlight">brand growth</span>. <span class="bridge-copy-hook">Let me show you why I can make that claim.</span>',

  // Selected Works & Shared Project Cards
  'projects.folderTitle': 'Projects folder',
  'projects.folderAria': 'Selected projects folder',
  'projects.title': 'Selected Projects',
  'projects.viewMore': 'View More',
  'projects.viewProject': 'View Project',

  'card.lumina.badge': 'Project 01',
  'card.lumina.title': 'LUMINA | Online Library',
  'card.lumina.desc': 'An online library platform featuring a personal dashboard, author pages, topic categories, and a dedicated reading mode.',
  'card.lumina.cursor': 'View Lumina',
  'card.lumina.alt': 'LUMINA Online Library',

  'card.modstyle.badge': 'Project 02',
  'card.modstyle.title': 'MODSTYLE | Fashion Store',
  'card.modstyle.desc': 'An online apparel store with a user dashboard, shopping cart, dedicated product detail pages, and multi-attribute filtering.',
  'card.modstyle.cursor': 'View ModStyle',
  'card.modstyle.alt': 'MODSTYLE Online Clothing Store',

  'card.fitpredict.badge': 'Project 03',
  'card.fitpredict.title': 'FITPREDICT | AI Fitness System',
  'card.fitpredict.desc': 'An AI-powered fitness and health platform offering body assessment, personalized workout plans, and tailored nutrition.',
  'card.fitpredict.cursor': 'View FitPredict',
  'card.fitpredict.alt': 'FITPREDICT AI Fitness System',

  'card.northwind.badge': 'Project 04',
  'card.northwind.title': 'NORTHWIND | Project Management',
  'card.northwind.desc': 'A project and team management system featuring task overviews, priority controls, member assignments, and progress tracking.',
  'card.northwind.cursor': 'View Northwind',
  'card.northwind.alt': 'NORTHWIND Project Management Platform',

  'card.tripos.badge': 'Project 05',
  'card.tripos.title': 'TRIP OS | Travel Planning System',
  'card.tripos.desc': 'A travel planning and management platform with a dedicated dashboard, destination hubs, daily schedules, and expense tracking.',
  'card.tripos.cursor': 'View Trip OS',
  'card.tripos.alt': 'TRIP OS Travel Management System',

  // Editorial Bridge 2 (Projects -> Services)
  'bridge2.aria': 'Starting a collaboration',
  'bridge2.headlineHtml': 'No one succeeds and grows<br /><span class="ps-bridge-headline-accent">alone</span> along the way...',
  'bridge2.copy': 'When someone who has walked this path joins your idea, building becomes smoother and the final result reaches a much higher standard.',
  'bridge2.photoAlt': 'Amin Esmaeilzadeh - Collaborating and building digital products',

  // Services & Collaboration Section
  'services.aria': 'Ways to work with me and services',
  'services.iconTitle': 'Ways to collaborate',
  'services.iconAria': 'Collaboration icon',
  'services.iconAlt': 'Collaboration handshake icon',
  'services.title': 'Ways to Collaborate',
  'services.subtitle': 'Choose whichever option fits your project best, and we will build the rest together',
  'services.tablistAria': 'Collaboration categories',
  'services.tabServices': 'My Services',
  'services.tabCollab': 'Collaboration Type',

  'services.s1.tag': 'Server & Database Architecture',
  'services.s1.title': 'Backend Development',
  'services.s1.desc': 'Designing and implementing server-side logic, secure APIs, and databases for scalable web applications and services.',
  'services.s1.f1': 'REST API design and development with Python and Django',
  'services.s1.f2': 'Database architecture and project data modeling',
  'services.s1.f3': 'Secure authentication, query tuning, and server performance',
  'services.s1.cta': 'Collaborate on a Backend Project',

  'services.s2.tag': 'From Concept to Full Delivery',
  'services.s2.title': 'Website Design & Development',
  'services.s2.desc': 'End-to-end implementation of modern corporate, personal, and e-commerce websites with custom UI, smooth motion, and fast loading speeds.',
  'services.s2.f1': 'Custom user interface and experience design (UI/UX)',
  'services.s2.f2': 'Technical SEO structure and high loading speed optimization',
  'services.s2.f3': 'Clean admin panel, deployment, and technical support',
  'services.s2.cta': 'Start a Website Project',

  'services.s3.tag': 'AI & Machine Learning',
  'services.s3.title': 'AI Systems Engineering',
  'services.s3.desc': 'Building machine learning, deep learning, and natural language processing (NLP) models for data analysis, accurate forecasting, and workflow automation.',
  'services.s3.f1': 'Training and deploying Machine Learning and Deep Learning models',
  'services.s3.f2': 'Text analysis, assistant workflows, and NLP pipelines',
  'services.s3.f3': 'Connecting AI models to web apps via fast, scalable APIs',
  'services.s3.cta': 'Request AI Consultation',

  'services.c1.tag': 'Full-Time / Part-Time',
  'services.c1.title': 'Company Role',
  'services.c1.desc': 'If you need someone on your team who can work on-site, remotely, or part-time, we can structure a dependable collaboration around your setup.',
  'services.c1.f1': 'On-site, remote, or hybrid collaboration',
  'services.c1.f2': 'Full-time or part-time based on team needs',
  'services.c1.f3': 'Fast integration into your team workflows and tools',
  'services.c1.cta': 'Get in Touch',

  'services.c2.tag': 'Project-Based',
  'services.c2.title': 'Project-Based Work',
  'services.c2.desc': "Don't need a long-term hire? No problem. Share your project details and I will take it from zero to final delivery, whether an app, dashboard, or website.",
  'services.c2.f1': 'Clear scope definition, timeline, and final delivery',
  'services.c2.f2': 'End-to-end delivery for apps, dashboards, or websites',
  'services.c2.f3': 'Consistent, transparent communication until launch',
  'services.c2.cta': 'Get in Touch',

  'services.c3.tag': 'Creative Team',
  'services.c3.title': 'Join the Team',
  'services.c3.desc': 'Building a creative team full of interesting technical challenges? Send over your brief or opening and let us build great products together.',
  'services.c3.f1': 'Collaboration across frontend and backend roles',
  'services.c3.f2': 'Real-world projects with engaging engineering problems',
  'services.c3.f3': 'Continuous growth alongside a dedicated product team',
  'services.c3.cta': 'Send Resume',

  // Skills Section
  'skills.aria': 'Technical skills',
  'skills.titleHtml': 'Technical <span class="skills-title-muted">Skills</span>',
  'skills.subtitle': 'Tools and technologies I use for interface design, backend engineering, and building machine learning models.',
  'skills.marqueeAria': 'Continuous marquee of technical skill logos',

  // Experience Section
  'exp.aria': 'Professional experience',
  'exp.titleHtml': 'Professional <span class="experience-headline-muted">Experience</span>',
  'exp.lede': 'Here you can explore my work history across web development and AI projects.',
  'exp.e1.idx': '01',
  'exp.e1.role': 'Web Designer & Developer - Mehr Studio',
  'exp.e1.meta': 'Project-Based | Jun 2026 - Aug 2026',
  'exp.e1.summary': 'Designed brand websites and interactive portfolios and built minimal, responsive interfaces with GSAP across 3 projects, driving a 70% lift in CTA click-through rate.',
  'exp.e2.idx': '02',
  'exp.e2.role': 'Machine Learning Developer - Valence Academy',
  'exp.e2.meta': 'Corporate Role | May 2026 - Oct 2026',
  'exp.e2.summary': 'Performed data preprocessing and feature engineering with Python, NumPy, and Pandas, trained Scikit-learn models, and deployed multi-output neural networks behind APIs serving over 5,000 daily predictions.',
  'exp.e3.idx': '03',
  'exp.e3.role': 'E-Commerce Web Developer - ModStyle',
  'exp.e3.meta': 'Freelance | Apr 2025 - Jun 2025',
  'exp.e3.summary': 'Architected an online apparel storefront with dynamic catalog pages, refined the customer buying journey, and built a fast, responsive shopping experience with structured SEO.',
  'exp.e4.idx': '04',
  'exp.e4.role': 'Backend Developer - Parsian Tech',
  'exp.e4.meta': 'Corporate Role | Aug 2024 - Feb 2025',
  'exp.e4.summary': 'Engineered backend services and RESTful APIs with Python, Django, and DRF, optimizing architecture for over 1,500 concurrent users with secure authentication and role-based access control.',
  'exp.e5.idx': '05',
  'exp.e5.role': 'WordPress & Elementor Developer - Roastory',
  'exp.e5.meta': 'Freelance | Apr 2024 - Jul 2024',
  'exp.e5.summary': 'Launched and customized an e-commerce and brand showcase website using WordPress and Elementor, optimizing page speed and technical SEO with ongoing post-launch support.',

  // Editorial Bridge 3 (Experience -> About)
  'bridge3.aria': 'Transition to about me',
  'bridge3.headlineHtml': 'Behind all these projects, who really is <span class="bridge-headline-muted" dir="ltr">AMIN</span>?',
  'bridge3.copyHtml': 'Each of these experiences grew from curiosity, discipline, and care for crafting <span class="bridge-copy-highlight">lasting products</span>. <span class="bridge-copy-hook">Now let me share a closer look at my path and mindset.</span>',

  // About Me Section
  'about.aria': 'About Me',
  'about.portraitAlt': 'Amin Esmaeilzadeh - Software Engineer & UX Designer',
  'about.titleHtml': 'About <span class="about-editorial-title-muted">Me</span>',
  'about.p1': "I'm Mohammad Amin Esmaeilzadeh, and since 2024 I have been professionally active in web design, software engineering, and artificial intelligence. It matters to me that every project has a clear purpose and genuinely solves real needs for users or businesses.",
  'about.p2': 'Outside of programming, sports and reading are important parts of my life. Continuous learning, discipline, and consistency are principles I strive to uphold in both life and work, because I believe building real skills and achieving great results require steady effort and improvement over time.',
  'about.downloadCv': 'Download CV',

  // Decision Comparison Section
  'choice.aria': 'Final decision and collaboration comparison',
  'choice.title': 'Now the choice is yours...',
  'choice.aloneTitle': 'Going it alone',
  'choice.alone1': 'Spending time and budget on repetitive, unstructured designs',
  'choice.alone2': 'Slow performance, messy codebases, and weaker search rankings',
  'choice.alone3': 'Lack of scalable architecture for future business growth',
  'choice.alone4': 'Friction-heavy user experience and lost audience trust',
  'choice.or': 'OR',
  'choice.aminTitle': 'Continuing with AMIN',
  'choice.amin1': 'Custom UI/UX design tailored precisely to your brand identity',
  'choice.amin2': 'Higher business efficiency powered by Machine Learning and AI models',
  'choice.amin3': 'Secure, scalable infrastructure ready for future expansion',
  'choice.amin4': 'Structured delivery, full transparency, and ongoing technical support',
  'choice.cta': "Let's work together!",

  // Contact Section
  'contact.titleHtml': "Have a project in mind or a question? <span class=\"contact-title-gray\">I'd be happy to hear from you.</span>",
  'contact.formTitle': 'Send a Message & Start Working',
  'contact.honeypotLabel': 'Website',
  'contact.nameLabel': 'Full Name',
  'contact.namePlaceholder': 'e.g. Alex Morgan',
  'contact.phoneLabel': 'Phone Number',
  'contact.phonePlaceholder': '+1 555 123 4567',
  'contact.emailLabel': 'Email Address',
  'contact.optional': '(Optional)',
  'contact.emailPlaceholder': 'name@example.com',
  'contact.subjectLabel': 'Subject or Collaboration Type',
  'contact.subjectPlaceholder': 'e.g. Website Design or Backend Development',
  'contact.messageLabel': 'Message',
  'contact.messagePlaceholder': 'Tell me about your project or collaboration idea...',
  'contact.submit': 'Send Message',
  'contact.sending': 'Sending message...',
  'contact.errName': 'Please enter your full name (at least 2 characters).',
  'contact.errPhone': 'Please enter a valid phone number.',
  'contact.errEmail': 'Please enter a valid email address.',
  'contact.errMessage': 'Your message must be at least 5 characters long.',
  'contact.errRateLimit': 'Too many requests in a short period. Please try again in a minute.',
  'contact.errGeneric': 'Something went wrong while sending your message. Please try again or email me directly.',
  'contact.success': 'Your message has been received. I will get back to you shortly.',
  'contact.channelsAria': 'Direct contact information',
  'contact.channelsTitle': 'Direct Channels',
  'contact.directEmailLabel': 'Direct Email',
  'contact.phoneChannelLabel': 'Phone Number',
  'contact.locationChannelLabel': 'Location & Availability',
  'contact.locationChannelVal': 'Gorgan, Iran - Remote & On-site',
  'contact.socialsLabel': 'Social Networks',

  // Shared Project Detail & Archive Chrome
  'project.backToHome': 'Back to Home',
  'project.backToAll': 'Back to All Projects',
  'project.backToSelectedAria': 'Back to Selected Projects',
  'project.breadcrumbsHome': 'Home',
  'project.breadcrumbsProjects': 'Projects',
  'project.breadcrumbsAll': 'All Projects',
  'project.archiveHeroTitle': 'All Projects',
  'project.aboutHeading': 'About the Project',
  'project.techLabel': 'Technologies:',
  'project.galleryHeading': 'Screenshots & Platform Views',
  'project.zoomAria': 'Zoom image',
  'project.prevSlideAria': 'Previous slide',
  'project.nextSlideAria': 'Next slide',
  'project.goToSlide': 'Go to slide {n}',
  'project.closeLightboxAria': 'Close image',
  'project.metaClientLabel': 'Client',
  'project.metaClientPersonal': 'Personal Project',
  'project.metaYearLabel': 'Year',
  'project.metaYear2026': '2026',
  'project.metaCategoryLabel': 'Category',
  'project.metaRoleLabel': 'Role',
  'project.btnLive': 'View Live Demo',
  'project.btnGithub': 'View on GitHub',
  'project.otherHeading': 'Other Projects',
  'project.defaultTitle': 'Project',

  // Project: LUMINA
  'lumina.stageAlt': 'Desktop view and homepage of the Lumina online library platform',
  'lumina.stageZoomAlt': 'Main view of the Lumina platform',
  'lumina.about1': 'Lumina is a full-stack online library platform designed and built to deliver a clean, modern, and responsive reading experience. Throughout development, the focus was on translating editorial layouts into a precise interface across all screen sizes while keeping the codebase modular and maintainable.',
  'lumina.about2': 'This project reflects my engineering approach to building user interfaces: pairing visual polish and attention to detail with clean architecture, full responsiveness, simplicity, and room for long-term growth.',
  'lumina.about3': 'The primary goal was to remove the clutter common in traditional reading platforms and build a direct connection between readers and books, from instant catalog search and topic filters to dedicated author biographies and a personal reading shelf.',
  'lumina.carouselAria': 'Lumina screenshot carousel',
  'lumina.s1.alt': 'Book discovery system in Lumina',
  'lumina.s1.title': 'Real-Time Discovery & Filtering',
  'lumina.s1.desc': 'Fast book search with instant filters by genre, reading duration, and topic category without page reloads.',
  'lumina.s2.alt': 'Author profiles and archive in Lumina',
  'lumina.s2.title': 'Author Profiles & Dedicated Archives',
  'lumina.s2.desc': 'Comprehensive author pages with biographies and two-way links to every book available in the catalog.',
  'lumina.s3.alt': 'Categories and curated collections in Lumina',
  'lumina.s3.title': 'Categories & Curated Collections',
  'lumina.s3.desc': 'Structured subject taxonomy spanning philosophy, classic literature, psychology, and contemporary thought.',
  'lumina.s4.alt': 'Personal dashboard and reading shelf in Lumina',
  'lumina.s4.title': 'Authentication & Personal Reading Shelf',
  'lumina.s4.desc': 'Reading progress tracking, favorite book management, and daily reading streak monitoring.',
  'lumina.s5.alt': 'Responsive design of Lumina across desktop and mobile',
  'lumina.s5.title': '100% Responsive Across All Devices',
  'lumina.s5.desc': 'Adaptive typography, flexible grid layouts, and touch-friendly navigation for phones and tablets.',
  'lumina.infoTitle': 'Lumina | Online Library',
  'lumina.infoDesc': 'A full-stack book discovery and reading platform with modern UI architecture and a decoupled Django RESTful backend.',
  'lumina.infoCategory': 'Full-Stack Web App',

  // Project: MODSTYLE
  'modstyle.stageAlt': 'Desktop view and homepage of the MODSTYLE online fashion store',
  'modstyle.stageZoomAlt': 'Main view of the MODSTYLE platform',
  'modstyle.about1': 'MODSTYLE is a full-stack fashion e-commerce platform built to deliver a clean, modern, and effortless experience for discovering collections, curating personal style, and shopping online. Development focused on turning editorial visuals into a crisp, responsive storefront across every viewport.',
  'modstyle.about2': 'The codebase follows a clean modular structure where a responsive frontend with refined typography and smooth interactions communicates directly with a reliable backend, guiding shoppers smoothly from product discovery to final checkout.',
  'modstyle.about3': 'The main objective was removing friction from online apparel shopping, combining real-time multi-attribute filters (size, color, category, price) and detailed product views with a live shopping cart and unified authentication.',
  'modstyle.carouselAria': 'MODSTYLE screenshot carousel',
  'modstyle.s1.alt': 'Product discovery and fashion collections in MODSTYLE',
  'modstyle.s1.title': 'Visual Discovery & Fashion Collections',
  'modstyle.s1.desc': 'An inviting homepage with visual category blocks and editorial collections for browsing seasonal apparel.',
  'modstyle.s2.alt': 'Catalog and multi-attribute filters in MODSTYLE',
  'modstyle.s2.title': 'Catalog & Multi-Criteria Filtering',
  'modstyle.s2.desc': 'Simultaneous filtering by category, size, color, and price range paired with instant result sorting.',
  'modstyle.s3.alt': 'Dedicated product details page in MODSTYLE',
  'modstyle.s3.title': 'Dedicated Product Detail Pages',
  'modstyle.s3.desc': 'High-resolution product galleries, size and fabric guides, color swatches, stock status, and customer reviews.',
  'modstyle.s4.alt': 'Shopping cart and checkout flow in MODSTYLE',
  'modstyle.s4.title': 'Shopping Cart & Checkout Flow',
  'modstyle.s4.desc': 'Live cart item management, automatic discount and shipping calculations, and a clear step-by-step checkout.',
  'modstyle.infoTitle': 'MODSTYLE | Fashion Store',
  'modstyle.infoDesc': 'A full-stack e-commerce platform featuring smooth product discovery, multi-attribute filtering, and unified architecture for modern fashion retail.',
  'modstyle.infoCategory': 'Online Fashion Store',

  // Project: FITPREDICT
  'fitpredict.stageAlt': 'Desktop view and landing page of the FitPredict AI platform',
  'fitpredict.stageZoomAlt': 'Main view of the FitPredict platform',
  'fitpredict.about1': 'FitPredict is an AI-driven health and fitness platform powered by machine learning and deep neural networks, transforming physiological inputs into tailored nutrition, hydration, and training plans. Its core goal is delivering a data-backed, distraction-free experience for athletes and fitness enthusiasts.',
  'fitpredict.about2': 'At the heart of the system runs a Multi-Task Deep Neural Network (MLP-ResNet hybrid). Personal telemetry inputs (weight, height, age, gender, sleep hours, weekly sessions, and perceived exertion / RPE) are Z-score normalized, projected into a shared latent space, and mapped to simultaneous multi-target regression outputs.',
  'fitpredict.about3': 'A standout engineering feature of FitPredict is running the deep learning model directly in the browser via ONNX Runtime with sub-12ms inference latency. Calibrated on 10,000+ clinical fitness records, this client-side architecture eliminates server round-trip delays while keeping user biometric data private.',
  'fitpredict.carouselAria': 'FitPredict screenshot carousel',
  'fitpredict.s1.alt': 'Personalized biometric plan and target settings in FitPredict',
  'fitpredict.s1.zoomAlt': 'Configuring body metrics and training goals in FitPredict',
  'fitpredict.s1.title': 'Personalized Plan & Biometric Controls',
  'fitpredict.s1.desc': 'Interactive panel for tuning body metrics, sleep duration, weekly frequency, and intensity alongside hypertrophy, metabolic, and cardio goals.',
  'fitpredict.s2.alt': 'Calibrated athlete archetypes in FitPredict',
  'fitpredict.s2.zoomAlt': 'Calibrated athletic presets in FitPredict',
  'fitpredict.s2.title': 'Calibrated Athlete Archetypes',
  'fitpredict.s2.desc': 'Interactive sport presets calibrated to exercise physiology, covering metabolic fat loss, marathon endurance, and strength training.',
  'fitpredict.s3.alt': 'Deep neural network engine and ONNX inference in FitPredict',
  'fitpredict.s3.zoomAlt': 'MLP-ResNet neural architecture and ONNX Runtime in FitPredict',
  'fitpredict.s3.title': 'Deep Neural Engine & ONNX Inference',
  'fitpredict.s3.desc': 'Multi-task MLP-ResNet architecture with residual connections, tensor normalization, and sub-12ms client-side inference for instant recommendations.',
  'fitpredict.infoTitle': 'FitPredict | Biometrics & AI',
  'fitpredict.infoDesc': 'An AI-powered athletic performance and prediction platform converting biometric data into tailored workout and nutrition plans.',
  'fitpredict.infoCategory': 'AI & HealthTech',

  // Project: NORTHWIND
  'northwind.stageAlt': 'Desktop view and landing page of the NORTHWIND project management platform',
  'northwind.stageZoomAlt': 'Main view of the NORTHWIND platform',
  'northwind.about1': 'NORTHWIND is a collaborative workspace for managing projects and tasks, built to simplify team planning and bring clarity to execution. Its interface is designed around a distraction-free experience focused squarely on priorities.',
  'northwind.about2': 'From a software engineering perspective, the platform uses a clean layered architecture pairing a fast frontend with a RESTful API so task statuses, project health indicators, and team updates stay synchronized in real time.',
  'northwind.about3': 'The workspace eliminates tool fragmentation by uniting projects, tasks, schedules, and progress metrics in one place, anchored by statistical dashboards, visual progress bars, and clear task ownership.',
  'northwind.carouselAria': 'NORTHWIND screenshot carousel',
  'northwind.s1.alt': 'Comprehensive dashboard and workspace overview in NORTHWIND',
  'northwind.s1.title': 'Unified Workspace Dashboard',
  'northwind.s1.desc': 'A centralized overview of active projects, open tasks, and upcoming deadlines for rapid prioritization.',
  'northwind.s2.alt': 'Task management and ownership assignment in NORTHWIND',
  'northwind.s2.title': 'Task Management & Ownership',
  'northwind.s2.desc': 'Create and organize tasks with priority levels, due dates, and stage-by-stage tracking from planning to completion.',
  'northwind.s3.alt': 'Dedicated project workspace in NORTHWIND',
  'northwind.s3.title': 'Dedicated Project Workspaces',
  'northwind.s3.desc': 'Focused project views combining task details, health indicators, milestones, and structured task groups.',
  'northwind.s4.alt': 'Team collaboration and progress tracking in NORTHWIND',
  'northwind.s4.title': 'Team Collaboration & Progress Tracking',
  'northwind.s4.desc': 'Manage team members, align on shared deliverables, and monitor weekly execution progress at a glance.',
  'northwind.infoTitle': 'NORTHWIND | Project Management',
  'northwind.infoDesc': 'A centralized project management and team coordination workspace turning complex initiatives into measurable progress.',
  'northwind.infoCategory': 'Project Management Web App',

  // Project: TRIP OS
  'tripos.stageAlt': 'Desktop view and homepage of the TRIP OS travel planning platform',
  'tripos.stageZoomAlt': 'Main view of the TRIP OS platform',
  'tripos.about1': 'TRIP OS is a full-stack platform for planning, organizing, and managing solo or group trips, built around the idea of "less planning, better travel." It brings scattered trip notes, schedules, and logistics together into one cohesive workspace.',
  'tripos.about2': 'Its architecture prioritizes speed, clarity, and mobile readiness on the road: a lightweight client communicates with a Django backend so travelers can log destinations, adjust daily plans, and track budgets without friction.',
  'tripos.about3': 'Instead of jumping between notes, maps, and spreadsheets, travelers get a structured daily timeline, a centralized destination hub, and clear activity organization across every stage of the trip.',
  'tripos.carouselAria': 'TRIP OS screenshot carousel',
  'tripos.s1.alt': 'Unified dashboard and trip overview in TRIP OS',
  'tripos.s1.title': 'Unified Trip Overview Dashboard',
  'tripos.s1.desc': 'A complete summary of trip status, dates, key figures, and quick access to essential travel details.',
  'tripos.s2.alt': 'Daily schedule and precision timeline in TRIP OS',
  'tripos.s2.title': 'Daily Itinerary & Timeline',
  'tripos.s2.desc': 'Organize each day hour by hour with specific activities linked directly to scheduled destinations.',
  'tripos.s3.alt': 'Destination planning and travel hubs in TRIP OS',
  'tripos.s3.title': 'Destination & Stop Management',
  'tripos.s3.desc': 'Track and separate cities, landmarks, and locations alongside personal notes and visit plans.',
  'tripos.s4.alt': 'Travel workspace and activity management in TRIP OS',
  'tripos.s4.title': 'Trip Workspace & Budget Control',
  'tripos.s4.desc': 'Coordinate stays, tickets, expenses, and leisure or business activities in one structured view.',
  'tripos.infoTitle': 'TRIP OS | Travel Planning',
  'tripos.infoDesc': 'An integrated travel planning and management workspace bringing destinations, daily itineraries, and trip logistics into one place.',
  'tripos.infoCategory': 'Travel Planning System'
};
