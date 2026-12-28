import React, { useEffect, useRef, useState } from 'react'
import Head from '@docusaurus/Head'
import Link from '@docusaurus/Link'
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl'
import { useIsomorphicLayoutEffect } from '@docusaurus/theme-common'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { faEnvelope } from '@fortawesome/free-regular-svg-icons'
import { faArrowUp, faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons'
import { Page, SiteImage } from '../components/Society/shared'
import { branches, contacts, leadership, representatives } from '../data/committee'
import s from './committee.module.css'

const [president, ...officers] = leadership
const sections = [
  { id: 'leadership', title: 'Leadership', people: leadership },
  ...branches,
  { id: 'representatives', title: 'Representatives', people: representatives },
]

// Build the search index from the same entries rendered in the chart.
const searchGroups = sections.flatMap((section) => {
  if (!section.teams) return [section]
  return section.teams.map((team) => ({
    id: team.id,
    title: team.title,
    branch: section.title,
    people: [...team.leads, ...team.members],
    email: team.email || section.email,
  }))
})

function thumbnail(image) {
  return '/img/committee/thumbnails/' + encodeURIComponent(image.replace(/\.[^.]+$/, '.webp'))
}

function Portrait({ person: { name, image, zoom, focus } }) {
  const words = name.split(' ')
  return (
    <span className={s.portrait} aria-hidden="true">
      {image ? (
        <SiteImage
          src={thumbnail(image)}
          width="96"
          height="96"
          alt=""
          loading="eager"
          decoding="sync"
          style={{ objectPosition: focus, transform: zoom ? `scale(${zoom})` : undefined }}
        />
      ) : (
        words[0][0] + words[words.length - 1][0]
      )}
    </span>
  )
}

function Email({ address, label, compact = false }) {
  return (
    <a className={s.email} href={`mailto:${address}`} aria-label={`Email ${label} at ${address}`}>
      <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
      {compact ? (
        <>
          <span className={s.address}>{address}</span>
          <span className={s.emailLabel}>Email {label}</span>
        </>
      ) : (
        address
      )}
    </a>
  )
}

function Profile({ person, team, children }) {
  const { name, role, linkedin, responsibility } = person
  const sharedRole = team && role === `${team} Subcommittee` && !responsibility
  return (
    <div className={s.profile}>
      <Portrait person={person} />
      <div className={s.bio}>
        {linkedin ? (
          <a
            href={linkedin}
            className={s.name}
            aria-label={`${name} on LinkedIn`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {name}
            <span className={s.linkedIn}>
              &nbsp;
              <FontAwesomeIcon icon={faLinkedin} aria-hidden="true" />
            </span>
          </a>
        ) : (
          <span className={s.name}>{name}</span>
        )}
        <span className={sharedRole ? 'society-sr-only' : s.role}>
          {role}
          {responsibility && <> · {responsibility}</>}
        </span>
        {children}
      </div>
    </div>
  )
}

function People({ people, team }) {
  return (
    <ul className={s.people}>
      {people.map((person) => (
        <li key={person.name}>
          <Profile person={person} team={team} />
        </li>
      ))}
    </ul>
  )
}

function Leadership() {
  return (
    <section id="leadership" className={s.leadership} aria-labelledby="leaders-title">
      <h2 id="leaders-title">Leadership</h2>
      <div className={s.president}>
        <Profile person={president}>
          <Email address={contacts.president} label="the president" />
        </Profile>
      </div>
      <svg className={s.fork} viewBox="0 0 720 62" preserveAspectRatio="none" aria-hidden="true">
        <g id="leadership-lines">
          <path pathLength="1" d="M360 0 V62" />
          <path pathLength="1" d="M360 0 C360 48 0 10 0 62" />
          <path pathLength="1" d="M360 0 C360 48 720 10 720 62" />
        </g>
        <use href="#leadership-lines" />
      </svg>
      <People people={officers} />
    </section>
  )
}

function Team({ team: { id, title, email, leads, members } }) {
  return (
    <li className={s.team}>
      <h3 className="society-sr-only" id={`team-${id}`}>
        {title}
      </h3>
      <People people={leads} />
      {email && <Email address={email} label={title} compact />}
      {members.length > 0 && (
        <details open className={s.members}>
          <summary>
            <span className={s.preview} aria-hidden="true">
              {members.slice(0, 3).map((person) => (
                <Portrait key={person.name} person={person} />
              ))}
            </span>
            <span className={s.show}>Show {members.length} more</span>
            <span className={s.hide}>
              Hide {members.length} {members.length === 1 ? 'member' : 'members'}
            </span>
            <span className="society-sr-only"> in {title}</span>
            <span className={s.toggle} aria-hidden="true" />
          </summary>
          <People people={members} team={title} />
        </details>
      )}
    </li>
  )
}

function Branch({ id, title, subtitle, count, email, children }) {
  return (
    <details open className={s.branch} id={id}>
      <summary>
        <h2>{title}</h2>
        <span className={s.count}>
          {count} {count === 1 ? 'person' : 'people'}
        </span>
        <span className={s.toggle} aria-hidden="true" />
      </summary>
      <div className={s.meta}>
        <span>{subtitle}</span>
        {email && <Email address={email} label={title} />}
      </div>
      {children}
    </details>
  )
}

function normalise(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function matches(section, person, query) {
  const aliases = person.role === 'First Year Representative' ? 'FYR' : ''
  const fields = [person.name, person.role, person.responsibility, aliases, section.title, section.branch]
  const searchable = normalise(fields.join(' '))
  return query.every((word) => searchable.includes(word))
}

function resultEmail(group) {
  // A search for one officer should lead to the inbox they look after.
  if (group.people.length === 1) {
    const [person] = group.people
    if (person === president) return contacts.president
    return branches.find((branch) => branch.vp === person)?.email || group.email
  }
  return group.email
}

function Results({ query, clear }) {
  const words = normalise(query).split(' ').filter(Boolean)
  const groups = searchGroups
    .map((section) => ({
      ...section,
      people: words.length ? section.people.filter((person) => matches(section, person, words)) : [],
    }))
    .filter((section) => section.people.length)
  const total = groups.reduce((sum, group) => sum + group.people.length, 0)
  const emails = groups.map(resultEmail)

  return (
    <div className={s.results}>
      <div className={s.tools}>
        <span role="status">{total === 1 ? '1 person' : `${total} people`} found</span>
        <button type="button" onClick={clear}>
          Show everyone
        </button>
      </div>
      {!total && <p>Try a different name, role or team.</p>}
      {groups.map((group, index) => (
        <section key={group.id}>
          <div className={s.teamHeading}>
            <h2>{group.title}</h2>
            {emails[index] && emails.indexOf(emails[index]) === index && (
              <Email
                address={emails[index]}
                label={group.people.length === 1 ? group.people[0].role : group.title}
              />
            )}
          </div>
          <People people={group.people} team={group.title} />
        </section>
      ))}
    </div>
  )
}

export default function Committee() {
  const { withBaseUrl } = useBaseUrlUtils()
  const chart = useRef(null)
  const search = useRef(null)
  const [query, setQuery] = useState('')
  const [allOpen, setAllOpen] = useState(true)
  const filtering = !!query.trim()

  // Apply the compact default once. Resizing must preserve the visitor's choices.
  useIsomorphicLayoutEffect(() => {
    if (window.matchMedia('(max-width: 996px)').matches) {
      chart.current.querySelectorAll('details details').forEach((team) => {
        team.open = false
      })
      setAllOpen(false)
    }
  }, [])

  useEffect(() => {
    function shortcut(event) {
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target.closest('input, textarea, select, [contenteditable]')
      )
        return
      event.preventDefault()
      search.current.focus()
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])

  function clear() {
    setQuery('')
    search.current.focus()
  }

  function toggleAll() {
    chart.current.querySelectorAll('details').forEach((panel) => {
      panel.open = !allOpen
    })
  }

  function jump(event) {
    const target = document.getElementById(event.currentTarget.hash.slice(1))
    if (target.tagName === 'DETAILS') {
      target.open = true
      target.querySelector('summary').focus({ preventScroll: true })
    }
  }

  return (
    <Page
      title="Committee"
      description="Meet the students running UCL AI Society. Find a committee member, team or student representative."
    >
      <Head>
        {leadership
          .filter((person) => person.image)
          .map(({ image }) => (
            <link key={image} rel="preload" as="image" href={withBaseUrl(thumbnail(image))} />
          ))}
      </Head>
      <div className={s.directory} id="committee">
        <header className={s.header}>
          <div>
            <h1>Our committee</h1>
            <div className={s.enquiries}>
              General enquiries
              <Email address={contacts.general} label="UCL AI Society" />
            </div>
          </div>
          <div role="search" className={s.search}>
            <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
            <input
              type="search"
              ref={search}
              value={query}
              placeholder="Find a person or team"
              aria-label="Search committee by name, role or team"
              aria-keyshortcuts="/"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') clear()
              }}
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={clear}>
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </button>
            ) : (
              <kbd aria-hidden="true">/</kbd>
            )}
          </div>
        </header>
        {filtering && <Results query={query} clear={clear} />}
        <div hidden={filtering}>
          <nav className={s.tools} aria-label="Committee teams">
            <a className={s.up} href="#committee" aria-label="Back to search and leadership">
              <FontAwesomeIcon icon={faArrowUp} aria-hidden="true" />
            </a>
            {sections.map(({ id, title }) => (
              <a key={id} href={`#${id}`} onClick={jump} aria-label={title}>
                {id === 'representatives' ? (
                  <>
                    <span className={s.long}>{title}</span>
                    <span className={s.short}>Reps</span>
                  </>
                ) : (
                  title
                )}
              </a>
            ))}
            <button type="button" onClick={toggleAll}>
              <span className={s.toggle} data-open={allOpen} aria-hidden="true" />
              {allOpen ? 'Collapse all' : 'Expand all'}
            </button>
          </nav>
          <div
            ref={chart}
            className={s.chart}
            onToggleCapture={() => setAllOpen(!chart.current.querySelector('details:not([open])'))}
          >
            <Leadership />
            <div className={s.branches}>
              {branches.map(({ id, vp, title, teams, email }) => (
                <Branch
                  key={id}
                  id={id}
                  title={title}
                  subtitle={`Reports to ${vp.name}`}
                  email={email}
                  count={teams.reduce((sum, team) => sum + team.leads.length + team.members.length, 0)}
                >
                  <ul className={s.teams}>
                    {teams.map((team) => (
                      <Team key={team.id} team={team} />
                    ))}
                  </ul>
                </Branch>
              ))}
            </div>
            <Branch
              id="representatives"
              title="Student representatives"
              count={representatives.length}
              subtitle="Report directly to the leadership team"
            >
              <People people={representatives} />
            </Branch>
          </div>
        </div>
        <nav className={s.footer} aria-label="Committee navigation">
          <Link to="/about-us/">About the society</Link>
          <a href="#committee">
            Back to top <FontAwesomeIcon icon={faArrowUp} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </Page>
  )
}
