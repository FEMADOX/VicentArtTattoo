import { Pause, Play } from 'lucide-react'
import { useInView } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState } from 'react'
import heroArtist from '@/assets/images/hero-artist.webp'
import { Button } from '@/components/ui/button'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import motionStyles from './ArtistMotion.module.css'

const ArtistMotion = () => {
  const scene = useRef<HTMLDivElement>(null)
  const inView = useInView(scene)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)

  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  return (
    <>
      <div
        ref={scene}
        aria-hidden="true"
        data-artist-motion=""
        data-paused={paused || hidden || !inView}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className={motionStyles.head}>
          <div />
        </div>
        <div className={motionStyles.hand}>
          <div />
        </div>
        <div className={motionStyles.lamp} />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`absolute bottom-2 left-2 z-20 text-body hover:text-foreground ${motionStyles.control}`}
        aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={() => setPaused(value => !value)}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </Button>
    </>
  )
}

const HeroSection = () => {
  const { enabled, intro, hover } = useSiteMotionContext()
  const [photographFailed, setPhotographFailed] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <section
      id="home"
      aria-label="VicentArt tattoo artist"
      className="relative isolate overflow-hidden bg-background pb-8 max-[22rem]:pb-4 sm:pb-12 md:py-8 max-md:landscape:[@media(max-height:620px)]:pb-4 md:[@media(max-height:520px)]:py-2"
    >
      <div className="md:mx-auto md:grid md:w-full md:max-w-360 md:grid-cols-[53%_47%] md:items-center md:px-6 lg:px-8">
        {photographFailed ? (
          <div aria-hidden="true" className="h-24 md:hidden" />
        ) : (
          <div
            className={`relative mx-auto w-full max-w-[min(85vw,var(--hero-photo-cap,25rem),max(14rem,calc(200vw-26rem)))] max-md:portrait:[--hero-photo-cap:min(25rem,44.5svh)] md:max-w-[min(100%,max(22rem,calc((100svh-8rem)*0.932)),48rem)] max-md:landscape:[@media(max-height:620px)]:max-w-[min(100%,39rem,39svh)] md:[@media(max-height:520px)]:max-w-[min(100%,max(15rem,calc((100svh-6.125rem)*0.932)),48rem)] ${motionStyles.portrait}`}
          >
            <img
              className="block h-auto w-full"
              src={heroArtist}
              alt="Vicent working on a tattoo in his studio."
              width={768}
              height={824}
              fetchPriority="high"
              decoding="async"
              onError={() => setPhotographFailed(true)}
            />
            {enabled && <ArtistMotion />}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-linear-to-b from-transparent via-transparent to-background"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[14%] bg-linear-to-r from-background to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-[14%] bg-linear-to-l from-background to-transparent md:w-[28%]"
            />
          </div>
        )}

        <div
          className={`pointer-events-none relative z-10 mx-auto -mt-[clamp(2.45rem,10.5vw,3rem)] flex w-full max-w-7xl flex-col items-center gap-[clamp(0rem,calc(40vw-9.375rem),1.25rem)] px-5 text-center *:pointer-events-auto max-[22rem]:-mt-8.5 md:mt-0 md:min-w-0 md:gap-5 md:px-4 lg:px-8 max-md:landscape:[@media(max-height:620px)]:-mt-8.5 max-md:landscape:[@media(max-height:700px)]:gap-0 md:[@media(max-height:700px)]:gap-0 ${photographFailed ? 'md:col-span-full' : ''}`}
        >
          {!logoFailed && (
            <m.img
              {...intro(0.08)}
              className="size-[clamp(7rem,30vw,8.5rem)] object-contain max-[22rem]:size-24 md:size-[clamp(7.5rem,12.5vw,11.25rem)] max-md:landscape:[@media(max-height:620px)]:size-24 md:[@media(max-height:520px)]:size-[clamp(4rem,20svh,6rem)]"
              src="/logo.svg"
              alt=""
              width={908}
              height={900}
              decoding="async"
              onError={() => setLogoFailed(true)}
            />
          )}

          <div className="mt-2 flex flex-col items-center md:mt-4 md:[@media(max-height:520px)]:mt-2">
            <m.h1
              {...intro(0.14)}
              className="m-0 font-body text-[clamp(2.75rem,8vw,5.5rem)] leading-none font-normal uppercase tracking-[0.02em] md:text-[clamp(2.75rem,6.2vw,5.5rem)] md:[@media(max-height:520px)]:text-[2.75rem]"
            >
              VicentArt
            </m.h1>
            <m.p
              {...intro(0.2)}
              className="mt-1 font-body text-base text-body sm:mt-2 sm:text-lg md:[@media(max-height:520px)]:mt-1 md:[@media(max-height:520px)]:text-base"
            >
              Tattoo artist · New Port Richey, Florida
            </m.p>
            <m.p
              {...intro(0.24)}
              className="mt-1 max-w-[36ch] text-base text-muted-foreground md:[@media(max-height:520px)]:mt-0.5"
            >
              Contact the artist to discuss your idea.
            </m.p>
          </div>

          <m.div
            {...intro(0.3)}
            className="mt-3 flex w-full max-w-88 flex-col items-center gap-2 md:mt-6 md:max-w-[min(22rem,36vw)] md:gap-1 md:[@media(max-height:520px)]:mt-2 md:[@media(max-height:520px)]:gap-0"
          >
            <Button asChild size="lg" className="w-full">
              <m.a {...hover} href="#contact">
                Contact the artist
              </m.a>
            </Button>
            <Button
              asChild
              variant="link"
              className="w-full text-foreground hover:text-foreground"
            >
              <m.a href="#portfolio">Explore the portfolio</m.a>
            </Button>
          </m.div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
