const supabase = supabase.createClient(
  "https://vuqjvxgwoxmscxnaoyei.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1cWp2eGd3b3htc2N4bmFveWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3MTkyNzYsImV4cCI6MjA4NDI5NTI3Nn0.hIcyqsPIeoJFtGUo1JigtJoyiYWMbdwuq-_b2hiJAiQ"
);

const loginForm=document.getElementById("loginForm"),
      signupForm=document.getElementById("signupForm"),
      showLogin=document.getElementById("showLogin"),
      showSignup=document.getElementById("showSignup"),
      dashboard=document.getElementById("dashboard"),
      avatar=document.getElementById("avatar"),
      menu=document.getElementById("menu"),
      balance=document.getElementById("balance"),
      planModal=document.getElementById("planModal"),
      withdrawModal=document.getElementById("withdrawModal"),
      withdrawNote=document.getElementById("withdrawNote"),
      withdrawAmount=document.getElementById("withdrawAmount"),
      withdrawBtn=document.getElementById("withdrawBtn"),
      plansContainer=document.getElementById("plansContainer");

let selectedPlan=0,currentUser;

showLogin.onclick=()=>{loginForm.classList.remove("hidden"); signupForm.classList.add("hidden")}
showSignup.onclick=()=>{signupForm.classList.remove("hidden"); loginForm.classList.add("hidden")}

// Signup
async function signup(){
  const email=document.getElementById("signupEmail").value
  const password=document.getElementById("signupPassword").value
  if(!email||!password)return alert("Enter email & password")
  const { data, error }=await supabase.auth.signUp({email,password})
  if(error)return alert(error.message)
  await supabase.from("profiles").insert({id:data.user.id,balance:0,avatar_url:""})
  alert("Signup success! Please login.")
}

// Login
async function login(){
  const email=document.getElementById("loginEmail").value
  const password=document.getElementById("loginPassword").value
  if(!email||!password)return alert("Enter email & password")
  const { data, error }=await supabase.auth.signInWithPassword({email,password})
  if(error)return alert(error.message)
  await loadApp()
}

// Load dashboard
async function loadApp(){
  const { data:{user} }=await supabase.auth.getUser()
  currentUser=user
  const { data }=await supabase.from("profiles").select("*").eq("id",user.id).single()
  balance.innerText=data.balance
  dashboard.classList.remove("hidden")
  document.getElementById("authContainer").classList.add("hidden")
  if(data.avatar_url) avatar.src=data.avatar_url
  document.getElementById("referral").innerText=location.origin+"?ref="+currentUser.id
}

// Profile menu
function toggleMenu(){menu.classList.toggle("hidden")}
function copyReferral(){navigator.clipboard.writeText(location.origin+"?ref="+currentUser.id);alert("Copied!")}

// Logout
async function logout(){await supabase.auth.signOut();location.reload()}

// Deposit modal
function choosePlan(amount){selectedPlan=amount; planModal.classList.remove("hidden")}
async function confirmDeposit(){
  const newBalance=parseInt(balance.innerText)+selectedPlan
  await supabase.from("profiles").update({balance:newBalance}).eq("id",currentUser.id)
  balance.innerText=newBalance
  closeModal()
}
function closeModal(){planModal.classList.add("hidden")}

// Withdraw modal
async function openWithdraw(){
  withdrawNote.innerText=""
  const { data } = await supabase.from("profiles").select("*").eq("referrer_id",currentUser.id)
  if(data.length<1){withdrawNote.innerText="You need 1 referral to unlock withdrawal!";withdrawBtn.disabled=true}
  else withdrawBtn.disabled=Number(balance.innerText)<800
  withdrawModal.classList.remove("hidden")
}
function closeWithdraw(){withdrawModal.classList.add("hidden")}
function checkWithdraw(){withdrawBtn.disabled=Number(withdrawAmount.value)<800}
async function submitWithdraw(){
  const amount=Number(withdrawAmount.value)
  if(amount<800)return alert("Minimum 800 PKR")
  if(amount>Number(balance.innerText))return alert("Insufficient balance")
  const newBalance=Number(balance.innerText)-amount
  await supabase.from("profiles").update({balance:newBalance}).eq("id",currentUser.id)
  balance.innerText=newBalance
  closeWithdraw()
  alert("Withdraw request submitted (demo)")
}

// Auto login
supabase.auth.getSession().then(async ({ data })=>{if(data.session) await loadApp()})
