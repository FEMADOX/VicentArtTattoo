import AboutSection from '@/sections/AboutSection'
import ContactSection from '@/sections/ContactSection'
import HeroSection from '@/sections/HeroSection'
import PortfolioSection from '@/sections/PortfolioSection'
import ProcessSection, { PreparationSection } from '@/sections/ProcessSection'

const HomePage = () => (
  <main
    id="main-content"
    tabIndex={-1}
    className="bg-background text-foreground"
  >
    <HeroSection />
    <PortfolioSection />
    <AboutSection />
    <ProcessSection />
    <PreparationSection />
    <ContactSection />
  </main>
)

export default HomePage
