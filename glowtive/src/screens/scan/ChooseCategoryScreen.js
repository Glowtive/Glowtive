import React, { useState } from 'react';
import ChoiceQuestion from '../setup/ChoiceQuestion';
import { useApp } from '../../context/AppContext';

const OPTIONS = [
  { key: 'cosmetics', label: 'Cosmetics', icon: 'lipstick' },
  { key: 'skincare', label: 'Skincare', icon: 'spa' },
];

// Choose Product Category (Table 19 · Table 57) — the main page.
// The user selects the category of the product before setting allergies and scanning.
// The allergy page is shown only the first time (new user). After that the saved allergies are used
// and can be changed from Profile → My allergies.
export default function ChooseCategoryScreen({ navigation }) {
  const { scanCategory, setScanCategory, user } = useApp();
  const next = () => navigation.navigate(user?.allergySet ? 'ScanUpload' : 'Allergies');
  const [selected, setSelected] = useState(scanCategory ? [scanCategory] : []);

  return (
    <ChoiceQuestion
      title="What are you looking for?"
      options={OPTIONS}
      selected={selected}
      onToggle={(k) => setSelected([k])}                // one category
      onContinue={() => {
        setScanCategory(selected[0]);                    // system saves the selected category
        next();
      }}
      embedded
    />
  );
}
