import { ArrowDownLeft } from 'lucide-react'
import * as motion from 'motion/react-m'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion'
import { bookingChecklist } from '@/content/site'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import siteStyles from '@/styles/site'

const styles = {
  label: 'font-label text-xs leading-relaxed text-muted-foreground',
  panel:
    'border border-border bg-card p-8 [&_:is(h2,h3)]:mb-4 [&_:is(h2,h3)]:text-2xl max-[1000px]:p-6',
  checklist:
    'mt-6 grid list-none gap-4 p-0 [&_li]:flex [&_li]:items-start [&_li]:gap-3 [&_li]:text-lg [&_svg]:mt-1 [&_svg]:text-muted-foreground'
}

const ProcessSection = () => {
  const { reveal } = useSiteMotionContext()

  return (
    <section
      id="process"
      className={`${siteStyles.section} border-y border-border bg-surface`}
      aria-labelledby="process-heading"
    >
      <div className={siteStyles.container}>
        <motion.header {...reveal()} className={siteStyles.sectionIntro}>
          <h2 id="process-heading" className={siteStyles.heading}>
            The studio process
          </h2>
        </motion.header>
        <ol className="grid list-none grid-cols-3 gap-8 p-0 [@media(width<=720px)]:grid-cols-1 [@media(width<=720px)]:gap-6">
          <motion.li {...reveal()} className={styles.panel}>
            <span className={`${styles.label} mb-4 block`}>01</span>
            <h3 className={siteStyles.subheading}>Share your idea</h3>
            <p className="text-base leading-relaxed text-body">
              Send a description of your tattoo, desired size and placement,
              dates that work for you, and budget.
            </p>
          </motion.li>
          <motion.li {...reveal(0.09)} className={styles.panel}>
            <span className={`${styles.label} mb-4 block`}>02</span>
            <h3 className={siteStyles.subheading}>Confirm your appointment</h3>
            <p className="text-base leading-relaxed text-body">
              A deposit is required and is included in your total price. Your
              appointment is confirmed once the deposit is received.
            </p>
          </motion.li>
          <motion.li {...reveal(0.18)} className={styles.panel}>
            <span className={`${styles.label} mb-4 block`}>03</span>
            <h3 className={siteStyles.subheading}>See your design</h3>
            <p className="text-base leading-relaxed text-body">
              Each piece is designed before you arrive and shown to you on your
              appointment date.
            </p>
          </motion.li>
        </ol>
      </div>
    </section>
  )
}

export const PreparationSection = () => {
  const { reveal } = useSiteMotionContext()

  return (
    <section
      id="booking"
      className={`${siteStyles.section} border-b border-border bg-background`}
      aria-labelledby="booking-heading"
    >
      <div className={siteStyles.container}>
        <motion.header {...reveal()} className={siteStyles.sectionIntro}>
          <h2 id="booking-heading" className={siteStyles.heading}>
            Preparation and booking
          </h2>
          <p className={siteStyles.copy}>
            I mostly work by appointment. Here is what to prepare and what to
            expect before booking.
          </p>
        </motion.header>
        <div className="grid grid-cols-2 items-start gap-12 [@media(width<=720px)]:grid-cols-1 [@media(width<=720px)]:gap-8">
          <motion.div {...reveal()} className={styles.panel}>
            <h3 className={siteStyles.subheading}>Before you get in touch</h3>
            <p className={siteStyles.copy}>
              Include these details in your first message.
            </p>
            <ul className={styles.checklist}>
              {bookingChecklist.map(item => (
                <li key={item}>
                  <ArrowDownLeft aria-hidden="true" size={18} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
          <div className="min-w-0">
            <h3 className={`${siteStyles.subheading} mb-4`}>
              Booking questions
            </h3>
            <Accordion type="multiple">
              <AccordionItem value="booking-1">
                <AccordionTrigger>When will I see my design?</AccordionTrigger>
                <AccordionContent>
                  Everything is designed before you arrive and shown to you on
                  your appointment date.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="booking-2">
                <AccordionTrigger>How does the deposit work?</AccordionTrigger>
                <AccordionContent>
                  A deposit is required to confirm your appointment and is
                  applied to the total price of your tattoo.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="booking-3">
                <AccordionTrigger>
                  What if I need to change my appointment?
                </AccordionTrigger>
                <AccordionContent>
                  Deposits are non-refundable. A second deposit is required if
                  you change your appointment day. Please be sure you can make
                  it before booking.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="booking-4">
                <AccordionTrigger>
                  Which payment methods are accepted?
                </AccordionTrigger>
                <AccordionContent>
                  Cash App, Zelle, Apple Pay and Venmo are used for payments.
                  You can also stop by the shop and pay in cash.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        <p className={`${siteStyles.policy} mt-10`}>
          <strong>Before booking:</strong> Deposits are non-refundable. A second
          deposit is required to change your appointment day.
        </p>
      </div>
    </section>
  )
}

export default ProcessSection
