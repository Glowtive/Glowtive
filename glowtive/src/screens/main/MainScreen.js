import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { BottomTabBar } from '../../components';
import ChooseCategoryScreen from '../scan/ChooseCategoryScreen';
import ProfileTab from './ProfileTab';
import { colors } from '../../theme';

// Main page with the bottom bar:
//   Home    → Choose Product Category → Allergies → Smart scanning → ...
//   Scan    → camera directly
//   Profile → profile, edit profile, allergies, history, sign out
export default function MainScreen({ navigation, route }) {
  const [tab, setTab] = useState(route.params?.tab || 'home');

  useEffect(() => {
    if (route.params?.tab) setTab(route.params.tab);
  }, [route.params?.tab]);

  const onChange = (key) => {
    if (key === 'scan') return navigation.navigate('Scanner');
    setTab(key);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && <ChooseCategoryScreen navigation={navigation} />}
        {tab === 'profile' && <ProfileTab navigation={navigation} onBack={() => setTab('home')} />}
      </View>
      <BottomTabBar active={tab} onChange={onChange} />
    </View>
  );
}
