import Image from 'next/image';

type LogoProps = {
  /** Use "white" only on dark areas. */
  tone?: 'ink' | 'white';
  /** Sets the size. 48px high unless changed. */
  className?: string;
};

export default function Logo({
  tone = 'ink',
  className = 'h-12 w-auto',
}: LogoProps) {
  return (
    <Image
      src={`/brand/B-chango-${tone}.svg`}
      alt="BC River Atlas"
      width={1235}
      height={160}
      className={className}
    />
  );
}
