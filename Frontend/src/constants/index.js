export const myProjects = [
  {
    id: 1,
    title: "Talent Match AI-Powered Resume ATS parser",
    description:
      "An intelligent full-stack Flask and MySQL application that analyzes resumes using Google Gemini AI and ATS algorithms. It evaluates candidate profiles, provides keyword matching, ATS scoring, and actionable suggestions to improve job alignment and hiring success.",
    subDescription: [
      "Built a full-stack web application using Python (Flask) and MySQL for secure resume storage, user authentication, and history tracking.",
      "Integrated Google Gemini AI and NLP techniques to analyze resumes, perform keyword matching, and generate AI-powered improvement suggestions.",
      "Implemented ATS scoring (0–100) with visual feedback including a donut-chart representation for better user insights.",
      "Developed secure authentication with hashed passwords and user profile management (skills, experience, job role, LinkedIn, etc.).",
      "Enabled multi-format resume uploads (PDF & CSV) with parsing to extract skills, education, and work experience.",
      "Designed responsive frontend using HTML, CSS, and JavaScript with dashboard-based history tracking."
    ],
    href: "https://talentmatchai.pythonanywhere.com/",
    logo: "",
    image: "/assets/projects/TalentMatch.png",
    tags: [
      {
        id: 1,
        name: "python",
        path: "/assets/logos/python.svg",
      },
      {
        id: 2,
        name: "Flask",
        path: "/assets/logos/flask.svg",
      },
      {
        id: 3,
        name: "MySQL",
        path: "/assets/logos/mysql.svg",
      },
      {
        id: 4,
        name: "Jinja",
        path: "/assets/logos/jinja.svg",
      },
    ],
  },
  {
    id: 2,
    title: "SprintFlow",
    description:
      "A comprehensive project management solution designed to help teams plan, track, and deliver work efficiently in a fast-paced, collaborative environment",
    subDescription: [
      "Built with simplicity and flexibility in mind, SprintFlow enables teams to manage projects with clarity while maintaining full visibility into progress, priorities, and performance.",
      "Whether you are managing product development, software projects, or cross-functional initiatives, SprintFlow brings structure, transparency, and efficiency to your workflow.",
      "By combining visual task management, effective planning, and actionable insights, SprintFlow empowers teams to collaborate better, move faster, and deliver results with confidence.",
      "Designed to scale, SprintFlow works just as well for small teams as it does for large organizations managing multiple projects simultaneously.",
    ],
    href: "https://sprintflow-wheat.vercel.app/",
    logo: "",
    image: "/assets/projects/SprintFlow.png",
    tags: [
      {
        id: 1,
        name: "Auth0",
        path: "/assets/logos/auth0.svg",
      },
      {
        id: 2,
        name: "React",
        path: "/assets/logos/react.svg",
      },
      {
        id: 3,
        name: "SQLite",
        path: "/assets/logos/sqlite.svg",
      },
      {
        id: 4,
        name: "TailwindCSS",
        path: "/assets/logos/tailwindcss.svg",
      },
    ],
  },
  {
    id: 3,
    title: "Callsy",
    description:
      "Callsy is a modern web-based video communication application",
    subDescription: [
      "Built with React and TypeScript, Callsy delivers a seamless and intuitive video calling experience with a clean, user-friendly interface.",
      "Built using the Stream API, enabling real-time video calls, messaging, and seamless collaboration.",
      "Designed for reliability and ease of use, Callsy delivers high-quality audio and video, secure connections, and smooth communication for teams and individuals alike.",
      "Whether you need to host a quick team meeting, conduct a remote interview, or simply stay connected with friends and family, Callsy provides the tools and performance you need to communicate effectively and confidently.",
    ],
    href: "https://callsy-sand.vercel.app/",
    logo: "",
    image: "/assets/projects/Callsy.png",
    tags: [
      {
        id: 1,
        name: "React",
        path: "/assets/logos/react.svg",
      },
      {
        id: 2,
        name: "TypeScript",
        path: "/assets/logos/typescript.svg",
      },
      {
        id: 3,
        name: "Stream API",
        path: "/assets/logos/stream.svg",
      },
      {
        id: 4,
        name: "TailwindCSS",
        path: "/assets/logos/tailwindcss.svg",
      },
    ],
  },
  {
    id: 4,
    title: "Nivasaq",
    description:
      "Nivasaq is a full-stack property listing web application built with Node.js, Express, MongoDB, and EJS that enables users to discover, create, and manage property listings with ease",
    subDescription: [
      "The platform supports secure user authentication, allowing users to sign up, log in, log out, and reset forgotten passwords through email verification.",
      "Users can explore listings with images, leave reviews, and interact with properties in a clean, server-rendered interface, while features like Cloudinary image uploads and MongoDB Atlas ensure scalability and reliability.",
      "Designed as both a practical product and a learning-focused project, Nivasaq showcases real-world backend and full-stack development concepts such as CRUD operations, session management with Passport.js, email workflows using Nodemailer, and deployment on Render.",
      "It can function as a lightweight Airbnb-style platform, a real estate showcase for small businesses, or a strong portfolio project demonstrating end-to-end web development skills.",
    ],
    href: "https://nivasaq.onrender.com/",
    logo: "",
    image: "/assets/projects/Nivasaq.png",
    tags: [
      {
        id: 1,
        name: "Node.js",
        path: "/assets/logos/nodejs.svg",
      },
      {
        id: 2,
        name: "Express",
        path: "/assets/logos/express.svg",
      },
      {
        id: 3,
        name: "MongoDB",
        path: "/assets/logos/mongodb.svg",
      },
      {
        id: 4,
        name: "EJS",
        path: "/assets/logos/ejs.svg",
      },
    ],
  },
  {
    id: 5,
    title: "WordPress Custom Theme",
    description:
      "A fully customizable WordPress theme optimized for performance and SEO.",
    subDescription: [
      "Developed a responsive WordPress theme using HTML5, CSS3, and JavaScript.",
      "Integrated Tailwind CSS for modern styling and UI enhancements.",
      "Optimized SEO and page speed using Vite.js for fast builds.",
      "Implemented custom widgets and plugin compatibility for extended functionality.",
    ],
    href: "",
    logo: "",
    image: "/assets/projects/wordpress-theme.jpg",
    tags: [
      {
        id: 1,
        name: "WordPress",
        path: "/assets/logos/wordpress.svg",
      },
      {
        id: 2,
        name: "HTML5",
        path: "/assets/logos/html5.svg",
      },
      {
        id: 3,
        name: "CSS3",
        path: "/assets/logos/css3.svg",
      },
      {
        id: 4,
        name: "Vite.js",
        path: "/assets/logos/vitejs.svg",
      },
    ],
  },
  {
    id: 6,
    title: "Online Learning Platform",
    description:
      "A web application that allows users to enroll in courses, watch video lectures, and take quizzes.",
    subDescription: [
      "Built using Blazor WebAssembly for a seamless SPA experience.",
      "Implemented video streaming with Azure Media Services.",
      "Added a quiz system with dynamic question generation and real-time grading.",
      "Integrated Stripe API for secure payment processing.",
    ],
    href: "",
    logo: "",
    image: "/assets/projects/elearning.jpg",
    tags: [
      {
        id: 1,
        name: "Blazor",
        path: "/assets/logos/blazor.svg",
      },
      {
        id: 2,
        name: "Azure",
        path: "/assets/logos/azure.svg",
      },
      {
        id: 3,
        name: "Stripe",
        path: "/assets/logos/stripe.svg",
      },
      {
        id: 4,
        name: "TailwindCSS",
        path: "/assets/logos/tailwindcss.svg",
      },
    ],
  },
];

export const mySocials = [
  {
    name: "WhatsApp",
    href: "",
    icon: "/assets/socials/whatsApp.svg",
  },
  {
    name: "Linkedin",
    href: "",
    icon: "/assets/socials/linkedIn.svg",
  },
  {
    name: "Instagram",
    href: "",
    icon: "/assets/socials/instagram.svg",
  },
];

export const reviews = [
  {
    name: "Jack",
    username: "@jack",
    body: "I've never seen anything like this before. It's amazing. I love it.",
    img: "https://robohash.org/jack",
  },
  {
    name: "Jill",
    username: "@jill",
    body: "I don't know what to say. I'm speechless. This is amazing.",
    img: "https://robohash.org/jill",
  },
  {
    name: "John",
    username: "@john",
    body: "I'm at a loss for words. This is amazing. I love it.",
    img: "https://robohash.org/john",
  },
  {
    name: "Alice",
    username: "@alice",
    body: "This is hands down the best thing I've experienced. Highly recommend!",
    img: "https://robohash.org/alice",
  },
  {
    name: "Bob",
    username: "@bob",
    body: "Incredible work! The attention to detail is phenomenal.",
    img: "https://robohash.org/bob",
  },
  {
    name: "Charlie",
    username: "@charlie",
    body: "This exceeded all my expectations. Absolutely stunning!",
    img: "https://robohash.org/charlie",
  },
  {
    name: "Dave",
    username: "@dave",
    body: "Simply breathtaking. The best decision I've made in a while.",
    img: "https://robohash.org/dave",
  },
  {
    name: "Eve",
    username: "@eve",
    body: "So glad I found this. It has changed the game for me.",
    img: "https://robohash.org/eve",
  },
];