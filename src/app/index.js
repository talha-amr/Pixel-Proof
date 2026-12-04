import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { C, s, Screen, Brand, Button, Field, Icon } from '../components/UI';

const roles = ['Admin', 'Client'];

export default function AccountAccess() {
  const router = useRouter();
  const { login } = useApp();
  const [role, setRole] = useState('Admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function continueToProjects(selectedRole, selectedEmail = email) {
    login(selectedEmail, selectedRole);
    router.replace('/(tabs)/projects');
  }

  function submit() {
    if (!email.trim().includes('@') || password.length < 4) {
      setError('Enter an email and a password of at least 4 characters.');
      return;
    }
    setError('');
    continueToProjects(role);
  }

  return (
    <Screen>
      <Brand />
      <View style={s.hero}>
        <View style={s.between}>
          <Text style={{ color: '#BDB9FF', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 }}>VISUAL FEEDBACK</Text>
          <Icon name="locate-outline" size={25} color="#C7C3FF" />
        </View>
        <Text style={{ color: 'white', fontSize: 27, fontWeight: '800', lineHeight: 34 }}>
          Less back-and-forth.{'\n'}More progress.
        </Text>
        <Text style={{ color: '#C6C8DC', fontSize: 13, lineHeight: 20 }}>
          Pin website issues, share feedback and keep everyone on the same page.
        </Text>
      </View>

      <View>
        <Text style={s.title}>Sign in</Text>
        <Text style={s.subtitle}>Choose a demo role to open its workspace.</Text>
      </View>

      <View>
        <Text style={s.label}>Continue as</Text>
        <View style={s.row}>
          {roles.map(item => (
            <Pressable
              key={item}
              onPress={() => setRole(item)}
              style={[
                s.card,
                { flex: 1, padding: 12, gap: 5 },
                role === item && { borderColor: C.primary, backgroundColor: C.soft },
              ]}
            >
              <View style={s.between}>
                <Icon
                  name={item === 'Client' ? 'person-outline' : 'shield-checkmark-outline'}
                  color={role === item ? C.primary : C.muted}
                />
                <Icon
                  name={role === item ? 'radio-button-on' : 'radio-button-off'}
                  color={role === item ? C.primary : C.muted}
                  size={17}
                />
              </View>
              <Text style={{ fontWeight: '700', color: C.dark }}>{item}</Text>
              <Text style={s.small}>
                {item === 'Client' ? 'Join projects and report issues' : 'Manage projects and issues'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Field
        label="Email address"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <View>
        <Field
          label="Password"
          placeholder="Enter your password"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />
        <Pressable onPress={() => setShowPassword(!showPassword)} style={{ alignSelf: 'flex-end', paddingTop: 8 }}>
          <Text style={{ color: C.primary, fontSize: 12, fontWeight: '600' }}>
            {showPassword ? 'Hide password' : 'Show password'}
          </Text>
        </Pressable>
      </View>

      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Sign in" icon="arrow-forward" onPress={submit} />
      <Text style={[s.small, { textAlign: 'center' }]}>
        Demo access only. Any email and password with at least 4 characters works.
      </Text>
      <View style={s.divider} />
      <View style={s.row}>
        <Button
          style={{ flex: 1 }}
          secondary
          title="Demo admin"
          onPress={() => continueToProjects('Admin', 'admin@pixelproof.demo')}
        />
        <Button
          style={{ flex: 1 }}
          secondary
          title="Demo client"
          onPress={() => continueToProjects('Client', 'client@pixelproof.demo')}
        />
      </View>
    </Screen>
  );
}
