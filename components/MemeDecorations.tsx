'use client';

import AnimatedMemeImage from './AnimatedMemeImage';

export default function MemeDecorations() {
  return (
    <>
      {/* Floating coins in top right */}
      <div className="fixed top-20 right-20 z-0 opacity-30 pointer-events-none hidden lg:block">
        <AnimatedMemeImage
          src="/images/other/falling_coins.png"
          alt="Falling coins"
          width={150}
          height={150}
          animation="float"
          delay={500}
        />
      </div>

      {/* Greeting duck in top left */}
      <div className="fixed top-32 left-32 z-0 opacity-25 pointer-events-none hidden xl:block">
        <AnimatedMemeImage
          src="/images/other/Greeting.png"
          alt="Greeting duck"
          width={180}
          height={180}
          animation="bounce"
          delay={1000}
        />
      </div>

      {/* Cigar puff in bottom left */}
      <div className="fixed bottom-32 left-24 z-0 opacity-20 pointer-events-none hidden lg:block">
        <AnimatedMemeImage
          src="/images/other/Cigar_Puff.png"
          alt="Cigar puff"
          width={140}
          height={140}
          animation="pulse"
          delay={1500}
        />
      </div>

      {/* Counting cash in bottom right */}
      <div className="fixed bottom-40 right-32 z-0 opacity-25 pointer-events-none hidden xl:block">
        <AnimatedMemeImage
          src="/images/other/Counting_Cash.png"
          alt="Counting cash"
          width={160}
          height={160}
          animation="float"
          delay={2000}
        />
      </div>
    </>
  );
}

