import Image from 'next/image';
import { profileName } from '@/lib/portfolio-profile';

export default function ProfilePhoto({ size = 64, className = '' }: { size?: number; className?: string }) {
    return <Image
        src="/images/odekunbi-victor.png"
        alt={`Portrait of ${profileName}`}
        width={size}
        height={size}
        sizes={`${size}px`}
        className={`shrink-0 object-cover ${className}`}
    />;
}
