// Pre-encoded assets avoid an image-transform request on a cold deployment.
export default function Wallpaper({ path, className = '' }: { path: string; className?: string }) {
    const light = path.includes('light');
    return <picture className={`pointer-events-none absolute inset-0 block overflow-hidden ${className}`}>
        {light ? <>
            <source media="(max-width: 767px)" srcSet="/wallpapers/win11-light-640.webp" />
            <source media="(max-width: 1440px)" srcSet="/wallpapers/win11-light-1280.webp" />
            <source media="(max-width: 1920px)" srcSet="/wallpapers/win11-light-1920.webp" />
        </> : <source media="(max-width: 767px)" srcSet="/wallpapers/win11-dark-640.webp" />}
        <img src={`/wallpapers/win11-${light ? 'light-2560' : 'dark-736'}.webp`} alt="" width={light ? 2560 : 736} height={light ? 1465 : 1308} decoding="async" className="h-full w-full object-cover" />
    </picture>;
}
