import * as m from 'motion/react-m'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import ArtworkGallery from '@/features/portfolio/ArtworkGallery'
import { portfolioWorks } from '@/features/portfolio/data/portfolio-works'
import siteStyles from '@/styles/site'

const PortfolioSection = () => {
  const { reveal } = useSiteMotionContext()

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className={`${siteStyles.section} border-y border-border bg-surface`}
    >
      <div className={siteStyles.container}>
        <div className="mb-12 flex items-end justify-between gap-8 max-[700px]:mb-8 max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-4">
          <m.header {...reveal()}>
            <h2 className={siteStyles.heading} id="portfolio-heading">
              Portfolio
            </h2>
            <p className={`${siteStyles.copy} mt-4`}>
              Explore recorded views in Life movement, then discover the
              photographs in Still tattoos. Choose Play drawing to see how a
              piece takes shape.
            </p>
          </m.header>
        </div>
        <ArtworkGallery works={portfolioWorks} />
      </div>
    </section>
  )
}

export default PortfolioSection
