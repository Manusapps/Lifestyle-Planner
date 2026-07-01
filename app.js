const seed = {
  today: { breakfast:"Greek yogurt oats", mainMeal:"Chicken keema bowl", snack:"Skyr + fruit", water:false, steps:false, workout:false, prep:false, notes:"" },
  budget: { total:800, food:0, household:0, flex:0 },
  progress: { weight:"63.0", waist:"", weeklyAverage:"", notes:"" },
  mealWeeks: [
    {title:"Week 1 — Pakistani + Mediterranean", cook:"Sat / Mon / Wed / Fri", days:[
      ["Sat-Sun","Chicken keema + frozen veg","Rice or roti","Raita + cucumber"],
      ["Mon-Tue","Masoor daal + shredded chicken","Rice","Salad"],
      ["Wed-Thu","Turkish chicken tray bake","Potatoes","Tzatziki"],
      ["Fri","Chana chicken bowl","Rice","Fruit dessert"]
    ]},
    {title:"Week 2 — Italian + South Asian", cook:"Sat / Mon / Wed / Fri", days:[
      ["Sat-Sun","Chicken pasta bake","Pasta","Salad"],
      ["Mon-Tue","Light chicken karahi","Roti/rice","Raita"],
      ["Wed-Thu","Lentil bolognese + halal mince","Pasta","Veg"],
      ["Fri","Fish curry","Rice","Cucumber salad"]
    ]},
    {title:"Week 3 — Turkish + European", cook:"Sat / Mon / Wed / Fri", days:[
      ["Sat-Sun","Halal kofta tray bake","Potatoes","Yogurt sauce"],
      ["Mon-Tue","Moong daal palak + eggs","Rice/roti","Salad"],
      ["Wed-Thu","Chicken fajita bowls","Wrap/rice","Avocado/yogurt"],
      ["Fri","Vegetable soup + chicken toasties","Bread","Fruit"]
    ]},
    {title:"Week 4 — Comfort but controlled", cook:"Sat / Mon / Wed / Fri", days:[
      ["Sat-Sun","Chicken pulao, lighter oil","Raita","Salad"],
      ["Mon-Tue","Bean chili with halal mince","Rice/potato","Yogurt"],
      ["Wed-Thu","Coconut fish or chicken curry","Rice","Veg"],
      ["Fri","Homemade pizza wraps","Salad","Greek yogurt dessert"]
    ]}
  ],
  grocery: {
    "Halal protein": ["Halal chicken 2.5–3.5 kg","Halal mince 700 g–1 kg","Frozen fish 800 g–1.2 kg","Eggs 20–30"],
    "Dairy": ["Greek yogurt / Skyr / Quark 3–4 kg","Milk 4–6 L","Cheese or feta 300–500 g"],
    "Carbs": ["Rice 1–1.5 kg","Oats 1 kg","Pasta 1 kg","Potatoes 2–3 kg","Roti / wraps / bread / atta"],
    "Vegetables": ["Frozen mixed veg 2–3 kg","Frozen spinach 1 kg","Onions 1.5–2 kg","Cucumber, tomatoes, salad leaves","Seasonal veg offers"],
    "Fruit": ["Bananas","Apples or pears","Oranges or berries"],
    "Household": ["Toilet paper","Tissues","Laundry detergent","Dish soap / dishwasher tabs","Trash bags","All-purpose cleaner"]
  },
  recipes: [
    {name:"Chicken Keema + Frozen Veg", time:"30–35 min", notes:"Cook mild first, remove toddler portion, then add chili. Your plate: 1.5 cups keema + ½ cup rice or 1 roti + raita."},
    {name:"Masoor Daal + Shredded Chicken", time:"25–35 min", notes:"Use pressure cooker if possible. Add chicken or eggs to raise protein."},
    {name:"Turkish Chicken Tray Bake", time:"15 min prep + oven", notes:"Chicken, potatoes, peppers, onions, yogurt sauce. Good freezer-friendly base."},
    {name:"Light Chicken Karahi", time:"35 min", notes:"Measure oil. Serve with salad and raita. Kids get extra rice/roti."}
  ]
};

let state = JSON.parse(localStorage.getItem("manuPlanner") || "null") || seed;

function save(){
  document.querySelectorAll("[data-save]").forEach(el => {
    const path = el.dataset.save.split(".");
    let obj = state;
    for(let i=0;i<path.length-1;i++) obj = obj[path[i]];
    obj[path[path.length-1]] = el.type === "checkbox" ? el.checked : el.value;
  });
  localStorage.setItem("manuPlanner", JSON.stringify(state));
  updateBudget();
}

function loadInputs(){
  document.querySelectorAll("[data-save]").forEach(el => {
    const path = el.dataset.save.split(".");
    let val = state;
    path.forEach(k => val = val?.[k]);
    if(el.type === "checkbox") el.checked = !!val;
    else el.value = val ?? "";
  });
  document.getElementById("todayDate").valueAsDate = new Date();
}

function renderMeals(){
  const root = document.getElementById("mealWeeks");
  root.innerHTML = "";
  state.mealWeeks.forEach((week, wi) => {
    const card = document.createElement("div");
    card.className = "week-card";
    card.innerHTML = `<h3 contenteditable="true" data-week="${wi}" data-field="title">${week.title}</h3>
      <p class="muted">Cook rhythm: <span contenteditable="true" data-week="${wi}" data-field="cook">${week.cook}</span></p>`;
    week.days.forEach((row, ri) => {
      const div = document.createElement("div");
      div.className = "meal-row";
      div.innerHTML = `<strong contenteditable="true" data-week="${wi}" data-row="${ri}" data-col="0">${row[0]}</strong>
        <div>
          <div contenteditable="true" data-week="${wi}" data-row="${ri}" data-col="1">${row[1]}</div>
          <small><span contenteditable="true" data-week="${wi}" data-row="${ri}" data-col="2">${row[2]}</span> · <span contenteditable="true" data-week="${wi}" data-row="${ri}" data-col="3">${row[3]}</span></small>
        </div>`;
      card.appendChild(div);
    });
    root.appendChild(card);
  });
}

function renderGrocery(){
  const root = document.getElementById("groceryList");
  root.innerHTML = "";
  Object.entries(state.grocery).forEach(([group, items]) => {
    const div = document.createElement("div");
    div.className = "grocery-group";
    div.innerHTML = `<h3>${group}</h3>`;
    items.forEach((item, i) => {
      const key = `groceryCheck.${group}.${i}`;
      const checked = localStorage.getItem(key) === "1";
      div.innerHTML += `<label class="grocery-item"><input type="checkbox" data-grocery-key="${key}" ${checked ? "checked" : ""}> <span contenteditable="true" data-grocery-group="${group}" data-grocery-index="${i}">${item}</span></label>`;
    });
    root.appendChild(div);
  });
}

function renderRecipes(){
  const root = document.getElementById("recipeCards");
  root.innerHTML = "";
  state.recipes.forEach((r, i) => {
    const div = document.createElement("div");
    div.className = "recipe-card";
    div.innerHTML = `<h3 contenteditable="true" data-recipe="${i}" data-field="name">${r.name}</h3>
      <p><strong>Time:</strong> <span contenteditable="true" data-recipe="${i}" data-field="time">${r.time}</span></p>
      <p contenteditable="true" data-recipe="${i}" data-field="notes">${r.notes}</p>`;
    root.appendChild(div);
  });
}

function updateBudget(){
  const total = Number(state.budget.total || 0);
  const spent = Number(state.budget.food || 0)+Number(state.budget.household || 0)+Number(state.budget.flex || 0);
  const pct = total ? Math.min(100, (spent/total)*100) : 0;
  document.getElementById("budgetBar").style.width = pct + "%";
  document.getElementById("budgetText").textContent = `Spent €${spent.toFixed(2)} of €${total.toFixed(2)}. Remaining: €${(total-spent).toFixed(2)}.`;
}

document.querySelectorAll(".tabs button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tabs button,.panel").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

document.addEventListener("input", e => {
  const t = e.target;
  if(t.matches("[data-save]")) { save(); return; }
  if(t.matches("[contenteditable='true']")){
    if(t.dataset.week && t.dataset.field) state.mealWeeks[t.dataset.week][t.dataset.field] = t.textContent;
    if(t.dataset.week && t.dataset.row) state.mealWeeks[t.dataset.week].days[t.dataset.row][t.dataset.col] = t.textContent;
    if(t.dataset.groceryGroup) state.grocery[t.dataset.groceryGroup][t.dataset.groceryIndex] = t.textContent;
    if(t.dataset.recipe) state.recipes[t.dataset.recipe][t.dataset.field] = t.textContent;
    localStorage.setItem("manuPlanner", JSON.stringify(state));
  }
});

document.addEventListener("change", e => {
  if(e.target.matches("[data-save]")) save();
  if(e.target.matches("[data-grocery-key]")) localStorage.setItem(e.target.dataset.groceryKey, e.target.checked ? "1" : "0");
});

document.getElementById("saveBtn").onclick = save;
document.getElementById("clearGrocery").onclick = () => {
  document.querySelectorAll("[data-grocery-key]").forEach(cb => { cb.checked=false; localStorage.removeItem(cb.dataset.groceryKey); });
};
document.getElementById("copyGrocery").onclick = async () => {
  const lines = [];
  Object.entries(state.grocery).forEach(([group, items]) => {
    lines.push(group);
    items.forEach(i => lines.push("□ " + i));
    lines.push("");
  });
  await navigator.clipboard.writeText(lines.join("\n"));
  alert("Grocery list copied.");
};
document.getElementById("exportData").onclick = () => {
  save();
  const blob = new Blob([JSON.stringify(state,null,2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "manu-planner-backup.json";
  a.click();
};
document.getElementById("importData").onchange = async e => {
  const file = e.target.files[0];
  if(!file) return;
  state = JSON.parse(await file.text());
  localStorage.setItem("manuPlanner", JSON.stringify(state));
  location.reload();
};
document.getElementById("resetApp").onclick = () => {
  if(confirm("Reset all Manu Planner data on this device?")){
    localStorage.removeItem("manuPlanner");
    Object.keys(localStorage).filter(k=>k.startsWith("groceryCheck.")).forEach(k=>localStorage.removeItem(k));
    location.reload();
  }
};

loadInputs();
renderMeals();
renderGrocery();
renderRecipes();
updateBudget();

if("serviceWorker" in navigator){
  navigator.serviceWorker.register("service-worker.js").catch(console.error);
}
