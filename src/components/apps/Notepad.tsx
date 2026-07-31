'use client';

export default function Notepad() {
    return (
        <div className="w-full h-full bg-[#1e1e1e] p-4 font-mono text-emerald-400 no-scrollbar select-text overflow-auto">
            <p className="text-white/40 mb-2">// Welcome to the Windows 11 Portfolio State Engine</p>
            <h2 className="text-xl font-bold text-white mb-4">Biography / Core Competencies</h2>
            <p className="text-white/80 mb-4 leading-relaxed">
                I am a software engineer focused on building highly responsive, scalable full-stack ecosystems.
                This portfolio engine leverages rendering layers rather than file routing paradigms to guarantee instant transitions.
            </p>
            <div className="border-t border-white/10 pt-4 mt-4">
                <h3 className="text-white font-bold mb-2">Technical Toolbelt:</h3>
                <ul className="list-disc list-inside text-white/70 space-y-1">
                    <li>Languages: TypeScript, JavaScript, CSS, HTML</li>
                    <li>Frameworks: Next.js, React, Node.js</li>
                    <li>Databases: MongoDB, Firebase</li>
                </ul>
            </div>
        </div>
    );
}