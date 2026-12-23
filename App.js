import React, { useEffect, useState } from 'react';

import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet
} from 'react-native';

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';

import {
  ref,
  push,
  onValue,
  remove,
  serverTimestamp
} from 'firebase/database';

import { auth, database } from './firebase';

const modules = {

  Patients: [
    'Name', 'Age', 'Sex', 'Phone', 'Address'
  ],

  OPD: [
    'Patient ID', 'Complaint', 'Assessment', 'Plan'
  ],

  Laboratory: [
    'Patient ID', 'Test', 'Result',
    'Unit', 'Reference Range'
  ],

  Pharmacy: [
    'Patient ID', 'Medicine', 'Dose', 'Quantity'
  ],

  Emergency: [
    'Patient ID', 'Triage', 'Assessment'
  ],

  Inpatient: [
    'Patient ID', 'Ward', 'Bed', 'Diagnosis'
  ],

  MCH: [
    'Patient ID', 'Service', 'Notes'
  ],

  Imaging: [
    'Patient ID', 'Examination', 'Report'
  ],

  Appointments: [
    'Patient ID', 'Date', 'Service'
  ],

  Cashier: [
    'Patient ID', 'Service', 'Amount'
  ],

  Inventory: [
    'Item', 'Quantity', 'Unit', 'Expiry'
  ],

  HR: [
    'Name', 'Position', 'Phone'
  ],

  SocialWorker: [
    'Patient ID', 'Assessment', 'Support'
  ],

  Referral: [
    'Patient ID', 'Facility', 'Reason'
  ]

};

const tests = [

  'CBC', 'Hemoglobin', 'Hematocrit',
  'WBC', 'RBC', 'Platelets',
  'Differential Count', 'ESR',
  'Peripheral Blood Film',
  'Blood Group', 'Rh Factor',

  'FBS', 'RBS', 'BUN',
  'Creatinine', 'Uric Acid',
  'Total Bilirubin', 'Direct Bilirubin',
  'AST', 'ALT', 'ALP',
  'Total Protein', 'Albumin',
  'Total Cholesterol', 'Triglycerides',
  'HDL', 'LDL', 'HbA1c',
  'Amylase', 'Sodium', 'Potassium',
  'Chloride', 'Calcium', 'Magnesium',

  'HBsAg', 'HCV', 'HIV',
  'VDRL', 'RPR', 'CRP',
  'RF', 'ASO', 'H. pylori',
  'HCG', 'Widal', 'Weil Felix',

  'Stool Examination',
  'Stool Occult Blood',
  'Urinalysis',
  'Urine Microscopy',
  'Malaria Microscopy',
  'Malaria RDT',

  'Gram Stain',
  'AFB',
  'GeneXpert',
  'KOH Preparation',
  'Wet Mount',
  'Culture and Sensitivity',

  'PT', 'INR', 'APTT'

];

const drugs = [

  'Paracetamol Tablet',
  'Paracetamol Syrup',
  'Ibuprofen',
  'Diclofenac',
  'Tramadol',

  'Amoxicillin',
  'Ampicillin',
  'Azithromycin',
  'Ceftriaxone',
  'Cefotaxime',
  'Ciprofloxacin',
  'Metronidazole',
  'Doxycycline',
  'Cloxacillin',
  'Gentamicin',

  'Artemether Lumefantrine',
  'Artesunate',
  'Chloroquine',

  'Omeprazole',
  'Famotidine',
  'ORS',
  'Zinc Sulphate',
  'Metoclopramide',
  'Ondansetron',

  'Amlodipine',
  'Nifedipine',
  'Enalapril',
  'Hydralazine',
  'Furosemide',
  'Aspirin',
  'Atenolol',

  'Metformin',
  'Glibenclamide',
  'Regular Insulin',
  'NPH Insulin',

  'Salbutamol',
  'Aminophylline',
  'Prednisolone',
  'Hydrocortisone',

  'Adrenaline',
  'Atropine',
  'Dexamethasone',
  'Diazepam',
  'Magnesium Sulphate',

  'Oxytocin',
  'Misoprostol',
  'Ferrous Sulphate',
  'Folic Acid',

  'Normal Saline',
  'Ringer Lactate',
  'Dextrose 5%',
  'Dextrose 50%',

  'Albendazole',
  'Mebendazole',
  'Praziquantel',

  'Clotrimazole',
  'Fluconazole',
  'Nystatin'

];

const amharic = {

  Home: 'መነሻ',
  Patients: 'ታካሚ ምዝገባ',
  OPD: 'የውጭ ታካሚ',
  Laboratory: 'ላቦራቶሪ',
  Pharmacy: 'ፋርማሲ',
  Emergency: 'አስቸኳይ ሕክምና',
  Inpatient: 'ተኝቶ ሕክምና',
  MCH: 'እናትና ሕፃን',
  Imaging: 'ምስል ምርመራ',
  Appointments: 'ቀጠሮ',
  Cashier: 'ገንዘብ ተቀባይ',
  Inventory: 'መጋዘን',
  HR: 'ሰራተኞች',
  SocialWorker: 'ማህበራዊ ድጋፍ',
  Referral: 'ሪፈራል',
  Reports: 'ሪፖርት',

  Name: 'ሙሉ ስም',
  Age: 'እድሜ',
  Sex: 'ጾታ',
  Phone: 'ስልክ',
  Address: 'አድራሻ',
  'Patient ID': 'የታካሚ ቁጥር',
  Complaint: 'የሕመም ምልክት',
  Assessment: 'ግምገማ',
  Plan: 'የሕክምና እቅድ',
  Test: 'የምርመራ አይነት',
  Result: 'ውጤት',
  Unit: 'መለኪያ',
  'Reference Range': 'መደበኛ ክልል',
  Medicine: 'መድኃኒት',
  Dose: 'መጠን',
  Quantity: 'ብዛት',
  Triage: 'የአስቸኳይነት ደረጃ',
  Ward: 'ዋርድ',
  Bed: 'አልጋ',
  Diagnosis: 'የበሽታ መለያ',
  Service: 'አገልግሎት',
  Notes: 'ማስታወሻ',
  Examination: 'ምርመራ',
  Report: 'ሪፖርት',
  Date: 'ቀን',
  Amount: 'ገንዘብ',
  Item: 'ዕቃ',
  Expiry: 'ማብቂያ ቀን',
  Position: 'የሥራ መደብ',
  Support: 'ድጋፍ',
  Facility: 'የጤና ተቋም',
  Reason: 'ምክንያት'

};

export default function App() {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [section, setSection] = useState('Home');

  const [lang, setLang] = useState('AM');

  const [form, setForm] = useState({});

  const [records, setRecords] = useState([]);

  const [counts, setCounts] = useState({});

  const [search, setSearch] = useState('');

  const [error, setError] = useState('');

  const t = key => {

    if (lang === 'AM') {

      return amharic[key] || key;

    }

    return key;

  };

  useEffect(() => {

    return onAuthStateChanged(auth, currentUser => {

      setUser(currentUser);

      setLoading(false);

    });

  }, []);

  const login = async () => {

    if (!email.trim() || !password) {

      Alert.alert('Email / Password ያስገቡ');

      return;

    }

    setBusy(true);

    try {

      await signInWithEmailAndPassword(

        auth,

        email.trim(),

        password

      );

      setPassword('');

      setSection('Home');

    } catch (e) {

      Alert.alert('መግባት አልተሳካም', e.message);

    } finally {

      setBusy(false);

    }

  };

  const logout = async () => {

    await signOut(auth);

    setForm({});

    setRecords([]);

    setCounts({});

  };

  const go = key => {

    setSection(key);

    setForm({});

    setRecords([]);

    setSearch('');

    setError('');

  };

  useEffect(() => {

    if (!user || section === 'Home') {

      return;

    }

    const base =

      `demoRecords/${user.uid}`;

    if (section === 'Reports') {

      const unsubscribers =

        Object.keys(modules).map(key => {

          return onValue(

            ref(database, `${base}/${key}`),

            snapshot => {

              setCounts(previous => ({

                ...previous,

                [key]: snapshot.size

              }));

            },

            e => setError(e.message)

          );

        });

      return () => {

        unsubscribers.forEach(stop => stop());

      };

    }

    return onValue(

      ref(database, `${base}/${section}`),

      snapshot => {

        const result = [];

        snapshot.forEach(child => {

          result.push({

            id: child.key,

            ...child.val()

          });

        });

        setRecords(result.reverse());

        setError('');

      },

      e => {

        setError(e.message);

      }

    );

  }, [user, section]);

  const updateField = (key, value) => {

    setForm(previous => ({

      ...previous,

      [key]: value

    }));

  };

  const save = async () => {

    if (!user) return;

    const values = Object.values(form);

    if (!values.some(value => value.trim())) {

      Alert.alert('መረጃ ያስገቡ');

      return;

    }

    setBusy(true);

    try {

      await push(

        ref(

          database,

          `demoRecords/${user.uid}/${section}`

        ),

        {

          ...form,

          createdAt: serverTimestamp(),

          createdBy: user.uid

        }

      );

      setForm({});

      Alert.alert(

        lang === 'AM'

          ? 'በFirebase ተቀምጧል'

          : 'Saved to Firebase'

      );

    } catch (e) {

      Alert.alert(

        'Firebase Error',

        e.message

      );

    } finally {

      setBusy(false);

    }

  };

  const deleteRecord = id => {

    Alert.alert(

      'Delete',

      lang === 'AM'

        ? 'ይህን መረጃ ማጥፋት ይፈልጋሉ?'

        : 'Delete this record?',

      [

        { text: 'Cancel' },

        {

          text: 'Delete',

          style: 'destructive',

          onPress: async () => {

            try {

              await remove(

                ref(

                  database,

                  `demoRecords/${user.uid}/${section}/${id}`

                )

              );

            } catch (e) {

              Alert.alert('Error', e.message);

            }

          }

        }

      ]

    );

  };

  const renderField = key => {

    const options =

      key === 'Test' && section === 'Laboratory'

        ? tests

        : key === 'Medicine' && section === 'Pharmacy'

          ? drugs

          : [];

    return (

      <View key={key}>

        <TextInput

          style={styles.input}

          placeholder={t(key)}

          value={form[key] || ''}

          onChangeText={value =>

            updateField(key, value)

          }

        />

        {options.length > 0 && (

          <ScrollView

            horizontal

            keyboardShouldPersistTaps="always"

          >

            {options

              .filter(option =>

                option.toLowerCase().includes(

                  (form[key] || '').toLowerCase()

                )

              )

              .map(option => (

                <TouchableOpacity

                  key={option}

                  style={styles.chip}

                  onPress={() =>

                    updateField(key, option)

                  }

                >

                  <Text style={styles.chipText}>

                    {option}

                  </Text>

                </TouchableOpacity>

              ))}

          </ScrollView>

        )}

      </View>

    );

  };

  if (loading) {

    return (

      <SafeAreaView style={styles.center}>

        <Text>Loading...</Text>

      </SafeAreaView>

    );

  }

  if (!user) {

    return (

      <SafeAreaView style={styles.center}>

        <Text style={styles.loginTitle}>

          TENTA PRIMARY HOSPITAL

        </Text>

        <Text style={styles.title}>

          የባለሙያ መግቢያ

        </Text>

        <TextInput

          style={styles.input}

          placeholder="Email"

          value={email}

          autoCapitalize="none"

          keyboardType="email-address"

          onChangeText={setEmail}

        />

        <TextInput

          style={styles.input}

          placeholder="Password"

          value={password}

          secureTextEntry

          onChangeText={setPassword}

        />

        <TouchableOpacity

          style={styles.button}

          onPress={login}

          disabled={busy}

        >

          <Text style={styles.white}>

            {busy ? 'Loading...' : 'ግባ / Login'}

          </Text>

        </TouchableOpacity>

      </SafeAreaView>

    );

  }

  return (

    <SafeAreaView style={styles.page}>

      <View style={styles.header}>

        <Text style={styles.hospital}>

          TENTA PRIMARY HOSPITAL

        </Text>

        <Text style={styles.white}>

          DIGITAL SYSTEM – DEMO

        </Text>

        <View style={styles.row}>

          <TouchableOpacity

            onPress={() =>

              setLang(lang === 'AM' ? 'EN' : 'AM')

            }

          >

            <Text style={styles.white}>

              {lang === 'AM' ? 'English' : 'አማርኛ'}

            </Text>

          </TouchableOpacity>

          <TouchableOpacity onPress={logout}>

            <Text style={styles.white}>

              Logout

            </Text>

          </TouchableOpacity>

        </View>

      </View>

      {section !== 'Home' && (

        <TouchableOpacity

          onPress={() => go('Home')}

        >

          <Text style={styles.back}>

            ‹ {t('Home')}

          </Text>

        </TouchableOpacity>

      )}

      <ScrollView

        keyboardShouldPersistTaps="always"

      >

        <Text style={styles.title}>

          {t(section)}

        </Text>

        {section === 'Home' ? (

          <View style={styles.grid}>

            {[...Object.keys(modules), 'Reports']

              .map(key => (

                <TouchableOpacity

                  key={key}

                  style={styles.card}

                  onPress={() => go(key)}

                >

                  <Text style={styles.cardText}>

                    {t(key)}

                  </Text>

                </TouchableOpacity>

              ))}

          </View>

        ) : section === 'Reports' ? (

          Object.keys(modules).map(key => (

            <View key={key} style={styles.record}>

              <Text style={styles.cardText}>

                {t(key)}: {counts[key] || 0}

              </Text>

            </View>

          ))

        ) : (

          <View>

            <TextInput

              style={styles.input}

              placeholder="Search / ፈልግ"

              value={search}

              onChangeText={setSearch}

            />

            {modules[section].map(renderField)}

            <TouchableOpacity

              style={styles.button}

              onPress={save}

              disabled={busy}

            >

              <Text style={styles.white}>

                {busy

                  ? 'Saving...'

                  : 'Save / አስቀምጥ'}

              </Text>

            </TouchableOpacity>

            {!!error && (

              <Text style={styles.error}>

                {error}

              </Text>

            )}

            {records

              .filter(record =>

                JSON.stringify(record)

                  .toLowerCase()

                  .includes(search.toLowerCase())

              )

              .map(record => (

                <View

                  key={record.id}

                  style={styles.record}

                >

                  {Object.keys(record)

                    .filter(key =>

                      !['id', 'createdAt', 'createdBy']

                        .includes(key)

                    )

                    .map(key => (

                      <Text key={key}>

                        {t(key)}: {record[key]}

                      </Text>

                    ))}

                  <TouchableOpacity

                    onPress={() =>

                      deleteRecord(record.id)

                    }

                  >

                    <Text style={styles.error}>

                      Delete / አጥፋ

                    </Text>

                  </TouchableOpacity>

                </View>

              ))}

          </View>

        )}

        <Text style={styles.footer}>

          Tenta Primary Hospital

        </Text>

      </ScrollView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  page: {

    flex: 1,

    backgroundColor: '#EFF5FC'

  },

  center: {

    flex: 1,

    justifyContent: 'center',

    backgroundColor: '#EFF5FC',

    padding: 20

  },

  header: {

    backgroundColor: '#0756A8',

    padding: 20,

    alignItems: 'center'

  },

  hospital: {

    color: 'white',

    fontSize: 23,

    fontWeight: 'bold'

  },

  loginTitle: {

    color: '#0756A8',

    fontSize: 25,

    fontWeight: 'bold',

    textAlign: 'center'

  },

  row: {

    flexDirection: 'row',

    gap: 30,

    marginTop: 12

  },

  white: {

    color: 'white',

    fontSize: 17,

    fontWeight: 'bold',

    textAlign: 'center'

  },

  title: {

    color: '#12385D',

    fontSize: 23,

    fontWeight: 'bold',

    margin: 15

  },

  back: {

    color: '#0756A8',

    fontSize: 20,

    padding: 12

  },

  grid: {

    flexDirection: 'row',

    flexWrap: 'wrap'

  },

  card: {

    width: '46%',

    margin: '2%',

    backgroundColor: 'white',

    padding: 18,

    borderRadius: 12,

    minHeight: 75,

    justifyContent: 'center'

  },

  cardText: {

    color: '#0756A8',

    fontSize: 17,

    fontWeight: 'bold',

    textAlign: 'center'

  },

  input: {

    backgroundColor: 'white',

    margin: 8,

    padding: 13,

    borderRadius: 8,

    borderWidth: 1,

    borderColor: '#B7CBE0',

    fontSize: 17

  },

  button: {

    backgroundColor: '#0756A8',

    padding: 15,

    margin: 10,

    borderRadius: 8

  },

  chip: {

    backgroundColor: '#DDEEFF',

    padding: 10,

    margin: 5,

    borderRadius: 8

  },

  chipText: {

    color: '#0756A8'

  },

  record: {

    backgroundColor: 'white',

    padding: 15,

    margin: 8,

    borderRadius: 8

  },

  error: {

    color: 'red',

    padding: 10

  },

  footer: {

    textAlign: 'center',

    color: '#0756A8',

    margin: 20

  }

});
