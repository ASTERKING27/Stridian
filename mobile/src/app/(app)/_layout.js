import { View } from 'react-native'
import { router, Stack } from 'expo-router'
import { useSession } from '../../lib/session'
import { useTheme } from '../../lib/theme'
import { useBackInView } from '../../lib/useData'
import { Lap, OfflineBar, Screen, Top } from '../../ui'
import { Crashed, LoadError } from '../../ui/States'

// Everything behind sign-in: the tabs, and the pages pushed over them.
export default function AppLayout() {
  const s = useSession()
  const { c } = useTheme()
  if (!s.me && !s.coach) return <Waiting error={s.error} retry={s.refresh} />
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
}

/* Who they are hasn't loaded yet: a slow answer, no connection, or the server is down.
   Every screen in here needs it, so this one stands in for them all. */
function Waiting({ error, retry }) {
  useBackInView(retry)
  return (
    <View style={{ flex: 1 }}>
      {error?.offline && <OfflineBar note="NOTHING LOADED YET" onRetry={retry} />}
      <Screen>
        <Top />
        {error ? <LoadError error={error} onRetry={retry} /> : <Lap size={28} />}
      </Screen>
    </View>
  )
}

// A screen in here that crashes while drawing itself lands on this (States board, 08).
export function ErrorBoundary({ error, retry }) {
  return (
    <Screen fill>
      <Crashed error={error} retry={retry} home={() => router.replace('/')} />
    </Screen>
  )
}
