import { useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, X, ChevronDown, Send,
  Download, ExternalLink, Heart, Dumbbell, Flame, Activity,
  ShoppingCart, Calculator, Clock, Users, Leaf, CheckCircle,
  RefreshCw, Bell, BarChart2, Target
} from "lucide-react";

// ── Palette ──────────────────────────────────────────────────────────────────
const G = "#639922", GL = "#EAF3DE", GD = "#27500A", GM = "#3B6D11";
const AL = "#FAEEDA", AD = "#633806", AM = "#BA7517";

// ── Protein Math ─────────────────────────────────────────────────────────────
function calcProtein({ age, sex, heightFt, heightIn, weight, activity, goal }) {
  const hcm = (heightFt * 12 + heightIn) * 2.54;
  const wkg = weight / 2.205;
  const bmr = sex === "m"
    ? 10 * wkg + 6.25 * hcm - 5 * age + 5
    : 10 * wkg + 6.25 * hcm - 5 * age - 161;
  const tdee = Math.round(bmr * activity);
  const bmi = wkg / ((hcm / 100) ** 2);
  const bfp = sex === "m"
    ? Math.max(0.05, Math.min(0.38, 1.2 * bmi + 0.23 * age - 16.2))
    : Math.max(0.13, Math.min(0.50, 1.2 * bmi + 0.23 * age - 5.4));
  const lbm = Math.round(wkg * (1 - bfp));
  let lo, hi, note;
  if (goal === "muscle") { lo = Math.round(lbm * 2.3); hi = Math.round(lbm * 2.8); note = "Higher end supports muscle protein synthesis"; }
  else if (goal === "fat")    { lo = Math.round(lbm * 2.4); hi = Math.round(lbm * 3.0); note = "Higher intake preserves lean mass in a deficit"; }
  else if (goal === "endurance") { lo = Math.round(wkg * 1.6); hi = Math.round(wkg * 2.0); note = "Endurance athletes need carb fueling alongside protein"; }
  else { lo = Math.round(lbm * 2.0); hi = Math.round(lbm * 2.4); note = "Solid foundation for energy, recovery, and body composition"; }
  const target = Math.round((lo + hi) / 2);
  return { tdee, lo, hi, target, lbm, wkg: Math.round(wkg * 10) / 10, hcm: Math.round(hcm), perLb: Math.round(target / weight * 10) / 10, note };
}

function getSampleDay(target) {
  const bf = Math.round(target * 0.27);
  const lu = Math.round(target * 0.30);
  const sn = Math.round(target * 0.14);
  const di = target - bf - lu - sn;
  return [
    { time: "7 am",    label: "Breakfast", g: bf, emoji: "🍳",
      food:    bf > 32 ? "3 eggs + ½ cup cottage cheese + Greek yogurt on the side" : "3 scrambled eggs + ½ cup cottage cheese stirred in",
      portion: "About a palm of eggs + one small container of cottage cheese",
      note:    "The cottage cheese disappears into the eggs — you genuinely won't taste it." },
    { time: "12 pm",   label: "Lunch",     g: lu, emoji: "🥣",
      food:    lu > 38 ? "Double chicken over rice with greens" : "Palm-sized chicken over rice with greens",
      portion: "Your palm, about ½ inch thick — that's roughly 4 oz of cooked protein.",
      note:    "Your palm = 4 oz. That's the only measurement tool you ever need." },
    { time: "3 pm",    label: "Snack",     g: sn, emoji: "🥛",
      food:    sn > 20 ? "Greek yogurt + string cheese + hard-boiled egg" : "1 cup plain Greek yogurt",
      portion: sn > 20 ? "One yogurt container + one cheese stick + one egg" : "One standard yogurt container",
      note:    "This is the snack most people skip. Don't — it's the easiest 15–20g of your day." },
    { time: "6:30 pm", label: "Dinner",    g: di, emoji: "🐟",
      food:    di > 40 ? "6oz salmon + ground turkey in a grain bowl" : "6oz salmon + roasted vegetables",
      portion: "A piece the size of your hand, thicker than a deck of cards — that's 6 oz.",
      note:    "Your hand = roughly 6 oz of fish or meat. No scale, no measuring. Ever." },
  ];
}

// ── Quiz Data ─────────────────────────────────────────────────────────────────
const QUIZ = [
  {
    value: "know", Icon: Calculator,
    title: "I don't know how much I actually need",
    desc:  "The number feels arbitrary — nobody's explained the math in a way that sticks",
    fix:   "You can't hit a target you can't see. Your personal calculation is below — with the math shown, not just a number pulled from a generic chart.",
    actions: [
      { n: "Set your target as a phone alarm label",   d: (t) => `Change one daily alarm to say "hit ${t}g today." You'll see it every morning. That's the whole trick.` },
      { n: "Track one normal day this week — don't change anything yet", d: () => "Just log what you actually eat. You'll immediately see the gap. It's almost always breakfast and the afternoon." },
      { n: "Buy Greek yogurt and eggs this week",      d: () => "These two items alone cover 30–40g without any real cooking. Start there. Nothing else." },
    ],
  },
  {
    value: "chaos", Icon: Clock,
    title: "I know my goal but can't stay consistent",
    desc:  "Good intentions, but busy days always end up winning",
    fix:   "Consistency is a systems problem, not a willpower problem. The fix is fewer decisions — two protein defaults always in the fridge that you reach for automatically when the day goes sideways.",
    actions: [
      { n: "Batch-cook 2–3 lbs of chicken this Sunday", d: () => "Instant Pot, 25 minutes. That's 5 days of protein solved before the week even starts." },
      { n: "Stock two protein defaults in your fridge tonight", d: () => "Greek yogurt and prepped chicken (or hard-boiled eggs). When life takes over, you reach for these — no decision required." },
      { n: "Pick one fallback dinner and memorize it",  d: () => "Rotisserie chicken + rice pouch + steamer veg = 10 min, ~40g protein, everyone fed. One meal. That's your fallback." },
    ],
  },
  {
    value: "volume", Icon: Leaf,
    title: "I can't stomach that much protein",
    desc:  "It feels like a lot, I get full fast, or it just becomes a chore",
    fix:   "You don't need to eat more — you need to spread it differently. Four smaller protein moments beat three big ones every time. Liquid-form proteins (yogurt, cottage cheese) are far easier to stomach than more meat.",
    actions: [
      { n: "Switch to 4–5 smaller protein moments instead of 3 big meals", d: () => "Spread is the goal, not volume at once. Your body handles it better and you'll feel better doing it." },
      { n: "Stir cottage cheese into your eggs tomorrow morning", d: () => "2 tbsp stirred in — you genuinely can't taste it, but it adds 7–8g silently. The easiest protein upgrade in this planner." },
      { n: "Try one protein shake this week",           d: () => "Not every day — just once. Done in 2 minutes. The fastest way to close a 20–30g gap on a hard day." },
    ],
  },
  {
    value: "family", Icon: Users,
    title: "My family makes this feel impossible",
    desc:  "Picky eaters, different preferences, no time to cook two separate meals",
    fix:   "One protein base, everyone customizes their own plate. You've been thinking of this as two problems. It's actually one — you've just been missing the right format.",
    actions: [
      { n: "Make a taco bar this week",                 d: () => "Ground beef or shredded chicken + rice + toppings. You double the protein, kids load up on cheese. One meal, cook once, no arguing." },
      { n: "Buy two rotisserie chickens this week",     d: () => "Shred both the moment you get home. Lunches and dinners covered for days — with almost zero effort." },
      { n: "Start one sheet pan night per week",        d: () => "Any protein + 2 vegetables, 400°F, 22 min. Everyone eats the same base. You plate yours with double the protein." },
    ],
  },
];

// ── Meal Content ──────────────────────────────────────────────────────────────
const TEMPLATES = [
  { emoji:"🥣", name:"Power bowl",               protein:"35–45g", tags:["30 min","Meal-prep","Family-friendly"],
    sections:[
      { label:"Build it",           items:["Grain base — rice, quinoa, or farro","Protein — chicken, turkey, eggs, or salmon","Roasted or raw veg + any sauce"] },
      { label:"Why it works",       items:["Kids customize toppings — you cook once","Double your protein without changing the recipe"] },
    ]},
  { emoji:"🍳", name:"Sheet pan meal",            protein:"30–40g", tags:["25 min","One pan","Zero cleanup"],
    sections:[
      { label:"How to",             items:["Any protein (chicken thighs, salmon, shrimp) + 2 vegetables","Season, 400°F, 22 minutes — walk away and do something else"] },
      { label:"Three rotations",    items:["Chicken thighs + broccoli + sweet potato","Salmon + asparagus + potatoes","Shrimp + zucchini + cherry tomatoes"] },
    ]},
  { emoji:"🫕", name:"Instant Pot pulled protein", protein:"40–55g", tags:["Batch cook","Feeds family 4 days"],
    sections:[
      { label:"Method",             items:["2–3 lbs chicken or pork + broth + seasoning","Pressure cook 25 min, shred with two forks"] },
      { label:"Why it's worth 30 min", items:["Covers bowls, tacos, quesadillas, sandwiches all week","You solve 4 dinners at once — you never start from zero"] },
    ]},
  { emoji:"🌮", name:"Taco bar",                  protein:"30–40g", tags:["20 min","Family-friendly"],
    sections:[
      { label:"", items:["Ground beef or turkey + rice + warm tortillas","You double the protein, kids double the cheese — nobody argues","One protein base, everyone builds their own plate"] },
    ]},
  { emoji:"🥚", name:"Breakfast scramble",        protein:"25–35g", tags:["10 min","Underrated"],
    sections:[
      { label:"", items:["3–4 eggs + 2 tbsp cottage cheese stirred in (genuinely undetectable)","Add leftover chicken or turkey if you have it","Greek yogurt on the side closes the gap to 30–35g easily"] },
    ]},
];

const FAST_MEALS = [
  { emoji:"❄️", name:"Frozen meatballs + pasta",    protein:"30–40g", tags:["12 min","Freezer staple"],
    sections:[{ label:"", items:["Costco turkey or beef meatballs → air fryer or microwave","Toss with marinara over pasta or zucchini noodles","Add Parmesan on top — more protein than you'd expect"] }]},
  { emoji:"🍗", name:"Rotisserie chicken anything", protein:"40–55g", tags:["5 min","Family-sized"],
    sections:[{ label:"", items:["Shred Costco chicken into bowls, tacos, or quesadillas","~$6 feeds a family — the best value in the grocery store","Buy two, shred both immediately, refrigerate for the week"] }]},
  { emoji:"🐟", name:"Salmon pouch + rice + veg",   protein:"35–45g", tags:["8 min","Pantry meal"],
    sections:[{ label:"", items:["Wild salmon pouch + 90-sec rice pouch + microwave steamer veg","Complete meal, no cooking equipment, 8 minutes flat","Keep these stocked — it's your off-the-rails backup"] }]},
  { emoji:"🥗", name:"Deli turkey lettuce wraps",   protein:"25–35g", tags:["5 min","No-cook"],
    sections:[{ label:"", items:["4–6 oz deli turkey + romaine + cheese + mustard","Great for lunch or a fast dinner alongside soup","Kids eat the same — just add crackers on the side"] }]},
  { emoji:"🥛", name:"Greek yogurt protein bowl",   protein:"25–35g", tags:["3 min","No-cook"],
    sections:[{ label:"", items:["1 cup full-fat Greek yogurt (17–20g on its own)","Stir in protein powder or top with granola + fruit","Done in 3 minutes. Somehow feels like a treat."] }]},
];

const RESCUE = [
  { emoji:"⛽", bg:AL, title:"Gas station rescue",       sub:"Running on empty — so is the fridge",
    items:[
      { main:"Hard-boiled eggs near the register — 6g each",    sub:"2 eggs = 12g. Almost every gas station carries them now." },
      { main:"Large beef jerky bag — 12g per serving",           sub:"Skip the chips. The jerky section is your protein aisle." },
      { main:"String cheese + nut packet — 10–14g combined",     sub:"Two sticks + mixed nuts. Fast, filling, actually good." },
    ]},
  { emoji:"🏪", bg:GL, title:"Grocery store deli rescue", sub:"15 minutes, about $12",
    items:[
      { main:"Rotisserie chicken — eat it now if you need to",   sub:"No shame. This is exactly what rotisserie chicken is for. 30–40g in 5 minutes." },
      { main:"Greek yogurt from the dairy case",                  sub:"17–20g, no prep, feels like a treat compared to more meat." },
      { main:"Pre-packed hard-boiled eggs for tomorrow morning", sub:"Buy them now so tomorrow doesn't start with the same problem." },
    ]},
  { emoji:"🚗", bg:"#E6F1FB", title:"Drive-through rescue", sub:"In the car, kids are hungry, so are you",
    items:[
      { main:"Chipotle double chicken bowl — ~52g",              sub:"Order on the app, 2-min pickup. The single best fast-food protein move." },
      { main:"Chick-fil-A grilled nuggets 12-ct — ~40g",         sub:"Kids order the same thing. Everyone wins." },
      { main:"Anywhere: ask to double the protein",              sub:"+$4–6 almost everywhere. One habit that upgrades any order." },
    ]},
];

const SNACKS_P = [
  { emoji:"🥚", name:"Hard-boiled eggs",       protein:"6g each",  items:["Batch-cook a dozen Sunday — they keep all week","2 eggs = 12g, portable, zero decisions when you're starving"] },
  { emoji:"🫙", name:"Cottage cheese + fruit", protein:"14–18g",   items:["½ cup Daisy or Good Culture — one of the best protein-per-calorie foods","Top with berries or honey so it actually feels good to eat"] },
  { emoji:"🥩", name:"Jerky or meat sticks",   protein:"7–12g",    items:["Chomps and Epic have clean ingredients — keep in your bag at all times","You stop having 'I had nothing to eat today' days"] },
  { emoji:"🌿", name:"Edamame",                protein:"17g/cup",  items:["Frozen shelled → microwave 3 min → salt it","One of the most underrated snacks for busy moms — genuinely"] },
];

const SNACKS_K = [
  { emoji:"🧀", name:"String cheese",                  protein:"6–8g",  items:["Stock in bulk from Costco — always within reach","Mozzarella has slightly more protein than cheddar"] },
  { emoji:"🍎", name:"PB on apple slices",             protein:"7–8g",  items:["2 tbsp peanut butter = 8g protein","Works with any fruit or crackers — kids eat it without negotiation"] },
  { emoji:"🥛", name:"Greek yogurt tubes",             protein:"5–8g",  items:["Siggis or Stonyfield — kids love the format","Lower sugar than most kid yogurts"] },
  { emoji:"🫓", name:"Quesadilla with beans/chicken",  protein:"12–18g",items:["Black beans for plant protein, chicken for more","Kids eat it without an argument — that's the actual win here"] },
];

const FAST_FOOD = [
  { where:"Chipotle",    name:"Double chicken bowl",              protein:"~52g", items:["Double chicken + black beans + fajita veg + salsa","The benchmark for fast-food protein — everything else is measured against this"] },
  { where:"Chick-fil-A", name:"Grilled nuggets 12-ct",           protein:"~40g", items:["Grilled, not fried — protein gap is smaller than you'd think","Works as a family stop — kids order the same thing"] },
  { where:"McDonald's",  name:"Double Quarter Pounder",          protein:"~48g", items:["48g of protein. Skip the fries, drink water.","Not glamorous, but effective when options are limited"] },
  { where:"Starbucks",   name:"Egg bites 2-pack",                protein:"~19g", items:["Bacon & gruyere or egg white & red pepper","Best option at a coffee stop — by a wide margin"] },
  { where:"Panera",      name:"Turkey chili + half chicken sandwich", protein:"~38g", items:["Turkey chili alone = 22g","One of the most balanced fast-casual protein meals you'll find"] },
];

const TRAVEL = [
  { emoji:"🎒", name:"Pack a protein kit",    sub:"TSA-safe, no fridge needed", items:["StarKist tuna pouches — no draining, no opener","Chomps or Epic jerky sticks","RX Bar, Built Bar, or ALOHA — 12–17g each","Individual nut butter packets","Protein powder packets + a shaker cup"] },
  { emoji:"🏨", name:"Hotel breakfast",        sub:"Every hotel has eggs",       items:["Go for eggs first — 3+ scrambled","Add any available meat, grab a Greek yogurt if you can","Skip the pastry table entirely — it gives you nothing"] },
  { emoji:"🛒", name:"Grocery store on day 1", sub:"$20, 20 minutes",            items:["Rotisserie chicken, Greek yogurt cups, pre-packed hard-boiled eggs","String cheese, cottage cheese cups","$20 covers 2 full days of protein — worth every minute"] },
  { emoji:"✈️", name:"Airport protein map",    sub:"Any airport",                items:["Chick-fil-A (most large airports)","Starbucks egg bites","Panera turkey chili","Any deli counter — turkey + cheese is always there","Pack ahead if you're in a kiosk-only terminal"] },
];

// ── Grocery Data ──────────────────────────────────────────────────────────────
const BEEF_RATIOS = [
  { l:"70/30", p:"18g", n:"Most fat, very flavorful — drain well after cooking" },
  { l:"80/20", p:"21g", n:"Classic ratio — great balance of flavor and protein" },
  { l:"90/10", p:"24g", n:"Leaner, drier — best for bowls and tacos with sauce" },
  { l:"96/4",  p:"26g", n:"Extra lean — needs added fat (avocado, oil) for flavor" },
];

const GROC = [
  { cat:"Bulk proteins", emoji:"📦", items:[
    { n:"Boneless chicken breasts or thighs 🏪", p:"31g / 4oz", q:"3–5 lbs/week", tl:"What to look for", t:"Thighs stay moist when reheated — more forgiving to cook. Buy the large Costco bag, portion into zip bags, and freeze in meal-sized amounts." },
    { n:"Ground beef or turkey 🏪",              p:"varies",     q:"2–3 lbs/week", ctrl:"beef" },
    { n:"Costco rotisserie chicken 🏪",          p:"~30g / serving", q:"1–2 per week", tl:"Pro move", t:"Buy two at once. Shred both the moment you get home. You've solved 4 lunches and 2 dinners before you've even unpacked the other bags." },
    { n:"Salmon, fresh or frozen 🏪",            p:"34g / 6oz",  q:"1–2 lbs/week", tl:"What to look for", t:"Costco sells individually portioned frozen wild-caught fillets. Wild-caught has better omega-3 ratios. Thaw overnight in the fridge." },
    { n:"Canned tuna or salmon pouches",         p:"22g / pouch",q:"6–10 pouches", tl:"Pouches over cans", t:"No draining, no opener needed. Wild Planet and StarKist are reliable. The pantry backup that never fails you." },
  ]},
  { cat:"Dairy & eggs", emoji:"🥚", items:[
    { n:"Plain Greek yogurt, large tub 🏪",      p:"17–20g / cup", q:"2 containers", tl:"Check the sugar label", t:"Plain Greek yogurt has 5–7g natural lactose sugar. Anything over 10g has added sugar. Look for Fage 0% or 2%, Chobani plain, or Kirkland brand. Flavored varieties are dessert dressed as protein." },
    { n:"Cottage cheese",                        p:"14g / ½ cup",  q:"2 containers", tl:"What to look for",    t:"Daisy or Good Culture are the cleanest options. Good benchmark: ~1g protein per 5 calories. Small-curd holds up better in cooking." },
    { n:"Eggs 🏪",                               p:"6g each",       q:"2+ dozen",     tl:"Best investment here", t:"Costco's 24-pack is one of the best value buys in the store. Batch-cook a dozen hard-boiled on Sunday — they keep 7 days and turn every snack into a protein moment." },
    { n:"String cheese 🏪",                      p:"7g each",       q:"1 large bag",  t:"Sargento or Kirkland. Mozzarella has slightly more protein than cheddar. Both kids and adults eat it — stock heavily and never run out." },
  ]},
  { cat:"Freezer & pantry", emoji:"❄️", items:[
    { n:"Frozen turkey or beef meatballs 🏪",    p:"20–28g / 6 pcs", q:"1–2 bags",    tl:"What to look for", t:"Look for 15g+ protein per serving and a short ingredient list. Avoid ones with breadcrumbs as the first ingredient. Air fryer from frozen = 12 minutes." },
    { n:"Edamame, frozen shelled 🏪",            p:"17g / cup",     q:"1–2 bags",     t:"Buy shelled, not in-pod — far less friction. Microwave 3 min, salt. One of the highest-protein plant foods at any price." },
    { n:"Microwaveable rice pouches 🏪",         p:"Meal base",     q:"8–12 pouches", t:"Costco multipacks, 90-second cook time. Removes one entire step from meal assembly on chaotic nights." },
    { n:"Protein powder 🏪",                     p:"20–30g / scoop",q:"1 tub",        tl:"What to look for", t:"Costco sells Kirkland Whey Protein — excellent value at ~$40 for 5lbs. Look for whey isolate or concentrate, minimal ingredients. Dairy-free: Vega or Orgain work well." },
    { n:"Canned lentils or black beans",         p:"8–9g / ½ cup", q:"4–6 cans",     t:"Rinse, drain, stir into ground beef. Adds plant protein and fiber to tacos and bowls without changing the flavor meaningfully." },
  ]},
  { cat:"Deli & grab-and-go", emoji:"🏪", items:[
    { n:"Sliced turkey breast, nitrate-free",    p:"14g / 2oz",    q:"1 lb/week",    tl:"What to look for", t:"Look for 'uncured' or 'no added nitrates' on the label. Applegate Farms is a clean option. Skip honey or maple-glazed varieties — higher sugar, lower protein density." },
    { n:"Jerky sticks (Chomps, Epic, Jack Links)",p:"7–12g each",  q:"2 packs",      t:"Chomps and Epic have cleaner ingredients. Jack Links is the value pick. Look for at least 7g protein per stick." },
    { n:"Pre-packed hard-boiled eggs",           p:"6g each",      q:"1–2 packs",    t:"Pricier than batch-cooking your own, but worth it on chaotic weeks. Your zero-prep protein insurance policy." },
  ]},
];

const MYTHS = [
  { m:'"Too much protein damages your kidneys."',   t:"This concern comes from studies on people with existing kidney disease. For healthy adults, high protein intake shows no evidence of harm. The research is consistent and clear." },
  { m:'"You can only absorb 30g per meal."',         t:"Your body absorbs all the protein you eat — it just uses it at different rates. Spreading protein across meals still helps, but you're not wasting anything by eating more in one sitting." },
  { m:'"Plant protein doesn\'t really count."',      t:"Plant proteins are slightly lower in some essential amino acids, but eating a variety throughout the day covers the gaps easily. Edamame, lentils, and cottage cheese are genuinely excellent protein sources." },
];

// ── Primitive Components ──────────────────────────────────────────────────────
function Card({ children, style = {} }) {
  return (
    <div style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"1.25rem", marginBottom:"0.85rem", ...style }}>
      {children}
    </div>
  );
}

function GIns({ label, children }) {
  return (
    <div style={{ background:GL, borderLeft:`3px solid ${G}`, borderRadius:"0 8px 8px 0", padding:"10px 13px", margin:"0.75rem 0" }}>
      {label && <div style={{ fontSize:10, color:GM, fontWeight:500, letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:3 }}>{label}</div>}
      <div style={{ fontSize:13, color:GD, lineHeight:1.55 }}>{children}</div>
    </div>
  );
}

function AIns({ label, children }) {
  return (
    <div style={{ background:AL, borderLeft:`3px solid ${AM}`, borderRadius:"0 8px 8px 0", padding:"10px 13px", margin:"0.75rem 0" }}>
      {label && <div style={{ fontSize:10, color:"#854F0B", fontWeight:500, letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:3 }}>{label}</div>}
      <div style={{ fontSize:13, color:AD, lineHeight:1.55 }}>{children}</div>
    </div>
  );
}

function PBtn({ onClick, children, disabled, full, small }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8, padding: small ? "7px 14px" : "11px 20px", background: disabled ? "var(--color-background-secondary)" : G, border:`0.5px solid ${disabled ? "var(--color-border-tertiary)" : G}`, borderRadius:"var(--border-radius-md)", fontSize: small ? 13 : 14, fontWeight:500, color: disabled ? "var(--color-text-secondary)" : "#fff", cursor: disabled ? "default" : "pointer", width: full ? "100%" : "auto" }}>
      {children}
    </button>
  );
}

function GhostBtn({ onClick, children }) {
  return (
    <button onClick={onClick}
      style={{ display:"inline-flex", alignItems:"center", gap:7, padding:"7px 14px", background:"transparent", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", fontSize:13, fontWeight:500, color:"var(--color-text-primary)", cursor:"pointer" }}>
      {children}
    </button>
  );
}

function ProgressBar({ pct, h = 8 }) {
  return (
    <div style={{ background:"var(--color-background-secondary)", borderRadius:6, height:h, overflow:"hidden", margin:"3px 0 6px" }}>
      <div style={{ height:"100%", width:`${Math.min(100, Math.max(0, pct))}%`, background:G, borderRadius:6, transition:"width 0.5s" }} />
    </div>
  );
}

function StepDots({ cur }) {
  return (
    <div style={{ display:"flex", gap:5, justifyContent:"center", marginBottom:"1.5rem" }}>
      {[1,2,3,4,5,6,7].map(i => (
        <div key={i} style={{ height:7, width: i === cur ? 18 : 7, borderRadius: i === cur ? 4 : "50%", background: i < cur ? "#97C459" : i === cur ? G : "var(--color-border-tertiary)", transition:"all 0.2s" }} />
      ))}
    </div>
  );
}

function StepHeader({ step, title, onBack }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, padding:"1.4rem 0 1rem" }}>
      <GhostBtn onClick={onBack}><ArrowLeft size={14} /></GhostBtn>
      <div>
        <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)" }}>{title}</div>
        <div style={{ fontSize:12, color:"var(--color-text-secondary)" }}>Step {step} of 7</div>
      </div>
    </div>
  );
}

function Divider() {
  return <div style={{ borderTop:"0.5px solid var(--color-border-tertiary)", margin:"1rem 0" }} />;
}

function SecLabel({ children }) {
  return <div style={{ fontSize:11, fontWeight:500, color:"var(--color-text-secondary)", letterSpacing:"0.05em", textTransform:"uppercase", margin:"10px 0 8px" }}>{children}</div>;
}

function BulletList({ items }) {
  return (
    <ul style={{ listStyle:"none", padding:0, margin:0 }}>
      {items.map((item, i) => (
        <li key={i} style={{ display:"flex", alignItems:"flex-start", gap:8, fontSize:13, color:"var(--color-text-primary)", lineHeight:1.5, padding:"4px 0", borderBottom: i < items.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
          <div style={{ width:6, height:6, borderRadius:"50%", background:G, flexShrink:0, marginTop:6 }} />
          <div>
            {typeof item === "string" ? item : item.main}
            {item?.sub && <span style={{ display:"block", fontSize:12, color:"var(--color-text-secondary)", marginTop:2 }}>{item.sub}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

function MealBlock({ emoji, name, protein, tags = [], sections }) {
  return (
    <div style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden", marginBottom:10 }}>
      <div style={{ display:"flex", alignItems:"center", gap:11, padding:"12px 14px", background:"var(--color-background-secondary)" }}>
        <div style={{ width:36, height:36, borderRadius:"var(--border-radius-md)", background:GL, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:18 }}>{emoji}</div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{name}</div>
          <div style={{ marginTop:4, display:"flex", flexWrap:"wrap", gap:4 }}>
            {tags.map(t => <span key={t} style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background:"var(--color-background-primary)", color:"var(--color-text-secondary)" }}>{t}</span>)}
          </div>
        </div>
        {protein && <div style={{ background:GL, color:GD, fontSize:12, fontWeight:500, padding:"3px 9px", borderRadius:20, whiteSpace:"nowrap", flexShrink:0 }}>{protein}</div>}
      </div>
      <div style={{ padding:"11px 13px" }}>
        {sections.map((s, i) => (
          <div key={i}>
            {s.label && <SecLabel>{s.label}</SecLabel>}
            <BulletList items={s.items} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ProteinPlanner() {
  const [screen,     setScreen]     = useState("welcome");
  const [bottleneck, setBottleneck] = useState(null);
  const [profile,    setProfile]    = useState({ age:34, sex:"f", heightFt:5, heightIn:5, weight:145, activity:1.375, goal:"maintain", diets:[] });
  const [mealTab,    setMealTab]    = useState("Meals");
  const [beefRatio,  setBeefRatio]  = useState("90/10");
  const [checked,    setChecked]    = useState(new Set());
  const [tracker,    setTracker]    = useState([false,false,false,false,false,false,false]);
  const [mythOpen,   setMythOpen]   = useState(new Set());
  const [firstName,  setFirstName]  = useState("");
  const [email,      setEmail]      = useState("");
  const [emailDone,  setEmailDone]  = useState(false);

  function nav(s) { setScreen(s); window.scrollTo && window.scrollTo(0, 0); }
  function prof(k, v) { setProfile(p => ({ ...p, [k]: v })); }
  function toggleDiet(d) { setProfile(p => ({ ...p, diets: p.diets.includes(d) ? p.diets.filter(x => x !== d) : [...p.diets, d] })); }
  function toggleChecked(k) { setChecked(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; }); }
  function toggleTracker(i) { setTracker(prev => prev.map((v, j) => j === i ? !v : v)); }
  function toggleMyth(i) { setMythOpen(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; }); }

  const c   = calcProtein(profile);
  const bn  = QUIZ.find(q => q.value === bottleneck) || QUIZ[0];
  const day = getSampleDay(c.target);
  const pad = { padding:"0 1rem 2.5rem" };

  // ── WELCOME ─────────────────────────────────────────────────────────────────
  if (screen === "welcome") return (
    <div style={{ padding:"2.5rem 1rem 2rem" }}>
      <div style={{ display:"inline-block", background:GL, color:GD, fontSize:11, fontWeight:500, letterSpacing:"0.06em", padding:"4px 13px", borderRadius:20, marginBottom:"1.1rem" }}>STRONG SHEPHERDS</div>
      <h1 style={{ fontSize:26, fontWeight:500, lineHeight:1.25, color:"var(--color-text-primary)", marginBottom:"0.65rem" }}>The protein planner<br />for parents</h1>
      <p style={{ fontSize:14, color:"var(--color-text-secondary)", lineHeight:1.7, marginBottom:"1.75rem", maxWidth:420 }}>
        You're keeping tiny humans alive, running a household, and trying to take care of yourself somewhere in the middle. Protein doesn't have to be another thing you're failing at. Let's fix it in 10 minutes.
      </p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:"1.75rem" }}>
        {[
          { emoji:"🔢", t:"Your real number",  s:"Based on your body, not a generic chart" },
          { emoji:"👀", t:"What it looks like", s:"A real day in real food, not just grams" },
          { emoji:"🍳", t:"Real meals",         s:"For survival days and good days" },
          { emoji:"✅", t:"7-day tracker",      s:"Small wins, not perfection" },
        ].map(f => (
          <Card key={f.t} style={{ padding:"1rem 0.85rem", textAlign:"center", marginBottom:0 }}>
            <div style={{ fontSize:22, marginBottom:6 }}>{f.emoji}</div>
            <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)", marginBottom:2 }}>{f.t}</div>
            <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{f.s}</div>
          </Card>
        ))}
      </div>
      <div style={{ display:"flex", justifyContent:"center" }}>
        <PBtn onClick={() => nav("quiz")}>Start — about 10 minutes <ArrowRight size={16} /></PBtn>
      </div>
    </div>
  );

  // ── QUIZ ────────────────────────────────────────────────────────────────────
  if (screen === "quiz") return (
    <div style={pad}>
      <StepHeader step={1} title="Find your sticking point" onBack={() => nav("welcome")} />
      <StepDots cur={1} />
      <p style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:"1.1rem", lineHeight:1.4 }}>
        When it comes to protein, where does it actually fall apart for you?
      </p>
      {QUIZ.map(opt => (
        <div key={opt.value} onClick={() => setBottleneck(opt.value)}
          style={{ display:"flex", alignItems:"flex-start", gap:12, padding:"13px 14px", border:`0.5px solid ${bottleneck === opt.value ? G : "var(--color-border-tertiary)"}`, borderRadius:"var(--border-radius-md)", cursor:"pointer", marginBottom:8, background: bottleneck === opt.value ? GL : "transparent", transition:"all 0.15s" }}>
          <opt.Icon size={18} color={G} style={{ flexShrink:0, marginTop:2 }} />
          <div>
            <div style={{ fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>{opt.title}</div>
            <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginTop:3, lineHeight:1.45 }}>{opt.desc}</div>
          </div>
        </div>
      ))}

      {bottleneck && (
        <AIns label="Your fix — we'll build your plan around this">
          {QUIZ.find(q => q.value === bottleneck).fix}
        </AIns>
      )}

      <div style={{ marginTop:"1.25rem" }}>
        <PBtn onClick={() => nav("profile")} disabled={!bottleneck}>
          Continue <ArrowRight size={16} />
        </PBtn>
      </div>
    </div>
  );

  // ── PROFILE ─────────────────────────────────────────────────────────────────
  if (screen === "profile") return (
    <div style={pad}>
      <StepHeader step={2} title="About you" onBack={() => nav("quiz")} />
      <StepDots cur={2} />
      <Card>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:4 }}>
          <div style={{ marginBottom:"0.85rem" }}>
            <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>Age</label>
            <input type="number" min={18} max={80} value={profile.age} onChange={e => prof("age", +e.target.value)}
              style={{ width:"100%", padding:"8px 12px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
          </div>
          <div style={{ marginBottom:"0.85rem" }}>
            <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>Sex</label>
            <select value={profile.sex} onChange={e => prof("sex", e.target.value)}
              style={{ width:"100%", padding:"8px 12px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }}>
              <option value="f">Female</option>
              <option value="m">Male</option>
            </select>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          <div style={{ marginBottom:"0.85rem" }}>
            <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>Height</label>
            <div style={{ display:"flex", gap:6 }}>
              <input type="number" min={4} max={7} value={profile.heightFt} onChange={e => prof("heightFt", +e.target.value)}
                style={{ width:52, padding:"8px 10px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
              <input type="number" min={0} max={11} value={profile.heightIn} onChange={e => prof("heightIn", +e.target.value)}
                style={{ width:52, padding:"8px 10px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
            </div>
            <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginTop:3 }}>ft · in</div>
          </div>
          <div style={{ marginBottom:"0.85rem" }}>
            <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>Weight — {profile.weight} lbs</label>
            <input type="range" min={100} max={300} step={1} value={profile.weight} onChange={e => prof("weight", +e.target.value)}
              style={{ width:"100%", accentColor:G }} />
          </div>
        </div>
        <div style={{ marginBottom:"0.85rem" }}>
          <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>Activity right now — be honest</label>
          <select value={profile.activity} onChange={e => prof("activity", +e.target.value)}
            style={{ width:"100%", padding:"8px 12px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }}>
            <option value={1.2}>Mostly sedentary — busy but not really working out</option>
            <option value={1.375}>Lightly active — some intentional movement most days</option>
            <option value={1.55}>Moderately active — workouts 3–5x/week</option>
            <option value={1.725}>Very active — hard training most days</option>
          </select>
        </div>
        <div style={{ marginBottom:"0.85rem" }}>
          <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:8, display:"block" }}>Main goal right now</label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {[
              { v:"maintain",  l:"Feel like myself again", Icon:Heart },
              { v:"muscle",    l:"Build strength",         Icon:Dumbbell },
              { v:"fat",       l:"Lose fat",               Icon:Flame },
              { v:"endurance", l:"Endurance",              Icon:Activity },
            ].map(g => (
              <button key={g.v} onClick={() => prof("goal", g.v)}
                style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"6px 12px", border:`0.5px solid ${profile.goal === g.v ? G : "var(--color-border-tertiary)"}`, borderRadius:20, fontSize:13, color: profile.goal === g.v ? GD : "var(--color-text-secondary)", background: profile.goal === g.v ? GL : "var(--color-background-primary)", fontWeight: profile.goal === g.v ? 500 : 400, cursor:"pointer" }}>
                <g.Icon size={13} />{g.l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:8, display:"block" }}>Any dietary needs?</label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {["Dairy-free","No red meat","Vegetarian","Gluten-free","Nut allergy","Egg-free"].map(d => (
              <button key={d} onClick={() => toggleDiet(d)}
                style={{ padding:"5px 11px", border:`0.5px solid ${profile.diets.includes(d) ? G : "var(--color-border-tertiary)"}`, borderRadius:20, fontSize:13, color: profile.diets.includes(d) ? GD : "var(--color-text-secondary)", background: profile.diets.includes(d) ? GL : "var(--color-background-primary)", cursor:"pointer" }}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </Card>
      <PBtn onClick={() => nav("results")}>See my protein targets <ArrowRight size={16} /></PBtn>
    </div>
  );

  // ── RESULTS ─────────────────────────────────────────────────────────────────
  if (screen === "results") {
    const slots = [
      ["Breakfast", Math.round(c.target * 0.27), "7–8 am",   "Eggs, yogurt, cottage cheese"],
      ["Lunch",     Math.round(c.target * 0.30), "12–1 pm",  "Chicken bowl, tuna wrap, leftovers"],
      ["Snack",     Math.round(c.target * 0.14), "3–4 pm",   "Hard-boiled eggs, string cheese, edamame"],
      ["Dinner",    c.target - Math.round(c.target * 0.27) - Math.round(c.target * 0.30) - Math.round(c.target * 0.14), "6–7 pm", "Sheet pan protein, taco bar, pulled chicken"],
    ];
    return (
      <div style={pad}>
        <StepHeader step={3} title="Your protein targets" onBack={() => nav("profile")} />
        <StepDots cur={3} />

        {/* Bottleneck callout */}
        <div style={{ display:"flex", gap:11, alignItems:"flex-start", background:AL, border:`0.5px solid ${AM}`, borderRadius:"var(--border-radius-lg)", padding:"1rem 1.1rem", marginBottom:"0.85rem" }}>
          <bn.Icon size={18} color={AM} style={{ flexShrink:0, marginTop:2 }} />
          <div>
            <div style={{ fontSize:13, fontWeight:500, color:AD, marginBottom:3 }}>{bn.title}</div>
            <div style={{ fontSize:12, color:AD, lineHeight:1.55 }}>{bn.fix}</div>
          </div>
        </div>

        {/* Targets */}
        <Card>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:12 }}>Your daily protein range</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:8, marginBottom:12 }}>
            {[{ l:"Daily target", v:c.target, accent:true }, { l:"Minimum", v:c.lo }, { l:"Upper", v:c.hi }].map(s => (
              <div key={s.l} style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"12px 10px" }}>
                <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginBottom:3 }}>{s.l}</div>
                <div style={{ fontSize:22, fontWeight:500, color: s.accent ? G : "var(--color-text-primary)", lineHeight:1 }}>{s.v}<span style={{ fontSize:12, color:"var(--color-text-secondary)" }}>g</span></div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"var(--color-text-secondary)", marginBottom:3 }}>
            <span>{c.lo}g min</span><span style={{ color:G, fontWeight:500 }}>target {c.target}g</span><span>{c.hi}g max</span>
          </div>
          <ProgressBar pct={65} h={10} />
          <GIns label="How this was calculated">
            Mifflin-St Jeor BMR (age {profile.age}, {c.hcm}cm, {c.wkg}kg) × activity factor = {c.tdee} kcal/day. Protein target uses your estimated lean body mass ({c.lbm}kg) — not total weight — because lean mass drives protein need. {c.note}.
          </GIns>
          <div style={{ fontSize:12, color:"var(--color-text-secondary)" }}>That's {c.perLb}g per pound of body weight. The old "0.36g/lb" RDA was set to prevent deficiency — not for an active person with real goals.</div>
        </Card>

        {/* Timing */}
        <Card>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:12 }}>Spread it through the day</div>
          {slots.map(([n, g, tm, ex], i) => (
            <div key={n} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom: i < slots.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
              <div style={{ width:72, flexShrink:0 }}>
                <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{n}</div>
                <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{tm}</div>
              </div>
              <div style={{ flex:1, padding:"0 8px" }}>
                <ProgressBar pct={Math.round(g / c.target * 100)} />
                <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{ex}</div>
              </div>
              <div style={{ fontSize:15, fontWeight:500, color:G, minWidth:32, textAlign:"right" }}>{g}g</div>
            </div>
          ))}
        </Card>

        {/* Sample Day — replaces the family calculator */}
        <Card>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>What {c.target}g actually looks like in food</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", lineHeight:1.55, marginBottom:14 }}>Real portions, described in a way you can picture — no food scale, no measuring cups.</div>
          {day.map((m, i) => (
            <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:12, padding:"12px 0", borderBottom: i < day.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
              <div style={{ width:38, height:38, borderRadius:"var(--border-radius-md)", background:GL, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:20 }}>{m.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"baseline", gap:8, marginBottom:3 }}>
                  <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{m.time}</span>
                  <span style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{m.label}</span>
                </div>
                <div style={{ fontSize:13, color:"var(--color-text-primary)", marginBottom:2 }}>{m.food}</div>
                <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:4, lineHeight:1.5 }}>{m.portion}</div>
                <div style={{ fontSize:11, color:GM, fontStyle:"italic" }}>{m.note}</div>
                <ProgressBar pct={Math.round(m.g / c.target * 100)} h={5} />
              </div>
              <div style={{ background:GL, color:GD, fontSize:12, fontWeight:500, padding:"3px 9px", borderRadius:20, whiteSpace:"nowrap", flexShrink:0 }}>{m.g}g</div>
            </div>
          ))}
          <Divider />
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Total across these four moments</div>
            <div style={{ fontSize:17, fontWeight:500, color:G }}>{day.reduce((a, m) => a + m.g, 0)}g</div>
          </div>
        </Card>

        <PBtn onClick={() => nav("meals")}>See meal plan <ArrowRight size={16} /></PBtn>
      </div>
    );
  }

  // ── MEALS ────────────────────────────────────────────────────────────────────
  if (screen === "meals") {
    const TABS = ["Meals","10-min","Rescue","Snacks","Fast food","Travel"];
    return (
      <div style={pad}>
        <StepHeader step={4} title="Meals, snacks & fast food" onBack={() => nav("results")} />
        <StepDots cur={4} />
        {/* Tab Row */}
        <div style={{ display:"flex", overflowX:"auto", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", marginBottom:"1rem", scrollbarWidth:"none" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setMealTab(t)}
              style={{ flexShrink:0, padding:"9px 14px", fontSize:12, cursor:"pointer", color: mealTab === t ? "var(--color-text-primary)" : "var(--color-text-secondary)", background: mealTab === t ? "var(--color-background-secondary)" : "var(--color-background-primary)", border:"none", borderRight:"0.5px solid var(--color-border-tertiary)", fontWeight: mealTab === t ? 500 : 400, whiteSpace:"nowrap" }}>
              {t}
            </button>
          ))}
        </div>

        {mealTab === "Meals" && <>
          <GIns label="Equipment shortcuts">Instant Pot · Sheet pan · Air fryer · Rice cooker — each removes 15–25 min of active cooking. Any one of these is worth adding to your kitchen.</GIns>
          {TEMPLATES.map(m => <MealBlock key={m.name} {...m} />)}
        </>}

        {mealTab === "10-min" && FAST_MEALS.map(m => <MealBlock key={m.name} {...m} />)}

        {mealTab === "Rescue" && <>
          <AIns label="For survival days">It's 5pm. You've had 30g all day. You're exhausted. Exact rescue plays for three real situations.</AIns>
          {RESCUE.map(r => (
            <div key={r.title} style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"1rem 1.1rem", marginBottom:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                <div style={{ width:34, height:34, borderRadius:"var(--border-radius-md)", background:r.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:18 }}>{r.emoji}</div>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{r.title}</div>
                  <div style={{ fontSize:12, color:"var(--color-text-secondary)" }}>{r.sub}</div>
                </div>
              </div>
              <BulletList items={r.items} />
            </div>
          ))}
        </>}

        {mealTab === "Snacks" && <>
          <SecLabel>For you</SecLabel>
          {SNACKS_P.map(s => <MealBlock key={s.name} emoji={s.emoji} name={s.name} protein={s.protein} sections={[{ label:"", items:s.items }]} />)}
          <Divider />
          <SecLabel>For kids</SecLabel>
          {SNACKS_K.map(s => <MealBlock key={s.name} emoji={s.emoji} name={s.name} protein={s.protein} sections={[{ label:"", items:s.items }]} />)}
        </>}

        {mealTab === "Fast food" && <>
          <GIns label="The rule of thumb">Grilled over fried · Double the protein (+$4–6 anywhere) · Bowl or wrap over sandwich · Skip the large drink and use that appetite for real food</GIns>
          {FAST_FOOD.map(f => (
            <div key={f.name} style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden", marginBottom:10 }}>
              <div style={{ display:"flex", alignItems:"center", gap:11, padding:"12px 14px", background:"var(--color-background-secondary)" }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{f.name}</div>
                  <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginTop:2, textTransform:"uppercase", letterSpacing:"0.04em" }}>{f.where}</div>
                </div>
                <div style={{ background:GL, color:GD, fontSize:12, fontWeight:500, padding:"3px 9px", borderRadius:20, whiteSpace:"nowrap" }}>{f.protein}</div>
              </div>
              <div style={{ padding:"11px 13px" }}><BulletList items={f.items} /></div>
            </div>
          ))}
        </>}

        {mealTab === "Travel" && TRAVEL.map(t => (
          <div key={t.name} style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden", marginBottom:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:11, padding:"12px 14px", background:"var(--color-background-secondary)" }}>
              <div style={{ width:36, height:36, borderRadius:"var(--border-radius-md)", background:GL, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:18 }}>{t.emoji}</div>
              <div>
                <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{t.name}</div>
                <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginTop:2 }}>{t.sub}</div>
              </div>
            </div>
            <div style={{ padding:"11px 13px" }}><BulletList items={t.items} /></div>
          </div>
        ))}

        <div style={{ marginTop:"1.25rem" }}>
          <PBtn onClick={() => nav("grocery")}>Build my grocery list <ArrowRight size={16} /></PBtn>
        </div>
      </div>
    );
  }

  // ── GROCERY ──────────────────────────────────────────────────────────────────
  if (screen === "grocery") return (
    <div style={pad}>
      <StepHeader step={5} title="Grocery list" onBack={() => nav("meals")} />
      <StepDots cur={5} />
      <Card>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:4 }}>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)" }}>Weekly protein staples</div>
          <GhostBtn onClick={() => setChecked(new Set())}><RefreshCw size={12} /> Reset</GhostBtn>
        </div>
        <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:"1rem" }}>Bulk buys marked 🏪 · Tap to check off · Tips shown below each item</div>

        {GROC.map(cat => (
          <div key={cat.cat} style={{ marginBottom:"1.1rem" }}>
            <SecLabel>{cat.emoji} {cat.cat}</SecLabel>
            {cat.items.map((item, i) => {
              const key = cat.cat + i;
              const isChecked = checked.has(key);
              return (
                <div key={i} style={{ padding:"10px 0", borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
                  <div style={{ display:"flex", alignItems:"flex-start", gap:10 }}>
                    <div onClick={() => toggleChecked(key)}
                      style={{ width:18, height:18, borderRadius:4, border:`0.5px solid ${isChecked ? G : "var(--color-border-secondary)"}`, background: isChecked ? G : "transparent", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0, marginTop:1 }}>
                      {isChecked && <Check size={10} color="#fff" />}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, color: isChecked ? "var(--color-text-secondary)" : "var(--color-text-primary)", textDecoration: isChecked ? "line-through" : "none" }}>{item.n}</div>
                      <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginTop:1 }}>{item.q}</div>
                    </div>
                    <div style={{ fontSize:12, color:G, fontWeight:500, whiteSpace:"nowrap", flexShrink:0 }}>{item.p}</div>
                  </div>

                  {/* Beef ratio selector */}
                  {item.ctrl === "beef" && (
                    <div style={{ marginTop:8, marginLeft:28 }}>
                      <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginBottom:5 }}>Select your ratio:</div>
                      <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:6 }}>
                        {BEEF_RATIOS.map(r => (
                          <button key={r.l} onClick={() => setBeefRatio(r.l)}
                            style={{ padding:"4px 10px", fontSize:12, border:`0.5px solid ${beefRatio === r.l ? G : "var(--color-border-tertiary)"}`, borderRadius:20, cursor:"pointer", background: beefRatio === r.l ? GL : "var(--color-background-primary)", color: beefRatio === r.l ? GD : "var(--color-text-secondary)", fontWeight: beefRatio === r.l ? 500 : 400 }}>
                            {r.l}
                          </button>
                        ))}
                      </div>
                      <div style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"8px 10px" }}>
                        <div style={{ fontSize:10, fontWeight:500, color:GM, letterSpacing:"0.04em", textTransform:"uppercase", marginBottom:3 }}>
                          Selected: {beefRatio} — {BEEF_RATIOS.find(r => r.l === beefRatio)?.p} protein / 4oz
                        </div>
                        <div style={{ fontSize:12, color:"var(--color-text-secondary)" }}>{BEEF_RATIOS.find(r => r.l === beefRatio)?.n}</div>
                      </div>
                    </div>
                  )}

                  {/* Tips */}
                  {!item.ctrl && (item.t || item.tl) && (
                    <div style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"8px 10px", marginTop:7, marginLeft:28 }}>
                      {item.tl && <div style={{ fontSize:10, fontWeight:500, color:GM, letterSpacing:"0.04em", textTransform:"uppercase", marginBottom:3 }}>{item.tl}</div>}
                      {item.t && <div style={{ fontSize:12, color:"var(--color-text-secondary)", lineHeight:1.5 }}>{item.t}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </Card>

      {/* Weekly summary */}
      <Card>
        <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:12 }}>Weekly breakdown</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:8, marginBottom:12 }}>
          {[{ l:"Daily goal", v:c.target, unit:"g", accent:true }, { l:"Weekly total", v:(c.target * 7).toLocaleString(), unit:"g" }, { l:"Per meal", v:Math.round(c.target / 3), unit:"g" }].map(s => (
            <div key={s.l} style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"12px 10px" }}>
              <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginBottom:3 }}>{s.l}</div>
              <div style={{ fontSize:20, fontWeight:500, color: s.accent ? G : "var(--color-text-primary)", lineHeight:1 }}>{s.v}<span style={{ fontSize:12, color:"var(--color-text-secondary)" }}>{s.unit}</span></div>
            </div>
          ))}
        </div>
        <GIns label="Costco / Sam's Club tip">Chicken, eggs, Greek yogurt, protein powder, and frozen meatballs cover ~65% of weekly protein needs at significantly lower cost per gram. Budget $80–120/month for a family of 4 on protein staples.</GIns>
      </Card>

      {/* Myth busting */}
      <Card>
        <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>Three myths worth busting</div>
        <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:12 }}>The beliefs that quietly sabotage protein goals for a lot of moms.</div>
        {MYTHS.map((myth, i) => (
          <div key={i} style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden", marginBottom:8 }}>
            <div onClick={() => toggleMyth(i)} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 13px", cursor:"pointer", background:"var(--color-background-secondary)" }}>
              <div style={{ width:22, height:22, borderRadius:"50%", background:"#FCEBEB", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <X size={12} color="#A32D2D" />
              </div>
              <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)", flex:1, lineHeight:1.4 }}>{myth.m}</div>
              <ChevronDown size={16} color="var(--color-text-secondary)" style={{ flexShrink:0, transform: mythOpen.has(i) ? "rotate(180deg)" : "none", transition:"transform 0.2s" }} />
            </div>
            {mythOpen.has(i) && (
              <div style={{ padding:"11px 13px", borderTop:"0.5px solid var(--color-border-tertiary)", fontSize:13, color:"var(--color-text-primary)", lineHeight:1.6 }}>{myth.t}</div>
            )}
          </div>
        ))}
      </Card>

      <PBtn onClick={() => nav("action")}>Get my action plan <ArrowRight size={16} /></PBtn>
    </div>
  );

  // ── ACTION ───────────────────────────────────────────────────────────────────
  if (screen === "action") {
    const acts = bn.actions.map(a => ({ n: a.n, d: a.d(c.target) }));
    const ctaMap = {
      chaos:    { h:"You've got the fuel. Now get a plan that keeps you consistent.",       b:"Strong Shepherds is built for parents in exactly this season — real programming, real accountability, and a community that shows up even on the chaotic days." },
      volume:   { h:"Protein is solved. Training is next.",                                  b:"When you pair consistent protein with a smart training plan, the results compound fast. Strong Shepherds is where busy parents build strength without it taking over their life." },
      family:   { h:"You're doing this for your whole family.",                              b:"Strong Shepherds isn't just a workout program — it's a community of parents who understand exactly what it costs to show up for your health when everyone else needs you first." },
      know:     { h:"You've done the hard work. Don't let it stop here.",                   b:"Knowing your number is the start. Strong Shepherds gives you the training plan, the community, and the accountability to see it through — even when life is loud." },
    };
    const cta = ctaMap[bottleneck] || ctaMap.know;

    return (
      <div style={pad}>
        <StepHeader step={6} title="Your action plan" onBack={() => nav("grocery")} />
        <StepDots cur={6} />
        <p style={{ fontSize:13, color:"var(--color-text-secondary)", lineHeight:1.65, marginBottom:"1rem" }}>
          Three things to do in the next 48 hours. Not twenty. Three.
        </p>

        {acts.map((a, i) => (
          <div key={i} style={{ border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"1.1rem", marginBottom:8, display:"flex", alignItems:"flex-start", gap:12 }}>
            <div style={{ width:28, height:28, borderRadius:"50%", background:G, color:"#fff", fontSize:13, fontWeight:500, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{i + 1}</div>
            <div>
              <div style={{ fontSize:14, fontWeight:500, color:"var(--color-text-primary)", marginBottom:5 }}>{a.n}</div>
              <div style={{ fontSize:13, color:"var(--color-text-secondary)", lineHeight:1.55 }}>{a.d}</div>
            </div>
          </div>
        ))}

        {/* Tracker */}
        <Card style={{ marginTop:8 }}>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>7-day tracker</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:12 }}>Check off each day you hit 80%+ of your target. Streaks, not perfection.</div>
          {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d, i) => (
            <div key={d} style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 0", borderBottom: i < 6 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
              <div style={{ fontSize:12, color:"var(--color-text-secondary)", width:28, flexShrink:0 }}>{d}</div>
              <div onClick={() => toggleTracker(i)} style={{ flex:1, background:"var(--color-background-secondary)", borderRadius:4, height:10, overflow:"hidden", cursor:"pointer" }}>
                <div style={{ height:"100%", width: tracker[i] ? "100%" : "0%", background:G, borderRadius:4, transition:"width 0.3s" }} />
              </div>
              <div style={{ fontSize:12, fontWeight:500, minWidth:48, textAlign:"right", color: tracker[i] ? G : "var(--color-text-secondary)" }}>
                {tracker[i] ? "✓ done" : "—"}
              </div>
            </div>
          ))}
          <div style={{ marginTop:10, fontSize:12, color:"var(--color-text-secondary)" }}>Tap any day to mark it. You don't need a separate app for this.</div>
        </Card>

        {/* Partner card */}
        <Card style={{ marginTop:8 }}>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:4 }}>Share with your partner</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:12 }}>Three things worth knowing — no lecture required.</div>
          <div style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"12px 14px" }}>
            <div style={{ fontSize:13, fontWeight:500, color:"var(--color-text-primary)", marginBottom:8 }}>Protein: the basics</div>
            <BulletList items={[
              { main:"Most active adults need 0.7–1g per pound of body weight — most people get about half that.", sub:"The gap explains a lot of fatigue, cravings, and slow recovery." },
              { main:"Spreading protein across meals works better than loading it all at dinner.", sub:"Aim for 30–40g per meal for best use by the body." },
              { main:"Easiest wins: Greek yogurt, eggs, rotisserie chicken, cottage cheese.", sub:"No protein powder required — though it helps on chaotic days." },
            ]} />
          </div>
        </Card>

        {/* Email capture */}
        <div style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)", padding:"1.25rem", marginTop:"1rem" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:GL, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <Download size={16} color={G} />
            </div>
            <div>
              <div style={{ fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>Get your printable fridge summary</div>
              <div style={{ fontSize:12, color:"var(--color-text-secondary)" }}>Your targets, sample day, top meals & grocery list — one page</div>
            </div>
          </div>
          {!emailDone ? (
            <>
              <div style={{ marginBottom:"0.85rem" }}>
                <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>First name</label>
                <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Your first name"
                  style={{ width:"100%", padding:"8px 12px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
              </div>
              <div style={{ marginBottom:"1rem" }}>
                <label style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:5, display:"block" }}>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                  style={{ width:"100%", padding:"8px 12px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:14, background:"var(--color-background-primary)", color:"var(--color-text-primary)" }} />
              </div>
              <PBtn onClick={() => { if (email.includes("@")) setEmailDone(true); }} full>
                <Send size={14} /> Send my protein summary
              </PBtn>
              <div style={{ fontSize:11, color:"var(--color-text-secondary)", textAlign:"center", marginTop:7 }}>Occasional tips from Strong Shepherds follow. Unsubscribe anytime.</div>
            </>
          ) : (
            <div style={{ textAlign:"center", padding:"0.75rem 0" }}>
              <CheckCircle size={26} color={G} style={{ display:"block", margin:"0 auto 8px" }} />
              <div style={{ fontSize:14, fontWeight:500, color:"var(--color-text-primary)", marginBottom:3 }}>You're all set{firstName ? `, ${firstName}` : ""}!</div>
              <div style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Check your inbox — your protein summary is on the way.</div>
            </div>
          )}
        </div>

        {/* Strong Shepherds CTA */}
        <div style={{ background:GL, borderRadius:"var(--border-radius-lg)", padding:"1.75rem 1.25rem", textAlign:"center", marginTop:"1.25rem" }}>
          <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.06em", color:GM, marginBottom:"0.5rem" }}>STRONG SHEPHERDS</div>
          <div style={{ fontSize:18, fontWeight:500, color:GD, marginBottom:"0.5rem", lineHeight:1.3 }}>{cta.h}</div>
          <div style={{ fontSize:13, color:GM, lineHeight:1.65, marginBottom:"1.25rem", maxWidth:380, margin:"0 auto 1.25rem" }}>{cta.b}</div>
          <button onClick={() => window.open("https://strongshepherds.com", "_blank")}
            style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"11px 20px", background:G, border:`0.5px solid ${G}`, borderRadius:"var(--border-radius-md)", fontSize:14, fontWeight:500, color:"#fff", cursor:"pointer" }}>
            Join Strong Shepherds <ExternalLink size={14} />
          </button>
          <div style={{ fontSize:12, color:GM, marginTop:12, fontStyle:"italic" }}>"Protein builds the material. Training builds the structure. Community keeps you going."</div>
        </div>
      </div>
    );
  }

  return null;
}
