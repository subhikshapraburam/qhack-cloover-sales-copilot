# qhack-cloover-sales-copilot
# QHack × Cloover: AI Sales Co-Pilot for Energy Installers

An LLM-powered sales co-pilot for installers of solar panels, heat pumps, battery storage and wallboxes. Five of us took it from business problem to working prototype and pitch in 24 hours at QHack.


An LLM-powered sales co-pilot for installers of solar panels, heat pumps, battery storage and wallboxes. Five of us took it from business problem to working prototype and pitch in 24 hours at QHack.

🔗 Live demo: qhack-cloover6-final.onrender.com · Product site: wattcoach.biz

The problem

Sales teams at energy installers juggle scattered information: who the customer is, what they can afford or finance, how much energy they use, and which products are actually in stock. Pulling all of that together before every customer conversation is slow. Advice ends up generic, and good leads go cold.

Our solution

A sales co-pilot that brings customer, financial and energy data together in one view for making decisions. An LLM layer helps the salesperson understand each customer and decide what to offer next, whether that's solar, a heat pump, battery storage or a wallbox.

What's in this repository

This repo holds the mobile CRM and onboarding module of the co-pilot (EnergyFlow Mobile CRM), a phone-first web app for installer teams:

🔊 Voice welcome: greets the user with a spoken message (Web Speech API)
👤 Sign in / create account: name and organisation, plus the products the team sells (Solar, Heat pump, Battery storage, Wallbox)
📦 Inventory management: availability and delivery timeline for each product, editable at any time
🗂️ Customer database: each customer gets a generated token ID, plus their address and the product they're interested in
📱 Mobile-first UI: built for installers on the go

ℹ️ This prototype stores data in the browser's localStorage, so there's no backend and no cloud sync. The full co-pilot with the LLM features is shown in the live demo.

Tech stack

HTML · CSS · JavaScript · Web Speech API · localStorage

Run it locally
bash
git clone https://github.com/SubhikshaArcotPraburam/qhack-cloover-sales-copilot.git
cd qhack-cloover-sales-copilot
python3 -m http.server 8000
# then open http://localhost:8000

Or simply open index.html in any browser. Voice playback may need a tap first on some mobile browsers.

Project structure
├── index.html   # App layout: welcome, auth, dashboard, inventory, customers
├── styles.css   # Mobile-first styling
└── script.js    # App logic: state, localStorage, voice, rendering
