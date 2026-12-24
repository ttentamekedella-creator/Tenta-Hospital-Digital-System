import React, { useState, useEffect } from "react";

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
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  getDatabase,
  ref,
  set,
  update,
  push,
  onValue
} from "firebase/database";

import { app } from "./firebase";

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
  "CBC",
  "Blood Group",
  "Blood Film",
  "Urinalysis",
  "Stool Examination",
  "HIV",
  "HBsAg",
  "HCV",
  "RPR",
  "FBS",
  "RBS",
  "Creatinine",
  "Urea",
  "ALT",
  "AST",
  "Pregnancy Test"
];

const drugs = [
  "Paracetamol",
  "Amoxicillin",
  "Metronidazole",
  "Ceftriaxone",
  "Ciprofloxacin",
  "ORS",
  "Albendazole",
  "Diclofenac",
  "Azithromycin",
  "Omeprazole"
];

const destinations = [
  ["OPD", "OPD"],
  ["Laboratory", "ላቦራቶሪ"],
  ["Imaging", "ራጅ"],
  ["Pharmacy", "ፋርማሲ"],
  ["Cashier", "ገንዘብ ተቀባይ"],
  ["Emergency", "አደጋ ጊዜ"],
  ["Inpatient", "ተኝቶ ሕክምና"],
  ["MCH", "እናቶችና ሕፃናት"],
  ["Referral", "ሪፈራል"]
];

const emptyPatient = {
  name: "",
  card: "",
  age: "",
  sex: "",
  phone: "",
  insurance: ""
};

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [language, setLanguage] = useState("am");
  const [section, setSection] = useState("Patients");

  const [patients, setPatients] = useState({});
  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState(emptyPatient);

  const [search, setSearch] = useState("");
  const [request, setRequest] = useState("");
  const [result, setResult] = useState("");
  const [note, setNote] = useState("");

  const [amount, setAmount] = useState("");
  const [receipt, setReceipt] = useState("");
  const [payment, setPayment] = useState("");

  const [loading, setLoading] = useState(false);

  const am = language === "am";
  const t = (a, b) => am ? a : b;

  const updateForm = (key, value) => {
    setForm(old => ({
      ...old,
      [key]: value
    }));
  };

  const validCard = card =>
    /^[A-Za-z0-9_-]+$/.test(card.trim());

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) {
      setPatients({});
      setPatient(null);
      return;
    }

    return onValue(
      ref(db, "hospitalDemo/patients"),
      snapshot => {
        setPatients(snapshot.val() || {});
      },
      error => {
        Alert.alert("Firebase", error.message);
      }
    );
  }, [user]);

  useEffect(() => {
    if (!patient?.card) return;

    if (patients[patient.card]) {
      setPatient(patients[patient.card]);
    }
  }, [patients]);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert(t(
        "ኢሜልና የይለፍ ቃል ያስገቡ",
        "Enter email and password"
      ));
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
    } catch (e) {
      Alert.alert("Login Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setPatient(null);
    } catch (e) {
      Alert.alert("Firebase", e.message);
    }
  };

  const savePatient = async () => {
    const card = form.card.trim();

    if (!form.name.trim() || !validCard(card)) {
      Alert.alert(t(
        "የታካሚ ስምና የካርድ ቁጥር ያስገቡ። ምሳሌ T001",
        "Enter name and valid card number"
      ));
      return;
    }

    if (patients[card]) {
      Alert.alert(t(
        "ይህ ካርድ ቀድሞ ተመዝግቧል",
        "Card already exists"
      ));
      return;
    }

    setLoading(true);

    try {
      const data = {
        ...form,
        card,
        currentSection: "Patients",
        status: "Registered",
        request: "",
        result: "",
        paymentStatus: "",
        createdAt: Date.now(),
        createdBy: user.uid
      };

      await set(
        ref(db, `hospitalDemo/patients/${card}`),
        data
      );

      setPatient(data);
      setForm({ ...emptyPatient });

      Alert.alert(
        t("ተመዝግቧል", "Registered"),
        t("ታካሚው ተመዝግቧል", "Patient registered")
      );
    } catch (e) {
      Alert.alert("Firebase", e.message);
    } finally {
      setLoading(false);
    }
  };

  const findPatient = () => {
    const card = search.trim();

    if (!validCard(card) || !patients[card]) {
      Alert.alert(t(
        "ታካሚው አልተገኘም",
        "Patient not found"
      ));
      return;
    }

    setPatient(patients[card]);
    setRequest("");
    setResult("");
    setNote("");
    setAmount("");
    setReceipt("");
    setPayment("");
  };

  const sendTo = async destination => {
    if (!patient) {
      Alert.alert(t(
        "መጀመሪያ ታካሚ ይፈልጉ",
        "Find a patient first"
      ));
      return;
    }

    const needsRequest = [
      "Laboratory",
      "Imaging",
      "Pharmacy"
    ].includes(destination);

    if (needsRequest && !request.trim()) {
      Alert.alert(t(
        "የሚጠየቀውን አገልግሎት ያስገቡ",
        "Enter requested service"
      ));
      return;
    }

    setLoading(true);

    try {
      const changes = {
        currentSection: destination,
        status: "Waiting",
        request: request.trim(),
        updatedAt: Date.now(),
        updatedBy: user.uid
      };

      if (
        destination === "Laboratory" ||
        destination === "Imaging"
      ) {
        changes.result = "";
      }

      await update(
        ref(db, `hospitalDemo/patients/${patient.card}`),
        changes
      );

      await push(
        ref(db, `hospitalDemo/history/${patient.card}`),
        {
          action: "Transfer",
          from: section,
          to: destination,
          request: request.trim(),
          createdAt: Date.now(),
          createdBy: user.uid
        }
      );

      setRequest("");

      Alert.alert(
        t("ተልኳል", "Sent"),
        destination
      );
    } catch (e) {
      Alert.alert("Firebase", e.message);
    } finally {
      setLoading(false);
    }
  };

  const returnResult = async () => {
    if (!patient || !result.trim()) {
      Alert.alert(t(
        "ውጤቱን ያስገቡ",
        "Enter the result"
      ));
      return;
    }

    setLoading(true);

    try {
      await update(
        ref(db, `hospitalDemo/patients/${patient.card}`),
        {
          currentSection: "OPD",
          status: "Result Ready",
          result: result.trim(),
          note: note.trim(),
          resultDepartment: section,
          updatedAt: Date.now(),
          updatedBy: user.uid
        }
      );

      await push(
        ref(db, `hospitalDemo/history/${patient.card}`),
        {
          action: "Result",
          department: section,
          result: result.trim(),
          note: note.trim(),
          createdAt: Date.now(),
          createdBy: user.uid
        }
      );

      setResult("");
      setNote("");

      Alert.alert(
        t("ተሳክቷል", "Success"),
        t(
          "ውጤቱ ወደ OPD ተልኳል",
          "Result returned to OPD"
        )
      );
    } catch (e) {
      Alert.alert("Firebase", e.message);
    } finally {
      setLoading(false);
    }
  };

  const savePayment = async () => {
    const value = Number(amount);

    if (
      !patient ||
      !payment ||
      !receipt.trim() ||
      !amount.trim() ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      Alert.alert(t(
        "የክፍያ መጠን፣ ደረሰኝና ሁኔታ ያስገቡ",
        "Enter amount, receipt and payment status"
      ));
      return;
    }

    setLoading(true);

    try {
      await update(
        ref(db, `hospitalDemo/patients/${patient.card}`),
        {
          amount: value,
          receipt: receipt.trim(),
          paymentStatus: payment,
          paymentDate: Date.now(),
          updatedBy: user.uid
        }
      );

      await push(
        ref(db, `hospitalDemo/payments`),
        {
          card: patient.card,
          name: patient.name,
          amount: value,
          receipt: receipt.trim(),
          paymentStatus: payment,
          createdAt: Date.now(),
          createdBy: user.uid
        }
      );

      setAmount("");
      setReceipt("");
      setPayment("");

      Alert.alert(
        t("ተመዝግቧል", "Saved"),
        t("ክፍያው ተመዝግቧል", "Payment saved")
      );
    } catch (e) {
      Alert.alert("Firebase", e.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (
    value,
    setter,
    placeholder,
    keyboardType = "default",
    multiline = false
  ) => (
    <TextInput
      style={[
        styles.input,
        multiline && styles.multiline
      ]}
      value={value}
      onChangeText={setter}
      placeholder={placeholder}
      placeholderTextColor="#777"
      keyboardType={keyboardType}
      multiline={multiline}
      autoCapitalize="none"
    />
  );

  const button = (title, action, selected = false) => (
    <TouchableOpacity
      style={[
        styles.button,
        selected && styles.selected
      ]}
      onPress={action}
    >
      <Text style={styles.buttonText}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const label = title => (
    <Text style={styles.label}>{title}</Text>
  );

  const recordLine = (title, value) => {
    if (value === "" || value == null) {
      return null;
    }

    return (
      <Text style={styles.recordLine}>
        {title}: {String(value)}
      </Text>
    );
  };

  const selectSection = value => {
    setSection(value);
    setPatient(null);
    setSearch("");
    setRequest("");
    setResult("");
    setNote("");
    setAmount("");
    setReceipt("");
    setPayment("");
  };

  const selected = sections.find(
    item => item[0] === section
  );

  const patientList = Object.values(patients);

  const waiting = patientList.filter(
    item => item.currentSection === section
  );

  const totalPatients = patientList.length;

  const paidIncome = patientList.reduce(
    (sum, item) =>
      item.paymentStatus === "Paid"
        ? sum + Number(item.amount || 0)
        : sum,
    0
  );

  if (!user) {
    return (
      <View style={styles.login}>
        <StatusBar
          backgroundColor="#0756A8"
          barStyle="light-content"
        />

        <Text style={styles.hospital}>
          TENTA PRIMARY HOSPITAL
        </Text>

        <Text style={styles.subtitle}>
          DIGITAL SYSTEM
        </Text>

        {field(
          email,
          setEmail,
          "Email",
          "email-address"
        )}

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor="#777"
          secureTextEntry
        />

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#0756A8"
          />
        ) : (
          button("Login", login)
        )}

        <Text style={styles.loginNote}>
          Authorized Hospital Staff Only
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#0756A8"
        barStyle="light-content"
      />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          ተንታ መጀመሪያ ሆስፒታል
        </Text>

        <Text style={styles.headerSmall}>
          TENTA PRIMARY HOSPITAL
        </Text>

        <Text style={styles.headerSmall}>
          DIGITAL SYSTEM
        </Text>

        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() =>
              setLanguage(am ? "en" : "am")
            }
          >
            <Text style={styles.headerAction}>
              {am ? "English" : "አማርኛ"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={logout}>
            <Text style={styles.headerAction}>
              {t("ውጣ", "Logout")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.menuContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.menuContent}
        >
          {sections.map(item => (
            <TouchableOpacity
              key={item[0]}
              style={[
                styles.menuItem,
                section === item[0] &&
                  styles.active
              ]}
              onPress={() =>
                selectSection(item[0])
              }
            >
              <Text
                style={styles.menuText}
                numberOfLines={1}
              >
                {am ? item[1] : item[0]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {am ? selected?.[1] : selected?.[0]}
        </Text>

        <View style={styles.dashboard}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {totalPatients}
            </Text>

            <Text style={styles.statLabel}>
              {t("ጠቅላላ ታካሚ", "Total Patients")}
            </Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {waiting.length}
            </Text>

            <Text style={styles.statLabel}>
              {t("በዚህ ክፍል", "In Department")}
            </Text>
          </View>
        </View>

        {section === "Patients" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t("አዲስ ታካሚ ምዝገባ", "New Patient Registration")}
            </Text>

            {field(
              form.name,
              value => updateForm("name", value),
              t("የታካሚ ሙሉ ስም", "Full name")
            )}

            {field(
              form.card,
              value => updateForm("card", value),
              t("የካርድ ቁጥር", "Card number")
            )}

            {field(
              form.age,
              value => updateForm("age", value),
              t("ዕድሜ", "Age"),
              "numeric"
            )}

            {label(t("ፆታ", "Sex"))}

            <View style={styles.row}>
              {["Male", "Female"].map(item => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.option,
                    form.sex === item &&
                      styles.active
                  ]}
                  onPress={() =>
                    updateForm("sex", item)
                  }
                >
                  <Text style={styles.optionText}>
                    {am
                      ? item === "Male"
                        ? "ወንድ"
                        : "ሴት"
                      : item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {field(
              form.phone,
              value => updateForm("phone", value),
              t("ስልክ ቁጥር", "Phone"),
              "phone-pad"
            )}

            {field(
              form.insurance,
              value => updateForm("insurance", value),
              t("የጤና መድን ቁጥር", "Insurance number")
            )}

            {button(
              t("ታካሚ መዝግብ", "Register Patient"),
              savePatient
            )}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {t("ታካሚ ፈልግ", "Find Patient")}
          </Text>

          {field(
            search,
            setSearch,
            t("የካርድ ቁጥር", "Card number")
          )}

          {button(
            t("ፈልግ", "Search"),
            findPatient
          )}
        </View>

        {patient && (
          <>
            <View style={styles.card}>
              <Text style={styles.patientName}>
                {patient.name}
              </Text>

              {recordLine(
                t("ካርድ", "Card"),
                patient.card
              )}

              {recordLine(
                t("ዕድሜ", "Age"),
                patient.age
              )}

              {recordLine(
                t("ፆታ", "Sex"),
                patient.sex
              )}

              {recordLine(
                t("ስልክ", "Phone"),
                patient.phone
              )}

              {recordLine(
                t("መድን", "Insurance"),
                patient.insurance
              )}

              {recordLine(
                t("ያለበት ክፍል", "Department"),
                patient.currentSection
              )}

              {recordLine(
                t("ሁኔታ", "Status"),
                patient.status
              )}

              {recordLine(
                t("ጥያቄ", "Request"),
                patient.request
              )}

              {recordLine(
                t("ውጤት", "Result"),
                patient.result
              )}

              {recordLine(
                t("ማስታወሻ", "Note"),
                patient.note
              )}

              {recordLine(
                t("ክፍያ", "Payment"),
                patient.paymentStatus
              )}
            </View>

            {(section === "Patients" ||
              section === "OPD" ||
              section === "Emergency") && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {t("ወደ ክፍል ላክ", "Send to Department")}
                </Text>

                {field(
                  request,
                  setRequest,
                  t(
                    "የምርመራ / አገልግሎት ጥያቄ",
                    "Requested service"
                  ),
                  "default",
                  true
                )}

                {section === "OPD" && (
                  <>
                    {label(t("የላቦራቶሪ ምርመራዎች", "Laboratory Tests"))}

                    <View style={styles.wrap}>
                      {labTests.map(item => (
                        <TouchableOpacity
                          key={item}
                          style={[
                            styles.chip,
                            request === item &&
                              styles.active
                          ]}
                          onPress={() =>
                            setRequest(item)
                          }
                        >
                          <Text style={styles.chipText}>
                            {item}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}

                <View style={styles.wrap}>
                  {destinations
                    .filter(item => item[0] !== section)
                    .map(item => (
                      <TouchableOpacity
                        key={item[0]}
                        style={styles.destination}
                        onPress={() =>
                          sendTo(item[0])
                        }
                      >
                        <Text style={styles.destinationText}>
                          {am ? item[1] : item[0]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                </View>
              </View>
            )}

            {(section === "Laboratory" ||
              section === "Imaging") && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {t("ውጤት መመዝገቢያ", "Enter Result")}
                </Text>

                {field(
                  result,
                  setResult,
                  t("የምርመራ ውጤት", "Result"),
                  "default",
                  true
                )}

                {field(
                  note,
                  setNote,
                  t("ተጨማሪ ማስታወሻ", "Additional note"),
                  "default",
                  true
                )}

                {button(
                  t("ውጤት ወደ OPD ላክ", "Return Result to OPD"),
                  returnResult
                )}
              </View>
            )}

            {section === "Pharmacy" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {t("የመድኃኒት ክፍል", "Pharmacy")}
                </Text>

                <View style={styles.wrap}>
                  {drugs.map(item => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.chip,
                        result === item &&
                          styles.active
                      ]}
                      onPress={() =>
                        setResult(item)
                      }
                    >
                      <Text style={styles.chipText}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {field(
                  result,
                  setResult,
                  t("የተሰጠው መድኃኒት", "Dispensed medicine")
                )}

                {button(
                  t("አገልግሎቱን አጠናቅቅ", "Complete Service"),
                  async () => {
                    if (!result.trim()) {
                      Alert.alert(t(
                        "መድኃኒቱን ያስገቡ",
                        "Enter medicine"
                      ));
                      return;
                    }

                    try {
                      await update(
                        ref(
                          db,
                          `hospitalDemo/patients/${patient.card}`
                        ),
                        {
                          status: "Completed",
                          dispensedMedicine: result.trim(),
                          updatedAt: Date.now(),
                          updatedBy: user.uid
                        }
                      );

                      setResult("");

                      Alert.alert(t(
                        "ተጠናቋል",
                        "Completed"
                      ));
                    } catch (e) {
                      Alert.alert("Firebase", e.message);
                    }
                  }
                )}
              </View>
            )}

            {section === "Cashier" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {t("የክፍያ ምዝገባ", "Payment Registration")}
                </Text>

                {field(
                  amount,
                  setAmount,
                  t("የክፍያ መጠን (ብር)", "Amount (ETB)"),
                  "decimal-pad"
                )}

                {field(
                  receipt,
                  setReceipt,
                  t("የደረሰኝ ቁጥር", "Receipt number")
                )}

                {label(t("የክፍያ ሁኔታ", "Payment Status"))}

                <View style={styles.wrap}>
                  {[
                    ["Paid", "ተከፍሏል"],
                    ["Unpaid", "አልተከፈለም"],
                    ["Insurance", "በጤና መድን"],
                    ["Free", "በነፃ"]
                  ].map(item => (
                    <TouchableOpacity
                      key={item[0]}
                      style={[
                        styles.chip,
                        payment === item[0] &&
                          styles.active
                      ]}
                      onPress={() =>
                        setPayment(item[0])
                      }
                    >
                      <Text style={styles.chipText}>
                        {am ? item[1] : item[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {button(
                  t("ክፍያ መዝግብ", "Save Payment"),
                  savePayment
                )}
              </View>
            )}
          </>
        )}

        {section === "Cashier" && (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>
              {t("የተሰበሰበ ገቢ", "Collected Income")}
            </Text>

            <Text style={styles.income}>
              {paidIncome.toLocaleString()} ETB
            </Text>
          </View>
        )}

        <Text style={styles.title}>
          {t("የክፍሉ ታካሚዎች", "Department Patients")}
        </Text>

        {waiting.length === 0 && (
          <Text style={styles.emptyText}>
            {t(
              "በዚህ ክፍል የተመዘገበ ታካሚ የለም",
              "No patients in this department"
            )}
          </Text>
        )}

        {waiting.map(item => (
          <TouchableOpacity
            key={item.card}
            style={styles.card}
            onPress={() => {
              setPatient(item);
              setSearch(item.card);
            }}
          >
            <Text style={styles.patientName}>
              {item.name}
            </Text>

            {recordLine(
              t("ካርድ", "Card"),
              item.card
            )}

            {recordLine(
              t("ሁኔታ", "Status"),
              item.status
            )}

            {recordLine(
              t("ጥያቄ", "Request"),
              item.request
            )}

            {recordLine(
              t("ውጤት", "Result"),
              item.result
            )}

            <Text style={styles.openText}>
              {t("ለመክፈት ይጫኑ", "Tap to open")}
            </Text>
          </TouchableOpacity>
        ))}

        {loading && (
          <ActivityIndicator
            size="large"
            color="#0756A8"
          />
        )}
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
    padding: 25,
    backgroundColor: "#EAF2FB"
  },

  hospital: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0756A8",
    textAlign: "center"
  },

  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25,
    color: "#0756A8"
  },

  loginNote: {
    textAlign: "center",
    color: "#555",
    marginTop: 20
  },

  header: {
    backgroundColor: "#0756A8",
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 8
  },

  headerTitle: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center"
  },

  headerSmall: {
    color: "white",
    fontSize: 12,
    textAlign: "center"
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8
  },

  headerAction: {
    color: "white",
    fontSize: 15,
    padding: 6,
    fontWeight: "bold"
  },

  menuContainer: {
    height: 68,
    backgroundColor: "white"
  },

  menuContent: {
    alignItems: "center",
    paddingHorizontal: 5
  },

  menuItem: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 8,
    backgroundColor: "#DDEAF8",
    justifyContent: "center"
  },

  active: {
    backgroundColor: "#8DBBF0"
  },

  menuText: {
    color: "#003D80",
    fontSize: 15,
    fontWeight: "bold"
  },

  content: {
    flex: 1
  },

  contentInner: {
    padding: 12,
    paddingBottom: 40
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0756A8",
    marginVertical: 12
  },

  dashboard: {
    flexDirection: "row",
    justifyContent: "space-between"
  },

  statBox: {
    flex: 1,
    backgroundColor: "white",
    padding: 15,
    margin: 4,
    borderRadius: 10,
    alignItems: "center",
    elevation: 2
  },

  statNumber: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0756A8"
  },

  statLabel: {
    fontSize: 13,
    color: "#333"
  },

  card: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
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
    backgroundColor: "white",
    borderRadius: 8,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginVertical: 5,
    color: "#111",
    fontSize: 15
  },

  multiline: {
    minHeight: 80,
    textAlignVertical: "top"
  },

  button: {
    backgroundColor: "#0756A8",
    borderRadius: 8,
    minHeight: 48,
    padding: 12,
    marginVertical: 5,
    alignItems: "center",
    justifyContent: "center"
  },

  selected: {
    backgroundColor: "#003D80"
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 15
  },

  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111",
    marginVertical: 8
  },

  row: {
    flexDirection: "row"
  },

  option: {
    flex: 1,
    backgroundColor: "#EAF2FB",
    padding: 12,
    margin: 4,
    borderRadius: 6,
    alignItems: "center"
  },

  optionText: {
    color: "#111",
    fontSize: 15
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
    color: "#111",
    fontSize: 14
  },

  destination: {
    backgroundColor: "#0756A8",
    padding: 12,
    margin: 4,
    borderRadius: 8
  },

  destinationText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14
  },

  patientName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0756A8",
    marginBottom: 6
  },

  recordLine: {
    fontSize: 15,
    color: "#222",
    marginVertical: 3
  },

  summary: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 12,
    marginBottom: 15
  },

  summaryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0756A8"
  },

  income: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#087A45",
    marginVertical: 10
  },

  emptyText: {
    textAlign: "center",
    color: "#777",
    padding: 20,
    fontSize: 15
  },

  openText: {
    color: "#0756A8",
    marginTop: 10,
    fontWeight: "bold"
  }
});
