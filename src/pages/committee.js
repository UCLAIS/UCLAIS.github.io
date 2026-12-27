import React, { useRef, useState } from 'react'
import Link from '@docusaurus/Link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { faEnvelope } from '@fortawesome/free-regular-svg-icons'
import { faArrowDown, faArrowUp, faChevronDown } from '@fortawesome/free-solid-svg-icons'
import { Page, SiteImage, Arrow } from '../components/Society/shared'
import PixelScene from '../components/Society/PixelScene'
import { president, headOfOperations, operations, events } from '../data/committee'
import styles from './committee.module.css'

const teams = [operations, events]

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

function Email({ address, label, compact = false }) {
  return (
    <a
      className={compact ? styles.mailIcon : styles.email}
      href={`mailto:${address}`}
      aria-label={`Email ${label} at ${address}`}
      title={address}
    >
      <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
      {!compact && address}
    </a>
  )
}

function Profile({ position, members, email, teamEmail }) {
  const { course, year } = members[0]
  const sharedCourse = members.every(member => member.course === course && member.year === year)
  return (
    <div className={styles.profile}>
      <div className={styles.portraits}>
        {members.map(member => <Portrait key={member.name} member={member} />)}
      </div>
      <div className={styles.bio}>
        <div className={styles.name}>
          {members.map(member => <MemberName key={member.name} member={member} />)}
        </div>
        <div className={styles.position}>{position}</div>
        {sharedCourse && course && (
          <div className={styles.course}>{course}{year && <span> · {year}</span>}</div>
        )}
        {email && <Email address={email} label={position} />}
      </div>
      {!email && teamEmail && <Email address={teamEmail} label={position} compact />}
    </div>
  )
}

function Chevron() {
  return <FontAwesomeIcon icon={faChevronDown} className={styles.chevron} aria-hidden="true" />
}

function Subcommittee({ group, inbox, onToggle }) {
  const { title, members, email = inbox } = group
  if (!members.length) return null
  return (
    <details className={styles.subcommittee} onToggle={onToggle}>
      <summary>{title} ({members.length}) <Chevron /></summary>
      {email && <Email address={email} label={title} />}
      <ul>
        {members.map(member => (
          <li key={member.name}><Profile position={member.position} members={[member]} /></li>
        ))}
      </ul>
    </details>
  )
}

function Team({ team: { title, vp, heads, email }, onToggle }) {
  return (
    <section className={styles.team} aria-labelledby={title}>
      <svg className={styles.stem} viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true">
        <path d="M200 0 C200 38 0 16 0 64" />
      </svg>
      <details open onToggle={onToggle}>
        <summary id={title.toLowerCase()}>
          <h2 id={title}>{title}<Chevron /></h2>
        </summary>
        <div className={styles.teamMeta}>
          <span>Reporting to {vp.name}</span>
          {email && <Email address={email} label={title} />}
        </div>
        <ul className={styles.branches}>
          {heads.map(group => (
            <li key={group.position}>
              <Profile {...group} teamEmail={email} />
              {group.subcommittees?.map(subcommittee => (
                <Subcommittee
                  key={subcommittee.title}
                  group={subcommittee}
                  inbox={group.email || email}
                  onToggle={onToggle}
                />
              ))}
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}

export default function Committee() {
  const chart = useRef(null)
  const [allOpen, setAllOpen] = useState(() =>
    !teams.some(team => team.heads.some(head => head.subcommittees?.some(group => group.members.length)))
  )

  function syncToggle() {
    setAllOpen(!chart.current.querySelector('details:not([open])'))
  }

  function toggleAll() {
    chart.current.querySelectorAll('details').forEach(panel => {
      panel.open = !allOpen
    })
  }

  function openTeam(event) {
    const summary = document.getElementById(event.currentTarget.hash.slice(1))
    summary.closest('details').open = true
    summary.focus({ preventScroll: true })
  }

  return (
    <Page title="Committee" description="Meet the students leading UCL AI Society and contact our Operations and Events teams.">
      <header className={styles.header} id="committee">
        <PixelScene />
        <h1>Our committee</h1>
        <nav className={styles.shortcuts} aria-label="Committee teams">
          {teams.map(({ title }) => (
            <a key={title} href={`#${title.toLowerCase()}`} onClick={openTeam}>
              {title} <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
            </a>
          ))}
          <button type="button" onClick={toggleAll}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
        </nav>
      </header>
      <div className={styles.chart} ref={chart}>
        <section aria-labelledby="leadership">
          <h2 className="society-sr-only" id="leadership">Leadership</h2>
          <div className={styles.president}>
            <Profile position={president.position} members={[president]} email={president.email} />
          </div>
          <svg className={styles.fork} viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M300 0 V60 M300 0 C300 40 0 10 0 60 M300 0 C300 40 600 10 600 60" />
          </svg>
          <ul className={`${styles.leaders} ${styles.branches}`}>
            {[operations.vp, headOfOperations, events.vp].map(member => (
              <li key={member.name}>
                <Profile position={member.position} members={[member]} email={member.email} />
              </li>
            ))}
          </ul>
        </section>
        <div className={styles.teams}>
          {teams.map(team => <Team key={team.title} team={team} onToggle={syncToggle} />)}
        </div>
        <nav className={styles.footer} aria-label="Committee navigation">
          <Link className="society-text-link" to="/about-us/">About the society <Arrow /></Link>
          <a className="society-text-link" href="#committee">Back to top <FontAwesomeIcon icon={faArrowUp} /></a>
        </nav>
      </div>
    </Page>
  )
}
