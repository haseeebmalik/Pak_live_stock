import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@package/ui/accordion"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

export function FAQSection() {
  return (
    <Container className="flex flex-col gap-5" id="faq-section">
      <Typography className="text-center" variant="h2">
        FAQ
      </Typography>

      <Accordion
        collapsible
        className="flex w-full flex-col gap-5"
        type="single"
      >
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <Typography variant="h3">
              What question might your users have?
            </Typography>
          </AccordionTrigger>
          <AccordionContent>
            <Typography variant="body">
              Answer questions that your users might have.
            </Typography>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>
            <Typography variant="h3">
              What question might your users have?
            </Typography>
          </AccordionTrigger>
          <AccordionContent>
            <Typography variant="body">
              Answer questions that your users might have.
            </Typography>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
          <AccordionTrigger>
            <Typography variant="h3">
              What question might your users have?
            </Typography>
          </AccordionTrigger>
          <AccordionContent>
            <Typography variant="body">
              Answer questions that your users might have.
            </Typography>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Container>
  )
}
