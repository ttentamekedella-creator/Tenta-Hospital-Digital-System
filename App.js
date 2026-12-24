import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Alert, StyleSheet, ActivityIndicator,
  StatusBar
} from "react-native";

import {
  getAuth, signInWithEmailAndPassword,
  signOut, onAuthStateChanged
} from "firebase/auth";

import {
  getDatabase, ref, set, push, onValue
} from "firebase/database";

import app from "./firebase";

const auth = getAuth(app);
const db = getDatabase(app);

const sections = [
  ["Patients", "ታካሚ ምዝገባ"],
  ["Insurance", "የጤና መድን"],
  ["OPD", "የውጭ ታካሚ"],
  ["Laboratory", "ላቦራቶሪ"],
  ["Imaging", "ራጅ"],
  ["Pharmacy", "ፋርማሲ"],
  ["Emergency", "አደጋ ጊዜ"],
  ["Inpatient", "ተኝቶ ሕክምና"],
  ["MCH", "እናቶችና ሕፃናት"],
  ["Appointments", "ቀጠሮ"],
  ["Cashier", "ገንዘብ ተቀባይ"],
  ["Inventory", "መጋዘን"],
  ["HR", "ሠራተኞች"],
  ["SocialWorker", "ማህበራዊ አገልግሎት"],
  ["Referral", "ሪፈራል"]
];

const labTests = [
  "CBC", "Blood Group", "Blood Film", "Malaria",
  "Urinalysis", "Stool Examination", "HIV", "HBsAg",
  "HCV", "RPR", "VDRL", "FBS", "RBS", "HbA1c",
  "Creatinine", "Urea", "Uric Acid", "ALT", "AST",
  "ALP", "Bilirubin", "Total Protein", "Albumin",
  "Cholesterol", "Triglyceride", "HDL", "LDL",
  "Pregnancy Test", "Widal", "RF", "ASO", "CRP",
  "ESR", "Hemoglobin", "Platelet Count",
  "Sodium", "Potassium", "Calcium", "TSH",
  "Urine Culture", "Stool Occult Blood"
];

const imagingTests = [
  "Chest X-Ray", "Abdominal X-Ray", "Spine X-Ray",
  "Skull X-Ray", "Pelvic X-Ray", "Limb X-Ray",
  "Abdominal Ultrasound", "Pelvic Ultrasound",
  "Obstetric Ultrasound", "ECG"
];

const drugs = [
  "Paracetamol", "Amoxicillin", "Metronidazole",
  "Ceftriaxone", "Ciprofloxacin", "ORS",
  "Albendazole", "Diclofenac", "Azithromycin",
  "Omeprazole", "Artemether Lumefantrine",
  "Doxycycline", "Amoxicillin Clavulanate",
  "Ibuprofen", "Salbutamol", "Amlodipine",
  "Enalapril", "Metformin", "Insulin",
  "Hydrochlorothiazide", "Ferrous Sulfate",
  "Folic Acid", "Vitamin C", "Zinc",
  "Normal Saline", "Dextrose"
];

const details = {
  Insurance: ["Insurance Number", "Insurance Type", "Verification Status"],
  OPD: ["Chief Complaint", "Diagnosis", "Treatment Plan"],
  Emergency: ["Emergency Problem", "Triage", "Clinical Note"],
  Inpatient: ["Ward Name", "Bed Number", "Admission Date"],
  MCH: ["Service Type", "Follow-up Date", "Clinical Note"],
  Appointments: ["Appointment Date", "Appointment Time", "Doctor Name"],
  Inventory: ["Item Name", "Quantity", "Stock Status"],
  HR: ["Employee Name", "Job Position", "Note"],
  SocialWorker: ["Support Type", "Support Amount", "Note"],
  Referral: ["Referral Hospital", "Referral Reason", "Note"]
};

const emptyPatient = {
  name: "", card: "", age: "",
  sex: "", phone: "", insurance: ""
};

function Field({ value, onChangeText, placeholder, keyboardType, multiline }) {
  return (
    <TextInput
      style={[styles.input, multiline && styles.multiline]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#777"
      keyboardType={keyboardType || "default"}
      multiline={!!multiline}
    />
  );
}

function Button({ title, onPress, active }) {
  return (
    <TouchableOpacity
      style={[styles.button, active && styles.active]}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lang, setLang] = useState("am");
  const [section, setSection] = useState("Patients");

  const [records, setRecords] = useState({});
  const [history, setHistory] = useState({});
  const [payments, setPayments] = useState({});

  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState(emptyPatient);
  const [search, setSearch] = useState("");

  const [request, setRequest] = useState("");
  const [result, setResult] = useState("");
  const [note, setNote] = useState("");
  const [tests, setTests] = useState([]);

  const [drug, setDrug] = useState("");
  const [dose, setDose] = useState("");
  const [frequency, setFrequency] = useState("");
  const [duration, setDuration] = useState("");
  const [medicines, setMedicines] = useState([]);

  const [amount, setAmount] = useState("");
  const [receipt, setReceipt] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("Paid");

  const [extra, setExtra] = useState(["", "", ""]);
  const [loading, setLoading] = useState(false);

  const am = lang === "am";
  const tr = (a, b) => am ? a : b;

  const root = user ? `hospitalDemo/${user.uid}` : "";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setRecords({});
      setHistory({});
      setPayments({});
      setPatient(null);
      return;
    }

    const errorHandler = error => {
      Alert.alert("Firebase Permission / Error", error.message);
    };

    const a = onValue(
      ref(db, `${root}/patients`),
      snapshot => setRecords(snapshot.val() || {}),
      errorHandler
    );

    const b = onValue(
      ref(db, `${root}/history`),
      snapshot => setHistory(snapshot.val() || {}),
      errorHandler
    );

    const c = onValue(
      ref(db, `${root}/payments`),
      snapshot => setPayments(snapshot.val() || {}),
      errorHandler
    );

    return () => {
      a();
      b();
      c();
    };
  }, [user]);

  useEffect(() => {
    if (patient?.card && records[patient.card]) {
      setPatient(records[patient.card]);
    }
  }, [records]);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Login", "Email and Password ያስገቡ");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
    } catch (error) {
      Alert.alert("Login Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPatient(null);
    setSearch("");
    setRequest("");
    setResult("");
    setNote("");
    setTests([]);
    setMedicines([]);
    setDrug("");
    setDose("");
    setFrequency("");
    setDuration("");
    setAmount("");
    setReceipt("");
    setPaymentStatus("Paid");
    setExtra(["", "", ""]);
  };

  const logout = async () => {
    try {
      await signOut(auth);
      reset();
    } catch (error) {
      Alert.alert("Firebase", error.message);
    }
  };

  const changeSection = value => {
    setSection(value);
    reset();
  };

  const savePatient = async () => {
    const card = form.card.trim();

    if (!form.name.trim() || !/^[A-Za-z0-9_-]+$/.test(card)) {
      Alert.alert(
        "Patient",
        "ሙሉ ስምና ትክክለኛ የካርድ ቁጥር ያስገቡ።"
      );
      return;
    }

    if (records[card]) {
      Alert.alert("Patient", "ይህ ካርድ ቀድሞ ተመዝግቧል።");
      return;
    }

    const data = {
      ...form,
      card,
      currentSection: "Patients",
      status: "Registered",
      request: "",
      result: "",
      createdAt: Date.now()
    };

    setLoading(true);

    try {
      await set(ref(db, `${root}/patients/${card}`), data);
      setPatient(data);
      setForm(emptyPatient);
      Alert.alert("Success", "ታካሚው ተመዝግቧል።");
    } catch (error) {
      Alert.alert("Firebase", error.message);
    } finally {
      setLoading(false);
    }
  };

  const findPatient = () => {
    const card = search.trim();

    if (!records[card]) {
      Alert.alert("Patient", "ታካሚው አልተገኘም።");
      return;
    }

    setPatient(records[card]);
  };

  const updatePatient = async (changes, action) => {
    if (!patient) {
      Alert.alert("Patient", "መጀመሪያ ታካሚ ይምረጡ።");
      return false;
    }

    setLoading(true);

    try {
      const next = {
        ...patient,
        ...changes,
        updatedAt: Date.now()
      };

      // Patient data is saved at its correct database path.
      await set(
        ref(db, `${root}/patients/${patient.card}`),
        next
      );

      // Patient history is stored separately.
      const eventRef = push(
        ref(db, `${root}/history/${patient.card}`)
      );

      await set(eventRef, {
        action,
        department: section,
        createdAt: Date.now(),
        changes
      });

      setPatient(next);
      return true;

    } catch (error) {
      Alert.alert("Firebase Error", error.message);
      return false;

    } finally {
      setLoading(false);
    }
  };

  const toggleTest = value => {
    setTests(old =>
      old.includes(value)
        ? old.filter(x => x !== value)
        : [...old, value]
    );
  };

  const addMedicine = () => {
    if (!drug || !dose.trim() || !frequency.trim() || !duration.trim()) {
      Alert.alert("Pharmacy", "የመድኃኒት መረጃዎችን ሙሉ ያስገቡ።");
      return;
    }

    setMedicines(old => [
      ...old,
      { drug, dose, frequency, duration }
    ]);

    setDrug("");
    setDose("");
    setFrequency("");
    setDuration("");
  };

  const sendTo = async destination => {
    let value = request.trim();

    if (destination === "Laboratory" || destination === "Imaging") {
      value = [...tests, request.trim()].filter(Boolean).join(", ");
    }

    if (destination === "Pharmacy") {
      value = medicines.map(m =>
        `${m.drug} | ${m.dose} | ${m.frequency} | ${m.duration}`
      ).join("\n");
    }

    if (!value) {
      Alert.alert("Request", "የአገልግሎት ጥያቄ ያስገቡ።");
      return;
    }

    const changes = {
      currentSection: destination,
      status: "Waiting",
      request: value,
      requestedBy: section
    };

    if (destination === "Laboratory" || destination === "Imaging") {
      changes.result = "";
    }

    if (destination === "Pharmacy") {
      changes.prescription = medicines;
    }

    if (await updatePatient(changes, "Transfer")) {
      setRequest("");
      setTests([]);
      setMedicines([]);
      Alert.alert("Success", `ወደ ${destination} ተልኳል።`);
    }
  };

  const returnResult = async () => {
    if (!result.trim()) {
      Alert.alert("Result", "የምርመራ ውጤት ያስገቡ።");
      return;
    }

    const destination = patient.requestedBy || "OPD";

    if (await updatePatient({
      currentSection: destination,
      status: "Result Ready",
      result: result.trim(),
      note: note.trim(),
      resultDepartment: section
    }, "Result")) {
      setResult("");
      setNote("");
      Alert.alert("Success", "ውጤቱ ተመልሷል።");
    }
  };

  const dispense = async () => {
    if (!patient?.prescription?.length) {
      Alert.alert("Pharmacy", "የመድኃኒት ማዘዣ የለም።");
      return;
    }

    if (await updatePatient({
      status: "Completed",
      dispensedMedicine: patient.prescription
    }, "Dispensing")) {
      Alert.alert("Success", "መድኃኒት መስጠት ተጠናቋል።");
    }
  };

  const savePayment = async () => {
    const value = Number(amount);

    if (
      !patient ||
      !receipt.trim() ||
      !amount.trim() ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      Alert.alert("Cashier", "ትክክለኛ ክፍያና ደረሰኝ ያስገቡ።");
      return;
    }

    if (Object.values(payments).some(
      p => p.receipt === receipt.trim()
    )) {
      Alert.alert("Cashier", "ደረሰኙ ቀድሞ ተመዝግቧል።");
      return;
    }

    setLoading(true);

    try {
      const paymentRef = push(ref(db, `${root}/payments`));

      await set(paymentRef, {
        card: patient.card,
        name: patient.name,
        amount: value,
        receipt: receipt.trim(),
        paymentStatus,
        createdAt: Date.now()
      });

      const next = {
        ...patient,
        amount: value,
        receipt: receipt.trim(),
        paymentStatus,
        updatedAt: Date.now()
      };

      await set(
        ref(db, `${root}/patients/${patient.card}`),
        next
      );

      const eventRef = push(
        ref(db, `${root}/history/${patient.card}`)
      );

      await set(eventRef, {
        action: "Payment",
        department: section,
        createdAt: Date.now(),
        changes: { amount: value, receipt: receipt.trim(), paymentStatus }
      });

      setPatient(next);
      setAmount("");
      setReceipt("");
      Alert.alert("Success", "ክፍያ ተመዝግቧል።");

    } catch (error) {
      Alert.alert("Firebase", error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveExtra = async () => {
    const fields = details[section] || [];

    if (!extra[0]?.trim()) {
      Alert.alert("Department", "መረጃ ያስገቡ።");
      return;
    }

    const data = {};
    fields.forEach((key, index) => {
      data[key] = extra[index] || "";
    });

    if (await updatePatient({
      departmentData: {
        ...(patient.departmentData || {}),
        [section]: data
      }
    }, "Department Record")) {
      setExtra(["", "", ""]);
      Alert.alert("Success", "የክፍሉ መረጃ ተመዝግቧል።");
    }
  };

  const card = (title, children) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );

  const line = (key, value) => {
    if (value === undefined || value === null || value === "") return null;
    return <Text style={styles.line}>{key}: {String(value)}</Text>;
  };

  const chip = (title, onPress, active) => (
    <TouchableOpacity
      key={title}
      onPress={onPress}
      style={[styles.chip, active && styles.active]}
    >
      <Text style={styles.chipText}>{title}</Text>
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <View style={styles.login}>
        <StatusBar backgroundColor="#0756A8" barStyle="light-content" />

        <Text style={styles.logo}>ተንታ መጀመሪያ ሆስፒታል</Text>
        <Text style={styles.logo}>TENTA PRIMARY HOSPITAL</Text>
        <Text style={styles.subtitle}>DIGITAL SYSTEM</Text>

        <Field
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          placeholderTextColor="#777"
        />

        {loading
          ? <ActivityIndicator size="large" color="#0756A8" />
          : <Button title="LOGIN" onPress={login} />
        }

        <Text style={styles.loginNote}>
          Authorized Hospital Staff Only
        </Text>
      </View>
    );
  }

  const waiting = Object.values(records).filter(
    p => p.currentSection === section
  );

  const income = Object.values(payments)
    .filter(p => p.paymentStatus === "Paid")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#0756A8" barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>ተንታ መጀመሪያ ሆስፒታል</Text>
        <Text style={styles.white}>TENTA PRIMARY HOSPITAL DIGITAL SYSTEM</Text>

        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => setLang(am ? "en" : "am")}>
            <Text style={styles.white}>{am ? "English" : "አማርኛ"}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={logout}>
            <Text style={styles.white}>{tr("ውጣ", "Logout")}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.menu}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {sections.map(x =>
            chip(
              am ? x[1] : x[0],
              () => changeSection(x[0]),
              section === x[0]
            )
          )}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {am ? sections.find(x => x[0] === section)?.[1] : section}
        </Text>

        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={styles.number}>{Object.keys(records).length}</Text>
            <Text>{tr("ጠቅላላ ታካሚ", "Total Patients")}</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.number}>{waiting.length}</Text>
            <Text>{tr("በክፍሉ ያሉ", "In Department")}</Text>
          </View>
        </View>

        {section === "Patients" && card(
          tr("አዲስ ታካሚ ምዝገባ", "New Patient Registration"),
          <>
            <Field
              value={form.name}
              onChangeText={v => setForm({ ...form, name: v })}
              placeholder="ሙሉ ስም / Full name"
            />

            <Field
              value={form.card}
              onChangeText={v => setForm({ ...form, card: v })}
              placeholder="የካርድ ቁጥር / Card number"
            />

            <Field
              value={form.age}
              onChangeText={v => setForm({ ...form, age: v })}
              placeholder="ዕድሜ / Age"
              keyboardType="numeric"
            />

            <View style={styles.wrap}>
              {chip("Male / ወንድ", () => setForm({ ...form, sex: "Male" }), form.sex === "Male")}
              {chip("Female / ሴት", () => setForm({ ...form, sex: "Female" }), form.sex === "Female")}
            </View>

            <Field
              value={form.phone}
              onChangeText={v => setForm({ ...form, phone: v })}
              placeholder="ስልክ / Phone"
              keyboardType="phone-pad"
            />

            <Field
              value={form.insurance}
              onChangeText={v => setForm({ ...form, insurance: v })}
              placeholder="የመድን ቁጥር / Insurance"
            />

            <Button
              title={tr("ታካሚ መዝግብ", "Register Patient")}
              onPress={savePatient}
            />
          </>
        )}

        {card(
          tr("ታካሚ ፈልግ", "Find Patient"),
          <>
            <Field
              value={search}
              onChangeText={setSearch}
              placeholder="የካርድ ቁጥር / Card number"
            />
            <Button
              title={tr("ፈልግ", "Search")}
              onPress={findPatient}
            />
          </>
        )}

        {patient && card(
          tr("የታካሚ መረጃ", "Patient Information"),
          <>
            <Text style={styles.patient}>{patient.name}</Text>
            {line("Card", patient.card)}
            {line("Age", patient.age)}
            {line("Sex", patient.sex)}
            {line("Phone", patient.phone)}
            {line("Insurance", patient.insurance)}
            {line("Department", patient.currentSection)}
            {line("Status", patient.status)}
            {line("Request", patient.request)}
            {line("Result", patient.result)}
            {line("Note", patient.note)}
            {line("Payment", patient.paymentStatus)}
          </>
        )}

        {patient && ["Patients", "OPD", "Emergency"].includes(section) &&
          card(
            tr("ወደ ክፍል ላክ", "Send to Department"),
            <>
              <Field
                value={request}
                onChangeText={setRequest}
                placeholder="የሕክምና ጥያቄ / Request"
                multiline
              />

              {section !== "Patients" && (
                <>
                  <Text style={styles.label}>Laboratory Tests</Text>
                  <View style={styles.wrap}>
                    {labTests.map(x =>
                      chip(x, () => toggleTest(x), tests.includes(x))
                    )}
                  </View>

                  <Text style={styles.label}>Imaging Tests</Text>
                  <View style={styles.wrap}>
                    {imagingTests.map(x =>
                      chip(x, () => toggleTest(x), tests.includes(x))
                    )}
                  </View>

                  <Text style={styles.label}>Prescription</Text>
                  <View style={styles.wrap}>
                    {drugs.map(x =>
                      chip(x, () => setDrug(x), drug === x)
                    )}
                  </View>

                  <Field value={drug} onChangeText={setDrug} placeholder="Medicine name" />
                  <Field value={dose} onChangeText={setDose} placeholder="Dose" />
                  <Field value={frequency} onChangeText={setFrequency} placeholder="Frequency" />
                  <Field value={duration} onChangeText={setDuration} placeholder="Duration" />

                  <Button title="Add Medicine" onPress={addMedicine} />

                  {medicines.map((m, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => setMedicines(old => old.filter((_, j) => j !== i))}
                    >
                      <Text style={styles.line}>
                        {m.drug} - {m.dose} - {m.frequency} - {m.duration} ✕
                      </Text>
                    </TouchableOpacity>
                  ))}
                </>
              )}

              <Text style={styles.label}>
                {tr("የሚላክበት ክፍል", "Destination")}
              </Text>

              <View style={styles.wrap}>
                {sections
                  .filter(x => x[0] !== section)
                  .map(x => (
                    <TouchableOpacity
                      key={x[0]}
                      style={styles.destination}
                      onPress={() => sendTo(x[0])}
                    >
                      <Text style={styles.buttonText}>
                        {am ? x[1] : x[0]}
                      </Text>
                    </TouchableOpacity>
                  ))
                }
              </View>
            </>
          )
        }

        {patient && ["Laboratory", "Imaging"].includes(section) &&
          card(
            tr("የምርመራ ውጤት", "Examination Result"),
            <>
              {line("Request", patient.request)}
              <Field
                value={result}
                onChangeText={setResult}
                placeholder="ውጤት / Result"
                multiline
              />
              <Field
                value={note}
                onChangeText={setNote}
                placeholder="ማስታወሻ / Note"
                multiline
              />
              <Button
                title={tr("ውጤት መልስ", "Return Result")}
                onPress={returnResult}
              />
            </>
          )
        }

        {patient && section === "Pharmacy" &&
          card(
            tr("የመድኃኒት አገልግሎት", "Pharmacy"),
            <>
              {(patient.prescription || []).map((m, i) => (
                <Text key={i} style={styles.line}>
                  {m.drug} - {m.dose} - {m.frequency} - {m.duration}
                </Text>
              ))}
              <Button
                title={tr("መድኃኒት ስጥ", "Complete Dispensing")}
                onPress={dispense}
              />
            </>
          )
        }

        {patient && section === "Cashier" &&
          card(
            tr("የክፍያ ምዝገባ", "Payment Registration"),
            <>
              <Field
                value={amount}
                onChangeText={setAmount}
                placeholder="Amount ETB"
                keyboardType="decimal-pad"
              />
              <Field
                value={receipt}
                onChangeText={setReceipt}
                placeholder="Receipt Number"
              />
              <View style={styles.wrap}>
                {["Paid", "Unpaid", "Insurance", "Free"].map(x =>
                  chip(x, () => setPaymentStatus(x), paymentStatus === x)
                )}
              </View>
              <Button
                title={tr("ክፍያ መዝግብ", "Save Payment")}
                onPress={savePayment}
              />
            </>
          )
        }

        {patient && details[section] &&
          card(
            tr("የክፍሉ መረጃ", "Department Record"),
            <>
              {details[section].map((x, i) => (
                <Field
                  key={x}
                  value={extra[i]}
                  onChangeText={v =>
                    setExtra(old => old.map((a, j) => i === j ? v : a))
                  }
                  placeholder={x}
                />
              ))}
              <Button
                title={tr("መዝግብ", "Save")}
                onPress={saveExtra}
              />
            </>
          )
        }

        {section === "Cashier" &&
          card(
            tr("ጠቅላላ ገቢ", "Total Income"),
            <Text style={styles.number}>
              {income.toLocaleString()} ETB
            </Text>
          )
        }

        {patient && card(
          tr("የታካሚ ታሪክ", "Patient History"),
          <>
            {Object.values(history[patient.card] || {})
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((h, i) => (
                <Text key={i} style={styles.line}>
                  {h.action} - {h.department} - {new Date(h.createdAt).toLocaleString()}
                </Text>
              ))
            }
          </>
        )}

        <Text style={styles.title}>
          {tr("የክፍሉ ታካሚዎች", "Department Patients")}
        </Text>

        {waiting.length === 0 && (
          <Text style={styles.empty}>
            {tr("ታካሚ የለም", "No patients")}
          </Text>
        )}

        {waiting.map(p => (
          <TouchableOpacity
            key={p.card}
            style={styles.card}
            onPress={() => {
              setPatient(p);
              setSearch(p.card);
            }}
          >
            <Text style={styles.patient}>{p.name}</Text>
            {line("Card", p.card)}
            {line("Status", p.status)}
            {line("Request", p.request)}
            <Text style={styles.openText}>
              {tr("ለመክፈት ይጫኑ", "Tap to open")}
            </Text>
          </TouchableOpacity>
        ))}

        {loading && (
          <ActivityIndicator
            size="large"
            color="#0756A8"
            style={{ margin: 15 }}
          />
        )}

        <View style={{ height: 45 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF2FB"
  },
  login: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#EAF2FB"
  },
  logo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0756A8",
    textAlign: "center"
  },
  subtitle: {
    fontSize: 18,
    color: "#0756A8",
    textAlign: "center",
    marginBottom: 25
  },
  loginNote: {
    textAlign: "center",
    marginTop: 15
  },
  header: {
    backgroundColor: "#0756A8",
    padding: 12
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
    textAlign: "center"
  },
  white: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    padding: 5
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  menu: {
    height: 62,
    backgroundColor: "white"
  },
  content: {
    flex: 1,
    padding: 12
  },
  title: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#0756A8",
    marginVertical: 12
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  stat: {
    flex: 1,
    backgroundColor: "white",
    margin: 4,
    padding: 14,
    borderRadius: 10,
    alignItems: "center"
  },
  number: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#0756A8"
  },
  card: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 12,
    marginVertical: 6,
    elevation: 2
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0756A8",
    marginBottom: 8
  },
  input: {
    borderWidth: 1,
    borderColor: "#C4D4E5",
    borderRadius: 8,
    backgroundColor: "white",
    minHeight: 48,
    padding: 10,
    marginVertical: 5,
    color: "#111"
  },
  multiline: {
    minHeight: 85,
    textAlignVertical: "top"
  },
  button: {
    backgroundColor: "#0756A8",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 5
  },
  buttonText: {
    color: "white",
    fontWeight: "bold"
  },
  active: {
    backgroundColor: "#8DBBF0"
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  chip: {
    backgroundColor: "#EAF2FB",
    padding: 10,
    margin: 4,
    borderRadius: 6
  },
  chipText: {
    color: "#111"
  },
  destination: {
    backgroundColor: "#0756A8",
    padding: 12,
    margin: 4,
    borderRadius: 7
  },
  patient: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0756A8"
  },
  line: {
    fontSize: 15,
    color: "#222",
    marginVertical: 3
  },
  label: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0756A8",
    marginTop: 15
  },
  empty: {
    textAlign: "center",
    padding: 15,
    color: "#777"
  },
  openText: {
    color: "#0756A8",
    marginTop: 8
  }
});
