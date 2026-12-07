// Public content only. Fill these fields with approved facts; never put secrets here.
export interface PortfolioProfile {
    name: string; role: string; introduction: string; email: string;
    githubUrl: string; linkedinUrl: string; resumeUrl: string; siteUrl: string;
    skills: string[];
    location: string; availability: string;
    skillGroups: { title: string; skills: string[] }[];
    education: { title: string; organization: string; period: string; summary: string }[];
    experience: { title: string; organization: string; period: string; summary: string }[];
}
export const portfolioProfile: PortfolioProfile = {
    name: 'Odekunbi Victor', role: 'Software Engineer | Full-Stack Developer',
    introduction: 'I build full-stack web applications with JavaScript, TypeScript, React, Next.js, Node.js, and MongoDB. My project work spans real-time messaging, issue tracking, authentication, APIs, and responsive interfaces, with additional experience in React Native and Expo. I completed full-stack software engineering training at SQI College of ICT and hold a bachelor’s degree in Electrical & Electronics Engineering. My background in industrial equipment installation, commissioning, and troubleshooting shapes how I approach technical problems and reliable software.',
    email: 'odekunbivictor2017@gmail.com', githubUrl: 'https://github.com/Aech-V', linkedinUrl: '',
    resumeUrl: '/resume/odekunbi-victor-resume.pdf', siteUrl: 'https://my-portfolio-eta-khaki-85.vercel.app',
    location: 'Nigeria', availability: 'Open to Nigerian, remote international, and relocation opportunities',
    skills: ['JavaScript / TypeScript', 'React / Next.js', 'Node.js / Express', 'REST / GraphQL', 'MongoDB / Firebase', 'Socket.IO / Zustand', 'React Native / Expo', 'Vercel / Render'],
    skillGroups: [
        { title: 'Languages', skills: ['JavaScript', 'TypeScript', 'HTML5', 'CSS3'] },
        { title: 'Frontend', skills: ['React.js', 'Next.js', 'Tailwind CSS', 'Responsive web development'] },
        { title: 'Backend', skills: ['Node.js', 'Express.js', 'REST APIs', 'GraphQL', 'Apollo'] },
        { title: 'Mobile', skills: ['React Native', 'Expo'] },
        { title: 'Databases', skills: ['MongoDB', 'Mongoose', 'Firebase'] },
        { title: 'Authentication and security', skills: ['JWT', 'NextAuth', 'bcrypt', 'WebAuthn / Passkeys', 'OTP authentication'] },
        { title: 'Real-time and state', skills: ['Socket.IO', 'Zustand'] },
        { title: 'Tools and deployment', skills: ['Git', 'GitHub', 'Postman', 'Figma', 'VS Code', 'Vercel', 'Render', 'Cloudinary'] },
    ],
    education: [
        { title: 'Full-Stack Software Engineering', organization: 'SQI College of ICT · Ibadan, Nigeria', period: 'Completed 2026', summary: 'Practical training in frontend and backend application development, database integration, APIs, and software-development workflows.' },
        { title: 'Bachelor’s Degree in Electrical & Electronics Engineering', organization: 'Ladoke Akintola University of Technology (LAUTECH) · Ogbomoso, Nigeria', period: '2016 – August 2023', summary: '' },
    ],
    experience: [
        { title: 'Service Engineer', organization: 'Proxima International Limited', period: 'November 2025 – Present', summary: 'Support installation, commissioning, configuration, and testing of Pakona and Sepfil industrial machines. Diagnose equipment faults and collaborate on repairs and maintenance to restore reliable operation.' },
        { title: 'Line Technician', organization: 'Elixir Global Manufacturing Food Limited · Ibadan, Nigeria', period: 'December 2024 – November 2025', summary: 'Maintained and troubleshot packing-line equipment, supported production setup, and recorded maintenance and repairs. Participated in continuous-improvement activities and followed workplace safety requirements.' },
        { title: 'Teaching Assistant / Assistant Maintenance Officer', organization: 'NobelHouse College · Abeokuta, Nigeria', period: 'January 2024 – October 2024', summary: 'Supported school equipment maintenance and troubleshooting, supervised external repair personnel, and assisted classroom instruction and student management.' },
        { title: 'Electrical Engineering Intern', organization: 'Elixir Global Manufacturing Food Limited · Ibadan, Nigeria', period: 'August 2020 – September 2021', summary: 'Assisted with manufacturing machinery maintenance, fault diagnosis, and electrical repairs while learning preventive and corrective maintenance procedures.' },
    ],
};
export const profileName = portfolioProfile.name || 'Portfolio';
export const profileInitials = portfolioProfile.name
    ? portfolioProfile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
    : 'OS';
