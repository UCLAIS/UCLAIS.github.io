import React from 'react'
import Link from '@docusaurus/Link'
import { Page, Hero, Button, Arrow } from './shared'
import { links } from './content'

const principles = [
  'Never Build for Lethality',
  'Never Use AI to Impersonate a Human',
  'Defend Human Creativity',
  'Welcome Every Student',
  'Ask Anything, Help Anyone',
  'Build, Don’t Regurgitate',
  'Question the Hype',
  'No AI Slop',
]

export default function About() {
  return (
    <Page title="About Us" description="Learn about UCL AI Society, our student-led research and tutorials, and our principles for safe and ethical AI.">
      <Hero
        title="About Us"
        actions={
          <>
            <Button href={links.membership}>Join for £5</Button>
            <Button href="/committee/" secondary>Meet the committee</Button>
          </>
        }
      >
        UCL AI Society is a student community open to every discipline.
        Learn how AI works, build your first model or join a research team.
      </Hero>
      <section className="society-section society-section--first" aria-labelledby="goals-title">
        <h2 id="goals-title">Our goals</h2>
        <div className="society-goals">
          <article>
            <h3>Make AI accessible</h3>
            <p>Our tutorials help students from any background learn the basics of machine learning and practise with code.</p>
            <Link className="society-text-link" to={links.tutorials}>Browse tutorials <Arrow /></Link>
          </article>
          <article>
            <h3>Support student research</h3>
            <p>At Nexus Labs, students form teams to investigate a research question with support from academics and industry mentors.</p>
            <Link className="society-text-link" to={links.nexus}>Explore Nexus Labs <Arrow /></Link>
          </article>
          <article>
            <h3>Open up opportunities</h3>
            <p>Our events and partnerships connect students with researchers and companies for practical experience and career advice.</p>
            <Link className="society-text-link" to={links.opportunities}>See events and opportunities <Arrow /></Link>
          </article>
        </div>
      </section>
      <section className="society-section" aria-labelledby="ethics-title">
        <div className="society-section__intro">
          <h2 id="ethics-title">Safe and ethical AI</h2>
          <p>Who benefits from a system? Where could it fail, and who would be affected? These eight principles guide what we build and how we work together.</p>
        </div>
        <ol className="society-principles">
          {principles.map(principle => <li key={principle}>{principle}</li>)}
        </ol>
      </section>
    </Page>
  )
}
