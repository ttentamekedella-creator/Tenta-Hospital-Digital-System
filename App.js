import React,{useState,useEffect} from "react";
import {View,Text,TextInput,TouchableOpacity,ScrollView,Alert,StyleSheet,ActivityIndicator,StatusBar} from "react-native";
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "firebase/auth";
import {getDatabase,ref,set,push,onValue} from "firebase/database";
import {app} from "./firebase";

const auth=getAuth(app);
const db=getDatabase(app);

const sections=[
["Patients","ታካሚ ምዝገባ"],
["Insurance","የጤና መድን"],
["OPD","የውጭ ታካሚ"],
["Laboratory","ላቦራቶሪ"],
["Imaging","ራጅ"],
["Pharmacy","ፋርማሲ"],
["Emergency","አደጋ ጊዜ"],
["Inpatient","ተኝቶ ሕክምና"],
["MCH","እናቶችና ሕፃናት"],
["Appointments","ቀጠሮ"],
["Cashier","ገንዘብ ተቀባይ"],
["Inventory","መጋዘን"],
["HR","ሠራተኞች"],
["SocialWorker","ማህበራዊ አገልግሎት"],
["Referral","ሪፈራል"]
];

const labTests=[
"CBC","Blood Group","Blood Film","Malaria",
"Urinalysis","Stool Examination","HIV","HBsAg",
"HCV","RPR","VDRL","FBS","RBS","HbA1c",
"Creatinine","Urea","Uric Acid","ALT","AST",
"ALP","Bilirubin","Total Protein","Albumin",
"Cholesterol","Triglyceride","HDL","LDL",
"Pregnancy Test","Widal","RF","ASO","CRP",
"ESR","Hemoglobin","Platelet Count",
"Sodium","Potassium","Calcium","TSH",
"Urine Culture","Stool Occult Blood"
];

const imaging=[
"Chest X-Ray","Abdominal X-Ray","Spine X-Ray",
"Skull X-Ray","Pelvic X-Ray","Limb X-Ray",
"Abdominal Ultrasound","Pelvic Ultrasound",
"Obstetric Ultrasound","ECG"
];

const drugs=[
"Paracetamol","Amoxicillin","Metronidazole",
"Ceftriaxone","Ciprofloxacin","ORS","Albendazole",
"Diclofenac","Azithromycin","Omeprazole",
"Artemether Lumefantrine","Doxycycline",
"Amoxicillin Clavulanate","Ibuprofen",
"Salbutamol","Amlodipine","Enalapril",
"Metformin","Insulin","Hydrochlorothiazide",
"Ferrous Sulfate","Folic Acid","Vitamin C",
"Zinc","Normal Saline","Dextrose"
];

const emptyPatient={
name:"",card:"",age:"",sex:"",phone:"",insurance:""
};

const details={
Insurance:["የመድን ቁጥር","የመድን ዓይነት","የማረጋገጫ ሁኔታ"],
Emergency:["የድንገተኛ ችግር","Triage","ማስታወሻ"],
Inpatient:["የዋርድ ስም","የአልጋ ቁጥር","የመግቢያ ቀን"],
MCH:["የአገልግሎት ዓይነት","የክትትል ቀን","ማስታወሻ"],
Appointments:["የቀጠሮ ቀን","የቀጠሮ ሰዓት","የሐኪም ስም"],
Inventory:["የዕቃ ስም","ብዛት","የክምችት ሁኔታ"],
HR:["የሠራተኛ ስም","የሥራ መደብ","ማስታወሻ"],
SocialWorker:["የድጋፍ ዓይነት","የድጋፍ መጠን","ማስታወሻ"],
Referral:["የሚላክበት ሆስፒታል","የሪፈራል ምክንያት","ማስታወሻ"]
};

export default function App(){
const [user,U]=useState(null);
const [email,E]=useState("");
const [password,P]=useState("");
const [lang,L]=useState("am");
const [section,S]=useState("Patients");
const [records,R]=useState({});
const [history,H]=useState({});
const [payments,Pay]=useState({});
const [patient,Pt]=useState(null);
const [form,F]=useState(emptyPatient);
const [search,Q]=useState("");
const [request,Req]=useState("");
const [result,Res]=useState("");
const [note,N]=useState("");
const [tests,T]=useState([]);
const [medicines,M]=useState([]);
const [drug,D]=useState("");
const [dose,Dose]=useState("");
const [frequency,Fr]=useState("");
const [duration,Dur]=useState("");
const [amount,A]=useState("");
const [receipt,Receipt]=useState("");
const [payment,Payment]=useState("Paid");
const [extra,X]=useState(["","",""]);
const [loading,Load]=useState(false);

const am=lang==="am";
const tr=(a,b)=>am?a:b;
const root=user?`hospitalDemo/${user.uid}`:"";

useEffect(()=>onAuthStateChanged(auth,U),[]);

useEffect(()=>{
if(!user){
R({});H({});Pay({});Pt(null);return;
}
const a=onValue(ref(db,`${root}/patients`),
s=>R(s.val()||{}),
e=>Alert.alert("Firebase",e.message));
const b=onValue(ref(db,`${root}/history`),
s=>H(s.val()||{}));
const c=onValue(ref(db,`${root}/payments`),
s=>Pay(s.val()||{}));
return()=>{a();b();c();};
},[user]);

useEffect(()=>{
if(patient?.card&&records[patient.card])
Pt(records[patient.card]);
},[records]);

const login=async()=>{
if(!email.trim()||!password){
Alert.alert(tr("ኢሜልና የይለፍ ቃል ያስገቡ","Enter email and password"));return;
}
Load(true);
try{
await signInWithEmailAndPassword(auth,email.trim(),password);
}catch(e){Alert.alert("Login",e.message);}
finally{Load(false);}
};

const reset=()=>{
Pt(null);Q("");Req("");Res("");N("");
T([]);M([]);D("");Dose("");Fr("");Dur("");
A("");Receipt("");Payment("Paid");X(["","",""]);
};

const logout=async()=>{
try{await signOut(auth);reset();}
catch(e){Alert.alert("Firebase",e.message);}
};

const changeSection=v=>{
S(v);reset();
};

const savePatient=async()=>{
const card=form.card.trim();
if(!form.name.trim()||!/^[A-Za-z0-9_-]+$/.test(card)){
Alert.alert(tr("ስምና ትክክለኛ ካርድ ያስገቡ። ምሳሌ T001","Enter valid name and card"));return;
}
if(records[card]){
Alert.alert(tr("ካርዱ ቀድሞ ተመዝግቧል","Card already exists"));return;
}
const data={
...form,card,currentSection:"Patients",
status:"Registered",request:"",result:"",
createdAt:Date.now()
};
Load(true);
try{
await set(ref(db,`${root}/patients/${card}`),data);
Pt(data);F({...emptyPatient});
Alert.alert(tr("ታካሚው ተመዝግቧል","Patient registered"));
}catch(e){Alert.alert("Firebase",e.message);}
finally{Load(false);}
};

const findPatient=()=>{
const card=search.trim();
if(!records[card]){
Alert.alert(tr("ታካሚው አልተገኘም","Patient not found"));return;
}
Pt(records[card]);
};

const updatePatient=async(changes,action)=>{
if(!patient){
Alert.alert(tr("መጀመሪያ ታካሚ ይምረጡ","Select a patient first"));return false;
}
Load(true);
try{
const next={
...patient,...changes,
updatedAt:Date.now()
};
const eventRef=push(ref(db,`${root}/history/${patient.card}`));
const event={
action,department:section,
createdAt:Date.now(),changes
};
await set(ref(db,root),{
...records,
[patient.card]:next
});
await set(eventRef,event);
Pt(next);
return true;
}catch(e){
Alert.alert("Firebase",e.message);return false;
}finally{Load(false);}
};

const toggleTest=v=>{
T(old=>old.includes(v)?old.filter(x=>x!==v):[...old,v]);
};

const addMedicine=()=>{
if(!drug.trim()||!dose.trim()||!frequency.trim()||!duration.trim()){
Alert.alert(tr("የመድኃኒት ስም፣ መጠን፣ ድግግሞሽና ቀን ያስገቡ","Complete all medicine fields"));return;
}
M(old=>[...old,{drug,dose,frequency,duration}]);
D("");Dose("");Fr("");Dur("");
};

const sendTo=async dest=>{
let value=request.trim();
if(dest==="Laboratory"||dest==="Imaging")
value=[...tests,request.trim()].filter(Boolean).join(", ");
if(dest==="Pharmacy")
value=medicines.map(m=>`${m.drug} | ${m.dose} | ${m.frequency} | ${m.duration}`).join("\n");
if(["Laboratory","Imaging","Pharmacy"].includes(dest)&&!value){
Alert.alert(tr("የአገልግሎት ጥያቄ ያስገቡ","Enter service request"));return;
}
const changes={
currentSection:dest,status:"Waiting",
request:value,requestedBy:section
};
if(dest==="Laboratory"||dest==="Imaging")
changes.result="";
if(dest==="Pharmacy")
changes.prescription=medicines;
if(await updatePatient(changes,"Transfer")){
Req("");T([]);M([]);
Alert.alert(tr("ተልኳል","Sent"),dest);
}
};

const returnResult=async()=>{
if(!result.trim()){
Alert.alert(tr("ውጤት ያስገቡ","Enter result"));return;
}
if(await updatePatient({
currentSection:patient.requestedBy||"OPD",
status:"Result Ready",
result:result.trim(),
note:note.trim(),
resultDepartment:section
},"Result")){
Res("");N("");
Alert.alert(tr("ውጤቱ ተልኳል","Result sent"));
}
};

const dispense=async()=>{
if(!patient?.prescription?.length){
Alert.alert(tr("የመድኃኒት ማዘዣ የለም","No prescription"));return;
}
if(await updatePatient({
status:"Completed",
dispensedMedicine:patient.prescription
},"Dispensing")){
Alert.alert(tr("ተጠናቋል","Completed"));
}
};

const savePayment=async()=>{
const value=Number(amount);
if(!patient||!receipt.trim()||!amount.trim()||!Number.isFinite(value)||value<0){
Alert.alert(tr("ትክክለኛ ክፍያና ደረሰኝ ያስገቡ","Enter valid payment and receipt"));return;
}
if(Object.values(payments).some(p=>p.receipt===receipt.trim())){
Alert.alert(tr("ደረሰኙ ቀድሞ ተመዝግቧል","Receipt already exists"));return;
}
Load(true);
try{
const paymentRef=push(ref(db,`${root}/payments`));
await set(paymentRef,{
card:patient.card,name:patient.name,
amount:value,receipt:receipt.trim(),
paymentStatus:payment,createdAt:Date.now()
});
await updatePatient({
amount:value,receipt:receipt.trim(),
paymentStatus:payment
},"Payment");
A("");Receipt("");
Alert.alert(tr("ክፍያ ተመዝግቧል","Payment saved"));
}catch(e){Alert.alert("Firebase",e.message);}
finally{Load(false);}
};

const saveExtra=async()=>{
if(!extra[0].trim()){
Alert.alert(tr("መረጃ ያስገቡ","Enter information"));return;
}
const changes={};
(details[section]||[]).forEach((k,i)=>{
changes[k]=extra[i];
});
if(await updatePatient({
departmentData:{
...(patient.departmentData||{}),
[section]:changes
}
},"Department Record")){
X(["","",""]);
Alert.alert(tr("ተመዝግቧል","Saved"));
}
};

const field=(v,f,p,k="default",multi=false)=>
<TextInput
style={[s.input,multi&&{minHeight:85,textAlignVertical:"top"}]}
value={v} onChangeText={f} placeholder={p}
placeholderTextColor="#777" keyboardType={k}
multiline={multi}
/>;

const button=(title,fn,active=false)=>
<TouchableOpacity style={[s.button,active&&s.active]} onPress={fn}>
<Text style={s.buttonText}>{title}</Text>
</TouchableOpacity>;

const card=(title,children)=>
<View style={s.card}>
<Text style={s.cardTitle}>{title}</Text>
{children}
</View>;

const line=(k,v)=>{
if(v==null||v==="")return null;
return <Text style={s.line}>{k}: {String(v)}</Text>;
};

const chip=(title,fn,active)=>
<TouchableOpacity key={title} onPress={fn}
style={[s.chip,active&&s.active]}>
<Text style={{color:"#111"}}>{title}</Text>
</TouchableOpacity>;

if(!user)return(
<View style={s.login}>
<StatusBar backgroundColor="#0756A8" barStyle="light-content"/>
<Text style={s.logo}>ተንታ መጀመሪያ ሆስፒታል</Text>
<Text style={s.logo}>TENTA PRIMARY HOSPITAL</Text>
<Text style={s.subtitle}>DIGITAL SYSTEM</Text>
{field(email,E,"Email","email-address")}
<TextInput style={s.input} value={password}
onChangeText={P} placeholder="Password"
secureTextEntry placeholderTextColor="#777"/>
{loading?<ActivityIndicator size="large"/>:button("LOGIN",login)}
<Text style={{textAlign:"center",marginTop:15}}>
Authorized Hospital Staff Only
</Text>
</View>
);

const waiting=Object.values(records).filter(p=>p.currentSection===section);
const income=Object.values(payments)
.filter(p=>p.paymentStatus==="Paid")
.reduce((sum,p)=>sum+Number(p.amount||0),0);

return(
<View style={s.container}>
<StatusBar backgroundColor="#0756A8" barStyle="light-content"/>
<View style={s.header}>
<Text style={s.headerTitle}>ተንታ መጀመሪያ ሆስፒታል</Text>
<Text style={s.white}>TENTA PRIMARY HOSPITAL DIGITAL SYSTEM</Text>
<View style={s.row}>
<TouchableOpacity onPress={()=>L(am?"en":"am")}>
<Text style={s.white}>{am?"English":"አማርኛ"}</Text>
</TouchableOpacity>
<TouchableOpacity onPress={logout}>
<Text style={s.white}>{tr("ውጣ","Logout")}</Text>
</TouchableOpacity>
</View>
</View>

<View style={s.menu}>
<ScrollView horizontal showsHorizontalScrollIndicator={false}>
{sections.map(x=>chip(am?x[1]:x[0],()=>changeSection(x[0]),section===x[0]))}
</ScrollView>
</View>

<ScrollView style={{flex:1,padding:12}}
keyboardShouldPersistTaps="handled">

<Text style={s.title}>
{am?sections.find(x=>x[0]===section)?.[1]:section}
</Text>

<View style={s.row}>
<View style={s.stat}>
<Text style={s.number}>{Object.keys(records).length}</Text>
<Text>{tr("ጠቅላላ ታካሚ","Total Patients")}</Text>
</View>
<View style={s.stat}>
<Text style={s.number}>{waiting.length}</Text>
<Text>{tr("በክፍሉ","In Department")}</Text>
</View>
</View>

{section==="Patients"&&card(tr("አዲስ ታካሚ ምዝገባ","New Patient"),
<>
{field(form.name,v=>F({...form,name:v}),"ሙሉ ስም / Full name")}
{field(form.card,v=>F({...form,card:v}),"የካርድ ቁጥር / Card number")}
{field(form.age,v=>F({...form,age:v}),"ዕድሜ / Age","numeric")}
<View style={s.wrap}>
{chip(tr("ወንድ","Male"),()=>F({...form,sex:"Male"}),form.sex==="Male")}
{chip(tr("ሴት","Female"),()=>F({...form,sex:"Female"}),form.sex==="Female")}
</View>
{field(form.phone,v=>F({...form,phone:v}),"ስልክ / Phone","phone-pad")}
{field(form.insurance,v=>F({...form,insurance:v}),"የመድን ቁጥር / Insurance")}
{button(tr("ታካሚ መዝግብ","Register"),savePatient)}
</>)}

{card(tr("ታካሚ ፈልግ","Find Patient"),
<>
{field(search,Q,tr("የካርድ ቁጥር","Card number"))}
{button(tr("ፈልግ","Search"),findPatient)}
</>)}

{patient&&card(tr("የታካሚ መረጃ","Patient Information"),
<>
<Text style={s.patient}>{patient.name}</Text>
{line("Card",patient.card)}
{line("Age",patient.age)}
{line("Sex",patient.sex)}
{line("Phone",patient.phone)}
{line("Insurance",patient.insurance)}
{line("Department",patient.currentSection)}
{line("Status",patient.status)}
{line("Request",patient.request)}
{line("Result",patient.result)}
{line("Note",patient.note)}
{line("Payment",patient.paymentStatus)}
</>)}

{patient&&["Patients","OPD","Emergency"].includes(section)&&card(tr("ወደ ክፍል ላክ","Send to Department"),
<>
{field(request,Req,tr("የምርመራ ጥያቄ","Service request"),"default",true)}

{section!=="Patients"&&<>
<Text style={s.label}>{tr("የላቦራቶሪ ምርመራዎች","Laboratory Tests")}</Text>
<View style={s.wrap}>
{labTests.map(x=>chip(x,()=>toggleTest(x),tests.includes(x)))}
</View>

<Text style={s.label}>{tr("የራጅ ምርመራ","Imaging")}</Text>
<View style={s.wrap}>
{imaging.map(x=>chip(x,()=>toggleTest(x),tests.includes(x)))}
</View>

<Text style={s.label}>{tr("የመድኃኒት ማዘዣ","Prescription")}</Text>
<View style={s.wrap}>
{drugs.map(x=>chip(x,()=>D(x),drug===x))}
</View>
{field(drug,D,"Medicine name")}
{field(dose,Dose,"Dose: 500 mg")}
{field(frequency,Fr,"Frequency: 3 times daily")}
{field(duration,Dur,"Duration: 5 days")}
{button(tr("ወደ ማዘዣ ጨምር","Add Medicine"),addMedicine)}
{medicines.map((m,i)=>
<TouchableOpacity key={i} onPress={()=>M(medicines.filter((_,j)=>j!==i))}>
<Text style={s.line}>{m.drug} - {m.dose} - {m.frequency} - {m.duration} ✕</Text>
</TouchableOpacity>)}
</>}

<Text style={s.label}>{tr("የሚላክበት ክፍል","Destination")}</Text>
<View style={s.wrap}>
{sections.filter(x=>x[0]!==section).map(x=>
<TouchableOpacity key={x[0]} style={s.destination}
onPress={()=>sendTo(x[0])}>
<Text style={s.buttonText}>{am?x[1]:x[0]}</Text>
</TouchableOpacity>)}
</View>
</>)}

{patient&&["Laboratory","Imaging"].includes(section)&&card(tr("የምርመራ ውጤት","Examination Result"),
<>
<Text style={s.line}>{patient.request}</Text>
{field(result,Res,tr("ውጤት ያስገቡ","Enter result"),"default",true)}
{field(note,N,tr("ማስታወሻ","Note"),"default",true)}
{button(tr("ውጤት መልስ","Return Result"),returnResult)}
</>)}

{patient&&section==="Pharmacy"&&card(tr("የመድኃኒት አገልግሎት","Pharmacy"),
<>
{(patient.prescription||[]).map((m,i)=>
<Text key={i} style={s.line}>
{m.drug} - {m.dose} - {m.frequency} - {m.duration}
</Text>)}
{button(tr("መድኃኒት ስጥ","Complete Dispensing"),dispense)}
</>)}

{patient&&section==="Cashier"&&card(tr("የክፍያ ምዝገባ","Payment"),
<>
{field(amount,A,"Amount ETB","decimal-pad")}
{field(receipt,Receipt,"Receipt number")}
<View style={s.wrap}>
{["Paid","Unpaid","Insurance","Free"].map(x=>
chip(x,()=>Payment(x),payment===x))}
</View>
{button(tr("ክፍያ መዝግብ","Save Payment"),savePayment)}
</>)}

{patient&&details[section]&&card(tr("የክፍሉ መረጃ","Department Record"),
<>
{details[section].map((x,i)=>
<View key={x}>
{field(extra[i],v=>X(old=>old.map((a,j)=>i===j?v:a)),x)}
</View>)}
{button(tr("መዝግብ","Save"),saveExtra)}
</>)}

{section==="Cashier"&&card(tr("ጠቅላላ ገቢ","Total Income"),
<Text style={s.number}>{income.toLocaleString()} ETB</Text>
)}

{patient&&card(tr("የታካሚ ታሪክ","Patient History"),
<>
{Object.values(history[patient.card]||{}).sort((a,b)=>b.createdAt-a.createdAt).map((h,i)=>
<Text key={i} style={s.line}>
{h.action} - {h.department} - {new Date(h.createdAt).toLocaleString()}
</Text>)}
</>)}

<Text style={s.title}>{tr("የክፍሉ ታካሚዎች","Department Patients")}</Text>
{waiting.length===0&&
<Text style={{textAlign:"center",padding:15,color:"#777"}}>
{tr("ታካሚ የለም","No patients")}
</Text>}
{waiting.map(p=>
<TouchableOpacity key={p.card} style={s.card}
onPress={()=>{Pt(p);Q(p.card);}}>
<Text style={s.patient}>{p.name}</Text>
{line("Card",p.card)}
{line("Status",p.status)}
{line("Request",p.request)}
<Text style={{color:"#0756A8",marginTop:8}}>
{tr("ለመክፈት ይጫኑ","Tap to open")}
</Text>
</TouchableOpacity>)}
{loading&&<ActivityIndicator size="large" color="#0756A8"/>}
<View style={{height:45}}/>
</ScrollView>
</View>
);
}

const s=StyleSheet.create({
container:{flex:1,backgroundColor:"#EAF2FB"},
login:{flex:1,justifyContent:"center",padding:24,backgroundColor:"#EAF2FB"},
logo:{fontSize:23,fontWeight:"bold",color:"#0756A8",textAlign:"center"},
subtitle:{fontSize:17,color:"#0756A8",textAlign:"center",marginBottom:25},
header:{backgroundColor:"#0756A8",padding:12},
headerTitle:{fontSize:23,fontWeight:"bold",color:"white",textAlign:"center"},
white:{color:"white",fontWeight:"bold",textAlign:"center",padding:5},
row:{flexDirection:"row",justifyContent:"space-between"},
menu:{height:62,backgroundColor:"white"},
title:{fontSize:21,fontWeight:"bold",color:"#0756A8",marginVertical:12},
stat:{flex:1,backgroundColor:"white",margin:4,padding:14,borderRadius:10,alignItems:"center"},
number:{fontSize:27,fontWeight:"bold",color:"#0756A8"},
card:{backgroundColor:"white",padding:14,borderRadius:12,marginVertical:6,elevation:2},
cardTitle:{fontSize:18,fontWeight:"bold",color:"#0756A8",marginBottom:8},
input:{borderWidth:1,borderColor:"#C4D4E5",borderRadius:8,backgroundColor:"white",minHeight:48,padding:10,marginVertical:5,color:"#111"},
button:{backgroundColor:"#0756A8",padding:13,borderRadius:8,alignItems:"center",marginVertical:5},
buttonText:{color:"white",fontWeight:"bold"},
active:{backgroundColor:"#8DBBF0"},
wrap:{flexDirection:"row",flexWrap:"wrap"},
chip:{backgroundColor:"#EAF2FB",padding:10,margin:4,borderRadius:6},
destination:{backgroundColor:"#0756A8",padding:12,margin:4,borderRadius:7},
patient:{fontSize:20,fontWeight:"bold",color:"#0756A8"},
line:{fontSize:15,color:"#222",marginVertical:3},
label:{fontSize:17,fontWeight:"bold",color:"#0756A8",marginTop:15}
});
