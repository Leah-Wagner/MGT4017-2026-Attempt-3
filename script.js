const $ = (id) => document.getElementById(id);

const menuToggle = $("menuToggle");
const mainNav = $("mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

$("year").textContent = new Date().getFullYear();

const groceryBase = [
  {name:"Tomatoes", qty:"4 large", price:2.00},
  {name:"Spinach", qty:"1 bag", price:1.50},
  {name:"Bell peppers", qty:"4 count", price:3.00},
  {name:"Chicken breast", qty:"2 lbs", price:7.00},
  {name:"Brown rice", qty:"1 bag", price:1.50},
  {name:"Canned beans", qty:"2 cans", price:2.50},
  {name:"Oats", qty:"1 container", price:2.50},
  {name:"Eggs", qty:"1 dozen", price:2.00}
];
let groceries = groceryBase.map(item => ({...item}));
let budget = 25;

function money(value){ return "£" + value.toFixed(2); }
function renderGroceries(){
  const host = $("groceryItems");
  host.innerHTML = "";
  groceries.forEach((item,index) => {
    const row = document.createElement("div");
    row.className = "grocery-row";
    row.innerHTML = `<span></span><span></span><span></span><button class="remove-item" aria-label="Remove ${item.name}">×</button>`;
    row.children[0].textContent = item.name;
    const qty = document.createElement("input"); qty.value = item.qty; qty.setAttribute("aria-label", item.name + " quantity");
    qty.addEventListener("change", () => item.qty = qty.value);
    const price = document.createElement("input"); price.type = "number"; price.min = "0"; price.step = "0.01"; price.value = item.price.toFixed(2); price.setAttribute("aria-label", item.name + " price");
    price.addEventListener("change", () => { item.price = Math.max(0, Number(price.value)||0); updateTotal(); });
    row.children[1].replaceWith(qty); row.children[2].replaceWith(price);
    row.children[3].addEventListener("click", () => { groceries.splice(index,1); renderGroceries(); });
    host.appendChild(row);
  });
  updateTotal();
}
function updateTotal(){
  const total = groceries.reduce((sum,item)=>sum+item.price,0);
  $("totalCost").textContent = money(total);
  $("budgetText").textContent = "Your Budget: " + money(budget);
  $("remainingText").textContent = "Current Total: " + money(total) + (total<=budget ? " ("+money(budget-total)+" left)" : " ("+money(total-budget)+" over budget)");
}
function showStep(step){
  $("mealForm").classList.toggle("hidden",step!==1);
  $("groceryStep").classList.toggle("hidden",step!==2);
  $("mealDone").classList.toggle("hidden",step!==3);
  ["dot1","dot2","dot3"].forEach((id,i)=>$(id).classList.toggle("active",i===step-1));
}
$("mealForm").addEventListener("submit",event=>{
  event.preventDefault();
  budget = Number($("budget").value);
  groceries = groceryBase.map(item=>({...item}));
  renderGroceries();
  showStep(2);
  $("groceryStep").scrollIntoView({behavior:"smooth",block:"start"});
});
$("backToSurvey").addEventListener("click",()=>showStep(1));
$("editList").addEventListener("click",()=>{
  const name = prompt("What item would you like to add?");
  if(name && name.trim()){groceries.push({name:name.trim(),qty:"1",price:1.50});renderGroceries();}
});
$("finishPlan").addEventListener("click",()=>{showStep(3);$("mealDone").scrollIntoView({behavior:"smooth"});});
$("startAgain").addEventListener("click",()=>{showStep(1);$("mealForm").reset();});

const alternatives = [
  ["Frozen mixed vegetables","£1.25"],["Canned diced tomatoes","£1.00"],["Whole wheat pasta","£1.75"],["Fresh salmon","£6.50"],["Organic blueberries","£4.50"]
];
$("alternatives").innerHTML = alternatives.map(([name,price],i)=>`<div class="alternative"><span>${["🥕","🍅","🍝","🐟","🫐"][i]} ${name} <b>${price}</b></span><button type="button" data-alt="${i}">Add</button></div>`).join("");
$("alternatives").addEventListener("click",event=>{
  const index = event.target.dataset.alt;
  if(index===undefined)return;
  const [name,price] = alternatives[Number(index)];
  groceries.push({name,qty:"1",price:Number(price.replace("£",""))});
  renderGroceries();
});

$("mapSearch").addEventListener("click",()=>{
  const place = $("placeSearch").value.trim();
  if(!place){$("placeSearch").focus();return;}
  window.open("https://www.google.com/maps/search/grocery+stores+near+"+encodeURIComponent(place),"_blank","noopener");
});
$("placeSearch").addEventListener("keydown",event=>{if(event.key==="Enter")$("mapSearch").click();});

const plantTips = {
  herbs:"Place herbs in a bright spot and harvest the tips regularly to encourage new growth.",
  yellow:"Yellow leaves can be caused by overwatering, poor drainage or a lack of nutrients. Check the soil before watering again.",
  watering:"Push a finger into the soil. If the top few centimetres feel dry, water slowly until excess drains from the pot.",
  slugs:"Check plants in the evening, remove slugs by hand and protect young seedlings with suitable barriers."
};
$("plantTopic").addEventListener("change",event=>$("plantAnswer").textContent=plantTips[event.target.value]);
