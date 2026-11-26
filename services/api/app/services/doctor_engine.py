import re
from typing import Dict, Any, Optional, List

# Safar Doctor - Deterministic offline-compatible expert troubleshooting engine
# Triage rules: GREEN (Safe DIY), AMBER (Caution / Temp Fix), RED (Stop Driving / Danger)

SYMPTOM_TAXONOMY = [
    {
        "keywords": ["chain", "sprocket", "clanking", "chain fell", "chain loose", "chain slipped"],
        "slug": "motorcycle-chain-slipped",
        "category": "Motorcycle",
        "safety": "AMBER",
        "danger_flag": False
    },
    {
        "keywords": ["overheat", "steam", "radiator", "temperature", "coolant", "white smoke"],
        "slug": "engine-overheating",
        "category": "All",
        "safety": "RED",
        "danger_flag": True,
        "critical_warning": "CRITICAL SAFETY: DO NOT OPEN HOT RADIATOR CAP. Severe burn hazard from pressurized steam."
    },
    {
        "keywords": ["puncture", "flat tyre", "air leak", "nail", "low pressure", "flat tire"],
        "slug": "tubeless-puncture-repair",
        "category": "All",
        "safety": "GREEN",
        "danger_flag": False
    },
    {
        "keywords": ["battery", "not starting", "clicking", "won't start", "crank", "starter", "dead"],
        "slug": "battery-dead-jumpstart",
        "category": "All",
        "safety": "AMBER",
        "danger_flag": False
    },
    {
        "keywords": ["brake", "spongy", "brakes failed", "pedal soft", "brake fluid"],
        "slug": "brake-spongy-leak",
        "category": "All",
        "safety": "RED",
        "danger_flag": True,
        "critical_warning": "CRITICAL SAFETY: DO NOT DRIVE. Spongy brakes or fluid loss can result in total brake failure."
    },
    {
        "keywords": ["fuse", "headlight", "indicator", "lights out", "horn not working"],
        "slug": "blown-fuse-electrical",
        "category": "All",
        "safety": "GREEN",
        "danger_flag": False
    }
]

def analyze_symptom_text(query: str, vehicle_category: str = "Motorcycle") -> Dict[str, Any]:
    q = query.lower()
    
    # 1. Check for immediate critical RED safety conditions
    if any(k in q for k in ["overheat", "steam", "boil", "smoke from engine", "radiator"]):
        return {
            "matched_slug": "engine-overheating",
            "safety_tier": "RED",
            "is_safe_to_diy": False,
            "action_header": "STOP DRIVING IMMEDIATELY. PULL OVER SAFELY.",
            "critical_warning": "NEVER OPEN A HOT RADIATOR CAP. Scalding steam will blast out under 1.2 bar pressure. Wait 45 minutes for engine to cool.",
            "next_best_action": "Park in shade, hazard lights on. Inspect coolant puddle underneath from safe distance. Call Safar Assist Towing."
        }
        
    if any(k in q for k in ["brake fail", "brakes not working", "pedal to floor", "brake fluid leaking"]):
        return {
            "matched_slug": "brake-spongy-leak",
            "safety_tier": "RED",
            "is_safe_to_diy": False,
            "action_header": "STOP DRIVING. CRITICAL BRAKING FAILURE.",
            "critical_warning": "Do not attempt to ride or drive with compromised hydraulic brake lines.",
            "next_best_action": "Use engine braking and emergency handbrake safely. Request nearby workshop recovery."
        }
        
    # 2. Check for Chain Slipped (Motorcycle flagship scenario)
    if any(k in q for k in ["chain", "sprocket", "chain off", "chain slipped", "chain loose"]):
        return {
            "matched_slug": "motorcycle-chain-slipped",
            "safety_tier": "AMBER",
            "is_safe_to_diy": True,
            "action_header": "DRIVE CHAIN SLIPPED: SAFE ROADSIDE REALIGNMENT",
            "critical_warning": "Turn engine OFF. Shift to Neutral. Put bike on Center Stand. Never work on chain with engine running.",
            "next_best_action": "Follow Guide Me Mode step-by-step to loosen axle nut, guide chain onto rear sprocket teeth, tension adjusters and re-tighten."
        }
        
    # 3. Check for Tyre Punctures
    if any(k in q for k in ["puncture", "flat", "air", "nail", "tyre"]):
        return {
            "matched_slug": "tubeless-puncture-repair",
            "safety_tier": "GREEN",
            "is_safe_to_diy": True,
            "action_header": "TUBELESS TYRE PUNCTURE: QUICK PLUG & INFLATE",
            "critical_warning": "Park off highway line. Confirm nail is in the tread crown, NOT sidewall. Sidewall punctures cannot be safely plugged.",
            "next_best_action": "Use your T-handle reamer and rubber seal strip to plug the puncture without removing wheel."
        }
        
    # Fallback to general assessment
    return {
        "matched_slug": "motorcycle-chain-slipped",
        "safety_tier": "AMBER",
        "is_safe_to_diy": True,
        "action_header": "VEHICLE SYMPTOM ANALYSIS",
        "critical_warning": "If warning light is RED or you smell fuel/burning rubber, turn off engine immediately.",
        "next_best_action": "Review step-by-step diagnostic checklist or consult Safar Assist nearby mechanic."
    }

def analyze_breakdown_photo(filename: str, vehicle_type: str = "Motorcycle") -> Dict[str, Any]:
    """
    Simulated local vision inference:
    Identifies mechanical components (sprocket, chain, tyre tread, radiator)
    and highlights bounding regions with safety verification.
    """
    lower = filename.lower()
    if "chain" in lower or "sprocket" in lower:
        return {
            "component_detected": "Rear Drive Chain & Sprocket Assembly",
            "condition_observed": "Chain is displaced outward from sprocket teeth. Sprocket teeth show moderate wear without hooked fracture.",
            "safety_verdict": "AMBER - Safe to remount on center stand",
            "annotated_areas": [
                {"label": "Rear Sprocket Teeth", "box": [120, 180, 340, 420], "status": "Intact"},
                {"label": "Slipped Chain Link", "box": [220, 290, 450, 520], "status": "Needs realignment"}
            ],
            "recommendation": "Guide chain from bottom of sprocket while rotating wheel forward by hand. Follow Guide Me mode."
        }
    elif "tyre" in lower or "tire" in lower or "nail" in lower:
        return {
            "component_detected": "Tubeless Tyre Tread Crown",
            "condition_observed": "Foreign metallic object (screw/nail) embedded in main tread groove. No sidewall damage detected.",
            "safety_verdict": "GREEN - Safe to plug on highway",
            "annotated_areas": [
                {"label": "Puncture Nail", "box": [200, 210, 260, 280], "status": "Plug candidate"}
            ],
            "recommendation": "Thread rubber strip into split needle, extract nail and plug immediately."
        }
    else:
        return {
            "component_detected": "Engine / Radiator Compartment",
            "condition_observed": "Inspection area captured. Verify engine temperature is below 50°C before touching any hoses or cap.",
            "safety_verdict": "AMBER - Wait for cool down",
            "annotated_areas": [
                {"label": "Inspection Zone", "box": [150, 150, 400, 400], "status": "Clear from open flames"}
            ],
            "recommendation": "Allow complete cool down. Check coolant expansion reservoir level."
        }
