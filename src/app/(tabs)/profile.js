import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { C, s, Screen, Button, Icon } from '../../components/UI';

export default function Profile() {
  const { user, logout } = useApp();
  const router = useRouter();
  const [error, setError] = useState('');

  async function signOut() {
    setError('');
    try {
      await logout();
      router.replace('/');
    } catch (nextError) {
      setError(nextError.message || 'Unable to sign out.');
    }
  }

  return (
    <Screen tab>
      <View>
        <Text style={s.title}>Profile</Text>
        <Text style={s.subtitle}>Your PixelProof account.</Text>
      </View>

      <View style={[s.card, { alignItems: 'center', padding: 24 }]}>
        <View style={[s.iconBox, { width: 72, height: 72, borderRadius: 36 }]}>
          <Icon name="person-outline" size={32} color={C.primary} />
        </View>
        <Text style={[s.h2, { textTransform: 'capitalize' }]}>{user?.name}</Text>
        <Text style={s.subtitle}>{user?.email}</Text>
        <View style={[s.badge, { backgroundColor: C.soft }]}>
          <Text style={{ fontWeight: '700', color: C.primary }}>{user?.role}</Text>
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.h2}>About PixelProof</Text>
        <Text style={s.bodyText}>
          A visual website feedback and bug reporting app.
        </Text>
        <View style={s.divider} />
        <View style={s.between}>
          <Text style={s.subtitle}>Data source</Text>
          <Text style={s.bodyText}>Supabase database and Storage</Text>
        </View>
      </View>

      <Button
        title="Sign out"
        secondary
        icon="log-out-outline"
        onPress={signOut}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Text style={[s.small, { textAlign: 'center' }]}>
        Sign back in as another role to try the other workflow.
      </Text>
    </Screen>
  );
}
