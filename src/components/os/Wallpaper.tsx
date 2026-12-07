// The dark JPEG retains EXIF orientation, which its WebP variants lost.
// Keep the pre-encoded light assets to avoid a cold image-transform request.
export default function Wallpaper({ path, className = '' }: { path: string; className?: string }) {
    const light = path.includes('light');
    return <picture className={`pointer-events-none absolute inset-0 block overflow-hidden ${className}`}>
        {light ? <>
            <source media="(max-width: 767px)" srcSet="/wallpapers/win11-light-640.webp" />
            <source media="(max-width: 1440px)" srcSet="/wallpapers/win11-light-1280.webp" />
            <source media="(max-width: 1920px)" srcSet="/wallpapers/win11-light-1920.webp" />
        </> : null}
        <img src={light ? '/wallpapers/win11-light-2560.webp' : '/wallpapers/bloom-dark.jpg'} alt="" width={light ? 2560 : 1308} height={light ? 1465 : 736} decoding="async" className="h-full w-full object-cover" />
    </picture>;
}
