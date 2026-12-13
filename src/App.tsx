import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { CalendarScreen } from './screens/Calendar'
import { HomeScreen } from './screens/Home'
import { DriverDetailScreen } from './screens/DriverDetail'
import { TeamDetailScreen } from './screens/TeamDetail'
import { StandingsScreen } from './screens/Standings'
import { RaceDetailScreen } from './screens/RaceDetail'
import { SeasonProvider } from './season'

// Hash routes: works on any static host and inside the installed home-screen app
// without server rewrites.
export default function App() {
  return (
    <SeasonProvider>
      <HashRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<HomeScreen />} />
            <Route path="standings" element={<StandingsScreen />} />
            <Route path="calendar" element={<CalendarScreen />} />
            <Route path="race/:meetingKey" element={<RaceDetailScreen />} />
            <Route path="driver/:number" element={<DriverDetailScreen />} />
            <Route path="team/:name" element={<TeamDetailScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </SeasonProvider>
  )
}
