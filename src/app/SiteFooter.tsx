import { address } from '@/content/site'
import cn from '@/lib/utils'
import siteStyles from '@/styles/site'

type SiteFooterProps = { home: boolean }

const SiteFooter = ({ home }: SiteFooterProps) => (
  <footer
    className={`${siteStyles.container} flex flex-wrap items-center justify-between gap-8 border-t border-border py-12 max-[720px]:flex-col max-[720px]:items-start max-[720px]:py-8`}
  >
    <a className={siteStyles.brand} href={home ? '#home' : '/'}>
      <span className="animated-link-underline">VicentArt</span>
    </a>
    <address className="max-w-[30ch] text-muted-foreground">{address}</address>
    <a
      className={cn(siteStyles.textLink, 'text-base after:hidden')}
      href={home ? '#contact' : '/#contact'}
    >
      <span className="animated-link-underline animated-link-underline-full">
        Contact the artist
      </span>
    </a>
  </footer>
)

export default SiteFooter
