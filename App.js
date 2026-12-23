import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  StatusBar
} from 'react-native';

const departments = [
  ['👤', 'የታካሚ ምዝገባ', 'Patient Registration'],
  ['🩺', 'OPD', 'Outpatient Department'],
  ['🧪', 'ላቦራቶሪ', 'Laboratory'],
  ['💊', 'ፋርማሲ', 'Pharmacy'],
  ['🚑', 'ድንገተኛ', 'Emergency'],
  ['🛏️', 'ተኝቶ ህክምና', 'Inpatient'],
  ['💳', 'ካሽየር', 'Cashier'],
  ['📦', 'ንብረት', 'Inventory'],
  ['👥', 'ሰው ሀብት', 'Human Resources'],
  ['📊', 'ሪፖርት', 'Reports'],
  ['⚙️', 'አስተዳደር', 'Administration']
];

export default function App() {
  const [lang, setLang] = useState(true);
  const [page, setPage] = useState('home');
  const [patients, setPatients] = useState([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [sex, setSex] = useState('ወንድ');
  const [search, setSearch] = useState('');

  const t = (am, en) => lang ? am : en;

  const savePatient = () => {
    if (!name.trim() || !age.trim()) {
      Alert.alert('ማስታወሻ', 'ስምና እድሜ ያስገቡ።');
      return;
    }

    const patient = {
      id: 'TPH-' + Date.now(),
      name,
      age,
      sex,
      phone
    };

    setPatients(previous => [patient, ...previous]);
    setName('');
    setAge('');
    setPhone('');
    Alert.alert('ተሳክቷል', 'የሙከራ መዝገቡ ተጨምሯል።');
    setPage('patients');
  };

  const button = (label, action) => (
    <TouchableOpacity style={s.button} onPress={action}>
      <Text style={s.buttonText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar backgroundColor="#0756A8" barStyle="light-content" />

      <View style={s.header}>
        <Text style={s.brand}>TENTA PRIMARY HOSPITAL</Text>
        <Text style={s.sub}>DIGITAL HOSPITAL SYSTEM</Text>

        <TouchableOpacity
          style={s.language}
          onPress={() => setLang(!lang)}
        >
          <Text style={{ color: '#0756A8', fontWeight: 'bold' }}>
            {lang ? 'EN' : 'አማ'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.body}>
        {page === 'home' && (
          <>
            <Text style={s.welcome}>
              {t(
                'እንኳን ወደ ተንታ ሆስፒታል በደህና መጡ',
                'Welcome to Tenta Hospital'
              )}
            </Text>

            <View style={s.stats}>
              <View style={s.stat}>
                <Text style={s.number}>{patients.length}</Text>
                <Text>{t('ታካሚዎች', 'Patients')}</Text>
              </View>

              <View style={s.stat}>
                <Text style={s.number}>{departments.length}</Text>
                <Text>{t('ክፍሎች', 'Departments')}</Text>
              </View>
            </View>

            <Text style={s.heading}>
              {t('የሆስፒታል ክፍሎች', 'Hospital Departments')}
            </Text>

            <View style={s.grid}>
              {departments.map((d, i) => (
                <TouchableOpacity
                  key={i}
                  style={s.card}
                  onPress={() =>
                    setPage(
                      i === 0
                        ? 'register'
                        : i === 10
                        ? 'admin'
                        : i === 9
                        ? 'reports'
                        : 'module'
                    )
                  }
                >
                  <Text style={s.icon}>{d[0]}</Text>
                  <Text style={s.cardText}>
                    {lang ? d[1] : d[2]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {button(
              t('የታካሚ ዝርዝር', 'Patient List'),
              () => setPage('patients')
            )}
          </>
        )}

        {page === 'register' && (
          <>
            <Text style={s.heading}>
              {t('አዲስ ታካሚ መመዝገብ', 'Register Patient')}
            </Text>

            <TextInput
              style={s.input}
              placeholder={t('ሙሉ ስም', 'Full Name')}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={s.input}
              placeholder={t('እድሜ', 'Age')}
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
            />

            <TextInput
              style={s.input}
              placeholder={t('ስልክ', 'Phone')}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              {button('ወንድ', () => setSex('ወንድ'))}
              {button('ሴት', () => setSex('ሴት'))}
            </View>

            {button(
              t('መዝግብ', 'Save Patient'),
              savePatient
            )}

            {button(
              t('ተመለስ', 'Back'),
              () => setPage('home')
            )}
          </>
        )}

        {page === 'patients' && (
          <>
            <Text style={s.heading}>
              {t('የታካሚ ዝርዝር', 'Patient Records')}
            </Text>

            <TextInput
              style={s.input}
              placeholder="Search..."
              value={search}
              onChangeText={setSearch}
            />

            {patients
              .filter(p =>
                p.name.toLowerCase().includes(search.toLowerCase())
              )
              .map(p => (
                <View style={s.patient} key={p.id}>
                  <Text style={s.patientName}>{p.name}</Text>
                  <Text>{p.id} | {p.age} | {p.sex}</Text>
                  <Text>{p.phone}</Text>
                </View>
              ))}

            {button('ተመለስ', () => setPage('home'))}
          </>
        )}

        {page === 'admin' && (
          <>
            <Text style={s.heading}>
              {t('ዋና አስተዳዳሪ', 'Main Administrator')}
            </Text>
            <Text style={s.info}>
              ይህ የሙከራ ዳሽቦርድ ነው።
              የተጠቃሚ መቆጣጠሪያና የፈቃድ
              ስርዓት በቀጣይ ይጨመራል።
            </Text>
            {button('Back', () => setPage('home'))}
          </>
        )}

        {page === 'reports' && (
          <>
            <Text style={s.heading}>
              {t('ሪፖርቶች', 'Reports')}
            </Text>
            <Text style={s.info}>
              {t('የተመዘገቡ ታካሚዎች፦ ', 'Registered patients: ')}
              {patients.length}
            </Text>
            {button('Back', () => setPage('home'))}
          </>
        )}

        {page === 'module' && (
          <>
            <Text style={s.heading}>
              {t('የክፍል ማያ ገጽ', 'Department Workspace')}
            </Text>
            <Text style={s.info}>
              ይህ የመጀመሪያ የሙከራ ማያ ገጽ ነው።
              የክፍሉ ሙሉ የስራ ሂደት በቀጣይ ይገነባል።
            </Text>
            {button('Back', () => setPage('home'))}
          </>
        )}
      </ScrollView>

      <View style={s.footer}>
        <Text style={s.footerText}>
          TENTA PRIMARY HOSPITAL • DIGITAL SYSTEM
        </Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F3F6FA'
  },
  header: {
    backgroundColor: '#0756A8',
    padding: 20
  },
  brand: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#fff'
  },
  sub: {
    color: '#DDEBFF',
    marginTop: 5
  },
  language: {
    position: 'absolute',
    right: 15,
    top: 20,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8
  },
  body: {
    padding: 16
  },
  welcome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#17324D',
    marginBottom: 15
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },
  stat: {
    flex: 1,
    backgroundColor: '#E2EDFA',
    padding: 18,
    borderRadius: 12
  },
  number: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#0756A8'
  },
  heading: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#17324D',
    marginBottom: 15
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  card: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 17,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E8F0'
  },
  icon: {
    fontSize: 27,
    marginBottom: 8
  },
  cardText: {
    fontWeight: 'bold',
    color: '#17324D'
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D4DFEA',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 16
  },
  button: {
    backgroundColor: '#0756A8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 6,
    flex: 1
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  patient: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10
  },
  patientName: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#0756A8'
  },
  info: {
    fontSize: 16,
    color: '#34495E',
    lineHeight: 25,
    marginBottom: 15
  },
  footer: {
    padding: 10,
    backgroundColor: '#E5EDF5',
    alignItems: 'center'
  },
  footerText: {
    fontSize: 10,
    color: '#526579'
  }
});
