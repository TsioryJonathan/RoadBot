// Plain, serialisable career routes (server and client safe).
export type RouteStep = {
  title: string;
  description: string;
  /** Indicative duration in months. */
  months: number;
  duration: string;
  resources: { name: string; href: string }[];
};
export type Traits = {
  creative: number;
  analytic: number;
  people: number;
  hands: number;
  tech: number;
  steady: number;
};
export type Route = {
  slug: string;
  title: string;
  short: string;
  domain: string;
  accent: string;
  tagline: string;
  description: string;
  forWho: string;
  day: string[];
  prerequisites: string[];
  regulated: boolean;
  traits: Traits;
  resources: { name: string; href: string }[];
  steps: RouteStep[];
};

export const routes: Route[] = [
  {
    "slug": "developpeur-fullstack",
    "title": "Développeur Full Stack",
    "short": "Développement web",
    "domain": "Numérique",
    "accent": "#ffcf1f",
    "tagline": "Passer d’une idée à une application qui tourne en production.",
    "description": "Crée des applications web complètes, du backend au frontend.",
    "forWho": "Tu aimes comprendre comment les choses fonctionnent, résoudre des puzzles et voir ton travail utilisé par de vrais gens.",
    "day": [
      "Écrire et relire du code avec ton équipe",
      "Corriger un bug en démêlant ses causes",
      "Livrer une fonctionnalité et la mettre en ligne"
    ],
    "prerequisites": [
      "HTML/CSS",
      "JavaScript",
      "Bases backend"
    ],
    "regulated": false,
    "traits": {
      "creative": 2,
      "analytic": 3,
      "people": 1,
      "hands": 1,
      "tech": 3,
      "steady": 2
    },
    "resources": [
      {
        "name": "freeCodeCamp Full Stack",
        "href": "https://www.freecodecamp.org/"
      },
      {
        "name": "The Odin Project",
        "href": "https://www.theodinproject.com/"
      }
    ],
    "steps": [
      {
        "title": "HTML & CSS",
        "description": "Bases du web, responsive design",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "MDN HTML",
            "href": "https://developer.mozilla.org/en-US/docs/Web/HTML"
          }
        ]
      },
      {
        "title": "JavaScript",
        "description": "ES6+, DOM, async/await",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "MDN JS Guide",
            "href": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
          }
        ]
      },
      {
        "title": "React & Next.js",
        "description": "Hooks, composants, routing SSR",
        "months": 2,
        "duration": "2 mois",
        "resources": [
          {
            "name": "React Docs",
            "href": "https://reactjs.org/docs/getting-started.html"
          },
          {
            "name": "Next.js Docs",
            "href": "https://nextjs.org/docs"
          }
        ]
      },
      {
        "title": "Node.js & Express",
        "description": "API REST, bases de données, authentification",
        "months": 2,
        "duration": "2 mois",
        "resources": [
          {
            "name": "Node.js Docs",
            "href": "https://nodejs.org/en/docs/"
          },
          {
            "name": "Express Docs",
            "href": "https://expressjs.com/"
          }
        ]
      },
      {
        "title": "Déploiement & CI/CD",
        "description": "Docker, Netlify, Heroku",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Docker Docs",
            "href": "https://docs.docker.com/"
          }
        ]
      }
    ]
  },
  {
    "slug": "designer-ux-ui",
    "title": "Designer UX/UI",
    "short": "Design UX/UI",
    "domain": "Création",
    "accent": "#ff7a59",
    "tagline": "Donner forme à des expériences utiles, claires et agréables.",
    "description": "Conçoit des interfaces et expériences utilisateurs intuitives et attractives.",
    "forWho": "Tu observes les usages, tu as l’œil pour les détails et tu aimes que la beauté serve à quelque chose.",
    "day": [
      "Interroger des utilisateurs pour comprendre leurs blocages",
      "Dessiner et prototyper des écrans",
      "Tester, mesurer, puis recommencer en mieux"
    ],
    "prerequisites": [
      "Bases en design graphique",
      "Notions de web",
      "Sens de l'ergonomie"
    ],
    "regulated": false,
    "traits": {
      "creative": 3,
      "analytic": 2,
      "people": 2,
      "hands": 1,
      "tech": 2,
      "steady": 1
    },
    "resources": [
      {
        "name": "Adobe XD Tutorials",
        "href": "https://helpx.adobe.com/xd/tutorials.html"
      },
      {
        "name": "Figma Learn",
        "href": "https://www.figma.com/learn/"
      },
      {
        "name": "UX Design Courses - Coursera",
        "href": "https://www.coursera.org/specializations/ux-design"
      }
    ],
    "steps": [
      {
        "title": "Bases Design Graphique",
        "description": "Couleurs, typographie, composition",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Canva Design School",
            "href": "https://www.canva.com/learn/design-school/"
          }
        ]
      },
      {
        "title": "UX Research",
        "description": "Comprendre l'utilisateur, tests, persona",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Nielsen Norman Group",
            "href": "https://www.nngroup.com/"
          }
        ]
      },
      {
        "title": "Prototypage & UI",
        "description": "Figma, Adobe XD, wireframes, maquettes",
        "months": 2,
        "duration": "2 mois",
        "resources": [
          {
            "name": "Figma Learn",
            "href": "https://www.figma.com/learn/"
          }
        ]
      },
      {
        "title": "Tests Utilisateurs",
        "description": "Validation et ajustement des interfaces",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Usability.gov",
            "href": "https://www.usability.gov/"
          }
        ]
      },
      {
        "title": "Portfolio & Projets",
        "description": "Créer un portfolio convaincant",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Behance",
            "href": "https://www.behance.net/"
          }
        ]
      }
    ]
  },
  {
    "slug": "ingenieur-cybersecurite",
    "title": "Ingénieur Cybersécurité",
    "short": "Cybersécurité",
    "domain": "Numérique",
    "accent": "#5ad6a0",
    "tagline": "Comprendre les failles pour protéger ce qui compte.",
    "description": "Protège les systèmes informatiques et les données sensibles contre les attaques.",
    "forWho": "Tu es curieux, méthodique, et l’idée de penser comme un attaquant pour mieux défendre te plaît.",
    "day": [
      "Auditer un système et chercher ses points faibles",
      "Surveiller et analyser des alertes",
      "Expliquer les risques à des équipes non techniques"
    ],
    "prerequisites": [
      "Bases en informatique",
      "Connaissances réseaux",
      "Notions de sécurité"
    ],
    "regulated": false,
    "traits": {
      "creative": 1,
      "analytic": 3,
      "people": 1,
      "hands": 1,
      "tech": 3,
      "steady": 2
    },
    "resources": [
      {
        "name": "Cybrary Cybersecurity Path",
        "href": "https://www.cybrary.it/skill-paths/cyber-security/"
      },
      {
        "name": "OWASP",
        "href": "https://owasp.org/"
      },
      {
        "name": "Coursera Intro to Cyber Security",
        "href": "https://www.coursera.org/specializations/intro-cyber-security"
      }
    ],
    "steps": [
      {
        "title": "Bases Informatique",
        "description": "Systèmes, Linux, commandes",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Linux Basics",
            "href": "https://linuxjourney.com/"
          },
          {
            "name": "Computer Networking",
            "href": "https://www.coursera.org/learn/computer-networking"
          }
        ]
      },
      {
        "title": "Réseaux",
        "description": "TCP/IP, HTTP, Firewalls",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Networking Fundamentals",
            "href": "https://www.khanacademy.org/computing/computer-science/internet-intro"
          }
        ]
      },
      {
        "title": "Sécurité Informatique",
        "description": "Chiffrement, vulnérabilités, authentification",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Intro to Cryptography",
            "href": "https://www.coursera.org/learn/crypto"
          }
        ]
      },
      {
        "title": "Pentesting",
        "description": "Tests d’intrusion, outils et méthodologies",
        "months": 2,
        "duration": "2 mois",
        "resources": [
          {
            "name": "Metasploit Guide",
            "href": "https://www.metasploit.com/"
          }
        ]
      },
      {
        "title": "Certifications",
        "description": "CEH, Security+, OSCP",
        "months": 2,
        "duration": "2 mois",
        "resources": [
          {
            "name": "OSCP",
            "href": "https://www.offensive-security.com/pwk-oscp/"
          }
        ]
      }
    ]
  },
  {
    "slug": "chef-de-projet-marketing",
    "title": "Chef de Projet Marketing",
    "short": "Marketing",
    "domain": "Communication",
    "accent": "#ff9ec4",
    "tagline": "Relier une bonne idée aux bonnes personnes, et le prouver par les chiffres.",
    "description": "Planifie et coordonne les campagnes marketing pour maximiser l'impact et la visibilité.",
    "forWho": "Tu aimes convaincre, raconter, coordonner, et tu veux voir l’effet concret de tes décisions.",
    "day": [
      "Cadrer une campagne avec les équipes et les budgets",
      "Analyser les résultats pour ajuster le tir",
      "Travailler avec créatifs, ventes et prestataires"
    ],
    "prerequisites": [
      "Bases en marketing",
      "Compétences en communication",
      "Analyse de données"
    ],
    "regulated": false,
    "traits": {
      "creative": 3,
      "analytic": 2,
      "people": 3,
      "hands": 0,
      "tech": 1,
      "steady": 1
    },
    "resources": [
      {
        "name": "HubSpot Academy",
        "href": "https://academy.hubspot.com/"
      },
      {
        "name": "Coursera Marketing Specialization",
        "href": "https://www.coursera.org/specializations/marketing"
      },
      {
        "name": "Google Digital Garage",
        "href": "https://learndigital.withgoogle.com/digitalgarage"
      }
    ],
    "steps": [
      {
        "title": "Bases Marketing",
        "description": "Principes, études de marché",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Principles of Marketing - Coursera",
            "href": "https://www.coursera.org/learn/principles-of-marketing"
          }
        ]
      },
      {
        "title": "Communication & Branding",
        "description": "Stratégie de marque, message",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Branding Basics - HubSpot",
            "href": "https://blog.hubspot.com/marketing/branding"
          }
        ]
      },
      {
        "title": "Campagnes Marketing",
        "description": "Email, réseaux sociaux, publicité",
        "months": 2,
        "duration": "2 mois",
        "resources": [
          {
            "name": "Google Ads Learning",
            "href": "https://skillshop.exceedlms.com/student/catalog"
          }
        ]
      },
      {
        "title": "Analyse & Optimisation",
        "description": "KPI, analytics, amélioration continue",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "Google Analytics Academy",
            "href": "https://analytics.google.com/analytics/academy/"
          }
        ]
      },
      {
        "title": "Portfolio & Réseautage",
        "description": "Projets, LinkedIn, contacts professionnels",
        "months": 1,
        "duration": "1 mois",
        "resources": [
          {
            "name": "LinkedIn Learning",
            "href": "https://www.linkedin.com/learning/"
          }
        ]
      }
    ]
  },
  {
    "slug": "medecin-generaliste",
    "title": "Médecin Généraliste",
    "short": "Médecine générale",
    "domain": "Santé",
    "accent": "#7ab8ff",
    "tagline": "Apprendre à soigner, accompagner et orienter, sur la durée.",
    "description": "Fournit des soins médicaux primaires et assure le suivi de la santé des patients.",
    "forWho": "Tu es prêt à de longues études pour un métier où l’écoute, la rigueur et la responsabilité comptent chaque jour.",
    "day": [
      "Recevoir des patients et poser un diagnostic",
      "Prescrire, suivre et coordonner avec les spécialistes",
      "Prévenir, informer, accompagner dans le temps"
    ],
    "prerequisites": [
      "Connaissances en sciences",
      "Anatomie et physiologie",
      "Communication avec les patients"
    ],
    "regulated": true,
    "traits": {
      "creative": 0,
      "analytic": 3,
      "people": 3,
      "hands": 2,
      "tech": 1,
      "steady": 3
    },
    "resources": [
      {
        "name": "Khan Academy - Health & Medicine",
        "href": "https://www.khanacademy.org/science/health-and-medicine"
      },
      {
        "name": "Coursera - Medical Courses",
        "href": "https://www.coursera.org/browse/health"
      },
      {
        "name": "WHO Guidelines",
        "href": "https://www.who.int/publications/guidelines"
      }
    ],
    "steps": [
      {
        "title": "Bases Sciences Médicales",
        "description": "Biologie, chimie, anatomie",
        "months": 12,
        "duration": "1 an",
        "resources": [
          {
            "name": "Biology - Khan Academy",
            "href": "https://www.khanacademy.org/science/biology"
          }
        ]
      },
      {
        "title": "Pathologie & Médecine Clinique",
        "description": "Diagnostics, traitements, maladies courantes",
        "months": 24,
        "duration": "2 ans",
        "resources": [
          {
            "name": "MedlinePlus",
            "href": "https://medlineplus.gov/"
          }
        ]
      },
      {
        "title": "Stages & Expérience Clinique",
        "description": "Pratique dans hôpitaux et cliniques",
        "months": 24,
        "duration": "2 ans",
        "resources": [
          {
            "name": "Clinical Rotations - MedEd",
            "href": "https://www.medicalschoolhq.net/clinical-rotations/"
          }
        ]
      },
      {
        "title": "Examen de Certification",
        "description": "Obtenir le diplôme ou licence médicale",
        "months": 12,
        "duration": "1 an",
        "resources": [
          {
            "name": "National Medical Licensing Exam",
            "href": "https://www.usmle.org/"
          }
        ]
      }
    ]
  },
  {
    "slug": "chef-de-cuisine",
    "title": "Chef de Cuisine",
    "short": "Arts culinaires",
    "domain": "Artisanat",
    "accent": "#ffb347",
    "tagline": "Transformer le goût en savoir-faire, puis en équipe.",
    "description": "Dirige la préparation des repas et l’organisation d’une cuisine professionnelle.",
    "forWho": "Tu aimes le geste, le rythme du service et l’idée de rendre les gens heureux par ce que tu prépares.",
    "day": [
      "Préparer, goûter, ajuster, dresser",
      "Tenir le rythme du service avec ta brigade",
      "Gérer les stocks, les coûts et les fournisseurs"
    ],
    "prerequisites": [
      "Bases culinaires",
      "Hygiène et sécurité alimentaire",
      "Créativité et gestion de temps"
    ],
    "regulated": false,
    "traits": {
      "creative": 3,
      "analytic": 1,
      "people": 2,
      "hands": 3,
      "tech": 0,
      "steady": 0
    },
    "resources": [
      {
        "name": "Le Cordon Bleu Courses",
        "href": "https://www.cordonbleu.edu/home/en"
      },
      {
        "name": "MasterClass - Gordon Ramsay",
        "href": "https://www.masterclass.com/classes/gordon-ramsay-teaches-cooking"
      },
      {
        "name": "Food Network Cooking Guides",
        "href": "https://www.foodnetwork.com/how-to"
      }
    ],
    "steps": [
      {
        "title": "Bases Cuisine",
        "description": "Techniques de base, couteaux, sauces",
        "months": 6,
        "duration": "6 mois",
        "resources": [
          {
            "name": "YouTube - Basics Cooking",
            "href": "https://www.youtube.com/results?search_query=cooking+basics"
          }
        ]
      },
      {
        "title": "Techniques Avancées",
        "description": "Cuissons, pâtisserie, plats complexes",
        "months": 12,
        "duration": "1 an",
        "resources": [
          {
            "name": "Le Cordon Bleu Techniques",
            "href": "https://www.cordonbleu.edu/home/en"
          }
        ]
      },
      {
        "title": "Gestion Cuisine & Équipe",
        "description": "Planification, gestion du personnel et commandes",
        "months": 12,
        "duration": "1 an",
        "resources": [
          {
            "name": "Kitchen Management - Coursera",
            "href": "https://www.coursera.org/learn/kitchen-management"
          }
        ]
      },
      {
        "title": "Expérience Professionnelle",
        "description": "Stage et travail en restaurants",
        "months": 6,
        "duration": "6 mois",
        "resources": [
          {
            "name": "Internship Culinary",
            "href": "https://www.internships.com/culinary"
          }
        ]
      }
    ]
  }
];

export const routeBySlug = (slug: string) => routes.find((r) => r.slug === slug);
export const totalMonths = (r: Route) => r.steps.reduce((n, s) => n + s.months, 0);
export function formatMonths(m: number) {
  if (m >= 24) {
    const y = m / 12;
    return `${Number.isInteger(y) ? y : y.toFixed(1).replace(".", ",")} ans`;
  }
  if (m === 12) return "1 an";
  return `${Number.isInteger(m) ? m : m.toFixed(1).replace(".", ",")} mois`;
}
