import Image from 'next/image';

export default function Planet() {
  return (
    <Image
      className="planet"
      src="/planet-lunarius.webp"
      alt=""
      width={1760}
      height={1140}
      priority
      unoptimized
    />
  );
}
