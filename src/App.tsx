import { useState } from 'react';
import { ProjectPicker, type ProjectId } from './components/ProjectPicker';
import { GlobalMusicPlayer } from './components/GlobalMusicPlayer';
import { BouquetProject } from './projects/bouquet/BouquetProject';
import { NewYearProject } from './projects/new-year/NewYearProject';

export function App() {
  // Always starts on the project picker on refresh so both projects are easy to open.
  const [active, setActive] = useState<ProjectId | null>(null);
  const [nyUnlocked, setNyUnlocked] = useState(false);

  const handleSelect = (id: ProjectId) => {
    setActive(id);
  };

  return (
    <>
      {active === 'bouquet' ? (
        <BouquetProject onBack={() => setActive(null)} />
      ) : active === 'new-year' ? (
        <NewYearProject
          onBack={() => {
            setNyUnlocked(false);
            setActive(null);
          }}
          onUnlockedChange={setNyUnlocked}
        />
      ) : (
        <ProjectPicker onSelect={handleSelect} />
      )}
      <GlobalMusicPlayer enabled={active === 'new-year' && nyUnlocked} />
    </>
  );
}

export default App;
