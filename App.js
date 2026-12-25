import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, ScrollView,
  TouchableOpacity, Alert, StyleSheet, StatusBar
} from "react-native";

import {
  ref, set, update, onValue, runTransaction
} from "firebase/database";

import { database } from "./firebase";

const ROOT = "hospitalDemo";

const DEPTS = {
  "Card Room": ["New Patient", "Follow-up", "Appointment", "Referral", "Medical Records"],
  "OPD": ["General OPD", "Pediatrics", "MCH", "NCD", "TB", "ART"],
  "Laboratory": ["Hematology", "Clinical Chemistry", "Serology", "Parasitology", "Microbiology", "Immunology", "Molecular"],
  "Pharmacy": ["OPD Pharmacy", "Emergency Pharmacy", "Inpatient Pharmacy", "Drug Store"],
  "Nursing": ["OPD Nursing", "Emergency Nursing", "Inpatient Nursing"],
  "Adult Ward": ["Male Ward", "Female Ward", "Medical Ward", "Surgical Ward"],
  "Maternal Health": ["ANC", "PNC", "Delivery", "Family Planning", "PMTCT"],
  "Child Health": ["Pediatrics", "NICU", "Immunization", "Nutrition"],
  "Surgery": ["Major Surgery", "Minor Surgery", "Anesthesia", "Recovery"],
  "Emergency": ["Triage", "Resuscitation", "Treatment", "Observation"],
  "Radiology": ["X-Ray", "Ultrasound", "CT", "ECG"],
  "Dental": ["Examination", "Treatment", "Extraction"],
  "Eye Care": ["Examination", "Visual Acuity", "Referral"],
  "TB Clinic": ["Diagnosis", "DOT", "Follow-up"],
  "ART Clinic": ["Testing", "Treatment", "Viral Load", "Counseling"],
  "Nutrition": ["OTP", "Stabilization", "Counseling"],
  "Mental Health": ["Assessment", "Treatment", "Counseling"],
  "Physiotherapy": ["Assessment", "Rehabilitation", "Therapy"],
  "Health Insurance": ["Registration", "Verification", "Claims"],
  "Cashier": ["Cash Payment", "Insurance", "Receipt", "Daily Report"],
  "Social Work": ["Patient Support", "Support Account", "Referral"],
  "Infection Prevention": ["IPC", "Sterilization", "Waste Management"],
  "Quality Assurance": ["Quality Control", "Audit", "Patient Safety"],
  "HMIS": ["Daily Report", "Monthly Report", "Annual Report"],
  "Human Resource": ["Employees", "Attendance", "Leave", "Assignment"],
  "Finance": ["Budget", "Income", "Expense", "Salary"],
  "Procurement": ["Purchase Request", "Tender", "Supply"],
  "Property": ["Store", "Laboratory Supplies", "Equipment", "Drugs"],
  "Maintenance": ["Equipment", "Electrical", "Water", "General Maintenance"],
  "Cleaning": ["Cleaning", "Laundry", "Waste Disposal"],
  "Food Service": ["Kitchen", "Patient Food"],
  "Ambulance": ["Referral", "Vehicle Management"],
  "Security": ["Gate", "Property Control"],
  "IT": ["Users", "Permissions", "Data Protection"],
  "Management": ["Planning", "Performance", "Reports", "Decisions"]
};

const LAB = {
  Hematology: [
    "CBC", "WBC", "RBC", "HGB", "HCT", "MCV",
    "MCH", "MCHC", "Platelet", "ESR",
    "Blood Film", "Reticulocyte Count"
  ],
  "Clinical Chemistry": [
    "FBS", "RBS", "Urea", "Creatinine",
    "Uric Acid", "ALT", "AST", "ALP",
    "Total Bilirubin", "Direct Bilirubin",
    "Albumin", "Total Protein", "Cholesterol",
    "HDL", "LDL", "Triglycerides", "HbA1c",
    "Sodium", "Potassium", "Chloride", "Calcium"
  ],
  Serology: [
    "HIV", "HBsAg", "HCV", "RPR", "VDRL",
    "CRP", "RF", "ASO", "Widal", "Weil Felix"
  ],
  Parasitology: [
    "Stool Examination", "Urine Examination",
    "Wet Mount", "Malaria Blood Film", "Occult Blood"
  ],
  Microbiology: [
    "Gram Stain", "Culture and Sensitivity",
    "AFB", "KOH", "India Ink"
  ],
  Immunology: [
    "Pregnancy Test", "PSA", "TSH", "T3", "T4", "CD4"
  ],
  Molecular: ["GeneXpert", "Viral Load", "PCR"]
};

const SERVICES = {
  Pharmacy: [
    "Paracetamol", "Amoxicillin", "Ceftriaxone",
    "Metronidazole", "Omeprazole", "ORS",
    "Normal Saline", "Insulin", "Enalapril", "Amlodipine"
  ],
  Radiology: ["X-Ray", "Ultrasound", "CT", "ECG"],
  Nursing: [
    "Vital Signs", "Medication Administration",
    "IV Fluid", "Wound Care", "Injection",
    "Patient Follow-up"
  ],
  Emergency: [
    "Triage", "Emergency Assessment",
    "Treatment", "Observation", "Referral"
  ],
  "Adult Ward": [
    "Admission", "Bed Assignment",
    "Daily Follow-up", "Discharge"
  ],
  "Maternal Health": [
    "ANC", "PNC", "Delivery", "Family Planning"
  ],
  "Child Health": [
    "Pediatric Assessment", "Immunization", "Nutrition"
  ],
  Surgery: [
    "Preoperative Assessment", "Operation",
    "Postoperative Follow-up"
  ],
  Dental: ["Dental Examination", "Treatment", "Extraction"],
  "Eye Care": ["Visual Acuity", "Eye Examination", "Referral"],
  Physiotherapy: ["Assessment", "Therapy", "Rehabilitation"],
  Nutrition: ["Assessment", "Nutrition Counseling"],
  "Mental Health": ["Assessment", "Treatment", "Counseling"],
  "TB Clinic": ["TB Assessment", "DOT", "Follow-up"],
  "ART Clinic": ["ART Follow-up", "Viral Load", "Counseling"]
};

const ORDERABLE = [
  "Laboratory", "Pharmacy", "Nursing", "Adult Ward",
  "Maternal Health", "Child Health", "Surgery", "Emergency",
  "Radiology", "Dental", "Eye Care", "TB Clinic",
  "ART Clinic", "Nutrition", "Mental Health", "Physiotherapy"
];

const WORK_FIELDS = {
  Pharmacy: ["Quantity dispensed", "Stock balance", "Counseling"],
  Radiology: ["Findings", "Impression"],
  Nursing: [
    "Blood pressure", "Pulse", "Temperature",
    "Respiratory rate", "SpO2", "Administration time"
  ],
  "Adult Ward": ["Ward", "Bed number", "Progress", "Discharge plan"],
  Emergency: ["Triage category", "Vital signs", "Treatment", "Disposition"],
  "Maternal Health": [
    "Blood pressure", "Fetal heart rate",
    "Gestational age", "Follow-up"
  ],
  "Child Health": ["Weight", "Temperature", "Assessment", "Follow-up"],
  Surgery: ["Procedure", "Operation note", "Postoperative plan"],
  Dental: ["Tooth number", "Findings", "Treatment"],
  "Eye Care": ["Visual acuity", "Findings", "Treatment"],
  Physiotherapy: ["Assessment", "Therapy", "Progress"],
  Nutrition: ["Weight", "MUAC", "Nutrition plan"],
  "Mental Health": ["Assessment", "Treatment plan", "Follow-up"],
  "TB Clinic": ["Assessment", "Treatment status", "Follow-up"],
  "ART Clinic": ["Assessment", "Treatment status", "Follow-up"]
};

const now = () => new Date().toLocaleString();

const makeId = () =>
  `${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;

const clean = value =>
  String(value).replace(/[.#$\[\]/]/g, "_");

const toArray = data =>
  data ? Object.values(data) : [];

const patientKey = code =>
  encodeURIComponent(code.trim().toLowerCase())
    .replace(/\./g, "%2E");

export default function App() {
  const [dept, setDept] = useState("");
  const [team, setTeam] = useState("");
  const [destination, setDestination] = useState("Laboratory");

  const [patients, setPatients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [records, setRecords] = useState([]);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [phone, setPhone] = useState("");
  const [search, setSearch] = useState("");

  const [doctor, setDoctor] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [professional, setProfessional] = useState("");
  const [selected, setSelected] = useState([]);
  const [values, setValues] = useState({});
  const [custom, setCustom] = useState("");

  const [prices, setPrices] = useState({});
  const [priceName, setPriceName] = useState("");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [insurance, setInsurance] = useState(false);

  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const listen = (path, callback) =>
      onValue(
        ref(database, `${ROOT}/${path}`),
        snapshot => callback(snapshot.val()),
        error => {
          setLoading(false);
          Alert.alert(
            "Firebase Error",
            `${path}\n${error.message}`
          );
        }
      );

    const unsubscribers = [
      listen("patients", data => {
        setPatients(toArray(data));
        setLoading(false);
      }),

      listen("orders", data => {
        setOrders(toArray(data));
      }),

      listen("records", data => {
        setRecords(toArray(data));
      }),

      listen("prices", data => {
        setPrices(data || {});
      }),

      onValue(
        ref(database, ".info/connected"),
        snapshot => setConnected(snapshot.val() === true)
      )
    ];

    return () => unsubscribers.forEach(stop => stop());
  }, []);

  const write = async (path, data) => {
    if (!connected) {
      Alert.alert(
        "ግንኙነት የለም",
        "ኢንተርኔት ወይም Firebase ግንኙነት ያረጋግጡ።"
      );
      return false;
    }

    try {
      setBusy(true);
      await set(ref(database, `${ROOT}/${path}`), data);
      return true;
    } catch (error) {
      Alert.alert("Firebase Error", error.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const patch = async (path, data) => {
    if (!connected) {
      Alert.alert("ማስጠንቀቂያ", "Firebase ግንኙነት የለም።");
      return false;
    }

    try {
      setBusy(true);
      await update(ref(database, `${ROOT}/${path}`), data);
      return true;
    } catch (error) {
      Alert.alert("Firebase Error", error.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const patient = patients.find(
    p => p.code.toLowerCase() === search.trim().toLowerCase()
  );

  const patientOrders = orders
    .filter(o => patient && o.patientCode === patient.code)
    .sort((a, b) => b.createdAt - a.createdAt);

  const clearWork = () => {
    setSelected([]);
    setValues({});
    setNotes("");
    setProfessional("");
    setCustom("");
    setAmount("");
    setInsurance(false);
  };

  const home = () => {
    clearWork();
    setDept("");
    setTeam("");
    setSearch("");
  };

  const openDept = d => {
    clearWork();
    setSearch("");
    setDept(d);
    setTeam("");
  };

  const openTeam = t => {
    clearWork();
    setSearch("");
    setTeam(t);
  };

  const updateValue = (key, value) => {
    setValues(old => ({ ...old, [key]: value }));
  };

  const toggle = item => {
    setSelected(old =>
      old.includes(item)
        ? old.filter(x => x !== item)
        : [...old, item]
    );
  };

  const button = (title, action, secondary = false) => (
    <TouchableOpacity
      style={[styles.button, secondary && styles.secondary]}
      onPress={action}
      disabled={busy}
    >
      <Text style={[
        styles.buttonText,
        secondary && styles.secondaryText
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const input = (
    value, setter, placeholder,
    keyboard = "default", multiline = false
  ) => (
    <TextInput
      style={[styles.input, multiline && styles.multi]}
      value={String(value ?? "")}
      onChangeText={setter}
      placeholder={placeholder}
      placeholderTextColor="#777"
      keyboardType={keyboard}
      multiline={multiline}
    />
  );

  const card = (title, children) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );

  const line = (label, value) => (
    <Text style={styles.info}>
      {label}: {value === 0 ? "0" : value || "—"}
    </Text>
  );

  const check = (item, active, action) => (
    <TouchableOpacity style={styles.check} onPress={action}>
      <Text style={styles.checkText}>
        {active ? "☑" : "☐"} {item}
      </Text>
    </TouchableOpacity>
  );

  const patientSearch = () => (
    <View>
      {input(search, setSearch, "የታካሚ ኮድ")}
      {patient
        ? card("የታካሚ መረጃ", (
            <View>
              {line("ኮድ", patient.code)}
              {line("ስም", patient.name)}
              {line("ዕድሜ", patient.age)}
              {line("ፆታ", patient.sex)}
              {line("ስልክ", patient.phone)}
            </View>
          ))
        : <Text style={styles.warning}>ታካሚ ይፈልጉ።</Text>}
    </View>
  );

  const register = async () => {
    if (!code.trim() || !name.trim()) {
      Alert.alert("ማስጠንቀቂያ", "ኮድና ስም ያስገቡ።");
      return;
    }

    if (!connected) {
      Alert.alert("ማስጠንቀቂያ", "Firebase ግንኙነት የለም።");
      return;
    }

    const id = patientKey(code);

    const data = {
      id,
      code: code.trim(),
      name: name.trim(),
      age: age.trim(),
      sex: sex.trim(),
      phone: phone.trim(),
      date: now(),
      createdAt: Date.now()
    };

    try {
      setBusy(true);

      const result = await runTransaction(
        ref(database, `${ROOT}/patients/${id}`),
        current => current === null ? data : undefined
      );

      if (!result.committed) {
        Alert.alert("ማስጠንቀቂያ", "ኮዱ ቀድሞ ተመዝግቧል።");
        return;
      }

      setSearch(code.trim());
      setCode("");
      setName("");
      setAge("");
      setSex("");
      setPhone("");

      Alert.alert("ተሳክቷል", "ታካሚው በFirebase ተመዝግቧል።");
    } catch (error) {
      Alert.alert("Firebase Error", error.message);
    } finally {
      setBusy(false);
    }
  };

  const sendOrder = async () => {
    if (!patient || !doctor.trim() || selected.length === 0) {
      Alert.alert(
        "ማስጠንቀቂያ",
        "ታካሚ፣ የሐኪም ስምና አገልግሎት ያስፈልጋሉ።"
      );
      return;
    }

    const id = makeId();

    const data = {
      id,
      patientCode: patient.code,
      patientName: patient.name,
      phone: patient.phone,
      source: dept,
      destination,
      items: [...selected],
      doctor: doctor.trim(),
      diagnosis,
      instruction: notes,
      details: { ...values },
      results: {},
      status: "Ordered",
      payment: null,
      date: now(),
      createdAt: Date.now()
    };

    if (await write(`orders/${id}`, data)) {
      clearWork();
      Alert.alert(
        "ተሳክቷል",
        `${destination} ትዕዛዝ በFirebase ተቀምጧል።`
      );
    }
  };

  const saveRecord = async type => {
    if (!patient || (!notes.trim() && !diagnosis.trim())) {
      Alert.alert("ማስጠንቀቂያ", "ታካሚና መረጃ ያስገቡ።");
      return;
    }

    const id = makeId();

    const data = {
      id,
      patientCode: patient.code,
      patientName: patient.name,
      department: dept,
      team,
      type,
      diagnosis,
      notes,
      professional,
      date: now(),
      createdAt: Date.now()
    };

    if (await write(`records/${id}`, data)) {
      clearWork();
      setDiagnosis("");
      Alert.alert("ተሳክቷል", "መረጃው በFirebase ተቀምጧል።");
    }
  };

  const saveResult = async order => {
    const required = dept === "Laboratory"
      ? [
          "Sample type", "Sample number",
          "Sample condition", ...order.items
        ]
      : order.items;

    if (
      !professional.trim() ||
      required.some(k => !String(values[k] || "").trim())
    ) {
      Alert.alert(
        "ማስጠንቀቂያ",
        "የባለሙያ ስምና የሚፈለጉ ውጤቶችን ያስገቡ።"
      );
      return;
    }

    const data = {
      status: "Completed",
      results: { ...values },
      professional: professional.trim(),
      resultDate: now(),
      completedAt: Date.now()
    };

    if (await patch(`orders/${order.id}`, data)) {
      clearWork();
      Alert.alert("ተሳክቷል", "ውጤቱ በFirebase ተቀምጧል።");
    }
  };

  const cancelOrder = order => {
    Alert.alert("ትዕዛዝ ሰርዝ", "ትዕዛዙን መሰረዝ ይፈልጋሉ?", [
      { text: "አይ" },
      {
        text: "አዎ",
        onPress: async () => {
          if (await patch(`orders/${order.id}`, {
            status: "Cancelled",
            cancelledAt: Date.now(),
            cancelledDate: now()
          })) {
            clearWork();
            Alert.alert(
              "ተሳክቷል",
              "ትዕዛዙ ተሰርዟል፤ ታሪኩ ግን ይቀመጣል።"
            );
          }
        }
      }
    ]);
  };

  const selector = items => (
    <View>
      {items.map(item => (
        <View key={item}>
          {check(item, selected.includes(item), () => toggle(item))}
        </View>
      ))}

      {input(custom, setCustom, "ሌላ አገልግሎት ይጨምሩ")}

      {button("ጨምር", () => {
        const item = custom.trim();

        if (item && !selected.includes(item)) {
          setSelected(old => [...old, item]);
        }

        setCustom("");
      }, true)}

      <Text style={styles.total}>
        የተመረጡ: {selected.length}
      </Text>

      <Text style={styles.info}>{selected.join(", ")}</Text>
    </View>
  );

  const detailsFor = d => {
    if (d === "Pharmacy") {
      return [
        "Medicine name", "Strength", "Dose", "Route",
        "Frequency", "Duration", "Quantity"
      ];
    }

    if (d === "Radiology") {
      return ["Body part", "Clinical indication"];
    }

    if (d === "Nursing") {
      return ["Medication", "Dose", "Route", "Scheduled time"];
    }

    if (d === "Adult Ward") {
      return ["Ward", "Bed number", "Admission reason"];
    }

    return ["Clinical indication", "Additional instruction"];
  };

  const resultsView = () => patientOrders
    .filter(o => o.status === "Completed")
    .map(o => (
      <View key={o.id}>
        {card(`${o.destination} ውጤት`, (
          <View>
            {line("ትዕዛዝ ቁጥር", o.id)}

            {Object.entries(o.results || {}).map(([k, v]) => (
              <View key={k}>{line(k, v)}</View>
            ))}

            {line("ባለሙያ", o.professional)}
            {line("ቀን", o.resultDate)}
          </View>
        ))}
      </View>
    ));

  const departmentWork = () => {
    const list = patientOrders.filter(
      o => o.destination === dept &&
        o.status !== "Cancelled"
    );

    return (
      <View>
        {patientSearch()}

        {patient && list.length === 0 && (
          <Text style={styles.warning}>
            የተላከ ትዕዛዝ የለም።
          </Text>
        )}

        {list.map(order => (
          <View key={order.id}>
            {card(`${order.destination} - ${order.status}`, (
              <View>
                {line("ትዕዛዝ ቁጥር", order.id)}
                {line("የታካሚ ኮድ", order.patientCode)}
                {line("ስልክ", order.phone)}
                {line("ሐኪም", order.doctor)}
                {line("Diagnosis", order.diagnosis)}
                {line("ትዕዛዝ", order.instruction)}
                {line("አገልግሎት", order.items.join(", "))}
                {line("ክፍያ", order.payment)}

                {Object.entries(order.details || {}).map(([k, v]) => (
                  <View key={k}>{line(k, v)}</View>
                ))}

                {order.status === "Completed" ? (
                  <View>
                    {Object.entries(order.results || {}).map(([k, v]) => (
                      <View key={k}>{line(k, v)}</View>
                    ))}
                    {line("ባለሙያ", order.professional)}
                  </View>
                ) : (
                  <View>
                    {(dept === "Laboratory"
                      ? [
                          "Sample type",
                          "Sample number",
                          "Sample condition"
                        ]
                      : WORK_FIELDS[dept] || []
                    ).map(field => (
                      <View key={field}>
                        {input(
                          values[`${order.id}_${field}`] || "",
                          v => updateValue(`${order.id}_${field}`, v),
                          field
                        )}
                      </View>
                    ))}

                    {order.items.map(item => (
                      <View key={item}>
                        {input(
                          values[`${order.id}_${item}`] || "",
                          v => updateValue(`${order.id}_${item}`, v),
                          `${item} ውጤት`
                        )}
                      </View>
                    ))}

                    {input(
                      professional,
                      setProfessional,
                      "የባለሙያ ስም"
                    )}

                    {button("ውጤት አስቀምጥ", () => {
                      const fields = dept === "Laboratory"
                        ? [
                            "Sample type",
                            "Sample number",
                            "Sample condition",
                            ...order.items
                          ]
                        : [
                            ...(WORK_FIELDS[dept] || []),
                            ...order.items
                          ];

                      const resultValues = {};

                      fields.forEach(field => {
                        const value =
                          values[`${order.id}_${field}`];

                        if (value !== undefined) {
                          resultValues[field] = value;
                        }
                      });

                      saveResult(order, resultValues);
                    })}

                    {button(
                      "ትዕዛዝ ሰርዝ",
                      () => cancelOrder(order),
                      true
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const payment = order => {
    const known = order.items.every(item =>
      Object.prototype.hasOwnProperty.call(
        prices,
        clean(item)
      )
    );

    const total = order.items.reduce(
      (sum, item) => sum + (prices[clean(item)] || 0),
      0
    );

    return (
      <View key={order.id}>
        {card(`${order.destination} ክፍያ`, (
          <View>
            {line("ትዕዛዝ ቁጥር", order.id)}

            {order.items.map(item => (
              <View key={item}>
                {line(
                  item,
                  prices[clean(item)] === undefined
                    ? "ዋጋ አልተገባም"
                    : `${prices[clean(item)]} ብር`
                )}
              </View>
            ))}

            {line(
              "ጠቅላላ",
              known ? `${total} ብር` : "ዋጋ አልተሟላም"
            )}

            {line("ሁኔታ", order.payment)}

            {!order.payment && order.status !== "Cancelled" && (
              <View>
                {input(
                  amount,
                  setAmount,
                  "የተከፈለ ገንዘብ",
                  "numeric"
                )}

                {check(
                  "የጤና መድን",
                  insurance,
                  () => setInsurance(!insurance)
                )}

                {button("ክፍያ መዝግብ", async () => {
                  if (!insurance && (
                    !amount ||
                    !Number.isFinite(Number(amount)) ||
                    Number(amount) <= 0
                  )) {
                    Alert.alert(
                      "ማስጠንቀቂያ",
                      "ትክክለኛ ክፍያ ያስገቡ።"
                    );
                    return;
                  }

                  if (await patch(`orders/${order.id}`, {
                    payment: insurance ? "Insurance" : amount,
                    paymentDate: now(),
                    paidAt: Date.now()
                  })) {
                    clearWork();
                    Alert.alert(
                      "ተሳክቷል",
                      "ክፍያው በFirebase ተመዝግቧል።"
                    );
                  }
                })}
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#0756A8" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          TENTA PRIMARY HOSPITAL
        </Text>
        <Text style={styles.headerSub}>
          DIGITAL HOSPITAL SYSTEM
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {loading && (
          <Text style={styles.warning}>
            Firebase መረጃ እየተጫነ ነው...
          </Text>
        )}

        {!loading && !connected && (
          <Text style={styles.warning}>
            Firebase ግንኙነት የለም።
          </Text>
        )}

        {!dept ? (
          <View>
            <Text style={styles.title}>የሆስፒታል ክፍሎች</Text>

            {Object.keys(DEPTS).map(d => (
              <View key={d}>
                {button(d, () => openDept(d))}
              </View>
            ))}
          </View>
        ) : (
          <View>
            {button("← ዋና ምናሌ", home, true)}

            <Text style={styles.title}>{dept}</Text>

            {!team ? (
              <View>
                <Text style={styles.cardTitle}>Case Teams</Text>

                {DEPTS[dept].map(t => (
                  <View key={t}>
                    {button(t, () => openTeam(t))}
                  </View>
                ))}
              </View>
            ) : (
              <View>
                {button("← Case Teams", () => {
                  clearWork();
                  setTeam("");
                }, true)}

                <Text style={styles.title}>{team}</Text>

                {dept === "Card Room" && (
                  <View>
                    {team === "New Patient" &&
                      card("ታካሚ ምዝገባ", (
                        <View>
                          {input(code, setCode, "የታካሚ ኮድ")}
                          {input(name, setName, "ሙሉ ስም")}
                          {input(age, setAge, "ዕድሜ", "numeric")}
                          {input(sex, setSex, "ፆታ")}
                          {input(
                            phone,
                            setPhone,
                            "ስልክ",
                            "phone-pad"
                          )}
                          {button("መዝግብ", register)}
                        </View>
                      ))}

                    {patientSearch()}

                    {card("የተመዘገቡ ታካሚዎች", (
                      <View>
                        {patients.map(p => (
                          <TouchableOpacity
                            key={p.code}
                            style={styles.row}
                            onPress={() => setSearch(p.code)}
                          >
                            <Text style={styles.info}>
                              {p.code} - {p.name}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    ))}
                  </View>
                )}

                {dept === "OPD" && (
                  <View>
                    {patientSearch()}

                    {patient && (
                      <View>
                        {card("የሐኪም ምርመራ", (
                          <View>
                            {input(
                              doctor,
                              setDoctor,
                              "የሐኪም ስም"
                            )}

                            {input(
                              diagnosis,
                              setDiagnosis,
                              "Diagnosis",
                              "default",
                              true
                            )}

                            {input(
                              notes,
                              setNotes,
                              "History / Examination / Treatment",
                              "default",
                              true
                            )}

                            {button(
                              "ምርመራ አስቀምጥ",
                              () => saveRecord("Clinical Note")
                            )}
                          </View>
                        ))}

                        {card("የሐኪም ትዕዛዝ", (
                          <View>
                            <Text style={styles.label}>
                              የሚላክበት ክፍል
                            </Text>

                            {ORDERABLE.map(d => (
                              <View key={d}>
                                {check(
                                  d,
                                  destination === d,
                                  () => {
                                    setDestination(d);
                                    clearWork();
                                  }
                                )}
                              </View>
                            ))}

                            {destination === "Laboratory"
                              ? Object.entries(LAB).map(
                                  ([group, tests]) => (
                                    <View key={group}>
                                      <Text style={styles.group}>
                                        {group}
                                      </Text>

                                      {tests.map(test => (
                                        <View key={test}>
                                          {check(
                                            test,
                                            selected.includes(test),
                                            () => toggle(test)
                                          )}
                                        </View>
                                      ))}
                                    </View>
                                  )
                                )
                              : selector(
                                  SERVICES[destination] || []
                                )}

                            {destination === "Laboratory" && (
                              <View>
                                {input(
                                  custom,
                                  setCustom,
                                  "ሌላ ቴስት"
                                )}

                                {button("ቴስት ጨምር", () => {
                                  const item = custom.trim();

                                  if (
                                    item &&
                                    !selected.includes(item)
                                  ) {
                                    setSelected(old => [...old, item]);
                                  }

                                  setCustom("");
                                }, true)}
                              </View>
                            )}

                            {destination !== "Laboratory" &&
                              detailsFor(destination).map(field => (
                                <View key={field}>
                                  {input(
                                    values[field] || "",
                                    v => updateValue(field, v),
                                    field
                                  )}
                                </View>
                              ))
                            }

                            {input(
                              notes,
                              setNotes,
                              "የትዕዛዝ ማስታወሻ",
                              "default",
                              true
                            )}

                            <Text style={styles.info}>
                              {selected.join(", ")}
                            </Text>

                            {button("ትዕዛዝ ላክ", sendOrder)}
                          </View>
                        ))}

                        {resultsView()}
                      </View>
                    )}
                  </View>
                )}

                {dept === "Cashier" && (
                  <View>
                    {patientSearch()}
                    {patient && patientOrders.map(payment)}
                  </View>
                )}

                {ORDERABLE.includes(dept) &&
                  departmentWork()
                }

                {!["Card Room", "OPD", "Cashier"].includes(dept) &&
                  !ORDERABLE.includes(dept) && (
                    <View>
                      {patientSearch()}

                      {patient && card("የክፍሉ የሥራ መዝገብ", (
                        <View>
                          {input(
                            professional,
                            setProfessional,
                            "የባለሙያ ስም"
                          )}

                          {input(
                            notes,
                            setNotes,
                            "የሥራ ዝርዝር",
                            "default",
                            true
                          )}

                          {button(
                            "መዝግብ",
                            () => saveRecord("Department Work")
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                {dept === "Management" && (
                  <View>
                    {card("የአገልግሎት ዋጋ", (
                      <View>
                        {input(
                          priceName,
                          setPriceName,
                          "የአገልግሎት ስም"
                        )}

                        {input(
                          price,
                          setPrice,
                          "ዋጋ በብር",
                          "numeric"
                        )}

                        {button("ዋጋ አስቀምጥ", async () => {
                          if (
                            !priceName.trim() ||
                            !price ||
                            !Number.isFinite(Number(price)) ||
                            Number(price) < 0
                          ) {
                            Alert.alert(
                              "ማስጠንቀቂያ",
                              "ትክክለኛ ስምና ዋጋ ያስገቡ።"
                            );
                            return;
                          }

                          if (await write(
                            `prices/${clean(priceName.trim())}`,
                            Number(price)
                          )) {
                            setPriceName("");
                            setPrice("");
                            Alert.alert(
                              "ተሳክቷል",
                              "ዋጋው በFirebase ተቀምጧል።"
                            );
                          }
                        })}
                      </View>
                    ))}

                    {card("ሪፖርት", (
                      <View>
                        {line("ታካሚዎች", patients.length)}
                        {line("ትዕዛዞች", orders.length)}

                        {line(
                          "ተጠናቀቁ",
                          orders.filter(
                            o => o.status === "Completed"
                          ).length
                        )}

                        {line(
                          "ተሰረዙ",
                          orders.filter(
                            o => o.status === "Cancelled"
                          ).length
                        )}

                        {line("ሌሎች መዝገቦች", records.length)}
                      </View>
                    ))}

                    {card("ሙሉ የትዕዛዝ ታሪክ", (
                      <View>
                        {[...orders]
                          .sort(
                            (a, b) =>
                              (b.createdAt || 0) -
                              (a.createdAt || 0)
                          )
                          .map(o => (
                            <View key={o.id} style={styles.row}>
                              {line("ትዕዛዝ ቁጥር", o.id)}
                              {line("ታካሚ", o.patientName)}
                              {line("ኮድ", o.patientCode)}
                              {line("ክፍል", o.destination)}
                              {line(
                                "አገልግሎት",
                                (o.items || []).join(", ")
                              )}
                              {line("ሁኔታ", o.status)}
                              {line("ክፍያ", o.payment)}
                              {line("ቀን", o.date)}
                            </View>
                          ))}
                      </View>
                    ))}
                  </View>
                )}

                {patient && card("የታካሚ መዝገቦች", (
                  <View>
                    {records
                      .filter(
                        r => r.patientCode === patient.code
                      )
                      .map(r => (
                        <View key={r.id} style={styles.row}>
                          {line("ክፍል", r.department)}
                          {line("Case Team", r.team)}
                          {line("Diagnosis", r.diagnosis)}
                          {line("ማስታወሻ", r.notes)}
                          {line("ቀን", r.date)}
                        </View>
                      ))}
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EDF3FA"
  },
  header: {
    backgroundColor: "#0756A8",
    padding: 18,
    alignItems: "center"
  },
  headerTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold"
  },
  headerSub: {
    color: "white",
    fontSize: 14,
    marginTop: 5
  },
  content: {
    padding: 14,
    paddingBottom: 50
  },
  title: {
    color: "#0756A8",
    fontSize: 23,
    fontWeight: "bold",
    marginVertical: 15
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    elevation: 2
  },
  cardTitle: {
    color: "#0756A8",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10
  },
  input: {
    borderWidth: 1,
    borderColor: "#B8C7D8",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
    color: "#17212B",
    fontSize: 16
  },
  multi: {
    minHeight: 90,
    textAlignVertical: "top"
  },
  button: {
    backgroundColor: "#0756A8",
    borderRadius: 8,
    padding: 14,
    marginVertical: 5,
    alignItems: "center"
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold"
  },
  secondary: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#0756A8"
  },
  secondaryText: {
    color: "#0756A8"
  },
  check: {
    backgroundColor: "#EAF2FC",
    padding: 12,
    borderRadius: 7,
    marginVertical: 3
  },
  checkText: {
    color: "#153E68",
    fontSize: 16
  },
  group: {
    color: "#0756A8",
    fontWeight: "bold",
    fontSize: 18,
    marginTop: 15
  },
  label: {
    color: "#0756A8",
    fontWeight: "bold",
    fontSize: 16
  },
  info: {
    color: "#243746",
    fontSize: 15,
    marginVertical: 4
  },
  warning: {
    color: "#A34215",
    marginVertical: 10
  },
  total: {
    color: "#0756A8",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10
  },
  row: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#DCE4ED"
  }
});
