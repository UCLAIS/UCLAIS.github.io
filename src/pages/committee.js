import React from 'react'
import Link from '@docusaurus/Link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { Page, SiteImage, Arrow } from '../components/Society/shared'
import PixelScene from '../components/Society/PixelScene'
import { president, headOfOperations, operations, events } from '../data/committee'
import styles from './committee.module.css'

function Portrait({ member: { name, image } }) {
  if (!image) {
    return (
      <span className={styles.portrait} aria-hidden="true">
        {name.split(' ').map(word => word[0]).join('')}
      </span>
    )
  }
  return (
    <SiteImage
      className={styles.portrait}
      src={`/img/committee/thumbnails/${encodeURIComponent(image.replace(/\.[^.]+$/, '.webp'))}`}
      width="80" height="80" alt=""
    />
  )
}

function MemberName({ member: { name, linkedin } }) {
  return linkedin ? (
    <Link to={linkedin} aria-label={`${name} on LinkedIn`}>
      {name}<FontAwesomeIcon icon={faLinkedin} aria-hidden="true" />
    </Link>
  ) : <span>{name}</span>
}

function Profile({ position, members }) {
  const { course, year } = members[0]
  const sharedCourse = members.every(member => member.course === course && member.year === year)
  return (
    <div className={styles.profile}>
      <div className={styles.portraits}>
        {members.map(member => <Portrait key={member.name} member={member} />)}
      </div>
      <div>
        <div className={styles.name}>
          {members.map(member => <MemberName key={member.name} member={member} />)}
        </div>
        <div className={styles.position}>{position}</div>
        {sharedCourse && course && (
          <div className={styles.course}>{course}{year && <span> · {year}</span>}</div>
        )}
      </div>
    </div>
  )
}

function Team({ team: { title, vp, heads } }) {
  return (
    <section className={styles.team} aria-labelledby={title}>
      <svg className={styles.stem} viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true">
        <path d="M200 0 C200 38 0 16 0 64" />
      </svg>
      <header>
        <h2 id={title}>{title}</h2>
        <p>Reporting to {vp.name}</p>
      </header>
      <ul className={styles.branches}>
        {heads.map(group => <li key={group.position}><Profile {...group} /></li>)}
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
          <div className={styles.president}>
            <Profile position={president.position} members={[president]} />
          </div>
          <svg className={styles.fork} viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M300 0 V60 M300 0 C300 40 0 10 0 60 M300 0 C300 40 600 10 600 60" />
          </svg>
          <ul className={`${styles.leaders} ${styles.branches}`}>
            {[operations.vp, headOfOperations, events.vp].map(member => (
              <li key={member.name}><Profile position={member.position} members={[member]} /></li>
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
