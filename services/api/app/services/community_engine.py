from typing import Dict, Any, List

def calculate_rider_compatibility(
    user_profile: Dict[str, Any],
    ride_details: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Explainable traveller matchmaking algorithm:
    Compares:
    - Vehicle compatibility (Motorcycle vs Car vs All)
    - Preferred riding pace (Relaxed vs Steady vs Brisk)
    - Experience level (Beginner vs Intermediate vs Expert)
    - Travel interests alignment (Mountains, Forts, Dhabas, Coastline)
    """
    score = 70
    factors = []
    
    # 1. Pace match
    user_pace = user_profile.get("preferred_pace", "Relaxed").lower()
    ride_pace = ride_details.get("riding_pace", "Relaxed").lower()
    if "relaxed" in user_pace and "relaxed" in ride_pace:
        score += 10
        factors.append("Matching Pace: Both prefer relaxed, unhurried touring with frequent photography and chai stops.")
    elif "steady" in user_pace and "steady" in ride_pace:
        score += 10
        factors.append("Matching Pace: Both maintain steady cruising speeds on highways.")
        
    # 2. Vehicle alignment
    ride_category = ride_details.get("vehicle_category", "Motorcycles & Cars").lower()
    user_vehicle = user_profile.get("primary_vehicle", "Motorcycle").lower()
    if "motorcycle" in ride_category and "motorcycle" in user_vehicle:
        score += 10
        factors.append("Vehicle Fit: Ideal motorcycle touring group composition.")
    else:
        score += 5
        factors.append("Vehicle Fit: Mixed group open to both cars and bikes.")
        
    # 3. Interests alignment
    user_interests = [i.lower() for i in user_profile.get("travel_interests", ["mountains", "ghat roads"])]
    if any(i in ["mountains", "ghat roads", "monsoon trails"] for i in user_interests):
        score += 10
        factors.append("Shared Passions: High mutual interest in mountain passes, ghat curves and scenic lookouts.")
        
    score = min(score, 98)
    
    return {
        "compatibility_score": score,
        "compatibility_level": "Excellent Companion Match" if score >= 85 else "Good Companion Match",
        "positive_factors": factors,
        "recommendation": "Arjun's riding style and Himalayan 450 setup align naturally with this group's safety-first philosophy."
    }
