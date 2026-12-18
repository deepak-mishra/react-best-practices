import { Suspense, use } from 'react'

type Props = { profile: Promise<string>; feed: Promise<string[]> }

function Profile({ profile }: { profile: Promise<string> }) {
  return <h2>{use(profile)}</h2>
}

function Feed({ feed }: { feed: Promise<string[]> }) {
  return (
    <ul>
      {use(feed).map((post) => (
        <li key={post}>{post}</li>
      ))}
    </ul>
  )
}

// Broken: one boundary around the page. The slowest request decides when
// anything shows up, so a 3s feed hides a 50ms profile header.
export function BrokenPage({ profile, feed }: Props) {
  return (
    <Suspense fallback={<p>loading page</p>}>
      <Profile profile={profile} />
      <Feed feed={feed} />
    </Suspense>
  )
}

// Fixed: a boundary per independently useful piece. Start both requests
// above the boundaries (here: the caller passes promises in) so they run in
// parallel instead of as a waterfall.
export function FixedPage({ profile, feed }: Props) {
  return (
    <>
      <Suspense fallback={<p>loading profile</p>}>
        <Profile profile={profile} />
      </Suspense>
      <Suspense fallback={<p>loading feed</p>}>
        <Feed feed={feed} />
      </Suspense>
    </>
  )
}
