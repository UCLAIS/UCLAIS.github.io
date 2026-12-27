import React from 'react'
import Link from '@docusaurus/Link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { Page, SiteImage, Arrow } from '../components/Society/shared'
import PixelScene from '../components/Society/PixelScene'
import { president, headOfOperations, operations, events } from '../data/committee'
import styles from './committee.module.css'

function Profile({ member }) {
  const { name, position, image, linkedin, course, year } = member
  return (
    <div className={styles.profile}>
      {image ? (
        <SiteImage
          className={styles.portrait}
          src={`/img/committee/thumbnails/${encodeURIComponent(image.replace(/\.[^.]+$/, '.webp'))}`}
          width="72" height="72" alt=""
        />
      ) : (
        <span className={styles.portrait} aria-hidden="true">
          {name.split(' ').map(word => word[0]).join('')}
        </span>
      )}
      <div>
        <div className={styles.name}>
          {linkedin ? (
            <Link to={linkedin} aria-label={`${name} on LinkedIn`}>
              {name} <FontAwesomeIcon icon={faLinkedin} aria-hidden="true" />
            </Link>
          ) : name}
        </div>
        <div className={styles.position}>{position}</div>
        {course && <div className={styles.course}>{course}{year && <span className={styles.year}> · {year}</span>}</div>}
      </div>
    </div>
  )
}

function Team({ team }) {
  const { title, vp, heads } = team
  return (
    <section className={styles.team} aria-labelledby={title}>
      <header>
        <h2 id={title}>{title}</h2>
        <p>Reporting to {vp.name}</p>
      </header>
      <ul>
        {heads.map(member => <li key={member.name}><Profile member={member} /></li>)}
      </ul>
    </section>
  )
}

export default function Committee() {
  return (
    <Page title="Committee" description="Meet the students leading UCL AI Society and the teams reporting to the VPs of Operations and Events.">
      <header className={styles.header}>
        <PixelScene />
        <h1>Our committee</h1>
      </header>
      <div className={styles.chart}>
        <section aria-labelledby="leadership">
          <h2 className="society-sr-only" id="leadership">Leadership</h2>
          <div className={styles.president}><Profile member={president} /></div>
          <ul className={styles.leaders}>
            {[operations.vp, headOfOperations, events.vp].map(member => (
              <li key={member.name}><Profile member={member} /></li>
            ))}
          </ul>
        </section>
        <div className={styles.teams}>
          <Team team={operations} />
          <Team team={events} />
        </div>
        <Link className="society-text-link" to="/about-us/">About the society <Arrow /></Link>
      </div>
    </Page>
  )
}
