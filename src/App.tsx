import { useState } from 'react';
import { ProjectPicker, type ProjectId } from './components/ProjectPicker';
import { GlobalMusicPlayer } from './components/GlobalMusicPlayer';
import { BouquetProject } from './projects/bouquet/BouquetProject';
import { NewYearProject } from './projects/new-year/NewYearProject';

export function App() {
  // Always starts on the project picker on refresh so both projects are easy to open.
  const [active, setActive] = useState<ProjectId | null>(null);

  return (
    <>
      {active === 'bouquet' ? (
        <BouquetProject onBack={() => setActive(null)} />
      ) : active === 'new-year' ? (
        <NewYearProject onBack={() => setActive(null)} />
      ) : (
        <ProjectPicker onSelect={setActive} />
      )}
      <GlobalMusicPlayer />
    </>
  );
}

export default App;
