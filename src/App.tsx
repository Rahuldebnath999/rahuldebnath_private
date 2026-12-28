import { useState } from 'react';
import { ProjectPicker, type ProjectId } from './components/ProjectPicker';
import { BouquetProject } from './projects/bouquet/BouquetProject';
import { NewYearProject } from './projects/new-year/NewYearProject';

export function App() {
  // Always starts on the project picker on refresh so both projects are easy to open.
  const [active, setActive] = useState<ProjectId | null>(null);

  if (active === 'bouquet') {
    return <BouquetProject onBack={() => setActive(null)} />;
  }

  if (active === 'new-year') {
    return <NewYearProject onBack={() => setActive(null)} />;
  }

  return <ProjectPicker onSelect={setActive} />;
}

export default App;
