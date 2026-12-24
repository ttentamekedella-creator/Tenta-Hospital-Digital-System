import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ActivityIndicator,
  StatusBar
} from "react-native";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  update,
  remove
} from "firebase/database";

import { app } from "./firebase";

const auth = getAuth(app);
const db = getDatabase(app);

const BLUE = "#0756A8";
const LIGHT = "#EAF3FC";

const departments = [
  { id: "patients", am: "ታካሚ ምዝገባ", en: "Patient Registration" },
  { id: "insurance", am: "የጤና መድን", en: "Health Insurance" },
  { id: "opd", am: "የውጭ ታካሚ", en: "OPD" },
  { id: "laboratory", am: "ላቦራቶሪ", en: "Laboratory" },
  { id: "imaging", am: "ራጅ", en: "Imaging / X-Ray" },
  { id: "pharmacy", am: "ፋርማሲ", en: "Pharmacy" },
  { id: "emergency", am: "አደጋ ጊዜ", en: "Emergency" },
  { id: "inpatient", am: "ተኝቶ ሕክምና", en: "Inpatient" },
  { id: "mch", am: "እናቶችና ሕፃናት", en: "MCH" },
  { id: "appointments", am: "ቀጠሮ", en: "Appointments" },
  { id: "cashier", am: "ገንዘብ ተቀባይ", en: "Cashier" },
  { id: "inventory", am: "መጋዘን", en: "Inventory" },
  { id: "hr", am: "ሠራተኞች", en: "Human Resources" },
  { id: "social", am: "ማህበራዊ አገልግሎት", en: "Social Work" },
  { id: "referral", am: "ሪፈራል", en: "Referral" }
];

const fields = {
  insurance: [
    ["insuranceNo", "የመድን ቁጥር", "Insurance Number"],
    ["insuranceType", "የመድን ዓይነት", "Insurance Type"],
    ["company", "የመድን ድርጅት", "Insurance Company"],
    ["verification", "የማረጋገጫ ሁኔታ", "Verification Status"]
  ],
  opd: [
    ["complaint", "የታካሚው ቅሬታ", "Chief Complaint"],
    ["diagnosis", "የሕመም ምርመራ", "Diagnosis"],
    ["doctor", "የሐኪም ስም", "Doctor Name"],
    ["treatment", "የሕክምና ዕቅድ", "Treatment Plan"],
    ["note", "ተጨማሪ ማስታወሻ", "Additional Note"]
  ],
  laboratory: [
    ["testName", "የላብራቶሪ ምርመራ", "Laboratory Test"],
    ["specimen", "የናሙና ዓይነት", "Specimen Type"],
    ["result", "የምርመራ ውጤት", "Test Result"],
    ["normalRange", "መደበኛ መጠን", "Reference Range"],
    ["technician", "የሠራተኛ ስም", "Technician"],
    ["labNote", "ማስታወሻ", "Note"]
  ],
  imaging: [
    ["imageType", "የምስል ምርመራ ዓይነት", "Imaging Type"],
    ["bodyPart", "የሰውነት ክፍል", "Body Part"],
    ["finding", "የምርመራ ግኝት", "Finding"],
    ["radiologist", "የራጅ ባለሙያ", "Radiologist"],
    ["imageNote", "ማስታወሻ", "Note"]
  ],
  pharmacy: [
    ["medicine", "የመድኃኒት ስም", "Medicine Name"],
    ["strength", "የመድኃኒት መጠን", "Strength"],
    ["quantity", "ብዛት", "Quantity"],
    ["dose", "የአጠቃቀም መጠን", "Dose"],
    ["frequency", "የአጠቃቀም ድግግሞሽ", "Frequency"],
    ["duration", "የሕክምና ቆይታ", "Duration"],
    ["pharmacist", "የፋርማሲ ባለሙያ", "Pharmacist"]
  ],
  emergency: [
    ["emergencyType", "የአደጋ ዓይነት", "Emergency Type"],
    ["triage", "የአደጋ ደረጃ", "Triage Level"],
    ["vitalSigns", "የሕመምተኛ ሁኔታ", "Vital Signs"],
    ["diagnosis", "የሕመም ምርመራ", "Diagnosis"],
    ["treatment", "የተሰጠ ሕክምና", "Treatment"]
  ],
  inpatient: [
    ["ward", "የዋርድ ስም", "Ward Name"],
    ["bed", "የአልጋ ቁጥር", "Bed Number"],
    ["admissionDate", "የገባበት ቀን", "Admission Date"],
    ["doctor", "ኃላፊ ሐኪም", "Responsible Doctor"],
    ["nursingNote", "የነርስ ማስታወሻ", "Nursing Note"],
    ["dischargeDate", "የሚወጣበት ቀን", "Discharge Date"]
  ],
  mch: [
    ["serviceType", "የአገልግሎት ዓይነት", "Service Type"],
    ["pregnancyStatus", "የእርግዝና ሁኔታ", "Pregnancy Status"],
    ["gestationalAge", "የእርግዝና ዕድሜ", "Gestational Age"],
    ["childWeight", "የሕፃን ክብደት", "Child Weight"],
    ["followupDate", "የቀጣይ ቀጠሮ", "Follow-up Date"],
    ["mchNote", "ማስታወሻ", "Note"]
  ],
  appointments: [
    ["appointmentDate", "የቀጠሮ ቀን", "Appointment Date"],
    ["appointmentTime", "የቀጠሮ ሰዓት", "Appointment Time"],
    ["doctor", "የሐኪም ስም", "Doctor Name"],
    ["service", "የአገልግሎት ዓይነት", "Service Type"],
    ["appointmentStatus", "የቀጠሮ ሁኔታ", "Appointment Status"]
  ],
  cashier: [
    ["receiptNo", "የደረሰኝ ቁጥር", "Receipt Number"],
    ["service", "የአገልግሎት ስም", "Service Name"],
    ["amount", "የተከፈለ ገንዘብ", "Amount Paid"],
    ["paymentMethod", "የክፍያ ዘዴ", "Payment Method"],
    ["cashierName", "የገንዘብ ተቀባይ ስም", "Cashier Name"]
  ],
  inventory: [
    ["itemName", "የዕቃ ስም", "Item Name"],
    ["itemCode", "የዕቃ መለያ", "Item Code"],
    ["quantity", "የዕቃ ብዛት", "Quantity"],
    ["unit", "መለኪያ", "Unit"],
    ["expiryDate", "የማብቂያ ቀን", "Expiry Date"],
    ["stockStatus", "የመጋዘን ሁኔታ", "Stock Status"]
  ],
  hr: [
    ["employeeName", "የሠራተኛ ስም", "Employee Name"],
    ["employeeId", "የሠራተኛ መለያ", "Employee ID"],
    ["position", "የሥራ ድርሻ", "Position"],
    ["department", "የሥራ ክፍል", "Department"],
    ["phone", "ስልክ ቁጥር", "Phone"],
    ["employmentStatus", "የሥራ ሁኔታ", "Employment Status"]
  ],
  social: [
    ["supportType", "የድጋፍ ዓይነት", "Support Type"],
    ["supportAmount", "የድጋፍ መጠን", "Support Amount"],
    ["reason", "የድጋፍ ምክንያት", "Reason"],
    ["socialWorker", "የማህበራዊ ሠራተኛ", "Social Worker"],
    ["socialNote", "ማስታወሻ", "Note"]
  ],
  referral: [
    ["referralHospital", "የሚላክበት ሆስፒታል", "Referral Hospital"],
    ["referralReason", "የሪፈራል ምክንያት", "Referral Reason"],
    ["diagnosis", "የሕመም ምርመራ", "Diagnosis"],
    ["referredBy", "የላኪው ስም", "Referred By"],
    ["referralDate", "የሪፈራል ቀን", "Referral Date"]
  ]
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registerMode, setRegisterMode] = useState(false);

  const [language, setLanguage] = useState("am");
  const [selected, setSelected] = useState(null);

  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);

  const [search, setSearch] = useState("");
  const [patientName, setPatientName] = useState("");
  const [card, setCard] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("ወንድ");
  const [phone, setPhone] = useState("");
  const [patientNote, setPatientNote] = useState("");

  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const am = language === "am";

  const root = user ? `hospitalDemo/${user.uid}` : "";

  const title = am
    ? "ተንታ መጀመሪያ ሆስፒታል"
    : "TENTA PRIMARY HOSPITAL";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    const patientRef = ref(db, `${root}/patients`);

    const unsubPatients = onValue(
      patientRef,
      snapshot => {
        const data = snapshot.val() || {};
        setPatients(
          Object.entries(data).map(([id, value]) => ({
            id,
            ...value
          })).reverse()
        );
      },
      error => Alert.alert("Firebase Error", error.message)
    );

    return () => unsubPatients();
  }, [user]);

  useEffect(() => {
    if (!user || !selected || selected === "patients") {
      setRecords([]);
      return;
    }

    const recordRef = ref(db, `${root}/departments/${selected}`);

    const unsubscribe = onValue(
      recordRef,
      snapshot => {
        const data = snapshot.val() || {};
        setRecords(
          Object.entries(data).map(([id, value]) => ({
            id,
            ...value
          })).reverse()
        );
      },
      error => Alert.alert("Firebase Error", error.message)
    );

    return () => unsubscribe();
  }, [user, selected]);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Notice", am ? "ኢሜልና የይለፍ ቃል ያስገቡ" : "Enter email and password");
      return;
    }

    try {
      setSaving(true);

      if (registerMode) {
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }
    } catch (error) {
      Alert.alert("Login Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setSelected(null);
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const savePatient = async () => {
    if (!patientName.trim() || !card.trim()) {
      Alert.alert(
        "Notice",
        am ? "የታካሚ ስምና የካርድ ቁጥር ያስፈልጋል" :
          "Patient name and card number are required"
      );
      return;
    }

    try {
      setSaving(true);

      const patientRef = ref(db, `${root}/patients/${card.trim()}`);

      await set(patientRef, {
        name: patientName.trim(),
        card: card.trim(),
        age: age.trim(),
        sex,
        phone: phone.trim(),
        note: patientNote.trim(),
        currentSection: "patients",
        status: "Registered",
        createdAt: new Date().toISOString(),
        createdBy: user.uid
      });

      Alert.alert("Success", am ? "ታካሚው ተመዝግቧል" : "Patient registered");

      setPatientName("");
      setCard("");
      setAge("");
      setPhone("");
      setPatientNote("");
    } catch (error) {
      Alert.alert("Save Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const saveDepartmentRecord = async () => {
    if (!selected || selected === "patients") return;

    const requiredFields = fields[selected] || [];

    const emptyRequired = requiredFields.some(
      item => !(form[item[0]] || "").toString().trim()
    );

    if (emptyRequired) {
      Alert.alert(
        "Notice",
        am
          ? "እባክዎ የሚታዩትን መረጃዎች ያስገቡ"
          : "Please complete the displayed fields"
      );
      return;
    }

    try {
      setSaving(true);

      const newRef = push(ref(db, `${root}/departments/${selected}`));

      await set(newRef, {
        ...form,
        department: selected,
        createdAt: new Date().toISOString(),
        createdBy: user.uid
      });

      Alert.alert(
        "Success",
        am ? "መረጃው በትክክል ተመዝግቧል" : "Record saved successfully"
      );

      setForm({});
    } catch (error) {
      Alert.alert("Save Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = (recordId) => {
    Alert.alert(
      am ? "ማረጋገጫ" : "Confirm",
      am ? "ይህን መዝገብ ማጥፋት ይፈልጋሉ?" :
        "Do you want to delete this record?",
      [
        { text: am ? "አይ" : "Cancel", style: "cancel" },
        {
          text: am ? "አጥፋ" : "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await remove(
                ref(db, `${root}/departments/${selected}/${recordId}`)
              );
            } catch (error) {
              Alert.alert("Delete Error", error.message);
            }
          }
        }
      ]
    );
  };

  const filteredPatients = patients.filter(patient => {
    const text = search.toLowerCase();

    return (
      (patient.name || "").toLowerCase().includes(text) ||
      (patient.card || "").toLowerCase().includes(text) ||
      (patient.phone || "").toLowerCase().includes(text)
    );
  });

  const filteredRecords = records.filter(record => {
    const text = search.toLowerCase();

    return Object.values(record).some(value =>
      String(value || "").toLowerCase().includes(text)
    );
  });

  const labelFor = (field) => am ? field[1] : field[2];

  const renderInput = (key, label, multiline = false) => (
    <TextInput
      key={key}
      style={[
        styles.input,
        multiline && styles.multiline
      ]}
      placeholder={label}
      placeholderTextColor="#777"
      value={form[key] || ""}
      onChangeText={value =>
        setForm(previous => ({
          ...previous,
          [key]: value
        }))
      }
      multiline={multiline}
    />
  );

  const renderPatientModule = () => (
    <View>
      <Text style={styles.sectionTitle}>
        {am ? "አዲስ ታካሚ መመዝገቢያ" : "Register New Patient"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder={am ? "የታካሚ ሙሉ ስም" : "Patient Full Name"}
        value={patientName}
        onChangeText={setPatientName}
      />

      <TextInput
        style={styles.input}
        placeholder={am ? "የካርድ ቁጥር" : "Patient Card Number"}
        value={card}
        onChangeText={setCard}
      />

      <TextInput
        style={styles.input}
        placeholder={am ? "ዕድሜ" : "Age"}
        keyboardType="numeric"
        value={age}
        onChangeText={setAge}
      />

      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.choice, sex === "ወንድ" && styles.activeChoice]}
          onPress={() => setSex("ወንድ")}
        >
          <Text style={styles.choiceText}>{am ? "ወንድ" : "Male"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.choice, sex === "ሴት" && styles.activeChoice]}
          onPress={() => setSex("ሴት")}
        >
          <Text style={styles.choiceText}>{am ? "ሴት" : "Female"}</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder={am ? "ስልክ ቁጥር" : "Phone Number"}
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <TextInput
        style={styles.input}
        placeholder={am ? "ተጨማሪ ማስታወሻ" : "Additional Note"}
        value={patientNote}
        onChangeText={setPatientNote}
        multiline
      />

      <TouchableOpacity
        style={styles.saveButton}
        onPress={savePatient}
        disabled={saving}
      >
        <Text style={styles.buttonText}>
          {saving ? "..." : am ? "ታካሚ መዝግብ" : "Save Patient"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>
        {am ? "የታካሚዎች ዝርዝር" : "Patient Records"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder={am ? "በስም፣ በካርድ ወይም በስልክ ፈልግ" : "Search patients"}
        value={search}
        onChangeText={setSearch}
      />

      {filteredPatients.map(patient => (
        <View style={styles.recordCard} key={patient.id}>
          <Text style={styles.recordName}>{patient.name}</Text>
          <Text>{am ? "ካርድ" : "Card"}: {patient.card}</Text>
          <Text>{am ? "ዕድሜ" : "Age"}: {patient.age}</Text>
          <Text>{am ? "ፆታ" : "Sex"}: {patient.sex}</Text>
          <Text>{am ? "ስልክ" : "Phone"}: {patient.phone}</Text>
          <Text>{am ? "ሁኔታ" : "Status"}: {patient.status}</Text>
        </View>
      ))}
    </View>
  );

  const renderDepartmentModule = () => {
    const departmentFields = fields[selected] || [];

    return (
      <View>
        <Text style={styles.sectionTitle}>
          {am ? "አዲስ መረጃ ማስገቢያ" : "New Department Record"}
        </Text>

        {departmentFields.map(field =>
          renderInput(
            field[0],
            labelFor(field),
            ["note", "labNote", "imageNote", "treatment", "nursingNote",
              "socialNote", "referralReason"].includes(field[0])
          )
        )}

        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveDepartmentRecord}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "..." : am ? "መረጃ አስቀምጥ" : "Save Record"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>
          {am ? "የክፍሉ የሥራ መዝገቦች" : "Department Work Records"}
        </Text>

        <TextInput
          style={styles.input}
          placeholder={am ? "መዝገብ ፈልግ" : "Search records"}
          value={search}
          onChangeText={setSearch}
        />

        {filteredRecords.map(record => (
          <View style={styles.recordCard} key={record.id}>
            {departmentFields.map(field => (
              <Text key={field[0]}>
                **{labelFor(field)}:** {record[field[0]] || "-"}
              </Text>
            ))}

            <Text style={styles.smallText}>
              {record.createdAt
                ? new Date(record.createdAt).toLocaleString()
                : ""}
            </Text>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteRecord(record.id)}
            >
              <Text style={styles.buttonText}>
                {am ? "መዝገቡን አጥፋ" : "Delete Record"}
              </Text>
            </TouchableOpacity>
          </View>
        ))}

        {filteredRecords.length === 0 && (
          <Text style={styles.emptyText}>
            {am ? "ምንም መዝገብ አልተገኘም" : "No records found"}
          </Text>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={BLUE} />
        <Text>{am ? "በመጫን ላይ..." : "Loading..."}</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loginContainer}>
        <StatusBar backgroundColor={BLUE} barStyle="light-content" />

        <Text style={styles.logo}>TENTA</Text>
        <Text style={styles.loginTitle}>{title}</Text>
        <Text style={styles.loginSubtitle}>
          {am ? "የሆስፒታል ዲጂታል ሲስተም" : "HOSPITAL DIGITAL SYSTEM"}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder={am ? "የይለፍ ቃል" : "Password"}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={login}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving
              ? "..."
              : registerMode
                ? am ? "አካውንት ፍጠር" : "Create Account"
                : am ? "ግባ" : "Login"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setRegisterMode(!registerMode)}
          style={styles.switchButton}
        >
          <Text style={styles.linkText}>
            {registerMode
              ? am ? "አካውንት አለኝ - ግባ" : "Already registered? Login"
              : am ? "አዲስ አካውንት ፍጠር" : "Create New Account"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setLanguage(am ? "en" : "am")}
        >
          <Text style={styles.linkText}>
            {am ? "English" : "አማርኛ"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={BLUE} barStyle="light-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSubtitle}>
            {am ? "የሆስፒታል ዲጂታል አስተዳደር" : "Hospital Digital Management"}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setLanguage(am ? "en" : "am")}
          style={styles.languageButton}
        >
          <Text style={styles.languageText}>
            {am ? "EN" : "አማ"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.userBar}>
        <Text style={styles.userText} numberOfLines={1}>
          {user.email}
        </Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>
            {am ? "ውጣ" : "Logout"}
          </Text>
        </TouchableOpacity>
      </View>

      {!selected ? (
        <ScrollView contentContainerStyle={styles.dashboard}>
          <Text style={styles.dashboardTitle}>
            {am ? "የሆስፒታሉ ዋና ክፍሎች" : "Hospital Departments"}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{patients.length}</Text>
              <Text style={styles.statLabel}>
                {am ? "ታካሚዎች" : "Patients"}
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>15</Text>
              <Text style={styles.statLabel}>
                {am ? "ክፍሎች" : "Departments"}
              </Text>
            </View>
          </View>

          {departments.map((department, index) => (
            <TouchableOpacity
              key={department.id}
              style={styles.departmentCard}
              onPress={() => {
                setSelected(department.id);
                setSearch("");
                setForm({});
              }}
            >
              <View style={styles.numberCircle}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>

              <Text style={styles.departmentText}>
                {am ? department.am : department.en}
              </Text>

              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.moduleContainer}>
          <View style={styles.moduleHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setSelected(null);
                setSearch("");
                setForm({});
              }}
            >
              <Text style={styles.backText}>
                ‹ {am ? "ወደ ዋና ገጽ" : "Dashboard"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.moduleTitle}>
              {am
                ? departments.find(d => d.id === selected)?.am
                : departments.find(d => d.id === selected)?.en}
            </Text>
          </View>

          <ScrollView
            style={styles.moduleScroll}
            keyboardShouldPersistTaps="handled"
          >
            {selected === "patients"
              ? renderPatientModule()
              : renderDepartmentModule()}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FA"
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F3F6FA"
  },
  logo: {
    fontSize: 42,
    fontWeight: "bold",
    color: BLUE,
    textAlign: "center"
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: BLUE,
    marginTop: 10
  },
  loginSubtitle: {
    textAlign: "center",
    color: "#555",
    marginBottom: 30,
    marginTop: 5
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D5DFEA",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 12,
    color: "#222"
  },
  multiline: {
    minHeight: 75,
    textAlignVertical: "top"
  },
  saveButton: {
    backgroundColor: BLUE,
    padding: 15,
    borderRadius: 9,
    alignItems: "center",
    marginVertical: 10
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15
  },
  switchButton: {
    alignItems: "center",
    padding: 12
  },
  linkText: {
    color: BLUE,
    textAlign: "center",
    margin: 10,
    fontWeight: "bold"
  },
  header: {
    backgroundColor: BLUE,
    paddingHorizontal: 16,
    paddingVertical: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold"
  },
  headerSubtitle: {
    color: "#E0ECFA",
    fontSize: 12,
    marginTop: 4
  },
  languageButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 7,
    paddingHorizontal: 13,
    paddingVertical: 9
  },
  languageText: {
    color: BLUE,
    fontWeight: "bold"
  },
  userBar: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  userText: {
    flex: 1,
    color: "#555",
    fontSize: 12
  },
  logoutText: {
    color: "#C62828",
    fontWeight: "bold",
    marginLeft: 10
  },
  dashboard: {
    padding: 14,
    paddingBottom: 35
  },
  dashboardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: BLUE,
    marginBottom: 15
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: 15
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 16,
    marginRight: 8,
    alignItems: "center",
    elevation: 2
  },
  statNumber: {
    color: BLUE,
    fontSize: 26,
    fontWeight: "bold"
  },
  statLabel: {
    color: "#555",
    marginTop: 5
  },
  departmentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    elevation: 1
  },
  numberCircle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: LIGHT,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12
  },
  numberText: {
    color: BLUE,
    fontWeight: "bold"
  },
  departmentText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#243447"
  },
  arrow: {
    fontSize: 27,
    color: BLUE
  },
  moduleContainer: {
    flex: 1
  },
  moduleHeader: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#DDE5EF"
  },
  backButton: {
    marginBottom: 10
  },
  backText: {
    color: BLUE,
    fontWeight: "bold",
    fontSize: 15
  },
  moduleTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: BLUE
  },
  moduleScroll: {
    flex: 1,
    padding: 14
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: BLUE,
    marginTop: 12,
    marginBottom: 13
  },
  recordCard: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: BLUE,
    elevation: 1
  },
  recordName: {
    fontSize: 17,
    fontWeight: "bold",
    color: BLUE,
    marginBottom: 7
  },
  smallText: {
    fontSize: 11,
    color: "#777",
    marginTop: 8
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    padding: 20
  },
  row: {
    flexDirection: "row",
    marginBottom: 10
  },
  choice: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D5DFEA",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginRight: 6
  },
  activeChoice: {
    backgroundColor: LIGHT,
    borderColor: BLUE
  },
  choiceText: {
    color: BLUE,
    fontWeight: "bold"
  },
  deleteButton: {
    backgroundColor: "#C62828",
    padding: 10,
    borderRadius: 7,
    alignItems: "center",
    marginTop: 10
  }
});
