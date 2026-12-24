import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  Alert, StyleSheet, ActivityIndicator
} from "react-native";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  ref, push, set, update, onValue, get
} from "firebase/database";

import { auth, database } from "./firebase";

const DEPTS = [
 "ካርድ ክፍል", "OPD", "አዋቂ ህክምና",
 "የህፃናት ህክምና", "MCH", "ANC", "PNC",
 "Family Planning", "Laboratory", "Pharmacy",
 "Cashier", "Emergency", "Radiology",
 "Injection", "Dressing", "Minor Surgery",
 "TB Clinic", "ART Clinic", "Nutrition",
 "Inpatient", "Delivery", "Management"
];

const LAB = [
 "CBC", "Hgb", "Blood Film", "Blood Group",
 "Malaria", "Urinalysis", "Stool Examination",
 "Blood Sugar", "HIV", "HBsAg", "HCV",
 "VDRL", "Creatinine", "Urea", "ALT", "AST"
];

const SERVICES = [
 "የህክምና ካርድ", "የላብራቶሪ ምርመራ",
 "የመድኃኒት ክፍያ", "አልትራሳውንድ",
 "X-Ray", "አልጋ ክፍያ", "የቀዶ ህክምና"
];

const ROOT = "hospitalDemo";

export default function App() {

 const [user, setUser] = useState(null);
 const [loading, setLoading] = useState(true);
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");

 const [dept, setDept] = useState("");
 const [patients, setPatients] = useState({});
 const [orders, setOrders] = useState({});
 const [prices, setPrices] = useState({});

 const [name, setName] = useState("");
 const [age, setAge] = useState("");
 const [sex, setSex] = useState("");
 const [card, setCard] = useState("");
 const [search, setSearch] = useState("");

 const [selected, setSelected] = useState(null);
 const [diagnosis, setDiagnosis] = useState("");
 const [orderText, setOrderText] = useState("");
 const [result, setResult] = useState("");
 const [price, setPrice] = useState("");

 useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, u => {
   setUser(u);
   setLoading(false);
  });
  return unsubscribe;
 }, []);

 useEffect(() => {
  if (!user) return;

  const p = onValue(ref(database, ROOT + "/patients"),
   s => setPatients(s.val() || {}),
   e => Alert.alert("Firebase", e.message));

  const o = onValue(ref(database, ROOT + "/orders"),
   s => setOrders(s.val() || {}),
   e => Alert.alert("Firebase", e.message));

  const r = onValue(ref(database, ROOT + "/prices"),
   s => setPrices(s.val() || {}),
   e => Alert.alert("Firebase", e.message));

  return () => { p(); o(); r(); };
 }, [user]);

 const login = async () => {
  try {
   await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (e) {
   Alert.alert("መግባት አልተሳካም", e.message);
  }
 };

 // አዲስ ታካሚ ቋሚ ምዝገባ
 const registerPatient = async () => {

  const patientName = String(name || "").trim();
  const patientAge = String(age || "").trim();
  const patientSex = String(sex || "").trim();
  const patientCard = String(card || "").trim();

  if (!patientName || !patientAge || !patientSex || !patientCard) {
   Alert.alert("ማስጠንቀቂያ", "ሁሉንም መረጃ ያስገቡ");
   return;
  }

  if (/[.#$\/\[\]]/.test(patientCard)) {
   Alert.alert(
    "የካርድ ቁጥር ስህተት",
    "የካርድ ቁጥሩ ልዩ ምልክቶችን መያዝ የለበትም።"
   );
   return;
  }

  try {
   const patientsRef = ref(database, ROOT + "/patients");

   const snapshot = await get(patientsRef);
   const existingPatients = snapshot.val() || {};

   const duplicate = Object.values(existingPatients).some(
    patient =>
     String(patient?.card || "").trim() === patientCard
   );

   if (duplicate) {
    Alert.alert(
     "ተደጋጋሚ መዝገብ",
     "ይህ የካርድ ቁጥር ከዚህ በፊት ተመዝግቧል።"
    );
    return;
   }

   const patientRef = ref(
    database,
    ROOT + "/patients/" + patientCard
   );

   await set(patientRef, {
    name: patientName,
    age: patientAge,
    sex: patientSex,
    card: patientCard,
    createdAt: Date.now(),
    registeredBy: user?.uid || ""
   });

   setName("");
   setAge("");
   setSex("");
   setCard("");

   Alert.alert(
    "ተሳክቷል",
    "ታካሚው በቋሚነት ተመዝግቧል።"
   );

  } catch (e) {
   Alert.alert("ስህተት", e.message);
  }
 };

 const sendOrder = async (target, item) => {
  if (!selected || !item.trim()) {
   Alert.alert("ማስጠንቀቂያ", "ታካሚና ትዕዛዝ ይምረጡ");
   return;
  }

  try {
   await push(ref(database, ROOT + "/orders"), {
    patientId: selected.id,
    patientName: selected.name,
    card: selected.card,
    from: dept,
    target,
    item,
    diagnosis,
    status: "Pending",
    result: "",
    createdAt: Date.now()
   });

   setOrderText("");
   Alert.alert("ተልኳል", target + " ክፍል ደርሷል");
  } catch (e) {
   Alert.alert("ስህተት", e.message);
  }
 };

 const completeOrder = async id => {
  if (!result.trim()) {
   Alert.alert("ማስጠንቀቂያ", "ውጤት ያስገቡ");
   return;
  }

  try {
   await update(ref(database, ROOT + "/orders/" + id), {
    result,
    status: "Completed",
    completedAt: Date.now()
   });
   setResult("");
   Alert.alert("ተሳክቷል", "ውጤቱ ተመዝግቧል");
  } catch (e) {
   Alert.alert("ስህተት", e.message);
  }
 };

 const savePrice = async service => {
  if (!price || isNaN(Number(price))) {
   Alert.alert("ስህተት", "ትክክለኛ ዋጋ ያስገቡ");
   return;
  }

  try {
   await set(ref(database, ROOT + "/prices/" + service), Number(price));
   setPrice("");
   Alert.alert("ተሳክቷል", "ዋጋው ተመዝግቧል");
  } catch (e) {
   Alert.alert("ስህተት", e.message);
  }
 };

 const button = (title, action) => (
  <TouchableOpacity style={styles.button} onPress={action}>
   <Text style={styles.buttonText}>{title}</Text>
  </TouchableOpacity>
 );

 const input = (placeholder, value, setter) => (
  <TextInput
   style={styles.input}
   placeholder={placeholder}
   value={value}
   onChangeText={setter}
  />
 );

 const patientList = Object.entries(patients)
  .map(([id, p]) => ({ id, ...p }))
  .filter(p =>
   !search ||
   (p.name || "").includes(search) ||
   (p.card || "").includes(search)
  );

 const orderList = Object.entries(orders)
  .map(([id, o]) => ({ id, ...o }));

 const sortedOrders = orderList.slice().sort(
  (a, b) =>
   (Number(b.createdAt) || 0) -
   (Number(a.createdAt) || 0)
 );

 if (loading) {
  return <ActivityIndicator style={{ flex: 1 }} size="large" />;
 }

 if (!user) {
  return (
   <View style={styles.login}>
    <Text style={styles.title}>TENTA HOSPITAL</Text>
    <Text style={styles.subtitle}>DIGITAL SYSTEM</Text>

    {input("Email", email, setEmail)}
    {input("Password", password, setPassword)}

    {button("ግባ / LOGIN", login)}
   </View>
  );
 }

 if (!dept) {
  return (
   <ScrollView style={styles.page}>
    <Text style={styles.title}>Tenta Primary Hospital</Text>
    <Text style={styles.subtitle}>Digital Management System</Text>
    <Text>{user.email}</Text>

    {DEPTS.map(d => (
     <View key={d}>{button(d, () => setDept(d))}</View>
    ))}

    {button("ውጣ", () => signOut(auth))}
   </ScrollView>
  );
 }

 return (
  <ScrollView style={styles.page}>
   <Text style={styles.title}>{dept}</Text>

   {button("← ወደ ክፍሎች", () => {
    setDept("");
    setSelected(null);
   })}

   {dept === "ካርድ ክፍል" && (
    <View>
     <Text style={styles.heading}>አዲስ ታካሚ ምዝገባ</Text>
     {input("የታካሚ ሙሉ ስም", name, setName)}
     {input("እድሜ", age, setAge)}
     {input("ፆታ", sex, setSex)}
     {input("የካርድ ቁጥር", card, setCard)}
     {button("ታካሚ መዝግብ", registerPatient)}
    </View>
   )}

   <Text style={styles.heading}>ታካሚ ፈልግ</Text>
   {input("ስም ወይም ካርድ ቁጥር", search, setSearch)}

   {patientList.map(p => (
    <TouchableOpacity
     key={p.id}
     style={styles.card}
     onPress={() => setSelected(p)}
    >
     <Text>{p.name}</Text>
     <Text>ካርድ፦ {p.card}</Text>
     <Text>እድሜ፦ {p.age} | {p.sex}</Text>
    </TouchableOpacity>
   ))}

   {selected && (
    <View style={styles.card}>
     <Text style={styles.heading}>የተመረጠ ታካሚ</Text>
     <Text>{selected.name}</Text>
     <Text>ካርድ፦ {selected.card}</Text>
    </View>
   )}

   {[
    "OPD", "አዋቂ ህክምና", "የህፃናት ህክምና",
    "MCH", "ANC", "Emergency", "Inpatient"
   ].includes(dept) && selected && (
    <View>
     <Text style={styles.heading}>የሐኪም ትዕዛዝ</Text>

     {input(
      "የህመም ምርመራ / Diagnosis",
      diagnosis,
      setDiagnosis
     )}

     <Text>Laboratory Tests</Text>

     {LAB.map(t => (
      <View key={t}>
       {button(t, () => sendOrder("Laboratory", t))}
      </View>
     ))}

     {input("የመድኃኒት ትዕዛዝ", orderText, setOrderText)}

     {button(
      "ወደ Pharmacy ላክ",
      () => sendOrder("Pharmacy", orderText)
     )}

     <Text style={styles.heading}>የተመለሱ ውጤቶች</Text>

     {sortedOrders.filter(o =>
      o.patientId === selected.id &&
      o.status === "Completed"
     ).map(o => (
      <View key={o.id} style={styles.card}>
       <Text>{o.item}</Text>
       <Text>ከክፍል፦ {o.target}</Text>
       <Text>ውጤት፦ {o.result}</Text>
      </View>
     ))}
    </View>
   )}

   {[
    "Laboratory", "Pharmacy", "Radiology",
    "Injection", "Dressing", "Minor Surgery"
   ].includes(dept) && (
    <View>
     <Text style={styles.heading}>የመጡ ትዕዛዞች</Text>

     {sortedOrders.filter(o =>
      o.target === dept
     ).map(o => (
      <View key={o.id} style={styles.card}>
       <Text>ታካሚ፦ {o.patientName}</Text>
       <Text>ካርድ፦ {o.card}</Text>
       <Text>ከክፍል፦ {o.from}</Text>
       <Text>ትዕዛዝ፦ {o.item}</Text>
       <Text>Diagnosis፦ {o.diagnosis || "-"}</Text>
       <Text>ሁኔታ፦ {o.status}</Text>
       <Text>የታዘዘበት፦ {
        o.createdAt ? new Date(o.createdAt).toLocaleString() : "-"
       }</Text>

       {o.status === "Pending" ? (
        <View>
         {input(
          "ውጤት / የተሰጠ አገልግሎት",
          result,
          setResult
         )}
         {button("ውጤት ላክ", () => completeOrder(o.id))}
        </View>
       ) : (
        <View>
         <Text>ውጤት፦ {o.result}</Text>
         <Text>የተጠናቀቀበት፦ {
          o.completedAt
           ? new Date(o.completedAt).toLocaleString()
           : "-"
         }</Text>
        </View>
       )}
      </View>
     ))}
     {sortedOrders.filter(o => o.target === dept).length === 0 && (
      <Text>ለዚህ ክፍል የተላከ ትዕዛዝ የለም።</Text>
     )}
    </View>
   )}

   {dept === "Cashier" && (
    <View>
     <Text style={styles.heading}>የክፍያ ክፍል</Text>

     {SERVICES.map(s => (
      <View key={s} style={styles.card}>
       <Text>{s}</Text>
       <Text>ዋጋ፦ {prices[s] || 0} ብር</Text>

       {selected && button("ክፍያ መዝግብ", async () => {
        try {
         await push(ref(database, ROOT + "/payments"), {
          patientId: selected.id,
          patientName: selected.name,
          service: s,
          amount: prices[s] || 0,
          date: Date.now(),
          recordedBy: user.uid
         });
         Alert.alert("ተሳክቷል", "ክፍያ ተመዝግቧል");
        } catch (e) {
         Alert.alert("ስህተት", e.message);
        }
       })}
      </View>
     ))}
    </View>
   )}

   {dept === "Management" && (
    <View>
     <Text style={styles.heading}>የዋጋ አስተዳደር</Text>

     {input("አዲስ ዋጋ", price, setPrice)}

     {SERVICES.map(s => (
      <View key={s}>
       {button(
        s + " - " + (prices[s] || 0) + " ብር",
        () => savePrice(s)
       )}
      </View>
     ))}

     <Text style={styles.heading}>የሪፖርት ማጠቃለያ</Text>
     <Text>የተመዘገቡ ታካሚዎች፦ {Object.keys(patients).length}</Text>
     <Text>ጠቅላላ ትዕዛዞች፦ {orderList.length}</Text>
     <Text>
      የተጠናቀቁ፦ {
       orderList.filter(o => o.status === "Completed").length
      }
     </Text>
     <Text>
      በመጠባበቅ ላይ፦ {
       orderList.filter(o => o.status !== "Completed").length
      }
     </Text>

     <Text style={styles.heading}>
      የሁሉም ክፍሎች ቋሚ የትዕዛዝ ታሪክ
     </Text>

     {sortedOrders.map(o => (
      <View key={o.id} style={styles.card}>
       <Text>ታካሚ፦ {o.patientName || "-"}</Text>
       <Text>ካርድ ቁጥር፦ {o.card || "-"}</Text>
       <Text>ከክፍል፦ {o.from || "-"}</Text>
       <Text>ወደ ክፍል፦ {o.target || "-"}</Text>
       <Text>ትዕዛዝ፦ {o.item || "-"}</Text>
       <Text>Diagnosis፦ {o.diagnosis || "-"}</Text>
       <Text>ሁኔታ፦ {o.status || "Pending"}</Text>
       <Text>ውጤት፦ {o.result || "ገና አልተመለሰም"}</Text>
       <Text>
        የታዘዘበት ቀን፦ {
         o.createdAt
          ? new Date(o.createdAt).toLocaleString()
          : "-"
        }
       </Text>
       {o.completedAt && (
        <Text>
         የተጠናቀቀበት፦ {
          new Date(o.completedAt).toLocaleString()
         }
        </Text>
       )}
      </View>
     ))}

     {sortedOrders.length === 0 && (
      <Text>ምንም የትዕዛዝ መዝገብ የለም።</Text>
     )}
    </View>
   )}

  </ScrollView>
 );
}

const styles = StyleSheet.create({
 page: {
  flex: 1,
  backgroundColor: "#F3F7FC",
  padding: 15
 },
 login: {
  flex: 1,
  justifyContent: "center",
  backgroundColor: "#FFFFFF",
  padding: 25
 },
 title: {
  fontSize: 24,
  fontWeight: "bold",
  color: "#0756A8",
  textAlign: "center",
  marginBottom: 12
 },
 subtitle: {
  textAlign: "center",
  fontSize: 16,
  marginBottom: 20
 },
 heading: {
  fontSize: 19,
  fontWeight: "bold",
  marginVertical: 12,
  color: "#0756A8"
 },
 input: {
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#BCCBDA",
  borderRadius: 8,
  padding: 12,
  marginVertical: 5
 },
 button: {
  backgroundColor: "#0756A8",
  padding: 13,
  borderRadius: 8,
  marginVertical: 4
 },
 buttonText: {
  color: "white",
  textAlign: "center",
  fontWeight: "bold"
 },
 card: {
  backgroundColor: "#FFFFFF",
  borderRadius: 8,
  padding: 12,
  marginVertical: 5,
  borderWidth: 1,
  borderColor: "#D8E1EA"
 }
});
