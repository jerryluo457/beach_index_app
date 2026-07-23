import { useCallback, useEffect, useState } from 'react'
import BeachCard from '../components/BeachCard.jsx'
import BeachMap from '../components/BeachMap.jsx'
import { fetchBeaches, MOCK } from '../api.js'

/**
 * Home — the dashboard: four cards in a row, full-width map beneath.
 *
 * No recommendation banner and no ranking. Cards render in fixed geographic
 * order, north to south, so a beach doesn't move position between refreshes;
 * each card stands on its own.
 *
 * Home owns the hover state shared by the card row and the map, which is why
 * it lives here rather than inside either component.
 */

const GEOGRAPHIC_ORDER = ['jupiter', 'lake-worth', 'boynton', 'boca']

function orderBeaches(beaches) {
  return [...beaches].sort(
    (a, b) => GEOGRAPHIC_ORDER.indexOf(a.id) - GEOGRAPHIC_ORDER.indexOf(b.id),
  )
}

const STAMP = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})

export default function Home() {
  const [beaches, setBeaches] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [activeId, setActiveId] = useState(null)

  // Extracted from the effect so the error state's Retry button can call it
  // again — waking a sleeping backend usually just needs a second attempt.
  const load = useCallback(() => {
    let cancelled = false
    setStatus('loading')
    setError(null)
    fetchBeaches()
      .then((data) => {
        if (cancelled) return
        setBeaches(orderBeaches(data))
        setStatus('ready')
      })
      .catch((err) => {
        if (cancelled) return
        setError(err.message)
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => load(), [load])

  const lastUpdated = beaches
    .map((b) => b.updated_at)
    .filter(Boolean)
    .sort()
    .at(-1)

  return (
    <div className="shell">
      <header className="masthead">
        <div>
          <p className="masthead__eyebrow">Palm Beach County · Atlantic Coast</p>
          <h1 className="masthead__title">
            Beach <em>Index</em>
          </h1>
        </div>
        <div className="masthead__meta">
          <dl>
            <dt>Reading</dt>
            <dd>{STAMP.format(new Date())}</dd>
          </dl>
          <dl>
            <dt>Last ingest</dt>
            <dd>
              {lastUpdated
                ? new Date(lastUpdated).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—'}
            </dd>
          </dl>
          <dl>
            <dt>Source</dt>
            <dd>{MOCK ? 'Mock fixtures' : 'Live'}</dd>
          </dl>
        </div>
      </header>

      {status === 'loading' && (
        <div className="skeleton-row">
          {[0, 1, 2, 3].map((i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      )}

      {/*
        The backend is a free Hugging Face Space that sleeps when idle and takes
        roughly a minute to wake and load ~900 MB of models. A bare error here
        reads as "this site is broken" when the true state is "it's starting".
        Say so, and offer the retry rather than making people guess.
      */}
      {status === 'error' && (
        <div className="state state--error">
          <p>Couldn’t reach the conditions service — {error}</p>
          <p className="state__hint">
            The backend sleeps when idle and takes about a minute to wake up. If this
            is the first visit in a while, give it a moment and try again.
          </p>
          <button type="button" className="state__retry" onClick={() => load()}>
            Retry
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <div className="card-row">
            {beaches.map((beach, i) => (
              <BeachCard key={beach.id} beach={beach} index={i} onHover={setActiveId} />
            ))}
          </div>

          <div className="section-head">
            <span className="section-head__label">Station map</span>
            <span className="section-head__rule" />
            <span className="section-head__note">{beaches.length} stations · click a marker</span>
          </div>

          <BeachMap beaches={beaches} activeId={activeId} onHover={setActiveId} />
        </>
      )}

      <footer className="footer">
        <span>Sargassum U-Net · SAHI crowd count · NWS &amp; NOAA feeds</span>
        {/* The /upload route still resolves for anyone who knows the URL, but
            it is deliberately not advertised: it is an admin tool, and linking
            it invites strangers to probe the one write endpoint. */}
        <span>Updated hourly during daylight</span>
      </footer>
    </div>
  )
}
