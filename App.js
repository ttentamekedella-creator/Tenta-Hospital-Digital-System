import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Image, Alert, StyleSheet,
  ActivityIndicator, StatusBar
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  getAuth, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  getDatabase, ref, push, onValue, remove
} from "firebase/database";

import {
  getStorage, ref as storageRef,
  uploadBytes, getDownloadURL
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
  ["Imaging", "X-ray / Imaging"],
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

export default function App() {

  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [register, setRegister] = useState(false);

  const [language, setLanguage] = useState("am");
  const [section, setSection] = useState("Patients");
  const [records, setRecords] = useState([]);

  const [name, setName] = useState("");
  const [card, setCard] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [test, setTest] = useState("");
  const [result, setResult] = useState("");
  const [insurance, setInsurance] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const am = language === "am";
  const t = (a, b) => am ? a : b;

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;

    const r = ref(
      db,
      `demoRecords/${user.uid}/${section}`
    );

    return onValue(r, snapshot => {
      const data = snapshot.val() || {};

      setRecords(
        Object.keys(data).map(id => ({
          id,
          ...data[id]
        })).reverse()
      );
    }, error => {
      Alert.alert("Firebase", error.message);
    });

  }, [user, section]);

  const login = async () => {
    if (!email || !password) {
      Alert.alert(t("ኢሜልና የይለፍ ቃል ያስገቡ", "Enter email and password"));
      return;
    }

    try {
      setLoading(true);

      if (register) {
        await createUserWithEmailAndPassword(
          auth, email.trim(), password
        );
      } else {
        await signInWithEmailAndPassword(
          auth, email.trim(), password
        );
      }

    } catch (e) {
      Alert.alert("Firebase", e.message);
    } finally {
      setLoading(false);
    }
  };

  const pickPhoto = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(t("የፎቶ ፈቃድ ያስፈልጋል", "Photo permission required"));
      return;
    }

    const picked =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.5,
        allowsEditing: false
      });

    if (!picked.canceled) {
      setPhoto(picked.assets[0]);
    }
  };

  const takePhoto = async () => {
    const permission =
      await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(t("የካሜራ ፈቃድ ያስፈልጋል", "Camera permission required"));
      return;
    }

    const picked =
      await ImagePicker.launchCameraAsync({
        quality: 0.5
      });

    if (!picked.canceled) {
      setPhoto(picked.assets[0]);
    }
  };

  const saveRecord = async () => {

    if (!name || !card) {
      Alert.alert(
        t("የታካሚ ስምና የካርድ ቁጥር ያስገቡ", "Enter name and card number")
      );
      return;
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
        ref(db, `demoRecords/${user.uid}/${section}`),
        {
          name,
          card,
          age,
          sex,
          test,
          result,
          insurance,
          phone,
          note,
          imageUrl,
          createdAt: Date.now()
        }
      );

      setName("");
      setCard("");
      setAge("");
      setSex("");
      setTest("");
      setResult("");
      setInsurance("");
      setPhone("");
      setNote("");
      setPhoto(null);

      Alert.alert(
        t("ተሳክቷል", "Success"),
        t("መረጃው ተቀምጧል", "Record saved")
      );

    } catch (e) {
      Alert.alert("Firebase Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = id => {
    Alert.alert(
      t("ማጥፋት", "Delete"),
      t("መረጃው ይጥፋ?", "Delete this record?"),
      [
        { text: t("አይ", "Cancel") },
        {
          text: t("አዎ", "Yes"),
          onPress: async () => {
            try {
              await remove(
                ref(db, `demoRecords/${user.uid}/${section}/${id}`)
              );
            } catch (e) {
              Alert.alert("Firebase", e.message);
            }
          }
        }
      ]
    );
  };

  const field = (value, setter, placeholder) => (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={setter}
      placeholder={placeholder}
      placeholderTextColor="#777"
    />
  );

  const button = (title, action) => (
    <TouchableOpacity
      style={styles.button}
      onPress={action}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <View style={styles.login}>
        <Text style={styles.hospital}>
          TENTA PRIMARY HOSPITAL
        </Text>

        <Text style={styles.subtitle}>
          DIGITAL SYSTEM
        </Text>

        {field(email, setEmail, "Email")}
        {field(password, setPassword, "Password")}

        {button(
          register ? "Register" : "Login",
          login
        )}

        {button(
          register ? "Login" : "Create Account",
          () => setRegister(!register)
        )}

        {loading && <ActivityIndicator />}
      </View>
    );
  }

  const selected = sections.find(s => s[0] === section);

  const filtered = records.filter(r =>
    `${r.name} ${r.card} ${r.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#0756A8" />

      <View style={styles.header}>
        <Text style={styles.headerText}>
          ተንታ መጀመሪያ ሆስፒታል
        </Text>

        <Text style={styles.headerSmall}>
          TENTA PRIMARY HOSPITAL DIGITAL SYSTEM
        </Text>

        <View style={styles.row}>
          <TouchableOpacity
            onPress={() => setLanguage(am ? "en" : "am")}
          >
            <Text style={styles.headerSmall}>
              {am ? "English" : "አማርኛ"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => signOut(auth)}>
            <Text style={styles.headerSmall}>
              {t("ውጣ", "Logout")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal style={styles.menu}>
        {sections.map(s => (
          <TouchableOpacity
            key={s[0]}
            style={[
              styles.menuItem,
              section === s[0] && styles.active
            ]}
            onPress={() => {
              setSection(s[0]);
              setSearch("");
            }}
          >
            <Text style={styles.menuText}>
              {am ? s[1] : s[0]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content}>

        <Text style={styles.title}>
          {am ? selected?.[1] : selected?.[0]}
        </Text>

        <View style={styles.card}>

          {field(name, setName, t("የታካሚ ሙሉ ስም", "Full name"))}
          {field(card, setCard, t("የካርድ ቁጥር", "Card number"))}
          {field(age, setAge, t("ዕድሜ", "Age"))}
          {field(sex, setSex, t("ፆታ", "Sex"))}
          {field(phone, setPhone, t("ስልክ ቁጥር", "Phone"))}

          {section === "Insurance" && (
            <>
              {field(
                insurance,
                setInsurance,
                t("የጤና መድን ቁጥር", "Insurance number")
              )}

              {field(
                result,
                setResult,
                t(
                  "የአባልነት ሁኔታ / የእድሳት ቀን",
                  "Membership status / renewal date"
                )
              )}
            </>
          )}

          {section === "Laboratory" && (
            <>
              <Text style={styles.label}>
                {t("የምርመራ ዝርዝር", "Laboratory tests")}
              </Text>

              <View style={styles.wrap}>
                {labTests.map(item => (
                  <TouchableOpacity
                    key={item}
                    style={styles.chip}
                    onPress={() => setTest(item)}
                  >
                    <Text>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {field(test, setTest, t("የምርመራ አይነት", "Test"))}
              {field(result, setResult, t("የላብራቶሪ ውጤት", "Laboratory result"))}
            </>
          )}

          {section === "Imaging" && (
            <>
              {field(
                test,
                setTest,
                t("X-ray / Ultrasound / Imaging", "Imaging type")
              )}

              {field(
                result,
                setResult,
                t("የምርመራ ውጤት", "Imaging report")
              )}
            </>
          )}

          {section === "Pharmacy" && (
            <>
              <View style={styles.wrap}>
                {drugs.map(item => (
                  <TouchableOpacity
                    key={item}
                    style={styles.chip}
                    onPress={() => setTest(item)}
                  >
                    <Text>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {field(test, setTest, t("የመድኃኒት ስም", "Medicine"))}
              {field(result, setResult, t("መጠንና አጠቃቀም", "Dose and usage"))}
            </>
          )}

          {!["Laboratory", "Imaging", "Pharmacy", "Insurance"].includes(section) && (
            <>
              {field(test, setTest, t("የአገልግሎት አይነት", "Service"))}
              {field(result, setResult, t("ውጤት", "Result"))}
            </>
          )}

          {field(note, setNote, t("ተጨማሪ ማስታወሻ", "Additional note"))}

          {["Laboratory", "Imaging"].includes(section) && (
            <>
              {button(
                t("ፎቶ ምረጥ", "Choose Photo"),
                pickPhoto
              )}

              {button(
                t("በካሜራ አንሳ", "Take Photo"),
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
            <ActivityIndicator size="large" color="#0756A8" />
          ) : button(t("መዝግብ", "Save Record"), saveRecord)}

        </View>

        <Text style={styles.title}>
          {t("የተመዘገቡ መረጃዎች", "Saved Records")}
        </Text>

        {field(search, setSearch, t("ፈልግ", "Search"))}

        <Text style={styles.label}>
          {t("ጠቅላላ", "Total")}: {filtered.length}
        </Text>

        {filtered.map(r => (
          <View key={r.id} style={styles.card}>

            <Text style={styles.recordName}>
              {r.name}
            </Text>

            <Text>{t("ካርድ", "Card")}: {r.card}</Text>
            <Text>{t("ዕድሜ", "Age")}: {r.age}</Text>
            <Text>{t("ፆታ", "Sex")}: {r.sex}</Text>
            <Text>{t("ስልክ", "Phone")}: {r.phone}</Text>
            <Text>{t("መድን", "Insurance")}: {r.insurance}</Text>
            <Text>{t("ምርመራ", "Test")}: {r.test}</Text>
            <Text>{t("ውጤት", "Result")}: {r.result}</Text>
            <Text>{t("ማስታወሻ", "Note")}: {r.note}</Text>

            {r.imageUrl ? (
              <Image
                source={{ uri: r.imageUrl }}
                style={styles.image}
              />
            ) : null}

            {button(
              t("ሰርዝ", "Delete"),
              () => deleteRecord(r.id)
            )}

          </View>
        ))}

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
    padding: 15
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

  row: {
    flexDirection: "row",
    justifyContent: "space-between"
  },

  menu: {
    flexGrow: 0,
    backgroundColor: "white"
  },

  menuItem: {
    padding: 12,
    margin: 3,
    borderRadius: 8,
    backgroundColor: "#DDEAF8"
  },

  active: {
    backgroundColor: "#8DBBF0"
  },

  menuText: {
    color: "#003D80",
    fontWeight: "bold"
  },

  content: {
    padding: 12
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
    padding: 12,
    marginVertical: 5,
    color: "#111"
  },

  button: {
    backgroundColor: "#0756A8",
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
    alignItems: "center"
  },

  buttonText: {
    color: "white",
    fontWeight: "bold"
  },

  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginVertical: 8
  },

  wrap: {
    flexDirection: "row",
    flexWrap: "wrap"
  },

  chip: {
    backgroundColor: "#EAF2FB",
    padding: 8,
    margin: 4,
    borderRadius: 6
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
  }

});
