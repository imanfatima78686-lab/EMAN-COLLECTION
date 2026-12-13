import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { CategorySlug, HERO_SLIDES } from '../data/catalog';

interface HeroCarouselProps {
  onSelectCategory: (category: CategorySlug) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ onSelectCategory }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const current = HERO_SLIDES[activeIndex];

  return (
    <section
      aria-label="Featured seasonal collections"
      className="relative w-full h-[460px] sm:h-[520px] lg:h-[580px] overflow-hidden bg-[#EFE5DD]"
    >
      {HERO_SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          aria-hidden={idx !== activeIndex}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            idx === activeIndex ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
          }`}
        >
          <img
            src={slide.image}
            alt={slide.imageAlt}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${slide.objectPosition ?? 'object-center'}`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(249,239,234,0.93) 0%, rgba(249,239,234,0.78) 38%, rgba(249,239,234,0.20) 68%, rgba(249,239,234,0.04) 100%)',
            }}
          />
        </div>
      ))}

      <div className="relative z-10 max-w-[1440px] mx-auto h-full px-12 sm:px-20 lg:px-24 flex items-center">
        <div className="max-w-lg">
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.28em] text-[#8C6239] uppercase mb-3">
            {current.kicker}
          </p>

          <h1 className="font-serif-brand text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[0.04em] text-[#26170E] leading-[1.08] uppercase [text-wrap:balance]">
            {current.title}
          </h1>

          <div className="flex items-center gap-3 my-4 w-36" aria-hidden="true">
            <span className="h-[1px] flex-1 bg-[#8C6239]/60" />
            <Heart className="w-3 h-3 text-[#8C6239] fill-[#8C6239]" />
            <span className="h-[1px] flex-1 bg-[#8C6239]/60" />
          </div>

          <p className="text-sm sm:text-base text-[#4B3B31] leading-relaxed max-w-md mb-7">
            {current.subtitle}
          </p>

          <button
            type="button"
            onClick={() => onSelectCategory(current.targetCategory)}
            className="inline-flex items-center justify-center bg-[#8C6239] hover:bg-[#9E734E] active:scale-[0.99] text-white text-xs font-semibold tracking-[0.2em] uppercase px-8 py-3.5 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26170E] focus-visible:ring-offset-2 whitespace-nowrap"
          >
            {current.ctaLabel}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-[#26170E] shadow-md flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239]"
      >
        <ChevronLeft className="w-5 h-5 stroke-[1.75]" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-[#26170E] shadow-md flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239]"
      >
        <ChevronRight className="w-5 h-5 stroke-[1.75]" />
      </button>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 bg-white/80 backdrop-blur-sm px-3.5 py-2 rounded-full flex items-center gap-2 shadow-sm">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
            className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] ${
              idx === activeIndex ? 'w-7 bg-[#8C6239]' : 'w-2 bg-[#C8BFB6] hover:bg-[#8C6239]/60'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
