from datetime import datetime, date, timedelta, timezone
from app.db.session import SessionLocal, engine, Base
from app.core.security import get_password_hash
import app.models as models

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        # Check if already seeded
        if db.query(models.User).filter_by(email="traveller@safar.in").first():
            print("Database already seeded.")
            return

        print("Seeding Safar commercial-grade database...")
        
        # 1. Users
        demo_user = models.User(
            email="traveller@safar.in",
            hashed_password=get_password_hash("safar2026"),
            full_name="Arjun Roy",
            role="traveller",
            is_active=True,
            is_verified=True
        )
        db.add(demo_user)
        
        admin_user = models.User(
            email="admin@safar.in",
            hashed_password=get_password_hash("admin2026"),
            full_name="Safar Admin Team",
            role="admin",
            is_active=True,
            is_verified=True
        )
        db.add(admin_user)
        
        mechanic_user = models.User(
            email="mechanic@safar.in",
            hashed_password=get_password_hash("mechanic2026"),
            full_name="Rajesh Sharma (Sharma Auto Works)",
            role="business",
            is_active=True,
            is_verified=True
        )
        db.add(mechanic_user)
        db.commit()
        
        # User Profile
        profile = models.UserProfile(
            user_id=demo_user.id,
            phone="+91 98765 43210",
            bio="Highway wanderer. Riding Himalayan 450 across the Ghats and Himalayas. Believer in clean roads and campfire conversations.",
            avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
            home_city="Amravati",
            home_state="Maharashtra",
            experience_level="Seasoned Explorer",
            travel_interests=["mountains", "ghat roads", "monsoon trails", "dhabas", "heritage forts"],
            preferred_pace="Relaxed & Mindful",
            total_km_travelled=14850,
            languages=["English", "Hindi", "Marathi"]
        )
        db.add(profile)
        
        # Emergency Contacts
        ec1 = models.EmergencyContact(
            user_id=demo_user.id,
            name="Rohit Roy",
            relationship_label="Brother",
            phone="+91 98230 11223",
            email="rohit.roy@example.com",
            priority_order=1,
            is_trusted_guardian=True
        )
        ec2 = models.EmergencyContact(
            user_id=demo_user.id,
            name="Ananya Sharma",
            relationship_label="Spouse",
            phone="+91 98221 44556",
            email="ananya.sharma@example.com",
            priority_order=2,
            is_trusted_guardian=True
        )
        db.add_all([ec1, ec2])
        
        # Medical Profile
        med = models.MedicalProfile(
            user_id=demo_user.id,
            blood_group="B+",
            allergies="Penicillin",
            current_medications="None",
            emergency_notes="Carries compact first-aid pouch and puncture kit under motorcycle seat.",
            organ_donor=True
        )
        db.add(med)
        
        # 2. Vehicle Specifications Database (Representative Indian fleet)
        specs = [
            models.VehicleSpecification(
                make="Royal Enfield",
                model="Himalayan 450",
                variant="Summit Edition",
                category="Motorcycle",
                fuel_type="Petrol",
                engine_capacity_cc=452,
                transmission="6-Speed with Slipper Clutch",
                claimed_mileage_kmpl=30.0,
                real_world_mileage_kmpl=26.5,
                fuel_tank_capacity_litres=17.0,
                tyre_type="Tubeless Cross-Spoke",
                cooling_system="Liquid-Cooled",
                engine_oil_grade="Semi-Synthetic 10W-40",
                tyre_pressure_front_psi=32.0,
                tyre_pressure_rear_psi=36.0,
                image_url="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Royal Enfield",
                model="Classic 350",
                variant="Dual Channel ABS",
                category="Motorcycle",
                fuel_type="Petrol",
                engine_capacity_cc=349,
                transmission="5-Speed",
                claimed_mileage_kmpl=37.0,
                real_world_mileage_kmpl=32.0,
                fuel_tank_capacity_litres=13.0,
                tyre_type="Tube Type / Spoke",
                cooling_system="Air-Oil Cooled",
                engine_oil_grade="15W-50 API SL",
                tyre_pressure_front_psi=28.0,
                tyre_pressure_rear_psi=32.0,
                image_url="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="KTM",
                model="390 Adventure",
                variant="Spoke Wheel",
                category="Motorcycle",
                fuel_type="Petrol",
                engine_capacity_cc=373,
                transmission="6-Speed Quickshifter+",
                claimed_mileage_kmpl=28.0,
                real_world_mileage_kmpl=23.5,
                fuel_tank_capacity_litres=14.5,
                tyre_type="Tubeless Dual-Sport",
                cooling_system="Liquid-Cooled with Curved Radiator",
                engine_oil_grade="Motorex 15W-50",
                tyre_pressure_front_psi=29.0,
                tyre_pressure_rear_psi=34.0,
                image_url="https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Bajaj",
                model="Pulsar NS200",
                variant="Dual ABS",
                category="Motorcycle",
                fuel_type="Petrol",
                engine_capacity_cc=199,
                transmission="6-Speed",
                claimed_mileage_kmpl=40.0,
                real_world_mileage_kmpl=35.0,
                fuel_tank_capacity_litres=12.0,
                tyre_type="Tubeless",
                cooling_system="Liquid-Cooled",
                engine_oil_grade="20W-50",
                tyre_pressure_front_psi=28.0,
                tyre_pressure_rear_psi=32.0,
                image_url="https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Hero",
                model="Splendor Plus",
                variant="XTEC",
                category="Motorcycle",
                fuel_type="Petrol",
                engine_capacity_cc=97,
                transmission="4-Speed",
                claimed_mileage_kmpl=70.0,
                real_world_mileage_kmpl=62.0,
                fuel_tank_capacity_litres=9.8,
                tyre_type="Tubeless",
                cooling_system="Air-Cooled",
                engine_oil_grade="10W-30",
                tyre_pressure_front_psi=25.0,
                tyre_pressure_rear_psi=30.0,
                image_url="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Honda",
                model="Activa 6G",
                variant="Deluxe",
                category="Scooter",
                fuel_type="Petrol",
                engine_capacity_cc=109,
                transmission="CVT Automatic",
                claimed_mileage_kmpl=50.0,
                real_world_mileage_kmpl=44.0,
                fuel_tank_capacity_litres=5.3,
                tyre_type="Tubeless",
                cooling_system="Fan-Cooled",
                engine_oil_grade="10W-30",
                tyre_pressure_front_psi=22.0,
                tyre_pressure_rear_psi=29.0,
                image_url="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Maruti Suzuki",
                model="Swift",
                variant="ZXi+",
                category="Car",
                fuel_type="Petrol",
                engine_capacity_cc=1197,
                transmission="5-Speed Manual",
                claimed_mileage_kmpl=22.5,
                real_world_mileage_kmpl=18.0,
                fuel_tank_capacity_litres=37.0,
                tyre_type="Radial Tubeless 185/65 R15",
                cooling_system="Liquid-Cooled",
                engine_oil_grade="0W-16 / 0W-20",
                tyre_pressure_front_psi=32.0,
                tyre_pressure_rear_psi=30.0,
                image_url="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Tata",
                model="Nexon",
                variant="Fearless Plus Turbo",
                category="SUV",
                fuel_type="Petrol",
                engine_capacity_cc=1199,
                transmission="6-Speed Manual",
                claimed_mileage_kmpl=17.5,
                real_world_mileage_kmpl=14.0,
                fuel_tank_capacity_litres=44.0,
                tyre_type="Radial Tubeless 215/60 R16",
                cooling_system="Liquid-Cooled Intercooled",
                engine_oil_grade="5W-30 Synthetic",
                tyre_pressure_front_psi=32.0,
                tyre_pressure_rear_psi=32.0,
                image_url="https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Tata",
                model="Nexon EV",
                variant="Empowered Long Range",
                category="EV",
                fuel_type="Electric",
                engine_capacity_cc=0,
                transmission="Single Speed Automatic",
                claimed_mileage_kmpl=11.5,  # km per kWh equivalent: 465 km on 40.5 kWh ~ 11.48 km/kWh
                real_world_mileage_kmpl=7.8,   # ~315 km on 40.5 kWh
                fuel_tank_capacity_litres=40.5, # Battery capacity in kWh
                tyre_type="Low Rolling Resistance Tubeless 215/60 R16",
                cooling_system="Liquid-Cooled Battery Pack",
                engine_oil_grade="N/A (Reduction Gear Oil)",
                tyre_pressure_front_psi=34.0,
                tyre_pressure_rear_psi=34.0,
                image_url="https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            ),
            models.VehicleSpecification(
                make="Mahindra",
                model="Scorpio-N",
                variant="Z8L 4XPLOR",
                category="SUV",
                fuel_type="Diesel",
                engine_capacity_cc=2184,
                transmission="6-Speed Automatic 4WD",
                claimed_mileage_kmpl=15.0,
                real_world_mileage_kmpl=12.2,
                fuel_tank_capacity_litres=57.0,
                tyre_type="All-Terrain 255/60 R18",
                cooling_system="Liquid-Cooled Variable Geometry Turbo",
                engine_oil_grade="5W-30 Low SAPS",
                tyre_pressure_front_psi=32.0,
                tyre_pressure_rear_psi=34.0,
                image_url="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80",
                is_verified=True
            )
        ]
        db.add_all(specs)
        db.commit()
        
        # User Vehicle (Demo user's Himalayan 450)
        himalayan_spec = db.query(models.VehicleSpecification).filter_by(model="Himalayan 450").first()
        my_bike = models.UserVehicle(
            user_id=demo_user.id,
            spec_id=himalayan_spec.id,
            nickname="Kamet Explorer",
            registration_number="MH-27-BZ-4509",
            year=2024,
            current_odometer_km=8450.0,
            custom_mileage_kmpl=27.0,
            fuel_type="Petrol",
            insurance_expiry=date(2027, 4, 15),
            puc_expiry=date(2027, 2, 20),
            last_service_date=date(2026, 9, 10),
            notes="Upgraded with Barkbusters handguards, Mototorque crash guard and touring visor.",
            photo_url="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80"
        )
        db.add(my_bike)
        db.commit()
        
        # 3. Fuel Prices State Aggregator (Live simulated with transparency)
        fuel_states = [
            models.FuelPriceState(state_name="Maharashtra", petrol_price=106.05, diesel_price=92.50, cng_price=87.00, ev_kwh_price=18.00, status="Live Simulated (Updated Today)"),
            models.FuelPriceState(state_name="Delhi", petrol_price=94.72, diesel_price=87.62, cng_price=75.09, ev_kwh_price=12.00, status="Live Simulated (Updated Today)"),
            models.FuelPriceState(state_name="Karnataka", petrol_price=102.86, diesel_price=88.94, cng_price=83.00, ev_kwh_price=15.00, status="Live Simulated (Updated Today)"),
            models.FuelPriceState(state_name="Goa", petrol_price=96.50, diesel_price=88.30, cng_price=84.00, ev_kwh_price=14.00, status="Live Simulated (Updated Today)"),
            models.FuelPriceState(state_name="Himachal Pradesh", petrol_price=95.80, diesel_price=87.90, cng_price=82.00, ev_kwh_price=13.00, status="Live Simulated (Updated Today)"),
            models.FuelPriceState(state_name="Ladakh", petrol_price=101.50, diesel_price=91.20, cng_price=89.00, ev_kwh_price=20.00, status="Live Simulated (Updated Today)")
        ]
        db.add_all(fuel_states)
        
        # 4. Rich Indian Destinations (Hill Stations, Ghat Roads, Coastal, Forts)
        destinations = [
            models.Destination(
                name="Chikhaldara Hill Station & Melghat",
                tagline="The Coffee Mist of Vidarbha's Satpura Ghats",
                description="Perched at 1,118m altitude amidst the Melghat Tiger Reserve, Chikhaldara is famous for tranquil coffee plantations, dense teak forests, dramatic precipices and the historical 12th-century Gawilghur Fort. Accessible via the exhilarating Paratwada Ghat road.",
                category="Hill Station & Ghat Road",
                terrain="Twisty Mountain Ghats & Forest Roads",
                latitude=21.4035,
                longitude=77.3242,
                nearest_city="Amravati (85 km)",
                distance_from_base_km=85.0,
                ideal_duration="2 Days / 1 Night",
                best_season="July to February (Monsoon & Winter)",
                travel_moods=["Monsoon adventures", "Into the wild", "Roads through history", "Peaceful escapes"],
                estimated_budget_inr=3200,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["Hurricane Point panoramic gorge", "Gawilghur Fort bastion walk", "Bhimkund waterfall basin", "Forest road safari"],
                road_condition="Good asphalt with tight hairpin bends. Caution on wet moss during peak monsoons.",
                fuel_availability_note="Last reliable petrol pump at Paratwada foothills (35 km prior). Top-up before climbing.",
                photos=[
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
                    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80"
                ],
                is_hidden_gem=True,
                is_weekend_escape=True
            ),
            models.Destination(
                name="Malshej Ghat & Harishchandragad",
                tagline="The Waterfall Highway of the Western Ghats",
                description="A legendary mountain pass cutting across the Sahyadri ranges. During the monsoon, over 40 waterfalls cascade directly beside the highway road edge. Home to flamingos, mist-covered valleys and rugged trekking trails.",
                category="Ghat Road & Waterfalls",
                terrain="High Altitude Sahyadri Cliffs",
                latitude=19.3400,
                longitude=73.7749,
                nearest_city="Kalyan / Pune (120 km)",
                distance_from_base_km=130.0,
                ideal_duration="1 Day / Weekend",
                best_season="June to October (Peak Monsoon)",
                travel_moods=["Monsoon adventures", "Mountains are calling", "Scenic highways"],
                estimated_budget_inr=2400,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["40+ roadside cascades", "Pimpalgaon Joga Dam flamingos", "Historic Konkan Kada ridge"],
                road_condition="Smooth broad highway with rockfall protective mesh. Heavy fog reduces visibility in rains.",
                fuel_availability_note="Fuel pumps available at Otur and Murbad foothills.",
                photos=[
                    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80"
                ],
                is_hidden_gem=False,
                is_weekend_escape=True
            ),
            models.Destination(
                name="Konkan Coastal Route (Sagari Mahamarg)",
                tagline="Where the Western Ghats Meet the Arabian Sea",
                description="One of the world's most romantic coastal drives. Winding through betel nut orchards, sea-facing cliffs, quiet fishing villages, red laterite plateaus and scenic vehicle ferry crossings between estuaries.",
                category="Coastal Highway",
                terrain="Coastal Twists & Red Laterite Plateaus",
                latitude=16.0500,
                longitude=73.4700,
                nearest_city="Ratnagiri / Sindhudurg",
                distance_from_base_km=340.0,
                ideal_duration="4 Days / 3 Nights",
                best_season="October to March",
                travel_moods=["Chasing coastlines", "Food trails", "Sunset journeys", "Peaceful escapes"],
                estimated_budget_inr=8500,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["Dabhol-Dhopave car ferry", "Sindhudurg sea fort", "Malvani surmai fry dhabas", "Sunset over Ganpatipule cliff road"],
                road_condition="Narrow coastal two-lane road. Scenic and tranquil. Frequent village pedestrian traffic.",
                fuel_availability_note="Pumps available every 25-40 km along major town junctions.",
                photos=[
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80"
                ],
                is_hidden_gem=True,
                is_weekend_escape=False
            ),
            models.Destination(
                name="Leh - Ladakh via Zojila Pass",
                tagline="The Crown of Trans-Himalayan Expeditions",
                description="The ultimate road trip on earth. Traversing high mountain passes over 5,000 metres, barren moonscapes, azure glacial lakes, prayer-flag festooned monasteries and deep river gorges.",
                category="High Altitude Expedition",
                terrain="Alpine Passes, Scree & River Crossings",
                latitude=34.1526,
                longitude=77.5771,
                nearest_city="Srinagar (420 km) / Manali (480 km)",
                distance_from_base_km=1100.0,
                ideal_duration="9 to 12 Days",
                best_season="June to September (Passes Open)",
                travel_moods=["Into the wild", "Mountains are calling", "Roads through history"],
                estimated_budget_inr=28000,
                vehicle_suitability=["Adventure Motorcycle", "4x4 SUV"],
                highlights=["Zojila Pass nerve-test", "Pangong Tso border lake", "Khardung La (17,582 ft)", "More Plains straightaway"],
                road_condition="Rugged mix of fresh blacktop, water crossings (nalas), gravel and unpaved moraine.",
                fuel_availability_note="EXTREME FUEL DESERT: Karu to Tandi (365 km) has NO petrol pumps. Jerry cans required.",
                photos=[
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80"
                ],
                is_hidden_gem=False,
                is_weekend_escape=False
            ),
            models.Destination(
                name="Spiti Valley & Kaza Circuit",
                tagline="The Cold Desert Kingdom of the Middle Land",
                description="A trans-Himalayan wilderness of ancient cliff-perched monasteries, snow leopards, crossing Kunzum Pass (4,551m) and winding along the turquoise Spiti River.",
                category="High Altitude & Adventure",
                terrain="Alpine scree, riverbeds & gravel passes",
                latitude=32.2276,
                longitude=78.0710,
                nearest_city="Shimla / Manali",
                distance_from_base_km=440.0,
                ideal_duration="7 to 9 Days",
                best_season="June to October",
                travel_moods=["Into the wild", "Mountains are calling", "Roads through history"],
                estimated_budget_inr=18500,
                vehicle_suitability=["Adventure Motorcycle", "4x4 SUV"],
                highlights=["Key Monastery at 4,166m", "Chicham Bridge highest suspension in Asia", "Hikkim highest post office", "Chandratal Moon Lake camping"],
                road_condition="Demanding unpaved rocky roads, water crossings (nalas), high clearance required.",
                fuel_availability_note="Last pump at Kaza (world highest retail outlet). Carry 5L emergency reserve.",
                photos=["https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&auto=format&fit=crop&q=80"],
                is_hidden_gem=True,
                is_weekend_escape=False
            ),
            models.Destination(
                name="Kaas Plateau (Valley of Flowers)",
                tagline="UNESCO Biodiversity Carpet of the Sahyadris",
                description="A volcanic laterite plateau near Satara that transforms into a vivid blanket of 850+ seasonal wildflowers every late monsoon, flanked by the serene Kaas Lake and Thoseghar waterfalls.",
                category="Hill Station & Nature",
                terrain="Ghat climbs & open plateau roads",
                latitude=17.7200,
                longitude=73.8220,
                nearest_city="Satara (25 km) / Pune (135 km)",
                distance_from_base_km=135.0,
                ideal_duration="2 Days / 1 Night",
                best_season="August to October (Peak Bloom)",
                travel_moods=["Monsoon adventures", "Peaceful escapes", "Scenic highways"],
                estimated_budget_inr=3500,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["850+ wildflower species", "Kaas Lake dawn mist", "Thoseghar waterfalls", "Sajjangad Fort ridge"],
                road_condition="Smooth scenic winding ghat asphalt with light mist near summit.",
                fuel_availability_note="Top up at Satara town before heading up to Kaas Plateau.",
                photos=["https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80"],
                is_hidden_gem=True,
                is_weekend_escape=True
            ),
            models.Destination(
                name="Hampi & Tungabhadra Heritage Trail",
                tagline="The Golden Boulders of the Vijayanagara Empire",
                description="A surreal lunar landscape of colossal granite boulders, UNESCO 14th-century temple ruins, coracle boat rides across the Tungabhadra River, and tranquil hippie island trails.",
                category="Heritage & Boulders",
                terrain="Smooth highway straightaways & rural trails",
                latitude=15.3350,
                longitude=76.4600,
                nearest_city="Hospet (12 km) / Bengaluru (340 km)",
                distance_from_base_km=360.0,
                ideal_duration="3 Days / 2 Nights",
                best_season="October to March",
                travel_moods=["Roads through history", "Sunset journeys", "Peaceful escapes"],
                estimated_budget_inr=5800,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["Virupaksha Temple chariot", "Matanga Hill dawn viewpoint", "Sanapur Lake cliff jumps", "Stone Chariot at Vittala"],
                road_condition="Excellent 4-lane highway NH48/NH50 leading to scenic rural village roads.",
                fuel_availability_note="Frequent fuel stations along Hospet highway bypass.",
                photos=["https://images.unsplash.com/photo-1620766182966-c6eb5ed2b788?w=800&auto=format&fit=crop&q=80"],
                is_hidden_gem=False,
                is_weekend_escape=False
            ),
            models.Destination(
                name="Tamhini Ghat Waterfall Corridor",
                tagline="Pune to Konkan Through Emerald Mist & Cascades",
                description="A legendary Sahyadri monsoon ribbon connecting Mulshi Lake to the Konkan plains, lined with emerald cliffs, dramatic valley clouds, and dozens of roadside waterfalls.",
                category="Ghat Road & Waterfalls",
                terrain="Twisty Sahyadri mountain pass",
                latitude=18.4450,
                longitude=73.4280,
                nearest_city="Pune (60 km) / Mumbai (140 km)",
                distance_from_base_km=75.0,
                ideal_duration="1 Day / Weekend",
                best_season="June to September (Monsoon)",
                travel_moods=["Monsoon adventures", "Scenic highways", "Peaceful escapes"],
                estimated_budget_inr=1800,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["Mulshi Dam lakeside curves", "Devkund Waterfall trek", "Valse roadside cascades", "Hot bhajiya & chai stops"],
                road_condition="Freshly laid concrete/asphalt sections; watch for wet visibility in heavy rain.",
                fuel_availability_note="Refuel at Paud or Pirangut before entering Tamhini Ghat.",
                photos=["https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80"],
                is_hidden_gem=False,
                is_weekend_escape=True
            ),
            models.Destination(
                name="Pachmarhi Satpura Queen",
                tagline="Sandstone Canyons & Pine Forests of Central India",
                description="Madhya Pradesh's serene hill retreat nestled inside the Satpura Biosphere Reserve, featuring ancient Pandava caves, Bee Falls, and sweeping crimson sunsets from Dhoopgarh.",
                category="Hill Station & Forest",
                terrain="Forested Satpura climb & plateau roads",
                latitude=22.4674,
                longitude=78.4346,
                nearest_city="Pipariya (52 km) / Nagpur (255 km)",
                distance_from_base_km=245.0,
                ideal_duration="3 Days / 2 Nights",
                best_season="October to March",
                travel_moods=["Into the wild", "Peaceful escapes", "Sunset journeys"],
                estimated_budget_inr=4800,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["Dhoopgarh highest peak sunset", "Bee Falls plunge pool", "Jata Shankar natural cave", "Satpura forest roads"],
                road_condition="Well-maintained forest highway via Pipariya with gentle sweeping turns.",
                fuel_availability_note="Fuel stations available at Matkuli and Pachmarhi town.",
                photos=["https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80"],
                is_hidden_gem=True,
                is_weekend_escape=True
            ),
            models.Destination(
                name="Tarkarli & Malvan Coastal Belt",
                tagline="Turquoise Backwaters, Coral Reefs & Sea Forts",
                description="Southern Konkan's clearest stretch of Arabian Sea coastline where the Karli River meets white sand beaches, historic Sindhudurg Fort, and authentic Malvani seafood dhabas.",
                category="Coastal & Beach",
                terrain="Coastal curves & Konkan village lanes",
                latitude=16.0120,
                longitude=73.4890,
                nearest_city="Malvan (8 km) / Kolhapur (160 km)",
                distance_from_base_km=165.0,
                ideal_duration="3 Days / 2 Nights",
                best_season="November to February",
                travel_moods=["Chasing coastlines", "Sunset journeys", "Food trails"],
                estimated_budget_inr=6200,
                vehicle_suitability=["Motorcycle", "Car", "SUV"],
                highlights=["Devbag Sangam peninsula", "Sindhudurg island fort", "Scuba diving & snorkeling", "Malvani fish thali"],
                road_condition="Smooth NH66 approach via Kankavli followed by narrow palm-lined coastal roads.",
                fuel_availability_note="Pumps available at Kankavli and Malvan town.",
                photos=["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80"],
                is_hidden_gem=True,
                is_weekend_escape=False
            )
        ]
        db.add_all(destinations)
        
        # 5. Highway Intelligence Facilities (Dhabas, Mechanics, EV Charging, Puncture Shops)
        facilities = [
            # Amravati to Chikhaldara Corridor
            models.Business(
                name="Sharma Motorcycle & Car Clinic",
                category="mechanic",
                sub_category="motorcycle_specialist",
                latitude=21.2950,
                longitude=77.5120,
                address="Near Paratwada Bypass Circle, Amravati-Chikhaldara Highway",
                city="Paratwada",
                state="Maharashtra",
                highway="SH-24",
                phone="+91 98223 88990",
                opening_hours="07:00 AM - 10:00 PM (Emergency on-call)",
                is_verified=True,
                is_family_friendly=True,
                has_clean_washrooms=False,
                has_motorcycle_parking=True,
                has_car_parking=True,
                avg_rating=4.8,
                review_count=84,
                photos=["https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&auto=format&fit=crop&q=80"],
                services_offered=["Chain slack adjustment & link fitment", "Tubeless puncture repair", "Engine oil top-up", "Brake bleed", "Clutch cable replacement"],
                data_source="verified_network"
            ),
            models.Business(
                name="Melghat Forest Dhaba & Family Garden",
                category="dhaba",
                sub_category="family_dhaba",
                latitude=21.3410,
                longitude=77.4210,
                address="Ghat Entry Point, Milestone 18, Chikhaldara Road",
                city="Ghat Base",
                state="Maharashtra",
                highway="SH-24",
                phone="+91 94228 33441",
                opening_hours="06:30 AM - 11:30 PM",
                is_verified=True,
                is_family_friendly=True,
                has_clean_washrooms=True,
                has_motorcycle_parking=True,
                has_car_parking=True,
                is_pure_veg=False,
                price_indicator="₹₹",
                avg_rating=4.7,
                review_count=132,
                photos=["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80"],
                services_offered=["Hot Poha & Chai", "Gavran Chicken Handi", "Jowar Bhakri", "Clean Western Washrooms", "Separate Family Seating"],
                data_source="verified_network"
            ),
            models.Business(
                name="Indian Oil 24x7 Fuel & Air Point",
                category="petrol_pump",
                sub_category="fuel_pump",
                latitude=21.2880,
                longitude=77.5210,
                address="Paratwada Outskirts, Main Highway",
                city="Paratwada",
                state="Maharashtra",
                highway="SH-24",
                phone="+91 72232 24001",
                opening_hours="24 Hours",
                is_verified=True,
                is_family_friendly=True,
                has_clean_washrooms=True,
                has_motorcycle_parking=True,
                has_car_parking=True,
                avg_rating=4.5,
                review_count=210,
                photos=["https://images.unsplash.com/photo-1545459720-aac8509eb02c?w=600&auto=format&fit=crop&q=80"],
                services_offered=["XP95 High Octane Petrol", "Low Sulphur Diesel", "Digital Tyre Inflator", "Clean Drinking Water", "Clean Restrooms"],
                data_source="verified_network"
            ),
            models.Business(
                name="Gawilghur Valley Mist Homestay & Campsite",
                category="stay",
                sub_category="campsite",
                latitude=21.4110,
                longitude=77.3180,
                address="Near Upper Plateau Viewpoint, Chikhaldara",
                city="Chikhaldara",
                state="Maharashtra",
                highway="Ghat Top",
                phone="+91 94033 77889",
                opening_hours="24 Hours Reception",
                is_verified=True,
                is_family_friendly=True,
                has_clean_washrooms=True,
                has_motorcycle_parking=True,
                has_car_parking=True,
                price_indicator="₹₹",
                avg_rating=4.9,
                review_count=76,
                photos=["https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=600&auto=format&fit=crop&q=80"],
                services_offered=["Gated Secure Bike Parking", "Campfire Evenings", "Hot Solar Showers", "Home-cooked Maharashtrian Meals", "Offline Trail Maps"],
                data_source="verified_network"
            ),
            # Mumbai-Pune Corridor
            models.Business(
                name="Amrik Sukhdev / Express Highway Dhaba",
                category="dhaba",
                sub_category="highway_food_court",
                latitude=18.7510,
                longitude=73.4110,
                address="Khalapur Food Plaza, Expressway KM 45",
                city="Khalapur",
                state="Maharashtra",
                highway="Mumbai-Pune Expressway",
                phone="+91 98112 00445",
                opening_hours="24 Hours",
                is_verified=True,
                is_family_friendly=True,
                has_clean_washrooms=True,
                has_motorcycle_parking=True,
                has_car_parking=True,
                is_pure_veg=True,
                price_indicator="₹₹",
                avg_rating=4.6,
                review_count=1420,
                photos=["https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80"],
                services_offered=["Aloo Paratha with White Butter", "Chai", "Accessible Washrooms", "ATM", "Tata Power 60kW DC EV Fast Charger"],
                data_source="verified_network"
            ),
            models.Business(
                name="Sahyadri 24/7 Highway Towing & Tyre Assistance",
                category="towing",
                sub_category="emergency_recovery",
                latitude=18.7620,
                longitude=73.3980,
                address="Lonavala Ghat Cut-off, NH48",
                city="Lonavala",
                state="Maharashtra",
                highway="NH48",
                phone="+91 98220 99881",
                opening_hours="24 Hours Emergency",
                is_verified=True,
                is_family_friendly=True,
                has_clean_washrooms=False,
                has_motorcycle_parking=True,
                has_car_parking=True,
                price_indicator="₹₹₹",
                avg_rating=4.8,
                review_count=310,
                photos=["https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&auto=format&fit=crop&q=80"],
                services_offered=["Flatbed Towing for Superbikes & SUVs", "Battery Jumpstart 12V/24V", "Highway Hydraulic Crane", "Fuel Delivery (5 Litres in Emergency)"],
                data_source="verified_network"
            )
        ]
        db.add_all(facilities)
        db.commit()
        
        # 6. Safar Doctor Knowledge Base (Flagship Feature - Beginner friendly + Safety first)
        doctor_guides = [
            models.RepairGuide(
                title="Motorcycle Drive Chain Came Off or Slipped",
                slug="motorcycle-chain-slipped",
                vehicle_category="Motorcycle",
                system_affected="Drivetrain & Sprocket",
                symptom_keywords=["chain slipped", "chain off", "chain loose", "sprocket", "clanking noise", "engine revs without moving"],
                safety_tier="AMBER",
                is_safe_to_inspect=True,
                required_tools=["Rear Axle Spanner (usually 22mm / 24mm)", "Chain Adjuster 10mm / 12mm Spanner", "Work Gloves", "Cloth Rag"],
                required_materials=["Chain Lube spray or clean engine oil (5-10 drops)"],
                estimated_time_mins=20,
                estimated_cost_inr="₹0 - ₹100",
                simple_explanation="Your motorcycle's drive chain has slipped off the rear gear teeth. You can safely guide it back onto the teeth and tighten the tensioners so you can ride safely to the nearest workshop.",
                standard_explanation="A loose or poorly lubricated chain can jump off the rear sprocket teeth under sudden throttle or bumpy terrain. Inspect for master link damage, guide the chain back onto the sprocket, align both swingarm markers, and torque the axle nut.",
                technical_explanation="Excessive chain slack (>35mm free play) combined with sprocket tooth hooking causes derailment. Check chain pitch elongation, examine sprocket tooth wear, align swingarm index marks identically on left and right sides to preserve wheel tracking.",
                guide_steps=[
                    {
                        "step": 1,
                        "title": "Park Safe & Kill Ignition",
                        "instruction": "Shift into NEUTRAL. Park the bike on its CENTER STAND on firm flat ground. Turn off ignition and remove the key. NEVER work on the chain with engine running or in gear.",
                        "warning": "CRITICAL: Never put fingers near sprocket while wheel is spinning. Engine must be OFF.",
                        "photo_ref": "center_stand_parking.jpg"
                    },
                    {
                        "step": 2,
                        "title": "Inspect Master Link & Casing",
                        "instruction": "Wear gloves. Use your rag to inspect the full length of the chain. Check if the chain is broken or if the master link clip has snapped. If chain is cracked or broken in two, DO NOT ride; call towing.",
                        "warning": "If chain snapped, do not attempt to hammer it together.",
                        "photo_ref": "master_link_inspection.jpg"
                    },
                    {
                        "step": 3,
                        "title": "Loosen the Rear Axle Nut",
                        "instruction": "Use your axle spanner to loosen the large rear axle nut 2 to 3 turns counter-clockwise. Do NOT remove the nut completely; just loosen it enough for the axle to slide.",
                        "warning": "Keep foot under tyre or wheel steady while loosening.",
                        "photo_ref": "loosen_axle_nut.jpg"
                    },
                    {
                        "step": 4,
                        "title": "Slide Wheel Forward & Mount Chain",
                        "instruction": "Push the rear wheel forward towards the engine. Hook the chain onto the front sprocket first (if detached), then drape the chain over the bottom teeth of the rear sprocket. Slowly rotate the rear wheel FORWARD by hand so the chain feeds itself onto the top teeth.",
                        "warning": "Feed by rotating wheel slowly with palm on tyre, NEVER pinch chain with fingers near teeth.",
                        "photo_ref": "feed_chain_rotation.jpg"
                    },
                    {
                        "step": 5,
                        "title": "Tension Both Adjuster Bolts Equally",
                        "instruction": "Turn the small adjuster bolts on both sides of the swingarm clockwise by equal quarter-turns. Measure slack midway between sprockets: it should move up and down by approximately 25mm to 30mm (about one thumb width).",
                        "warning": "Ensure the index notches on both sides match exactly so the wheel is straight.",
                        "photo_ref": "swingarm_adjuster_notches.jpg"
                    },
                    {
                        "step": 6,
                        "title": "Tighten Axle Nut & Test by Hand",
                        "instruction": "Firmly tighten the main axle nut clockwise. Rotate the rear wheel by hand through 2 full turns to verify smooth engagement without binding or harsh clicking. Spray chain lube.",
                        "warning": "Re-check axle nut tightness before mounting the bike.",
                        "photo_ref": "final_tighten_check.jpg"
                    }
                ],
                verification_procedure="With the bike still on center stand, turn the wheel by hand. The chain should roll smoothly with approximately 25mm vertical deflection at the midpoint. Start engine in neutral, gently select 1st gear at idle speed: verify no skipping, then proceed at moderate speeds (<50 km/h) to a mechanic for torque check.",
                when_to_stop="STOP immediately if: the chain master link is missing or cracked, sprocket teeth are severely bent or snapped off, or the swingarm has deep gouges from chain impact.",
                when_to_call_mechanic="Call Safar Assist if you have no tools, the chain links are seized stiff with rust, or the axle nut cannot be loosened with hand tools.",
                diagram_url="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80"
            ),
            models.RepairGuide(
                title="Engine Overheating & Coolant Warning",
                slug="engine-overheating",
                vehicle_category="All",
                system_affected="Cooling System",
                symptom_keywords=["overheating", "temperature high", "steam from bonnet", "coolant boiling", "radiator leak", "red temperature light"],
                safety_tier="RED",
                is_safe_to_inspect=False,
                required_tools=["None initially. Clean cloth rag only after 30 minutes."],
                required_materials=["Distilled water or pre-mix coolant (Emergency only after full cool down)"],
                estimated_time_mins=45,
                estimated_cost_inr="₹150 - ₹600",
                simple_explanation="Your engine is running dangerously hot. Continuing to drive will destroy the engine block and cylinder head. Pull over safely immediately and allow it to cool.",
                standard_explanation="A red temperature warning light or steam indicates the cooling system cannot dissipate heat. Causes include low coolant, blown radiator hose, failing thermostat, or non-functional radiator fan. Do NOT open the radiator cap while hot.",
                technical_explanation="Coolant exceeds 115°C; boiling raises internal cooling circuit pressure to 1.1–1.3 bar. Opening the cap causes violent depressurization and boiling liquid spray leading to severe third-degree burns. Aluminum heads will warp if operated continuously.",
                guide_steps=[
                    {
                        "step": 1,
                        "title": "Pull Over Instantly to Safe Shoulder",
                        "instruction": "Signal, pull over safely onto a flat hard shoulder away from moving highway traffic. Turn engine OFF immediately. Put hazard lights on.",
                        "warning": "Do NOT attempt to drive 'just 2 more kilometers' to a dhaba. Engine seizure happens in minutes.",
                        "photo_ref": "shoulder_parking_hazards.jpg"
                    },
                    {
                        "step": 2,
                        "title": "DO NOT OPEN RADIATOR CAP",
                        "instruction": "Pop the bonnet catch from inside the car, or stand clear of the motorcycle radiator. DO NOT TOUCH OR UNTWIST THE RADIATOR CAP. Pressurized boiling coolant and steam will blast out like a geyser.",
                        "warning": "DANGER OF SEVERE BURNS: Wait at least 30 to 45 minutes until the metal feels comfortably warm to bare hand.",
                        "photo_ref": "radiator_cap_warning.jpg"
                    },
                    {
                        "step": 3,
                        "title": "Visual Inspection from Safe Distance",
                        "instruction": "Look underneath the engine for green, pink or blue liquid puddles. Look at the radiator face for debris, plastic bags, or heavy mud clogging the airflow fins.",
                        "warning": "Do not touch hot exhaust headers or radiator fins.",
                        "photo_ref": "coolant_puddle_check.jpg"
                    },
                    {
                        "step": 4,
                        "title": "Check Radiator Fan Operation",
                        "instruction": "Once engine has cooled for 20 mins, switch ignition ON (do not start engine). Check if the electric radiator fan spins freely or if it is stuck by a stone.",
                        "warning": "Keep fingers clear of fan blades.",
                        "photo_ref": "radiator_fan_check.jpg"
                    },
                    {
                        "step": 5,
                        "title": "Check Coolant Expansion Reservoir",
                        "instruction": "Locate the plastic translucent expansion reservoir beside the radiator (labeled 'COOLANT' or 'MAX/MIN'). If completely empty after 30 mins, top up with distilled water or coolant to the MIN line.",
                        "warning": "Never pour freezing cold water onto a hot engine block as it can crack the cast iron or aluminum.",
                        "photo_ref": "coolant_reservoir_topup.jpg"
                    }
                ],
                verification_procedure="Start engine only after reservoir has fluid and temperature gauge has dropped to normal. Observe for 3 minutes at idle. If temperature gauge climbs into the red zone within 2 minutes, shut off immediately and request towing.",
                when_to_stop="STOP immediately if: white smoke billows from exhaust, loud metallic knocking/pinging is heard, or coolant is gushing rapidly from a torn hose.",
                when_to_call_mechanic="Call Safar Assist immediately. Red tier warning indicates professional inspection is required to prevent catastrophic engine replacement.",
                diagram_url="https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=600&auto=format&fit=crop&q=80"
            ),
            models.RepairGuide(
                title="Tubeless Tyre Puncture Repair on Highway",
                slug="tubeless-puncture-repair",
                vehicle_category="All",
                system_affected="Tyres & Wheels",
                symptom_keywords=["puncture", "flat tyre", "air loss", "nail in tyre", "tyre pressure low", "wobbly steering"],
                safety_tier="GREEN",
                is_safe_to_inspect=True,
                required_tools=["T-Handle Spiral Reamer", "T-Handle Split-Eye Needle", "Pliers or Nose Plier", "Utility Knife / Blade", "Portable 12V or Battery Air Inflator"],
                required_materials=["Rubber Puncture Seal Strips (Wick)", "Rubber Cement / Vulcanizing Solution (Optional)"],
                estimated_time_mins=15,
                estimated_cost_inr="₹50 - ₹120",
                simple_explanation="A tubeless tyre puncture caused by a nail can be plugged on the roadside in 15 minutes without taking the wheel off your vehicle.",
                standard_explanation="Using standard sticky rubber wick strips and T-handle puncture tools, the tread puncture can be plugged and vulcanized on the spot. Re-inflate using your portable tyre pump.",
                technical_explanation="Effective for crown/tread punctures up to 6mm diameter. NEVER plug a sidewall puncture or shoulder tear, as radial cords are compromised and tire blowout risk is extreme.",
                guide_steps=[
                    {
                        "step": 1,
                        "title": "Locate the Puncturing Object",
                        "instruction": "Park vehicle safely. Roll the vehicle forward slowly until you see the nail, screw or wire embedded in the tyre tread. If difficult to spot, splash a little drinking water over the tread and look for soap/air bubbles.",
                        "warning": "Do not remove the nail until your tools and rubber strip are prepared in hand.",
                        "photo_ref": "locate_puncture_nail.jpg"
                    },
                    {
                        "step": 2,
                        "title": "Thread the Strip into Needle",
                        "instruction": "Thread one sticky rubber strip through the eye of the split-eye needle until it is centered (equal length on both sides). Apply a drop of rubber cement if available.",
                        "warning": "Keep strip clean from sand or dust.",
                        "photo_ref": "thread_puncture_strip.jpg"
                    },
                    {
                        "step": 3,
                        "title": "Extract Nail & Ream Hole",
                        "instruction": "Use pliers to pull the nail straight out. Immediately insert the rough spiral reamer into the hole at the same angle the nail came out. Twist and push up and down 3 times to clean the hole.",
                        "warning": "Leave reamer in hole until ready to push needle so remaining air doesn't rush out completely.",
                        "photo_ref": "ream_puncture_hole.jpg"
                    },
                    {
                        "step": 4,
                        "title": "Insert Plug Strip",
                        "instruction": "Pull reamer out. Firmly push the threaded needle straight into the hole until about 1.5 cm of the strip tails remain outside. Do NOT twist the needle. Pull the needle straight back out: the split eye releases the strip inside the tyre casing.",
                        "warning": "Push straight in and pull straight out. Twisting the needle can snap the strip.",
                        "photo_ref": "insert_plug_straight.jpg"
                    },
                    {
                        "step": 5,
                        "title": "Trim Excess & Inflate",
                        "instruction": "Trim the protruding rubber tails flush with the tread using your blade (leave 2mm). Connect your portable pump and inflate tyre to recommended PSI (e.g. 32 PSI). Check for bubbles with water.",
                        "warning": "Confirm gauge pressure before riding.",
                        "photo_ref": "trim_and_inflate.jpg"
                    }
                ],
                verification_procedure="Pour water over the plugged hole. If zero air bubbles appear for 30 seconds, the seal is airtight. Ride 5 km and re-check tyre pressure with pressure gauge to verify pressure retention.",
                when_to_stop="STOP immediately if: the puncture is on the SIDEWALL of the tyre, the hole is a gash longer than 6mm, or the tyre rim is cracked or bent.",
                when_to_call_mechanic="Call Safar Assist or visit nearby puncture shop if the puncture is in a tube-type spoke wheel (requires wheel disassembly and tube patch).",
                diagram_url="https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=600&auto=format&fit=crop&q=80"
            )
        ]
        db.add_all(doctor_guides)
        db.commit()
        
        # 7. Community Rides (Real scenario: Amravati to Chikhaldara Sunday Ride)
        community_ride = models.CommunityRide(
            organizer_id=demo_user.id,
            title="Sunday Ghats Ride: Amravati to Chikhaldara",
            description="A tranquil Sunday morning ride through the verdant forest roads of Melghat Tiger Reserve up to Gawilghur Fort, Chikhaldara. Open to all riders who appreciate steady speeds, mountain tea breaks and mindful riding. All vehicle types welcome.",
            ride_type="Sunday Ride",
            start_city="Amravati",
            destination_name="Chikhaldara Hill Station",
            meeting_point="Rajapeth Bridge Bypass, Amravati",
            departure_time=datetime.now(timezone.utc) + timedelta(days=3, hours=6),
            expected_duration_hours=6.5,
            total_distance_km=170.0,
            vehicle_category="Motorcycles & Cars",
            riding_pace="Relaxed & Safe (45-65 km/h)",
            max_riders=10,
            current_riders_count=2,
            estimated_budget_per_rider=1100,
            cover_photo="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&auto=format&fit=crop&q=80",
            status="Open"
        )
        db.add(community_ride)
        db.commit()
        
        # Add Organizer and a co-rider participant
        rp1 = models.RideParticipant(
            ride_id=community_ride.id,
            user_id=demo_user.id,
            vehicle_info="Royal Enfield Himalayan 450",
            status="Joined",
            is_organizer=True
        )
        rp2 = models.RideParticipant(
            ride_id=community_ride.id,
            user_id=mechanic_user.id,
            vehicle_info="KTM 390 Adventure",
            status="Joined",
            is_organizer=False
        )
        db.add_all([rp1, rp2])
        
        # Chat Messages inside the ride
        msg1 = models.Message(
            ride_id=community_ride.id,
            sender_id=demo_user.id,
            sender_name="Arjun Roy",
            content="Welcome to the Chikhaldara ride everyone! Let's assemble by 6:00 AM sharp at Rajapeth bypass. We'll stop at Melghat Dhaba at 7:30 AM for poha and chai.",
            message_type="text"
        )
        msg2 = models.Message(
            ride_id=community_ride.id,
            sender_id=mechanic_user.id,
            sender_name="Rajesh Sharma",
            content="Awesome! I'll carry a compact tyre inflator and puncture kit just in case anyone needs roadside help along the ghat.",
            message_type="text"
        )
        db.add_all([msg1, msg2])
        
        # 8. Road Stories (Authentic Editorial travel photography and storytelling)
        stories = [
            models.RoadStory(
                author_id=demo_user.id,
                author_name="Arjun Roy",
                title="Through the Coffee Mist of Melghat: A Sunday Ride to Chikhaldara",
                tagline="Some roads take you places. Others change you.",
                content="There is a quiet hour just before dawn in Vidarbha when the summer heat recedes into cool shadows. Leaving Amravati along State Highway 24, the road unrolls through cotton fields before the towering silhouette of the Satpura hills rises against the amber sky.\n\nBy the time you cross Paratwada, the real journey begins. The asphalt narrows into sweeping s-curves, climbing through dense teak forests where langurs sit on milestone parapets. The Himalayan 450 settles into an effortless rhythm in third gear, the exhaust note echoing off basalt cliff faces.\n\nAt Hurricane Point, the wind hits you with the fragrance of wet pine needles and wild coffee blossoms. Looking down into the deep Melghat gorge, with mist swirling like sea waves below your tyres, you realize why we take to the road: not to escape life, but so life does not escape us.",
                cover_image_url="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80",
                region="Satpura Range, Maharashtra",
                read_time_mins=4,
                likes_count=89,
                tags=["Melghat", "Himalayan 450", "Ghat Roads", "Maharashtra", "Coffee Plantations"],
                is_featured=True
            ),
            models.RoadStory(
                author_id=demo_user.id,
                author_name="Kavita Deshmukh",
                title="The Whispering Sea Road: Four Days Along Maharashtra's Sagari Mahamarg",
                tagline="Car ferries, red laterite plateaus and endless ocean horizons.",
                content="If you have only travelled between Mumbai and Goa on the four-lane highway, you have missed the soul of the Konkan. The Sagari Mahamarg hugs the coastline like an old friend. Every forty kilometres, the road ends at an estuary, and you roll your vehicle onto a wooden car ferry alongside local school buses and fishing baskets.\n\nWe spent four days wandering without a wristwatch. In Guhagar, we ate hot solkadhi and surmai fry under coconut groves. In Tarkarli, the evening sun dipped into the Arabian sea in an explosion of saffron and violet. Travelling slowly is the ultimate luxury.",
                cover_image_url="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
                region="Konkan Coast, Maharashtra",
                read_time_mins=6,
                likes_count=142,
                tags=["Konkan", "Coastal Highway", "Car Ferry", "Food Trail"],
                is_featured=True
            )
        ]
        db.add_all(stories)
        
        # 9. Safar Passport Stamps & Completed Journey
        stamp1 = models.PassportRecord(
            user_id=demo_user.id,
            destination_name="Chikhaldara Ghats",
            state="Maharashtra",
            stamp_code="MAH-CHIKHALDARA-2026",
            date_visited=date(2026, 10, 12),
            distance_logged_km=170.0,
            badge_title="Melghat Ghat Master",
            stamp_icon_url="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200&auto=format&fit=crop&q=80"
        )
        stamp2 = models.PassportRecord(
            user_id=demo_user.id,
            destination_name="Malshej Ghat Pass",
            state="Maharashtra",
            stamp_code="MAH-MALSHEJ-2026",
            date_visited=date(2026, 8, 22),
            distance_logged_km=260.0,
            badge_title="Waterfall Nomad",
            stamp_icon_url="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=200&auto=format&fit=crop&q=80"
        )
        db.add_all([stamp1, stamp2])
        
        # 10. Sample Expenses for Wallet
        exp1 = models.Expense(
            user_id=demo_user.id,
            category="Fuel",
            amount=1250.0,
            payment_mode="UPI (PhonePe)",
            location_name="Indian Oil Paratwada",
            notes="11.8 Litres XP95 Petrol",
            date_incurred=date(2026, 10, 12),
            is_group_expense=False
        )
        exp2 = models.Expense(
            user_id=demo_user.id,
            category="Food",
            amount=420.0,
            payment_mode="Cash",
            location_name="Melghat Forest Dhaba",
            notes="Poha, tea and jowar bhakri lunch",
            date_incurred=date(2026, 10, 12),
            is_group_expense=True,
            split_details=[
                {"user_name": "Arjun Roy", "amount": 210.0, "settled": True},
                {"user_name": "Riding Buddy", "amount": 210.0, "settled": True}
            ]
        )
        db.add_all([exp1, exp2])
        
        # 11. Packing List Template
        pack = models.PackingList(
            user_id=demo_user.id,
            trip_title="Chikhaldara Ghats 2-Day Adventure",
            vehicle_category="Motorcycle",
            terrain="Mountain Ghats",
            season="Winter",
            items=[
                {"category": "Documents", "item": "Driving License & RC Book", "checked": True},
                {"category": "Documents", "item": "Active Insurance & PUC Certificate", "checked": True},
                {"category": "Riding Gear", "item": "ECE-rated Helmet with clear visor", "checked": True},
                {"category": "Riding Gear", "item": "Armored Riding Jacket & Gloves", "checked": True},
                {"category": "Emergency & Repair", "item": "Tubeless Puncture Kit & 12V Air Pump", "checked": True},
                {"category": "Emergency & Repair", "item": "Chain lube spray & microfiber rag", "checked": True},
                {"category": "Emergency & Repair", "item": "Compact First-Aid Kit (Bandages, ORS, Paracetamol)", "checked": True},
                {"category": "Electronics", "item": "Power bank (20,000 mAh) & offline maps downloaded", "checked": True},
                {"category": "Clothing", "item": "Light fleece/windcheater for chilly ghat mornings", "checked": False}
            ]
        )
        db.add(pack)
        
        # 12. Road Report (Community live condition)
        rr = models.RoadReport(
            highway_or_road="Paratwada - Chikhaldara Ghat Road (SH-24)",
            latitude=21.3650,
            longitude=77.3820,
            report_type="Road Work",
            severity="Moderate",
            description="Patchwork resurfacing between hairpin curves 4 and 6. Single lane traffic in operation with flaggers.",
            reported_by="Arjun Roy",
            upvotes=18,
            is_active=True
        )
        db.add(rr)
        
        db.commit()
        print("Database successfully seeded with comprehensive Safar data!")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
