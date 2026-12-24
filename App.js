import React, { useState, useEffect } from "react";

import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Image, Alert, StyleSheet,
  ActivityIndicator, StatusBar
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  getDatabase, ref, push, onValue
} from "firebase/database";

import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";

import { app } from "./firebase";

const auth = getAuth(app);
const db = getDatabase(app);
const storage = getStorage(app);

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
  "CBC", "Blood Group", "Blood Film",
  "Urinalysis", "Stool Examination",
  "HIV", "HBsAg", "HCV", "RPR",
  "FBS", "RBS", "Creatinine",
  "Urea", "ALT", "AST",
  "Pregnancy Test"
];

const drugs = [
  "Paracetamol", "Amoxicillin",
  "Metronidazole", "Ceftriaxone",
  "Ciprofloxacin", "ORS",
  "Albendazole", "Diclofenac",
  "Azithromycin", "Omeprazole"
];

const emptyForm = {
  name: "",
  card: "",
  age: "",
  sex: "",
  phone: "",
  insurance: "",
  test: "",
  result: "",
  note: "",
  amount: "",
  receipt: "",
  paymentStatus: "",
  date: ""
};

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [register, setRegister] = useState(false);
  const [language, setLanguage] = useState("am");
  const [section, setSection] = useState("Patients");
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const am = language === "am";
  const t = (a, b) => am ? a : b;

  const update = (key, value) => {
    setForm(old => ({
      ...old,
      [key]: value
    }));
  };

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;

    setRecords([]);

    const recordRef = ref(
      db,
      `demoRecords/${user.uid}/${section}`
    );

    return onValue(
      recordRef,
      snapshot => {
        const data = snapshot.val() || {};

        setRecords(
          Object.keys(data)
            .map(id => ({ id, ...data[id] }))
            .sort(
              (a, b) =>
                (b.createdAt || 0) -
                (a.createdAt || 0)
            )
        );
      },
      error => {
        Alert.alert("Firebase", error.message);
      }
    );
  }, [user, section]);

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
      if (register) {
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
    } catch (e) {
      Alert.alert("Firebase", e.message);
    } finally {
      setLoading(false);
    }
  };

  const pickPhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          t(
            "የፎቶ ፈቃድ ያስፈልጋል",
            "Photo permission is required"
          )
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.5
        });

      if (!result.canceled) {
        setPhoto(result.assets[0]);
      }
    } catch (e) {
      Alert.alert("Photo", e.message);
    }
  };

  const takePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          t(
            "የካሜራ ፈቃድ ያስፈልጋል",
            "Camera permission is required"
          )
        );
        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          quality: 0.5
        });

      if (!result.canceled) {
        setPhoto(result.assets[0]);
      }
    } catch (e) {
      Alert.alert("Camera", e.message);
    }
  };

  const saveRecord = async () => {
    if (!form.name.trim() || !form.card.trim()) {
      Alert.alert(t(
        "የታካሚ ስምና የካርድ ቁጥር ያስገቡ",
        "Enter name and card number"
      ));
      return;
    }

    if (section === "Cashier") {
      if (!form.receipt.trim() ||
          !form.paymentStatus) {
        Alert.alert(t(
          "የደረሰኝ ቁጥርና የክፍያ ሁኔታ ያስገቡ",
          "Enter receipt number and payment status"
        ));
        return;
      }

      if (
        !form.amount.trim() ||
        !Number.isFinite(Number(form.amount)) ||
        Number(form.amount) < 0
      ) {
        Alert.alert(t(
          "የክፍያ መጠን ያስገቡ",
          "Enter a valid amount"
        ));
        return;
      }
    }

    setLoading(true);

    try {
      let imageUrl = "";

      if (photo) {
        const response = await fetch(photo.uri);
        const blob = await response.blob();

        const imageRef = storageRef(
          storage,
          `demoMedicalImages/${user.uid}/${Date.now()}.jpg`
        );

        await uploadBytes(imageRef, blob, {
          contentType: "image/jpeg"
        });

        imageUrl = await getDownloadURL(imageRef);
      }

      await push(
        ref(
          db,
          `demoRecords/${user.uid}/${section}`
        ),
        {
          ...form,
          amount:
            section === "Cashier"
              ? Number(form.amount)
              : null,
          imageUrl,
          createdBy: user.uid,
          createdAt: Date.now()
        }
      );

      setForm({ ...emptyForm });
      setPhoto(null);

      Alert.alert(
        t("ተሳክቷል", "Success"),
        t(
          "መረጃው ተቀምጧል",
          "Record saved"
        )
      );
    } catch (e) {
      Alert.alert("Firebase Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (
    key, placeholder, options = {}
  ) => (
    <TextInput
      style={styles.input}
      value={form[key]}
      onChangeText={value =>
        update(key, value)
      }
      placeholder={placeholder}
      placeholderTextColor="#777"
      {...options}
    />
  );

  const button = (
    title, action, selected = false
  ) => (
    <TouchableOpacity
      style={[
        styles.button,
        selected && styles.selectedButton
      ]}
      onPress={action}
    >
      <Text style={styles.buttonText}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const label = title => (
    <Text style={styles.label}>
      {title}
    </Text>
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

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
        />

        {button(
          register ? "Register" : "Login",
          login
        )}

        {button(
          register ? "Login" : "Create Account",
          () => setRegister(!register)
        )}

        {loading && (
          <ActivityIndicator
            size="large"
            color="#0756A8"
          />
        )}
      </View>
    );
  }

  const selected = sections.find(
    item => item[0] === section
  );

  const filtered = records.filter(record =>
    `${record.name || ""} ${record.card || ""} ${record.phone || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalIncome = filtered.reduce(
    (sum, record) =>
      record.paymentStatus === "Paid"
        ? sum + Number(record.amount || 0)
        : sum,
    0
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

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#0756A8"
        barStyle="light-content"
      />

      <View style={styles.header}>
        <Text style={styles.headerText}>
          ተንታ መጀመሪያ ሆስፒታል
        </Text>

        <Text style={styles.headerSmall}>
          TENTA PRIMARY HOSPITAL DIGITAL SYSTEM
        </Text>

        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() =>
              setLanguage(am ? "en" : "am")
            }
          >
            <Text style={styles.headerSmall}>
              {am ? "English" : "አማርኛ"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => signOut(auth)}
          >
            <Text style={styles.headerSmall}>
              {t("ውጣ", "Logout")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.menuContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={
            styles.menuContent
          }
        >
          {sections.map(item => (
            <TouchableOpacity
              key={item[0]}
              style={[
                styles.menuItem,
                section === item[0] &&
                  styles.active
              ]}
              onPress={() => {
                setSection(item[0]);
                setForm({ ...emptyForm });
                setPhoto(null);
                setSearch("");
              }}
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
        contentContainerStyle={
          styles.contentInner
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          {am ? selected?.[1] : selected?.[0]}
        </Text>

        <View style={styles.card}>
          {field(
            "name",
            t(
              "የታካሚ ሙሉ ስም",
              "Full name"
            )
          )}

          {field(
            "card",
            t("የካርድ ቁጥር", "Card number")
          )}

          {field(
            "age",
            t("ዕድሜ", "Age"),
            { keyboardType: "numeric" }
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
                  update("sex", item)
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
            "phone",
            t("ስልክ ቁጥር", "Phone"),
            { keyboardType: "phone-pad" }
          )}

          {section === "Insurance" && (
            <>
              {field(
                "insurance",
                t(
                  "የጤና መድን ቁጥር",
                  "Insurance number"
                )
              )}

              {field(
                "result",
                t(
                  "የአባልነት ሁኔታ / የእድሳት ቀን",
                  "Membership status / renewal date"
                )
              )}
            </>
          )}

          {section === "Laboratory" && (
            <>
              {label(t(
                "የምርመራ ዝርዝር",
                "Laboratory tests"
              ))}

              <View style={styles.wrap}>
                {labTests.map(item => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.chip,
                      form.test === item &&
                        styles.active
                    ]}
                    onPress={() =>
                      update("test", item)
                    }
                  >
                    <Text style={styles.chipText}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {field(
                "test",
                t(
                  "የምርመራ አይነት",
                  "Test"
                )
              )}

              {field(
                "result",
                t(
                  "የላቦራቶሪ ውጤት",
                  "Result"
                )
              )}
            </>
          )}

          {section === "Imaging" && (
            <>
              {field(
                "test",
                "X-ray / Ultrasound / Imaging"
              )}

              {field(
                "result",
                t(
                  "የራጅ ውጤት",
                  "Imaging report"
                )
              )}
            </>
          )}

          {section === "Pharmacy" && (
            <>
              {label(t(
                "የመድኃኒት ዝርዝር",
                "Medicine list"
              ))}

              <View style={styles.wrap}>
                {drugs.map(item => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.chip,
                      form.test === item &&
                        styles.active
                    ]}
                    onPress={() =>
                      update("test", item)
                    }
                  >
                    <Text style={styles.chipText}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {field(
                "test",
                t(
                  "የመድኃኒት ስም",
                  "Medicine"
                )
              )}

              {field(
                "result",
                t(
                  "መጠንና አጠቃቀም",
                  "Dose and usage"
                )
              )}
            </>
          )}

          {section === "Cashier" && (
            <>
              {field(
                "test",
                t(
                  "የአገልግሎት አይነት",
                  "Service"
                )
              )}

              {field(
                "amount",
                t(
                  "የክፍያ መጠን (ብር)",
                  "Amount (ETB)"
                ),
                { keyboardType: "decimal-pad" }
              )}

              {field(
                "receipt",
                t(
                  "የደረሰኝ ቁጥር",
                  "Receipt number"
                )
              )}

              {field(
                "insurance",
                t(
                  "የጤና መድን ቁጥር",
                  "Insurance number"
                )
              )}

              {label(t(
                "የክፍያ ሁኔታ",
                "Payment status"
              ))}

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
                      form.paymentStatus ===
                        item[0] &&
                        styles.active
                    ]}
                    onPress={() =>
                      update(
                        "paymentStatus",
                        item[0]
                      )
                    }
                  >
                    <Text style={styles.chipText}>
                      {am ? item[1] : item[0]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {field(
                "date",
                t(
                  "የክፍያ ቀን",
                  "Payment date"
                )
              )}
            </>
          )}

          {section === "SocialWorker" && (
            <>
              {field(
                "test",
                t(
                  "የድጋፍ አይነት",
                  "Support type"
                )
              )}

              {field(
                "result",
                t(
                  "የነፃ አገልግሎት ፈቃድ",
                  "Exemption approval"
                )
              )}
            </>
          )}

          {section === "Appointments" && (
            <>
              {field(
                "test",
                t(
                  "የቀጠሮ ቀን",
                  "Appointment date"
                )
              )}

              {field(
                "result",
                t(
                  "የቀጠሮ ምክንያት",
                  "Reason"
                )
              )}
            </>
          )}

          {section === "Referral" && (
            <>
              {field(
                "test",
                t(
                  "የሚላክበት ተቋም",
                  "Referral facility"
                )
              )}

              {field(
                "result",
                t(
                  "የሪፈራል ምክንያት",
                  "Reason"
                )
              )}
            </>
          )}

          {![
            "Laboratory",
            "Imaging",
            "Pharmacy",
            "Insurance",
            "Cashier",
            "SocialWorker",
            "Appointments",
            "Referral"
          ].includes(section) && (
            <>
              {field(
                "test",
                t(
                  "የአገልግሎት አይነት",
                  "Service"
                )
              )}

              {field(
                "result",
                t("ውጤት", "Result")
              )}
            </>
          )}

          {field(
            "note",
            t(
              "ተጨማሪ ማስታወሻ",
              "Additional note"
            ),
            {
              multiline: true,
              style: [
                styles.input,
                styles.noteInput
              ]
            }
          )}

          {[
            "Laboratory",
            "Imaging"
          ].includes(section) && (
            <>
              {button(
                t(
                  "ፎቶ ምረጥ",
                  "Choose Photo"
                ),
                pickPhoto
              )}

              {button(
                t(
                  "በካሜራ አንሳ",
                  "Take Photo"
                ),
                takePhoto
              )}

              {photo && (
                <Image
                  source={{ uri: photo.uri }}
                  style={styles.image}
                />
              )}
            </>
          )}

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#0756A8"
            />
          ) : (
            button(
              t("መዝግብ", "Save Record"),
              saveRecord
            )
          )}
        </View>

        <Text style={styles.title}>
          {t(
            "የተመዘገቡ መረጃዎች",
            "Saved Records"
          )}
        </Text>

        <TextInput
          style={styles.input}
          value={search}
          onChangeText={setSearch}
          placeholder={t(
            "በስም ወይም በካርድ ቁጥር ፈልግ",
            "Search"
          )}
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>
          {t(
            "ጠቅላላ ታካሚዎች",
            "Total"
          )}: {filtered.length}
        </Text>

        {section === "Cashier" && (
          <View style={styles.summary}>
            <Text style={styles.summaryText}>
              {t(
                "የተሰበሰበ ገቢ",
                "Collected income"
              )}
            </Text>

            <Text style={styles.income}>
              {totalIncome.toLocaleString()} ETB
            </Text>

            <Text style={styles.recordLine}>
              {t(
                "የክፍያ መዝገቦች",
                "Payment records"
              )}: {filtered.length}
            </Text>
          </View>
        )}

        {filtered.map(record => (
          <View
            key={record.id}
            style={styles.card}
          >
            <Text style={styles.recordName}>
              {record.name}
            </Text>

            {recordLine(
              t("ካርድ", "Card"),
              record.card
            )}

            {recordLine(
              t("ዕድሜ", "Age"),
              record.age
            )}

            {recordLine(
              t("ፆታ", "Sex"),
              record.sex
            )}

            {recordLine(
              t("ስልክ", "Phone"),
              record.phone
            )}

            {recordLine(
              t("መድን", "Insurance"),
              record.insurance
            )}

            {recordLine(
              t("አገልግሎት", "Service"),
              record.test
            )}

            {recordLine(
              t("ውጤት", "Result"),
              record.result
            )}

            {recordLine(
              t("ማስታወሻ", "Note"),
              record.note
            )}

            {recordLine(
              t("የደረሰኝ ቁጥር", "Receipt"),
              record.receipt
            )}

            {recordLine(
              t("የክፍያ መጠን", "Amount"),
              record.amount != null
                ? `${record.amount} ETB`
                : null
            )}

            {recordLine(
              t("የክፍያ ሁኔታ", "Status"),
              record.paymentStatus
            )}

            {recordLine(
              t("ቀን", "Date"),
              record.date
            )}

            {record.imageUrl ? (
              <Image
                source={{
                  uri: record.imageUrl
                }}
                style={styles.image}
              />
            ) : null}
          </View>
        ))}

        {filtered.length === 0 && (
          <Text style={styles.emptyText}>
            {t(
              "ምንም የተመዘገበ መረጃ የለም",
              "No records found"
            )}
          </Text>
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
    textAlign: "center",
    marginBottom: 25,
    color: "#0756A8"
  },

  header: {
    backgroundColor: "#0756A8",
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 10
  },

  headerText: {
    color: "white",
    fontSize: 21,
    fontWeight: "bold",
    textAlign: "center"
  },

  headerSmall: {
    color: "white",
    fontSize: 13,
    textAlign: "center",
    padding: 6
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  menuContainer: {
    height: 68,
    backgroundColor: "white",
    justifyContent: "center"
  },

  menuContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
    paddingVertical: 8
  },

  menuItem: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 9,
    backgroundColor: "#DDEAF8",
    justifyContent: "center",
    alignItems: "center"
  },

  active: {
    backgroundColor: "#8DBBF0"
  },

  menuText: {
    color: "#003D80",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    includeFontPadding: true
  },

  content: {
    flex: 1
  },

  contentInner: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 35
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0756A8",
    marginVertical: 12
  },

  card: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2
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

  noteInput: {
    minHeight: 60,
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

  selectedButton: {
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

  image: {
    width: "100%",
    height: 260,
    resizeMode: "contain",
    marginVertical: 10
  },

  recordName: {
    fontSize: 19,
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
    marginBottom: 15,
    elevation: 3
  },

  summaryText: {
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
  }
});
