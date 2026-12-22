import { useEffect, useState } from 'react'
import { RefreshControl, View } from 'react-native'
import { router } from 'expo-router'
import { forgetReport, useReport } from '../../lib/report'
import { contextLine, useSession } from '../../lib/session'
import { useTheme } from '../../lib/theme'
import { useBackInView } from '../../lib/useData'
import { Btn, Eyebrow, OfflineBar, Placeholder, Screen, Top } from '../../ui'
import ReportHome, { ReportWaiting } from '../../report/ReportHome'
import { LoadError } from '../../ui/States'

// My report: read-only, and only once the coach has verified them.
export default function Report({ go, active }) {
  const s = useSession()
  const verified = s.me?.student?.status === 'verified'
  useEffect(() => { if (!verified) forgetReport() }, [verified])     // verified again, it's a new one
  return verified ? <Verified active={active} /> : (
    <Screen bottom={110}>
      <Top context={contextLine(s)} />
      <ReportWaiting status={s.me?.student?.status} />
      <Btn kind="secondary" label="Finish your profile meanwhile" onPress={() => go('profile')} />
      <Btn kind="text" label="Send a drill video" onPress={() => router.push('/videos')} />
    </Screen>
  )
}

function Verified({ active }) {
  const s = useSession()
  const { c } = useTheme()
  const { data, error, reload } = useReport()
  useBackInView(reload, active)
  const [refreshing, setRefreshing] = useState(false)
  const refresh = async () => { setRefreshing(true); await reload(); setRefreshing(false) }
  return (
    <View style={{ flex: 1 }}>
      {error?.offline && <OfflineBar note={data ? 'SHOWING WHAT WAS LOADED' : 'NOTHING LOADED YET'} onRetry={refresh} />}
      <Screen bottom={110}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.ink}
                                              colors={[c.ink]} progressBackgroundColor={c.bg} />}>
        <Top context={contextLine(s)} />
        {error?.offline && <View style={{ height: 40 }} />}
        <LoadError error={error} onRetry={refresh} hasData={!!data} />
        {!data && !error && <Loading />}
        {data && <ReportHome data={data} />}
      </Screen>
    </View>
  )
}

function Loading() {
  return (
    <View style={{ gap: 12 }}>
      <Eyebrow>LOADING</Eyebrow>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Placeholder h={34} w={180} delay={60} /><Placeholder h={30} w={48} delay={90} /></View>
      <Placeholder h={12} delay={140} /><Placeholder h={12} w="80%" delay={170} />
      <Placeholder h={222} delay={240} style={{ marginTop: 8 }} />
    </View>
  )
}
