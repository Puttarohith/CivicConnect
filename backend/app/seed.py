import sys
import os

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), "..", ".."))

from backend.app.database import SessionLocal, engine, Base
from backend.app.models.all_models import User, Department, Issue, IssueImage, IssueStatusHistory, Comment, Notification
from backend.app.auth.security import get_password_hash
from datetime import datetime, timedelta

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    print("Seeding CivicAI Database...")

    # 1. Departments
    departments_data = [
        {"name": "Roads & Infrastructure", "code": "ROADS", "description": "Responsible for road maintenance, pothole repairs, bridges and pavements."},
        {"name": "Sanitation", "code": "SANIT", "description": "Handles garbage collection, waste management, and illegal dumping."},
        {"name": "Water Supply", "code": "WATER", "description": "Manages municipal water pipe repairs and main supply lines."},
        {"name": "Electricity", "code": "ELEC", "description": "Responsible for street lighting, transformers and electric poles."},
        {"name": "Traffic Management", "code": "TRAFFIC", "description": "Manages traffic signals, road signs and traffic flow safety."},
        {"name": "Public Works", "code": "WORKS", "description": "Handles public buildings, parks, benches and property repairs."},
        {"name": "Drainage & Sewage", "code": "DRAIN", "description": "Oversees storm drains, sewer lines and flood prevention."},
        {"name": "General Civic Services", "code": "CIVIC", "description": "Handles general public complaints and unclassified civic services."}
    ]

    dept_map = {}
    for d_data in departments_data:
        existing = db.query(Department).filter(Department.code == d_data["code"]).first()
        if not existing:
            dept = Department(**d_data)
            db.add(dept)
            db.commit()
            db.refresh(dept)
            dept_map[dept.name] = dept.id
        else:
            dept_map[existing.name] = existing.id

    # 2. Demo Users
    default_pw = get_password_hash("CivicAI@123")
    demo_users = [
        {"email": "citizen@civicai.demo", "name": "Resident User", "role": "CITIZEN", "dept": None},
        {"email": "official@civicai.demo", "name": "City Official", "role": "OFFICIAL", "dept": "Roads & Infrastructure"},
        {"email": "admin@civicai.demo", "name": "System Administrator", "role": "ADMIN", "dept": None}
    ]

    user_map = {}
    for u_data in demo_users:
        existing = db.query(User).filter(User.email == u_data["email"]).first()
        if not existing:
            dept_id = dept_map.get(u_data["dept"]) if u_data["dept"] else None
            user = User(
                email=u_data["email"],
                name=u_data["name"],
                password_hash=default_pw,
                role=u_data["role"],
                department_id=dept_id
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            user_map[user.email] = user
        else:
            user_map[existing.email] = existing

    citizen = user_map["citizen@civicai.demo"]
    official = user_map["official@civicai.demo"]

    # 3. 15+ Realistic Issues
    issues_seed_data = [
        {
            "title": "Severe Pothole on Main Street near 5th Avenue",
            "description": "Large deep pothole approx 2 feet wide causing vehicles to swerve dangerously into oncoming traffic.",
            "category": "Pothole",
            "severity": "Critical",
            "priority_score": 92,
            "status": "IN_PROGRESS",
            "dept": "Roads & Infrastructure",
            "lat": 37.7749, "lon": -122.4194,
            "address": "742 Main St, San Francisco, CA",
            "summary": "Critical road hazard pothole requiring rapid asphalt patching.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Overflowing Garbage Bin near City Park Entrance",
            "description": "Public trash receptacles overflowing with food packaging and household waste. Attracting pests.",
            "category": "Garbage",
            "severity": "High",
            "priority_score": 78,
            "status": "ASSIGNED",
            "dept": "Sanitation",
            "lat": 37.7752, "lon": -122.4180,
            "address": "City Park North Entrance, San Francisco, CA",
            "summary": "Uncollected urban refuse overflowing in public space.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Broken Streetlight exposing dark alleyway on Elm Street",
            "description": "Streetlight fixture completely unlit for 4 consecutive nights, causing safety concerns for pedestrians.",
            "category": "Streetlight",
            "severity": "Medium",
            "priority_score": 62,
            "status": "REPORTED",
            "dept": "Electricity",
            "lat": 37.7760, "lon": -122.4210,
            "address": "120 Elm Street, San Francisco, CA",
            "summary": "Faulty luminaire in residential pedestrian zone.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Major Water Line Burst spraying water onto sidewalk",
            "description": "High pressure water leaking from underground pipe crack, wasting hundreds of gallons of clean water.",
            "category": "Water Leakage",
            "severity": "Critical",
            "priority_score": 95,
            "status": "IN_PROGRESS",
            "dept": "Water Supply",
            "lat": 37.7735, "lon": -122.4230,
            "address": "450 Market St, San Francisco, CA",
            "summary": "Municipal water main breach spilling potable water.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Clogged Storm Drain flooded junction on 8th Street",
            "description": "Leaves and trash clogging storm drain grate, causing 4 inches of standing water across crosswalk.",
            "category": "Drainage",
            "severity": "High",
            "priority_score": 81,
            "status": "AI_ANALYZED",
            "dept": "Drainage & Sewage",
            "lat": 37.7745, "lon": -122.4190,
            "address": "8th & Howard St, San Francisco, CA",
            "summary": "Obstructed drainage inlet triggering intersection localized flooding.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Foul Sewage Odor spilling from manhole cover",
            "description": "Raw sewage seepage near elementary school bus stop with overwhelming odor.",
            "category": "Sewage",
            "severity": "Critical",
            "priority_score": 96,
            "status": "ASSIGNED",
            "dept": "Drainage & Sewage",
            "lat": 37.7720, "lon": -122.4250,
            "address": "300 Pine St, San Francisco, CA",
            "summary": "Sanitary sewer overflow near school campus zone.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Malfunctioning Traffic Signal flashing red randomly",
            "description": "Traffic lights at busy intersection un-synchronized, causing extreme congestion and near-collisions.",
            "category": "Traffic Signal",
            "severity": "High",
            "priority_score": 88,
            "status": "RESOLVED",
            "dept": "Traffic Management",
            "lat": 37.7780, "lon": -122.4150,
            "address": "1st & Mission St, San Francisco, CA",
            "summary": "Intersection signal controller unit error reset and repaired.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Vandalized Park Bench with broken wooden slats",
            "description": "Public bench smashed in community garden with exposed sharp splinters and nails.",
            "category": "Public Property Damage",
            "severity": "Low",
            "priority_score": 38,
            "status": "REPORTED",
            "dept": "Public Works",
            "lat": 37.7710, "lon": -122.4170,
            "address": "Civic Center Park, San Francisco, CA",
            "summary": "Damaged park seating hardware requiring timber replacement.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Illegal Dumping of Construction Debris on vacant lot",
            "description": "Old drywall, metal pipes, and concrete blocks dumped illegally overnight.",
            "category": "Illegal Dumping",
            "severity": "Medium",
            "priority_score": 65,
            "status": "IN_PROGRESS",
            "dept": "Sanitation",
            "lat": 37.7758, "lon": -122.4205,
            "address": "888 Folsom St, San Francisco, CA",
            "summary": "Commercial construction waste unlawfully deposited.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Sunken Asphalt near Bus Stop Bay",
            "description": "Road surface depression near bus loading area causing buses to scrape bottoms.",
            "category": "Pothole",
            "severity": "High",
            "priority_score": 82,
            "status": "IN_PROGRESS",
            "dept": "Roads & Infrastructure",
            "lat": 37.7750, "lon": -122.4192,
            "address": "750 Main St, San Francisco, CA",
            "summary": "Heavy transit vehicle road bed rutting.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Leaking Hydrant Valve on Corner of Oak & 10th",
            "description": "Constant trickling leak from fire hydrant nozzle cap creating slippery moss on sidewalk.",
            "category": "Water Leakage",
            "severity": "Medium",
            "priority_score": 58,
            "status": "RESOLVED",
            "dept": "Water Supply",
            "lat": 37.7728, "lon": -122.4220,
            "address": "Oak & 10th St, San Francisco, CA",
            "summary": "Fire hydrant stem seal worn out and replaced.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Flickering Streetlight outside 400 Harrison St",
            "description": "Sodium vapor lamp repeatedly strobing on and off every few seconds.",
            "category": "Streetlight",
            "severity": "Low",
            "priority_score": 42,
            "status": "RESOLVED",
            "dept": "Electricity",
            "lat": 37.7765, "lon": -122.4185,
            "address": "400 Harrison St, San Francisco, CA",
            "summary": "Light ballast replaced by electric utility crew.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Pothole Cluster on 6th St Corridor",
            "description": "Multiple small potholes creating rough driving surface.",
            "category": "Pothole",
            "severity": "Medium",
            "priority_score": 70,
            "status": "ASSIGNED",
            "dept": "Roads & Infrastructure",
            "lat": 37.7751, "lon": -122.4196,
            "address": "6th St & Brannan, San Francisco, CA",
            "summary": "Series of surface degradation pockets.",
            "safety_risk": False,
            "image": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Tipped over Commercial Trash Can blocking handicap ramp",
            "description": "Heavy steel trash bin knocked over during storm blocking ADA sidewalk access.",
            "category": "Garbage",
            "severity": "High",
            "priority_score": 85,
            "status": "RESOLVED",
            "dept": "Sanitation",
            "lat": 37.7748, "lon": -122.4182,
            "address": "500 Howard St, San Francisco, CA",
            "summary": "ADA pathway obstruction cleared.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80"
        },
        {
            "title": "Cracked Sidewalk Slab over exposed tree roots",
            "description": "Concrete raised 3 inches by root system causing tripping hazard.",
            "category": "Road Damage",
            "severity": "Medium",
            "priority_score": 64,
            "status": "REPORTED",
            "dept": "Roads & Infrastructure",
            "lat": 37.7738, "lon": -122.4215,
            "address": "210 Valencia St, San Francisco, CA",
            "summary": "Vertical sidewalk displacement from arboreal growth.",
            "safety_risk": True,
            "image": "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80"
        }
    ]

    for item in issues_seed_data:
        existing = db.query(Issue).filter(Issue.title == item["title"]).first()
        if not existing:
            dept_id = dept_map.get(item["dept"])
            issue = Issue(
                title=item["title"],
                description=item["description"],
                category=item["category"],
                severity=item["severity"],
                priority_score=item["priority_score"],
                status=item["status"],
                department_id=dept_id,
                reporter_id=citizen.id,
                assigned_official_id=official.id if item["status"] in ["ASSIGNED", "IN_PROGRESS", "RESOLVED"] else None,
                latitude=item["lat"],
                longitude=item["lon"],
                address=item["address"],
                summary=item["summary"],
                reasoning="Automated seed analysis.",
                safety_risk=item["safety_risk"],
                duplicate_likelihood=0.08,
                estimated_response_time="24-48 hours",
                visual_findings="Image evidence verified during seed run."
            )
            db.add(issue)
            db.commit()
            db.refresh(issue)

            # Image
            img = IssueImage(issue_id=issue.id, image_url=item["image"])
            db.add(img)

            # Status history
            hist = IssueStatusHistory(
                issue_id=issue.id,
                previous_status=None,
                new_status=item["status"],
                updated_by_id=official.id if item["status"] in ["ASSIGNED", "IN_PROGRESS", "RESOLVED"] else citizen.id,
                notes=f"Initial seed status set to {item['status']}"
            )
            db.add(hist)

            # Comments
            comm = Comment(
                issue_id=issue.id,
                user_id=official.id if item["status"] in ["IN_PROGRESS", "RESOLVED"] else citizen.id,
                content="Assessed location and updated status accordingly.",
                is_internal=False
            )
            db.add(comm)

            # Notification
            notif = Notification(
                user_id=citizen.id,
                title="Issue Status Update",
                message=f"Your report '{issue.title}' is currently {item['status']}.",
                issue_id=issue.id
            )
            db.add(notif)

            db.commit()

    print("Seed complete! Demo accounts ready:")
    print("1. Citizen: citizen@civicai.demo / CivicAI@123")
    print("2. Official: official@civicai.demo / CivicAI@123")
    print("3. Admin: admin@civicai.demo / CivicAI@123")

if __name__ == "__main__":
    seed()
