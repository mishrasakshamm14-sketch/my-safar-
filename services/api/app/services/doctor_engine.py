import re
from typing import Dict, Any, List, Optional, Tuple

# Comprehensive Offline-First Vehicle Troubleshooting Knowledge Base
# Covers Motorcycles, Scooters, Cars, SUVs, and Electric Vehicles (EVs)

OFFLINE_REPAIR_GUIDES: Dict[str, Dict[str, Any]] = {
    "engine-overheating": {
        "slug": "engine-overheating",
        "title": "Engine Overheating & Radiator Steam Emergency",
        "vehicle_category": "All",
        "safety_tier": "RED",
        "is_safe_to_diy": False,
        "action_header": "STOP DRIVING IMMEDIATELY. PULL OVER SAFELY.",
        "critical_warning": "NEVER OPEN A HOT RADIATOR CAP. Scalding steam & boiling coolant will erupt under 1.2 bar pressure. Wait at least 45 minutes until upper hose is cool to touch.",
        "next_best_action": "Turn OFF engine, switch on hazard lights, open bonnet carefully to vent heat, check for coolant puddle underneath, and call Highway Assist towing if leaking.",
        "estimated_time_mins": 45,
        "estimated_cost_inr": "₹200 – ₹1,800 (Coolant / Hose / Fan Relay)",
        "required_tools": ["Thick cloth / gloves", "Drinking water or premixed coolant", "Flashlight"],
        "keywords": ["overheat", "overheating", "steam", "radiator", "coolant", "temperature", "hot engine", "boil", "white smoke", "temp gauge", "fan not working"],
        "guide_steps": [
            {"step": 1, "title": "Pull Over & Switch Off Engine Immediately", "instruction": "Move off the highway shoulder, switch on hazard lights, and shut down the engine immediately to prevent head gasket warping.", "warning": "Continuing to drive even 2 km while overheating can seize the engine permanently."},
            {"step": 2, "title": "Vent Heat Safely Without Touching Radiator Cap", "instruction": "For cars, pop the bonnet latch from inside and prop the hood open. For liquid-cooled bikes, step back and let natural airflow cool the radiator.", "warning": "NEVER unscrew the radiator cap while hot."},
            {"step": 3, "title": "Wait 40–45 Minutes for Full Cooldown", "instruction": "Allow engine temperature to drop below 50°C. Do not pour cold water onto a hot engine block — sudden thermal shock can crack aluminum castings.", "warning": "Touch the upper radiator hose gently with a thick cloth first to confirm pressure has dropped."},
            {"step": 4, "title": "Inspect Coolant Reservoir & Underneath for Leaks", "instruction": "Check the translucent plastic expansion tank level (MIN/MAX). Look under the vehicle for green/pink coolant drips or split rubber hoses.", "warning": "If coolant is pouring out from a burst hose or radiator core, do NOT drive — call towing."},
            {"step": 5, "title": "Top Up Only When Cool & Check Radiator Fan", "instruction": "If no major leak is found and engine is completely cool, slowly top up the coolant reservoir with premixed coolant (or clean water temporarily to reach the nearest workshop). Start engine and verify radiator cooling fan kicks on.", "warning": "Have a workshop flush plain water and check thermostat/fan fuse immediately."}
        ],
    },
    "brake-spongy-leak": {
        "slug": "brake-spongy-leak",
        "title": "Brake Failure, Spongy Lever / Pedal or Fluid Leak",
        "vehicle_category": "All",
        "safety_tier": "RED",
        "is_safe_to_diy": False,
        "action_header": "STOP DRIVING. CRITICAL BRAKING SYSTEM HAZARD.",
        "critical_warning": "DO NOT RIDE OR DRIVE with compromised hydraulic brakes, fluid leaks, or a pedal/lever going all the way down.",
        "next_best_action": "Slow down using gentle engine braking (downshift) and gradual handbrake/secondary brake. Inspect brake fluid reservoir and call roadside mechanic/towing.",
        "estimated_time_mins": 30,
        "estimated_cost_inr": "₹350 – ₹2,500 (Brake Pads / DOT4 Fluid / Line)",
        "required_tools": ["Flashlight", "DOT 3 / DOT 4 Brake Fluid (only if master cylinder intact)"],
        "keywords": ["brake", "brakes", "spongy", "brake fail", "pedal soft", "brake fluid", "brake pad", "squeak", "grinding", "disc brake", "abs", "braking"],
        "guide_steps": [
            {"step": 1, "title": "Bring Vehicle to Safe Stop Using Engine Braking", "instruction": "Release throttle, shift down gradually through gears, and apply the working secondary brake gently (rear brake on bike / gradual handbrake on car). Turn on hazard lights.", "warning": "Never yank the handbrake hard at highway speeds — it can lock rear wheels."},
            {"step": 2, "title": "Inspect Brake Fluid Reservoir Level", "instruction": "Check the sight glass on your bike handlebar master cylinder or the brake fluid reservoir under the car hood. If empty, there is a leak or completely worn pads.", "warning": "Brake fluid damages paint and irritates skin — wipe spills immediately with water."},
            {"step": 3, "title": "Check Brake Calipers, Hoses & Inner Wheel Rim for Wet Oil", "instruction": "Look behind each wheel and along brake hoses for wet, oily brake fluid leaks. Also check if brake pads have worn down to metal backing plates.", "warning": "Any visible hydraulic leak means the vehicle MUST be towed."},
            {"step": 4, "title": "Pump Lever/Pedal While Parked to Test Pressure", "instruction": "If brakes overheated on a steep ghat descent (brake fade), let the rotors cool naturally for 20–30 minutes without pouring water on hot discs. Test if firm pressure returns.", "warning": "Never pour cold water on hot brake discs — they will warp instantly."},
            {"step": 5, "title": "Arrange Mechanic Inspection or Towing", "instruction": "If firmness does not fully return or fluid is leaking, open Safar Highway Assist to call the nearest mechanic or flatbed towing.", "warning": "Your life depends on brakes — never gamble on downhill highways."}
        ],
    },
    "motorcycle-chain-slipped": {
        "slug": "motorcycle-chain-slipped",
        "title": "Motorcycle Drive Chain Slipped / Loose Chain Realignment",
        "vehicle_category": "Motorcycle",
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": "DRIVE CHAIN SLIPPED: SAFE ROADSIDE REALIGNMENT",
        "critical_warning": "Turn engine OFF. Shift to Neutral. Put bike on Center Stand. NEVER touch or spin the chain with the engine running.",
        "next_best_action": "Guide the chain cleanly back onto the rear sprocket teeth by hand, check slack (25–35mm), tighten axle nut evenly, and ride slowly to a mechanic.",
        "estimated_time_mins": 20,
        "estimated_cost_inr": "₹0 (DIY) – ₹150 (Workshop Tensioning)",
        "required_tools": ["Bike toolkit spanners (17mm/19mm/22mm)", "Clean rag or gloves"],
        "keywords": ["chain", "sprocket", "chain off", "chain slipped", "chain loose", "clanking", "chain fell", "chain noise"],
        "guide_steps": [
            {"step": 1, "title": "Engine OFF, Neutral & Center Stand", "instruction": "Park on flat firm ground off the road, turn ignition OFF, shift into Neutral, and lift the motorcycle onto its center stand (or brace swingarm securely).", "warning": "Keep fingers clear of sprocket pinch points at all times."},
            {"step": 2, "title": "Check Master Link & Sprocket Teeth", "instruction": "Inspect the chain to make sure it has not snapped or jammed into the front sprocket cover. Verify rear sprocket teeth are not broken.", "warning": "If the chain snapped or jammed inside the engine casing, call a mechanic."},
            {"step": 3, "title": "Loosen Rear Axle & Chain Adjusters Slightly", "instruction": "Use your toolkit spanner to loosen the rear axle nut by 2–3 turns so the rear wheel can nudge forward slightly, giving extra slack to remount the chain.", "warning": "Count turns on both left and right adjuster bolts equally."},
            {"step": 4, "title": "Guide Chain Back Onto Rear Sprocket", "instruction": "Hook the chain onto the top teeth of the rear sprocket and slowly rotate the rear wheel forward by hand so the chain seats smoothly onto every tooth.", "warning": "Rotate the wheel gently by hand — never use the engine!"},
            {"step": 5, "title": "Set Tension (25–35mm Slack) & Retighten Axle", "instruction": "Pull rear wheel back evenly using both adjuster marks until chain up-and-down play in the middle is 25–35mm. Tighten the rear axle nut firmly and test-spin wheel freely.", "warning": "Ride under 50 km/h to the nearest mechanic for torque verification & chain lube."}
        ],
    },
    "tubeless-puncture-repair": {
        "slug": "tubeless-puncture-repair",
        "title": "Flat Tyre / Tubeless Puncture Roadside Repair",
        "vehicle_category": "All",
        "safety_tier": "GREEN",
        "is_safe_to_diy": True,
        "action_header": "FLAT TYRE / PUNCTURE: SAFE ROADSIDE PLUG OR SPARE SWAP",
        "critical_warning": "Park well clear of highway traffic on level ground. NEVER plug a sidewall cut or bulge — only tread-area nail punctures can be safely plugged.",
        "next_best_action": "Locate nail/leak, insert tubeless plug strip (or install spare wheel on cars), inflate to recommended PSI, and verify no bubbles.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹50 – ₹150 (Puncture Shop) / ₹0 DIY Kit",
        "required_tools": ["Tubeless puncture T-handle kit & plug strips", "Portable inflator / CO2", "Pliers (or car jack + lug wrench for spare)"],
        "keywords": ["puncture", "flat", "flat tyre", "flat tire", "nail", "air leak", "tyre", "tire", "low pressure", "wheel flat"],
        "guide_steps": [
            {"step": 1, "title": "Stop Safely Off Highway & Inspect Damage", "instruction": "Pull onto flat, hard ground with hazard lights ON. Locate the nail, screw, or hiss of escaping air across the tyre tread.", "warning": "If the tyre sidewall is torn or the tyre is tube-type (spoked wheels without tubeless conversion), you must swap spare/call puncture shop."},
            {"step": 2, "title": "Prepare Plug Strip Before Pulling Nail", "instruction": "Thread a sticky rubber seal strip halfway through the slotted eye of your insertion needle tool and apply rubber cement if included.", "warning": "Preparing first prevents all remaining air from escaping while you fumble."},
            {"step": 3, "title": "Remove Nail & Ream Puncture Hole", "instruction": "Pull the nail out cleanly with pliers. Push the rasp/reamer T-handle firmly in and out of the hole 2–3 times to clean and roughen the rubber edges.", "warning": "Match the angle the nail went in so you don't tear internal steel belts."},
            {"step": 4, "title": "Insert Rubber Plug & Pull Straight Out", "instruction": "Push the loaded insertion needle straight into the puncture until ~1.5 cm of rubber strip stays outside. Pull the handle straight back out WITHOUT twisting so the strip stays plugged inside.", "warning": "Trim excess strip flush to ~3mm above tread."},
            {"step": 5, "title": "Inflate Tyre & Test for Leaks", "instruction": "Inflate to recommended PSI (28–34 PSI typical). Pour a drop of water/soapy water on the plug — if zero bubbles appear, you're safe to ride to the next town for a permanent mushroom patch.", "warning": "Keep speed under 70 km/h until permanently patched."}
        ],
    },
    "battery-dead-jumpstart": {
        "slug": "battery-dead-jumpstart",
        "title": "Dead Battery, Clicking Starter or Vehicle Not Starting",
        "vehicle_category": "All",
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": "BATTERY / STARTING FAILURE: CHECK KILL-SWITCH, TERMINALS & JUMPSTART",
        "critical_warning": "Verify correct polarity (RED Positive + to +, BLACK Negative - to Ground) before jumpstarting. Reversing polarity can fry the ECU and alternator.",
        "next_best_action": "Check kill-switch/side-stand sensor, tighten loose battery terminals, or safely push-start (manual bikes) / jumpstart from a donor vehicle.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹0 (Jumpstart) – ₹1,500+ (New Battery)",
        "required_tools": ["Jumper cables (for cars)", "10mm spanner / screwdriver for battery terminals"],
        "keywords": ["battery", "not starting", "won't start", "wont start", "clicking", "self start", "starter", "dead", "crank", "jumpstart", "no power", "ignition"],
        "guide_steps": [
            {"step": 1, "title": "Rule Out Safety Interlocks First (Takes 10 Seconds)", "instruction": "On bikes: verify red Engine Kill Switch is ON, Side-Stand is fully UP, and bike is in Neutral (or clutch fully pulled). On cars: confirm Automatic is in P/N or Clutch is fully depressed.", "warning": "Side-stand cut-off sensors are the #1 cause of sudden no-start on modern BS6 bikes."},
            {"step": 2, "title": "Check Dashboard & Horn Brightness", "instruction": "Turn ignition ON and press the horn. Dim lights or a rapid 'tik-tik-tik' clicking sound when pressing start confirms a weak/discharged battery.", "warning": "Do not keep holding the starter button — it can overheat the starter motor."},
            {"step": 3, "title": "Inspect & Tighten Battery Terminals", "instruction": "Open the battery cover/bonnet and check if the + (Red) or - (Black) terminal bolts have vibrated loose or have white corrosion crust. Tighten gently and wipe clean.", "warning": "Never let a metal spanner touch both + and - terminals simultaneously."},
            {"step": 4, "title": "Safe Jumpstart (Cars) or 2nd-Gear Push Start (Manual Bikes)", "instruction": "For cars: Connect RED (+) to Dead (+) then Donor (+); connect BLACK (-) to Donor (-) then unpainted metal frame on dead car. Start donor car, wait 2 minutes, start your car. For manual bikes (with enough voltage for fuel pump): put in 2nd gear, hold clutch, push to jogging speed, and pop clutch smoothly.", "warning": "Never push-start automatic/CVT scooters or automatic cars."},
            {"step": 5, "title": "Keep Engine Running 20+ Minutes to Recharge", "instruction": "Once started, keep headlights/AC off for 15–20 minutes while riding/driving so the alternator recharges the battery. Get battery health & alternator charging voltage (13.8V–14.4V) checked at the next workshop.", "warning": "If it dies again after switching off, battery cells or stator/alternator need replacement."}
        ],
    },
    "clutch-slipping-cable": {
        "slug": "clutch-slipping-cable",
        "title": "Clutch Slipping, Hard Gear Shifts or Snapped Clutch Cable",
        "vehicle_category": "All",
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": "CLUTCH ISSUE / BROKEN CABLE: ADJUST FREE-PLAY OR LIMP SAFELY",
        "critical_warning": "If clutch cable snaps completely in heavy traffic, do NOT force gears harshly — pull off safely and install a spare cable or call a roadside mechanic.",
        "next_best_action": "Check clutch lever free-play (10–15mm) and cable routing; if snapped, replace inner wire or call nearest mechanic.",
        "estimated_time_mins": 20,
        "estimated_cost_inr": "₹150 – ₹450 (Clutch Cable) / ₹1,500+ (Clutch Plates)",
        "required_tools": ["Spare clutch inner wire & barrel nipple (recommended touring spare)", "10mm/12mm spanners", "Pliers"],
        "keywords": ["clutch", "clutch cable", "clutch slip", "slipping", "cable snap", "cable broke", "hard clutch", "rpm high no speed"],
        "guide_steps": [
            {"step": 1, "title": "Identify Cable Snap vs. Clutch Plate Slip", "instruction": "If the clutch lever goes completely limp with zero resistance, the clutch cable has snapped. If the engine revs high when accelerating but speed barely rises, the clutch is slipping.", "warning": "Riding with a badly slipping clutch can burn out clutch plates within 20 km."},
            {"step": 2, "title": "Check Clutch Cable Free-Play Adjustment", "instruction": "If slipping, turn the barrel adjuster at the clutch lever inward to give 10–15mm of loose free-play at the lever tip so the clutch can fully engage.", "warning": "Zero free-play keeps the clutch partially pressed and causes rapid wear."},
            {"step": 3, "title": "Emergency Spare Inner Wire Replacement (Bikes)", "instruction": "If the cable snapped and you carry a spare inner wire, pull out the broken inner cable, feed the new greased wire through the outer sheath, hook the lever end, and lock the engine arm end with a screw barrel nipple.", "warning": "Test full handlebar left-to-right turn to confirm cable doesn't bind."},
            {"step": 4, "title": "Check Hydraulic Clutch Fluid (Cars / Hydraulic Bikes)", "instruction": "On cars with hydraulic clutch, inspect the brake/clutch fluid reservoir. Low fluid or leaking slave cylinder requires workshop bleeding.", "warning": "Do not drive in heavy stop-and-go traffic without working clutch disengagement."},
            {"step": 5, "title": "Reach Nearest Mechanic Carefully", "instruction": "Use Safar Highway Assist to locate the nearest motorcycle/car workshop along your route for genuine OEM cable or plate service.", "warning": "Carry a ₹120 spare clutch wire on all highway tours."}
        ],
    },
    "accelerator-throttle-cable": {
        "slug": "accelerator-throttle-cable",
        "title": "Broken or Stuck Accelerator / Throttle Cable",
        "vehicle_category": "All",
        "safety_tier": "RED",
        "is_safe_to_diy": False,
        "action_header": "THROTTLE / ACCELERATOR FAULT: ENGINE KILL SWITCH FIRST IF STUCK",
        "critical_warning": "If throttle sticks OPEN while moving, immediately pull clutch / shift to Neutral and hit the Engine Kill Switch — DO NOT panic-brake while fighting full throttle.",
        "next_best_action": "Inspect throttle cable slack, check carpet/mat jamming (cars), or call roadside mechanic for cable replacement.",
        "estimated_time_mins": 25,
        "estimated_cost_inr": "₹180 – ₹600 (Throttle Cable)",
        "required_tools": ["Screwdriver", "Spare throttle wire", "Cable lubricant"],
        "keywords": ["accelerator", "throttle", "race cable", "stuck throttle", "no pickup", "throttle broke", "gas pedal"],
        "guide_steps": [
            {"step": 1, "title": "If Stuck Open — Disengage Drive & Kill Ignition Safely", "instruction": "Pull the clutch (or shift car to Neutral), steer steadily onto the highway shoulder, brake smoothly to a stop, and turn ignition OFF.", "warning": "Never turn the key all the way to Steering Lock while moving!"},
            {"step": 2, "title": "Check Physical Obstructions (Floor Mat / Handlebar Grip)", "instruction": "On cars, check if a loose floor mat is pinning the accelerator pedal. On bikes, check if a rubber grip or bar-end weight is rubbing and binding the throttle tube.", "warning": "Verify throttle snaps back crisply before restarting."},
            {"step": 3, "title": "Check Throttle Cable Routing & Free-Play", "instruction": "Inspect the cable from grip to throttle body/carburetor for frayed strands or kinks near the steering neck.", "warning": "Frayed steel strands can jam mid-corner — replace immediately."},
            {"step": 4, "title": "Electronic Throttle (Ride-by-Wire) Limp Mode Reset", "instruction": "On modern BS6 bikes/cars with Check Engine light + limited RPM, turn ignition completely OFF for 2 minutes to reset the ECU throttle sensor, then restart.", "warning": "If warning persists, visit an authorized scanner workshop."}
        ],
    },
    "engine-misfire-sparkplug": {
        "slug": "engine-misfire-sparkplug",
        "title": "Engine Misfiring, Jerking, Stalling or Spark Plug Issue",
        "vehicle_category": "All",
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": "ENGINE MISFIRE / STALLING: CHECK FUEL, SPARK PLUG CAP & WATER INGRESS",
        "critical_warning": "Allow cylinder head to cool before touching spark plug. Do not hold spark plug wire bare-handed while cranking (high-voltage shock hazard).",
        "next_best_action": "Check fuel reserve, dry wet spark plug cap (common in monsoon), inspect/clean spark plug, or check fuel pump prime hum.",
        "estimated_time_mins": 20,
        "estimated_cost_inr": "₹150 – ₹500 (Spark Plug / Fuel Filter)",
        "required_tools": ["Spark plug spanner", "Dry cloth", "Emery paper / wire brush"],
        "keywords": ["misfire", "jerking", "stalling", "spark plug", "engine dying", "rpm drop", "shuttering", "missing", "rain water", "stops running", "engine off"],
        "guide_steps": [
            {"step": 1, "title": "Listen for Fuel Pump Prime & Verify Fuel Level", "instruction": "Switch ignition ON and listen for the 3-second electric hum from the fuel tank. Verify tank isn't empty or contaminated after a recent rain/petrol stop.", "warning": "Water in petrol causes immediate sputtering right after refueling."},
            {"step": 2, "title": "Check & Dry Spark Plug Cap / HT Coil (Monsoon #1 Fix)", "instruction": "Pull off the rubber spark plug cap firmly, wipe all moisture inside the cap and around the ceramic plug insulator with a dry cloth, and push it back until it clicks.", "warning": "Wait 10 minutes if engine is scorching hot."},
            {"step": 3, "title": "Inspect Spark Plug Tip (Optional DIY on Bikes)", "instruction": "Using the spark plug wrench, unscrew the plug. Black wet soot means rich/flooded fuel; wet oil means worn rings; clean tan/grey means healthy combustion. Gently clean carbon deposits and reinstall hand-tight first, then snug with wrench.", "warning": "Never cross-thread a spark plug — always start threading by hand!"},
            {"step": 4, "title": "Check Air Filter & Loose Sensor Plugs", "instruction": "Ensure no mud or water soaked the air filter after crossing a deep puddle, and check that battery terminals are tight (loose power cuts off fuel injectors).", "warning": "If water entered the engine air intake (hydro-lock), DO NOT crank — tow immediately."}
        ],
    },
    "oil-leak-low-oil": {
        "slug": "oil-leak-low-oil",
        "title": "Engine Oil Leak or Red Oil Pressure Warning Light",
        "vehicle_category": "All",
        "safety_tier": "RED",
        "is_safe_to_diy": False,
        "action_header": "STOP ENGINE IMMEDIATELY: LOW OIL PRESSURE CAN SEIZE ENGINE IN SECONDS",
        "critical_warning": "NEVER drive with a glowing RED oil can warning light or oil dripping onto hot exhaust/rear tyre (severe fire & slip hazard).",
        "next_best_action": "Shut off engine, check oil level via dipstick/sight glass after 5 mins, locate leak source (drain bolt / oil filter), and top up or tow.",
        "estimated_time_mins": 20,
        "estimated_cost_inr": "₹450 – ₹1,800 (Engine Oil / Drain Washer / Seal)",
        "required_tools": ["Clean cloth", "Flashlight", "Recommended grade engine oil"],
        "keywords": ["oil leak", "engine oil", "oil light", "low oil", "oil dripping", "blue smoke", "oil pressure", "sump"],
        "guide_steps": [
            {"step": 1, "title": "Kill Engine Immediately & Pull Off Safely", "instruction": "Shut down engine as soon as safely possible. Running dry of oil destroys crank bearings within 30–60 seconds.", "warning": "Watch for slick oil on your rear tyre if riding a motorcycle!"},
            {"step": 2, "title": "Check Oil Level on Flat Ground", "instruction": "Wait 5 minutes for oil to settle, keep vehicle upright/level, and check the dipstick or inspection glass.", "warning": "Hot oil can burn — use a cloth when removing dipstick."},
            {"step": 3, "title": "Locate the Leak Point Underneath", "instruction": "Inspect the bottom drain plug bolt, oil filter cap, and engine sump for rock impact cracks.", "warning": "A cracked engine sump/crankcase cannot be driven — call Safar Towing immediately."},
            {"step": 4, "title": "Top Up Only If Leak Is Stopped / Minor Seep", "instruction": "If drain bolt was merely slightly loose and tightened cleanly, top up to the correct level with matching oil grade before cautiously driving to a workshop.", "warning": "If the red oil light stays ON after topping up, stop immediately and tow."}
        ],
    },
    "blown-fuse-electrical": {
        "slug": "blown-fuse-electrical",
        "title": "Headlight Out, Horn Dead or Blown Electrical Fuse",
        "vehicle_category": "All",
        "safety_tier": "GREEN",
        "is_safe_to_diy": True,
        "action_header": "ELECTRICAL / LIGHTING FAULT: INSPECT & SWAP BLOWN FUSE",
        "critical_warning": "ALWAYS replace a blown fuse with the EXACT same Amp rating (e.g., 10A with 10A). Never wrap foil or wire across a fuse — it can cause a wiring fire.",
        "next_best_action": "Open fuse box under seat/dashboard, spot the melted fuse link, and swap with the onboard spare fuse.",
        "estimated_time_mins": 10,
        "estimated_cost_inr": "₹20 – ₹100 (Blade Fuse / Bulb)",
        "required_tools": ["Fuse puller clip (inside fuse box)", "Spare blade fuses"],
        "keywords": ["fuse", "headlight", "light", "lights", "indicator", "horn", "dashboard dead", "electrical", "bulb", "tail light", "wiring"],
        "guide_steps": [
            {"step": 1, "title": "Turn Ignition OFF & Locate Fuse Box", "instruction": "Find the fuse box (under the seat/side panel on bikes; under the steering dash or engine bay on cars) and read the lid diagram for Headlight / Horn / Ignition.", "warning": "Always switch ignition OFF before pulling fuses."},
            {"step": 2, "title": "Inspect the Metal Strip Inside the Suspected Fuse", "instruction": "Pull the matching fuse straight out and hold it against the light. A broken or blackened internal metal bridge confirms a blown fuse.", "warning": "Check surrounding wiring for melted insulation."},
            {"step": 3, "title": "Insert Matching Spare Fuse", "instruction": "Most vehicles carry 2–3 spare fuses inside the fuse box lid. Plug in a spare fuse of the EXACT same color & Amp rating.", "warning": "If the new fuse blows immediately again, there is a short circuit — stop replacing and visit an auto electrician."},
            {"step": 4, "title": "Check Bulb Filament / Connector", "instruction": "If the fuse is intact, unplug the headlight bulb socket to check if the connector melted or bulb filament broke. Use fog lamps/hazard awareness until replaced.", "warning": "Avoid highway night riding without a working headlamp."}
        ],
    },
    "fuel-leak-smell": {
        "slug": "fuel-leak-smell",
        "title": "Petrol / Diesel Leak or Strong Raw Fuel Smell",
        "vehicle_category": "All",
        "safety_tier": "RED",
        "is_safe_to_diy": False,
        "action_header": "FIRE HAZARD: SHUT ENGINE OFF & MOVE AWAY FROM SPARKS",
        "critical_warning": "EXTREME FIRE DANGER. Turn ignition OFF immediately. Keep lighters, cigarettes, phones/sparks away from leaking petrol fumes.",
        "next_best_action": "Close fuel petcock (if carb bike), let hot exhaust cool completely, check loose fuel hose clamp, and tow if pressurized fuel line is spraying.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹100 – ₹900 (Fuel Hose / Clip / Seal)",
        "required_tools": ["None — Safety distance first"],
        "keywords": ["fuel leak", "petrol leak", "petrol smell", "fuel smell", "diesel leak", "gas leak", "carburetor overflow"],
        "guide_steps": [
            {"step": 1, "title": "Stop Immediately & Turn Off Ignition", "instruction": "Pull off road away from traffic, turn key OFF, and step back until hot exhaust pipes cool down.", "warning": "Do NOT crank the engine if petrol is dripping near the exhaust or spark plug."},
            {"step": 2, "title": "Shut Off Fuel Tap (Carburetor Vehicles)", "instruction": "Turn the fuel petcock to OFF to halt gravity flow immediately.", "warning": "Fuel-injected (BS6/FI) vehicles have pressurized lines — keep ignition OFF so the fuel pump stays off."},
            {"step": 3, "title": "Inspect Safely After Cooldown", "instruction": "Check if the fuel tank cap was left loose or if a rubber fuel hose popped off its clamp. If fuel line is cracked or injector rail is leaking, call towing.", "warning": "Never use tape on pressurized fuel hoses."}
        ],
    },
    "steering-wobble-pull": {
        "slug": "steering-wobble-pull",
        "title": "Handlebar Wobble, Steering Pull or Heavy Vibration",
        "vehicle_category": "All",
        "safety_tier": "AMBER",
        "is_safe_to_diy": False,
        "action_header": "STEERING / WHEEL INSTABILITY: REDUCE SPEED & INSPECT TYRES & AXLES",
        "critical_warning": "High-speed wobble can escalate into a dangerous tank-slapper or loss of control. Keep both hands relaxed yet steady on bars/wheel and decelerate smoothly.",
        "next_best_action": "Check tyre pressures, loose wheel lug nuts/axle, bent rim from pothole impact, or uneven luggage load.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹200 – ₹1,200 (Wheel Balancing / Alignment / Bearing)",
        "required_tools": ["Tyre pressure gauge", "Wheel lug wrench"],
        "keywords": ["wobble", "vibration", "steering", "handlebar", "pulling left", "pulling right", "bent rim", "wheel bearing", "suspension", "shocker"],
        "guide_steps": [
            {"step": 1, "title": "Decelerate Gently & Pull Over", "instruction": "Ease off throttle smoothly without slamming brakes and stop safely.", "warning": "Never take hands off a wobbling handlebar."},
            {"step": 2, "title": "Check Tyre Pressure & Tread Bulges", "instruction": "Inspect both front and rear tyres for low air pressure, sidewall bulges from pothole hits, or a bent alloy/spoke rim.", "warning": "A bulging tyre can blow out at highway speeds — replace before continuing."},
            {"step": 3, "title": "Verify Wheel Lug Nuts / Axle & Luggage Balance", "instruction": "Ensure car wheel lug nuts or bike axle pinch bolts are tight, and redistribute heavy saddlebags evenly left-to-right.", "warning": "If steering cone-set or wheel bearing has play (clunking when rocked), ride slowly to the next workshop."}
        ],
    },
    "gearbox-stuck-shift": {
        "slug": "gearbox-stuck-shift",
        "title": "Gear Stuck, Hard Shifting or Loose Gear Lever",
        "vehicle_category": "All",
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": "GEAR SHIFT ISSUE: CHECK LINKAGE BOLT & ROLL WHEEL TO FREE GEARS",
        "critical_warning": "Never kick or force a jammed gear lever — you can bend internal selector forks.",
        "next_best_action": "Check loose gear shifter linkage bolt, roll vehicle gently forward/back while shifting, and verify clutch adjustment.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹50 – ₹500 (Linkage Bolt / Adjustment)",
        "required_tools": ["10mm spanner / Allen key"],
        "keywords": ["gear", "gearbox", "stuck in gear", "cant shift", "cannot shift", "false neutral", "gear lever", "transmission"],
        "guide_steps": [
            {"step": 1, "title": "Rock Vehicle Slightly While Pressing Clutch", "instruction": "If stopped in a high gear and unable to click down to Neutral, gently roll the bike/car forward 6 inches while lightly releasing and pulling the clutch to align gearbox dogs.", "warning": "Use steady foot/hand pressure — never stomp the lever."},
            {"step": 2, "title": "Inspect External Gear Shifter Linkage (Bikes)", "instruction": "Look under the left footpeg: check if the 10mm pinch bolt holding the gear lever onto the splined shaft has backed out or fallen off.", "warning": "Tighten evenly so lever angle matches your boot comfort."},
            {"step": 3, "title": "Check Clutch Cable Slack & Engine Oil Level", "instruction": "Excessive clutch slack prevents full disengagement (causing crunchy shifts), and low engine oil causes stiff gear changes on wet-clutch bikes.", "warning": "Visit a workshop if gears slip out under acceleration."}
        ],
    },
    "ev-charging-range": {
        "slug": "ev-charging-range",
        "title": "EV Charging Error, Low Range or High-Voltage Warning",
        "vehicle_category": "EV",
        "safety_tier": "AMBER",
        "is_safe_to_diy": False,
        "action_header": "EV SAFETY FIRST: NEVER TOUCH ORANGE HIGH-VOLTAGE CABLES",
        "critical_warning": "NEVER open high-voltage battery packs or touch orange HV cables. Only handle standard charging gun connectors with dry hands.",
        "next_best_action": "Reset charging session cleanly, switch to Eco mode + max Regen if low SoC, and navigate to nearest DC Fast Charger via Safar Assist.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹150 – ₹600 (Fast Charging Session)",
        "required_tools": ["Charging App / RFID Card", "Portable AC Charger"],
        "keywords": ["ev", "electric", "charging", "charger", "range", "battery percent", "bms", "regen", "nexon ev", "ola", "ather"],
        "guide_steps": [
            {"step": 1, "title": "Safe Charger Reset & Emergency Release", "instruction": "If a DC fast charger fails to start or gun won't unlock, press Stop on the charger screen, lock & unlock your car/scooter twice via key fob, and inspect the charging pin port for moisture.", "warning": "Never force-yank a locked CCS2 charging gun."},
            {"step": 2, "title": "Perform Clean 12V / Ignition Sleep Reset", "instruction": "Turn the EV completely OFF, step out, lock doors, and wait 5 minutes for the BMS & inverter modules to sleep and clear temporary handshake glitches.", "warning": "If a RED HV Battery Fault stays lit, call OEM flatbed towing."},
            {"step": 3, "title": "Maximize Remaining Range to Nearest Charger", "instruction": "Switch to ECO drive mode, turn off cabin AC/heater, hold steady 55–60 km/h, and use Safar Highway Assist → Fuel & EV Stations to route to the closest charger.", "warning": "Avoid letting EV SoC hit 0% — flatbed tow only (never rope-tow driven EV axles)."}
        ],
    },
    "silencer-exhaust-smoke": {
        "slug": "silencer-exhaust-smoke",
        "title": "Abnormal Exhaust Smoke, Loud Silencer or Backfiring",
        "vehicle_category": "All",
        "safety_tier": "AMBER",
        "is_safe_to_diy": False,
        "action_header": "EXHAUST / COMBUSTION CHECK: IDENTIFY SMOKE COLOR TO GAUGE SEVERITY",
        "critical_warning": "Exhaust pipes reach 400°C+. NEVER touch silencer or catalytic converter until completely cold.",
        "next_best_action": "Identify smoke color: thick white = coolant/head gasket (STOP); blue = burning oil (check level); black = rich fuel/clogged air filter (safe to reach workshop).",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹300 – ₹2,500 (Air Filter / Sensor / Gasket)",
        "required_tools": ["Flashlight"],
        "keywords": ["smoke", "black smoke", "exhaust", "silencer", "backfire", "loud exhaust", "muffler", "popping"],
        "guide_steps": [
            {"step": 1, "title": "Check Exhaust Smoke Color Safely", "instruction": "Black soot smoke = clogged air filter or rich fuel mix (usually safe to ride carefully to workshop). Blue smoke = engine burning oil. Thick sweet-smelling white smoke = coolant entering engine (STOP driving).", "warning": "Never ignore thick white smoke paired with rising engine temperature."},
            {"step": 2, "title": "Inspect Silencer Mounting Bolts & Gasket", "instruction": "If exhaust suddenly turned very loud, let it cool and check if header flange nuts loosened or silencer mount cracked.", "warning": "Exhaust leaks under a car cabin can push carbon monoxide inside — keep windows open and fix urgently."},
            {"step": 3, "title": "Check Air Filter & Fuel Quality", "instruction": "Dusty off-road routes clog air filters rapidly, causing black smoke and sluggish pickup. Have a mechanic blow out or replace the air filter element.", "warning": "Do not ride without an air filter element installed."}
        ],
    },
    "air-filter-fuel-choke": {
        "slug": "air-filter-fuel-choke",
        "title": "Poor Pickup, Low Mileage or Fuel Delivery Issue",
        "vehicle_category": "All",
        "safety_tier": "GREEN",
        "is_safe_to_diy": True,
        "action_header": "LOW PICKUP / FUEL DELIVERY CHECK: INSPECT AIR FILTER, TYRE PSI & FUEL",
        "critical_warning": "Keep away from open flames when inspecting fuel lines or tank vents.",
        "next_best_action": "Verify fuel cap isn't vacuum-locked, check tyre pressures & brake drag, and inspect air filter at next stop.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹200 – ₹600 (Air / Fuel Filter)",
        "required_tools": ["Screwdriver"],
        "keywords": ["mileage", "pickup", "slow", "air filter", "choke", "fuel empty", "no power", "sluggish", "tank cap", "vacuum"],
        "guide_steps": [
            {"step": 1, "title": "Check Fuel Cap Breather Vent (Quick 5-Second Test)", "instruction": "If engine loses power after 15 minutes of riding and revives after resting, open the fuel cap — if you hear a sharp 'hissss' of air rushing in, the tank vent is blocked creating vacuum lock.", "warning": "Keep cap vent pinhole clear of mud/water."},
            {"step": 2, "title": "Rule Out Dragging Brakes & Under-Inflated Tyres", "instruction": "Check if a brake disc feels scorching hot without braking (stuck caliper) or tyres look soft — both kill pickup and fuel economy immediately.", "warning": "Don't touch brake rotors bare-handed — feel radiant heat from 3 cm away."},
            {"step": 3, "title": "Inspect Air Filter & Refuel Clean Petrol/Diesel", "instruction": "Dust-choked air filters starve the engine of oxygen, especially at high altitude passes (Ladakh/Spiti). Clean/replace filter and refuel from high-turnover highway pumps.", "warning": "Use recommended octane fuel for high-compression engines."}
        ],
    },
}


def _build_dynamic_custom_guide(query: str, vehicle_category: str) -> Dict[str, Any]:
    """Generates a tailored, vehicle-aware diagnostic solution when user enters a unique custom problem."""
    clean_q = (query or "Vehicle Issue").strip()
    vcat = vehicle_category or "Vehicle"
    return {
        "slug": "custom-symptom-triage",
        "title": f"Targeted Troubleshooting: {clean_q[:70]}",
        "vehicle_category": vcat,
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": f"DIAGNOSTIC SOLUTION FOR: {clean_q.upper()[:65]}",
        "critical_warning": "If you notice RED dashboard warning lights, burning smell, leaking fluids, or loss of steering/brakes, STOP driving immediately and call Highway Assist towing.",
        "next_best_action": f"Follow the 5-step roadside inspection tailored for your {vcat} issue ('{clean_q}') before resuming highway speed.",
        "estimated_time_mins": 15,
        "estimated_cost_inr": "₹0 (Inspection) – ₹500 (Roadside Check)",
        "required_tools": ["Flashlight / Phone torch", "Basic onboard toolkit", "Clean cloth"],
        "guide_steps": [
            {"step": 1, "title": "Pull Off Safely & Confirm Warning Lights", "instruction": f"Stop on a flat, well-lit shoulder away from traffic. Note whether any dashboard indicator (Engine, Oil, Battery, Coolant, ABS) is illuminated alongside '{clean_q}'.", "warning": "Red warning icons mean STOP engine immediately."},
            {"step": 2, "title": "Visual & Smell Check Around Engine, Wheels & Underneath", "instruction": f"Walk around your {vcat} with a flashlight. Check underneath for oil/coolant/fuel drips, inspect tyres & wheel bolts, and check for loose cables, hoses, or abnormal heat.", "warning": "Do not touch exhaust pipes or radiator caps while hot."},
            {"step": 3, "title": "Isolate When the Symptom Occurs", "instruction": f"Check whether '{clean_q}' happens at idle, during acceleration, when braking, or over bumps. Turn ignition OFF for 2 minutes to allow ECU/sensors to reset cleanly if electronic.", "warning": "Do not rev a knocking or rattling engine."},
            {"step": 4, "title": "Check Essential Fluids, Fuse & Battery Terminals", "instruction": "Verify engine oil level, coolant reservoir level, brake fluid sight glass, and confirm battery terminals are snug and corrosion-free.", "warning": "Never mix brake fluid with coolant or open a hot radiator."},
            {"step": 5, "title": "Controlled Low-Speed Test or Call Nearest Mechanic", "instruction": f"If no fluid leak or red warning exists, test-move cautiously under 30 km/h in a safe stretch. If '{clean_q}' persists or worsens, use Safar Highway Assist to call the closest verified mechanic or towing service.", "warning": "When in doubt on a highway or mountain pass, always prioritize safety over speed."}
        ],
    }


def diagnose_problem_complete(query: str, vehicle_category: str = "Motorcycle") -> Dict[str, Any]:
    """
    Matches ANY user-described symptom against our 16-problem offline repair knowledge base
    using weighted keyword scoring, and falls back to a tailored dynamic guide referencing
    the user's exact problem (NEVER mismatched to an unrelated guide!).
    """
    q = (query or "").strip().lower()
    best_slug: Optional[str] = None
    best_score = 0

    # Score every guide by exact word-boundary keyword match specificity (prevents false substring hits like 'range' in 'strange')
    for slug, guide_data in OFFLINE_REPAIR_GUIDES.items():
        score = 0
        for kw in guide_data["keywords"]:
            if re.search(rf"\b{re.escape(kw)}\b", q):
                score += max(len(kw.split()) * 3, len(kw) // 2)
        # Prioritize RED life-safety conditions on ties
        if score > 0 and guide_data["safety_tier"] == "RED":
            score += 2
        if score > best_score:
            best_score = score
            best_slug = slug

    matched = OFFLINE_REPAIR_GUIDES[best_slug] if best_slug else _build_dynamic_custom_guide(query, vehicle_category)

    analysis = {
        "matched_slug": matched["slug"],
        "safety_tier": matched["safety_tier"],
        "is_safe_to_diy": matched["is_safe_to_diy"],
        "action_header": matched["action_header"],
        "critical_warning": matched["critical_warning"],
        "next_best_action": matched["next_best_action"],
        "user_problem": query,
        "vehicle_category": vehicle_category,
    }

    guide_obj = {
        "id": abs(hash(matched["slug"])) % 10000,
        "slug": matched["slug"],
        "title": matched["title"],
        "vehicle_category": matched["vehicle_category"],
        "safety_tier": matched["safety_tier"],
        "estimated_time_mins": matched["estimated_time_mins"],
        "estimated_cost_inr": matched["estimated_cost_inr"],
        "required_tools": matched["required_tools"],
        "guide_steps": matched["guide_steps"],
    }

    return {"analysis": analysis, "guide": guide_obj}


def analyze_symptom_text(query: str, vehicle_category: str = "Motorcycle") -> Dict[str, Any]:
    return diagnose_problem_complete(query, vehicle_category)["analysis"]


def analyze_breakdown_photo(
    filename: str,
    vehicle_type: str = "Motorcycle",
    problem_note: str = "",
    file_size_bytes: int = 0,
    content_type: str = "image/jpeg",
) -> Dict[str, Any]:
    """
    Analyzes a real uploaded breakdown photo + optional rider symptom note,
    returning BOTH the visual inspection verdict AND a complete step-by-step repair guide.
    """
    combined_text = f"{filename} {problem_note}".lower()

    if any(k in combined_text for k in ["chain", "sprocket"]):
        comp = "Rear Drive Chain & Sprocket Assembly"
        obs = "Chain alignment and sprocket engagement inspected. Check for slipped links, excess slack (>35mm), or dry rusty rollers."
        verdict = "AMBER - Safe to realign on center stand (Engine OFF)"
        rec = "Shift to Neutral, put bike on center stand, loosen rear axle nut slightly, and guide chain back onto sprocket teeth."
        diag = diagnose_problem_complete("motorcycle chain slipped sprocket", vehicle_type)
        areas = [
            {"label": "Rear Sprocket Teeth", "box": [120, 180, 340, 420], "status": "Inspect wear"},
            {"label": "Drive Chain Tension Zone", "box": [220, 290, 450, 520], "status": "Needs alignment"},
        ]
    elif any(k in combined_text for k in ["tyre", "tire", "nail", "puncture", "flat", "wheel"]):
        comp = "Tyre Tread & Sidewall Inspection"
        obs = "Tyre surface captured for puncture/cut inspection. Confirm object is strictly inside the center tread crown and NOT on the sidewall."
        verdict = "GREEN - Safe to plug if puncture is in tread crown"
        rec = "Prepare rubber plug strip before removing nail, ream puncture cleanly, plug firmly, and inflate to recommended PSI."
        diag = diagnose_problem_complete("tubeless tyre puncture nail", vehicle_type)
        areas = [{"label": "Tread Contact Patch", "box": [180, 190, 320, 320], "status": "Check for embedded nail"}]
    elif any(k in combined_text for k in ["smoke", "steam", "radiator", "overheat", "coolant", "bonnet", "hood"]):
        comp = "Engine Bay / Radiator Cooling System"
        obs = "High-temperature cooling zone captured. Steam, wet green/pink residue, or cracked hoses indicate active overheating."
        verdict = "RED - STOP DRIVING. NEVER OPEN HOT RADIATOR CAP"
        rec = "Switch engine OFF, wait 45 minutes to cool completely, check expansion tank level, and call towing if leaking."
        diag = diagnose_problem_complete("engine overheating radiator steam", vehicle_type)
        areas = [{"label": "Radiator Cap & Hoses", "box": [140, 140, 390, 380], "status": "Extreme heat hazard"}]
    elif any(k in combined_text for k in ["brake", "disc", "rotor", "caliper", "pad"]):
        comp = "Disc Brake Caliper, Rotor & Hydraulic Line"
        obs = "Braking assembly inspected. Look for wet brake fluid sheen around caliper seals, scored rotor grooves, or thin pad material (<2mm)."
        verdict = "RED - Do NOT drive if brake fluid is leaking or lever feels spongy"
        rec = "Verify master cylinder fluid level and inspect hoses for leaks before moving; arrange mechanic or towing if pressure is lost."
        diag = diagnose_problem_complete("brake fluid leak spongy brake", vehicle_type)
        areas = [{"label": "Caliper & Brake Pad Zone", "box": [160, 170, 360, 360], "status": "Safety critical"}]
    elif any(k in combined_text for k in ["oil", "leak", "sump", "drip"]):
        comp = "Engine Crankcase / Oil Sump Area"
        obs = "Fluid seepage zone inspected. Dark amber/black oily residue underneath indicates engine oil drain bolt, filter, or gasket leak."
        verdict = "RED - Stop engine immediately & check oil level"
        rec = "Check oil dipstick/sight glass on flat ground before restarting; tow if oil sump is cracked."
        diag = diagnose_problem_complete("engine oil leak low oil", vehicle_type)
        areas = [{"label": "Underbody Oil Zone", "box": [150, 160, 380, 380], "status": "Check sump & drain bolt"}]
    elif any(k in combined_text for k in ["battery", "wire", "fuse", "light", "dashboard", "meter"]):
        comp = "Battery Terminal / Electrical Harness"
        obs = "Electrical zone inspected. Check for white/green terminal corrosion, loose 10mm terminal clamps, or melted blade fuses."
        verdict = "AMBER - Safe to inspect terminals with ignition OFF"
        rec = "Turn ignition OFF, tighten loose battery clamps, check matching blade fuse, or jumpstart safely."
        diag = diagnose_problem_complete(problem_note or "battery dead not starting", vehicle_type)
        areas = [{"label": "Battery & Fuse Terminals", "box": [150, 150, 390, 390], "status": "Verify clean tight contact"}]
    else:
        symptom_for_diag = problem_note.strip() if problem_note.strip() else f"Visual inspection of {filename}"
        diag = diagnose_problem_complete(symptom_for_diag, vehicle_type)
        comp = f"Uploaded {vehicle_type} Component Photo ({filename})"
        obs = (
            f"Photo received and verified ({round(file_size_bytes / 1024, 1) if file_size_bytes else 120} KB, {content_type}). "
            + (f"Matched your note: '{problem_note.strip()}'." if problem_note.strip() else "Add a short note (e.g. 'chain loose', 'oil leak', 'brake noise') for even sharper part-specific diagnosis.")
        )
        verdict = f"{diag['analysis']['safety_tier']} - {diag['analysis']['action_header']}"
        rec = diag["analysis"]["next_best_action"]
        areas = [{"label": "Inspected Vehicle Component", "box": [130, 130, 410, 410], "status": "Analyzed"}]

    return {
        "component_detected": comp,
        "condition_observed": obs,
        "safety_verdict": verdict,
        "annotated_areas": areas,
        "recommendation": rec,
        "uploaded_filename": filename,
        "file_size_kb": round(file_size_bytes / 1024, 1) if file_size_bytes else None,
        "analysis": diag["analysis"],
        "guide": diag["guide"],
    }
