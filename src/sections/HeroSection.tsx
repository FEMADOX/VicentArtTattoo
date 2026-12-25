import { Pause, Play } from 'lucide-react'
import { useInView } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState } from 'react'
import heroArtist from '@/assets/images/hero-artist.webp'
import { Button } from '@/components/ui/button'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import motionStyles from './ArtistMotion.module.css'

const styles = {
  hero: 'relative isolate overflow-hidden bg-background pb-8 sm:pb-12 md:py-8 max-md:[@media(max-height:620px)]:pb-4 md:[@media(max-height:520px)]:py-2',
  composition:
    'md:mx-auto md:grid md:w-full md:max-w-360 md:grid-cols-[53%_47%] md:items-center md:px-6 lg:px-8',
  photograph:
    'relative mx-auto w-full max-w-[min(100%,39rem,45svh)] md:max-w-[min(100%,max(22rem,calc((100svh-8rem)*0.932)),48rem)] max-md:[@media(max-height:620px)]:max-w-[min(100%,39rem,39svh)] md:[@media(max-height:520px)]:max-w-[min(100%,max(15rem,calc((100svh-6.125rem)*0.932)),48rem)]',
  photographFallback: 'h-24 md:hidden',
  image: 'block h-auto w-full',
  bottomFade:
    'pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-linear-to-b from-transparent via-transparent to-background',
  sideFade:
    'pointer-events-none absolute inset-y-0 left-0 w-[14%] bg-linear-to-r from-background to-transparent',
  oppositeFade:
    'pointer-events-none absolute inset-y-0 right-0 w-[14%] bg-linear-to-l from-background to-transparent md:w-[28%]',
  content:
    'pointer-events-none relative z-10 mx-auto -mt-[clamp(2.45rem,10.5vw,3rem)] flex w-full max-w-7xl flex-col items-center gap-5 px-5 text-center *:pointer-events-auto md:mt-0 md:min-w-0 md:px-4 lg:px-8 max-md:[@media(max-height:620px)]:-mt-8.5 [@media(max-height:700px)]:gap-0',
  contentFallback: 'md:col-span-full',
  logo: 'size-[clamp(7rem,30vw,8.5rem)] object-contain md:size-[clamp(7.5rem,12.5vw,11.25rem)] max-md:[@media(max-height:620px)]:size-24 md:[@media(max-height:520px)]:size-[clamp(4rem,20svh,6rem)]',
  identity:
    'mt-2 flex flex-col items-center md:mt-4 md:[@media(max-height:520px)]:mt-2',
  title:
    'm-0 font-body text-[clamp(2.75rem,8vw,5.5rem)] leading-none font-normal uppercase tracking-[0.02em] md:text-[clamp(2.75rem,6.2vw,5.5rem)] md:[@media(max-height:520px)]:text-[2.75rem]',
  profession:
    'mt-1 font-body text-base text-body sm:mt-2 sm:text-lg md:[@media(max-height:520px)]:mt-1 md:[@media(max-height:520px)]:text-base',
  introduction:
    'mt-1 max-w-[36ch] text-base text-muted-foreground md:[@media(max-height:520px)]:mt-0.5',
  actions:
    'mt-3 flex w-full max-w-88 flex-col items-center gap-2 md:mt-6 md:max-w-[min(22rem,36vw)] md:gap-1 md:[@media(max-height:520px)]:mt-2 md:[@media(max-height:520px)]:gap-0',
  portfolioLink:
    'w-full text-foreground hover:text-foreground no-underline underline-offset-0 relative after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-px after:w-0 after:bg-current after:transition-all after:duration-300 after:content-[""] hover:after:w-[60%] md:hover:after:w-[70%] lg:hover:after:w-[60%]'
}

function ArtistMotion() {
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
      className={styles.hero}
    >
      <div className={styles.composition}>
        {photographFailed ? (
          <div aria-hidden="true" className={styles.photographFallback} />
        ) : (
          <div className={`${styles.photograph} ${motionStyles.portrait}`}>
            <img
              className={styles.image}
              src={heroArtist}
              alt="Vicent working on a tattoo in his studio."
              width={768}
              height={824}
              fetchPriority="high"
              decoding="async"
              onError={() => setPhotographFailed(true)}
            />
            {enabled && <ArtistMotion />}
            <div aria-hidden="true" className={styles.bottomFade} />
            <div aria-hidden="true" className={styles.sideFade} />
            <div aria-hidden="true" className={styles.oppositeFade} />
          </div>
        )}

        <div
          className={`${styles.content} ${photographFailed ? styles.contentFallback : ''}`}
        >
          {!logoFailed && (
            <m.img
              {...intro(0.08)}
              className={styles.logo}
              src="/logo.svg"
              alt=""
              width={908}
              height={900}
              decoding="async"
              onError={() => setLogoFailed(true)}
            />
          )}

          <div className={styles.identity}>
            <m.h1 {...intro(0.14)} className={styles.title}>
              VicentArt
            </m.h1>
            <m.p {...intro(0.2)} className={styles.profession}>
              Tattoo artist · New Port Richey, Florida
            </m.p>
            <m.p {...intro(0.24)} className={styles.introduction}>
              Contact the artist to discuss your idea.
            </m.p>
          </div>

          <m.div {...intro(0.3)} className={styles.actions}>
            <Button asChild size="lg" className="w-full">
              <m.a {...hover} href="#contact">
                Contact the artist
              </m.a>
            </Button>
            <Button asChild variant="link" className={styles.portfolioLink}>
              <m.a href="#portfolio">Explore the portfolio</m.a>
            </Button>
          </m.div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
