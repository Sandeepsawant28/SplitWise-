import { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

interface AnimatedTextProps {
  text: string;
  className?: string;
}

export function AnimatedText({ text, className = "" }: AnimatedTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  });

  const words = text.split(' ');
  const totalLength = text.length;
  let globalIndex = 0;

  return (
    <p ref={ref} className={className}>
      {words.map((word, wordIdx) => {
        const characters = word.split('');
        const wordStartIdx = globalIndex;
        globalIndex += word.length;
        
        if (wordIdx < words.length - 1) {
          globalIndex += 1;
        }

        let charCounter = wordStartIdx;

        return (
          <span key={wordIdx} className="inline-block whitespace-nowrap">
            {characters.map((char, charIdx) => {
              const currentIdx = charCounter;
              charCounter++;
              const start = currentIdx / totalLength;
              const end = (currentIdx + 1) / totalLength;

              return (
                <Character
                  key={charIdx}
                  char={char}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
            
            {wordIdx < words.length - 1 && (
              <Character
                char=" "
                progress={scrollYProgress}
                range={[
                  (wordStartIdx + word.length) / totalLength,
                  (wordStartIdx + word.length + 1) / totalLength
                ]}
              />
            )}
          </span>
        );
      })}
    </p>
  );
}

interface CharacterProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function Character({ char, progress, range }: CharacterProps) {
  const opacity = useTransform(progress, range, [0.2, 1]);

  return (
    <span className="relative inline-block whitespace-pre">
      <span className="opacity-0">{char}</span>
      <motion.span style={{ opacity }} className="absolute left-0 top-0">
        {char}
      </motion.span>
    </span>
  );
}
