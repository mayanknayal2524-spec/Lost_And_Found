const sampleItems = [
 {id:"sample-1",itemName:"Black leather wallet",type:"found",category:"Accessories",location:"Near the library",emoji:"👛",photo:"photo-wallet",description:"A black leather wallet was found near the library."},
 {id:"sample-2",itemName:"Blue backpack",type:"lost",category:"Bags",location:"Block 34",emoji:"🎒",photo:"photo-bag",description:"A blue backpack is missing around Block 34."},
 {id:"sample-3",itemName:"Wireless earbuds",type:"found",category:"Electronics",location:"Near cafeteria",emoji:"🎧",photo:"photo-earbuds",description:"Wireless earbuds found near the cafeteria."},
 {id:"sample-4",itemName:"Notebook",type:"lost",category:"Books & stationery",location:"Lecture hall",emoji:"📓",photo:"photo-wallet",description:"A notebook was misplaced in the lecture hall."},
 {id:"sample-5",itemName:"Key ring",type:"found",category:"Keys",location:"Main entrance",emoji:"🔑",photo:"photo-bag",description:"A key ring was found near the main entrance."},
 {id:"sample-6",itemName:"Water bottle",type:"lost",category:"Other",location:"Sports ground",emoji:"🧴",photo:"photo-earbuds",description:"A water bottle was lost near the sports ground."}
];
const searchInput=document.getElementById("searchInput");
const statusFilter=document.getElementById("statusFilter");
const categoryFilter=document.getElementById("categoryFilter");
const listingGrid=document.getElementById("listingGrid");
const resultCount=document.getElementById("resultCount");
const emptyState=document.getElementById("emptyState");
function renderListings(){
 const saved=JSON.parse(localStorage.getItem("finditReports")||"[]");
 const allItems=[...saved,...sampleItems];
 const term=searchInput.value.trim().toLowerCase();
 const type=statusFilter.value;const category=categoryFilter.value;
 const filtered=allItems.filter(item=>{
  const name=item.itemName||item.name||"";
  const matchesTerm=!term||name.toLowerCase().includes(term)||item.location.toLowerCase().includes(term)||item.description.toLowerCase().includes(term);
  const matchesType=type==="all"||item.type===type;
  const matchesCategory=category==="all"||item.category===category;
  return matchesTerm&&matchesType&&matchesCategory;
 });
 listingGrid.innerHTML=filtered.map(item=>{
  const name=item.itemName||item.name;
  const visual=item.image? `<img src="${item.image}" alt="${name}" style="width:100%;height:100%;object-fit:cover">`:`<span>${item.emoji||"📦"}</span>`;
  return `<article class="item-card"><div class="item-photo ${item.photo||""}">${visual}<span class="mini-tag ${item.type}">${item.type.toUpperCase()}</span></div><div class="item-info"><span class="item-category">${item.category}</span><h3>${name}</h3><p class="item-location">⌖ ${item.location}</p><p class="item-description">${item.description}</p>${item.date?`<p class="item-location">Date: ${item.date}</p>`:""}</div></article>`;
 }).join("");
 resultCount.textContent=`Showing ${filtered.length} of ${allItems.length} listings`;
 emptyState.hidden=filtered.length!==0;
 listingGrid.hidden=filtered.length===0;
}
searchInput.addEventListener("input",renderListings);
statusFilter.addEventListener("change",renderListings);
categoryFilter.addEventListener("change",renderListings);
document.getElementById("resetFilters").addEventListener("click",()=>{searchInput.value="";statusFilter.value="all";categoryFilter.value="all";renderListings();});
renderListings();
